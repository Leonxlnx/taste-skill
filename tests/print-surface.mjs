// node tests/print-surface.mjs [--no-browser]
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { proof } from '../skills/taste-skill/scripts/paper.mjs';
import { forms, fitSheet, sheetGeometry } from '../skills/taste-skill/assets/prints/paper.mjs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
const base={width:760,height:299,x:8,y:5,bank:11,tilt:18,phase:.42};
for(const invalid of [{width:0},{height:Infinity},{facets:7},{facets:513},{amount:1.2},
  {turn:NaN},{tilt:92},{form:'strip'},{form:()=>NaN},{anchor:1.2},{folds:2.5}])
  assert.throws(()=>sheetGeometry({...base,...invalid}),RangeError);
assert.throws(()=>fitSheet(160,0,base),RangeError);
assert.throws(()=>fitSheet(900,600,base,.5),RangeError);
assert.throws(()=>proof('</script>'),/form/);

for(const form of [...forms,(u,phase)=>Math.sin((u-phase)*4)]) {
  for(const amount of [0,.45,1]) {
    const config={...base,form,amount};
    const view=sheetGeometry({...config,anchor:.25});
    const p=view.point(.25,.5);
    near(p.x,base.x);near(p.y,base.y);near(p.z,0);
    assert.equal(view.pick(-4000,-5000),null);
    assert.throws(()=>view.point(1.1,0),RangeError);
    const n=view.facets.length;
    near(view.facets.reduce((w,f)=>w+Math.hypot(f.dx,f.dz),0),base.width);
    for(let i=0;i<n;i++) {
      const u=(i+.5)/n;
      const a=view.point(u,0),b=view.point(u,1);
      near(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),base.height);
      const h=view.point(u,.45);
      const hit=view.pick(h.x,h.y);
      assert(hit);
      const visible=view.point(hit.u,hit.v);
      near(h.x,visible.x);near(h.y,visible.y);
      if(!amount) {near(hit.u,u);near(hit.v,.45);assert(hit.front)}
    }
    const fit=fitSheet(320,210,config,.1);
    const {left,top,right,bottom}=sheetGeometry({...config,...fit}).bounds;
    near(left+right,320);near(top+bottom,210);
    assert(left>=31.9999&&top>=20.9999);
    assert(Math.min(left-32,top-21)<1e-5);
  }
}
const coil={...base,form:'spiral'};
const lit=sheetGeometry(coil);
assert(lit.facets.some(f=>f.softness>0&&f.softness<1));
assert(lit.facets.every(f=>f.shadow===undefined||f.shadow>=0&&f.softness<=1));
assert(sheetGeometry({...coil,light:false}).facets.every(f=>f.shadow===undefined));
const loop=sheetGeometry({...base,form:'loop'});
near(loop.point(0,.5).x,loop.point(1,.5).x);
near(loop.point(0,.5).y,loop.point(1,.5).y);
assert(loop.facets.some(f=>!f.front));
assert(!sheetGeometry({...base,form:'loop',amount:0,turn:180}).point(.5,.5).front);
console.log('ok - fixed material lengths, reversible picks, folds, registration, soft lighting and fit');

for(const form of forms) {
  const files=proof(form),page=files['index.html'];
  assert.deepEqual(Object.keys(files),['index.html','paper.mjs','paper.d.mts']);
  assert(!/fetch\(|https?:|innerHTML|eval\(/i.test(page));
  const script=page.match(/<script>([\s\S]+?)<\/script>/)[1];
  assert(page.includes("script-src 'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
  assert(script.includes(files['paper.mjs'].replace(/^export /gm,'')));
  new Script(script);
}
console.log('ok - seven offline previews, local module and script hashes');

if(!process.argv.includes('--no-browser')) {
  const browser=startChrome();
  try {
    await browser.ready;
    const tab=await openTab(browser);
    const settle=()=>tab.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
    const screen=(width,height)=>tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await screen(1280,800);
    const {frameTree}=await tab.call('Page.getFrameTree');
    await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:proof('wave')['index.html']});
    await settle();
    const settings=await tab.evaluate(()=>{
      const $=id=>document.getElementById(id);
      const set=(id,x)=>{const a=$(id);a.value=x;a.dispatchEvent(new Event('input'))};
      const pressed=()=>document.querySelector('#poses [aria-pressed=true]').textContent;
      const initial=pressed();
      set('text','<b>Type</b>');
      $('poses').lastElementChild.click();set('turn',28);set('amount',.64);
      $('use').click();
      const code=$('code').value,open=$('dialog').open;
      $('close').click();
      $('play').click();const playing=$('play').textContent;
      $('reset').click();
      return [initial,pressed(),$('poses').children.length,!!document.querySelector('b'),
        open,$('dialog').open,/"turn": 28/.test(code),/"amount": 0.64/.test(code),playing,$('play').textContent];
    });
    assert.deepEqual(settings,['Wave','Loop',7,false,true,false,true,true,'Stop','Animate']);
    for(const width of [1280,820,390,320]) {
      await screen(width,740);await settle();
      const quality=await tab.evaluate(()=>{
        const canvas=document.querySelector('#preview'),ctx=canvas.getContext('2d');
        const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
        let empty=0,painted=0;
        for(let i=3;i<pixels.length;i+=40){if(pixels[i]===0)empty++;if(pixels[i]>200)painted++}
        return [document.documentElement.scrollWidth<=innerWidth,empty>10,painted>10];
      });
      assert.deepEqual(quality,[true,true,true]);
    }
    await tab.close();
    console.log('ok - text, shapes, controls, code export, phone layouts and transparent canvas');
  } finally {await browser.close()}
}
