// Animate the same item between two real layouts. The app commits state,
// semantics and focus normally. No clone, overlay, scroll lock or timer.
export function travel(root, {duration=460}={}) {
  const view=root.ownerDocument.defaultView
  const motion=view.matchMedia('(prefers-reduced-motion: reduce)')
  const running=new Map()
  let snapshot, disposed=false
  const interval=Number.isFinite(duration)?Math.min(800,Math.max(0,duration)):460
  const cancel=()=>{
    snapshot=undefined
    for(const animation of running.values())animation.cancel()
    running.clear()
  }
  const enabled=()=>!disposed&&interval>0&&!motion.matches&&root.isConnected&&
    typeof view.Element.prototype.animate==='function'
  const measure=()=>{
    const result=new Map()
    const boxes=root.querySelectorAll('[data-wb-key]')
    // A dense dashboard should scope movement to a single list or comparison.
    if(boxes.length>120)return result
    for(const el of boxes){
      const key=el.getAttribute('data-wb-key')
      if(!key||root.contains(el.parentElement?.closest('[data-wb-key]')??null)||
        el.closest('[hidden],[inert],[aria-hidden=true]'))continue
      const {x,y,width:w,height:h}=el.getBoundingClientRect()
      if(w<2||h<2||x+w<=0||y+h<=0||x>=view.innerWidth||y>=view.innerHeight)continue
      const css=view.getComputedStyle(el)
      if(css.visibility!=='visible'||css.opacity==='0'||css.display==='inline'||
        (!running.has(el)&&css.transform!=='none')||css.rotate!=='none'||
        css.translate!=='none'||css.scale!=='none')continue
      // Duplicate keys are ambiguous. Leave both at their final positions.
      result.set(key,result.has(key)?null:{el,x,y,w,h})
    }
    return result
  }
  const before=()=>{
    if(!enabled()){cancel();return}
    const boxes=measure() // capture the painted position even during a reversal
    cancel()
    snapshot={boxes,x:view.scrollX,y:view.scrollY,w:view.innerWidth,h:view.innerHeight,t:view.performance.now()}
  }
  const after=()=>{
    const start=snapshot
    snapshot=undefined
    if(!start||!enabled()||start.w!==view.innerWidth||start.h!==view.innerHeight||
      start.x!==view.scrollX||start.y!==view.scrollY||view.performance.now()-start.t>850)return
    const next=measure()
    for(const [key,box] of next){
      const origin=start.boxes.get(key)
      if(!origin||!box)continue
      const {el,x,y,w,h}=box
      // Only a matching image may scale. Real type stays at reading size.
      const rw=origin.w/w,rh=origin.h/h
      const media=el.hasAttribute('data-wb-media')&&Math.abs(rw/rh-1)<.035
      if(!media&&(Math.abs(w-origin.w)>3||Math.abs(h-origin.h)>3))continue
      const scale=media?rw:1
      const dx=origin.x-x,dy=origin.y-y
      if(scale<.06||scale>16||Math.max(Math.abs(dx),Math.abs(dy),Math.abs(w-origin.w))<1)continue
      // A focused control should never slide away from the visitor.
      if(el.contains(root.ownerDocument.activeElement)||running.size>=32)continue
      const duration=interval*Math.min(1,.58+Math.hypot(dx,dy,w-origin.w)/800)
      const fx=el.animate([
        {transformOrigin:'0 0',transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'},
        {transformOrigin:'0 0',transform:'none'}
      ],{duration,easing:'cubic-bezier(.21,.76,.17,1)'})
      running.set(el,fx)
      const release=()=>{if(running.get(el)===fx)running.delete(el)}
      fx.finished.then(release,release)
    }
  }
  const events=['resize','scroll','pagehide']
  for(const name of events)view.addEventListener(name,cancel,{passive:true,capture:true})
  const focus=event=>{for(const [el,fx]of running)if(el.contains(event.target))fx.cancel()}
  root.addEventListener('focusin',focus)
  motion.addEventListener('change',cancel)
  const dispose=()=>{
    disposed=true
    cancel()
    for(const name of events)view.removeEventListener(name,cancel,true)
    root.removeEventListener('focusin',focus)
    motion.removeEventListener('change',cancel)
  }
  return {before,after,cancel,dispose}
}
