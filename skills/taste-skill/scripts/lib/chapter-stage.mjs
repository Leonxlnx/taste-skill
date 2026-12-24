// Responsive excerpts. Everything is readable before enhancement.
import './help.mjs';

export function chapterStyle(mode){
  if(!['reel','prints','track','drift'].includes(mode))throw Error('Unknown chapter.');
  const key='[data-taste-chapter="'+mode+'"]', reel=mode==='reel';
  const base=`
& {
  --tc-edge: clamp(1.25rem, 5.5vw, 8rem);
  --tc-h: max(16rem, calc(100svh - var(--tc-top, 0px)));
  position: relative;
  isolation: isolate;
  overflow: clip;
}
& :is(section,.tc-art,.tc-copy) { box-sizing: border-box; margin: 0; min-width: 0; }
& > section { display: grid; position: relative; padding: 0; }
& .tc-copy {
  align-self: center;
  padding: clamp(1.75rem, 4vw, 6rem) var(--tc-edge);
  overflow-wrap: anywhere;
}
& .tc-copy h2 {
  margin: 0;
  max-width: 16ch;
  font-size: clamp(2.15rem, 4.65vw, 6rem);
  line-height: 1.02;
  text-wrap: balance;
}
& .tc-copy p { margin: 1.1em 0 0; max-width: 38ch; font-size: clamp(1.06rem, 1.4vw, 1.55rem); line-height: 1.48; }
& .tc-art { position: relative; }
& .tc-art > picture { display: contents; }
& .tc-art > img, & .tc-art > picture > img { display: block; width: 100%; height: auto; margin: 0; object-fit: cover; }
`;
  const film=`
& { background: #101210; color: white; }
& > section { min-height: var(--tc-h); }
& .tc-art, & .tc-copy { grid-area: 1/1; }
& .tc-art { overflow: clip; background: #101210; }
& .tc-art > img, & .tc-art > picture > img { position: absolute; inset: 0; height: 100%; transform: scale(var(--tc-scale, 1)); }
& .tc-art::after {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(90deg, #000a, #0009 54%, #0000 95%), linear-gradient(0deg,#0007,#0002 70%,#0001);
}
& .tc-copy {
  position: relative; z-index: 6;
  align-self: stretch; display: flex; flex-direction: column; align-items: flex-start; justify-content: center;
  padding-block: 14svh;
}
& .tc-copy h2 { font-size: clamp(2.4rem, 7vw, 9.5rem); max-width: 11ch; }
& .tc-copy :is(h2,p,a) { color: inherit; }
@media (min-width: 801px) {
  & .tc-copy p { max-width: min(38ch, 49vw); }
  & .tc-copy h2 { max-width: min(11ch, 55vw); }
}
@media (max-width: 800px) {
  & .tc-art::after { background: linear-gradient(0deg, #000c, #0009 83%, #0004); }
  & .tc-copy { justify-content: end; }
  & .tc-copy h2 { font-size: clamp(2.6rem, 11vw, 4.5rem); }
}
@media (forced-colors: active) {
  & .tc-art, & .tc-copy { grid-area: auto; }
  & .tc-art { min-height: 55svh; }
  & .tc-art::after { display:none; }
  & .tc-copy { padding-block: 2rem; }
}
`;
  const column=`
& .tc-art { display: grid; place-items: center; padding: 1rem var(--tc-edge); }
& .tc-art > :not(picture), & .tc-art > picture > img { box-sizing: border-box; min-width: 0; max-width: 100%; }
@media (min-width: 801px) {
  & > section, &[data-tc-run] { grid-template-columns: minmax(0, 43fr) minmax(0, 57fr); }
  & .tc-art { grid-column: 2; grid-row: 1; padding-inline-start: 2vw; }
  & .tc-copy { grid-column: 1; grid-row: 1; padding-inline-end: 2vw; }
}
`;
  const prints=`
& .tc-art { padding-block: max(2rem, 5vw); }
& .tc-art > img, & .tc-art > picture > img {
  width: 90%; min-height: min(38svh, 42vw); max-height: 71svh;
  transform-origin: 32% 80%;
  transform: translate(var(--tc-x,0%),var(--tc-y,0%)) rotate(var(--tc-tilt,-3deg)) scale(var(--tc-size,1));
  box-shadow: .2rem .4rem .8rem #1612091c, 1.1rem 2rem 3rem #16120926;
}
& > section:nth-child(even) .tc-art { --tc-tilt: 4deg; }
`;
  const drift=`
& > section { grid-template-columns: repeat(12,minmax(0,1fr)); align-items: center; }
& .tc-art { grid-column: 1/12; overflow: clip; max-width: 100%; }
& .tc-art :is(img,picture img) {
  max-height: max(16rem,calc(var(--tc-h) * .88)); object-fit: contain;
  transform: translateY(var(--tc-y,0%)) scale(var(--tc-scale,1));
}
& .tc-copy { grid-column: 1/-1; }
& > section:nth-child(3n+2) .tc-art { grid-column: 3/-1; }
& > section:nth-child(3n) .tc-art { grid-column: 1/-1; }
@media (min-width: 801px) {
  & .tc-art { grid-column: 1/9; }
  & .tc-copy { grid-column: 9/-1; padding: 3vw 4vw 11vw 3vw; }
  & .tc-copy h2 { font-size: clamp(2rem, 3.55vw, 6.5rem); }
  & > section:nth-child(3n+2) {
    display: flex; flex-flow: row-reverse wrap; justify-content: center;
    margin-bottom: 5vw; padding-inline: var(--tc-edge);
  }
  & > section:nth-child(3n+2) .tc-art { min-width: 40%; }
  & > section:focus-within { z-index: 1; }
  @media screen and (min-height:420px) and (prefers-reduced-motion:no-preference) and (forced-colors:none) {
    &[data-tc-mounted] > section:nth-child(3n+2) .tc-art { margin-top: max(-8vw,-10svh); }
    & > section:nth-child(3n+2) .tc-art:not(:focus-within) { clip-path: inset(0 0 0 var(--tc-x,0%)); }
  }
  & > section:nth-child(3n+2) .tc-art img { width: auto; max-width: 100%; min-width:100%; }
  & > section:nth-child(3n+2) .tc-copy { flex: 1 1 38%; max-width: 36rem; padding: 4vw 3vw 1vw 0; }
  & > section:nth-child(3n) .tc-copy { grid-column: 3/11; padding: 3vw 0 5vw; text-align:center; }
  & > section:nth-child(3n) .tc-copy :is(p,h2) { margin-inline:auto; max-width:42ch; }
}
`;
  const pin=`
&[data-tc-run] {
  display: grid;
  grid-template-rows: repeat(var(--tc-count), auto);
}
&[data-tc-run] > section { display: contents; }
&[data-tc-run] .tc-art {
  position: sticky; top: var(--tc-top, 0px);
  grid-row: 1/-1; align-self: start;
  height: var(--tc-h);
}
&[data-tc-run] .tc-copy { grid-row: var(--tc-row); ${reel?'min-height: var(--tc-h);':'min-height: max(27rem, calc(var(--tc-h) * .82)); display: grid; align-content: center; justify-items: start;'} }
`;
  const track=`
& .tc-art {
  opacity: var(--tc-live,1);
  pointer-events: var(--tc-hit,auto);
}
& .tc-art > :not(picture), & .tc-art > picture > img {
  translate: 0 var(--tc-lift,0px);
  scale: var(--tc-size,1);
}
& .tc-copy h2 { font-size: clamp(1.75rem, 3.3vw, 4.25rem); }
& .tc-art pre { white-space: pre-wrap; overflow-wrap: anywhere; tab-size: 2; }
& [data-tc-focus] {
  background: linear-gradient(color-mix(in srgb,currentColor 14%,transparent) 0 0)
    no-repeat 0 100% / var(--tc-fill,100%) .82em;
  box-decoration-break: clone;
}
@media (max-width: 800px) {
  & > section { padding-block: 1.5rem; }
  & .tc-copy { grid-row: 1; padding-block: 1.2rem; }
}`;
  const extra=reel?film:mode==='drift'?drift:column+(mode==='prints'?prints:track);
  return (base+extra+(mode==='drift'?'':pin)).trim().replaceAll('&',key)+'\n';
}

// The words never move out of document flow. Only the illustrations
// change. Measure the live copy rather than assuming a screen per step.
function mount(mode,paint){
  const clamp=x=>x>0?Math.min(1,x):0;
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  for(const root of document.querySelectorAll('[data-taste-chapter="'+mode+'"]')){
    const parts=Array.from(root.children),n=parts.length;
    const art=parts.map(p=>p.querySelector(':scope > .tc-art'));
    const copy=parts.map(p=>p.querySelector(':scope > .tc-copy'));
    if(root.hasAttribute('data-tc-mounted')||n<2||n>5||
      parts.some((p,i)=>p.tagName!=='SECTION'||!copy[i]||!art[i]||
        art[i].querySelector('a,button,input,select,textarea,video[controls],audio[controls],iframe,[tabindex],[contenteditable]')))continue;
    if(!('IntersectionObserver' in window&&'ResizeObserver' in window&&CSS.supports('overflow','clip')))continue;
    const query=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
    const wide=matchMedia('(min-width: 801px) and (min-height: 520px)');
    const go=matchMedia('(min-height: 420px)');
    let frame=0,near=true,pinned=false,live=false;
    const saved=art.map(a=>[a.style.clipPath,a.style.zIndex]);
    const reset=()=>{
      root.removeAttribute('data-tc-run');
      root.style.removeProperty('--tc-count');
      art.forEach((a,i)=>{
        for(const key of ['x','y','size','tilt','scale','live','hit','lift','fill'])a.style.removeProperty('--tc-'+key);
        [a.style.clipPath,a.style.zIndex]=saved[i];
        parts[i].style.removeProperty('--tc-row');
      });
    };
    function draw(){
      frame=0;
      if(!near||!live)return;
      const boxes=art.map(a=>a.getBoundingClientRect());
      const rows=copy.map(c=>c.getBoundingClientRect());
      if(boxes.some(a=>a.height<1)||rows.some(c=>c.height<1))return;
      const h=boxes[0].height;
      const mid=boxes[0].top+h/2;
      const offset=rows.map(c=>c.top+c.height/2-mid);
      const left=offset.map((v,i)=>i===n-1?0:ease(-v/(offset[i+1]-v)*1.55-.25));
      for(let i=0;i<n;i++)paint(art[i],i,n,rows[i],boxes[i],left,pinned,clamp);
    }
    const request=()=>{if(live&&near&&!frame)frame=requestAnimationFrame(draw)};
    function layout(){
      reset();
      live=!query.matches&&go.matches;
      if(!live)return;
      pinned=mode!=='drift'&&(mode==='reel'||wide.matches);
      if(pinned){
        root.style.setProperty('--tc-count',String(n));
        parts.forEach((p,i)=>p.style.setProperty('--tc-row',String(i+1)));
        root.setAttribute('data-tc-run','');
        if(mode==='track'&&art.some(a=>a.scrollHeight>a.clientHeight+1||a.scrollWidth>a.clientWidth+1)){
          reset();live=false;return;
        }
      }
      request();
    }
    root.setAttribute('data-tc-mounted','');
    const onView=new IntersectionObserver(entries=>{
      near=entries[entries.length-1].isIntersecting;
      request();
    },{rootMargin:'100% 0px'});
    onView.observe(root);
    const resize=new ResizeObserver(request);
    resize.observe(root);
    for(const c of copy)resize.observe(c);
    // A taller work can release the track and change its own width.
    // Wait for this round of size observations to finish first.
    let measure=0;
    const fit=mode==='track'?new ResizeObserver(()=>{
      if(!measure)measure=requestAnimationFrame(()=>{measure=0;layout()});
    }):null;
    if(fit)for(const a of art)for(const el of a.querySelectorAll(':scope > *, :scope > picture > img'))fit.observe(el);
    const events=new AbortController();
    const opts={passive:true,signal:events.signal};
    document.addEventListener('scroll',request,{...opts,capture:true});
    window.addEventListener('resize',layout,opts);
    query.addEventListener('change',layout,opts);
    root.addEventListener('taste:detach',e=>{
      if(e.target!==root)return;
      live=false;
      events.abort();
      onView.disconnect();resize.disconnect();fit?.disconnect();
      cancelAnimationFrame(measure);
      cancelAnimationFrame(frame);
      reset();
      root.removeAttribute('data-tc-mounted');
    },opts);
    layout();
  }
}

function reel(a,i,n,row,box,left,pinned,clamp){
  const start=(row.top-box.top)/box.height;
  const enter=i?clamp(start):0;
  const exit=i===n-1?0:clamp(1-start-row.height/box.height);
  // A changing edge follows the seam. The copy has a larger clear margin.
  const roll=Math.sin(Math.PI*enter)*6*(i%2?1:-1);
  const x=enter*100;
  const cut=t=>(x+roll*t).toFixed(2)+'%';
  a.style.clipPath='polygon(0 '+cut(.5)+', 30% '+cut(.7)+', 55% '+cut(.5)+', 78% '+cut(-.1)+', 100% '+cut(-1)+', 100% 100%, 0 100%)';
  a.style.setProperty('--tc-scale',String(1+.14*enter+.09*exit));
}

function prints(a,i,n,row,box,left,pinned,clamp){
  const lean=i%2?1:-1;
  const set=(k,v)=>a.style.setProperty('--tc-'+k,v);
  if(!pinned){
    const t=clamp((innerHeight-box.top)/(innerHeight+box.height));
    set('tilt',lean*(8-9*t)+'deg');
    set('y',3-6*t+'%');
    return;
  }
  const gone=left[i],waiting=i?1-left[i-1]:0;
  a.style.zIndex=String(n-i);
  set('x',gone*155+lean*waiting*5+'%');
  set('y',-22*Math.sin(gone*Math.PI)+waiting*3+'%');
  set('tilt',(lean*(1.6+6*waiting)+gone*19)+'deg');
  set('size',String(1-.07*waiting));
}

function track(a,i,n,row,box,left,pinned,clamp){
  // One complete result at every offset. A wipe bisects code, and
  // translucent layers make two different values appear to agree.
  const before=i?1-left[i-1]:0,after=left[i];
  const live=!pinned||before<=.5&&after<.5;
  const phase=pinned?before-after:clamp((box.top-innerHeight*.39)/(innerHeight*.58))*.5;
  const close=clamp(Math.abs(phase)*2);
  const set=(k,v)=>a.style.setProperty('--tc-'+k,v);
  set('live',live?1:0);
  set('hit',live?'auto':'none');
  // Both panels meet at the same anchor. Shifting the outgoing and
  // incoming results in opposite directions made the swap jump 28px.
  set('lift',pinned?'0px':Math.round(phase*28)+'px');
  set('size',1-close*close*.04);
  set('fill',100*(1-clamp(phase*2))+'%');
}

function drift(a,i,n,row,box,left,pinned,clamp){
  const t=clamp((innerHeight-box.top)/(innerHeight+box.height));
  // Hold the uncropped image around the middle. Move the edges on the way in and out.
  if(i%3===1){
    const c=clamp((.44-t)*3.3);
    a.style.setProperty('--tc-x',82*c*c*(3-2*c)+'%');
  }
  const pan=Math.max(0,Math.abs(2*t-1)-.2)**2;
  a.style.setProperty('--tc-scale',1+.36*pan);
  a.style.setProperty('--tc-y',(i%2?1:-1)*(t>.5?17:-17)*pan+'%');
}

export function chapterScript(mode){
  if(!['reel','prints','track','drift'].includes(mode))throw Error('Unknown chapter.');
  const fn={reel,prints,track,drift}[mode];
  return ("'use strict';\n("+mount+")('"+mode+"', "+fn+");\n").replace(/\r\n?/g,'\n');
}

// Shared by the three photo cameras. The exported chapter remains
// standalone and each mode includes only its own renderer.
function photos(kind,make,project){
  if(!('ResizeObserver' in window&&'IntersectionObserver' in window&&'AbortController' in window&&
    CSS.supports('height:1svh')&&CSS.supports('overflow:clip')))return;
  const motion=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const unit=t=>t<0?0:t>1?1:t;
  const smooth=t=>{t=unit(t);return t*t*(3-2*t)};
  const mix=(a,b,f)=>a+(b-a)*f;
  for(const root of document.querySelectorAll('[data-taste-chapter='+kind+']')){
    if(root.hasAttribute('data-tc-mounted'))continue;
    const steps=Array.from(root.children),n=steps.length;
    if(n<2||n>5||steps.some(s=>s.tagName!=='SECTION'||s.children.length!==2||
      !s.firstElementChild.matches('.tc-art')||!s.lastElementChild.matches('.tc-copy')))continue;
    const text=steps.map(s=>s.lastElementChild);
    const art=steps.map(s=>s.firstElementChild);
    const interactive='button,a,input,select,iframe,canvas,textarea,video,audio,summary,[usemap],[tabindex],[contenteditable]';
    const pictures=art.map(a=>Array.from(a.children,e=>e.matches('picture')?e.querySelector(':scope > img:only-of-type'):e));
    if(pictures.some((p,i)=>!p.length||p.length>(kind==='field'?3:1)||p.some(im=>im?.tagName!=='IMG')||
      art[i].matches(interactive)||art[i].querySelector(interactive)))continue;
    const img=pictures.flat(),wall=document.createElement('div');
    wall.setAttribute('aria-hidden','true');
    const stage=make({root,steps,text,n,pictures,img,wall,unit,smooth,mix,project});
    if(!stage)continue;
    const actions=new AbortController(),opts={passive:true,signal:actions.signal};
    let frame=0,printing=false,near=true,resize=true;
    function draw(){
      frame=0;
      if(actions.signal.aborted||printing||(!near&&!resize))return;
      if(resize&&(motion.matches||img.some(im=>!im.naturalWidth||!im.complete)))stage.off();
      else stage.draw(resize);
      resize=false;
    }
    function request(){if(!frame&&!actions.signal.aborted&&!printing&&(near||resize))frame=requestAnimationFrame(draw)}
    function fit(){resize=true;request()}
    root.addEventListener('focusin',e=>{
      const i=text.findIndex(t=>t.contains(e.target));
      if(i<0)return;
      const at=stage.offset(i,e.target!==text[i]&&e.target.matches(':focus-visible'));
      if(at==null)return;
      const dy=root.getBoundingClientRect().top+at-(parseFloat(getComputedStyle(wall).top)||0);
      if(Math.abs(dy)>1)scrollBy({top:dy,behavior:'instant'});
      cancelAnimationFrame(frame);near=true;draw();
    },opts);
    const size=new ResizeObserver(fit);size.observe(root);for(const t of text)size.observe(t);
    const view=new IntersectionObserver(e=>{near=e.at(-1).isIntersecting;request()},{rootMargin:'100% 0px'});
    view.observe(root);
    for(const im of img){
      im.addEventListener('load',fit,opts);im.addEventListener('error',fit,opts);
    }
    document.addEventListener('scroll',request,{...opts,capture:true});
    if(kind==='intertitle')document.fonts?.addEventListener('loadingdone',fit,opts);
    window.addEventListener('resize',fit,opts);motion.addEventListener('change',fit,opts);
    window.addEventListener('beforeprint',()=>{printing=true;stage.off()},opts);
    window.addEventListener('afterprint',()=>{printing=false;fit()},opts);
    root.setAttribute('data-tc-mounted','');
    root.addEventListener('taste:change',fit,opts);
    root.addEventListener('taste:detach',e=>{
      if(e.target!==root)return;
      actions.abort();cancelAnimationFrame(frame);view.disconnect();size.disconnect();stage.off();
      root.removeAttribute('data-tc-mounted');
    },opts);
    request();
  }
}

export function cameraScript(kind,make,project){
  if(!['field','passage','arc','intertitle'].includes(kind))throw Error('Unknown chapter.');
  return ("'use strict';\n("+photos+")('"+kind+"',"+make+(project?','+project:'')+");\n").replace(/\r\n?/g,'\n');
}
