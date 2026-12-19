// A panorama folds along four creases as the meeting details come into
// view. Phones open all four leaves above the copy. No pinned screen.
import './help.mjs';
import { preview } from './closing-art.mjs';

function mount(host){
  const shot=host.querySelector(':scope > .tm-shot');
  const img=shot?.querySelector(':scope > img');
  const notes=host.querySelector(':scope > .tm-notes');
  if(!img||!notes||!img.decode||shot.children.length!==1||host.hasAttribute('data-tm-ready')||
    !window.ResizeObserver||!window.IntersectionObserver||
    !getComputedStyle(host).getPropertyValue('--tm-layout'))return;
  const life=new AbortController();
  const on=(el,key,fn)=>el.addEventListener(key,fn,{passive:true,signal:life.signal});
  const calm=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const sheet=document.createElement('div');
  sheet.setAttribute('aria-hidden','true');
  sheet.className='tm-panels';
  const leaves=Array.from({length:4},()=>{
    const page=document.createElement('div'),photo=document.createElement('img');
    photo.alt='';
    photo.draggable=false;
    page.append(photo);
    sheet.append(page);
    return {page,photo};
  });
  let id=0,live=false,source='',decoded=false;
  const hide=()=>{
    sheet.hidden=true;
    host.removeAttribute('data-tm-open');
    host.removeAttribute('data-tm-wait');
  };
  hide();
  host.setAttribute('data-tm-ready','');
  host.append(sheet);
  function paint(){
    id=0;
    if(!host.isConnected)return end();
    if(!live||calm.matches||host.matches(':focus-within')||!img.complete||!img.naturalWidth)return hide();
    const src=img.currentSrc||img.src;
    if(source!==src){
      source=src;
      decoded=false;
      hide();
      for(const {photo} of leaves)photo.src=src;
      Promise.all(leaves.map(({photo})=>photo.decode())).then(()=>{
        if(source!==src||life.signal.aborted)return;
        decoded=true;
        queue();
      },()=>{});
    }
    if(!decoded)return;
    const r=host.getBoundingClientRect();
    const w=host.clientWidth,h=shot.clientHeight;
    const narrow=shot.clientWidth>w*.75;
    const right=host.hasAttribute('data-right');
    const tail=document.documentElement.scrollHeight-scrollY-r.top;
    const start=innerHeight*.9,finish=Math.max(innerHeight*(narrow ? .28 : .42),innerHeight-tail+32);
    if(w<260||h<84||start-finish<innerHeight*.25)return hide();
    const t=Math.max(0,Math.min(1,(start-r.top)/(start-finish)));
    const u=t*t*(3-2*t);
    const k=narrow ? .24+.76*u : (1-u)**1.55;
    if(t===1)return hide();
    const v=narrow?w/4:w/8;
    const width=v*k,depth=v*Math.sqrt(1-k*k),angle=Math.acos(k);
    const dir=right?-1:1;
    const origin=narrow?(w-4*width)/2:w/2;
    const pos=getComputedStyle(img).objectPosition;
    host.toggleAttribute('data-tm-wait',!narrow&&k>.105);
    host.setAttribute('data-tm-open','');
    sheet.hidden=false;
    sheet.style.height=h+'px';
    sheet.style.perspective=Math.round(Math.max(900,w*2.15))+'px';
    for(const [i,{page,photo}] of leaves.entries()){
      const odd=i%2;
      const x=right?w-origin-i*width:origin+i*width;
      const crop=(narrow?0:w/2)+i*v;
      const offset=right?w-crop-v:crop;
      page.style.width=v+.48+'px';
      page.style.transformOrigin=right?'right':'left';
      page.style.transform='translate3d('+(right?x-v-.48:x)+'px,0,'+(odd?depth:0)+'px) rotateY('+(odd?dir:-dir)*angle+'rad)';
      page.style.setProperty('--tm-shadow',(angle*(odd ? .36 : .04)).toFixed(3));
      photo.style.width=w+'px';
      photo.style.left=-offset+'px';
      photo.style.objectPosition=pos;
    }
  }
  function queue(){
    if(!id&&live&&!life.signal.aborted)id=requestAnimationFrame(paint);
  }
  const ro=new ResizeObserver(queue);
  const io=new IntersectionObserver(([entry])=>{
    live=entry.isIntersecting;
    if(live)queue();else hide();
  },{rootMargin:'15% 0px'});
  function end(){
    life.abort();io.disconnect();ro.disconnect();
    cancelAnimationFrame(id);
    hide();
    sheet.remove();
    host.removeAttribute('data-tm-ready');
  }
  io.observe(host);ro.observe(host);ro.observe(shot);
  on(window,'scroll',queue);on(window,'resize',queue);on(calm,'change',queue);
  on(host,'focusin',hide);on(host,'focusout',queue);
  on(img,'load',queue);on(img,'error',hide);
  on(host,'taste:detach',e=>{if(e.target===host)end()});
}

const style=`
& {
  --tm-layout: 1;
  margin-block: min(4vw,3rem);
  display: grid;
  grid-template-columns: repeat(2,minmax(0,1fr));
  position: relative;
  isolation: isolate;
  overflow-x: clip;
  overflow-y: visible;
}
& .tm-shot {
  position: relative;
  overflow: clip;
  min-height: clamp(20rem,41vw,75svh);
}
& .tm-shot img, & .tm-panels img {
  position: absolute;
  display: block;
  top: 0;
  left: 0;
  margin: 0;
  height: 100%;
  width: 200%;
  max-width: none;
  object-fit: cover;
  object-position: var(--tm-crop,center);
}
& .tm-notes {
  padding: clamp(2rem,6vw,7.5rem);
  min-width: 0;
  overflow-wrap: anywhere;
  align-self: center;
}
& .tm-notes h2 {
  margin: 0;
  font: inherit;
  font-weight: 580;
  line-height: 1.03;
  font-size: clamp(2.3rem,5vw,7.6rem);
  letter-spacing: -.033em;
  text-wrap: balance;
}
& .tm-notes p { line-height: 1.5; max-width: 36ch; text-wrap: pretty; }
&[data-right] .tm-shot { grid-column: 2; grid-row: 1; }
&[data-right] .tm-shot img { left: auto; right: 0; }
&[data-right] .tm-notes { grid-column: 1; grid-row: 1; }
& .tm-panels {
  position: absolute;
  top: 0; left: 0;
  width: 100%;
  pointer-events: none;
  user-select: none;
  transform-style: preserve-3d;
}
& .tm-panels[hidden] { display: none; }
& .tm-panels > div {
  position: absolute;
  overflow: hidden;
  inset: 0 auto 0 0;
}
& .tm-panels > div::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, #0c0803 0%, #211609 40%, #543620);
  opacity: var(--tm-shadow);
}
@media (width <= 760px) {
  & { display: block; }
  & .tm-shot { min-height: 0; aspect-ratio: 1.3; }
  & .tm-shot img { width: 100%; }
  & .tm-notes { padding: clamp(1.5rem,7vw,3rem) 6%; }
  & .tm-notes h2 { font-size: clamp(2rem,9vw,4rem); }
}
@media screen and (prefers-reduced-motion:no-preference) and (forced-colors:none) {
  &[data-tm-wait] .tm-notes { opacity: 0; pointer-events: none; }
  &[data-tm-open]:not([data-tm-wait]) .tm-notes { transition: opacity .16s ease-out; }
  @media (width <= 760px) { &[data-tm-open] .tm-shot img { opacity: 0; } }
}
@media print, (prefers-reduced-motion: reduce), (forced-colors: active) {
  & .tm-panels { display: none; }
}
`;

export function mapfold(stills,seed=0){
  const lf=s=>s.replace(/\r\n?/g,'\n');
  const css=lf(style.trim().replaceAll('&','[data-taste-scene="mapfold"]')+'\n');
  const js=lf("(()=>{\n'use strict';\n"+mount+'\nfor(const el of document.querySelectorAll(\'[data-taste-scene="mapfold"]\'))mount(el);\n})();\n');
  const markup=sample=>'<section data-taste-scene="mapfold"'+((seed>>>3)&1?' data-right':'')+'>\n'+
    '  <div class="tm-shot"><img src="'+(sample?stills?.[0]??preview(true,0,(seed>>>3)&1?1:-1):'view-1.webp')+'" alt="'+
    (sample?(stills?'Picture 1':'Lake below the mountains'):'')+'" loading="lazy"></div>\n'+
    '  <div class="tm-notes">\n'+
    '    <h2>'+(sample?'The last boat':'<!-- Selected trip or stay -->')+'</h2>\n'+
    '    <p>'+(sample?'Meet your guide on the pier ten minutes before the boat leaves.':'<!-- Meeting point or arrival details -->')+'</p>\n'+
    '    '+(sample?'<a href="#top">Check the time</a>':'<!-- Chosen date, cost and action. Keep edits here. -->')+'\n'+
    '  </div>\n</section>\n';
  const hints='Use one wide view. Keep the important half on the left or add data-right. Set --tm-crop. Check both crops.';
  const page=`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Folded view</title>
<link rel="stylesheet" href="scene.css">
<style>
body { margin: 0; color: #183229; background: #e5eee7; font: 115%/1.5 system-ui; }
header { padding: 14svh 7%; min-height: 63svh; }
header p { max-width: 43ch; }
main { --tm-crop: center 62%; background: #f5f4ed; margin-bottom: 15svh; }
a { color: inherit; }
</style>
<body><header id="top"><h1>Lake crossing at 6 pm</h1><p>Sample trip. ${hints}</p></header>
<main>
${markup(true)}
</main><script defer src="scene.js"></script></body></html>
`;
  return {'scene.js':js,'scene.css':css,'scene.html':lf(page),
    'scene-template.html':'<!-- Last section before the footer. Link scene.css and defer scene.js.\n  '+hints+'\n  Fill src, alt and the actual terms. Use taste:detach before removal. -->\n'+markup(false)};
}
