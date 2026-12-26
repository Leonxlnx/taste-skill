// The menu is an enhancement. Real information and purchase links stay in the document.
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { sceneFiles, chooseScene } from '../skills/taste-skill/scripts/lib/scene.mjs';
import { pageFiles, patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { storyboard } from '../skills/taste-skill/scripts/lib/story-board.mjs';
import { unpack } from './stored-zip.mjs';

let selected=0;
const options={scene:'auto',media:'photo',pool:4};
for(const [kind,summary,label] of [
  ['product','olive oil shop, taste and delivery','Serving'],
  ['product','Olivenöl bestellen, vom Hain zum Tisch','Serving'],
  ['place','bistro, menu and dishes','Dish'],
  ['site','lunch in the restaurant','Dish'],
  ['product','espresso maker, coffee machines and mugs'],
  ['product','grinder, no pasta or olive oil'],
  ['place','guided food tours and day trips'],
  ['site','restaurant software platform'],
  ['product','wine label design book'],
  ['product','sneakers and equipment']
]){
  let count=0;
  for(let seed=0;seed<128;seed++){
    const cfg={...options,summary,seed};
    const book=plan(kind,'horizon',cfg);
    if(book.scene!=='pairing')continue;
    count++;
    assert(label);
    assert.deepEqual(book,plan(kind,'horizon',cfg));
    assert.equal(book.steps[book.target].label,label);
    assert(!book.steps[book.target].linked);
    assert.equal(book.steps.at(-1).part,'finish');
    assert(book.chapter);
    const files=pageFiles(book,patterns);
    assert(files.text.includes(book.inset));
    assert(files.html.includes('scene-template.html outside'));
  }
  if(label)assert(count>28&&count<90,count+' serving suggestions');
  else assert.equal(count,0);
  selected+=count;
}
for(let seed=0;seed<256;seed++){
  const cfg={...options,story:true,summary:'olive oil, recipes'};
  const draw=chooseScene('product',cfg);
  const picks=Array.from({length:5},(_,i)=>draw({seed:seed+i,id:'horizon'}));
  assert(new Set(picks).size===5);
  for(const flags of [{single:true},{media:'work'},{scene:'off'}])
    assert.notEqual(chooseScene('product',{...cfg,...flags})({seed,id:'surface'}),'pairing');
}
assert.throws(()=>plan('dashboard','proof',{scene:'pairing'}));
const render=(seed=4,pool=2,src)=>sceneFiles('pairing',pool,src,seed);
const files=render();
const sampleSource='data:image/webp;base64,UkZJRgA=';
const preview=render(4,2,[sampleSource,sampleSource]);
assert.deepEqual(files,render());
assert.deepEqual(Object.keys(preview).filter(key=>preview[key].includes(sampleSource)),['scene.html']);
assert(!files['scene-template.html'].includes('data:image/'));
assert(files['scene-template.html'].includes('--mode studio'));
assert(!files['scene-template.html'].includes('Tomato'));
assert.equal(new Set([0,32,64,96,128].map(s=>render(s)['scene.css'])).size,5);
assert.throws(()=>render(9,2,['https://invalid.test/img.webp']));

function stage(seed=4,mode){
  const files=render(seed,mode==='single'?1:2);
  let page=files['scene.html'].replace('<link rel="stylesheet" href="scene.css">','<style>'+files['scene.css']+
    'main {padding-block:95svh}</style>').replace('<script defer src="scene.js"></script>','');
  if(mode==='wide')page=page.replace('<body>','<body style="font-size:200%">')
    .replace('Tomato toast</h2>','LongLabel'.repeat(10)+'</h2>')
    .replace('Peppery oil','LongName'.repeat(12));
  if(mode==='nested')page=page.replace('</h2>','<button>Open</button></h2>');
  const script=mode==='static'?'':'<script>'+files['scene.js']+'</script>';
  return page.replace('</body>',script+'</body>');
}

const dimensions=width=>({width,height:800,mobile:width<600,deviceScaleFactor:1});
async function display(b,html,width){
  const tab=await openTab(b);
  await tab.call('Network.enable');
  await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width));
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  return tab;
}

async function sample(tab,scroll=.5){
  const view=await tab.evaluate(async scroll=>{
    const host=document.querySelector('[data-taste-scene]');
    const all=s=>[...host.querySelectorAll(s)],one=s=>host.querySelector(s);
    const frame=()=>new Promise(r=>requestAnimationFrame(r));
    await frame();
    const rect=host.getBoundingClientRect();
    scrollTo(0,scrollY+rect.y-innerHeight+(innerHeight+rect.height)*scroll);
    for(const pic of all('img')){pic.loading='eager';await pic.decode()}
    for(let i=0;i<3;i++)await frame();
    const visible=all('article').filter(a=>!a.inert);
    const shown=all('.tp-text a').filter(a=>getComputedStyle(a).visibility!=='hidden');
    const on=one('[data-tp-current]')||visible[0];
    const box=s=>on.querySelector(s).getBoundingClientRect();
    const a=box('.tp-pack'),b=box('.tp-text'),c=box('.tp-stage');
    const table=host.getBoundingClientRect();
    return {
      enabled:host.hasAttribute('data-tp-on'),active:one('.tp-choose button[aria-pressed=true]')?.innerText,
      count:visible.length,links:shown.length,
      tilt:getComputedStyle(on.querySelector('.tp-order')).transform,
      gap:innerWidth>760?Math.max(b.left-a.right,a.left-b.right):b.top-a.bottom,
      crop:Math.min(a.left,innerWidth-a.right,a.top-table.top,table.bottom-a.bottom),
      bad:c.width<100||document.documentElement.scrollWidth>innerWidth+1,
      text:visible[0].querySelector('h3').textContent
    };
  },scroll);
  assert(!view.bad);
  assert(view.gap>0&&view.crop>=0,JSON.stringify(view));
  assert.equal(view.count,view.links);
  return view;
}
async function run(browser,seed){
  const tab=await display(browser,stage(seed),1200);
  for(const w of [1200,761,760,390,320]){
    await tab.call('Emulation.setDeviceMetricsOverride',dimensions(w));
    const a=await sample(tab,.3),b=await sample(tab,.7);
    assert(a.enabled&&a.active==='Tomato toast');
    assert.equal(a.count,1);
    assert.notEqual(a.tilt,b.tilt);
    const again=await sample(tab,.3);
    assert.equal(a.tilt,again.tilt);
  }
  const action=await tab.evaluate(()=>{
    const host=document.querySelector('[data-taste-scene]'),inputs=[...host.querySelectorAll('.tp-choose button')];
    const events=[];
    host.addEventListener('taste:pick',e=>events.push(e.detail.index));
    for(const i of [1,1,0,1]){inputs[i].focus();inputs[i].click()}
    return {events,focused:document.activeElement===inputs[1],
      turning:host.querySelector('[data-tp-current] .tp-plate').getAnimations().length,
      update:host.querySelector('.tp-status').textContent};
  });
  assert.deepEqual(action,{events:[1,0,1],focused:true,turning:1,update:'Mild oil'});
  for(const [name,value] of [['prefers-reduced-motion','reduce'],['forced-colors','active']]){
    await tab.call('Emulation.setEmulatedMedia',{features:[{name,value}]});
    const v=await sample(tab);
    assert.equal(v.tilt,'none');
    assert.equal(v.active,'Orange salad');
    const motion=await tab.evaluate(()=>{
      const host=document.querySelector('[data-taste-scene]');
      host.querySelector('button').click();
      const n=host.getAnimations({subtree:true}).length;
      host.querySelector('button:last-child').click();
      return n;
    });
    assert.equal(motion,0);
  }
  const reset=await tab.evaluate(()=>{
    const host=document.querySelector('[data-taste-scene]');
    host.dispatchEvent(new CustomEvent('taste:detach'));
    return [host.hasAttribute('data-tp-on'),host.querySelectorAll('button,[inert],[data-tp-current]').length];
  });
  assert.deepEqual(reset,[false,0]);
  assert.equal((await sample(tab)).links,2);
  await tab.close();
}
async function deferred(browser){
  const tab=await display(browser,stage(),1230);
  await sample(tab);
  const state=await tab.evaluate(async()=>{
    const host=document.querySelector('[data-taste-scene]');
    const [a,b]=host.querySelectorAll('button');
    const next=host.querySelector('article:last-child .tp-pack img');
    Object.defineProperty(next,'complete',{value:false});
    const waits=[];
    next.decode=()=>new Promise((resolve,reject)=>waits.push({resolve,reject}));
    b.click();a.click();
    waits[0].resolve();
    const tick=()=>new Promise(r=>requestAnimationFrame(r));
    await tick();
    const stale=a.getAttribute('aria-pressed');
    b.click();
    waits[1].reject(new Error('Failed to decode'));
    await tick();
    return [stale,host.hasAttribute('data-tp-on'),host.querySelectorAll('[inert],button').length];
  });
  assert.deepEqual(state,['true',false,0]);
  await tab.close();
}

async function download(browser,mode,files){
  const summary='PrivateSourceMarker '+mode;
  const book=plan('product','horizon',{summary,scene:mode,seed:914,chapter:'off'});
  assert.equal(book.scene,mode);
  const html=storyboard(book,files);
  assert(!html.includes('PrivateSourceMarker'));
  const tab=await display(browser,html,1100);
  const data=await tab.evaluate(async()=>{
    let file;
    URL.createObjectURL=f=>{file=f;return 'blob:null/test'};
    HTMLAnchorElement.prototype.click=()=>{};
    document.getElementById('download').click();
    const reader=new FileReader();
    return new Promise(r=>{reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(file)});
  });
  const bytes=Buffer.from(data,'base64');
  const result=unpack(bytes);
  for(const [name,value] of Object.entries(files)){
    assert.equal(result[name],value.toString());
    if(Buffer.isBuffer(value))assert(bytes.includes(value));
  }
  await tab.close();
}
if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await browser.ready;
    await download(browser,'pairing',files);
    for(const seed of [0,36])await run(browser,seed);
    await deferred(browser);
    for(const mode of ['static','wide','nested','single']){
      const tab=await display(browser,stage(0,mode),320);
      const view=await sample(tab);
      assert.equal(view.enabled,mode==='wide');
      assert.equal(view.links,mode==='wide'||mode==='single'?1:2);
      await tab.close();
    }
  }finally{await browser.close()}
}
console.log('ok - matching food and product, links, motion, cancellation and offline export',selected);
