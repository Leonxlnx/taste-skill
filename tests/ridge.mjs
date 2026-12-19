// node tests/ridge.mjs [--no-browser]
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { lightPlan, surfaceFiles } from '../skills/taste-skill/scripts/lib/surface.mjs';
import { startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { assemble } from '../skills/taste-skill/scripts/lib/assembly.mjs';
import { patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { dimensions, display } from './lib/chapter.mjs';
import { download, verifyPng } from './lib/surface.mjs';

let hits=0;
const book={kind:'place',seed:543};
const summary='Book a mountain hike after breakfast. SampleOnlyNoOutput.';
const choose=(summary,opts={})=>lightPlan(book,{summary,surface:'auto',...opts})?.surface;
const drawn=new Set();
for(const s of ['Mountain guide','Bergtour','Hikes in the alps','Hiking','Wanderungen und Gipfel'])assert.equal(choose(s),'ridge');
assert.equal(choose(summary,{drawn}),'ridge');
assert.equal(choose(summary,{drawn}),undefined);
for(const s of ['A downhill bike','Raise prices','A garden party','Hotel terrace','Summertime'])assert.notEqual(choose(s),'ridge');
for(const kind of ['software','dashboard','product','portfolio'])
  assert.notEqual(lightPlan({...book,kind},{surface:'auto',summary})?.surface,'ridge');
assert.notEqual(lightPlan({...book,scene:'arch'},{surface:'auto',summary})?.surface,'ridge');
for(let seed=0;seed<256;seed++){
  const p=plan('place','horizon',{seed,summary});
  if(p.surface==='ridge')hits++;
  assert.equal(p.surface,plan('place','horizon',{seed,summary}).surface);
}
assert(hits>90&&hits<160);
for(const seed of [0,1,2,914,4294967295]){
  const files=surfaceFiles('ridge',seed);
  if(seed===0)assert.deepEqual(files,surfaceFiles('ridge',seed));
  const png=files['surface.png'];
  assert(png.length<320000);
  const W=2240,H=710;
  const {samples,alpha}=verifyPng(png,W,3*H);
  assert.equal(alpha[0],0);
  assert(alpha.slice(1).every(a=>a===255));
  for(let n=0;n<3;n++){
    const layer=samples.subarray(n*H*(W+1),(n+1)*H*(W+1));
    assert.deepEqual(layer.subarray(0,W+1),Buffer.alloc(W+1));
    assert(layer.subarray(-W).every(x=>x>0));
    assert(new Set(layer).size>2);
  }
  for(const [name,file] of Object.entries(files)){
    if(name!=='surface.png')assert.doesNotMatch(file,/<script|<image|<foreignObject|data:image|https:\/\/|\r|NaN|undefined|Infinity|MIRROR|SIZE|GLOW|DUSK/);
  }
  const draft=plan('place','horizon',{seed,summary,surface:'ridge',chapter:'off'});
  const result=assemble(draft,patterns,files);
  assert(!result.html.includes('SampleOnlyNoOutput'));
  assert.equal(result.html.split('class="ts-hills"').length,2);
  assert.match(result.html,/data-taste-surface="ridge"[\s\S]*?class="ts-flow"[\s\S]*?class="ts-hills"/);
}
console.log('ok -',hits,'of 256 hikes, three continuous layers, palette, reproduction and template');

async function panorama(b){
  const files=surfaceFiles('ridge',914);
  const css=files['surface.css'].replace('surface.png','data:image/png;base64,'+files['surface.png'].toString('base64'));
  const html=files['surface.html'].replace('<link rel="stylesheet" href="surface.css">',
    '<style>'+css+'body{padding:900px 0}</style>');
  const tab=await display(b,html,1440);
  const at=t=>tab.evaluate(async t=>{
    const get=s=>document.querySelector(s),box=e=>e.getBoundingClientRect();
    const host=get('.ts-hills'),h=box(host);
    scrollTo(0,h.top+scrollY-innerHeight+t*Math.min(h.height,innerHeight));
    for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r));
    const visible=getComputedStyle(host).display!=='none';
    const layers=[...host.querySelectorAll('span:not(.ts-sun)')];
    const coverage=layers.every(l=>{
      const v=box(l),frame=box(host);
      return v.left<=1&&v.right>=document.documentElement.clientWidth-1&&v.bottom>=frame.bottom-1;
    });
    const pos=s=>getComputedStyle(get(s)).transform;
    return {visible,coverage,wide:document.documentElement.scrollWidth>innerWidth,
      sky:pos('.ts-sun'),near:pos('.ts-near'),far:pos('.ts-far'),bird:pos('.ts-birds i'),events:getComputedStyle(host).pointerEvents};
  },t);
  const motion=await tab.evaluate(()=>CSS.supports('animation-timeline: view()'));
  const set=(name,value)=>tab.call('Emulation.setEmulatedMedia',{features:value?[{name,value}]:[]});
  for(const width of [1440,390,320,900]){
    await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width));
    const a=await at(.12),b=await at(.81);
    for(const v of [a,b])assert(v.visible&&v.coverage&&!v.wide&&v.events==='none',JSON.stringify(v));
    if(motion){
      for(const k of ['sky','near','far','bird'])assert.notEqual(a[k],b[k],k);
      assert.notEqual(b.near,b.far);
    }
    assert.deepEqual(a,await at(.12));
    await set('prefers-reduced-motion','reduce');
    const still=await at(.55);
    assert(still.visible&&still.coverage&&!still.wide);
    for(const k of ['sky','near','far','bird'])assert.equal(still[k],'none',k);
    await set('forced-colors','active');
    assert(!(await at(1)).visible);
    await set();
  }
  await tab.close();
  await download(b,'ridge',files);
}

if(!process.argv.includes('--no-browser')){
  const browser=startChrome({args:['--disable-background-networking'],startMs:33000});
  try{await browser.ready;await panorama(browser)}
  finally{await browser.close()}
  console.log('ok - coverage, parallax, reversal, media preferences and local editor ZIP');
}
