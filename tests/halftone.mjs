// node tests/halftone.mjs [--no-browser]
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

const summary='Live music and concert photography. Private marker.';
const choose=(seed,options={})=>plan('portfolio','horizon',{seed,media:'photo',views:1,scene:'auto',summary,...options});
let n=0;
for(let seed=0;seed<256;seed++){
  const book=choose(seed);
  assert.deepEqual(book,choose(seed));
  assert(!JSON.stringify(book).includes('Private marker'));
  if(book.scene==='halftone'){
    n++;
    assert(book.target>0&&!book.steps[book.target].linked);
    assert.equal(choose(seed,{summary:'Konzertfotografie für Musiker'}).scene,book.scene);
  }
  assert.notEqual(choose(seed,{summary:'Stills from a hotel stay'}).scene,'halftone');
  assert.equal(choose(seed,{scene:'halftone'}).scene,'halftone');
  assert(!choose(seed,{scene:'off'}).scene);
}
assert(n>=40&&n<=92,'halftone share '+n);
assert.throws(()=>plan('dashboard','proof',{scene:'halftone'}));
const sample=(seed,stills)=>sceneFiles('halftone',1,stills,seed);
const files=sample(16);
assert.deepEqual(files,sample(16));
assert.throws(()=>sample(16,['https://invalid.test/image.jpg']));
const local=sample(16,['data:image/webp;base64,UkVBTExZTElNSVRFRA==']);
for(const [k,v] of Object.entries(files)){
  assert(!v.includes('\r'));
  if(k!=='scene.html'){
    assert.equal(local[k],v);
    assert.doesNotMatch(v,/innerHTML|https?:|data:image|<script|preventDefault|onwheel|fetch\(|localStorage|eval\(/i);
  }
}
assert(local['scene.html'].includes('UkVBTExZTElNSVRFRA=='));
assert(!files['scene-template.html'].includes('data-left'));
assert(sample(8)['scene-template.html'].includes('data-left'));
assert(!sceneFiles('panes')['scene.js'].includes('function halftone'));

const temp=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-press-'));
try{
  const path=fileURLToPath(new URL('../skills/taste-skill/scripts/style.mjs',import.meta.url));
  const result=await runCheck([path,'portfolio',summary,'--from','horizon','--media','photo','--story',
    '--views','1','--scene','halftone','--seed','5','--json'],temp,20000);
  assert.equal(result.status,0,result.stderr);
  const {folder,scene,seed}=JSON.parse(result.stdout).picks[0].story;
  assert.equal(scene,'halftone');
  assert.match(readFileSync(join(temp,folder,'body.html'),'utf8'),/data-taste-scene="halftone"/);
  for(const [name,data] of Object.entries(sample(seed)))assert.equal(readFileSync(join(temp,folder,name),'utf8'),data);
}finally{rmSync(temp,{recursive:true,force:true})}
console.log('ok -',n,'of 256 single music photos, reversible print and offline files');

function html(seed,mode){
  const files=sample(seed);
  const css=mode==='bare'?'':files['scene.css'];
  let page=files['scene.html']
    .replace('<link rel="stylesheet" href="scene.css">','<style>'+css+'</style>')
    .replace('<script defer src="scene.js"></script>','');
  page=page.replace('<main>','<style>body{padding-block:112vh}</style><main>');
  if(mode==='missing')page=page.replace(/src="data:image[^"]+"/,'src="data:,"');
  if(mode==='link')page=page.replace('</div>','<a href="#info">Info</a></div>');
  if(mode!=='static')page=page.replace('</html>','<script>'+files['scene.js']+'\n'+files['scene.js']+'</script></html>');
  return page;
}

async function view(tab,t){
  return tab.evaluate(async t=>{
    const raf=async frames=>{while(frames-->0)await new Promise(r=>requestAnimationFrame(r))};
    const root=document.querySelector('[data-taste-scene]');
    const img=root.querySelector(':scope > img');
    if(!img.complete)await img.decode().catch(()=>{});
    if(t!=null)scrollTo(0,root.getBoundingClientRect().top+scrollY-t*innerHeight);
    await raf(6);
    const copies=root.querySelectorAll('.tp-proof');
    const proof=copies[0],stock=proof?.querySelector('.tp-stock'),back=proof?.querySelector('.tp-back');
    const over=document.documentElement.scrollWidth>innerWidth;
    return {
      copies:copies.length,
      original:getComputedStyle(img).visibility==='visible'&&getComputedStyle(img).display!=='none'&&img.alt==='Print study',
      hidden:proof?.getAttribute('aria-hidden')==='true'&&getComputedStyle(proof).pointerEvents==='none',
      prints:proof&&[...proof.querySelectorAll('img')].every(i=>!i.alt&&i.complete&&i.currentSrc===img.currentSrc),
      over,active:root.hasAttribute('data-tp-mounted'),
      clip:stock?.style.clipPath,visible:proof&&getComputedStyle(proof).visibility==='visible',
      tx:back&&!back.hidden&&back.style.transform,
      fresh:img.currentSrc===proof?.querySelector('img')?.src,
      h:root.clientHeight
    };
  },t);
}

async function check(browser,width,seed){
  const tab=await display(browser,html(seed),width);
  try{
    const before=await view(tab,.72);
    assert(before.original&&before.hidden&&before.copies===1&&before.prints&&before.visible&&!before.tx&&!before.over,JSON.stringify(before));
    const mid=await view(tab,.38);
    assert(mid.original&&mid.copies===1&&mid.tx&&mid.clip!==before.clip&&!mid.over&&mid.h===before.h,JSON.stringify(mid));
    assert(Math.sign(Number(mid.tx.split('(')[1].split(',')[0]))===(seed===8?-1:1));
    const after=await view(tab,-.14);
    assert(after.original&&!after.visible&&!after.over&&after.h===before.h);
    assert.deepEqual(await view(tab,.38),mid);
    for(const name of ['prefers-reduced-motion','forced-colors','print']){
      await tab.call('Emulation.setEmulatedMedia',name==='print'?{media:name}:
        {features:[{name,value:name==='forced-colors'?'active':'reduce'}]});
      const still=await view(tab,.38);
      assert(still.original&&!still.copies&&!still.over,name);
      await tab.call('Emulation.setEmulatedMedia',{media:'screen',features:[]});
      assert.deepEqual(await view(tab,.38),mid);
    }
    await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width>900?320:1350));
    const resized=await view(tab,.38);
    assert(resized.copies===1&&resized.tx&&!resized.over);
    await tab.evaluate(()=>{
      document.querySelector('[data-taste-scene] > img').src='data:image/svg+xml,'+
        encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="410"/>');
    });
    const updated=await view(tab,.38);
    assert(updated.fresh&&updated.prints&&updated.tx);
    await tab.evaluate(()=>document.querySelector('[data-taste-scene]').dispatchEvent(new Event('taste:detach')));
    const clean=await view(tab,.38);
    assert(!clean.active&&!clean.copies&&clean.original);
  }finally{await tab.close()}
}

if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await browser.ready;
    for(const w of [1440,390,320])await check(browser,w,w===390?8:16);
    for(const mode of ['static','bare','missing','link']){
      const tab=await display(browser,html(8,mode),390);
      const state=await view(tab,.4);
      assert(!state.copies&&state.original,mode);
      await tab.close();
    }
  }finally{await browser.close()}
  console.log('ok - print, photograph, reverse, preference change, resize, replacement and detach');
}
