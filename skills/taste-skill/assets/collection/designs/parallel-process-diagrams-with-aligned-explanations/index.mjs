// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#faf9f4",
  "ink": "#182d34",
  "colors": [
    "#ffd590",
    "#d0e7eb",
    "#e9e9df",
    "#197c87"
  ],
  "stroke": 1.55,
  "roundness": 0.17,
  "gap": 0.33,
  "entryTint": true,
  "speed": 0.24,
  "flows": [
    {
      "name": "Pin a site",
      "from": 0,
      "backTo": 0,
      "steps": [
        {
          "note": "Location",
          "items": [
            {
              "src": "media/pixelart/gps.png"
            }
          ]
        },
        {
          "note": "Street map",
          "items": [
            {
              "src": "media/pixelart/map.png"
            }
          ]
        },
        {
          "note": "Set a pin",
          "items": [
            {
              "src": "media/pixelart/gps.png"
            }
          ]
        },
        {
          "note": "Sync",
          "items": [
            {
              "src": "media/pixelart/cloud.png"
            }
          ]
        }
      ]
    },
    {
      "name": "Save a view",
      "from": 0,
      "backTo": 0,
      "steps": [
        {
          "note": "Camera",
          "items": [
            {
              "src": "media/pixelart/camera.png"
            }
          ]
        },
        {
          "note": "Exposure",
          "items": [
            {
              "src": "media/pixelart/moon.png"
            },
            {
              "src": "media/pixelart/sun.png"
            }
          ]
        },
        {
          "note": "Keep a frame",
          "items": [
            {
              "src": "media/pixelart/image.png"
            }
          ]
        },
        {
          "note": "Sync",
          "items": [
            {
              "src": "media/pixelart/cloud.png"
            }
          ]
        }
      ]
    },
    {
      "name": "Check a trail",
      "from": 3,
      "backTo": 2,
      "steps": [
        {
          "note": "Search",
          "items": [
            {
              "src": "media/pixelart/search.png"
            }
          ]
        },
        {
          "note": "Pick a site",
          "items": [
            {
              "src": "media/pixelart/map.png"
            }
          ]
        },
        {
          "note": "Field notes",
          "items": [
            {
              "src": "media/pixelart/terminal.png"
            }
          ]
        },
        {
          "note": "Check in",
          "items": [
            {
              "src": "media/pixelart/shield.png"
            }
          ]
        }
      ]
    }
  ]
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
function wiring(ctx){
 const tip=(x,y,a,lw,len,tone,closed=false)=>{
   const p=[[x+cos(a+2.56)*len,y+sin(a+2.56)*len],[x,y],[x+cos(a-2.56)*len,y+sin(a-2.56)*len]]
   ctx.beginPath();for(const q of p)ctx.lineTo(...q)
   ctx.lineWidth=lw;ctx.lineJoin='round';ctx.lineCap='round'
   if(closed){ctx.fillStyle=tone;ctx.fill()}else{ctx.strokeStyle=tone;ctx.stroke()}
 }
 const trace=(pts,width,color,{elbow=0,arrow=0,dash=null,phase=0,closed=false}={})=>{
   const p=pts.filter((xy,k)=>!k||hypot(xy[0]-pts[k-1][0],xy[1]-pts[k-1][1])>.001)
   if(p.length<2)return
   ctx.save();ctx.beginPath()
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round'
   ctx.moveTo(...p[0])
   const last=p.at(-1),v=p.at(-2)
   for(let j=1;j<p.length-1;j++){
      const [x,y]=p[j],a=p[j-1],b=p[j+1]
      if(elbow>0)ctx.arcTo(x,y,b[0],b[1],min(elbow,hypot(a[0]-x,a[1]-y)/2,hypot(b[0]-x,b[1]-y)/2))
      else ctx.lineTo(x,y)
   }
   ctx.lineTo(...last)
   if(dash){ctx.setLineDash(dash);ctx.lineDashOffset=-phase}
   ctx.stroke();ctx.restore()
   if(arrow>0)tip(...last,atan2(last[1]-v[1],last[0]-v[0]),width,arrow,color,closed)
 }
 const elbowAt=(p,u)=>{
   const lens=p.slice(1).map(([x,y],i)=>hypot(x-p[i][0],y-p[i][1]))
   const d=lens.reduce((s,x)=>s+x,0)
   let r=d*u
   for(let i=0;i<lens.length;i++){
     if(lens[i]>.001&&r<=lens[i])return p[i].map((x,j)=>lerp(x,p[i+1][j],r/lens[i]))
     r-=lens[i]
   }
   return p.at(-1)
 }
 const cubic=(a,b,c,d,k)=>a.map((v,i)=>v*(1-k)**3+3*b[i]*(1-k)**2*k+3*c[i]*k*k*(1-k)+d[i]*k**3)
 const wire=(p,width,color,arrow=0,dash=null,phase=0)=>{
    ctx.beginPath();ctx.moveTo(...p[0]);ctx.bezierCurveTo(...p[1],...p[2],...p[3])
    ctx.lineWidth=width;ctx.strokeStyle=color
    if(dash){ctx.setLineDash(dash);ctx.lineDashOffset=-phase}
    ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0
    if(arrow)tip(...p[3],atan2(p[3][1]-p[2][1],p[3][0]-p[2][0]),width,arrow,color)
 }
 const weave=(a,b,bend=.53,vertical=false)=>{
    if(vertical)return [a,[a[0],lerp(a[1],b[1],bend)],[b[0],lerp(b[1],a[1],bend)],b]
    return [a,[lerp(a[0],b[0],bend),a[1]],[lerp(b[0],a[0],bend),b[1]],b]
 }
 return {trace,tip,wire,cubic,weave,elbowAt}
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"stroke":[0.6,3,0.1],"roundness":[0,0.5,0.01],"gap":[0.25,0.78,0.01]}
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
  const host=element('div',root,'view-parallel-process-diagrams-with-aligned-explanations')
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
    const {trace,tip,wire,cubic,weave,elbowAt}=wiring(ctx)
    const flows=values('flows',3).map(f=>({...f,steps:(f.steps?.length?f.steps:defaults.flows[0].steps).slice(0,6).map(s=>({note:s.note,icons:(s.items?.length?s.items:defaults.flows[0].steps[0].items).slice(0,3).map(load)}))}))
    const count=max(...flows.map(f=>f.steps.length))
    description(flows.map(f=>f.name+'. '+f.steps.map(s=>s.note).join(', ')+'.').join(' '))
    return (w,h,t)=>{
     function linesFor(name,fs,weight,room){
     if(w>=360||width(name,fs,weight)<=room)return [name]
     const words=String(name).trim().split(/\s+/)
     let rows=[name],cost=Infinity
     for(let split=1;split<words.length;split++){
       const pair=[words.slice(0,split).join(' '),words.slice(split).join(' ')]
       const used=max(...pair.map(s=>width(s,fs,weight)))
       if(used<cost){rows=pair;cost=used}
     }
     return rows
    }
     const pitch=min(w*.944/flows.length,h*.973),slim=pitch<256
     const x0=w/2-pitch*flows.length/2,top=h*.167,step=(h*.8-top*.119)/count
     const fore=o.ink,weight=o.stroke
     rect(0,0,w,h,paper)
     flows.forEach((f,col)=>{
       const left=x0+pitch*col,axis=left+pitch*(slim?.463:.298),note=left+pitch*.557
       const many=max(...f.steps.map(s=>s.icons.length))
       const size=min((slim?.698:.494)*pitch/(many+(many-1)*o.gap),step*(slim?.432:.538))
       const start=top+step*(slim?.335:.436),yAnchor=n=>start+step*n
       const key=min(h*.043,pitch*.092)
       if(col>0)line(left,h*.062,left,h*.938,rgba(o.ink,.163),1)
       const head=left+pitch*.074
       cap(String(col+1).padStart(2,'0'),head,h*.094,max(9,key*.708),c(3),'left',pitch*.147)
       const titleSize=w<360?max(10.2,key):key
       const words=linesFor(f.name,titleSize,565,pitch*.706)
       words.forEach((s,j)=>txt(s,head+pitch*.167,h*.094+(j-(words.length-1)*.5)*titleSize*1.135,titleSize,fore,565,'left',pitch*.706))
       const ranks=f.steps.map((s,i)=>s.icons.map((icon,j)=>[axis+(j-(s.icons.length-1)/2)*size*(1+o.gap),yAnchor(i)]))
       const pathColor=mix(paper,fore,.584)
       for(let i=1;i<ranks.length;i++){
         const a=ranks[i-1],b=ranks[i]
         for(let q=0;q<max(a.length,b.length);q++){
           const [x,y]=a[min(q,a.length-1)],[X,Y]=b[min(q,b.length-1)]
           const p=weave([x,y+size*.5],[X,Y-size*.585],.56,true)
           wire(p,weight,pathColor,min(7,size*.123))
           if(o.speed>0)circle(ctx,...cubic(...p,fract(t*2.7+.17*col-i*.22)),min(4.5,max(1.7,size*.041)),c(3))
         }
       }
       if(f.from>f.backTo&&f.backTo>0&&ranks[round(f.from)-1]){
         const [a,b]=ranks[round(f.from)-1][0],[d,e]=ranks[round(f.backTo)-1][0],bend=left+.032*pitch
         trace([[a-size*.51,b],[bend,b],[bend,e],[d-size*.583,e]],weight,c(3),{arrow:min(7,size*.114),elbow:size*.331,dash:[4,4],phase:t*25})
       }
       f.steps.forEach((s,i)=>{
         ranks[i].forEach(([x,y],j)=>{
           const item=s.icons[j]
           rect(x-size*.5,y-size*.5,size,size,(!i&&o.entryTint)?c(0):s.icons.length>1?c(1):c(2),size*o.roundness)
           ctx.imageSmoothingEnabled=false
           show(item,x-size*.253,y-size*.253,size*.506,size*.506,'contain')
         })
         const cy=yAnchor(i)
         const fs=min(pitch*.104,step*.193,max(9.8,w*.0223))
         if(slim){
            const bw=min(pitch*.913,width(s.note,fs)+fs*.539)
            rect(axis-bw*.5,cy+size*.5+step*.048,bw,fs*1.35,paper)
            txt(s.note,axis,cy+size*.5+step*.048+fs*.69,fs,fore,495,'center',bw-fs*.389)
         }else txt(s.note,note,cy,fs,fore,489,'left',pitch*.401)
       })
     })
    }
  }
}
