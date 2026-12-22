// Scroll along a circular projection wall. Local stills only.
import './help.mjs';
import { cameraScript } from './chapter-stage.mjs';

export const arcCue='Project the stills along one curved wall. Keep faces inside the crop. Put each title at the same spot below.';
export const arcMatch=summary=>/\b(?:film|cinema|screenings?|movie|theatre|stage|trailer|reel|sound design|composer|exhibition|photograph(?:y|er)|gallery|museum|kino|filme?|galerie|ausstellung|fotograf\w*)s?\b/i.test(summary);

export const arcStyle=`[data-taste-chapter=arc]{
  --tz-h:calc(100svh - var(--tc-top,0px));
  --tz-edge:clamp(1.35rem,6.1vw,8rem);
  background:#0d0e10;color:white;position:relative;isolation:isolate;
}
[data-taste-chapter=arc] :is(section,.tc-art,.tc-copy){margin:0;box-sizing:border-box;min-width:0}
[data-taste-chapter=arc] > section{display:grid;position:relative;padding:0;scroll-margin-top:var(--tc-top,0px)}
[data-taste-chapter=arc] .tc-art{overflow:hidden}
[data-taste-chapter=arc] .tc-art img{width:100%;height:auto;max-height:85svh;display:block;object-fit:cover}
[data-taste-chapter=arc] .tc-copy{display:grid;justify-items:center;text-align:center;align-content:start;
  gap:clamp(.65rem,1.5svh,1.25rem);padding:clamp(1.25rem,3.8svh,4rem) var(--tz-edge);overflow-wrap:anywhere}
[data-taste-chapter=arc] h2{color:inherit;font-size:clamp(2rem,min(7.5vw,9.5svh),9rem);line-height:1;letter-spacing:-.043em;margin:0;text-wrap:balance}
[data-taste-chapter=arc] .tc-copy p {color:inherit;font-size:clamp(1.075rem,1.44vw,1.5rem);line-height:1.35;max-width:54ch;margin:0;text-wrap:balance}
[data-taste-chapter=arc] .tc-copy :is(p+*,h2+*+*){margin-top:1rem}
[data-taste-chapter=arc] .tc-copy a{color:inherit;text-underline-offset:.2em}
@media(max-width:800px){
 [data-taste-chapter=arc] h2{font-size:clamp(2rem,10vw,3.7rem)}
}
[data-taste-chapter=arc][data-tc-run]{
  display:grid;grid-template-columns:minmax(0,1fr);
  grid-template-rows:repeat(var(--tz-n),var(--tz-h));overflow:clip;
}
[data-taste-chapter=arc][data-tc-run] > section{
  align-content:end;grid-column:1;grid-row:var(--tz-row);pointer-events:none;
}
[data-taste-chapter=arc][data-tc-run] .tc-art{position:absolute;height:1px;width:1px;clip-path:inset(50%)}
[data-taste-chapter=arc][data-tc-run] .tc-copy{
  align-self:center;transform:translate3d(0,var(--tz-y,0px),0);pointer-events:auto;
}
[data-taste-chapter=arc][data-tc-run] > [data-tz-hide] .tc-copy{opacity:0;pointer-events:none}
[data-taste-chapter=arc] .tz-room{
  position:sticky;top:var(--tc-top,0px);align-self:start;grid-area:1 / 1 / -1;
  height:var(--tz-h);overflow:hidden;pointer-events:none;
}
[data-taste-chapter=arc] .tz-room canvas{width:100%;height:100%;display:block;position:absolute;inset:0}
[data-taste-chapter=arc] .tz-room canvas:first-child{filter:blur(max(22px,3vw)) saturate(1.6);opacity:.35}
[data-taste-chapter=arc] .tc-copy:focus-visible {outline:2px solid currentColor;outline-offset:-.65rem}
`;

// Cast a series of images on the inside of a curved wall above a dark floor.
function project(ctx,light,images,centres,at,height){
  const w=ctx.canvas.width,h=ctx.canvas.height,r=w/h;
  const n=images.length,clamp=x=>Math.min(1,Math.max(0,x));
  const k=clamp(1-Math.abs(at-Math.round(at))*2);
  const close=k*k*(3-2*k);
  const A=clamp(1-at),B=clamp(1-(n-1-at));
  const edge=(A-B)**3;
  const inset=r<1 ? .04 : .075;
  const zoom=1-(1-close)*.18;
  const f=w*(r<1?1.06:.83);
  const band=2*Math.atan(w*(r<1 ? .824 : .695)*zoom/(2*f)),gap=(r<1 ? .031 : .014);
  const limit=Math.atan(w*.5/f);
  const pan=edge*(limit-band/2)*(n===2?1:clamp((k-.03)/.9));
  const H=h*(1-inset*1.6-height)*zoom;
  const cy=h*(1-height)*.505;
  const columns=Math.max(1,Math.ceil(w/1000));
  ctx.clearRect(0,0,w,h);
  for(let i=0;i<n;i++){
    const source=images[i],a=(i-at)*(band+gap)-band/2-pan;
    if(a>limit||a+band<-limit)continue;
    // Keep the side screens one stop dimmer. The brighter one owns the caption.
    ctx.globalAlpha=1-.6*clamp((Math.abs(i-at)-.25)*2);
    const sw=source.naturalWidth||source.width,sh=source.naturalHeight||source.height;
    const ww=f*band;
    const sz=Math.max(ww/sw,H/sh),clipW=ww/sz,clipH=H/sz;
    const ox=centres[i][0]*(sw-clipW),oy=centres[i][1]*(sh-clipH);
    const start=Math.max(0,Math.round(w*.5+f*Math.tan(Math.max(-limit,a))));
    const end=Math.min(w,Math.round(w*.5+f*Math.tan(Math.min(limit,a+band))));
    const angle=x=>Math.atan((x-w*.5)/f);
    for(let x=start;x<end;x+=columns){
      const size=Math.min(end-x,columns);
      const u=clamp((angle(x)-a)/band),v=clamp((angle(x+size)-a)/band);
      const y=H*.5/Math.cos(angle(x+size*.5));
      if(v>u)ctx.drawImage(source,ox+u*clipW,oy,(v-u)*clipW,clipH,x,cy-y,size,y*2);
    }
  }
  ctx.globalAlpha=1;
  const b=light.canvas;
  light.clearRect(0,0,b.width,b.height);
  const sy=Math.min(h,cy+H*.5);
  light.drawImage(ctx.canvas,0,0,w,h,0,0,b.width,b.height);
  light.save();
  light.scale(1,-1);
  light.drawImage(ctx.canvas,0,0,w,sy,0,-b.height*1.85*(sy/h),b.width,b.height*.86*(sy/h));
  light.restore();
  const g=ctx.createLinearGradient(0,cy,0,cy+H*.625);
  g.addColorStop(0,'#0000');g.addColorStop(1,'#0005');
  ctx.globalCompositeOperation='source-atop';ctx.fillStyle=g;ctx.fillRect(0,cy,w,h);
  ctx.globalCompositeOperation='source-over';
}

function room({root,steps,text,n,img,wall,unit,smooth,project}){
  const auto=text.map(t=>!t.hasAttribute('tabindex'));
  const c=document.createElement('canvas'),l=document.createElement('canvas');
  const ctx=c.getContext('2d'),light=l.getContext('2d');
  if(!ctx||!light)return;
  l.width=96;l.height=70;
  wall.className='tz-room';wall.append(l,c);
  let projected=-1,frames;
  // Rasterise vector previews once, never once per column.
  const cache=new WeakMap();
  function still(im){
    const url=im.currentSrc;
    if(!/^(?:data:image\/svg)|\.svg(?:$|[?#])/i.test(url.slice(0,512)))return im;
    if(cache.get(im)?.url===url)return cache.get(im).pic;
    const pic=document.createElement('canvas'),pen=pic.getContext('2d');
    if(!pen)return im;
    const f=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight));
    pic.width=Math.max(1,Math.round(im.naturalWidth*f));
    pic.height=Math.max(1,Math.round(im.naturalHeight*f));
    pen.drawImage(im,0,0,pic.width,pic.height);cache.set(im,{url,pic});
    return pic;
  }
  let mount=false,centres,hh,H,last=-3,chosen=-1,wipe;
  function off(){
    wipe?.cancel();
    mount=false;wall.remove();last=-3;chosen=-1;
    root.removeAttribute('data-tc-run');root.style.removeProperty('--tz-n');
    for(const [i,t] of text.entries()){
      steps[i].style.removeProperty('--tz-row');
      if(auto[i])t.removeAttribute('tabindex');
      steps[i].removeAttribute('data-tz-hide');t.style.removeProperty('--tz-y');
    }
  }
  function layout(){
    if(!mount){
      root.style.setProperty('--tz-n',n);
      for(let i=0;i<n;i++){
        steps[i].style.setProperty('--tz-row',i+1);
        if(auto[i])text[i].tabIndex=-1;
      }
      root.setAttribute('data-tc-run','');root.prepend(wall);
    }
    H=wall.clientHeight;
    const W=wall.clientWidth;
    hh=Math.max(...text.map(t=>t.offsetHeight));
    if(H<480||W<285||hh>H*.51||text.some(t=>t.scrollWidth>t.clientWidth+1))return off();
    const f=Math.min(devicePixelRatio||1,2,2250/W,1840/H);
    c.width=Math.round(W*f);c.height=Math.round(H*f);
    centres=img.map(im=>getComputedStyle(im).objectPosition.split(' ').map(v=>v.endsWith('%')?unit(parseFloat(v)/100):.5));
    try{frames=img.map(still)}catch{off();return}
    mount=true;last=-3;projected=-1;
  }
  function draw(resize){
    if(resize)layout();
    if(!mount)return;
    const at=Math.min(n-1,Math.max(0,(wall.getBoundingClientRect().top-root.getBoundingClientRect().top)/H));
    if(Math.abs(at-last)<.00001)return;
    const before=last;last=at;
    const i=Math.floor(at),u=i+smooth((at-i-.13)/.74);
    const here=Math.round(u);
    // Hold the top of each caption at the edge of the projection.
    const dy=text[here].offsetHeight-hh;
    for(const [k,t] of text.entries()){
      steps[k].toggleAttribute('data-tz-hide',k!==here);
      t.style.setProperty('--tz-y',here===k?((at-k)*H+dy)+'px':'0px');
    }
    if(u!==projected){
      try{project(ctx,light,frames,centres,u,hh/H)}catch{off();return}
      projected=u;
    }
    if(chosen!==here){
      const previous=text[chosen];
      chosen=here;
      // A control must never stay focused behind a different caption.
      if(previous?.contains(document.activeElement))text[here].focus({preventScroll:true});
      // Only reveal the incoming title after a turn. Native focus and
      // control changes stay immediate even across distant jumps.
      wipe?.cancel();
      const title=text[here].querySelector('h2');
      if(!resize&&Math.abs(at-before)<.3&&title&&!title.querySelector('a,button,[tabindex]')&&
        !root.contains(document.activeElement)&&title.animate){
        const edge=at>before?'inset(-.12em -.2em 100%)':'inset(100% -.2em -.12em)';
        wipe=title.animate([{clipPath:edge},{clipPath:'inset(-.12em -.2em)'}],{
          duration:210,easing:'cubic-bezier(.23,1,.32,1)'
        });
      }
      root.dispatchEvent(new CustomEvent('taste:step',{detail:{section:steps[here],index:here}}));
    }
  }
  function offset(i,key){if(mount&&(i!==chosen||key))return i*H}
  return {draw,off,offset};
}

export function arcScript(){
  return cameraScript('arc',room,project);
}
