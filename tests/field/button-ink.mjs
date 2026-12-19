// node tests/field/button-ink.mjs
// A DOM visibility check can pass even when the browser paints no letters.
// Compare a plain word, the exported button and a blank twin at the same time.
import assert from 'node:assert/strict';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buttonKit } from '../../skills/taste-skill/scripts/lib/button-shapes.mjs';
import { paintTools } from '../../skills/taste-skill/scripts/lib/paint-engine.mjs';
import { pressTools } from '../../skills/taste-skill/scripts/lib/button-source.mjs';
import { pictureLab } from '../../skills/taste-skill/scripts/lib/style-picture.mjs';

const {buttonFiles}=pressTools(buttonKit(),paintTools());
const scenes=[
  ['Watch the film',16,236,false],
  ['Réserver',23,201,true],
  ['Karten für Freitag buchen',18,214,true],
  ['Bühne & Gäste',24,278,false]
];
const cell=318, row=132;
const fixtures=['splice','iris','curtain'].flatMap(style=>scenes.map(([label,px,width,link],i)=>{
  const dark=i%2===0;
  const [color,paper]=dark?['000000','ffffff']:['ffffff','000000'];
  const {files,name}=buttonFiles({label,style,kind:'site',color,paper,suffix:style+'-'+i,href:link?'#view':undefined});
  const html=files['button.html'], css=files['button.css'].replaceAll(':hover','[data-over]');
  return `<style>${css}
    .${name}{width:${width}px;font-size:${px}px}
    .plain .${name} > span{background:none!important;-webkit-text-fill-color:currentColor!important}
    .plate .${name} > span{visibility:hidden}
  </style><main data-bg="${dark?0:255}"><div class="plain">${html}</div><div>${html}</div><div class="plate">${html}</div></main>`;
}));
const sheet=`<!doctype html><meta charset="utf-8"><style>
  body{margin:0;font:16px/1.3 Arial,sans-serif}
  main{display:grid;grid-template-columns:repeat(3,${cell}px);height:${row}px}
  main>div{display:grid;place-items:center}
</style>${fixtures.join('')}`;

function prepare({cell,row}){
  const checks=Array.from(document.querySelectorAll('main'),(line,i)=>{
    const trio=Array.from(line.querySelectorAll('a,button'));
    const rects=trio.map((el,j)=>{
      const range=document.createRange();
      range.selectNodeContents(el.firstElementChild);
      const r=range.getBoundingClientRect();
      return [r.left-j*cell,r.top-i*row,r.width,r.height].map(Math.round);
    });
    const [x,y,w,h]=rects[0];
    const aligned=rects.every(r=>r.join()===rects[0].join());
    for(const node of trio.slice(1))node.dataset.over='';
    return {name:trio[1].className,aligned,x,y,w,h,base:+line.dataset.bg};
  });
  globalThis.still=document.getAnimations();
  for(const a of globalThis.still){a.pause();a.currentTime=0}
  return checks;
}

async function coverage({png,cell,row,checks}){
  const image=new Image();
  image.src='data:image/png;base64,'+png;
  await image.decode();
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true});
  canvas.width=image.width;
  canvas.height=image.height;
  g.drawImage(image,0,0);
  const dw=canvas.width/(3*cell);
  if(!Number.isInteger(dw)||canvas.height!==checks.length*row*dw)throw Error('Unexpected image size');
  return checks.map(({x,y,w,h,base,name},i)=>{
    const read=n=>g.getImageData((x+n*cell)*dw,(y+i*row)*dw,w*dw,h*dw).data;
    const plain=read(0),text=read(1),plate=read(2);
    let solid=0,painted=0,flipped=0;
    for(let k=0;k<plain.length;k+=4){
      if(Math.abs(plate[k]-base)>127)flipped++;
      // A subpixel fringe can be solid red with no green or blue.
      if(Math.min(Math.abs(plain[k]-base),Math.abs(plain[k+1]-base),Math.abs(plain[k+2]-base))<184)continue;
      solid++;
      if(Math.abs(text[k]-plate[k])>92)painted++;
    }
    return {name,solid,visible:painted/solid,flipped:4*flipped/plain.length};
  });
}

export async function inspectInk({view,doc,ev,png}){
  await view(3*cell,row*fixtures.length);
  await doc(sheet);
  const checks=await ev(prepare,{cell,row});
  for(const record of checks)assert(record.aligned,record.name);
  const frames=[0,24,40,52,64,76,88,102,125,155,190,230,60,0];
  const samples=[];
  for(const ms of frames){
    await ev(async ms=>{
      for(const a of globalThis.still)a.currentTime=ms;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
    },ms);
    const list=await ev(coverage,{png:await png(),cell,row,checks});
    for(const m of list)samples.push({...m,ms});
  }
  return samples;
}
export function checkInk(samples) {
  assert.equal(new Set(samples.filter(m=>m.flipped>.1&&m.flipped<.9).map(m=>m.name)).size,fixtures.length);
  const edge=samples.filter(m=>m.visible<.94||m.solid<100||
    m.ms===0&&m.flipped>.02||m.ms===230&&m.flipped<.98);
  assert.deepEqual(edge,[]);
  console.log('ok -',samples.length,'button frames, minimum visible share of solid stroke samples',
    Math.min(...samples.map(m=>m.visible)).toFixed(3));
}

if(import.meta.main??(process.argv[1]&&realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url)))){
  await pictureLab(async({call,evaluate})=>{
    const {frameTree}=await call('Page.getFrameTree');
    checkInk(await inspectInk({
      view:(width,height)=>call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1}),
      doc:html=>call('Page.setDocumentContent',{frameId:frameTree.frame.id,html}),
      ev:evaluate,
      png:async()=>(await call('Page.captureScreenshot',{format:'png'})).data
    }));
  });
}
