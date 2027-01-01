// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#f5f3e8",
  "colors": [
    "#509756",
    "#203d2b",
    "#dfba19"
  ],
  "items": [
    {
      "name": "Green alpine slopes with cloud on the peaks",
      "src": "media/valley/hills.webp",
      "width": 1,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Golden larches on a mountainside under a blue sky",
      "src": "media/valley/larches.webp",
      "width": 1.64,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Weathered red barn on a lakeshore below snowy peaks",
      "src": "media/valley/house.webp",
      "width": 1.18,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Wooden boardwalk across a dry plain toward snowy mountains",
      "src": "media/valley/boardwalk.webp",
      "width": 1,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Alpine meadow with fir trees and a long valley of blue ridges",
      "src": "media/valley/trees.webp",
      "width": 1.28,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Frosted pine forest on rolling hills under a blue sky",
      "src": "media/valley/frost.webp",
      "width": 1.6,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Wooden hut and a fence below a dark fir forest in winter",
      "src": "media/valley/hut.webp",
      "width": 1.42,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Alpine valley with a village on wooded slopes below snowy peaks",
      "src": "media/valley/village.webp",
      "width": 1.05,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Green slopes and boulders below snow-streaked mountains",
      "src": "media/valley/field.webp",
      "width": 1.25,
      "x": 0.5,
      "y": 0.5
    }
  ],
  "textureImage": "",
  "lead": 1.56,
  "track": 0.695,
  "offset": 0.334,
  "direction": "Left",
  "speed": 0.3,
  "seed": 593,
  "roughness": 0.83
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
function lettering(ctx,o){
 const family=o.font||'Inter Tight, sans-serif',face=o.captionFont||family
 function set(size,weight=500,font=family,spacing=-.018){
   ctx.font=weight+' '+max(size,.1)+'px '+font
   ctx.letterSpacing=(size*spacing)+'px'
 }
 function width(str,size,weight,font,spacing){
   set(size,weight,font,spacing)
   return ctx.measureText(String(str)).width
 }
 function txt(str,x,y,size,color,weight=500,align='center',limit=Infinity,font=family,spacing=-.018){
   if(!(size>0&&limit>0)||str==null)return
   const value=String(str)
   set(size,weight,font,spacing)
   if(limit<1e6){
     const n=ctx.measureText(value).width
     if(n>limit)set(size*limit/n,weight,font,spacing)
   }
   ctx.textAlign=align
   ctx.textBaseline='middle'
   ctx.fillStyle=color
   ctx.fillText(value,x,y+size*.012)
   ctx.letterSpacing='0px'
 }
 const cap=(str,x,y,size,color,align='center',limit=Infinity)=>txt(str,x,y,size,color,500,align,limit,face,.012)
 function rect(x,y,w,h,fill,r=0,stroke='',lw=1){
    if(!(w>0&&h>0))return
    ctx.beginPath()
    if(r>0)ctx.roundRect(x,y,w,h,min(r,w*.5,h*.5))
    else ctx.rect(x,y,w,h)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke&&lw>0){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
 }
 const ink=(color,lw=1,end='round')=>{
   if(color&&lw>0){ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap=end;ctx.lineJoin='round';ctx.stroke()}
 }
 const line=(x,y,X,Y,color,lw=1,end='round')=>{
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ink(color,lw,end)
 }
 const poly=(points,fill='',color='',lw=1,close=!!fill)=>{
   ctx.beginPath()
   for(const [x,y] of points)ctx.lineTo(x,y)
   if(close)ctx.closePath()
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(color)ink(color,lw)
 }
 const arc=(x,y,r,start,finish,color,lw=1,end='butt')=>{
   if(!(r>0&&abs(finish-start)>.00001))return
   ctx.beginPath();ctx.arc(x,y,r,start,finish,finish<start);ink(color,lw,end)
 }
 return {txt,cap,width,rect,line,poly,ink,arc}
}
function noise(seed){
  const samples=new Float32Array(65536),pick=random(seed)
  for(let i=0;i<samples.length;i++)samples[i]=pick()
  const at=(x,y)=>samples[((y&255)<<8)+(x&255)]
  return (x,y)=>{
    const i=floor(x),j=floor(y),u=x-i,v=y-j
    const a=u*u*(3-2*u),b=v*v*(3-2*v)
    return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b)
  }
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"track":[0.24,0.975,0.005],"lead":[0,3,0.01],"offset":[0,1,0.005],"roughness":[0,1,0.01]}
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
  const host=element('div',root,'view-paint-to-photo-conveyor')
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
    const c=colors(o,defaults),paper=o.paper
    const {txt,cap,width,rect,line,poly,ink,arc}=lettering(ctx,o)
    const num=(n,otherwise=0)=>Number.isFinite(Number(n))?Number(n):otherwise
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const format=(v,d=0)=>v.toLocaleString(o.locale||'en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
    const face=o.font,smallFace=o.captionFont||face
    for(const f of new Set([face,smallFace].filter(Boolean))){
      try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    }
    const imageCache=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(imageCache.has(src))return imageCache.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     imageCache.set(src,picture)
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
    const items=values('items',55).map(s=>({...s,art:load(s),a:clamp(num(s.width,1),.8,2.4)}))
    const paint=element('canvas'),p=paint.getContext('2d'),image=load(o.textureImage)
    paint.width=paint.naturalWidth=1400;paint.height=paint.naturalHeight=480
    const field=noise(o.seed),rng=random(o.seed)
    for(let j=0;j<2400;j++){
     const v=rng(),x=rng()*.29,y=23+v*434,r=rng()
     p.beginPath()
     const len=max(.56,1-o.roughness*pow(rng(),.69)*.337)
     const jx=field(8,v*32)*.17
     const a=o.roughness*(jx+rng()*.052)
     for(let i=0;i<=31;i++){
        const u=lerp(a,len,i/31)
        p.lineTo(u*1400,y+sin(u*5+v)*18*o.roughness+field(u*2,v*7)*23-10)
     }
     p.strokeStyle=rgba(r>.92?c(2):r>.45?c(0):c(1),rng()*.331)
     p.lineWidth=1+rng()*1.8;p.stroke()
    }
    const D=o.lead+items.reduce((a,t)=>a+t.a,0)
    let start=null,paused=false,travel=o.offset,shift=0,moved=false,rate=o.speed
    const pause=()=>{
     paused=!paused;o.speed=paused?0:rate;host.setAttribute('aria-pressed',String(paused));request()
    }
    host.tabIndex=0;host.style.touchAction='pan-y';host.style.cursor='grab'
    host.setAttribute('role','button');host.setAttribute('aria-label','Pause photo strip');host.setAttribute('aria-pressed','false')
    on(host,'pointerdown',e=>{start=[point(e)[0],shift];host.setPointerCapture(e.pointerId);moved=false})
    on(host,'pointermove',e=>{if(start){const dx=point(e)[0]-start[0];shift=start[1]+dx/max(1,h*o.track);if(abs(dx)>4)moved=true;request()}})
    on(host,'pointerup',()=>{if(start&&!moved)pause();start=null})
    on(host,'lostpointercapture',()=>start=null)
    on(host,'keydown',e=>{if(['Enter',' '].includes(e.key)){pause();e.preventDefault()}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){shift+=e.key==='ArrowLeft'?1:-1;request();e.preventDefault()}})
    return(w,h,t,dt)=>{
     rect(0,0,w,h,paper)
     const H=h*o.track,Y=.5*(h-H)
     if(!start)travel=mod(travel+dt*speed()*(o.direction==='Left'?1:-1),D)
     const offset=mod(travel-shift,D)*H
     for(let x=-offset;x<w;x+=D*H){
        let u=x
        if(o.lead>0){
          const W=o.lead*H
          ctx.drawImage(image?.naturalWidth?image:paint,u,Y,W,H)
          u+=W
        }
        for(const s of items){
          const W=H*s.a
          if(u+W>0&&u<w)crop(s.art,u,Y,W,H,min(W,H)*.5,'cover',clamp(num(s.x,.5)),clamp(num(s.y,.5)))
          u+=W
        }
     }
    }
  }
}
