// Keep the first render useful when scripts, a GPU, or movement are
// unavailable. Nothing listens to the page's scroll on the caller's behalf.
export function view(canvas,poster,stencil,start,workshop){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let closed=false,visible=false,pending=false,frame=0,timer=0
  let mesh,paint,w=0,h=0,pose={},stop
  function ready(on){
    canvas.style.opacity=on?'1':'0'
    poster.style.opacity=on?'0':'1'
  }
  function draw(moving=false){
    if(closed||!visible||!mesh||!w||!h||document.hidden||reduced.matches)return
    paint??=workshop.picture(canvas)
    const budget=paint.accelerated?1950000:moving?190000:1080000
    const ratio=Math.min(Math.max(1.25,devicePixelRatio),Math.sqrt(budget/(w*h)),3200/Math.max(w,h))
    const width=Math.max(2,Math.round(w*ratio)),height=Math.max(2,Math.round(h*ratio))
    try{
      paint.draw(mesh,{...start,...pose,size:pose.size??.968},width,height)
      ready(true)
    }catch{ready(false)}
  }
  function update(moving=false){
    if(closed)return
    if(!visible||document.hidden||reduced.matches){
      cancelAnimationFrame(frame);frame=0;clearTimeout(timer)
      if(reduced.matches)ready(false)
      return
    }
    if(!mesh){
      if(pending)return
      pending=true
      workshop.recover(stencil).then(mask=>{
        if(closed)return
        const work=workshop.prepare(mask,start.cut)
        stop=work.cancel
        return work.result
      }).then(value=>{if(!closed&&value){mesh=value;update()}}).catch(()=>{if(!closed)ready(false)})
      return
    }
    if(frame)return
    frame=requestAnimationFrame(()=>{
      frame=0;draw(moving)
      clearTimeout(timer)
      if(moving&&paint&&!paint.accelerated)timer=setTimeout(()=>draw(),145)
    })
  }
  function change(){update()}
  const size=new ResizeObserver(([entry])=>{
    w=entry.contentRect.width;h=entry.contentRect.height;update()
  })
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()},{rootMargin:'150px'})
  size.observe(canvas)
  io.observe(canvas)
  reduced.addEventListener('change',change)
  document.addEventListener('visibilitychange',change)
  return {
    set(next={}){
      if(closed)return
      const value={}
      for(const field of ['turn','lift','lean','light','depth','size','x','y','reveal']){
        const n=next[field]
        if(n===undefined)continue
        if(!Number.isFinite(n))throw Error('Use finite numbers for the pose.')
        if(field==='reveal')value.reveal=Math.max(0,Math.min(1,n))
        else value[field]=field==='depth'?Math.max(.4,Math.min(2.2,n)):n
      }
      value.lock=next.lock===true
      pose=value
      update(true)
    },
    destroy(){
      if(closed)return
      closed=true;cancelAnimationFrame(frame);clearTimeout(timer)
      reduced.removeEventListener('change',change)
      document.removeEventListener('visibilitychange',change)
      size.disconnect();io.disconnect();stop?.()
      paint?.close()
      mesh=paint=undefined
      ready(false)
    }
  }
}

export function prepare(mask,cut,work,shape,high=false){
  let worker,url,done=false,drop
  const clear=()=>{
    worker?.terminate()
    if(url)URL.revokeObjectURL(url)
    worker=url=null
  }
  const result=new Promise((resolve,reject)=>{
    drop=resolve
    const fallback=()=>{
      if(done)return
      clear()
      try{resolve(shape(mask,cut,high))}catch(e){reject(e)}
      done=true
    }
    if(typeof Worker==='undefined'||!work)return fallback()
    try{
      url=URL.createObjectURL(new Blob([work],{type:'text/javascript'}))
      worker=new Worker(url)
      worker.onmessage=({data})=>{
        if(done)return
        done=true;clear()
        if(data.error)reject(Error(data.error))
        else resolve(data)
      }
      worker.onerror=e=>{e.preventDefault();fallback()}
      worker.onmessageerror=fallback
      worker.postMessage({mask,cut,high})
    }catch{fallback()}
  })
  return {result,cancel(){if(done)return;done=true;clear();drop(null)}}
}
