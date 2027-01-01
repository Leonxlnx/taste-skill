// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "label": "Training sessions",
  "first": 5,
  "wrap": true,
  "swipe": 0.19,
  "duration": 0.85,
  "paper": "#f7f6f1",
  "ink": "#f3f4ea",
  "colors": [
    "#596441"
  ],
  "items": [
    {
      "name": "Track",
      "src": "media/cuts/lane.webp",
      "focusX": 0.55,
      "focusY": 0.5,
      "portrait": ""
    },
    {
      "name": "Court",
      "src": "media/cuts/city.webp",
      "focusX": 0.5,
      "focusY": 0.5,
      "portrait": ""
    },
    {
      "name": "Basketball",
      "src": "media/cuts/bench.webp",
      "focusX": 0.68,
      "focusY": 0.5,
      "portrait": ""
    },
    {
      "name": "Skate",
      "src": "media/cuts/sunset.webp",
      "focusX": 0.67,
      "focusY": 0.5,
      "portrait": ""
    },
    {
      "name": "Climbing",
      "src": "media/cuts/face.webp",
      "focusX": 0.614,
      "focusY": 0.5,
      "portrait": ""
    },
    {
      "name": "Training",
      "src": "media/cuts/hand.webp",
      "focusX": 0.5,
      "focusY": 0.5,
      "portrait": ""
    },
    {
      "name": "Tennis",
      "src": "media/cuts/track.webp",
      "focusX": 0.5,
      "focusY": 0.5,
      "portrait": ""
    },
    {
      "name": "Street",
      "src": "media/cuts/shadows.webp",
      "focusX": 0.5,
      "focusY": 0.5,
      "portrait": ""
    },
    {
      "name": "Air",
      "src": "media/cuts/jump.webp",
      "focusX": 0.4,
      "focusY": 0.5,
      "portrait": ""
    },
    {
      "name": "Wall",
      "src": "media/cuts/rope.webp",
      "focusX": 0.5,
      "focusY": 0.5,
      "portrait": ""
    }
  ],
  "frame": {
    "src": "media/frames/iphone-15-pro.webp",
    "aspect": 0.48824,
    "x": 0.05422,
    "y": 0.02353,
    "width": 0.88855,
    "height": 0.94265,
    "radius": 0.05
  },
  "height": 0.794,
  "aperture": 0.48,
  "gutter": 0.069,
  "radius": 0.095,
  "title": true,
  "glare": 0.061,
  "shade": 0.52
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
  const limits={"first":[1,34,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"height":[0.36,0.98,0.002],"aperture":[0.237,0.81,0.005],"gutter":[0.016,0.26,0.004],"radius":[0.009,0.24,0.001],"glare":[0,0.51,0.01],"shade":[0,0.8,0.01]}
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
  const host=element('div',root,'view-a-selected-thumbnail-extending-into-a-device')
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
    const items=values('items',34).map((s,i)=>({...s,art:load(s),i}))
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
    function announce(){
      host.setAttribute('aria-valuenow',String(now+1))
      host.setAttribute('aria-valuetext',(now+1)+' / '+N+' · '+String(items[now].name||''))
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
     const v=down.pos-dx/max(54,w*o.swipe)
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
    // The glass is a second image. Its mask is expressed in frame coordinates.
    function handset(frame){
     const caseArt=load(frame.src)
     const aspect=clamp(num(frame.aspect,.51),.21,3.8)
     return {aspect,paint(art,X,Y,A,B,settings={}){
       const {focusX=.5,focusY=.5,shade=.25,glare=.119,spin=0}=settings
       if(!A||!B)return
       const x=-A*.5,y=-B*.5
       const sw=A*clamp(num(frame.width,.936)),sh=B*clamp(num(frame.height,.964))
       const sx=x+A*clamp(num(frame.x,.032)),sy=y+B*clamp(num(frame.y,.018))
       const r=B*clamp(num(frame.radius,.065),0,.41)
       ctx.save();ctx.translate(X,Y);ctx.rotate(spin)
       ctx.shadowBlur=min(68,ratio*min(A,B)*.079);ctx.shadowOffsetY=min(82,ratio*B*.026);ctx.shadowColor=rgba('#040414',shade)
       rect(sx,sy,sw,sh,'#141516',r)
       ctx.shadowColor='transparent'
       ctx.save();corner(sx,sy,sw,sh,r);ctx.clip()
       show(art,sx,sy,sw,sh,'cover',focusX,focusY)
       if(glare>0){
         const glow=stops(ctx.createLinearGradient(x,y,-x,-y),[[0,rgba('#ffffff',glare)],[.387,rgba('#ffffff',glare*.457)],[.399,rgba('#ffffff',0)],[1,rgba('#101020',glare*.43)]])
         rect(sx,sy,sw,sh,glow)
       }
       ctx.restore()
       show(caseArt,x,y,A,B,'contain')
       ctx.restore()
     }}
    }

    const device=handset(o.frame),tall=items.map(s=>load(s.portrait))
    return(w,h,t,dt)=>{
     advance(dt)
     const B=min(h*o.height,w*.53/device.aspect),A=B*device.aspect,X=w*.5,Y=h*.5
     rect(0,0,w,h,paper)
     const group=items.map(s=>({...s,k:offset(s.i)})).sort((a,b)=>abs(b.k)-abs(a.k))
     for(const s of group){
        const x=X+s.k*A*(1+o.gutter),v=1-smooth(.015,.894,abs(s.k)),H=B*lerp(o.aperture,.923,v)
        if(x<-A||x>w+A)continue
        const f=clamp(num(s.focusX,.5)),u=clamp(num(s.focusY,.5)),pic=tall[s.i]
        const R=A*o.radius
        ctx.save();corner(x-A*(.5-.054*v),Y-H*.5,A*(1-.108*v),H,lerp(R,B*.081,v));ctx.clip()
        show(s.art,x-A*.5,Y-B*.5,A,B,'cover',f,u)
        if(v>.01){
           ctx.save();ctx.globalAlpha=v;device.paint(pic?.naturalWidth?pic:s.art,x,Y,A,B,{focusX:f,focusY:u,shade:0,glare:o.glare});ctx.restore()
           if(o.title){
             const lower=Y+B*.409
             ctx.globalAlpha=v
             const dark=stops(ctx.createLinearGradient(0,Y+B*.211,0,Y+B*.464),[rgba(c(0),0),rgba('#000000',o.shade)])
             rect(x-A*.5,Y+B*.211,A,B*.276,dark)
             txt(s.name,x,lower,min(A*.118,24),o.ink,630,'center',A*.733)
           }
        }
        ctx.restore()
        if(v>.012){
           ctx.save();ctx.globalAlpha=v
           const body=load(o.frame.src);show(body,x-A*.5,Y-B*.5,A,B,'contain')
           ctx.restore()
        }
        hit(s.i,x,Y,A,H)
     }
    }
  }
}
