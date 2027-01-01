// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "label": "Camera rotation",
  "first": 34,
  "wrap": true,
  "swipe": 0.035,
  "duration": 0.96,
  "paper": "#181a1d",
  "ink": "#f1f0e9",
  "colors": [
    "#2c3036",
    "#b89964"
  ],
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
  "details": [
    {
      "name": "Viewfinder",
      "src": "media/turntable/camera-detail-00.webp",
      "frame": 1,
      "x": 0.762,
      "y": 0.309,
      "width": 0.297
    },
    {
      "name": "Lens",
      "src": "media/turntable/camera-detail-04.webp",
      "frame": 5,
      "x": 0.63,
      "y": 0.513,
      "width": 0.41
    },
    {
      "name": "Grip",
      "src": "media/turntable/camera-detail-09.webp",
      "frame": 10,
      "x": 0.492,
      "y": 0.433,
      "width": 0.243
    },
    {
      "name": "Film dial",
      "src": "media/turntable/camera-detail-18.webp",
      "frame": 19,
      "x": 0.498,
      "y": 0.612,
      "width": 0.319
    }
  ],
  "size": 0.572,
  "side": 0.193,
  "depth": 0.91,
  "auto": true,
  "speed": 0,
  "showLabels": true,
  "radius": 0.042,
  "controls": true,
  "solo": false,
  "cutout": false,
  "neighbors": 0,
  "fillStage": false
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
  const limits={"speed":[0,4,0.05],"first":[1,96,1],"swipe":[0.018,0.199,0.001],"duration":[0.2,1.8,0.01],"side":[0.121,0.25,0.001],"depth":[0.07,1.21,0.01],"size":[0.41,0.7,0.005],"radius":[0,0.26,0.01],"neighbors":[0,10,1]}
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
  const host=element('div',root,'view-turntable-with-fixed-macro-views')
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
     on(picture,'load',request);on(picture,'error',()=>{announce();request()})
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
    // The studio defaults still batch the small, draggable turntable. For a large
    // registered sequence keep a bounded range of images, including the target.
    const radius=Math.max(0,Math.min(10,Math.round(Number(o.neighbors)||0)))
    const frames=new Map(), ready=new WeakSet()
    let prepared=-1
    function discard(i){
     const img=frames.get(i)
     if(!img)return
     img.onload=img.onerror=null
     if(!img.complete)img.removeAttribute('src')
     frames.delete(i)
     items[i].art=null
    }
    function near(index){
     if(!radius||prepared===index)return
     prepared=index
     const wanted=new Set([index])
     if(!reduced){
      for(let distance=1;distance<=radius;distance++){
       for(const sign of [1,-1]){
        const i=index+distance*sign
        if(o.wrap)wanted.add(mod(i,N))
        else if(i>=0&&i<N)wanted.add(i)
       }
      }
     }
     for(const i of frames.keys())if(!wanted.has(i))discard(i)
     for(const i of wanted){
       const src=items[i]?.src
       if(frames.has(i)||!src)continue
       const art=element('img')
       art.decoding='auto'
       if(/^https?:\/\//i.test(src))art.crossOrigin='anonymous'
       if(i===index)art.fetchPriority='high'
       frames.set(i,art)
       items[i].art=art
       art.onload=art.onerror=async()=>{
         if(art.naturalWidth&&art.decode)try{await art.decode()}catch{}
         if(alive&&items[i].art===art){
           if(art.naturalWidth)ready.add(art)
           if(now===i)announce()
           if(prepared===i||!lastComplete)request()
         }
       }
       art.src=src
     }
    }
    dispose(()=>{for(const i of frames.keys())discard(i);lastComplete=null})
    on(query,'change',()=>{prepared=-1;request()})
    const items=values('items',96).map((s,i)=>({...s,art:radius?null:load(s),i}))
    const N=items.length
    let now=clamp(round(o.first)-1,0,N-1),target=now,position=now,previous=now,down=null,dragged=false,progress=1
    const within=(i,n=N)=>mod(i+n/2,n)-n/2
    const offset=(i,v=position)=>o.wrap?within(i-v):i-v
    let hitAreas=[]
    function hit(i,x,y,W,H,rotation=0){
      if(!(W>0&&H>0))return
      const ca=cos(rotation),sa=sin(rotation)
      hitAreas.push([i,(a,b)=>abs((a-x)*ca+(b-y)*sa)<=W*.5&&abs((b-y)*ca-(a-x)*sa)<=H*.5])
    }
    function under(x,y){
     for(let i=hitAreas.length-1;i>=0;i--)if(hitAreas[i][1](x,y))return hitAreas[i][0]
     return -1
    }
    const unavailable='Image unavailable'
    const missing=s=>!s.src||!s.art&&!radius||s.art?.complete&&!s.art.naturalWidth
    function announce(){
      if(!o.controls)return
      host.setAttribute('aria-valuenow',String(now+1))
      host.setAttribute('aria-valuetext',(now+1)+' / '+N+' · '+String(items[now].name||'')+(missing(items[now])?' · '+unavailable:''))
    }
    function seek(k,exact=false){
     const step=round(k)
     const old=now
     now=o.wrap?mod(step,N):clamp(step,0,N-1)
     if(now!==old){previous=old;progress=reduced?1:0;announce()}
     target=o.wrap?(exact?step:position+within(now-position)):now
     if(reduced)position=target
     request()
    }
    function move(delta){seek(round(target)+delta,true)}
    function advance(dt){
     const ease=reduced?1:1-exp(-8*dt/o.duration)
     if(!down||!dragged)position=lerp(position,target,ease)
     progress=reduced?1:clamp(progress+dt/o.duration)
     if((!down&&abs(position-target)>.00025)||progress<1)animate()
     else if(!down){position=now;target=now}
     hitAreas=[]
     return smooth(0,1,progress)
    }
    if(o.controls){
    host.tabIndex=0
    host.style.cursor='pointer'
    host.style.touchAction='pan-y'
    host.setAttribute('role','slider')
    host.setAttribute('aria-label',o.label||'Gallery')
    host.setAttribute('aria-valuemin','1');host.setAttribute('aria-valuemax',String(N))
    announce()
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     if(e.key==='End'||e.key==='Home')seek(e.key==='Home'?0:N-1)
     else if(e.key==='ArrowRight'||e.key==='ArrowUp'||e.key===' ')move(1)
     else if(e.key==='ArrowLeft'||e.key==='ArrowDown')move(-1)
     else return
     e.preventDefault()
    })
    on(host,'pointerdown',e=>{
     if(e.button!==0||down)return
     const [x,y]=point(e)
     down={p:e.pointerId,x,y,pos:position}
     dragged=false
     host.setPointerCapture(e.pointerId)
    })
    on(host,'pointermove',e=>{
     if(!down||down.p!==e.pointerId)return
     const [x,y]=point(e),dx=x-down.x
     if(!dragged&&abs(dx)<6)return
     dragged=true;host.style.cursor='grabbing'
     // Long, bounded shots should be traversable in a single drag, even on a phone.
     const stride=o.solo&&o.fillStage&&!o.wrap?max(3,w*o.swipe):max(54,w*o.swipe)
     const v=down.pos-dx/stride
     position=o.wrap?v:clamp(v,0,N-1)
     seek(round(position),true)
     if(!reduced)position=o.wrap?v:clamp(v,0,N-1)
     request()
    })
    on(host,'pointerup',e=>{
     if(!down||down.p!==e.pointerId)return
     const [x,y]=point(e)
     down=null;host.style.cursor='pointer'
     if(dragged)seek(round(position),true)
     else{
       const i=under(x,y)
       if(i>=0&&i!==now)seek(i)
       else if(!o.wrap&&now===N-1&&x>=w*.5)move(-1)
       else if(!o.wrap&&now===0&&x<w*.5)move(1)
       else move(x<w*.5?-1:1)
     }
    })
    on(host,'lostpointercapture',e=>{if(down&&down.p===e.pointerId){down=null;host.style.cursor='pointer';seek(round(position),true)}})

    }else description(o.label)
    const closeups=(o.solo?[]:values('details',4)).map(s=>({...s,art:load(s)}))
    let idle=o.auto,orbit=position,lastComplete=null
    if(o.controls){
    on(host,'pointerdown',()=>{idle=false;o.speed=0})
    on(host,'keydown',()=>{idle=false;o.speed=0});if(!idle)o.speed=0
    host.style.cursor='grab'
    }
    if(!idle)o.speed=0
    let via=null,rest=now
    on(root,'image:seek',event=>{
     if(event.target!==root)return
     const x=event.detail==null?null:typeof event.detail==='number'?event.detail:event.detail.x
     if(x===null){
           if(via===null)return
           via=null;orbit=position=target=now=rest;progress=1;announce()
         }
         else if(Number.isFinite(x)){
           if(via===null)rest=now
           via=clamp(x)*(N-1)
         }
     else return
     request()
    })
    return(w,h,t,dt)=>{
     advance(dt)
     if(via!==null){
       orbit=position=target=via;progress=1
       const ix=round(position)
       if(ix!==now){now=ix;announce()}
     }else if(idle&&speed()&&o.wrap){
        orbit=mod(orbit+N*speed()*.088*dt,N)
        target=position=orbit
        const ix=mod(round(position),N)
        if(ix!==now){now=ix;announce()}
     }
     const idx=o.wrap?mod(round(position),N):clamp(round(position),0,N-1)
     near(idx)
     const wide=w/h>1.253,S=min(w,h),X=w*.5,Y=o.solo?h*.5:wide?h*.48:h*.316
     const W=o.solo?min(w,h/.73)*o.size/.7:wide?min(w*o.size,h*1.1):min(h*.75,w*o.size*1.467),H=W*.72
     if(!o.cutout){
     rect(0,0,w,h,paper)
     const g=stops(ctx.createRadialGradient(X,Y,0,X,Y,S*.88),[mix(paper,c(0),.9),paper])
     rect(0,0,w,h,g)
     }
     const exact=o.solo&&o.fillStage
     if(!exact){
     ctx.save();ctx.translate(X,Y+H*.343);ctx.scale(1,.083)
     const R=W*.413
     circle(ctx,0,0,R,stops(ctx.createRadialGradient(0,0,0,0,0,R),[rgba('#000000',.68*o.depth),rgba('#000000',0)]));ctx.restore()
     }
     const current=items[idx]
     if(missing(current))cap(unavailable,X,Y,clamp(W*.047,11,18),o.ink,'center',W*.82)
     else{
       if(current.art?.naturalWidth&&(!radius||ready.has(current.art)))lastComplete=current.art
       if(!lastComplete)lastComplete=items.find(s=>s.art?.naturalWidth&&(!radius||ready.has(s.art)))?.art
       if(exact)show(lastComplete,0,0,w,h,'contain')
       else show(lastComplete,X-W*.5,Y-H*.5,W,H,'contain')
     }
     if(o.solo)return
     if(o.showLabels&&o.controls){
        const y=wide?h*.851:h*.562
        cap(current.name,X,y,clamp(w*.016,13,22),o.ink,'center',W*.63)
        const gap=clamp(w*.028,12,24)
        for(const dir of [-1,1]){
           let x=X+dir*gap*2.35
           poly([[x-dir*4,y-4],[x,y],[x-dir*4,y+4]],'',o.ink,1.22)
           hit(mod(idx+dir,N),x,y,37,42)
        }
     }
     const A=wide?w*o.side:w*.226,B=wide?min(A*.923,h*.365):min(h*.25,A*1.03)
     const F=clamp(w*.012,10,15)
     for(const [i,d] of closeups.entries()){
       const x=wide?(i<2?w*.038:w-A-w*.038):(w*.026+i*w*.241),
         y=wide?h*.5-(B+F*3.2)*.5+(i%2-.5)*(B+F*3.46):h*.681
       const frame=clamp(round(num(d.frame,1))-1,0,N-1),active=idx===frame
       ctx.save();rect(x,y,A,B,c(0),A*o.radius);ctx.clip()
       if(d.art?.naturalWidth){
         const u=clamp(num(d.x,.5)),v=clamp(num(d.y,.5)),size=clamp(num(d.width,.38),.079,1)
         const D=A/size,E=D*d.art.naturalHeight/d.art.naturalWidth
         ctx.drawImage(d.art,x+A*.5-u*D,y+B*.5-v*E,D,E)
       }
       ctx.restore()
       if(active)rect(x+1,y+1,A-2,B-2,'',A*o.radius,c(1),1.6)
       if(o.showLabels)txt(d.name,x,y+B+F*1.28,F,active?c(1):o.ink,510,'left',A*.942)
       hit(frame,x+A*.5,y+B*.5,A,B+F*2.67)
     }
    }
  }
}
