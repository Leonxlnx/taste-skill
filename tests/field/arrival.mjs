// node tests/field/arrival.mjs
// Measure the first and last moving frames against independent static drawings.
import assert from 'node:assert/strict';
import { arrival } from '../../skills/taste-skill/scripts/lib/light-arrival.mjs';
import { optics } from '../../skills/taste-skill/scripts/lib/light-optics.mjs';
import { swatches } from '../../skills/taste-skill/scripts/lib/gradient-engine.mjs';
import { pictureLab } from '../../skills/taste-skill/scripts/lib/style-picture.mjs';

const markup=`<!doctype html>
<meta charset="utf-8">
<style>
html{scrollbar-width:none}
body{margin:0}
section{display:grid;place-items:center;padding-top:230px;padding-bottom:110px}
img{margin:auto;object-fit:contain;display:block}
main{min-height:1440px;padding-top:60px}
div{position:relative;width:960px;height:190px}
</style>
<section><img id="ill" alt=""></section>
<main><div data-ts-landing aria-hidden="true"></div></main>
<script>${arrival};${optics};${swatches};</script>`;

async function compareFrames({w=720,h=300,shapes,tones,targetCount=16,pressure=0,seed=14418629}){
  const start=document.getElementById('ill'),root=start.parentElement;
  const group=document.querySelector('[data-ts-landing]');
  const rect=e=>e.getBoundingClientRect();
  const raf=()=>new Promise(fn=>requestAnimationFrame(()=>requestAnimationFrame(fn)));
  const slide=async y=>{scrollTo({top:y,behavior:'instant'});await raf()};
  const record=()=>document.querySelector('[data-ts-flight]').getContext('2d');
  start.style.width=w+'px';start.style.height=h+'px';
  const sample=opts=>{
    const colors=['04071b','df4327','ffda30','e3fff4','0799f3','2e63bd'];
    return {draw:optics({colors,seed,...opts},swatches(colors),w/h),aspect:w/h};
  };
  const rgb=['#f24d00','#039791','#0065ff','#080f00','#ffd200'];
  const actual=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  const frame=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  actual.canvas.width=w;actual.canvas.height=h;
  frame.canvas.width=960;frame.canvas.height=190;
  group.innerHTML='';
  for(let i=0;i<targetCount;i++) {
    let k=Math.floor(868/targetCount),a=30+40*(i%4);
    const x=45+k*i,y=12+(i%3)*10;
    let node=document.createElement('span');
    Object.assign(node.style,{position:'absolute',background:rgb[i%5],top:y+'px',left:x+'px',width:(k-3)+'px',height:a+'px',borderRadius:i%3===0?'0':i%3===1?'6px':'120px'});
    group.append(node);
    frame.beginPath();frame.roundRect(x,y,k-3,a,i%3===0?0:i%3===1?6:120);
    frame.fillStyle=rgb[i%5];frame.fill()
  }
  // Compare coverage and premultiplied colors, ignoring hidden RGB.
  const compare=(ctx,g,e)=>{
   const w=ctx.canvas.width,h=ctx.canvas.height;
   const a=ctx.getImageData(0,0,w,h).data,b=e.getImageData(Math.round(rect(ctx===actual?start:group).left-g.left),Math.round(rect(ctx===actual?start:group).top-g.top),w,h).data;
   let diff=0,pixel=0,extra=0,n=0;
   for(let i=0;i<a.length;i+=4){
     const x=a[i+3]/255,y=b[i+3]/255;
     if(!x&&!y)continue;
     n++;
     const d=Math.max(Math.abs(x-y)*255,Math.abs(a[i]*x-b[i]*y),Math.abs(a[i+1]*x-b[i+1]*y),Math.abs(a[i+2]*x-b[i+2]*y));
     if(d>18)pixel++;
     if(d>127)extra++;
     diff+=d;
   }
   return [+(diff/n).toFixed(3),pixel,extra,n];
  };
  let model=sample({kind:'fan',finish:'glass'});
  const m=matchMedia('(prefers-reduced-motion: reduce)');
  arrival(start,root,m,()=>model,()=>pressure,()=>{});
  await raf();
  const result=[];
  for(const kind of shapes)for(const finish of tones){
   await slide(0);
   model=sample({kind,finish});window.dispatchEvent(new Event('resize'));await raf();
   const a=rect(start),b=rect(group);
   const lo=Math.max(0,Math.round(a.top+a.height*.5-innerHeight*.69));
   const stop=Math.round(b.top+b.height*.5-innerHeight*.46);
   model.draw(actual,pressure);
   await slide(lo+1);
   if(!document.querySelector('[data-ts-flight]'))throw Error('Missing moving frame for '+kind);
   const ctx=record(),c=rect(ctx.canvas);
   const beginning=compare(actual,c,ctx);
   await slide(stop-1);
   const end=compare(frame,rect(ctx.canvas),ctx);
   result.push({kind,finish,beginning,end});
  }
  return result;
}

await pictureLab(async({call,evaluate})=>{
  const shapes=['iris','stack','folios','fan','pulse','turn','bridge','comb'];
  const tones=['satin','glass','ink'];
  const cases=[
    {},
    {w:320,h:300,pressure:.92,seed:1520807,targetCount:55},
    {w:648,h:256,pressure:.33,seed:88463,targetCount:5}
  ];
  await call('Emulation.setDeviceMetricsOverride',{width:960,height:720,mobile:false,deviceScaleFactor:1});
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  let frames=0,worst=0;
  for(const sample of cases){
    await call('Page.navigate',{url:'about:blank'});
    const {frameTree}=await call('Page.getFrameTree');
    await call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:markup});
    const result=await evaluate(compareFrames,{shapes,tones,...sample});
    assert.equal(result.length,shapes.length*tones.length);
    for(const entry of result){
      for(const field of ['beginning','end']){
        const [mean,,outliers,pixels]=entry[field];
        assert(pixels>5000&&mean<1.6&&outliers/pixels<.001,JSON.stringify(entry));
        worst=Math.max(worst,mean);
        frames++;
      }
    }
  }
  console.log('ok -',frames,'edge frames, largest mean channel error',worst,'of 255');
});
