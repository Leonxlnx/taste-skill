// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "paper": "#fff8eb",
  "colors": [
    "#226343",
    "#ff5123"
  ],
  "track": "#efe2c5",
  "ink": "#282817",
  "cohortA": "Picked green",
  "cohortB": "Tree-ripened",
  "series": [
    {
      "name": "Navel",
      "src": "media/cuts/half.webp",
      "a": 27,
      "b": 56
    },
    {
      "name": "Moro",
      "src": "media/cuts/blood.webp",
      "a": 52,
      "b": 27
    },
    {
      "name": "Valencia",
      "src": "media/cuts/orange.webp",
      "a": 16,
      "b": 73
    },
    {
      "name": "Meyer",
      "src": "media/cuts/lemons.webp",
      "a": 46,
      "b": 25
    }
  ],
  "columns": 4,
  "thickness": 0.23,
  "pitch": 0.062,
  "photoSize": 0.52,
  "pattern": "Dots",
  "showCaptions": true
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
  const limits={"columns":[1,6,1],"thickness":[0.12,0.35,0.01],"pitch":[0.025,0.16,0.001],"photoSize":[0.14,0.91,0.01]}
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
  const host=element('div',root,'view-two-ended-comparison-gauges')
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
    const readingFormat=new Intl.NumberFormat(o.locale||'en-US',{maximumFractionDigits:4})
    const data=values("series",12),pics=data.map(load)
    description(data.map(row=>row.name+' – '+o.cohortA+' '+row.a+'%, '+o.cohortB+' '+row.b+'%').join('. '))
    return (w,h)=>{
     rect(0,0,w,h,paper)
     const n=data.length,cols=min(o.columns,n,max(1,floor(w/150))),rows=ceil(n/cols)
     const bw=w*.958/cols,ideal=min(bw*.409,h*.92/rows*.414)
     const shared=o.showCaptions&&(ideal*.127<9||max(width(o.cohortA,9,490),width(o.cohortB,9,490))>ideal*.803)
     const bar=shared?min(h*.111,48):0,bh=(h-bar)*.92/rows,R=min(bw*.409,bh*(o.showCaptions?.414:.49))
     if(shared){
       const fs=clamp(bar*.29,10,15)
       for(let j=0;j<2;j++){
         const x=w*(.25+j*.5),label=j?o.cohortB:o.cohortA,span=min(w*.378,width(label,fs,530))
         circle(ctx,x-span*.5-fs*.78,bar*.64,fs*.315,c(j))
         txt(label,x,bar*.64,fs,o.ink,530,'center',span)
       }
     }
     const pair=data.some(row=>num(row.a)+num(row.b)>100),th=R*o.thickness
     const draw= (cx,cy,r,f,sign,k,sw)=>{
       const a=sign===1?-PI:0,b=a+sign*clamp(num(f)/100)*PI
       if(b===a)return
       arc(cx,cy,r,a,b,c(k),sw)
       if(k||o.pattern==='Solid')return
       ctx.save()
       ctx.beginPath()
       ctx.arc(cx,cy,r+sw/2,a,b,false);ctx.arc(cx,cy,r-sw/2,b,a,true);ctx.closePath();ctx.clip()
       const pitch=max(2,R*o.pitch)
       if(o.pattern==='Dots'){
         for(let j=0;j*pitch<R*1.1;j++){
           const z=cy-j*pitch
           for(let i=0;i*pitch<R*2.15;i++)circle(ctx,cx-R*1.06+(i+j%2*.5)*pitch,z,pitch*.224,paper)
         }
       }else for(let i=-R*2.2;i<R*1.15;i+=pitch)line(cx+i,cy,cx+i+R*1.1,cy-R*1.1,paper,pitch*.25)
       ctx.restore()
     }
     for(let i=0;i<data.length;i++){
       const j=floor(i/cols),numRow=min(cols,n-j*cols)
       const cx=w*.5+(i%cols+.5-numRow/2)*bw
       const cy=(h+bar)*.5+(j+.5-rows*.5)*bh+R*(o.showCaptions?.293:.35)
       const row=data[i],M=R-th*.5
       arc(cx,cy,M,-PI,0,o.track,th)
       const sw=pair?th*.45:th
       draw(cx,cy,M+(pair?.275*th:0),row.a,1,0,sw)
       draw(cx,cy,M-(pair?.275*th:0),row.b,-1,1,sw)
       const side=R*o.photoSize
       crop(pics[i],cx-side/2,cy-side*.785,side,side,side*.5)
       for(let q=0;q<2;q++){
         const x=cx+R*.705*(q*2-1),value=clamp(num(q?row.b:row.a),0,100)
         const y=cy-R*(o.showCaptions?1.174:.998)
         txt(readingFormat.format(value)+'%',x,y,max(11,.247*R),c(q),610,'center',min(bw*.437,R*1.04),face,-.048)
         if(o.showCaptions&&!shared)txt(q?o.cohortB:o.cohortA,x,y+R*.194,R*.127,o.ink,490,'center',R*.803)
       }
       txt(row.name,cx,cy+side*.215+R*.16,max(10,R*.204),o.ink,550,'center',max(1.72*R,bw*.834))
     }
    }
  }
}
