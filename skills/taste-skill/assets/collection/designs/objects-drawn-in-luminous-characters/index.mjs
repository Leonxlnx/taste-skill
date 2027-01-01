// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"IBM Plex Mono\", monospace",
  "pointerX": 0.923,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "items": [
    {
      "name": "0°",
      "src": "media/turntable/camera-view-00.webp"
    },
    {
      "name": "10°",
      "src": "media/turntable/camera-view-01.webp"
    },
    {
      "name": "20°",
      "src": "media/turntable/camera-view-02.webp"
    },
    {
      "name": "30°",
      "src": "media/turntable/camera-view-03.webp"
    },
    {
      "name": "40°",
      "src": "media/turntable/camera-view-04.webp"
    },
    {
      "name": "50°",
      "src": "media/turntable/camera-view-05.webp"
    },
    {
      "name": "60°",
      "src": "media/turntable/camera-view-06.webp"
    },
    {
      "name": "70°",
      "src": "media/turntable/camera-view-07.webp"
    },
    {
      "name": "80°",
      "src": "media/turntable/camera-view-08.webp"
    },
    {
      "name": "90°",
      "src": "media/turntable/camera-view-09.webp"
    },
    {
      "name": "100°",
      "src": "media/turntable/camera-view-10.webp"
    },
    {
      "name": "110°",
      "src": "media/turntable/camera-view-11.webp"
    },
    {
      "name": "120°",
      "src": "media/turntable/camera-view-12.webp"
    },
    {
      "name": "130°",
      "src": "media/turntable/camera-view-13.webp"
    },
    {
      "name": "140°",
      "src": "media/turntable/camera-view-14.webp"
    },
    {
      "name": "150°",
      "src": "media/turntable/camera-view-15.webp"
    },
    {
      "name": "160°",
      "src": "media/turntable/camera-view-16.webp"
    },
    {
      "name": "170°",
      "src": "media/turntable/camera-view-17.webp"
    },
    {
      "name": "180°",
      "src": "media/turntable/camera-view-18.webp"
    },
    {
      "name": "190°",
      "src": "media/turntable/camera-view-19.webp"
    },
    {
      "name": "200°",
      "src": "media/turntable/camera-view-20.webp"
    },
    {
      "name": "210°",
      "src": "media/turntable/camera-view-21.webp"
    },
    {
      "name": "220°",
      "src": "media/turntable/camera-view-22.webp"
    },
    {
      "name": "230°",
      "src": "media/turntable/camera-view-23.webp"
    },
    {
      "name": "240°",
      "src": "media/turntable/camera-view-24.webp"
    },
    {
      "name": "250°",
      "src": "media/turntable/camera-view-25.webp"
    },
    {
      "name": "260°",
      "src": "media/turntable/camera-view-26.webp"
    },
    {
      "name": "270°",
      "src": "media/turntable/camera-view-27.webp"
    },
    {
      "name": "280°",
      "src": "media/turntable/camera-view-28.webp"
    },
    {
      "name": "290°",
      "src": "media/turntable/camera-view-29.webp"
    },
    {
      "name": "300°",
      "src": "media/turntable/camera-view-30.webp"
    },
    {
      "name": "310°",
      "src": "media/turntable/camera-view-31.webp"
    },
    {
      "name": "320°",
      "src": "media/turntable/camera-view-32.webp"
    },
    {
      "name": "330°",
      "src": "media/turntable/camera-view-33.webp"
    },
    {
      "name": "340°",
      "src": "media/turntable/camera-view-34.webp"
    },
    {
      "name": "350°",
      "src": "media/turntable/camera-view-35.webp"
    }
  ],
  "speed": 0.076,
  "columns": 162,
  "glyphs": "·:i+z7u0pkN@█",
  "gamma": 0.436,
  "threshold": 0.007,
  "glow": 0.304,
  "paper": "#060d0a",
  "colors": [
    "#176d4f",
    "#71f6af",
    "#faffeb"
  ],
  "scale": 1.114,
  "label": "Turn the character camera",
  "weight": 580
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"speed":[0,4,0.05],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"columns":[38,224,1],"gamma":[0.18,2.4,0.01],"threshold":[0,0.37,0.002],"glow":[0,1,0.005],"weight":[245,850,1]}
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
  const host=element('div',root,'view-objects-drawn-in-luminous-characters')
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
    const initial=[o.pointerX,o.pointerY],aim=initial.slice(),focus=aim.slice()
    const vertical=0===1
    let engaged=0,pressure=0
    function announce(){
     const index=Number(vertical)
     host.setAttribute('aria-valuenow',String(round(aim[index]*100)))
     host.setAttribute('aria-valuetext',round(aim[index]*100)+'%')
    }
    function follow(dt){
     const m=reduced||o.lag===0?1:1-exp(-max(.01,dt)/o.lag)
     focus[0]=lerp(focus[0],aim[0],m);focus[1]=lerp(focus[1],aim[1],m)
     pressure=lerp(pressure,Number(engaged),m)
     if(abs(engaged-pressure)+abs(focus[0]-aim[0])+abs(focus[1]-aim[1])>.00021)animate()
     return [focus[0],focus[1],pressure]
    }
    function destination(x,y,on){
     aim[0]=clamp(x);aim[1]=clamp(y)
     engaged=Number(on)
     announce();request()
    }
    if(o.follow){
     host.setAttribute('role','slider');host.tabIndex=0
     host.setAttribute('aria-label',o.label)
     host.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
     host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','100')
     host.style.touchAction=vertical?'pan-x pinch-zoom':'pan-y pinch-zoom'
     announce()
     const trace=e=>{const [x,y]=point(e);destination(x/w,y/h,true)}
     const leave=()=>{if(o.returnHome)destination(initial[0],initial[1],false);else destination(aim[0],aim[1],false)}
     on(host,'pointermove',trace)
     on(host,'pointerdown',trace)
     on(host,'pointerleave',leave)
     on(host,'pointercancel',leave)
     on(host,'blur',leave)
     on(host,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const gap=e.shiftKey?.14:.03
       if(e.key==='Home'||e.key==='End'){const k=Number(e.key==='End');destination(vertical?aim[0]:k,vertical?k:aim[1],true)}
       else if(e.key==='Escape')destination(initial[0],initial[1],false)
       else if(e.key==='ArrowRight')destination(aim[0]+gap,aim[1],true)
       else if(e.key==='ArrowLeft')destination(aim[0]-gap,aim[1],true)
       else if(e.key==='ArrowUp')destination(aim[0],aim[1]-gap,true)
       else if(e.key==='ArrowDown')destination(aim[0],aim[1]+gap,true)
       else return
       e.preventDefault()
     })
    }else description(o.label)
    const items=values('items',180).map(load),letters=Array.from(o.glyphs||defaults.glyphs)
    const lamp=element('canvas'),p=lamp.getContext('2d',{willReadFrequently:true})
    let lastImage=null,marker=''
    const tone=range(42,i=>i<18?mix(c(0),c(1),i/18):mix(c(1),c(2),(i-18)/23))
    let phase=0
    doc.fonts?.ready.then(()=>{marker='';request()})
    const frozen=element('canvas'),g=frozen.getContext('2d')
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt)
     phase+=dt*speed()*(1-a)
     phase+=((x-phase-o.pointerX+.5)-floor(x-phase-o.pointerX+.5)-.5)*a
     const idx=mod(round((phase+o.pointerX)*items.length),items.length)
     if(items[idx]?.naturalWidth)lastImage=items[idx]
     if(!lastImage)lastImage=items.find(a=>a?.naturalWidth)
     rect(0,0,w,h,paper);if(!lastImage)return
     const cols=min(o.columns,round(w/3.91)+12),D=w/cols,E=D*1.38,rows=ceil(h/E)
     const key=lastImage.src.slice(-36)+','+items.indexOf(lastImage)+','+w+'x'+h+'/'+ratio
     if(key!==marker){
       marker=key
       lamp.width=cols;lamp.height=rows
       p.scale(1/D,1/E)
       p.imageSmoothingQuality='high'
       show(lastImage,w*(1-o.scale)/2,h*(1-o.scale)/2,w*o.scale,h*o.scale,'contain',.5,.5,p)
       const buf=p.getImageData(0,0,cols,rows).data
       frozen.width=max(1,round(w*ratio));frozen.height=max(1,round(h*ratio))
       g.setTransform(ratio,0,0,ratio,0,0)
       g.font=o.weight+' '+(E*.958)+'px '+face;g.textAlign='center';g.textBaseline='middle'
       for(let i=0;i<cols*rows;i++){
         if(buf[i*4+3]<49)continue
         const value=(buf[i*4]*.222+buf[i*4+1]*.708+buf[i*4+2]*.07)/255
         const v=clamp((value-o.threshold)/(1-o.threshold))**o.gamma
         if(v<.047)continue
         g.fillStyle=tone[round(v*(tone.length-1))]
         g.fillText(letters[min(letters.length-1,floor(v*letters.length))],(i%cols+.5)*D,(floor(i/cols)+.5)*E)
       }
     }
     ctx.drawImage(frozen,0,0,w,h)
     if(o.glow){
        ctx.globalAlpha=o.glow;ctx.globalCompositeOperation='screen'
        ctx.imageSmoothingEnabled=true
        ctx.drawImage(lamp,0,0,w,h)
     }
    }
  }
}
