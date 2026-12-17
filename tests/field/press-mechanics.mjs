// node tests/field/press-mechanics.mjs
// Keep the type clear of the drawing even halfway through a press.
// Paint one black and white plate for each state. A hidden inline label
// reserves its normal measure while the decorative marks remain visible.
import assert from 'node:assert/strict';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buttonCSS } from '../../skills/taste-skill/scripts/lib/button-shapes.mjs';
import { purpose } from '../../skills/taste-skill/scripts/lib/button-fit.mjs';
import { pictureLab } from '../../skills/taste-skill/scripts/lib/style-picture.mjs';

const labels=['Pick your inks','Download PDF','Interview lesen','Compare runs','Anreise planen',
  'Karten kaufen','Listen to a loop','Write to us','Add to bag','View photos','Zimmer ansehen','Pick an appointment'];
const variants=[[144,16,'View'],[144,32,'W'],[225,19],[285,24]];
const w=320,h=155;
export function plate(){
  let css='body{margin:0;background:#909090;font-family:Arial,sans-serif;display:grid;grid-template-columns:repeat('+variants.length+','+w+'px)}';
  css+='article{height:'+h+'px;display:grid;place-items:center}span{visibility:hidden}';
  let html='';
  for(const label of labels){
    const id=purpose(label), root='.ts-button-'+id;
    const style=buttonCSS(id,{root,surface:'#000000',letter:'#ffffff'});
    css+=style.replaceAll(':hover','[data-over]').replaceAll(':active','[data-hit]').replace('@media (hover: hover) and (pointer: fine)','@media all');
    for(const [width,px,word]of variants)html+='<article><button type="button" class="'+root.slice(1)+'" style="width:'+width+'px;font-size:'+px+'px"><span>'+(word||label)+'</span></button></article>';
  }
  return '<!doctype html><meta charset="utf-8"><style>'+css+'</style><body>'+html+'</body>';
}

function switchTo(state){
  const items=[];
  for(const button of document.querySelectorAll('button')){
    for(const a of button.getAnimations({subtree:true}))a.finish();
    const label=button.querySelector('span'),range=document.createRange();
    range.selectNodeContents(label);
    const box=node=>{const {x,y,width,height}=node;return [x,y,width,height]};
    items.push({name:button.className.slice(10),rect:box(button.getBoundingClientRect()),
      words:Array.from(range.getClientRects(),box).filter(r=>r[2]>0)});
  }
  for(const button of document.querySelectorAll('button'))button.toggleAttribute('data-'+state,true);
  globalThis.strip=document.getAnimations();
  for(const a of strip){a.pause();a.currentTime=0}
  return items;
}

async function scan({png,items}){
  const image=new Image();
  image.src='data:image/png;base64,'+png;
  await image.decode();
  const surface=document.createElement('canvas'),ctx=surface.getContext('2d',{willReadFrequently:true});
  const w=surface.width=image.width;
  surface.height=image.height;
  const scale=w/innerWidth;
  ctx.drawImage(image,0,0);
  const bytes=ctx.getImageData(0,0,w,surface.height).data;
  return items.map(({name,rect,words})=>{
    const [left,top,width,height]=rect;
    let sx=width,hits=0,paint=0;
    for(const [x,y,a,b] of words){
      const end=(x+a)*scale;
      for(let j=Math.ceil(y*scale);j<(y+b)*scale-.5;j++)
        for(let i=Math.ceil(left*scale);i<(left+width)*scale-.5;i++){
          if(bytes[(j*w+i)*4]<48)continue;
          paint++;
          const distance=Math.max(0,i+.5-end,x*scale-i-.5)/scale;
          if(distance<.5)hits++;
          sx=Math.min(sx,distance);
        }
    }
    return {name,width,hits,paint,room:Math.round(sx*10)/10};
  });
}

export async function inspectSigns({view,doc,ev,png}){
  await view(variants.length*w,h*labels.length);
  await doc(plate());
  const samples=[];
  let prior;
  for(const state of ['over','hit']){
    const items=await ev(switchTo,state);
    if(prior)assert.deepEqual(items,prior);
    prior=items;
    for(const ms of state==='over'?[0,35,85,140,230]:[0,20,45,75,90]){
      await ev(async ms=>{
        for(const a of globalThis.strip)a.currentTime=ms;
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      },ms);
      const rows=await ev(scan,{png:await png(),items});
      samples.push(...rows.map(r=>({...r,ms,state})));
    }
  }
  return samples;
}
export function checkSigns(samples){
  assert.deepEqual(samples.filter(t=>t.hits).slice(0,5),[]);
  for(const label of labels){
    const id=purpose(label);
    assert(samples.some(r=>r.name===id && r.paint>5),'invisible mark '+id);
  }
  console.log('ok -',samples.length,'press and hover marks clear of the reserved label');
}

if(import.meta.main??(process.argv[1]&&realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url)))){
  await pictureLab(async({call,evaluate})=>{
    const {frameTree}=await call('Page.getFrameTree');
    checkSigns(await inspectSigns({
      view:(width,height)=>call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1}),
      doc:html=>call('Page.setDocumentContent',{frameId:frameTree.frame.id,html}),
      ev:evaluate,
      png:async()=>(await call('Page.captureScreenshot',{format:'png'})).data
    }));
  });
}
