// Called by the exported module. The finished picture owns the size
// and alt text. Leave it visible until the two registered images decode.
export function live(poster,scene,canvas,artURL,spec,make){
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  let closed=false,device,raf=0,settle=0,progress=1,pending=false,observer
  function original(){
    poster.style.opacity=''
    scene.style.visibility=canvas.style.visibility='hidden'
  }
  function show(full=false){
    if(closed||media.matches||!device||progress===1){original();return}
    const {width:w,height:h}=poster.getBoundingClientRect()
    if(!w||!h)return
    const cap=full?2400:device.accelerated?1360:510
    const k=Math.min(devicePixelRatio||1,cap/Math.max(w,h))
    try{
      device.draw(spec,Math.max(2,Math.round(w*k)),Math.max(2,Math.round(h*k)),progress)
      canvas.style.mixBlendMode=spec.mode==='ink'?'multiply':'normal'
      scene.style.visibility=canvas.style.visibility='visible'
      poster.style.opacity='0'
    }catch{original()}
  }
  async function load(){
    pending=true
    const art=new Image()
    art.src=artURL
    try{
      await Promise.all([scene.decode(),art.decode()])
      if(closed)return
      const w=art.naturalWidth,h=art.naturalHeight
      if(!w||!h||w*h>2400000||Math.abs(scene.naturalWidth/scene.naturalHeight-spec.w/spec.h)>.01*spec.w/spec.h)
        throw Error('Check the exported files.')
      const src=document.createElement('canvas')
      src.width=w;src.height=h
      const ctx=src.getContext('2d')
      ctx.drawImage(art,0,0)
      const image=ctx.getImageData(0,0,w,h)
      device=make(canvas)
      device.upload(image)
      update()
    }catch{
      if(closed)return
      device?.dispose()
      device=undefined
      original()
    }
  }
  function update(){
    clearTimeout(settle)
    if(closed||media.matches||progress===1){
      cancelAnimationFrame(raf)
      raf=0
      original()
      return
    }
    if(!device){
      if(!pending)load()
      return
    }
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;show()})
    settle=setTimeout(()=>show(true),130)
  }
  if(typeof ResizeObserver==='function'){
    observer=new ResizeObserver(update)
    observer.observe(poster)
  }else window.addEventListener('resize',update)
  media.addEventListener('change',update)
  original()
  return {
    set(t=1){
      if(closed)return
      progress=Number.isFinite(t)?Math.max(0,Math.min(1,t)):1
      update()
    },
    destroy(){
      closed=true
      cancelAnimationFrame(raf)
      clearTimeout(settle)
      observer?.disconnect()
      window.removeEventListener('resize',update)
      media.removeEventListener('change',update)
      device?.dispose()
      original()
    }
  }
}
