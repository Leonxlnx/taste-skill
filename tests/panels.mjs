// node tests/panels.mjs [--no-browser]
import assert from 'node:assert/strict';
import { Script } from 'node:vm';
import { createHash } from 'node:crypto';
import { locate } from '../skills/taste-skill/assets/panels/locate.mjs';
import { proof } from '../skills/taste-skill/scripts/panels.mjs';
import { bundle } from '../skills/taste-skill/scripts/lib/style-export.mjs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { arrangeTiles } from '../skills/taste-skill/scripts/lib/bento-grid.mjs';
import { cut, sheet } from '../skills/taste-skill/assets/panels/panel-run.mjs';
import { casting } from '../skills/taste-skill/assets/panels/casting.mjs';

for(const v of [[],['a'],['ab','ca'],['aac','abc'],['ac','b!'],['ab','c'],['aabb','accb','dccb','dddc'],['aa','aa']])
  assert.throws(()=>cut(v));
for(const v of ['<script>', '0','99','3.5','wide,low,tall','3 5','4,5,6'])assert.throws(()=>proof(v,1));
assert.throws(()=>proof('7',2,true));
for(const v of [-1,2**32,1.1,NaN])assert.throws(()=>proof('3',v));
for(const k of ['Other.tsx','../PanelGrid.tsx','file.d.mts','../panel-run.d.mts','a/panel-run.d.mts'])assert.throws(()=>bundle({[k]:'a'}));
assert(bundle({'panel-run.d.mts':'ok','PanelGrid.tsx':'ok'}).size>0);
for(const dims of [[8192,0],[.5,800],[4000,4000],[NaN,3]])assert.throws(()=>casting(...dims));
assert(new Set(casting(162,100)).size>200);

const seen=new Set();
let boxes=0;
for(let n=3;n<=8;n++)for(let seed=0;seed<64;seed++){
  const kinds=Array.from({length:n},(_,i)=>seed<18?'auto':['tall','short','wide','square','auto'][(i*seed+seed*3+i*7)%5]);
  const {rows}=arrangeTiles(kinds,seed);
  if(seen.has(rows.join('/')))continue;
  seen.add(rows.join('/'));
  for(const w of [120,320,391.316,716,1068,1600]){
    const page=sheet(rows,w);
    const origin=page.frame(0);
    for(const t of [0,.5,1]){
      const weight=kinds.map((_,i)=>t===1?Number(i===seed%n):t===.5&&i<2?.5:0);
      const positions=page.frame(t,weight);
      assert.equal(positions.length,n);
      let area=0;
      for(const [i,box] of positions.entries()){
        const {x,y,w:width,h}=box;
        assert(x>=-.001&&y>=-.001&&x+width<=w+.001&&y+h<=page.height+.001);
        assert(width>=Math.min(w,154)-.001&&h>=131.999);
        for(const target of [undefined,[.08,.96,2.1]]){
          const v=page.crop(i,box,t,weight[i],target);
          assert(v.x<=.001&&v.y<=.001&&v.x+w*v.scale>=width-.001&&v.y+page.height*v.scale>=h-.001);
          if(t===0)assert(v.x===-x&&v.y===-y&&v.scale===1);
        }
        area+=width*h;
        for(const b of positions.slice(i+1)){
          assert(Math.min(b.x+b.w,x+width)-Math.max(x,b.x)<.001||
            Math.min(b.y+b.h,y+h)-Math.max(y,b.y)<.001,'Panes overlap');
        }
        boxes++;
      }
      if(t===0)assert(Math.abs(area-w*page.height)<.001,'Empty strip on the joined field');
    }
    assert.deepEqual(page.frame(0),origin);
    assert.throws(()=>page.frame(NaN));
    for(const bad of [[0],[1,1,7],[-.2,0,1],[1,1,NaN]])assert.throws(()=>page.crop(0,origin[0],.25,1,bad));
  }
}
assert(seen.size>100);
for(const w of [315,1440])for(const picture of [.6,1.56,2.4]){
  const page=sheet(['aaaabb','cccdbb'],w,{picture});
  const rects=page.frame(0);
  assert(Math.abs(page.artWidth/page.artHeight-picture)<1e-8);
  assert(page.artWidth+.001>=w&&page.artHeight+.001>=page.height);
  for(const [i,rect]of rects.entries()){
    const joined=page.crop(i,rect,0);
    assert(Math.abs(joined.x+rect.x-(w-page.artWidth)/2)<1e-8);
    assert(Math.abs(joined.y+rect.y-(page.height-page.artHeight)/2)<1e-8);
    const detail=page.crop(i,rect,1,1,[.28,.48,4]);
    assert(Math.abs((rect.w/2-detail.x)/(page.artWidth*detail.scale)-.28)<1e-6);
    assert(Math.abs((rect.h/2-detail.y)/(page.artHeight*detail.scale)-.48)<1e-6);
  }
  const image={width:140,height:96,data:new Uint8ClampedArray(140*96*4)};
  for(let y=0;y<96;y++)for(let x=0;x<140;x++){
    const p=(y*140+x)*4;
    image.data[p+3]=255;
    if((x-46)**2+(y-55)**2<32**2)image.data[p]=240*(y%5===1||x%8===1);
  }
  const points=locate(image,page);
  assert.deepEqual(points,locate(image,page));
  assert.equal(new Set(points.map(p=>p.join('/'))).size,4);
  assert(points.every(([x,y,z])=>x>=0&&x<=1&&y>=0&&y<=1&&z>=1&&z<3));
  assert(points.some(([x,y])=>Math.abs(x-.33)<.18&&Math.abs(y-.57)<.18));
}
assert.throws(()=>locate({width:2000,height:5},{}));
console.log('ok -',seen.size,'layouts and',boxes,'boxes, no overlap, deterministic return and crop coverage');

for(const word of ['wide,tall,short','4','7']){
  const files=proof(word,33);
  assert.deepEqual(Object.keys(files),['index.html','panel-run.mjs','panel-run.d.mts','panels.css','PanelGrid.tsx']);
  const html=files['index.html'];
  const chunks=[...html.matchAll(/<script>([\s\S]+?)<\/script>/g)];
  assert.equal(chunks.length,1);
  const script=chunks[0][1];
  assert(html.includes("script-src 'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
  assert(html.includes("default-src 'none'")&&html.includes("worker-src blob:"));
  assert(script.includes(files['panel-run.mjs'].replace(/^export /gm,'')));
  const credit='https://github.com/tailwindlabs/heroicons/releases/tag/v2.2.0';
  assert.equal(script.split(credit).length,3); // icon licence in comments and in icons.txt
  assert(!/fetch\(|https?:\/\/|innerHTML\s*=|eval\(/.test(script.replaceAll(credit,'')));
  new Script(script);
  assert.equal(html,proof(word,33)['index.html']);
}
console.log('ok - offline editor, literal content, script integrity, named React files');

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
    await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:proof('5',512)['index.html']});
    await settle();
    const result=await tab.evaluate(()=>{
      const fixture=document.createElement('section');
      fixture.setAttribute('data-panels','');
      fixture.style.width='980px';
      const panes=[];
      for(let i=0;i<4;i++){
        const card=document.createElement('div'),action=document.createElement('button');
        card.setAttribute('data-pane','');action.setAttribute('data-panel-toggle','');
        action.textContent='Enlarge '+i;card.append(action);fixture.append(card);
        panes.push(card);
      }
      const input=document.createElement('input');
      input.value='Selection';panes[1].append(input);
      document.body.append(fixture);
      const config={rows:['aaaabb','cccdbb'],duration:0};
      const events=[];
      const p=panels(fixture,{...config,onSelect:i=>events.push(i)});
      const one=panes[1],button=one.firstChild;
      const initial=one.offsetWidth;
      p.seek(.4);
      button.focus();button.click();
      const larger=one.offsetWidth>initial;
      const kept=!p.seek(0)&&p.current===1&&p.progress===1&&document.activeElement===button;
      const crop=one.style.getPropertyValue('--ts-crop');
      p.view(1,[.74,.5,2]);
      const changed=crop!==one.style.getPropertyValue('--ts-crop');
      panes[2].firstChild.click();button.blur();
      button.dispatchEvent(new MouseEvent('click',{detail:1,bubbles:true,cancelable:true}));
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
      const escaped=p.current===-1&&one.offsetWidth===initial&&button.getAttribute('aria-pressed')==='false';
      p.release();p.seek(0);
      const reset=p.progress===0;
      p.destroy();p.destroy();
      button.click();
      const clean=one.style.length===0&&!button.hasAttribute('aria-pressed')&&!fixture.hasAttribute('data-ts-panes');
      const p2=panels(fixture,config);p2.destroy();fixture.remove();
      return {events,larger,kept,changed,escaped,reset,clean,input:input.value};
    });
    assert.deepEqual(result,{events:[1,2,1,-1],larger:true,kept:true,changed:true,escaped:true,reset:true,clean:true,input:'Selection'});
    await tab.evaluate(()=>{
      window.resizeFailures=[];
      window.addEventListener('error',e=>window.resizeFailures.push(e.message));
      return true;
    });
    for(const width of [1440,815,390,320,1392]){
      await screen(width,760);await settle();
      const ok=await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelectorAll('#art .pane').length===5);
      assert(ok,'Check panel editor at '+width);
    }
    await settle();
    assert.deepEqual(await tab.evaluate(()=>window.resizeFailures),[]);
    await tab.close();
    console.log('ok - keyboard, press takeover, responsive layout, A/B/A and detach');
  }finally{await browser.close()}
}
