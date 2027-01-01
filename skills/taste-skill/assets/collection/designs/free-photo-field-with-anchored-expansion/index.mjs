// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "items": [
    {
      "name": "Departures",
      "src": "media/community/walk.webp",
      "x": 0.19,
      "y": 0.304,
      "width": 0.206,
      "aspect": 1.32
    },
    {
      "name": "Golden hour",
      "src": "media/community/fishing.webp",
      "x": 0.47,
      "y": 0.095,
      "width": 0.16,
      "aspect": 1.81
    },
    {
      "name": "Night watch",
      "src": "media/community/embers.webp",
      "x": 0.86,
      "y": 0.331,
      "width": 0.235,
      "aspect": 1.47
    },
    {
      "name": "Shallows",
      "src": "media/community/bank.webp",
      "x": 0.32,
      "y": 0.73,
      "width": 0.243,
      "aspect": 1.57
    },
    {
      "name": "Low light",
      "src": "media/community/sunset.webp",
      "x": 0.686,
      "y": 0.573,
      "width": 0.178,
      "aspect": 1.32
    },
    {
      "name": "River bend",
      "src": "media/community/canoe.webp",
      "x": 0.108,
      "y": 0.689,
      "width": 0.14,
      "aspect": 1.22
    },
    {
      "name": "On the road",
      "src": "media/community/neighbors.webp",
      "x": 0.83,
      "y": 0.906,
      "width": 0.181,
      "aspect": 1.82
    },
    {
      "name": "The nets",
      "src": "media/community/boat.webp",
      "x": 0.494,
      "y": 0.522,
      "width": 0.126,
      "aspect": 0.77
    },
    {
      "name": "Trail",
      "src": "media/community/climb.webp",
      "x": 0.085,
      "y": 0.129,
      "width": 0.118,
      "aspect": 1.5
    }
  ],
  "paper": "#f8f6f0",
  "ink": "#28261d",
  "colors": [
    "#b3392c"
  ],
  "duration": 0.595,
  "gap": 0.066,
  "fade": 0.78,
  "anchor": 0.81,
  "captions": true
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
  const limits={"duration":[0.15,1.42,0.005],"gap":[0.026,0.218,0.001],"fade":[0,1,0.005],"anchor":[0,1,0.005]}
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
  const host=element('div',root,'view-free-photo-field-with-anchored-expansion')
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
    const cards=values('items',55).map((s,i)=>{
     const btn=element('button',host)
     btn.type='button';btn.setAttribute('aria-label',s.name);btn.setAttribute('aria-expanded','false')
     on(btn,'click',()=>select(selected===i?-1:i))
     on(btn,'keydown',e=>{
       const n=e.key==='ArrowRight'||e.key==='ArrowUp'?1:e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:0
       if(!n)return
       const j=mod(i+n,cards.length)
       e.preventDefault();cards[j].btn.focus({preventScroll:true})
       if(selected>=0)select(j)
     })
     return {...s,art:load(s),btn,u:0,i}
    })
    let selected=-1
    function select(i){
     selected=i
     cards.forEach((s,j)=>{
       s.btn.tabIndex=i<0||i===j?0:-1
       s.btn.setAttribute('aria-expanded',String(j===i))
     })
     request()
    }
    on(host,'keydown',e=>{if(e.key==='Escape'){e.preventDefault();select(-1)}})
    on(canvas,'click',()=>select(-1))
    return (w,h,t,dt)=>{
     rect(0,0,w,h,paper)
     const f=clamp(w/74,11,18)
     function draw(s){
       const {i,art}=s
       const hi=selected===i
       s.u=reduced?Number(hi):clamp(s.u+(hi?1:-1)*dt/o.duration)
       if(s.u!==Number(hi))animate()
       const a=smooth(0,1,s.u),A=w*clamp(num(s.width,.1),.044,.98),B=min(h,A/clamp(num(s.aspect,1.46),.42,3.8))
       const g=w*o.gap,G=h*o.gap+f,ratio=art?.naturalWidth?art.naturalWidth/art.naturalHeight:A/B
       const x0=clamp(num(s.x,.5)*w,A*.5,w-A*.5),y0=clamp(num(s.y,.5)*h,B*.5,h-B*.5),W0=max(1,min(w-2*g,(h-2*G)*ratio)),H0=W0/ratio
       const X=clamp(lerp(w/2,x0,o.anchor),g+W0/2,w-g-W0/2),Y=clamp(lerp(h/2-f/2,y0,o.anchor),G+H0/2-f/2,h-G-H0/2-f/2)
       const W=lerp(A,W0,a),H=lerp(B,H0,a),x=lerp(x0,X,a)-W/2,y=lerp(y0,Y,a)-H/2
       ctx.globalAlpha=selected===-1?1:1-o.fade*clamp(cards[selected].u*(1-a))
       show(art,x,y,W,H);ctx.globalAlpha=1
       Object.assign(s.btn.style,{width:W+'px',height:H+'px',left:x+'px',top:y+'px',zIndex:hi?'2':'1'})
       if(a>.72&&o.captions){
         txt(s.name,x,y+H+f*1.04,f,rgba(o.ink,smooth(.72,1,a)),550,'left',W*.74)
         cap(String(i+1).padStart(2,'0'),x+W,y+H+f*1.04,f*.89,c(0),'right')
       }
     }
     for(const s of [...cards].sort((a,b)=>(a.i===selected)-(b.i===selected)||a.u-b.u))draw(s)
    }
  }
}
