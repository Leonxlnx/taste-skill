// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#151516",
  "ink": "#1a1718",
  "colors": [
    "#ffd044",
    "#ff7052",
    "#c5b6fb",
    "#81dfc7",
    "#e8f4e3",
    "#e5a165"
  ],
  "upper": [
    {
      "src": "media/scroll/craft.webp",
      "label": "",
      "value": "",
      "color": 0,
      "ratio": 1.418
    },
    {
      "src": "",
      "label": "Glass pieces",
      "value": "4,320",
      "color": 0,
      "ratio": 1.428
    },
    {
      "src": "media/scroll/team.webp",
      "label": "",
      "value": "",
      "color": 0,
      "ratio": 1.168
    },
    {
      "src": "",
      "label": "Artists",
      "value": "82",
      "color": 2,
      "ratio": 1.428
    },
    {
      "src": "media/scroll/stem.webp",
      "label": "",
      "value": "",
      "color": 0,
      "ratio": 1.168
    },
    {
      "src": "",
      "label": "Locations",
      "value": "36",
      "color": 3,
      "ratio": 1.428
    },
    {
      "src": "media/scroll/crowd.webp",
      "label": "",
      "value": "",
      "color": 0,
      "ratio": 1.418
    },
    {
      "src": "",
      "label": "Exhibits",
      "value": "103",
      "color": 1,
      "ratio": 1.428
    }
  ],
  "lower": [
    {
      "src": "",
      "label": "New works",
      "value": "127",
      "color": 1,
      "ratio": 1.428
    },
    {
      "src": "media/scroll/hot.webp",
      "label": "",
      "value": "",
      "color": 0,
      "ratio": 1.168
    },
    {
      "src": "",
      "label": "Open days",
      "value": "240",
      "color": 4,
      "ratio": 1.428
    },
    {
      "src": "media/scroll/blob.webp",
      "label": "",
      "value": "",
      "color": 0,
      "ratio": 1.418
    },
    {
      "src": "",
      "label": "Kilns",
      "value": "18",
      "color": 0,
      "ratio": 1.428
    },
    {
      "src": "media/scroll/bottles.webp",
      "label": "",
      "value": "",
      "color": 0,
      "ratio": 1.168
    },
    {
      "src": "",
      "label": "Visitors",
      "value": "28k",
      "color": 2,
      "ratio": 1.428
    }
  ],
  "speed": 0.456,
  "phase": 0.107,
  "gutter": 0.022,
  "weight": 570,
  "radius": 0.018,
  "reverse": false,
  "playing": true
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
  const limits={"speed":[0,4,0.05],"phase":[0,1,0.001],"gutter":[0,0.136,0.001],"weight":[350,850,5],"radius":[0,0.32,0.001]}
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
  const host=element('div',root,'view-countermoving-rows-of-photos-and-figures')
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
    const lists=['upper','lower'].map(key=>values(key,30).map(r=>({...r,photo:load(r.src),width:clamp(num(r.ratio,1),.549,3.8)})))
    let paused=!o.playing,distance=0
    host.setAttribute('role','button');host.tabIndex=0
    host.setAttribute('aria-description',lists.flat().map(d=>d.value?d.label+': '+d.value:'').filter(Boolean).join('. '))
    const ui=()=>host.setAttribute('aria-label',paused?'Resume moving figures':'Pause moving figures')
    const toggle=()=>{paused=!paused;ui();request()}
    ui();host.style.cursor='pointer'
    on(host,'click',toggle)
    on(host,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle()}})
    return (w,h,t,dt)=>{
     const gap=o.gutter*h*.5,H=(h-gap)*.5
     if(!paused)distance+=dt*speed()*(o.reverse?-1:1)
     rect(0,0,w,h,paper)
     for(let row=0;row<2;row++){
       const items=lists[row],size=items.reduce((s,d)=>s+H*d.width+gap,0)
       let start=-mod(H*distance*(row?-1:1)+size*o.phase*(row?2.393:.284),size)
       if(reduced&&w<H*3.1){
         const framed=items.findIndex((v,i)=>!v.photo&&items[mod(i-1,items.length)].photo&&items[(i+1)%items.length].photo)
         const key=framed>=0?framed:items.findIndex(v=>!v.photo)
         if(key>=0){
           const before=items.slice(0,key).reduce((s,v)=>s+H*v.width+gap,0)
           const anchor=clamp((w-H*items[key].width)*(row?.31:.69),0,w)
           start=-mod(before-anchor,size)
         }
       }
       let x=start,y=row*(H+gap)
       for(let cycle=0;x<w&&cycle<3000;cycle++){
         const v=items[cycle%items.length],W=v.width*H
         if(x+W>0){
            if(v.photo)crop(v.photo,x,y,W,H,o.radius*H)
            else{
              const fill=c(round(num(v.color))),rgb0=rgb(fill),tone=rgb0[0]*.299+rgb0[1]*.587+rgb0[2]*.114>117?o.ink:'#ffffff'
              rect(x,y,W,H,fill,o.radius*H)
              cap(v.label.toUpperCase(),x+H*.106,y+H*.172,H*.083,tone,'left',W-H*.198)
              txt(v.value,x+H*.078,y+H*.714,H*.531,tone,o.weight,'left',W-H*.162,face,-.053)
            }
         }
         x+=W+gap
       }
     }
    }
  }
}
