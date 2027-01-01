// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#14191c",
  "ink": "#f7f5ee",
  "colors": [
    "#efb159",
    "#aec0c8"
  ],
  "stages": [
    {
      "name": "Sketch",
      "src": "media/devicon/figma.png"
    },
    {
      "name": "Assemble",
      "src": "media/devicon/astro.png"
    },
    {
      "name": "Test",
      "src": "media/devicon/nodejs.png"
    },
    {
      "name": "Ship",
      "src": "media/devicon/docker.png"
    }
  ],
  "input": {
    "name": "Version history",
    "src": "media/devicon/git.png"
  },
  "radius": 12,
  "stroke": 1.44,
  "arrowSize": 6.25,
  "reverse": false,
  "rounded": 11,
  "speed": 0.245,
  "layout": "Stages",
  "roles": "Name|Task|Date",
  "weight": 480,
  "progress": 1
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
  const limits={"speed":[0,4,0.05],"stroke":[0.7,3,0.1],"radius":[0,35,1],"arrowSize":[2,12,0.25],"rounded":[0,25,0.5],"weight":[100,900,1],"progress":[0,1,0.005]}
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
  const host=element('div',root,'view-process-with-shared-inputs')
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
    const sequence=values('stages',9).slice()
    if(o.reverse)sequence.reverse()
    // A document can supply measured ports in the coordinate system of its
    // own native text. The standalone rendering measures the same strings.
    let ports=null,amount=o.progress
    on(root,'flow:layout',event=>{
     if(event.target!==root)return
     const d=event.detail
     if(d===null){ports=null;amount=o.progress;request();return}
     if(!d)return
     const valid=a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite)
     if(Array.isArray(d.routes)&&d.routes.length&&d.routes.length<=18&&d.routes.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(valid))){
       ports=d.routes.map(pair=>pair.map(v=>v.map(t=>clamp(t))))
     }
     if(Number.isFinite(d.progress))amount=clamp(d.progress)
     request()
    })
    if(o.layout==='Fields'){
     const n=sequence.length
     const labels=String(o.roles).split('|').map(v=>v.trim())
     const line=String(o.input?.name||'')
     const roleWeight=clamp(o.weight,100,900)
     description(line+'. '+sequence.map((s,i)=>[labels[i],s.name].filter(Boolean).join(' ')).join('. '))
     function route(A,B,t,q){
       if(q<.001)return
       const D=B[1]-A[1]
       const mid=.5*(A[1]+B[1])
       const shape=[A,[A[0],mid],[B[0],mid],B]
       const bases=[A[0],A[1],B[0],B[1]]
       if(!bases.every(Number.isFinite))return
       const r=min(o.radius,abs(D)*.23,abs(A[0]-B[0])*.475)
       const d=abs(B[0]-A[0])+abs(D)+.001
       const len=d-(4-PI)*r
       ctx.globalAlpha=smooth(0,.17,q)
       trace(shape,o.stroke,rgba(c(0),.81),{elbow:r,arrow:q>.986?o.arrowSize:0,dash:q<.999?[len*q,len]:null})
       function here(t){
         if(!r)return elbowAt(shape,t)
         const first=abs(D)*.5-r,curve=PI*r*.5,hori=abs(B[0]-A[0])-2*r
         const sx=B[0]<A[0]?-1:1,sy=D<0?-1:1
         let s=t*len
         if(s<first)return [A[0],A[1]+sy*s]
         s-=first
         if(s<curve)return [A[0]+sx*r*(1-cos(s/r)),mid-sy*r*(1-sin(s/r))]
         s-=curve
         if(s<hori)return [A[0]+sx*(r+s),mid]
         s-=hori
         if(s<curve)return [B[0]-sx*r*(1-sin(s/r)),mid+sy*r*(1-cos(s/r))]
         return [B[0],B[1]-sy*(len-t*len)]
       }
       const at=q<1?q:fract(t)
       const weight=q<1?1:min(1,at*11,(1-at)*11)
       if(weight>.01){
         const [x,y]=here(at)
         const b=o.stroke*2.52
         ctx.shadowBlur=9*o.stroke;ctx.shadowColor=c(1)
         circle(ctx,x,y,b*weight,c(1))
         ctx.shadowBlur=0
       }
       ctx.globalAlpha=1
     }
     return (w,h,t)=>{
       if(ports){
         for(const [i,[a,b]] of ports.entries()){
           route([a[0]*w,a[1]*h],[b[0]*w,b[1]*h],t+.24*i,clamp(amount*1.14-.14*i/max(1,ports.length-1)))
         }
         return
       }
       rect(0,0,w,h,paper)
       const measured=max(1,width(line,100,roleWeight))
       const f=min(67,h*.154,w*89.5/measured)
       txt(line,w*.5,h*.215,f,o.ink,roleWeight,'center',w*.93)
       const offset=.5*(w-width(line,f,roleWeight))
       const step=w*.94/n
       let start=0
       for(let i=0;i<n;i++){
         const v=String(sequence[i].name),at=line.indexOf(v,start)
         const A=at<0?(i+.5)*w/n:offset+width(line.slice(0,at),f,roleWeight)+width(v,f,roleWeight)*.5
         if(at>=0)start=at+v.length
         const x=.03*w+(i+.5)*step
         const q=clamp(amount*1.14-.14*i/max(1,n-1))
         route([A,h*.215+f*.79],[x,h*.642],t+i*.24,q)
         const sz=clamp(min(step*.107,h*.059),11,29)
         ctx.globalAlpha=.25+.75*smooth(.73,1,q)
         txt(String(labels[i]||''),x,h*.722,clamp(sz*.72,10,19),c(0),roleWeight,'center',step*.86)
         txt(v,x,h*.813,sz,o.ink,roleWeight,'center',step*.9)
         ctx.globalAlpha=1
       }
     }
    }
    const stages=sequence.map(row=>({...row,image:load(row)})),anchor=load(o.input),n=stages.length
    description(o.input.name+' feeds '+sequence.map(t=>t.name).join(' → '))
    return (w,h,t)=>{
     const vertical=w<h*1.26,step=vertical?h*.802/n:w*.934/n
     const W=vertical?w*.622:step*.791,H=vertical?step*.659:min(h*.272,step*.428)
     const size=min(H*.433,W*.186),sz=clamp(size*.512,10,22),pen=o.stroke
     rect(0,0,w,h,paper)
     const plates=stages.map((s,i)=>{
       const x=vertical?w*.281:w*.5+(i+.5-n*.5)*step-W*.5,y=vertical?h*.16+step*(i+.5)-H*.5:h*.304-H*.5
       return {x,y,row:s}
     })
     const base=vertical?w*.143:h*.737,top=vertical?h*.078:w*.07
     const origin=vertical?[base,top+size*.6]:[w*.05,base]
     const draw=(pts,color,o1={})=>trace(pts,pen,color,{...o1})
     if(!vertical)line(w*.05,base,w*.05,base+h*.087,c(0),pen)
     for(let i=0;i<n;i++){
       const {x,y,row}=plates[i],centerY=y+H*.5,logo=x+W*.125+size*.5
       if(i){
          const prev=plates[i-1]
          const path=vertical?[[x+W*.5,prev.y+H+6],[x+W*.5,y-6]]:[[prev.x+W+6,centerY],[x-6,centerY]]
          draw(path,c(1),{arrow:o.arrowSize})
       }
       const x0=vertical?base:logo,y0=vertical?centerY:base,from=vertical?[base,origin[1]]:[origin[0],base]
       const dest=vertical?[x-7,centerY]:[logo,y+H+7]
       const points=[from,[x0,y0],dest]
       draw(points,rgba(c(0),.697),{elbow:o.radius,arrow:o.arrowSize})
       circle(ctx,...elbowAt(points,fract(t+i*.192)),pen*2.15,c(0))
       rect(x,y,W,H,mix(paper,o.ink,.021),o.rounded,rgba(o.ink,.381),pen*.76)
       show(row.image,logo-size*.5,centerY-size*.5,size,size,'contain')
       txt(row.name,logo+.833*size,centerY,sz,o.ink,490,'left',x+W-logo-size*1.388)
     }
     const X=vertical?base:w*.05,Y=vertical?top:base+h*.143
     const d=vertical?min(size,h*.073):min(size,w*.032,h*.099)
     show(anchor,X-d*.5,Y-d*.5,d,d,'contain')
     const end=X+d*.831
     txt(o.input.name,end,Y,min(sz,vertical?w*.046:h*.057),o.ink,510,'left',vertical?w*.763:max(w*.15,w*.45-end))
    }
  }
}
