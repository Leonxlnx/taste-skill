// Optional studies are original material. Never forward a summary to artwork
// or a browser, even when the editor is re-saved and downloaded.
import assert from 'node:assert/strict';
import { startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { lightPlan, surfaceFiles } from '../skills/taste-skill/scripts/lib/surface.mjs';
import { display, dimensions } from './lib/chapter.mjs';
import { verifyPng, download } from './lib/surface.mjs';
import { waterChecks } from './crossing.mjs';

const modes=['canopy','window','pool','beam'];
const book={kind:'site',seed:8356105};
const choose=(summary,params={})=>lightPlan(book,{surface:'auto',summary,...params})?.surface;
const taken=new Set();
for(let i=0;i<modes.length;i++)assert(modes.includes(choose('film hotel olive oil lake',{drawn:taken})));
assert.deepEqual([...taken].sort(),modes.map(m=>'light/'+m).sort());
assert.equal(choose('film hotel olive oil lake',{drawn:taken}),undefined);
for(const [phrase,mode] of [['Hotelzimmer','window'],['Lake Garda','pool'],['Botanical garden','canopy'],['Kino','beam']])assert.equal(choose(phrase),mode);
for(const phrase of ['See products','clean captions','data lakehouse','search term','noteworthy','subscription billing'])assert(!choose(phrase));
assert(!choose('swimming',{surface:'off'}));
assert(!lightPlan({...book,kind:'dashboard'},{summary:'pool'}));
assert(!lightPlan({...book,scene:'ripple'},{surface:'auto',summary:'sea and lake'}));
assert.throws(()=>plan('dashboard','proof',{surface:'window'}));
for(const bad of ['toString','pool\n','<button>',8,['pool']]){
  assert.throws(()=>lightPlan(book,{surface:bad}));
  assert.throws(()=>surfaceFiles(bad,7));
}
for(const bad of [-1,.6,2**32,'crank'])assert.throws(()=>surfaceFiles('canopy',bad));
let offered=0;
for(let seed=0;seed<256;seed++){
  const p={kind:'place',seed};
  const first=lightPlan(p,{summary:'hotel'});
  if(first)offered++;
  assert.deepEqual(lightPlan(p,{summary:'hotel'}),first);
}
assert(offered>80&&offered<175);

for(const mode of modes){
  const files=surfaceFiles(mode,181);
  assert.deepEqual(surfaceFiles(mode,181),files);
  assert.notDeepEqual(surfaceFiles(mode,182),files);
  assert(Object.values(files).reduce((sum,f)=>sum+f.length,0)<80000);
  for(const [name,value] of Object.entries(files)){
    if(name==='surface.png'){verifyPng(value);continue}
    assert.doesNotMatch(value,/<script|<foreignObject|<image|data:image|https:\/\/|\r|NaN|undefined|Infinity/);
    if(name.endsWith('.svg'))assert.match(value,/<svg .*viewBox="0 0 1600 1000">/);
  }
  assert.match(files['surface.css'],/prefers-reduced-motion: no-preference/);
  assert.match(files['surface.css'],/forced-colors: active/);
}

async function render(browser,mode,files){
  const css=files['surface.css'].replace(/url\((surface[\w-]*\.(svg|png))\)/g,(_,name,format)=>
    'url(data:image/'+(format==='svg'?'svg+xml':format)+';base64,'+Buffer.from(files[name]).toString('base64')+')');
  const html=files['surface.html'].replace('<link rel="stylesheet" href="surface.css">',
    '<style>'+css+'body{padding:900px 0}</style>');
  const tab=await display(browser,html,1280);
  const at=y=>tab.evaluate(async y=>{
    scrollTo(0,y);
    for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r));
    const host=document.querySelector('.ts-light');
    const before=getComputedStyle(host,'::before'),after=getComputedStyle(host,'::after');
    return [document.documentElement.scrollWidth>innerWidth,getComputedStyle(host).display,
      before.transform,after.transform,document.getAnimations().length,document.elementFromPoint(innerWidth/2,innerHeight/2)===host];
  },y);
  const query=(name,value)=>tab.call('Emulation.setEmulatedMedia',{features:value?[{name,value}]:[]});
  for(const w of [1280,320]){
    await tab.call('Emulation.setDeviceMetricsOverride',dimensions(w));
    const a=await at(830),b=await at(1350);
    assert(!a[0]&&!a[5]&&!b[0]&&!b[5]);
    assert.deepEqual(a,await at(830));
    if(await tab.evaluate(()=>CSS.supports('animation-timeline: view()'))){
      assert.notEqual(a[2],b[2]);
      assert.notEqual(a[3],b[3]);
    }
    await query('prefers-reduced-motion','reduce');
    assert.deepEqual(await at(1100),[false,'block','none','none',0,false]);
    await query('forced-colors','active');
    assert.equal((await at(890))[1],'none');
    await query();
  }
  await tab.close();
}
if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{
    await browser.ready;
    for(const mode of modes){
      const files=surfaceFiles(mode,914);
      await render(browser,mode,files);
      await download(browser,mode,files);
    }
    await waterChecks(browser);
  }finally{await browser.close();}
}
console.log('ok - cast light, refracted rays, offline editor export, preferences and responsive layers');
