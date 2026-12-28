// The same still under a traveling print. No pixel reads or wheel listener.
import './help.mjs';

export function pressFit(summary){
  return /\b(music|musicians?|bands?|gig|gigs|concerts?|screen[ -]?print\w*|posters?|gig[ -]?posters?|record[ -]?label|album covers?|sleeves?|cinemas?|films?|festivals?|zines?|flyers?|theat(?:er|re)s?|musik\w*|konzert\w*|plakat\w*|kino\w*|siebdruck\w*|plattenlabel|bandfotos?)\b/i.test(summary);
}

function halftone(){
  if(!('IntersectionObserver' in window&&'ResizeObserver' in window&&'AbortController' in window))return;
  const flat=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  for(const host of document.querySelectorAll('[data-taste-scene="halftone"]')){
    const photo=host.querySelector(':scope > img');
    if(!photo||host.children.length!==1||host.hasAttribute('data-tp-mounted')||!getComputedStyle(host).getPropertyValue('--tp-ready'))continue;
    const controller=new AbortController(),opts={passive:true,signal:controller.signal};
    const part=(name,parent)=>{
      const el=document.createElement(name?'div':'img');
      if(name)el.className='tp-'+name;
      else el.alt='';
      parent?.append(el);
      return el;
    };
    const proof=part('proof');
    proof.setAttribute('aria-hidden','true');
    const stock=part('stock',proof),front=part(null,part('tone',stock));
    const shade=part('shade',proof),back=part('back',proof),ghost=part(null,back);
    part('curl',back);
    const left=host.hasAttribute('data-left');
    const sign=left?-1:1;
    let live=false,dirty=true,frame=0,last,w,h,near=false;
    const off=()=>{live=false;proof.remove()};
    function layout(){
      dirty=false;last=undefined;
      const path=photo.currentSrc;
      const r=photo.getBoundingClientRect();
      if(flat.matches||!photo.complete||!photo.naturalWidth||!path||!r.height||!r.width||
         r.width*r.height>3800000||r.height>innerHeight*1.6)return off();
      w=photo.offsetWidth;h=photo.offsetHeight;
      if(!w||!h||Math.abs(w-host.clientWidth)>1||Math.abs(h-host.clientHeight)>1)return off();
      const style=getComputedStyle(photo);
      for(const img of [front,ghost]){
        if(img.src!==path){
          if(photo.crossOrigin)img.crossOrigin=photo.crossOrigin;
          img.referrerPolicy=photo.referrerPolicy;
          img.src=path;
        }
        if(!img.complete||!img.naturalWidth)return off();
        img.style.objectPosition=style.objectPosition;
        img.style.objectFit=style.objectFit;
      }
      if(!proof.parentNode)host.append(proof);
      live=true;
    }
    function render(t){
      if(last===t)return;
      last=t;
      const d=Math.sin(Math.PI*t);
      const slope=.129*d;
      const size=Math.min(t,.096+.136*Math.sin(Math.PI*t*.83));
      const x=left?1-t:t;
      const edge=left?'0%':'100%';
      const pct=u=>(100*u).toFixed(3)+'%';
      const a=pct(x-sign*slope/2),z=pct(x+sign*slope/2);
      stock.style.clipPath='polygon('+a+' 0,'+edge+' 0,'+edge+' 100%,'+z+' 100%)';
      proof.style.visibility=t>=1?'hidden':'visible';
      if(size<.002||t===1){back.hidden=shade.hidden=true;return}
      back.hidden=shade.hidden=false;
      const skew=sign*slope*w/h;
      const matrix=(x,k)=>'matrix('+[k,0,skew,1,x*w,0].join(',')+')';
      back.style.transform=matrix(x,size*sign);
      // Reverse the print in the moving fold, keeping both faces registered.
      ghost.style.transform='matrix('+[-sign/size,0,slope*w/(size*h),1,x*sign*w/size,0].join(',')+')';
      const band=.01+size*.51;
      shade.style.transform=matrix(x+sign*size*.91,sign*band);
      shade.style.opacity=Math.min(1,d*3);
    }
    const paint=()=>{
      frame=0;
      if(!near)return;
      if(dirty)layout();
      if(!live)return;
      const r=host.getBoundingClientRect(),vh=innerHeight;
      // A late image on a short page must finish before the scroll limit.
      const doc=document.scrollingElement;
      const end=doc?Math.max(0,doc.scrollHeight-doc.clientHeight-scrollY):vh;
      const length=Math.min(vh*.64,vh*.36+r.height*.36);
      render(ease(Math.max(vh*.56-r.top,length-end)/length));
    };
    const request=()=>{if(near&&!frame&&(live||dirty))frame=requestAnimationFrame(paint)};
    const fit=()=>{dirty=true;request()};
    const watch=new IntersectionObserver(entries=>{
      near=entries[entries.length-1].isIntersecting;request()
    },{rootMargin:'60% 0px'});
    const resize=new ResizeObserver(fit);
    host.setAttribute('data-tp-mounted','');
    watch.observe(host);resize.observe(photo);
    for(const n of [photo,front,ghost]){
      n.addEventListener('load',fit,opts);
      n.addEventListener('error',()=>{if(n===photo||!n.naturalWidth)off()},opts);
    }
    flat.addEventListener('change',()=>flat.matches?off():fit(),opts);
    window.addEventListener('resize',fit,opts);
    document.addEventListener('scroll',request,{...opts,capture:true});
    host.addEventListener('taste:detach',e=>{
      if(e.target!==host)return;
      controller.abort();watch.disconnect();resize.disconnect();
      cancelAnimationFrame(frame);off();host.removeAttribute('data-tp-mounted');
    },opts);
  }
}

const halftoneCSS=`[data-taste-scene="halftone"] {
  --tp-ready: 1;
  --tp-paper: var(--ts-paper,#fff7df);
  --tp-print: var(--ts-ink,#102328);
  --tp-pitch: var(--ts-dot,clamp(4.5px,.75vw,12px));
  position: relative;
  overflow: clip;
  isolation: isolate;
  min-inline-size: 0;
}
[data-taste-scene="halftone"] > img {
  display: block;
  margin: 0;
  width: 100%;
  height: auto;
  max-height: 92svh;
  object-fit: cover;
  object-position: var(--ts-crop,center);
}
[data-taste-scene="halftone"] .tp-proof {
  pointer-events: none;
  user-select: none;
  position: absolute;
  overflow: hidden;
  inset: 0;
}
.tp-proof :is(div,img) {
  position: absolute;
  display: block;
  margin: 0;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  max-width: none;
}
.tp-proof [hidden] {display:none}
.tp-proof .tp-stock {
  isolation: isolate;
  background: var(--tp-paper);
}
.tp-proof .tp-tone {
  filter: grayscale(1) contrast(18);
  mix-blend-mode: multiply;
}
.tp-proof .tp-tone::after {
  content: "";
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle,#000 5%,#fff 76%);
  background-size: var(--tp-pitch) var(--tp-pitch);
  opacity: .53;
}
.tp-proof .tp-stock::after {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--tp-print);
  mix-blend-mode: screen;
}
.tp-proof .tp-back {
  background: var(--tp-paper);
  transform-origin: left center;
  overflow: hidden;
}
.tp-proof .tp-back img {
  transform-origin: left center;
  opacity: .31;
  filter: grayscale(1);
  mix-blend-mode: multiply;
}
.tp-proof .tp-curl {
  background: linear-gradient(90deg, #0007, #43211529 9%, transparent 36%, #fff7 65%, #fff4 76%, #ffeece17 94%, #0003);
}
.tp-proof .tp-shade {
  background: linear-gradient(90deg, #0d11123b, #0d1112a3 18%, #0d111200);
  transform-origin: left center;
  mix-blend-mode: multiply;
}
@media (prefers-reduced-motion: reduce), (forced-colors: active), print {
  [data-taste-scene="halftone"] .tp-proof { display: none; }
}
`;

export function press(src,seed=0){
  const lf=s=>s.replace(/\r\n?/g,'\n');
  const markup=sample=>'<div data-taste-scene="halftone"'+((seed>>>3)&1?' data-left':'')+'>\n'+
    '  <img alt="'+(sample?'Print study':'')+'" src="'+(sample?src:'art-1.jpg')+'">\n</div>\n';
  const script=lf("'use strict';\n("+halftone+")();\n");
  const hint='Scroll to roll back the print. Set --ts-ink, --ts-paper and --ts-crop on the wrapper. Toggle data-left to reverse.';
  return {css:lf(halftoneCSS),script,markup,hint};
}
