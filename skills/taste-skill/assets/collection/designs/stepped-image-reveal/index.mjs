// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/outdoor/outdoor-29.webp",
  "backImage": "",
  "label": "White trainers in motion",
  "action": "Reveal photograph",
  "paper": "#f04a23",
  "transparent": false,
  "opening": 0.59,
  "side": "Bottom",
  "high": "Right",
  "steps": 6,
  "slope": 0.67,
  "depth": 0.245,
  "bands": 7,
  "profile": 1.04,
  "shift": 0.031,
  "focusX": 0.57,
  "focusY": 1,
  "zoom": 1,
  "backX": 0.5,
  "backY": 0.5,
  "backZoom": 1,
  "duration": 0.72,
  "interactive": true
}
const { PI, sin, cos, tan, asin, atan2, pow, exp, floor, ceil, round, abs, min, max, sqrt, hypot, log } = Math
const tau=2*PI, rad=PI/180
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
const lerp=(a,b,t)=>a+(b-a)*t
const fract=x=>x-floor(x)
const mod=(n,d)=>(n%d+d)%d
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
function random(seed){
  let s=seed|0
  return ()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296}
}
const rgb=hex=>[1,3,5].map(i=>parseInt(String(hex).slice(i,i+2),16)||0)
const hex=v=>'#'+v.map(x=>round(clamp(x,0,255)).toString(16).padStart(2,'0')).join('')
const mix=(from,to,n)=>{
  const a=rgb(from),b=rgb(to)
  return hex(a.map((x,i)=>lerp(x,b[i],clamp(n))))
}
const rgba=(color,alpha)=>'rgba('+rgb(color).join(',')+','+clamp(alpha)+')'
function colors(o,defaults){
  const valid=s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)
  const pal=Array.isArray(o.colors)?o.colors.filter(valid):[]
  const seq=pal.length?pal:defaults.colors
  return i=>seq[mod(i,seq.length)]
}
function stops(paint,list){
  for(let i=0;i<list.length;i++){
    const a=list[i]
    if(typeof a==='string')paint.addColorStop(i/max(list.length-1,1),a)
    else paint.addColorStop(clamp(a[0]),a[1])
  }
  return paint
}
function circle(ctx,x,y,r,fill){
  if(!(r>0))return
  ctx.beginPath();ctx.arc(x,y,r,0,tau)
  ctx.fillStyle=fill;ctx.fill()
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"opening":[0,1,0.001],"steps":[1,24,1],"slope":[0,1.3,0.01],"depth":[0,0.9,0.005],"bands":[1,32,1],"profile":[0.35,3.8,0.01],"shift":[-0.2,0.2,0.001],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"zoom":[1,3,0.01],"backX":[0,1,0.005],"backY":[0,1,0.005],"backZoom":[1,3,0.01],"duration":[0,2,0.01]}
  for(const [key,[lo,hi,step]] of Object.entries(limits)){
    let n=Number(o[key])
    if(!Number.isFinite(n))n=defaults[key]
    o[key]=clamp(step===1?round(n):n,lo,hi)
  }
  const element=(tag,parent,name)=>{
    const node=doc.createElement(tag)
    if(name)node.className=name
    if(parent)parent.append(node)
    return node
  }
  const host=element('div',root,'view-stepped-image-reveal')
  const canvas=element('canvas',host),ctx=canvas.getContext('2d')
  canvas.setAttribute('aria-hidden','true')
  const off=[],dispose=fn=>off.push(fn)
  const on=(node,type,fn,opts)=>{node.addEventListener(type,fn,opts);dispose(()=>node.removeEventListener(type,fn,opts))}
  const query=win.matchMedia('(prefers-reduced-motion: reduce)')
  const description=s=>{if(s){canvas.setAttribute('role','img');canvas.setAttribute('aria-label',s);canvas.removeAttribute('aria-hidden')}}
  const point=ev=>{
    const box=host.getBoundingClientRect()
    return [(ev.clientX-box.left)*w/max(box.width,.01),(ev.clientY-box.top)*h/max(box.height,.01)]
  }
  let w=1,h=1,ratio=1,reduced=query.matches,alive=true,visible=true,frame=0,last=0,wall=0,t=0
  let dirty=true,again=false,drawing=false
  const speed=()=>reduced?0:clamp(Number(o.speed)||0,0,6)
  // A decoded image or font can arrive after the host leaves the viewport.
  // Allow one static repaint. Never drive animation from an offscreen draw.
  const schedule=()=>{if(alive&&(visible||dirty&&!drawing)&&!doc.hidden&&!frame)frame=win.requestAnimationFrame(update)}
  const request=()=>{dirty=true;schedule()}
  const animate=()=>{if(!reduced){again=true;schedule()}else request()}
  function update(now){
    frame=0
    if(!alive||doc.hidden)return
    if(!visible){if(dirty)paint(0);return}
    if(!dirty&&!again&&!speed())return
    const dt=last?clamp((now-last)/1000,0,.06):0
    if(last&&!dirty&&!again&&dt<1/54){schedule();return}
    t+=dt*speed();wall+=dt;last=now
    paint(dt)
    if(speed()||again||dirty)schedule()
  }
  function paint(dt){
    again=false;dirty=false
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.save()
    drawing=true
    try{draw(w,h,t,dt,ratio)}finally{drawing=false;ctx.restore()}
  }
  const draw=initialize()
  const resize=()=>{
    if(!alive)return
    const x=max(1,host.clientWidth),y=max(1,host.clientHeight)
    const r=min(2,win.devicePixelRatio||1,sqrt(4800000/(x*y)))
    if(x===w&&y===h&&r===ratio&&canvas.width===round(w*r))return
    w=x;h=y;ratio=r
    canvas.width=max(1,round(w*r));canvas.height=max(1,round(h*r))
    paint(0)
    if(speed()||again)schedule()
  }
  const observer=new win.ResizeObserver(resize)
  observer.observe(host)
  if(win.IntersectionObserver){
    const io=new win.IntersectionObserver(entries=>{
      visible=entries.at(-1)?.isIntersecting??true
      last=0
      if(visible&&(dirty||again||speed()))schedule()
    })
    io.observe(host)
    dispose(()=>io.disconnect())
  }
  on(query,'change',()=>{reduced=query.matches;last=0;request()})
  on(doc,'visibilitychange',()=>{last=0;if(!doc.hidden&&(dirty||again||speed()))schedule()})
  resize()
  return ()=>{
    if(!alive)return
    alive=false
    if(frame)win.cancelAnimationFrame(frame)
    observer.disconnect()
    for(const fn of off.reverse())fn()
    host.remove()
    canvas.width=canvas.height=1
  }
  function initialize(){
    const images=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(images.has(src))return images.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     images.set(src,picture)
     picture.src=src
     return picture
    }
    function show(image,x,y,w,h,fit='cover',posX=.5,posY=.5,context=ctx){
     if(!(image?.naturalWidth&&image.naturalHeight&&w>0&&h>0))return false
     const iw=image.naturalWidth,ih=image.naturalHeight
     const k=(fit==='contain'?min:max)(w/iw,h/ih)
     const a=min(w/k,iw),b=min(h/k,ih)
     context.drawImage(image,(iw-a)*posX,(ih-b)*posY,a,b,x+(w-a*k)*posX,y+(h-b*k)*posY,a*k,b*k)
     return true
    }
    function corner(x,y,w,h,r=0,context=ctx){
     context.beginPath()
     if(r>0)context.roundRect(x,y,w,h,min(r,w*.5,h*.5))
     else context.rect(x,y,w,h)
    }
    function crop(image,x,y,w,h,r=0,fit='cover',posX=.5,posY=.5){
     if(!(w>0&&h>0))return
     ctx.save();corner(x,y,w,h,r);ctx.clip();show(image,x,y,w,h,fit,posX,posY);ctx.restore()
    }
    // Browsers can expose dimensions before the pixels are available.
    function decodedPixels(img) {
      let available=false
      const mark=()=>{if(alive&&img.complete&&img.naturalWidth&&img.naturalHeight){available=true;request()}}
      if(img) {
        if(typeof img.decode==='function')img.decode().then(mark,()=>{if(img.complete)mark();else if(alive)on(img,'load',mark,{once:true})})
        else if(img.complete)mark()
        else on(img,'load',mark,{once:true})
      }
      return ()=>available
    }

    const top=load(o.image),under=load(o.backImage)
    const ready=decodedPixels(top),underReady=decodedPixels(under)
    let opening=o.opening,drag=null,mode=null
    const bottom=o.side==='Bottom',right=o.high==='Right'
    function position(value,notify){
      if(!Number.isFinite(value))return
      const p=round(clamp(value)*1000)/1000
      if(p===opening)return
      opening=p
      if(o.interactive)host.setAttribute('aria-valuenow',String(round(p*1000)/10))
      request()
      if(notify)host.dispatchEvent(new win.CustomEvent('revealchange',{bubbles:true,detail:{opening:p}}))
    }
    function sweep(target){
      if(!o.duration||reduced){position(target,true);return}
      mode={start:opening,end:target,elapsed:0}
      request()
    }
    if(o.interactive){
      host.tabIndex=0;host.setAttribute('role','slider')
      host.setAttribute('aria-label',[o.action,o.label].filter(Boolean).join(' · '))
      host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','100')
      host.setAttribute('aria-valuenow',String(round(opening*1000)/10))
      on(host,'pointerdown',e=>{
        if(drag||e.button!==0)return
        const [x]=point(e)
        mode=null;drag={id:e.pointerId,x,start:opening}
        host.setPointerCapture(e.pointerId)
      })
      on(host,'pointermove',e=>{
        if(!drag||drag.id!==e.pointerId)return
        const [x,y]=point(e)
        if(!drag.moved&&abs(x-drag.x)<4)return
        drag.moved=true
        position(drag.start+(x-drag.x)/max(1,w*.68),true)
      })
      on(host,'pointerup',e=>{
        if(!drag||drag.id!==e.pointerId)return
        const tap=!drag.moved
        drag=null
        if(tap)sweep(opening>.985?0:1)
      })
      for(const name of ['pointercancel','lostpointercapture'])on(host,name,e=>{
        if(drag?.id===e.pointerId){position(drag.start,true);drag=null}
      })
      on(host,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        const n=e.shiftKey ? .01 : .05
        const controls={ArrowLeft:-n,ArrowDown:-n,ArrowUp:n,ArrowRight:n,PageUp:.2,PageDown:-.2}
        if(!Object.hasOwn(controls,e.key)&&!['Home','End',' ','Enter'].includes(e.key))return
        e.preventDefault();mode=null
        if(e.key===' '||e.key==='Enter'){if(!e.repeat)sweep(opening>.985?0:1);return}
        position(e.key==='Home'?0:e.key==='End'?1:opening+controls[e.key],true)
      })
    }else{
      host.setAttribute('role','img');host.setAttribute('aria-label',o.label)
    }
    on(root,'setreveal',e=>{
      if(!Number.isFinite(e.detail?.opening))return
      mode=null;drag=null;position(e.detail.opening,false)
    })
    // Use one fixed image crop throughout a drag. Width and height changes invalidate it.
    function crop(image,x,y,zoom){
      const k=max(w/image.naturalWidth,h/image.naturalHeight)*zoom
      const iw=image.naturalWidth*k,ih=image.naturalHeight*k
      return {x:(w-iw)*x,y:(h-ih)*y,width:iw,height:ih}
    }
    return (W,H,t,dt,scale)=>{
      if(mode){
        mode.elapsed+=dt
        const u=reduced?1:clamp(mode.elapsed/o.duration)
        position(lerp(mode.start,mode.end,u*u*(3-2*u)),true)
        if(u<1)animate();else mode=null
      }
      // The host can hold a native first frame until the replacement pixels are ready.
      if(!ready()&&!underReady())return
      if(!o.transparent){ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)}
      if(underReady()){
        const b=crop(under,o.backX,o.backY,o.backZoom)
        ctx.drawImage(under,b.x,b.y,b.width,b.height)
      }
      if(!ready()||opening<=0)return
      const a=crop(top,o.focusX,o.focusY,o.zoom)
      if(opening===1){ctx.drawImage(top,a.x,a.y,a.width,a.height);return}
      // Quantize both sides of each span in device space. Adjacent columns share
      // a boundary, so alpha does not build up where two neighboring spans meet.
      const X=canvas.width,Y=canvas.height,n=o.steps
      const depth=round(o.depth*Y)
      const count=depth<2?0:min(o.bands,max(1,floor(depth/2.5)))
      const slope=n===1?0:Y*o.slope
      const lift=opening*(Y+slope+depth)
      ctx.setTransform(1,0,0,1,0,0)
      const imageWidth=a.width*scale,imageHeight=a.height*scale
      const sample=(x0,x1,y0,y1,offset)=>{
        const y=max(0,bottom?Y-y1:y0),far=min(Y,bottom?Y-y0:y1)
        if(far<=y)return
        const shift=round(offset*X),dx=a.x*scale+shift,dy=a.y*scale
        const sx=(x0-dx)/imageWidth,sy=(y-dy)/imageHeight
        const iw=top.naturalWidth,ih=top.naturalHeight
        ctx.drawImage(top,iw*sx,ih*sy,iw*(x1-x0)/imageWidth,ih*(far-y)/imageHeight,x0,y,x1-x0,far-y)
      }
      const main=new win.Path2D()
      for(let i=0;i<n;i++){
        const u=(right?n-1-i:i)/max(1,n-1)
        const head=round(lift-slope*u)
        const x0=round(i*X/n),x1=round((i+1)*X/n)
        const solid=clamp(head-depth,0,Y)
        if(solid>0)main.rect(x0,bottom?Y-solid:0,x1-x0,solid)
        for(let k=0;k<count;k++){
          const lo=head-depth+round(depth*k/count),hi=head-depth+round(depth*(k+1)/count)
          const band=hi-lo,v=(k+.5)/count
          const end=lo+clamp(round(band*pow(1-v,o.profile)),1,band-1)
          const offset=round(o.shift*X*v*v)*(right?-1:1)
          if(!offset){main.rect(x0,bottom?Y-end:lo,x1-x0,end-lo);continue}
          sample(x0,x1,lo,end,offset/X)
        }
      }
      ctx.clip(main);ctx.drawImage(top,a.x*scale,a.y*scale,imageWidth,imageHeight)
    }
  }
}
