// node tests/continuity.mjs [--no-browser]
import './reframe.mjs';
import './spread.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { openTab, startChrome } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { cue, position } from '../skills/taste-skill/assets/continuity/cue.mjs';
import { reel } from '../skills/taste-skill/assets/continuity/reel.mjs';

for (const [top, expected] of [[1000,0],[900,0],[625,.5],[350,1],[0,1]]) {
  assert.equal(position(top, 200, 900, [0,1], [.5,.5]), expected);
}
assert.equal(position(300,600,900,[1,0],[0,1]),1);
assert.throws(() => cue(null, 0), TypeError);
assert.throws(() => cue({ownerDocument:{}}, () => {}, {from:[.5,-1]}), TypeError);
assert.throws(() => cue({ownerDocument:{}}, () => {}, {still:Infinity}), TypeError);
let fallback;
cue({ownerDocument:{}}, x => {fallback=x}, {still:.3}).destroy();
assert.equal(fallback,.3);

// Deliberately finish old decodes last, including failures and offscreen work.
function fixture({fallback=false, near=true, quiet=false, saver=false}={}) {
  const started=[], timers=new Map(), drawn=[], settled=[], failed=[];
  let id=0, observer;
  const page=Object.assign(new EventTarget(), {
    hidden:false, location:new URL('https://project.invalid/preview/index.html')
  });
  page.baseURI=page.location.href;
  const win=page.defaultView={
    navigator:{connection:{saveData:saver}},matchMedia:()=>({matches:quiet}),
    setTimeout(fn){timers.set(++id,fn);return id},
    clearTimeout(n){timers.delete(n)},
    Image:class {
      constructor(){
        if (!fallback) this.decode=()=>new Promise((resolve,reject)=>{
          this.done=ok=>ok?resolve():reject(new Error('missing'));
        });
      }
      set src(value){
        this.path=value;
        started.push(this);
        if(fallback)this.done=ok=>ok?this.onload():this.onerror();
      }
      get src(){return this.path}
    }
  };
  if(!near)win.IntersectionObserver=class {
    constructor(cb){observer=cb}
    observe(){}
    disconnect(){observer=null}
  };
  const names=Array.from({length:8},(_,i)=>'art/'+i+'.webp');
  const img={ownerDocument:page,tagName:'IMG',closest:()=>false,hasAttribute:()=>false,
    set src(value){drawn.push(value)}};
  function open(options) {
    return reel(img,names,{...options,onframe:i=>settled.push(i),onerror:i=>failed.push(i)});
  }
  async function complete(i,ok=true){
    const j=started.findIndex(f=>f.src.endsWith('/'+names[i]));
    assert(j>=0,'no pending decode for frame '+i);
    const [frame]=started.splice(j,1);
    frame.naturalWidth=ok?480:0;
    frame.done(ok);
    await Promise.resolve();
  }
  const inFlight=()=>started.map(f=>names.findIndex(name=>f.src.endsWith('/'+name)));
  function hide(hidden){page.hidden=hidden;page.dispatchEvent(new Event('visibilitychange'))}
  function tick(){const pending=Array.from(timers.values());timers.clear();for(const f of pending)f()}
  return {img,names,drawn,settled,failed,inFlight,open,complete,tick,hide,observe:v=>observer?.([{isIntersecting:v}])};
}
{
  const {img,names}=fixture();
  for(const s of ['data:image/jpeg;base64,QQ==','https://other.invalid/img.jpg','//other.invalid/img.jpg',
    'https://x@project.invalid/a','http://project.invalid/a','javascript:void(0)','',null])
    assert.throws(()=>reel(img,[names[0],s]),TypeError);
  for(const other of [{hasAttribute:()=>true},{closest:()=>true},{tagName:'PICTURE'}])
    assert.throws(()=>reel({...img,...other},names),TypeError);
  for(const options of [{current:-1},{current:8},{keep:0},{keep:2.5},{keep:25}])
    assert.throws(()=>reel(img,names,options),TypeError);
}
for (const fallback of [false,true]) {
  const f=fixture({fallback}), driver=f.open({keep:2,warm:false});
  assert.deepEqual(f.inFlight(),[]);
  for(const n of [NaN,Infinity,-1,8,.99,'2'])assert.throws(()=>driver.seek(n),RangeError);
  driver.seek(1);driver.seek(0);
  await f.complete(1);
  assert.deepEqual(f.drawn,[]);
  driver.seek(1);driver.seek(2);driver.seek(3);driver.seek(4);driver.seek(5);
  assert.deepEqual(f.inFlight(),[2,3]);
  await f.complete(2,false);
  assert.deepEqual(f.inFlight(),[3,5]);
  await f.complete(5);
  await f.complete(3);
  assert.deepEqual(f.settled,[1,5]);
  assert.deepEqual(f.failed,[]);
  driver.seek(6);await f.complete(6,false);
  assert.deepEqual(f.failed,[6]);
  assert.equal(f.drawn.at(-1),'https://project.invalid/preview/art/5.webp');
  driver.seek(6);await f.complete(6);
  driver.seek(3);
  assert.deepEqual(f.settled,[1,5,6,3]);
  driver.seek(5);
  assert.deepEqual(f.inFlight(),[5]);
  driver.destroy();driver.destroy();driver.seek(3);await f.complete(5);
  assert.deepEqual(f.settled,[1,5,6,3]);
}
{
  const f=fixture({near:false}), driver=f.open();
  driver.seek(4);
  assert.deepEqual(f.inFlight(),[]);
  f.observe(true);await f.complete(4);f.tick();
  assert.deepEqual(f.inFlight(),[5]);
  driver.seek(3);f.observe(false);
  await f.complete(3);await f.complete(5);
  f.hide(true);f.observe(true);
  assert.deepEqual(f.inFlight(),[]);
  f.hide(false);await f.complete(3);f.tick();
  assert.deepEqual(f.inFlight(),[2]);
  f.hide(true);await f.complete(2);
  assert.deepEqual(f.settled,[4,3]);
  f.hide(false);driver.seek(2);assert.deepEqual(f.inFlight(),[2]);await f.complete(2);
  driver.destroy();
}
for (const options of [{saver:true},{quiet:true},{warm:false},{keep:1}]) {
  const f=fixture(options), driver=f.open(options);
  driver.seek(1);await f.complete(1);f.tick();
  assert.deepEqual(f.inFlight(),[]);
  driver.seek(2);await f.complete(2);driver.destroy();f.tick();
  assert.deepEqual(f.inFlight(),[]);
}
console.log('ok - scroll math, local paths, seek order, stale work, retry, memory limit, visibility and teardown');

if (!process.argv.includes('--no-browser')) {
  const src=readFileSync(new URL('../skills/taste-skill/assets/continuity/cue.mjs',import.meta.url),'utf8')
    .replaceAll('export function ', 'function ');
  const browser=startChrome();
  try {
    await browser.ready;
    const tab=await openTab(browser);
    const settle=()=>tab.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{
      requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)));
    })));
    const expect=async values=>{
      await settle();
      const actual=await tab.evaluate(()=>[window.main,window.panel,window.art]);
      assert.deepEqual(actual,values);
    };
    const mode=value=>tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]});
    await mode('no-preference');
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await tab.call('Emulation.setDeviceMetricsOverride',{width:960,height:800,mobile:false,deviceScaleFactor:1});
    const {frameTree}=await tab.call('Page.getFrameTree');
    await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:
      '<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:960px 0 1400px}'+
      'section{height:400px}aside{position:fixed;top:120px;right:5px;width:200px;height:300px;'+
      'overflow:auto;border:4px solid}div{height:150px;margin:300px 0 400px}</style>'+
      '<section><button>Keep</button></section><aside><div><span data-takeover>Drag</span></div></aside>'+
      '<script>'+src+';const section=document.querySelector("section"),box=document.querySelector("div");'+
      'const from=[0,1],to=[1,.5];const root=box.parentElement;'+
      'window.drivers=[cue(section,x=>window.main=x,{from,to}),'+
        'cue(box,x=>window.panel=x,{from,to,root,still:.75}),'+
        'cue(section,x=>window.art=x,{from,to,protect:false})];</script>'
    });
    await expect([0,0,0]);
    await tab.evaluate(()=>{scrollTo(0,560);document.querySelector('aside').scrollTop=150});
    await expect([.5,.5,.5]);
    await mode('reduce');await expect([1,.75,1]);
    await mode('no-preference');await expect([.5,.5,.5]);
    await tab.evaluate(()=>{
      dispatchEvent(new Event('beforeprint'));
      if(window.art!==1)throw Error('Print left a partial frame.');
      dispatchEvent(new Event('afterprint'));
    });
    await expect([.5,.5,.5]);
    await tab.evaluate(()=>{
      document.querySelector('[data-takeover]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
      document.querySelector('button').focus({preventScroll:true});
      document.querySelector('aside').scrollTop=0;scrollTo(0,960);
    });
    await expect([1,.75,1]);
    await tab.evaluate(()=>{scrollTo(0,0)});
    await expect([1,.75,0]);
    await tab.evaluate(()=>{
      for(const driver of window.drivers){driver.destroy();driver.finish();driver.refresh()}
      scrollTo(0,1100);
    });
    await expect([1,.75,0]);
    await tab.close();
    console.log('ok - shared native scroll, nested view, reduced motion, print, handover and cleanup');
  } finally {await browser.close()}
}
