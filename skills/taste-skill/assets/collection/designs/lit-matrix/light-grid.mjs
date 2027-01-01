// N28. The real grid supplies buttons, labels and focus. Recalculate distances
// from DOM positions on demand so the ripple follows wrapped rows after a filter.
export function lightGrid(grid,{selector='button',duration=520,spread=.104}={}){
 const win=grid.ownerDocument.defaultView
 const reduced=win.matchMedia('(prefers-reduced-motion: reduce)')
 const pulses=new Map(),listener=new win.AbortController()
 let lit=[],last=null
 const reset=()=>{last=null;for(const el of lit)el.style.removeProperty('--light-near');lit=[]}
 function entries(target) {
  const box=target.getBoundingClientRect(),pitch=Math.max(1,box.width,box.height)
  return Array.from(grid.querySelectorAll(selector),el=>{
   const rect=el.getBoundingClientRect()
   return {el,d:Math.hypot(rect.left+rect.width/2-box.left-box.width/2,rect.top+rect.height/2-box.top-box.height/2)/pitch}
  })
 }
 function aim(target){
  if(last===target)return
  reset()
  if(!target||reduced.matches)return
  last=target
  for(const {el,d} of entries(target)){
   if(d>1.82)continue
   el.style.setProperty('--light-near',Math.max(0,1-d*.55).toFixed(3));lit.push(el)
  }
 }
 function cancel(){for(const effect of pulses.values())effect.cancel();pulses.clear()}
 function pulse(target){
  cancel()
  if(!duration||reduced.matches||!target.animate)return
  for(const {el,d} of entries(target)){
   const tile=el.querySelector('[data-light]')||el
   const power=1+.088/(1+d*.26)
   const effect=tile.animate([{opacity:1,transform:'scale(1)'},{opacity:1,transform:'scale('+power+')',offset:.27},{opacity:1,transform:'scale(1)'}],
    {duration,delay:Math.min(d,8)*duration*spread,easing:'ease-out'})
   pulses.set(tile,effect)
   effect.onfinish=()=>{if(pulses.get(tile)===effect)pulses.delete(tile)}
  }
 }
 const on=(k,cb)=>grid.addEventListener(k,cb,{signal:listener.signal})
 const key=e=>e.target.closest?.(selector)
 on('pointerover',e=>{if(e.pointerType!=='touch')aim(key(e))})
 on('focusin',e=>{const el=key(e);if(el?.matches(':focus-visible'))aim(el)})
 on('focusout',reset)
 on('pointerleave',reset)
 on('click',e=>{const el=key(e);if(el)pulse(el)})
 reduced.addEventListener('change',()=>{cancel();reset()},{signal:listener.signal})
 return {pulse,clear(){cancel();reset()},destroy(){listener.abort();cancel();reset()}}
}
