// node tests/mapfold.mjs [--no-browser]
import assert from 'node:assert/strict';
import { mkdtempSync,readFileSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { sceneFiles } from '../skills/taste-skill/scripts/lib/scene.mjs';
import { startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { dimensions,display } from './lib/chapter.mjs';
import { runCheck } from './run-check.mjs';

const summary='Guided hikes with group departures in the mountains. Private marker.';
const choose=(seed,options={})=>plan('place','horizon',{seed,media:'photo',views:6,scene:'auto',summary,...options});
let folds=0,arches=0;
for(let seed=0;seed<256;seed++){
  const book=choose(seed);
  assert.deepEqual(book,choose(seed));
  if(book.scene==='arch')arches++;
  if(book.scene==='mapfold'){
    folds++;
    // The full trip now includes the way back. The map belongs to
    // the final action, including on an explicitly short page.
    assert.equal(book.steps.length,9);
    assert.deepEqual(book.steps.slice(-2).map(s=>s.label),['Return','Departure']);
    assert.equal(book.target,book.steps.length-1);
    const short=choose(seed,{summary:summary+' Short page.'});
    assert.equal(short.scene,'mapfold');
    assert.equal(short.target,7);
    assert.equal(short.steps[short.target].part,'finish');
    assert(book.closing&&!book.steps.at(-1).linked);
    assert.equal(choose(seed,{summary:'Wandern, geführte Wanderungen mit Terminen'}).scene,'mapfold');
    assert.equal(choose(seed,{summary:'Hotel rooms to book'}).scene,'mapfold');
    assert(book.chapter!=='passage'&&book.surface!=='ridge');
    assert(!JSON.stringify(book).includes('Private marker'));
  }
  for(const opts of [{views:3},{summary:'Cinema and movie tickets'},{summary:'Repair shop appointments'}])
    assert.notEqual(choose(seed,opts).scene,'mapfold');
}
assert(arches>28&&arches<92&&folds>28&&folds<92,JSON.stringify({arches,folds}));
assert(!choose(6,{scene:'off'}).scene);
assert.throws(()=>plan('dashboard','proof',{scene:'mapfold'}));
const sample=(seed,stills)=>sceneFiles('mapfold',4,stills,seed);
const files=sample(16);
assert.deepEqual(files,sample(16));
const local=sample(16,['data:image/webp;base64,UkVBTExZTElNSVRFRA==']);
for(const [k,v] of Object.entries(files)){
  assert(!v.includes('\r'));
  if(k!=='scene.html'){
    assert.equal(local[k],v);
    assert.doesNotMatch(v,/innerHTML|https?:|data:image|<script|preventDefault|onwheel|fetch\(|localStorage|eval\(/i);
  }
}
assert(local['scene.html'].includes('UkVBTExZTElNSVRFRA=='));
assert(!files['scene-template.html'].includes('data-taste-scene="mapfold" data-right>'));
assert(sample(8)['scene-template.html'].includes('data-taste-scene="mapfold" data-right>'));
assert(!sceneFiles('arch')['scene.js'].includes('tm-panels'));

const temp=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-mapfold-'));
try{
  const path=fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
  const result=await runCheck([path,'place',summary,'--from','horizon','--media','photo','--story',
    '--views','6','--scene','mapfold','--seed','5','--json'],temp,20000);
  assert.equal(result.status,0,result.stderr);
  const {folder,scene,seed}=JSON.parse(result.stdout).picks[0].story;
  assert.equal(scene,'mapfold');
  const body=readFileSync(join(temp,folder,'body.html'),'utf8');
  assert.match(body,/data-taste-scene="mapfold"/);
  assert(body.indexOf('tm-notes')>body.lastIndexOf('piece-'));
  for(const [name,data] of Object.entries(sample(seed)))assert.equal(readFileSync(join(temp,folder,name),'utf8'),data);
}finally{rmSync(temp,{recursive:true,force:true})}
console.log('ok -',folds,'panoramas and',arches,'arches on 256 walks, portable previews and CLI');

function html(seed,mode){
  const files=sample(seed),css=mode==='bare'?'':files['scene.css'];
  let page=files['scene.html'].replace('<link rel="stylesheet" href="scene.css">','<style>'+css+'</style>')
    .replace('<script defer src="scene.js"></script>','');
  if(mode==='missing')page=page.replace(/src="data:image[^"]+"/,'src="data:,"');
  if(mode==='link')page=page.replace('</div>','<a href="#info">Info</a></div>');
  if(mode==='long')page=page.replace('The last boat','Dampfschifffahrtsgesellschaft '.repeat(7));
  if(mode!=='static')page=page.replace('</body>','<script>'+files['scene.js']+'\n'+files['scene.js']+'</script></body>');
  return page;
}

async function view(tab,t){
  return tab.evaluate(async t=>{
    const raf=async frames=>{while(frames-->0)await new Promise(r=>requestAnimationFrame(r))};
    const root=document.querySelector('[data-taste-scene]');
    const img=root.querySelector('.tm-shot img'),notes=root.querySelector('.tm-notes');
    const btn=notes.querySelector('a');
    scrollTo(0,root.getBoundingClientRect().top+scrollY-t*innerHeight);
    await raf(4);
    await Promise.all([...document.images].map(img=>img.decode().catch(()=>{})));
    await raf(4);
    const sheet=root.querySelector('.tm-panels'),copies=[...root.querySelectorAll('.tm-panels img')];
    const rect=btn.getBoundingClientRect();
    const seen=document.elementFromPoint(rect.x+rect.width*.5,rect.y+rect.height*.5)===btn;
    const visible=!!sheet&&!sheet.hidden&&getComputedStyle(sheet).display!=='none';
    return {
      visible,seen,source:img.alt==='Lake below the mountains'&&img.clientWidth>0,
      copies:copies.length,original:getComputedStyle(img).opacity==='1',
      hidden:visible&&sheet.getAttribute('aria-hidden')==='true'&&getComputedStyle(sheet).pointerEvents==='none',
      fresh:copies.every(i=>i.complete&&i.naturalWidth&&!i.alt&&i.src===img.currentSrc),
      over:document.documentElement.scrollWidth>innerWidth,
      h:root.clientHeight,tx:visible?copies.map(i=>i.parentElement.style.transform):[],
      action:getComputedStyle(notes).opacity==='1'&&getComputedStyle(notes).pointerEvents!=='none'
    };
  },t);
}

async function check(browser,width,seed){
  const tab=await display(browser,html(seed),width);
  try{
    const before=await view(tab,.8);
    assert(before.visible&&before.copies===4&&before.hidden&&before.fresh&&!before.over,JSON.stringify(before));
    assert.equal(before.action,width<=760);
    const mid=await view(tab,.66);
    assert.equal(mid.original,width>760);
    assert.notDeepEqual(mid.tx,before.tx);
    assert.equal(mid.h,before.h);
    // At a half screen the last action should already be available
    // even on wide displays. Let the brief text transition settle.
    if(width>760){
      await view(tab,.5);
      await new Promise(resolve=>setTimeout(resolve,220));
      const half=await view(tab,.5);
      assert(half.action,JSON.stringify(half));
    }
    const after=await view(tab,0);
    assert(!after.visible&&after.original&&after.seen&&after.action&&!after.over,JSON.stringify(after));
    assert.equal(after.h,before.h);
    assert.deepEqual(await view(tab,.66),mid);
    await tab.evaluate(()=>document.querySelector('.tm-notes a').focus({preventScroll:true}));
    const focused=await view(tab,.8);
    assert(!focused.visible&&focused.action&&focused.original);
    await tab.evaluate(()=>document.activeElement.blur());
    for(const name of ['prefers-reduced-motion','forced-colors','print']){
      await tab.call('Emulation.setEmulatedMedia',name==='print'?{media:name}:
        {features:[{name,value:name==='forced-colors'?'active':'reduce'}]});
      const still=await view(tab,.66);
      assert(still.original&&!still.visible&&still.action&&!still.over,name);
      await tab.call('Emulation.setEmulatedMedia',{media:'screen',features:[]});
      assert.deepEqual(await view(tab,.66),mid);
    }
    await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width>760?320:1300));
    const resized=await view(tab,.66);
    assert(resized.visible&&!resized.over&&resized.original===!mid.original);
    await tab.evaluate(()=>{
      document.querySelector('.tm-shot img').src='data:image/svg+xml,'+
        encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="410"/>');
    });
    const updated=await view(tab,.66);
    assert(updated.fresh&&updated.visible);
    await tab.evaluate(()=>document.querySelector('[data-taste-scene]').dispatchEvent(new Event('taste:detach')));
    const clean=await view(tab,.66);
    assert(!clean.copies&&clean.action&&clean.original);
  }finally{await tab.close()}
}

if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await browser.ready;
    for(const w of [1440,940,390,320])await check(browser,w,w===940||w===390?8:16);
    for(const mode of ['static','bare','missing','link','long']){
      const tab=await display(browser,html(8,mode),390);
      const state=await view(tab,.66);
      assert(state.source&&state.action,mode);
      if(mode!=='long')assert(!state.visible&&state.original,mode);
      if(mode!=='bare')assert(!state.over,mode);
      await tab.close();
    }
  }finally{await browser.close()}
  console.log('ok - fold, narrow opening, focus, motion changes, image replacement and removal');
}
