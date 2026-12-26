// An idle drawing costs no frames. One playhead runs through fixed poses in
// either direction. A change of intent never resets the rig to a start frame.
import './help.mjs';
import { rig } from './mascot-rig.mjs';
import { pose } from './mascot-svg.mjs';

export function control(svg,button,options,track,pose) {
  const {stops,groups}=track;
  const nodes=groups.map(g=>svg.querySelector('[data-joint="'+g.key+'"]'));
  if(nodes.some(n=>!n))throw Error('Use the inline drawing that came with this file.');
  const end=stops.at(-1), motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const {gsap,onFrame}=options;
  let frame=0,goal=0,raf=0,tween,closed=false,near=false,focus=false,down=false;
  const clip=value=>Math.max(0,Math.min(end,value));
  function display(at){
    frame=clip(at);
    const i=Math.max(0,stops.findLastIndex(t=>t<=frame));
    const u=i+1<stops.length?(frame-stops[i])/(stops[i+1]-stops[i]):0;
    for(let n=0;n<groups.length;n++){
      const {transform,alpha}=pose(groups[n],i,u*u*(3-2*u));
      nodes[n].setAttribute('transform',transform);
      nodes[n].setAttribute('opacity',alpha);
    }
    onFrame?.(frame,end);
  }
  function stop(){
    if(raf)cancelAnimationFrame(raf);
    raf=0;
    tween?.kill();
    tween=null;
  }
  function to(at,snap=false){
    if(closed||!Number.isFinite(at))return;
    if(!snap&&goal===clip(at)&&(tween||raf))return;
    stop();
    goal=clip(at);
    const from=frame,span=Math.abs(goal-from)/60;
    if(snap||!span||motion.matches||document.hidden){display(goal);return;}
    if(gsap&&typeof gsap.to==='function'){
      const cursor={at:from};
      tween=gsap.to(cursor,{at:goal,duration:span,ease:'none',onUpdate:()=>display(cursor.at),
        onComplete:()=>{tween=null;}});
    }else{
      const start=performance.now();
      function step(now){
        const u=Math.max(0,Math.min(1,(now-start)/(1000*span)));
        display(from+(goal-from)*u);
        raf=u<1?requestAnimationFrame(step):0;
      }
      raf=requestAnimationFrame(step);
    }
  }
  const attributes=['aria-pressed','aria-expanded','aria-selected','data-active'];
  function sync(snap=false) {
    const active=attributes.some(name=>button.getAttribute(name)==='true');
    to(active?end:down?stops[2]:(near||focus)?stops[1]:0,snap);
  }
  const subs=new AbortController();
  const on=(target,name,fn)=>target.addEventListener(name,fn,{signal:subs.signal});
  const release=()=>{if(down){down=false;sync();}};
  const reset=()=>{near=focus=down=false;if(button)sync(true);else to(goal,true);};
  on(motion,'change',()=>{if(motion.matches)to(goal,true);});
  on(document,'visibilitychange',()=>{if(document.hidden)reset();});
  on(window,'blur',reset);
  let observer;
  if(button){
    const hot=e=>e.key===' '||e.key==='Enter';
    const blocked=()=>button.matches(':disabled,[aria-disabled="true"]');
    on(button,'pointerenter',e=>{if(e.pointerType!=='touch'&&!blocked()){near=true;sync();}});
    on(button,'pointerleave',()=>{near=down=false;sync();});
    on(button,'pointerdown',e=>{if(e.button===0&&!blocked()){down=true;sync();}});
    on(window,'pointerup',release);
    on(window,'pointercancel',release);
    on(button,'lostpointercapture',release);
    on(button,'focus',()=>{focus=button.matches(':focus-visible');sync();});
    on(button,'blur',()=>{focus=down=false;sync();});
    on(button,'keydown',e=>{if(hot(e)&&!blocked()){down=focus=true;sync();}});
    on(button,'keyup',e=>{if(hot(e))release();});
    observer=new MutationObserver(()=>{if(blocked())near=down=focus=false;sync();});
    observer.observe(button,{attributes:true,attributeFilter:[...attributes,'disabled','aria-disabled']});
    sync(true);
  }else display(0);
  return {
    seek:frame=>to(frame,true), play:frame=>to(frame),
    get frame(){return frame;},get end(){return end;},
    destroy(){closed=true;stop();observer?.disconnect();subs.abort();}
  };
}

export function mountName(art){
  return 'mountTaste'+art.id[0].toUpperCase()+art.id.slice(1).replaceAll('-','_');
}

export function script(art){
  const name=mountName(art);
  return ('// Pass the inline SVG and its real control. Call destroy() on unmount.\n'+
    'function '+name+'(svg, button, options={}){\n'+
    '  const track='+JSON.stringify(rig(art))+';\n'+
    '  return ('+control+')(svg,button,options,track,'+pose+');\n}\n').replace(/\r\n?/g,'\n');
}
