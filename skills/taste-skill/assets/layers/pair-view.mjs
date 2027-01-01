import {registerPair} from './paired.mjs'

// Enhance two labelled figures. Keep the unmodified markup available if
// either photograph fails or the measured crop is unsuitable at this size.
export async function mountPair(root,measurements,options={}){
  const stage=root.querySelector(':scope > [data-pair-stage]')
  const buttons=root.querySelector(':scope > [data-pair-choices]')
  const figures=stage?[...stage.children]:[]
  const photos=figures.map(x=>x.querySelector(':scope > img'))
  const choices=buttons?[...buttons.querySelectorAll('button')]:[]
  if(figures.length!==2||photos.some(x=>!x)||choices.length!==2||!buttons.hidden)
    throw Error('Use two figures, each with a photo, and two buttons in a hidden group.')
  const {focus=[.5,.5],zoom=1,initial=0,maxError=3,onFallback,signal}=options
  if(![0,1].includes(initial)||!Number.isFinite(maxError)||maxError<=0)
    throw Error('Choose initial state 0 or 1 and a positive display tolerance.')
  signal?.throwIfAborted()
  const pair=registerPair(measurements)
  await Promise.all(photos.map(img=>img.decode()))
  signal?.throwIfAborted()
  if(photos.some((img,i)=>{
    const [w,h]=i?measurements.second:measurements.base
    return img.naturalWidth!==w||img.naturalHeight!==h
  }))throw Error('Use the original measured views with the same orientation and resolution.')
  if(root.hasAttribute('data-ts-aligned'))throw Error('Unmount the previous pair first.')

  // Keep the frame size independent of the controls. On a measurement
  // failure revert to the starting markup instead of showing an empty stage.
  const snapshot=(el,name)=>{
    const original=el.getAttribute(name)
    return ()=>{
      // Materialise pending CSSOM changes before restoring the raw attribute.
      if(name==='style')el.getAttribute(name)
      if(original===null)el.removeAttribute(name)
      else el.setAttribute(name,original)
    }
  }
  const reset=[snapshot(root,'data-ts-aligned'),snapshot(buttons,'hidden'),
    ...photos.map(el=>snapshot(el,'style')),...figures.map(el=>snapshot(el,'aria-hidden')),
    ...choices.map(el=>snapshot(el,'aria-pressed'))]
  let disposed=false
  const select=i=>{
    if(disposed||i!==0&&i!==1)return
    root.setAttribute('data-ts-aligned',String(i))
    choices.forEach((button,j)=>{
      button.setAttribute('aria-pressed',String(i===j))
      figures[j].setAttribute('aria-hidden',String(i!==j))
    })
  }
  const observer=new ResizeObserver(draw)
  const listeners=choices.map((button,i)=>{
    const action=()=>select(i)
    button.addEventListener('click',action)
    return ()=>button.removeEventListener('click',action)
  })
  function dispose(){
    if(disposed)return
    disposed=true
    observer.disconnect()
    signal?.removeEventListener('abort',dispose)
    for(const undo of [...listeners,...reset])undo()
  }
  function draw(){
    if(disposed)return
    const w=stage.clientWidth,h=stage.clientHeight
    if(!w||!h)return
    try{
      const center=typeof focus==='function'?focus(w,h):focus
      const fit=pair.frame(w,h,{focus:center,zoom})
      if(fit.error>maxError)throw Error('The worst landmark misses by '+fit.error.toFixed(2)+' displayed pixels.')
      Object.assign(photos[0].style,fit.base)
      Object.assign(photos[1].style,fit.second)
      buttons.hidden=false
    }catch(error){
      dispose()
      onFallback?.(error)
    }
  }
  signal?.addEventListener('abort',dispose,{once:true})
  select(initial)
  observer.observe(stage)
  draw()
  return {select,dispose}
}
