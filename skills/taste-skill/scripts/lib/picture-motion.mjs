// One image, no network or renderer dependency. The source remains in
// normal flow and carries the alternative text. Paint layers are inert.
import './help.mjs';

const mountDetail = function mount(host,arrange){
  if(host.hasAttribute('data-ts-mounted')||!window.ResizeObserver||
    !getComputedStyle(host).getPropertyValue('--ts-still'))return;
  const box=host.querySelector(':scope > .ts-window');
  const img=box?.querySelector(':scope > img, :scope > picture > img');
  if(!img||host.querySelector('a,button,input,[tabindex]'))return;
  const life=new AbortController();
  const on=(el,key,fn,opts)=>el.addEventListener(key,fn,{...opts,signal:life.signal});
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=x=>Math.max(0,Math.min(x,1));
  const xy=(host.dataset.focus||'').trim().split(/\s+/);
  const [x,y]=[0,1].map(i=>xy[i]&&Number.isFinite(+xy[i])?clamp(+xy[i]/100):.5);
  const make=(tag,cls)=>{
    const node=document.createElement(tag);
    node.className='ts-'+cls;
    box.append(node);
    return node;
  };
  const photos=[];
  const layer=()=>{
    const photo=make('img','paint');
    photo.alt='';
    photo.draggable=false;
    photo.setAttribute('aria-hidden','true');
    photos.push(photo);
    return photo;
  };
  host.setAttribute('data-ts-mounted','');
  const api=arrange({box,on,media,make,layer,clamp,x,y});
  let id=0,live=true,ready=false,source='',intersection;
  const update=()=>{
    id=0;
    if(!box.isConnected){dispose();return;}
    const r=box.getBoundingClientRect();
    if(!ready||!r.width||!r.height)return;
    // At the foot of a document the bottom edge can arrive before the
    // normal end of the move. Fit the entire reveal into that travel.
    const left=api.scroll&&document.documentElement.scrollHeight-innerHeight-scrollY;
    if(api.scroll&&left<1)api.reset();
    else api.draw(r,Math.max(1,innerHeight-r.top+left));
  };
  const queue=()=>{if(live&&!id)id=requestAnimationFrame(update);};
  const attach=()=>{
    const src=img.currentSrc||img.src;
    if(!src||!img.complete||!img.naturalWidth||source===src)return;
    source=src;
    ready=false;
    api.reset();
    for(const photo of photos)photo.src=src;
    Promise.all(photos.map(p=>p.decode())).then(()=>{
      if(life.signal.aborted||source!==src)return;
      ready=true;
      queue();
    },()=>{if(source===src)source='';});
  };
  const observer=new ResizeObserver(()=>{attach();queue();});
  function dispose(){
    cancelAnimationFrame(id);
    life.abort();observer.disconnect();intersection?.disconnect();
    api.reset();
    for(const node of photos)node.remove();
    api.remove?.();
    host.removeAttribute('data-ts-mounted');
  }
  on(host,'taste:detach',dispose);
  on(img,'load',attach);
  if(api.scroll){
    on(window,'scroll',queue,{passive:true,capture:true});
    on(window,'resize',queue);
    on(media,'change',queue);
    if(window.IntersectionObserver){
      intersection=new IntersectionObserver(([entry])=>{
        live=entry.isIntersecting;
        queue();
      },{rootMargin:'15% 0px'});
      intersection.observe(box);
    }
  }
  observer.observe(box);attach();
};

// The leading edge moves first. The same point stays visible from the
// narrow crop through to the wide shot. Reading the scroll position makes
// this reversible and handles links into the middle of the scene.
function expand({box,media,x,y,clamp}){
  const reset=()=>{box.style.removeProperty('clip-path');};
  function draw(r,reach){
    const t=clamp((innerHeight-r.top)/Math.min(reach,innerHeight*.79,r.height*.85+innerHeight*.21));
    if(media.matches||t>=1){reset();return;}
    const u=t*t*(3-2*t);
    const gap=Math.min(.76,Math.max(.34,1-r.height*.55/r.width))*100;
    const left=gap*x*(1-u),right=gap*(1-x)*(1-u*u);
    const top=18*y*(1-u),bottom=18*(1-y)*(1-u);
    box.style.clipPath='inset('+[top,right,bottom,left].map(k=>k.toFixed(3)+'%').join(' ')+')';
  }
  return {draw,reset,scroll:true};
}

// Crops line up in a single native image at rest. The outside pieces
// travel in opposite directions and meet without a vertical rule.
function panes({box,layer,clamp,media,x}){
  const parts=[layer(),layer(),layer()];
  const l=12+x*33,r=54+x*33;
  const reset=()=>{
    for(const p of parts)p.hidden=true;
    box.classList.remove('ts-pieces');
  };
  function draw(rct,reach){
    const t=clamp((innerHeight-rct.top)/Math.min(reach,innerHeight*.8,rct.height+innerHeight*.23));
    if(media.matches||t>=1){reset();return;}
    const n=1-t*t*(3-2*t),gap=1.65*n;
    const dy=[19,-8,12];
    for(let i=0;i<3;i++){
      const left=i===0?0:i===1?l+gap:r+gap;
      const right=i===0?100-l+gap:i===1?100-r+gap:0;
      const p=parts[i];p.hidden=false;
      p.style.clipPath='inset(0 '+right+'% 0 '+left+'%)';
      p.style.transform='translateY('+dy[i]*n+'%)';
    }
    box.classList.add('ts-pieces');
  }
  return {draw,reset,scroll:true};
}

// The lens is a reversible, user-controlled detail view. A tap sets a
// point without stealing vertical scrolling. Enter and Space toggle it.
function loupe({box,on,media,make,layer,clamp,x,y}){
  const photo=layer();
  const button=make('button','glass');
  const label=box.parentElement.dataset.label||'Magnify';
  button.type='button';
  button.setAttribute('aria-label',label);
  button.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Escape');
  const ring=make('span','rim');
  ring.setAttribute('aria-hidden','true');
  let active=false,loaded=false,width=0,height=0,px=x,py=y,hover=false;
  const place=()=>{
    if(!loaded)return;
    const radius=Math.min(.25*width,.32*height,160);
    const dx=Math.max(radius,Math.min(width-radius,px*width));
    const dy=Math.max(radius,Math.min(height-radius,py*height));
    // Keep source and enlarged pixels registered at the same point,
    // even on the first or last pixel where the rim cannot follow.
    const cx=px*width,cy=py*height;
    photo.style.transformOrigin=cx+'px '+cy+'px';
    photo.style.clipPath='circle('+radius/2+'px at '+(dx+cx)/2+'px '+(dy+cy)/2+'px)';
    ring.style.width=ring.style.height=radius*2+'px';
    ring.style.left=(dx-radius)+'px';ring.style.top=(dy-radius)+'px';
  };
  const show=()=>{
    place();
    button.setAttribute('aria-pressed',String(active));
    photo.hidden=ring.hidden=!loaded||!(active||hover);
  };
  const aim=e=>{
    const r=box.getBoundingClientRect();
    px=clamp((e.clientX-r.left)/r.width);py=clamp((e.clientY-r.top)/r.height);
  };
  on(button,'pointermove',e=>{
    if(e.pointerType!=='mouse'||!loaded||media.matches&&!active)return;
    aim(e);hover=!media.matches;show();
  });
  on(button,'pointerleave',()=>{hover=false;show();});
  on(button,'click',e=>{
    if(e.detail){
      const r=box.getBoundingClientRect();
      if(e.clientX<r.right-60||e.clientY<r.bottom-60)aim(e);
      else {px=x;py=y;}
    }
    hover=false;active=!active;show();
  });
  on(button,'keydown',e=>{
    if(e.key==='Escape'){active=hover=false;show();return;}
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    active=true;
    px=clamp(px+(e.key==='ArrowRight' ? .075 : e.key==='ArrowLeft' ? -.075 : 0));
    py=clamp(py+(e.key==='ArrowDown' ? .075 : e.key==='ArrowUp' ? -.075 : 0));
    show();
  });
  on(button,'blur',()=>{active=hover=false;show();});
  on(media,'change',()=>{hover=false;show();});
  function reset(){
    loaded=false;
    button.hidden=photo.hidden=ring.hidden=true;
  }
  reset();
  return {draw(r){
    loaded=true;button.hidden=false;
    width=r.width;height=r.height;show();
  },reset,remove(){button.remove();ring.remove();}};
}

const detailBase=`
figure[data-taste-scene] { --ts-still: 1; margin: 0; min-width: 0; }
[data-taste-scene] > .ts-window {
  position: relative; overflow: clip; isolation: isolate;
}
[data-taste-scene] > .ts-window :is(img,picture) {
  display: block; width: 100%; max-width: none; margin: 0;
  object-fit: cover; object-position: var(--position,50% 50%);
  aspect-ratio: var(--crop,auto); height: auto;
}
[data-taste-scene] > .ts-window .ts-paint {
  position: absolute; inset: 0; height: 100%; pointer-events: none;
}
[data-taste-scene] > .ts-window [hidden] { display: none; }
`;
const detailRules={
  expand:'',
  panes:`
[data-taste-scene=panes] .ts-pieces > :is(img:not(.ts-paint),picture) { opacity: 0; }
`,
  loupe:`
[data-taste-scene=loupe] .ts-glass,
[data-taste-scene=loupe] .ts-rim {
  position: absolute; inset: 0; display: block; background: none;
  border: 0; padding: 0; margin: 0; width: 100%; height: 100%;
}
[data-taste-scene=loupe] .ts-glass {
  cursor: zoom-in; appearance: none; color: #151513; touch-action: manipulation;
}
[data-taste-scene=loupe] .ts-glass::before {
  position: absolute; bottom: .75rem; right: .75rem;
  display: grid; place-items: center; width: 2.75rem; height: 2.75rem;
  background: white; color: #151513; font: 1.65rem/1 system-ui; content: '+';
}
[data-taste-scene=loupe] .ts-glass[aria-pressed=true] { cursor: zoom-out; }
[data-taste-scene=loupe] .ts-glass[aria-pressed=true]::before { content: '−'; }
[data-taste-scene=loupe] .ts-glass:focus-visible { outline: 3px solid white; outline-offset: -6px; box-shadow: inset 0 0 0 6px black; }
[data-taste-scene=loupe] .ts-rim {
  pointer-events: none; border-radius: 50%; inset: auto; box-shadow: inset 0 0 0 2px white,0 0 0 1px #0006;
}
[data-taste-scene=loupe] .ts-window .ts-paint { transform: scale(2); }
@media (forced-colors: active) {
  [data-taste-scene=loupe] :is(.ts-rim,.ts-glass::before) { outline: 2px solid ButtonText; }
}
`
};

export function still(mode,src){
  const fx={expand,panes,loupe}[mode];
  const script="(()=>{\n'use strict';\n" + mountDetail + '\n'+fx+
    '\nfor(const el of document.querySelectorAll(\'figure[data-taste-scene="'+mode+'"]\'))mount(el,'+mode+');\n})();\n';
  const markup=sample=>'<figure data-taste-scene="'+mode+'" data-focus="50 50"'+
    (mode==='loupe'?' data-label="Magnify"':'')+'>\n  <div class="ts-window">\n    <img alt="'+
    (sample?'Study':'')+'" src="'+(sample?src:'art-1.jpg')+'">\n  </div>\n</figure>\n';
  const hint=mode==='loupe'?'Tap the image or use the arrow keys to inspect a detail.':
    'Scroll down and back up. Set data-focus to the subject’s horizontal and vertical percentages.';
  return {css:detailBase+detailRules[mode],markup,script:script.replace(/\r\n?/g,'\n'),hint};
}
