// Effects are pure poses. They touch wrapper variables only. They never
// change app data, set a focus target or depend on receiving every frame.
import { ride } from './trail.mjs';
import './help.mjs';

export const moves = {
  reframe:['Pull back','Keep a detail at one fixed point while revealing the whole.','One image with enough detail for a close crop.'],
  slide:['Slide','Let one real edge leave the scene to reveal what lies behind it.','Two registered views, the outgoing one on top.'],
  reveal:['Reveal','Reveal a second state from the spot that caused it.','Two matching views of the same subject.'],
  dock:['Set in place','Let the view settle into a smaller space with one reference point fixed.','A detail and the place it belongs in.'],
  stack:['Lift','Take the top sheet by a corner to reveal the work underneath.','Two separate pieces with distinct edges.'],
  hinge:['Hinge','Turn a flat piece around its working edge. Reveal its interior.','One front leaf and one inside view.'],
  draw:['Trace','Follow a path through the work.','Carry the moving part on an SVG route.'],
  orbit:['Pivot','Bring one independent part into contact around its real pivot.','An anchored view and one moving part with a transparent surround.']
};

export const poses = {
  reframe: function reframe(t,x,y) {
    return {base:'scale('+(1+1.25*(1-t)*(1-t))+')'};
  },
  slide: function slide(t,x,y) {
    return {top:'translateX('+((x>50?1:-1)*t*102)+'%)'};
  },
  reveal: function reveal(t,x,y) {
    // 150% of the normalized diagonal covers every point from any corner.
    return {top:'none',mask:'circle('+(150*t)+'% at '+x+'% '+y+'%)'};
  },
  dock: function dock(t,x,y) {
    const k=1-.59*t;
    return {top:'scale('+k+')'};
  },
  stack: function stack(t,x,y) {
    const side=x>50?-1:1;
    const lift=Math.min(1,t/.35),travel=Math.max(0,(t-.15)/.85);
    return {
      top:'translate('+side*travel*180+'%,'+(-7*lift-22*travel)+'%) rotate('+(side*(9*lift-29*travel))+'deg)',
      shade:'0 '+(11+lift*17)+'px '+(19+lift*37)+'px rgba(0,0,0,'+(.24*lift)+')'
    };
  },
  hinge: function hinge(t,x,y) {
    const right=x>50;
    return {
      origin:right?'100% 50%':'0% 50%',
      top:'perspective(1650px) rotateY('+((right?1:-1)*112*t)+'deg)',
      shadow:String(.24*Math.sin(Math.PI*t))
    };
  },
  draw: function draw(t,x,y) {
    return {offset:String(1-t)};
  },
  orbit: function orbit(t,x,y) {
    return {top:'rotate('+((x>50?1:-1)*82*(1-t))+'deg)'};
  }
};

export function position(scene,pose,progress,x,y,ride) {
  const t=Math.max(0,Math.min(1,progress));
  const eased=t*t*(3-2*t);
  for(const [key,value] of Object.entries(pose(ride?ride(eased):eased,x,y)))
    scene.style.setProperty('--shift-'+key,value);
}

// A passing graphic plays around the centre of the viewport. Only a
// deliberate data-hold borrows scroll distance from the surrounding page.
export function travel(root,pin) {
  if(root.hasAttribute('data-hold'))
    return [parseFloat(getComputedStyle(pin).top)||0,Math.max(1,root.offsetHeight-pin.offsetHeight)];
  const middle=(innerHeight-pin.offsetHeight)/2;
  const half=Math.max(.15*innerHeight,.62*middle);
  return [middle+half,2*half];
}

// Used only when a project supplies GSAP and explicitly asks for it. Scope
// and dispose our own timeline without touching other scroll triggers.
export function animateGSAP(root,render,gsap,ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const state={progress:0};
  const pin=root.querySelector('.ts-scene');
  render(0);
  const ctx=gsap.context(()=>{
    const timeline=gsap.timeline({
      scrollTrigger:{
        trigger:root.hasAttribute('data-hold')?root:pin,scrub:true,invalidateOnRefresh:true,
        start:()=>'top '+travel(root,pin)[0]+'px',
        end:()=>'+='+travel(root,pin)[1]
      }
    });
    timeline.to(state,{duration:1,progress:1,ease:'none',onUpdate:()=>render(state.progress)});
  },root);
  return ()=>ctx.revert();
}

export function animateNative(root,render) {
  const pin=root.querySelector('.ts-scene');
  let frame=0,last;
  const sync=()=>{
    frame=0;
    const rect=(root.hasAttribute('data-hold')?root:pin).getBoundingClientRect();
    const [top,length]=travel(root,pin);
    const t=Math.max(0,Math.min(1,(top-rect.top)/length));
    if(last===t)return;
    last=t;
    render(t);
  };
  const request=()=>{if(!frame)frame=requestAnimationFrame(sync)};
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(request):null;
  resize?.observe(root);
  if(document.body)resize?.observe(document.body);
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',request);
  window.addEventListener('pageshow',request);
  sync();
  return ()=>{
    resize?.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll',request);
    window.removeEventListener('resize',request);
    window.removeEventListener('pageshow',request);
  };
}

// A dashboard uses a real state change. Keep control labels, focus, live
// announcements and business rules in the host, outside this illustration.
export function animateState(root,render,gsap) {
  const state={progress:root.dataset.state==='before'?0:1};
  let frame,tween;
  const stop=()=>{cancelAnimationFrame(frame);tween?.kill()};
  const update=()=>{
    stop();
    const from=state.progress,to=root.dataset.state==='before'?0:1;
    const duration=.24*Math.abs(to-from);
    if(!duration)return render(to);
    if(gsap) {
      tween=gsap.to(state,{duration,progress:to,ease:'none',onUpdate:()=>render(state.progress)});
      return;
    }
    const start=performance.now();
    function step(now) {
      const t=Math.max(0,Math.min(1,(now-start)/(duration*1000)));
      state.progress=from+(to-from)*t;
      render(state.progress);
      if(t<1)frame=requestAnimationFrame(step);
    }
    frame=requestAnimationFrame(step);
  };
  const observer=new MutationObserver(update);
  observer.observe(root,{attributes:true,attributeFilter:['data-state']});
  render(state.progress);
  return ()=>{stop();observer.disconnect()};
}

// Serialized as ordinary site code. mount() returns cleanup for route changes.
export function mount(root,pose,x,y,useGSAP,driver,follow) {
  const scene=root.querySelector('.ts-scene');
  if(!scene||root.hasAttribute('data-mounted'))return ()=>{};
  root.setAttribute('data-mounted','');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-height: 390px)');
  const state=!!driver.state;
  const gsap=useGSAP&&window.gsap;
  const trigger=useGSAP&&window.ScrollTrigger;
  let rider;
  const render=t=>position(scene,pose,t,x,y,rider);
  let stop=()=>{};
  function reset(){
    stop();
    stop=()=>{};
    rider?.dispose();
    rider=null;
    root.removeAttribute('data-running');
    for(const key of ['origin','base','top','mask','shade','shadow','offset'])
      scene.style.removeProperty('--shift-'+key);
  }
  function start(){
    reset();
    if(!state&&(reduced.matches||narrow.matches))return;
    root.setAttribute('data-running','');
    rider=follow?.(scene);
    if(state&&reduced.matches){
      const sync=()=>render(root.dataset.state==='before'?0:1);
      const observer=new MutationObserver(sync);
      observer.observe(root,{attributes:true,attributeFilter:['data-state']});
      sync();
      stop=()=>observer.disconnect();
    }else if(state){
      stop=driver.state(root,render,gsap);
    }else if(gsap&&trigger&&driver.scroll){
      stop=driver.scroll(root,render,gsap,trigger);
    }else{
      stop=driver.native(root,render);
    }
  }
  start();
  reduced.addEventListener('change',start);
  narrow.addEventListener('change',start);
  return ()=>{
    reduced.removeEventListener('change',start);
    narrow.removeEventListener('change',start);
    reset();
    root.removeAttribute('data-mounted');
  };
}

// The template keeps every button, label and text equivalent outside the
// moving illustration. No third-party library or sample drawing is bundled.
export function motionFiles(book,drivers,source=poses) {
  const {move,focus:[x,y],gsap,kind}=book;
  if(!Object.hasOwn(drivers.pose,move)||typeof move!=='string'||
    ![x,y].every(n=>Number.isInteger(n)&&n>=0&&n<=100)||typeof gsap!=='boolean') throw Error('Invalid motion settings.');
  const points=book.points??[];
  const ratio=book.ratio??1.5;
  if(!Array.isArray(points)||points.length>64||!points.every(pt=>Array.isArray(pt)&&pt.length===2&&
    pt.every(n=>Number.isInteger(n)&&n>=0&&n<=100))||!Number.isFinite(ratio)||ratio<.25||ratio>4)
    throw Error('Invalid image ratio or route.');
  const track=points.length<2?'':' d="M'+points.map(([x,y])=>x*12+' '+y*8).join(' L')+'"';
  const mode=kind==='dashboard';
  const selector='[data-taste-shift="'+move+'"]';
  const ink=move==='draw', both=!ink&&move!=='reframe';
  const at=x+'% '+y+'%';
  const rest=move==='orbit'||move==='reveal'?'none':move==='dock'?'scale(.41)':'translateX(-110%)';
  const html=[
    '<!-- Add a separate text equivalent. Keep links and controls outside this graphic. -->',
    mode?'<!-- Update data-state to before or after when the real edit changes. -->':
      '<!-- Use normal flow. For a second event in a large view, add data-hold outside .ts-scene. -->',
    '<div data-taste-shift="'+move+'"'+(mode?' data-state="before"':'')+' aria-hidden="true">',
    '  <div class="ts-scene">',
    '    <div class="ts-base"><!-- '+(ink?'The surface or drawing behind the path':move==='reveal'?'The initial state':both?'The result or the surface underneath':'One complete view')+' --></div>',
    ...(ink?[
      '    <!-- Use a simple route in the view’s coordinates. Hide the guide with stroke="none". -->',
      '    <svg class="ts-trail" viewBox="0 0 1200 800" preserveAspectRatio="none">',
      '      <path'+track+' pathLength="1" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" />',
      !mode?'      <!-- Optional <g data-ride="0"> here. Draw facing right at 0,0. Set a still transform. Followers trail by SVG units. -->':'',
      '    </svg>'
    ]:both?[
      '    <div class="ts-top"><!-- '+(move==='orbit'?'Moving part on a transparent ground':move==='dock'?'Item in its final proportion':move==='reveal'?'The result to reveal':'The initial view or cover')+' --></div>'
    ]:[]),
    '  </div>',
    '</div>',
    '<!-- Link transition.css and load transition.js once with defer. -->',''
  ].join('\n');

  const css=[
    `${selector} {
  /* Use the actual image width divided by its height. */
  --shift-ratio: ${ratio};
  container-type: inline-size;
  --shift-origin: ${at};
}
${selector} .ts-scene {
  position: relative;
  isolation: isolate;
  overflow: clip;
  inline-size: min(100%, 82svh * var(--shift-ratio));
  aspect-ratio: var(--shift-ratio);
  margin-inline: auto;
}
${selector} .ts-scene > * {
  position: absolute;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  transform-origin: var(--shift-origin);
}
${selector} .ts-scene :is(img, video, svg) {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  object-fit: contain;
}`,
    !mode&&`${selector}[data-running][data-hold]::after {
  content: "";
  display: block;
  block-size: clamp(16svh, 100cqi / var(--shift-ratio), 52svh);
}
${selector}[data-running][data-hold] .ts-scene {
  position: sticky;
  inset-block-start: calc((100svh - min(100cqi / var(--shift-ratio), 82svh)) / 2);
}`,
    ink&&`${selector} .ts-trail > path:first-of-type {
  stroke-dasharray: 1;
  stroke-dashoffset: var(--shift-offset, 0);
}`,
    move==='reframe'&&`${selector} .ts-base { transform: var(--shift-base, none); }`,
    both&&`${selector} .ts-top {${move==='orbit'?'':'\n  overflow: clip;'}
  transform: var(--shift-top, ${rest});${move==='reveal'?'\n  clip-path: var(--shift-mask, none);':''}${move==='stack'?'\n  box-shadow: var(--shift-shade, none);':''}${move==='hinge'?'\n  backface-visibility: hidden;':''}
}`,
    move==='hinge'&&`${selector} .ts-base::after {
  content: "";
  position: absolute;
  inset: 0;
  background: black;
  opacity: var(--shift-shadow, 0);
}`,
    mode&&`${selector}[data-state="before"]:not([data-running]) .ts-scene {
${Object.entries(source[move](0,x,y)).map(([key,value])=>'  --shift-'+key+': '+value+';').join('\n')}
}`
  ].filter(Boolean).join('\n')+'\n';

  const js=[
    '// The host owns the copy, the art and every state change.',
    gsap&&('// Use the project’s GSAP'+(mode?'':' and ScrollTrigger')+' if loaded. Otherwise use the native driver.'),
    '(() => {',
    "'use strict';",drivers.pose[move],drivers.position,
    ink&&!mode&&drivers.ride,!mode&&drivers.travel,
    mode?drivers.state:drivers.native,
    gsap&&!mode&&drivers.gsap,
    drivers.mount,
    'const driver = '+(mode?'{state:animateState}':gsap?'{native:animateNative, scroll:animateGSAP}':'{native:animateNative}')+';',
    'for (const root of document.querySelectorAll(\''+selector+'\')) {',
    '  if (root.hasAttribute("data-mounted")) continue;',
    '  const dispose = mount(root, '+move+', '+x+', '+y+', '+gsap+', driver'+(ink&&!mode?',ride':'')+');',
    '  root.addEventListener("taste:detach", dispose, {once:true});',
    '}',
    '})();'
  ].filter(Boolean).join('\n')+'\n';
  return {html,css,js};
}

export const drivers={
  ride:ride.toString(),travel:travel.toString(),position:position.toString(),native:animateNative.toString(),gsap:animateGSAP.toString(),
  state:animateState.toString(),mount:mount.toString(),
  pose:Object.fromEntries(Object.entries(poses).map(([k,pose])=>[k,String(pose)]))
};
