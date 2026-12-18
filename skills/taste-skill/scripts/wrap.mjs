#!/usr/bin/env node
/*
  Show one full, flat label on a rotating can or tin. Node 22+ and Chrome or Edge.
    node <skill>/scripts/wrap.mjs label.png --form tin
  Use --form can or tin. Put the front in the center. Width must be 1.2 to 4.5
  times the height. Use opaque artwork, no crop marks. Add --lang de for German
  or --json for the output path. Use one trusted JPEG, PNG, WebP or AVIF image
  up to 12 MiB and 50 MP. Runs offline. The new .taste-skill/wrap folder
  contains a WebP copy up to 2000 px. Keep private. Open index.html and use.txt.

  For a collection use 2 to 4 labels, a heading and one name per file in order.
    node <skill>/scripts/wrap.mjs a.png b.png --form tin --shelf "Tea for two" --name Mint --name Rose
  The opening, selection and viewer include every product and name. Keep private.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { pictureLab, picture } from './lib/style-picture.mjs';
import { reserve } from './lib/style-folders.mjs';
import { writeNew } from './lib/files.mjs';
import { projectLabel, mountLabel } from './lib/cylinder.mjs';

async function poster({src,form}) {
  const img=new Image();
  img.src=src;
  await img.decode();
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1320;
  if(!globalThis.projectLabel(canvas,img,{form}))return;
  return canvas.toDataURL('image/webp',.96);
}

function output(form,de){
  const [item,show,flat,left,right]=de?
    [form==='tin'?'Metalldose':'Getränkedose','Dose zeigen','Etikett ansehen','Links drehen','Rechts drehen']:
    [form==='tin'?'Tin':'Can',form==='tin'?'Show tin':'Show can','View label','Turn left','Turn right'];
  const fragment=`<figure data-ts-wrap="${form}">
  <div class="ts-vessel">
    <img alt="${item}" src="front.webp" width="1320" height="1320">
    <img src="label.webp" hidden alt="" data-print>
    <canvas aria-hidden="true"></canvas>
  </div>
  <a class="ts-direct" href="label.webp">${flat}</a>
  <div class="ts-turn" hidden>
    <button type="button" data-back>${left}</button>
    <button type="button" data-show="${show}">${flat}</button>
    <button type="button" data-next>${right}</button>
  </div>
</figure>
`;
  return {
    'wrap.html':fragment,
    'index.html':`<!doctype html>
<html lang="${de?'de':'en'}">
<head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${item}</title>
<link rel="stylesheet" href="wrap.css">
<style>
body { margin: 0; font: 520 1.05rem/1.35 system-ui,sans-serif; }
main { min-height: 100svh; display: grid; place-items: center; background: #f1f2f3; color: #141518; }
figure { width: min(94vw,76svh,48rem); padding-block: 4svh; }
</style>
<script src="wrap.js" defer></script>
</head>
<body><main>
${fragment}</main></body></html>
`,
    'wrap.css':`[data-ts-wrap] { margin: 0; min-width: 0; color: inherit; }
[data-ts-wrap] .ts-vessel {
  position: relative; width: 100%; aspect-ratio: 1;
}
[data-ts-wrap] .ts-vessel > :is(img,canvas) {
  position: absolute; inset: 0; width: 100%; height: 100%; display: block;
  user-select: none; -webkit-user-drag: none; object-fit: contain;
}
[data-ts-wrap] .ts-vessel > [hidden],
[data-ts-wrap] [hidden], [data-ts-wrap][data-ready] .ts-direct { display: none; }
[data-ts-wrap][data-ready] .ts-vessel > img:not([hidden]) { opacity: 0; }
[data-ts-wrap][data-ready]:not([data-flat]) .ts-vessel {
  touch-action: pan-y pinch-zoom; cursor: grab;
}
[data-ts-wrap][data-ready]:not([data-flat]) .ts-vessel:active { cursor: grabbing; }
[data-ts-wrap] .ts-direct { display: block; text-align: center; color: inherit; }
[data-ts-wrap] .ts-turn {
  display: flex; justify-content: center; align-items: center;
  flex-wrap: wrap; gap: .5em 1.4em; padding-block: .5em;
}
[data-ts-wrap] .ts-turn button {
  min-height: 44px; min-width: 44px; max-width: 100%; padding: 0;
  color: inherit; background: none; font: inherit; cursor: pointer;
  border: 0; overflow-wrap: anywhere;
}
[data-ts-wrap] .ts-turn button:enabled:hover,[data-ts-wrap] .ts-turn [data-show] {
  text-decoration: underline; text-underline-offset: .22em;
}
[data-ts-wrap] .ts-turn button:disabled { visibility: hidden; }
@media (max-width: 24em) { [data-ts-wrap] .ts-turn button:disabled { display: none; } }
[data-ts-wrap] :focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
`,
    'wrap.js':`(function(mount,project){
  for(const host of document.querySelectorAll('[data-ts-wrap]'))mount(host,project);
})(${mountLabel},${projectLabel});
`,
    'use.txt':`Keep the original design flat for printing. The files here are previews.
Use only cleared work. The label file and the poster contain the artwork.
Put key type in the middle quarter. Join the design at its left and right edges.
Use opaque artwork. Check the actual proportions, print, seams and colors against your product.

Copy wrap.html into your page and load wrap.css and deferred wrap.js once.
Keep front.webp and label.webp with the fragment or change the paths.
Replace the short image description. Give all details and choices in real text.
Keep the controls by the result. Try a short drag, keyboard, touch and reduced motion.
The viewer runs offline. The fallback shows the front and links to the complete label.

For a configurator you can pass your own ready image or canvas with the same proportions.
The optional turn is measured in revolutions, .25 for a quarter turn.
Use flat: true to show the whole design and immediate: true for direct manipulation.
For example, after a text field changes and you have drawn your label on a canvas:

  const host = document.querySelector('[data-ts-wrap]');
  host.dispatchEvent(new CustomEvent('taste:wrap', {detail: {source: canvas}}));

Present personalized text in the page too. Update the fallback if you change the artwork.
`
  };
}

async function addLabel(result,tab,still,form,suffix=''){
  const {src,original:[w,h]}=still;
  if(w<1.2*h||w>4.5*h)throw Error('Use a flat label with a width of 1.2 to 4.5 times its height.');
  const front=await tab.evaluate(poster,{src,form});
  for(const [name,url] of [['label',src],['front',front]]){
    if(!url?.startsWith('data:image/webp;base64,'))throw Error('Check image and browser support.');
    result[name+suffix+'.webp']=Buffer.from(url.split(',')[1],'base64');
  }
}

async function run(){
  const {values:{form,lang,json,shelf,name=[]},positionals:files}=parseArgs({allowPositionals:true,options:{
    json:{type:'boolean'},shelf:{type:'string'},name:{type:'string',multiple:true},form:{type:'string'},lang:{type:'string',default:'en'}
  }});
  if(!['can','tin'].includes(form)||!['en','de'].includes(lang)||
    (shelf===undefined?(files.length!==1||name.length):files.length<2||files.length>4||name.length!==files.length))
    throw Error('Use one label or a named collection, with --form can or tin. See --help.');
  const paths=files.map(f=>picture(f).file),result=output(form,lang==='de');
  const set=shelf===undefined?null:(await import('./lib/shelf.mjs')).prepare(shelf,name,paths);
  await pictureLab(async(tab,read)=>{
    await tab.call('Runtime.evaluate',{expression:'globalThis.projectLabel='+projectLabel});
    if(!set)return addLabel(result,tab,await read(paths[0]),form);
    await set(tab,read,result,lang,form,addLabel);
  });
  const folder=reserve('.taste-skill/wrap');
  for(const [name,data]of Object.entries(result))writeNew(folder+'/'+name,data);
  console.log(json?JSON.stringify({folder,form}):'Open '+folder+'/index.html and use.txt. Keep label copies private.');
}

run().catch(err=>{
  console.error('wrap: '+(err.code?'Check flags, local image and output folder. See --help.':err.message));
  process.exitCode=1;
});
