// Progressive enhancement of a local still. Nothing to import at runtime.
import './help.mjs';

export function animate(configs,optics,swatches,arrival){
  if(!globalThis.ResizeObserver||!globalThis.CanvasRenderingContext2D?.prototype.roundRect)return;
  const media=matchMedia('print, (prefers-reduced-motion: reduce), (forced-colors: active)');
  for (const spec of configs) {
    for(const still of document.querySelectorAll('img[data-ts-light="'+spec.key+'"]')){
      const root=still.closest('section'),host=still.closest('.work,.other');
      if(!root || !host || still.dataset.tsLit)continue;
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      if(!ctx)continue;
      still.dataset.tsLit='true';
      const {p=0}=spec;
      const ramp=swatches(spec.colors), memo=new Map();
      const vertical=spec.tall&&matchMedia(spec.tall.when);
      const original=still.style.opacity;
      const action=root.querySelector('.action > .ts-button');
      canvas.dataset.tsLight=spec.key;
      canvas.setAttribute('aria-hidden','true');
      canvas.style.cssText='position:absolute;max-inline-size:none;pointer-events:none;margin:0';
      let art,value=0,velocity=0,target=0,last,frame=0,over=false,on=false,focused=false;
      function drawing(){
        const {w,h}=vertical?.matches?spec.tall:spec;
        if(!memo.has(w))memo.set(w,optics(spec,ramp,w/h));
        art=memo.get(w);
        return {draw:art,aspect:w/h,w,h};
      }
      function place(){
        const {w,h}=drawing();
        const width=still.offsetWidth,height=still.offsetHeight;
        if(!width||!height){restore();return}
        const css=getComputedStyle(still);
        const scale=Math.min(1,Math.sqrt(490000/(w*h)),Math.max(width/w,height/h)*Math.min(devicePixelRatio,1.6));
        const safe=Math.max(scale,.12);
        const size=Math.round(w*safe);
        if(canvas.width!==size || canvas.height!==Math.round(h*safe)){
          canvas.width=size;canvas.height=Math.round(h*safe);
        }
        Object.assign(canvas.style,{left:still.offsetLeft+'px',top:still.offsetTop+'px',
          width:width+'px',height:height+'px',objectFit:css.objectFit,objectPosition:css.objectPosition});
        if(!canvas.isConnected){
          host.append(canvas);
          still.style.opacity='0';
        }
      }
      function restore(){
        cancelAnimationFrame(frame);
        frame=value=velocity=target=0;
        if(canvas.parentElement){canvas.remove();still.style.opacity=original}
      }
      function step(now){
        frame=0;
        if(!still.isConnected||media.matches||document.hidden){restore();return}
        // Exact solution of a critically damped spring. Keep velocity on reversal.
        const dt=Math.max(.001,(now-last)/1000);
        const r=target?14:18, decay=Math.exp(-r*dt);
        const residual=value-target, slope=velocity+r*residual;
        value=target+(residual+slope*dt)*decay;
        velocity=(velocity-r*slope*dt)*decay;
        last=now;
        if(Math.abs(value-target)<.001&&Math.abs(velocity)<.01){
          value=target;velocity=0;
          if(!value){restore();return}
        }else frame=requestAnimationFrame(step);
        if(!canvas.isConnected)place();
        if(canvas.isConnected)art(ctx,p+value*(1-2*p));
      }
      function change(){
        if(flight?.busy)return;
        if(media.matches||document.hidden){restore();return}
        const next=over||on||focused?1:0;
        if(next===target)return;
        target=next;
        if(!frame){last=performance.now();frame=requestAnimationFrame(step)}
      }
      const flight=arrival?.(still,root,media,drawing,()=>{const x=value;restore();return x},x=>{if(x){value=x;target=-1}change()});
      function watch(node,update){
        node.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){update(true);change()}});
        for(const event of ['pointerleave','pointercancel'])node.addEventListener(event,()=>{update(false);change()});
      }
      // Detail and whole share the gesture in either direction.
      for(const image of root.querySelectorAll('img[data-ts-light]'))watch(image,value=>{over=value});
      if(action){
        watch(action,value=>{on=value});
        action.addEventListener('focusin',()=>{focused=action.matches(':focus-visible');change()});
        action.addEventListener('focusout',()=>{focused=false;change()});
      }
      media.addEventListener('change',change);
      document.addEventListener('visibilitychange',change);
      const reposition=()=>{if(canvas.isConnected){place();art(ctx,p+value*(1-2*p))}};
      vertical?.addEventListener('change',reposition);
      const observer=new ResizeObserver(reposition);
      observer.observe(still);
      observer.observe(host);
    }
  }
}
