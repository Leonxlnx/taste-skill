// A moving picture stays in its own wrapper. No clones, focus changes or
// updates to the user's data. Both resting views also work without script.
import './help.mjs';
import { sweep } from './carry-route.mjs';

export function follow(root,render,extent) {
  const {gsap,ScrollTrigger}=window;
  if(!gsap||!ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  const own=ScrollTrigger.create({
    trigger:root,
    start:()=>extent()[0],
    end:()=>extent()[1],
    onUpdate:self=>render(self.progress),
    onRefresh:self=>render(self.progress)
  });
  return {refresh:()=>own.refresh(),stop:()=>own.kill()};
}

export function mountCarry(root,useTrigger){
  if(root.hasAttribute('data-carry-state'))return;
  const from=root.querySelector('[data-carry-from]');
  const to=root.querySelector('[data-carry-to]');
  const art=from?.firstElementChild;
  if(!art||!to||!to.firstElementChild||!window.ResizeObserver)return;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  let stopped=false,frame=0,path,start,end,trigger,queued=0;
  let previous;
  const centre=node=>{const r=node.getBoundingClientRect();return r.top+r.height/2};
  function extent(){
    const offset=window.scrollY-innerHeight/2;
    const max=document.documentElement.scrollHeight-innerHeight;
    return [Math.max(0,offset+centre(from)),Math.min(max,offset+centre(to))];
  }
  function restore(reason){
    path=null;
    trigger?.stop();trigger=null;
    root.dataset.carryState=reason;
    art.style.removeProperty('--ts-carry');
    art.style.removeProperty('--ts-travel');
    previous=null;
  }
  function render(t){
    if(!path)return;
    const p=path(t),k=p.w/start.w;
    const x=p.x-start.x+(start.w-p.w)/2;
    const y=p.y-start.y+(1-k)*start.h/2;
    const value='translate('+x+'px,'+y+'px) scale('+k+')';
    if(value!==previous){
      art.style.setProperty('--ts-carry',value);
      art.style.setProperty('--ts-travel',String(Math.min(1,Math.max(0,t))));
    }
    previous=value;
  }
  function sync(){
    frame=0;
    if(path&&!trigger){
      const [a,b]=extent();
      if(b<=a)return request();
      render((window.scrollY-a)/(b-a));
    }
  }
  function onScroll(){
    if(!trigger&&path&&!frame)frame=requestAnimationFrame(sync);
  }
  const resize=new ResizeObserver(request),seen=new Set();
  function measure(){
    queued=0;
    if(stopped)return;
    if(still.matches)return restore('still');
    const focus='a[href],button,input,textarea,select,summary,[contenteditable],[tabindex],iframe,video[controls],audio[controls]';
    if([from,to].some(el=>el.matches(focus)||el.querySelector(focus)))return restore('controls');
    const parent=root.getBoundingClientRect();
    const nodes=[...root.querySelectorAll('[data-carry-keep]')];
    for(const node of seen)if(!nodes.includes(node)){
      resize.unobserve(node);seen.delete(node);
    }
    for(const node of nodes)if(!seen.has(node)){
      resize.observe(node);seen.add(node);
    }
    const rect=node=>{
      const r=node.getBoundingClientRect();
      return {x:r.left-parent.left+r.width/2,y:r.top-parent.top+r.height/2,w:r.width,h:r.height};
    };
    start=rect(from);end=rect(to);
    const [a,b]=extent();
    if(!start.w||!start.h||!end.w||!end.h||b-a<48||
      Math.abs(start.h/start.w*end.w-end.h)>1||
      Math.abs(art.offsetWidth-start.w)>1||Math.abs(art.offsetHeight-start.h)>1)
      return restore('slots');
    // Keep clips inside the picture. A transformed or sticky ancestor can
    // change the coordinates or cut the object off between the two markers.
    for(const node of [from,to,...nodes]){
      if(!node.getClientRects().length)continue;
      for(let el=node;el;el=el.parentElement){
        const s=getComputedStyle(el);
        if(['fixed','sticky'].includes(s.position)||s.transform!=='none'||
          s.translate!=='none'||s.scale!=='none'||s.rotate!=='none'||
          (node===from&&el!==root&&(s.overflowX!=='visible'||s.overflowY!=='visible'||s.clipPath!=='none')))
          return restore('layout');
        if(el===root)break;
      }
    }
    const boxes=[];
    const gap=Math.min(16,Math.max(8,parent.width*.012));
    for(const node of nodes){
      for(const r of node.getClientRects()){
        const t=r.top-parent.top-gap,b=r.bottom-parent.top+gap;
        if(!r.width||!r.height||b<=Math.min(start.y-start.h/2,end.y-end.h/2)||
          t>=Math.max(end.y+end.h/2,start.y+start.h/2))continue;
        boxes.push({t,b,l:r.left-parent.left-gap,r:r.right-parent.left+gap});
      }
    }
    path=sweep(start,end,start.h/start.w,parent.width,boxes);
    if(!path)return restore('blocked');
    root.dataset.carryState='moving';
    render((window.scrollY-a)/(b-a));
    if(trigger)trigger.refresh();
    else if(useTrigger)trigger=useTrigger(root,render,extent);
  }
  function request(){
    if(!stopped&&!queued)queued=requestAnimationFrame(measure);
  }
  for(const node of [root,document.body,from,to,art])resize.observe(node);
  const content=new MutationObserver(request);
  content.observe(root,{childList:true,subtree:true,characterData:true});
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',request);
  window.addEventListener('pageshow',request);
  root.addEventListener('taste:measure',request);
  still.addEventListener('change',request);
  document.fonts?.ready.then(request);
  measure();
  root.addEventListener('taste:detach',()=>{
    stopped=true;
    resize.disconnect();content.disconnect();
    cancelAnimationFrame(frame);cancelAnimationFrame(queued);
    window.removeEventListener('scroll',onScroll);
    window.removeEventListener('resize',request);
    window.removeEventListener('pageshow',request);
    root.removeEventListener('taste:measure',request);
    still.removeEventListener('change',request);
    restore('still');delete root.dataset.carryState;
  },{once:true});
}

export const code={sweep:String(sweep),follow:String(follow),mount:String(mountCarry)};

export function carryScript(gsap,code){
  return [
    '// Move the same picture between two slots. Keep essential information outside it.',
    '(() => {',"'use strict';",code.sweep,gsap&&code.follow,code.mount,
    'for (const el of document.querySelectorAll("[data-taste-carry]"))',
    '  mountCarry(el,'+(gsap?'follow':'null')+');','})();',''
  ].filter(s=>s!==false).join('\n');
}
