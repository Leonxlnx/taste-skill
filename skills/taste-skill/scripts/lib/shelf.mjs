// A product in the opening lands on the selection. The label is still a link
// if scripts fail. Only switch to radio controls once all the art is ready.
import './help.mjs';
import { realpathSync } from 'node:fs';
import { inspectPaint } from './paint-source.mjs';
import { paintTools } from './paint-engine.mjs';
import { fontFiles } from './lettering-files.mjs';
import { withDisplay } from './lettering.mjs';
import { carryCSS } from './carry-sample.mjs';
import { carryScript, code } from './carry.mjs';

const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

export function prepare(title,names,paths){
  const valid=(s,max)=>s.trim()&&s.length<=max&&!/[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]/u.test(s);
  if(!valid(title,72)||!names.every(s=>valid(s,36))||
    new Set(names.map(s=>s.trim().normalize().toLowerCase())).size!==names.length||
    new Set(paths.map(p=>realpathSync(p))).size!==paths.length)
    throw Error('Use a short heading, distinct names and different files. See --help.');
  return async(tab,read,out,lang,form,add)=>{
    const entries=[];
    for(const [i,path]of paths.entries()){
      const {still,samples}=await inspectPaint(tab,read,path);
      const suffix=i?'-'+(i+1):'';
      await add(out,tab,still,form,suffix);
      const {colors}=paintTools().palette(samples,'wash');
      entries.push({name:escape(names[i].trim()),suffix,...colors});
    }
    const type={family:'Instrument Sans',folder:'assets/fonts/instrument-sans',tracking:-.03,title:700,menu:530};
    const face=withDisplay(type,form==='tin'?'rounded':'condensed');
    const fonts=fontFiles(face);
    fonts['font.css']=fonts['font.css'].replace(':root','.ts-shelf').replace('.ts-title','.ts-shelf .ts-title');
    Object.assign(out,fonts,collection(escape(title.trim()),entries,out['wrap.html'],lang));
    out['use.txt']='Open index.html. Copy shelf.html and its linked files as a unit. Keep OFL.txt with the fonts.\n'+
      'Try each choice. Scroll both ways and check halfway. Leave room around the product and below the heading.\n'+
      'For a single item only, use the first design with wrap.html.\n\n'+out['use.txt'];
  };
}

function collection(title,items,preview,lang){
  const [all,pick,look,close]=lang==='de'
    ?['Alle ansehen','Sorte wählen','Näher ansehen','Schließen']
    :['See all','Choose one','Take a closer look','Close'];
  const {name,paper,ink,mark}=items[0];
  const options=items.map(({name,suffix,paper,ink,mark},i)=>
    `<a class="ts-choice" href="label${suffix}.webp" data-paper="${paper}" data-ink="${ink}" data-mark="${mark}">
        <span class="ts-space"><span aria-hidden="true" class="ts-rest" ${i?'data-carry-keep':'data-carry-to'}><span></span></span>
          <img width="1320" height="1320" src="front${suffix}.webp" alt=""></span>
        <span class="ts-name" data-carry-keep>${name}</span>
      </a>`).join('\n      ');
  const fragment=`<div class="ts-shelf" data-taste-carry style="--paper:${paper};--ink:${ink};--mark:${mark}">
  <section class="ts-lead">
    <div class="ts-message">
      <h1 class="ts-title" data-carry-keep>${title}</h1>
      <span data-carry-keep><a href="#ts-range">${all}</a></span>
    </div>
    <div data-carry-from><div><img src="front.webp" alt="${name}" width="1320" height="1320"></div></div>
  </section>
  <div id="ts-range">
    <div class="ts-options" style="--count:${items.length}">
      ${options}
    </div>
    <div class="ts-action" hidden>
      <h2 data-carry-keep id="ts-pick">${pick}</h2>
      <button type="button" data-carry-keep aria-haspopup="dialog">${look}</button>
    </div>
  </div>
  <dialog aria-labelledby="ts-current">
    <div class="ts-tools"><h2 id="ts-current">${name}</h2>
      <button type="button" autofocus>${close}</button></div>
    ${preview.trim()}
  </dialog>
</div>`;
  const page=`<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src data:; img-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="font.css"><link rel="stylesheet" href="wrap.css"><link rel="stylesheet" href="shelf.css">
<style>body{margin:0;color:${ink};background:${paper}}</style>
<script src="wrap.js" defer></script><script src="shelf.js" defer></script>
</head><body><main>
${fragment}
</main></body></html>\n`;
  return {'index.html':page,'shelf.html':fragment+'\n','shelf.css':carryCSS+styles,
    'shelf.js':carryScript(false,code)+';('+play+')();\n'};
}

async function play(){
  const root=document.querySelector('.ts-shelf');
  if(!root)return;
  const one=s=>root.querySelector(s),many=s=>[...root.querySelectorAll(s)];
  const group=one('.ts-options'),links=many('.ts-choice'),dialog=one('dialog');
  const host=one('[data-ts-wrap]'),lead=one('[data-carry-from] img'),target=one('[data-carry-to]');
  const open=one('.ts-action button'),name=one('#ts-current');
  if(!dialog?.showModal||!host||!lead||!target||!open||!name||!links.length)return;
  const labels=links.map(a=>{
    const img=new Image();
    img.src=a.href;
    return img;
  });
  try{await Promise.all([...labels,...many('.ts-choice img')].map(img=>img.decode()))}
  catch{return}
  const choices=links.map((a,i)=>{
    const label=document.createElement('label');
    const radio=document.createElement('input');
    radio.type='radio';radio.name='ts-range';radio.value=i;radio.checked=i===0;
    label.className=a.className;
    label.append(radio,...a.children);
    a.replaceWith(label);
    return label;
  });
  function select(index){
    const next=choices[index],label=labels[index];
    if(!next)return;
    const space=next.querySelector('.ts-space');
    if(!space.contains(target)){
      const vacant=space.querySelector('.ts-rest');
      target.before(vacant);
      space.prepend(target);
    }
    const src=space.querySelector('img').getAttribute('src');
    name.textContent=next.querySelector('.ts-name').textContent;
    for(const node of [lead,one('.ts-vessel img')]){
      node.src=src;node.alt=name.textContent;
    }
    const colors=links[index].dataset;
    for(const key of ['paper','mark','ink'])root.style.setProperty('--'+key,colors[key]);
    one('.ts-direct').href=label.src;
    root.dispatchEvent(new Event('taste:measure'));
  }
  const value=()=>Number(group.querySelector(':checked')?.value||0);
  group.setAttribute('role','radiogroup');
  group.setAttribute('aria-labelledby','ts-pick');
  group.addEventListener('change',()=>select(value()));
  window.addEventListener('pageshow',()=>select(value()));
  open.addEventListener('click',()=>{
    const source=labels[value()];
    dialog.showModal();
    host.dispatchEvent(new CustomEvent('taste:wrap',{detail:{source,turn:0,flat:false,immediate:true}}));
    dialog.scrollTop=0;
  });
  one('.ts-tools button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>open.focus({preventScroll:true}));
  one('.ts-action').hidden=false;
  select(value());
}

const styles=`
.ts-shelf{
  --inset:clamp(1.25rem,5vw,7.5rem);color-scheme:only light;
  position:relative;background:var(--paper);color:var(--ink);overflow-wrap:anywhere;
  font:540 clamp(1.05rem,1.35vw,1.55rem)/1.23 "Instrument Sans",system-ui,sans-serif;
}
.ts-shelf *{box-sizing:border-box;min-width:0}
.ts-shelf [hidden]{display:none}
.ts-shelf img{display:block;width:100%;height:auto;user-select:none;-webkit-user-drag:none}
.ts-shelf :is(h1,h2){line-height:.98;text-wrap:balance;margin:0}
.ts-shelf :is(button,input){font:inherit;cursor:pointer}
.ts-shelf a{color:inherit;text-underline-offset:.18em}
.ts-shelf :focus-visible{outline:3px solid currentColor;outline-offset:6px}
.ts-shelf .ts-lead{
  display:grid;grid-template-columns:52% 48%;align-items:center;
  position:relative;min-height:min(100svh,78vw);padding:4vw var(--inset) 7vw;
}
.ts-lead:before,.ts-lead:after{
  content:'';pointer-events:none;position:absolute;inset:0;z-index:-1;
  background:linear-gradient(120deg,var(--mark) 0%,transparent 60%);
  clip-path:polygon(0 0,58% 0,19% 100%,0 100%);opacity:.69
}
.ts-lead:after{
  background:repeating-linear-gradient(119deg,#fff6 0 7.1vw,#fff5 7.35vw,transparent 7.85vw 10.3vw,#fff5 10.9vw);
  clip-path:polygon(0 0,42% 0,7% 100%,0 100%);opacity:.6
}
.ts-lead [data-carry-from]{grid-area:1/1;position:relative;width:min(93%,81svh);aspect-ratio:1;justify-self:center}
.ts-lead [data-carry-from] img{
  transform:rotate(calc((-13deg) * (1 - var(--ts-travel,0))));
  filter:drop-shadow(.25vw .35vw .4vw #24120921) drop-shadow(2vw 3.2vw 1.48vw #23160840)
}
.ts-shelf .ts-message{grid-column:2;display:grid;justify-items:start;align-content:center;gap:clamp(1.5rem,3.8vw,5rem)}
.ts-message h1{font-size:clamp(3rem,8vw,11rem)}
.ts-shelf :is(.ts-message a,.ts-action button){
  display:inline-block;max-width:100%;min-height:44px;text-align:center;padding:1.04em 1.92em;
  background:var(--ink);border:1px solid var(--ink);color:var(--paper);
  font-weight:645;text-decoration:none;line-height:1.18
}
.ts-shelf :is(.ts-message a,.ts-action button):focus-visible{outline-color:var(--ink)}
.ts-shelf :is(.ts-message a,.ts-action button){border-radius:8em}
.ts-shelf :is(.ts-message a,.ts-action button):hover{text-decoration:underline;text-underline-offset:.2em}
@media(min-width:22.001em) and (forced-colors:none){
  .ts-shelf:has([data-ts-wrap=tin]) .ts-message a{
    border-radius:0;padding-inline:2.6em 1.52em;position:relative;
    clip-path:polygon(0 28%,.87em 0,100% 0,100% 100%,.87em 100%,0 72%)
  }
  .ts-shelf .ts-message a:focus-visible{outline-offset:-6px;outline-color:var(--paper)}
  .ts-shelf:has([data-ts-wrap=tin]) .ts-message a:before{
    content:'';position:absolute;left:.94em;top:50%;transform:translateY(-50%);
    width:.66em;height:.66em;border-radius:50%;background:var(--paper)
  }
}
.ts-shelf #ts-range{padding:10vw var(--inset) clamp(3rem,6vw,8rem);background:color-mix(in srgb,var(--paper) 22%,white)}
.ts-shelf :is(.ts-options,.ts-action,.ts-tools){display:flex;justify-content:space-between;align-items:center;gap:1em}
.ts-shelf .ts-options{gap:2vw;align-items:stretch;justify-content:center}
.ts-shelf .ts-choice{
  min-height:44px;display:grid;grid-template-rows:auto 1fr;justify-items:center;align-items:start;
  flex:1;max-width:35vw;position:relative;gap:1.13em;text-align:center;cursor:pointer
}
.ts-choice input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0}
.ts-choice:has(:focus-visible){outline:3px solid;outline-offset:4px}
.ts-shelf .ts-space{display:block;position:relative;width:100%;pointer-events:none}
.ts-shelf .ts-rest{position:absolute;inset:7% 11%}
.ts-shelf .ts-rest[data-carry-to]{inset:0}
.ts-shelf[data-carry-state=moving] .ts-rest[data-carry-to]+img{visibility:hidden}
.ts-rest[data-carry-keep]+img{transform:scale(.88)}
.ts-choice .ts-name{font-size:clamp(1.125rem,2.1vw,3rem);font-weight:600;pointer-events:none}
.ts-choice:has(:checked) .ts-name,.ts-choice:hover .ts-name{text-decoration:underline;text-underline-offset:.17em}
.ts-shelf .ts-action{flex-wrap:wrap;margin-top:clamp(2rem,4vw,6rem)}
.ts-shelf h2{font-size:clamp(1.9rem,4.2vw,6rem);letter-spacing:-.03em}
.ts-shelf dialog{
  background:var(--paper);color:var(--ink);width:100%;height:100dvh;
  max-width:none;max-height:none;padding:1.5rem var(--inset);border:none;overflow:auto;overscroll-behavior:contain
}
.ts-shelf dialog::backdrop{background:var(--paper)}
body:has(.ts-shelf dialog[open]){overflow:hidden}
.ts-shelf .ts-tools{flex-wrap:wrap;gap:.5em}
.ts-tools button{border:0;background:transparent;color:inherit;min-height:44px;text-decoration:underline;text-underline-offset:.2em}
.ts-shelf [data-ts-wrap]{width:min(97%,71svh,54rem);margin:auto}
@media(min-width:54.001em) and (prefers-reduced-motion:no-preference){
  html:has(.ts-shelf[data-carry-state=moving]){scroll-behavior:smooth}
  .ts-shelf .ts-rest[data-carry-keep]+img,.ts-shelf .ts-message a{transition:transform .35s ease-out}
  .ts-shelf .ts-message a:hover{transform:rotate(-4deg);transform-origin:20% center}
}
@media(max-width:54em){
  .ts-shelf .ts-lead{display:flex;flex-direction:column;justify-content:center;gap:1.75rem;padding-block:2.4rem;overflow:clip}
  .ts-lead:before{clip-path:polygon(0 0,100% 0,100% 15%,0 67%)}
  .ts-lead:after{clip-path:polygon(0 0,90% 0,0 49%)}
  .ts-shelf .ts-message{justify-items:center;text-align:center}
  .ts-message h1{font-size:clamp(2.6rem,10vw,6rem)}
  .ts-lead [data-carry-from]{order:-1;width:min(81vw,46svh)}
  .ts-shelf .ts-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.7rem 3vw}
  .ts-shelf .ts-choice{max-width:none;gap:.42em}
  .ts-options:has(:last-child:nth-child(3)) .ts-choice:first-child{grid-column:1/-1;width:50%;justify-self:center}
}
@media(max-width:22em){
  .ts-shelf .ts-options{grid-template-columns:minmax(0,1fr)}
  .ts-shelf .ts-choice,.ts-options:has(:last-child:nth-child(3)) .ts-choice:first-child{
    width:100%;grid-template-columns:39% 1fr;grid-template-rows:auto;align-items:center;justify-items:start;text-align:start
  }
  .ts-message h1{font-size:1.95rem}
  .ts-shelf h2{font-size:1.55rem}
  .ts-shelf :is(.ts-message a,.ts-action button){padding-inline:.75em}
}
@media print,(prefers-reduced-motion:reduce){
  .ts-shelf[data-carry-state=moving] .ts-rest[data-carry-to]+img{visibility:visible}
}
`;
