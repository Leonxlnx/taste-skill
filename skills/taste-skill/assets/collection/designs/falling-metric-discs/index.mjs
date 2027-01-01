// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Space Grotesk\",sans-serif",
  "paper": "#151c19",
  "colors": [
    "#eff1d2",
    "#81b69b",
    "#d37b48",
    "#414943"
  ],
  "ink": "#18241f",
  "lightInk": "#fffbea",
  "metrics": [
    {
      "amount": "39",
      "note": "gardens",
      "size": 1.04
    },
    {
      "amount": "12k",
      "note": "seedlings",
      "size": 1.54
    },
    {
      "amount": "425",
      "note": "plots",
      "size": 1.14
    },
    {
      "amount": "18",
      "note": "farms",
      "size": 0.944
    },
    {
      "amount": "87",
      "note": "volunteers",
      "size": 1
    },
    {
      "amount": "9",
      "note": "towns",
      "size": 0.755
    },
    {
      "amount": "110",
      "note": "crops",
      "size": 0.917
    }
  ],
  "gravity": 3.72,
  "depth": 0.19,
  "bounce": 0.27,
  "tilt": 9,
  "scale": 1,
  "seed": 81,
  "settleOnLoad": false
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
  const limits={"scale":[0.58,1.26,0.01],"seed":[0,4294967295,1],"gravity":[1,9,0.01],"depth":[0.015,0.4,0.005],"bounce":[0,0.67,0.01],"tilt":[0,28,0.25]}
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
  const host=element('div',root,'view-falling-metric-discs')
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
    const list=values('metrics',20),N=list.length,weights=list.map(s=>clamp(num(s.size),.3,2))
    let balls=[],W,H,bowl,center,grab=null,age=0,run=0
    host.tabIndex=0;host.setAttribute('role','button');host.style.cursor='pointer'
    host.setAttribute('aria-label','Drop counters again. '+list.map(v=>v.amount+' '+v.note).join('. '))
    const delta=1/120
    function solve(){
     age+=delta
     const dt=delta
     for(let b of balls){
       if(b===grab)continue
       b.vy+=o.gravity*H*dt;b.x+=b.vx*dt;b.y+=b.vy*dt
       b.vx*=.9965;b.vy*=.998
     }
     for(let pass=0;pass<5;pass++){
       for(let i=1;i<N;i++)for(let j=0;j<i;j++){
         const a=balls[i],b=balls[j],x=b.x-a.x,y=b.y-a.y,d=hypot(x,y)||.001
         if(d>=a.r+b.r)continue
         const nx=x/d,ny=y/d,overlap=a.r+b.r-d
         const weight=a===grab?0:b===grab?1:b.r*b.r/(b.r*b.r+a.r*a.r)
         const vx=b.vx-a.vx,vy=b.vy-a.vy,diff=nx*vx+ny*vy
         const impulse=-(1+(diff<-H*.14?o.bounce:0))*min(0,diff)
         a.x-=weight*nx*overlap;a.y-=weight*ny*overlap
         b.x+=(1-weight)*nx*overlap;b.y+=(1-weight)*ny*overlap
         a.vx-=nx*weight*impulse;a.vy-=ny*weight*impulse
         b.vx+=nx*(1-weight)*impulse;b.vy+=ny*(1-weight)*impulse
       }
       for(let b of balls){
         if(b.x<b.r){b.x=b.r;b.vx=max(0,-b.vx*o.bounce)}
         if(b.x>W-b.r){b.x=W-b.r;b.vx=min(0,-b.vx*o.bounce)}
         const x=b.x-W/2,y=b.y-center,d=hypot(x,y),limit=bowl-b.r
         if(y<=0||d<limit)continue
         const nx=x/d,ny=y/d,vdot=b.vx*nx+b.vy*ny,side=(-b.vx*ny+b.vy*nx)*.966
         b.x=W/2+nx*limit;b.y=center+ny*limit
         const normal=vdot<0?vdot:vdot<.102*H?0:-o.bounce*vdot
         b.vx=nx*normal-ny*side;b.vy=ny*normal+nx*side
       }
     }
    }
    function reset(w,h,instant){
     W=w;H=h;age=0;run=0;grab=null
     const rand=random(o.seed),rise=min(h*o.depth,W*.26)
     bowl=(W*W*.25+rise*rise)/(2*rise)
     center=h*.955-bowl
     const total=weights.reduce((a,r)=>a+2*r,0),largest=max(...weights)
     const area=weights.reduce((a,r)=>a+PI*r*r,0)
     const scale=min(w*1.637/total,h*.245/largest,w*.221/largest,sqrt(w*h*.446/area))*o.scale
     balls=list.map((row,i)=>{
       const r=weights[i]*scale
       return {i,r,x:w*(i+.48+rand()*.07)/N,y:-r-h*(i*.084+rand()*.06),vx:0,vy:0,tilt:(rand()*2-1)*o.tilt*rad}
     })
     if(instant)for(let i=0;i<394;i++)solve()
     else for(let i=0;i<40;i++)solve()
    }
    const hit=(x,y)=>balls.find(b=>hypot(b.x-x,b.y-y)<=b.r)
    let selected=-1,detail=false
    const inspect=b=>{if(b&&selected!==b.i){selected=b.i;request()}}
    on(host,'keydown',ev=>{
     if(!detail||!['ArrowLeft','ArrowRight'].includes(ev.key))return
     ev.preventDefault();selected=mod(selected+(ev.key==='ArrowRight'?1:-1),N);request()
    })
    on(host,'pointerdown',ev=>{
     const [x,y]=point(ev)
     grab=hit(x,y)||null;inspect(grab)
     if(grab&&!reduced){host.setPointerCapture(ev.pointerId);age=0}
     else reset(w,h,reduced)
     request()
    })
    on(host,'pointermove',ev=>{
     const [x,y]=point(ev)
     if(!grab)inspect(hit(x,y))
     host.style.cursor=grab?'grabbing':hit(x,y)?'grab':'pointer'
     if(!grab)return
     grab.x=clamp(x,grab.r,w-grab.r);grab.y=clamp(y,grab.r,h-grab.r)
     grab.vx=0;grab.vy=0;age=0;request()
    })
    for(let name of ['pointerup','lostpointercapture','pointercancel'])on(host,name,()=>{grab=null;request()})
    on(host,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();reset(w,h,reduced);request()}})
    return (w,h,t,dt)=>{
     if(!balls.length||W!==w||H!==h||reduced&&age<3)reset(w,h,o.settleOnLoad||reduced)
     run+=dt
     if(!reduced&&(age<3.19||grab)){
       while(run>=delta){solve();run-=delta}
       animate()
     }else run=0
     rect(0,0,w,h,paper)
     const phi=Math.asin(min(.999,w/(2*bowl)))
     arc(w/2,center,bowl,PI/2-phi,PI/2+phi,rgba(o.lightInk,.39),1.2)
     const compact=balls.map(b=>b.r<22||width(list[b.i].note,9.5,500)>b.r*1.52)
     detail=compact.some(Boolean)
     if(detail&&selected<0)selected=compact.indexOf(true)
     for(let b of balls){
       const {i,x,y,r}=b,row=list[i],tone=c(i)
       const ink=rgb(tone).reduce((s,z,i)=>s+z*[.213,.715,.072][i],0)>129?o.ink:o.lightInk
       ctx.save();ctx.translate(x,y);ctx.rotate(b.tilt)
       circle(ctx,0,0,r*.989,tone)
       if(detail&&i===selected)arc(0,0,r*.891,0,tau,ink,max(1,r*.029))
       txt(row.amount,0,compact[i]?0:-r*.069,r*.662,ink,490,'center',r*1.6,face,-.069)
       if(!compact[i])txt(row.note,0,r*.418,max(9.5,r*.221),ink,500,'center',r*1.52)
       ctx.restore()
     }
     if(detail){
       const row=list[selected],fs=clamp(min(h*.052,w*.046),12,23)
       const text=row.amount+'   '+row.note,L=min(width(text,fs,530),w*.786)
       const top=max(0,min(...balls.map(b=>b.y-b.r)))
       const y=clamp(top*.41,fs*1.31,h*.17)
       if(top<y+fs)rect(w*.5-L*.5-fs*1.2,y-fs*.84,L+fs*2.4,fs*1.68,rgba(paper,.95),fs*.84)
       circle(ctx,w*.5-L*.5-fs*.534,y,fs*.289,c(selected))
       txt(text,w*.5+fs*.169,y,fs,o.lightInk,530,'center',L)
     }
    }
  }
}
