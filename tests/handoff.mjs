// node tests/handoff.mjs [--no-browser]
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { plane, crossing } from '../skills/taste-skill/assets/continuity/handoff.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';

const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const moved=(q,y)=>q.map(([a,b])=>[a,b-y]);
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} vs ${b}`);
const base=rect(57,200,360,240),other=rect(720,1240,250,160);
for(const q of [null, [], [[],[]], [...Array(4)], base.slice().reverse(),[base[0],base[2],base[3],base[1]],
  rect(0,0,1,1),rect(0,0,1,0),rect(NaN,1,1,1),rect(1,Infinity,22,44)]) {
  assert.equal(plane(q,480,320),null);
  assert.equal(crossing(q,base,800),null);
}
for(const w of [-1,0,NaN,Infinity])assert.equal(plane(base,w,300),null);
assert.equal(crossing(base,other,800),null);
assert.equal(crossing(other,base,800),null);
assert.equal(crossing(base,moved(other,790),800),null);
assert.equal(crossing(moved(base,920),moved(other,920),800),null);
function project(m,x,y){
  const k=1+x*m[3]+y*m[7];
  return [(m[0]*x+m[4]*y+m[12])/k,(m[1]*x+m[5]*y+m[13])/k];
}
function check(q,w,h){
  const m=plane(q,w,h);
  assert(m,'A visible convex quadrilateral must have a projection');
  rect(0,0,w,h).forEach(([x,y],j)=>{
    const [a,b]=project(m,x,y);
    close(a,q[j][0]);close(b,q[j][1]);
  });
}
let state=7654321;
const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
for(let i=0;i<2048;i++){
  const w=random()*2000+40,h=random()*1300+64;
  const r=random()*Math.PI,c=Math.cos(r),s=Math.sin(r);
  const a=(random()-.5)*.8/w,b=(random()-.5)*.8/h;
  const quad=rect(0,0,w,h).map(([x,y])=>[(c*x+s*y)/(1+x*a+y*b)+350,(c*y-s*x)/(1+x*a+y*b)-483]);
  check(quad,w,h);
}
let n=0,last=0;
for(let i=0;i<1100;i++){
  const a=moved(base,i),b=moved(other,i);
  const result=crossing(a,b,800,{pitch:32,roll:-16,arc:.16,lift:-.21});
  if(!result)continue;
  assert(result.t>last&&result.t<1);
  check(result.corners,640,420);
  check(crossing(a,b,800).corners,1920,1280);
  last=result.t;n++;
}
assert(n>600&&last>.99);
console.log('ok - 2048 projections, '+n+' scroll positions, short pairs, reverse order and invalid planes');

if(!process.argv.includes('--no-browser')){
  const browser=startChrome();
  try{
    await browser.ready;
    const tab=await openTab(browser);
    const screen=width=>tab.call('Emulation.setDeviceMetricsOverride',{width,height:800,mobile:false,deviceScaleFactor:1});
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    const media=value=>tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]});
    await screen(1180);
    await media('no-preference');
    const {frameTree}=await tab.call('Page.getFrameTree');
    await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:`<!doctype html>
      <style>
      html,body{margin:0}body{padding:190px 0 1200px}
      .slot{display:block;position:relative;width:400px;height:320px;margin-left:60px}
      #outer{margin-top:780px;transform:perspective(960px) rotateY(-12deg) rotateZ(-8deg)}
      #last{width:300px;height:240px;margin-left:730px}
      [hidden]{display:none}.slot.misplaced{position:static}img{display:block;object-fit:contain;width:100%;height:100%}
      </style><main>
      <div class="slot"><img alt="first"></div>
      <section id="outer"><div id="last" class="slot"><img alt="second"></div></section>
      </main>`});
    const src='data:text/javascript;base64,'+readFileSync(new URL('../skills/taste-skill/assets/continuity/handoff.mjs',import.meta.url)).toString('base64');
    const ready=await tab.evaluate(async url=>{
      const {handoff}=await import(url);
      const [a,b]=document.images;
      const photo=ink=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360"><rect fill="'+ink+'" width="100%" height="100%"/></svg>');
      a.src=b.src=photo('red');
      await Promise.all([a.decode(),b.decode()]);
      const clean=document.body.innerHTML;
      const frames=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
      const run=handoff(a,b,{minWidth:910,arc:.06,roll:12,pitch:26,lift:-.12});
      const view=()=>document.querySelector('[data-handoff]');
      Object.assign(window,{a,b,run,view,frames,photo,handoff,clean});
      let rejections=0;
      for(const [x,y,options] of [[a,b,{}],[a,a,{}],[b,b.parentElement,{}]])
        try{handoff(x,y,options)}catch{rejections++}
      await frames();
      return [!!view(),rejections];
    },src);
    assert.deepEqual(ready,[false,3]);
    const inspect=()=>tab.evaluate(async()=>{
      await frames();
      const c=view(),box=c?.getBoundingClientRect();
      return [!!c,getComputedStyle(a).opacity,getComputedStyle(b).opacity,
        c?c.getAttribute('aria-hidden')==='true'&&getComputedStyle(c).pointerEvents==='none'&&
          box.width>100&&box.height>60&&box.width<560&&box.top<innerHeight&&box.bottom>0&&
          c.width===600&&c.height===360&&+c.style.getPropertyValue('--air')>0:true,
        !!a.getAttribute('style')||!!b.getAttribute('style')];
    });
    const check=async (active,detached=false)=>{
      const o=active?'0':'1';
      assert.deepEqual(await inspect(),[active,o,detached?'':o,true,false]);
    };
    await tab.evaluate(()=>scrollTo(0,450));await check(true);
    await tab.evaluate(()=>dispatchEvent(new Event('beforeprint')));await check(false);
    await tab.evaluate(()=>dispatchEvent(new Event('afterprint')));await check(true);
    await media('reduce');await check(false);
    await media('no-preference');await check(true);
    await screen(820);await check(false);await screen(1180);await check(true);
    await tab.evaluate(()=>run.finish());await check(false);
    await tab.evaluate(()=>scrollTo(0,485));await check(false);
    await tab.evaluate(()=>scrollTo(0,1300));await check(false);
    await tab.evaluate(()=>scrollTo(0,448));await check(true);
    await tab.evaluate(async()=>{b.src=photo('blue');await b.decode()});await check(false);
    await tab.evaluate(()=>{a.dataset.handoffKey=b.dataset.handoffKey='pair'});await check(true);
    await tab.evaluate(()=>{delete b.dataset.handoffKey});await check(false);
    await tab.evaluate(async()=>{delete a.dataset.handoffKey;b.src=a.src;await b.decode()});await check(true);
    await tab.evaluate(()=>{b.parentElement.hidden=true});await check(false);
    await tab.evaluate(()=>{b.parentElement.hidden=false});await check(true);
    await tab.evaluate(()=>{a.parentElement.classList.add('misplaced');run.refresh()});await check(false);
    await tab.evaluate(()=>{a.parentElement.classList.remove('misplaced');run.refresh()});await check(true);
    await tab.evaluate(()=>{window.old=b.parentElement;b.remove()});await check(false,true);
    await tab.evaluate(()=>{old.prepend(b)});await check(true);
    const after=await tab.evaluate(async()=>{
      run.destroy();run.destroy();run.refresh();scrollTo(0,420);await frames();
      let errors=0;
      for(const options of [{from:-.1},{to:2},{start:b},{minWidth:-1},{pitch:65},{layer:1.75},{arc:Infinity}])
        try{handoff(a,b,options)}catch{errors++}
      for(let i=0;i<10;i++){const c=handoff(a,b);c.destroy()}
      await frames();
      return [!view(),errors,document.body.innerHTML===clean,!a.getAnimations().length,!b.getAnimations().length];
    });
    assert.deepEqual(after,[true,7,true,true,true]);
    await tab.close();
    console.log('ok - offline handoff, tilted page, reduced motion, narrow fallback, print, resize, source switches, focus takeover and cleanup');
  }finally{await browser.close()}
}
