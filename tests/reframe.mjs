// node tests/reframe.mjs [--no-browser]
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pictureWindow, betweenWindows, reframe } from '../skills/taste-skill/assets/continuity/reframe.mjs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';
const box={x:100,y:20,width:160,height:400};
assert.deepEqual(pictureWindow(box,2,'cover',[.75,.9],9),
  {x:-380,y:20,width:800,height:400,l:100,t:20,r:260,b:420,radius:9,angle:0});
assert.deepEqual(pictureWindow(box,2,'contain',[.75,.9]),
  {x:100,y:308,width:160,height:80,l:100,t:308,r:260,b:388,radius:0,angle:0});
for(const args of [[box,NaN],[box,0],[null,2],[box,2,'fill'],[box,2,'cover',[.2]],
  [box,1,'cover',[-1,0]],[box,1,'contain',[0,.7],10],[{...box,y:Infinity},1],[{...box,width:0},1]])
  assert.equal(pictureWindow(...args),null);
assert.throws(()=>reframe(null),TypeError);
for(const option of [{arc:.51},{layer:-1},{layer:1.5},{tilt:55},{duration:Infinity},{stagger:NaN}])
  assert.throws(()=>reframe(null,option),RangeError);
let seed=352128;
const unit=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
const randomWindow=k=>pictureWindow({x:unit()*2000-800,y:unit()*1200-400,
  width:10+unit()*1220,height:10+unit()*850},k,unit()>.28?'cover':'contain',[unit(),unit()]);
let n=0;
for(let i=0;i<2048;i++){
  const k=.23+unit()*4,a=randomWindow(k),b=randomWindow(k),s=unit()-.5,r=(unit()-.5)*40;
  for(let j=0;j<=32;j++){
    const pose=betweenWindows(a,b,j/32,s,r);
    const {x,y,width,height,l,t,r:right,b:base}=pose;
    assert(Math.abs(width/height-k)<1e-8);
    assert(l<right&&t<base&&x<=l+1e-6&&y<=t+1e-6&&x+width>=right-1e-6&&y+height>=base-1e-6);
    if(!j||j===32)assert.deepEqual(pose,j?b:a);
    n++;
  }
}
console.log('ok - '+n+' positions preserve coverage and the source ratio at every crop');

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
        body{padding-bottom:1600px}
        main{display:grid;grid-template-columns:160px 620px;gap:12px}
        main.wide{grid-template-columns:620px 160px}
        img{display:block;width:100%;height:400px;object-fit:cover;object-position:75% 90%;border-radius:8px}
        .wide img{height:310px;object-position:20% 20%;border-radius:0}
        [hidden]{display:none}
      </style><main><img data-reframe="a" alt="first"><img data-reframe="b" alt="second"></main>
      <button>Choose</button>`});
    const src='data:text/javascript;base64,'+readFileSync(new URL('../skills/taste-skill/assets/continuity/reframe.mjs',import.meta.url)).toString('base64');
    const first=await tab.evaluate(async url=>{
      const {reframe}=await import(url);
      const [a,b]=document.images,main=document.querySelector('main'),button=document.querySelector('button');
      const photo=ink=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400"><rect fill="'+ink+'" width="100%" height="100%"/></svg>');
      a.src=photo('orange');b.src=photo('blue');
      await Promise.all([a.decode(),b.decode()]);
      button.focus();
      const frames=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
      const run=options=>{
        const show=reframe(main,{lead:'b',arc:.17,tilt:-6,duration:1700,...options});
        main.classList.toggle('wide');
        return show();
      };
      const view=()=>Array.from(document.querySelectorAll('canvas[data-reframe-layer]'));
      const pose=()=>view().map(c=>[c.style.transform,c.style.clipPath]);
      const state=()=>[view().length,getComputedStyle(a).opacity,getComputedStyle(b).opacity,
        a.getAnimations().length+b.getAnimations().length];
      Object.assign(window,{a,b,main,button,run,frames,photo,reframe,view,state,pose});
      await frames();
      const old=main.innerHTML;
      const end=run(),original=pose();
      const check=[state(),view().map(c=>c.dataset.reframeLayer),view().every(c=>
        c.getAttribute('aria-hidden')==='true'&&getComputedStyle(c).pointerEvents==='none'&&c.width===c.height*2)];
      await new Promise(r=>setTimeout(r,80));
      await frames();
      const p=pose(),undo=run();
      check.push(JSON.stringify(p)!==JSON.stringify(original),JSON.stringify(p)===JSON.stringify(pose()));
      end();check.push(state());
      undo();undo();
      check.push(state(),document.activeElement===button,main.innerHTML===old);
      return check;
    },src);
    const on=[2,'0','0',2],off=[0,'1','1',0];
    assert.deepEqual(first,[on,['b','a'],true,true,true,on,off,true,true]);
    assert.deepEqual(await tab.evaluate(async()=>{
      const check=[];
      const invalid=()=>{const stop=run();check.push(view().length);stop()};
      a.dataset.reframe='b';invalid();a.dataset.reframe='a';
      main.style.transform='rotate(3deg)';invalid();main.style.transform='';
      a.style.filter='sepia(1)';invalid();a.style.filter='';
      a.style.objectPosition='17px 4px';invalid();a.style.objectPosition='';
      a.style.boxShadow='0 0 3px gray';invalid();a.style.boxShadow='';
      main.hidden=true;invalid();main.hidden=false;
      const old=reframe(main),fresh=reframe(main);
      main.classList.toggle('wide');
      old()();check.push(view().length);
      const done=fresh();
      fresh()();check.push(view().length);done();
      const swap=async(key)=>{
        a.dataset.reframeSource=key;
        const play=reframe(main);
        a.src=photo(key?'lime':'red');await a.decode();
        main.classList.toggle('wide');
        const end=play();check.push(view().length);end();
      };
      await swap('');await swap('same');
      run();
      a.src=photo('black');await a.decode();await frames();check.push(view().length);
      run();b.remove();await frames();check.push(view().length);main.append(b);
      run();dispatchEvent(new Event('beforeprint'));check.push(view().length);
      run();dispatchEvent(new Event('scroll'));check.push(view().length);
      const quick=run({duration:12,stagger:0});
      await new Promise(resolve=>setTimeout(resolve,30));
      await frames();check.push(view().length);quick();
      return check;
    }),[0,0,1,1,1,0,0,2,1,2,0,0,0,0,0]);
    assert.deepEqual(await tab.evaluate(()=>{run();return state()}),on);
    await media('reduce');
    assert.deepEqual(await tab.evaluate(async()=>{await frames();const prev=state();run();return [prev,state()]}),[off,off]);
    await media('no-preference');
    assert.deepEqual(await tab.evaluate(async()=>{await frames();run();return state()}),on);
    await screen(960);
    assert.deepEqual(await tab.evaluate(async()=>{await frames();return state()}),off);
    await tab.close();
    console.log('ok - paired crops, immediate reversal, stale tickets, mismatches, preferences, resize and cleanup offline');
  }finally{await browser.close()}
}
