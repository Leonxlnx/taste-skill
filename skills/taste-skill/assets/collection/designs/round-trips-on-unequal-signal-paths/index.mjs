// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#0c151c",
  "ink": "#f0f8ff",
  "colors": [
    "#80d3ff",
    "#fac686",
    "#607480"
  ],
  "routes": [
    {
      "name": "Relay A",
      "duration": 28,
      "span": 0.292
    },
    {
      "name": "Relay B",
      "duration": 185,
      "span": 0.81
    }
  ],
  "unit": "ms",
  "timeLabel": "Elapsed",
  "result": "trips",
  "note": "Simulated distance",
  "maximum": 415,
  "start": 106,
  "runtime": 14,
  "autoplay": true,
  "trail": 0.17,
  "rings": 26,
  "curvature": 1.04,
  "pulse": "dot"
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
  const limits={"trail":[0.01,0.54,0.01],"rings":[6,66,1],"runtime":[3,42,0.5],"curvature":[0.1,2.4,0.01],"maximum":[10,10000,1],"start":[0,10000,1]}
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
  const host=element('div',root,'view-round-trips-on-unequal-signal-paths')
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
    function timeline(total,initial=0,autoplay=true){
     const el=element('div',host,'time-bar')
     const begin=element('button',el,'time-toggle'),scrub=element('input',el,'time-range'),reset=element('button',el,'time-start')
     const duration=max(1,total)
     scrub.type='range'
     scrub.min='0'
     scrub.max=duration
     scrub.step=String(duration/1000)
     scrub.setAttribute('aria-label',o.timeLabel||'Elapsed time')
     begin.type=reset.type='button'
     begin.style.color=reset.style.color=o.ink
     el.style.setProperty('--tone',o.ink)
     el.style.setProperty('--light',c(0))
     let time=clamp(initial,0,duration),playing=autoplay&&!reduced
     const ui=()=>{
       begin.setAttribute('aria-label',playing?'Pause':'Play')
       begin.dataset.state=playing?'pause':'play'
       reset.setAttribute('aria-label','Rewind to start')
       scrub.value=String(time)
       scrub.setAttribute('aria-valuetext',round(time)+' '+(o.unit||''))
       scrub.style.setProperty('--played',(time/duration*100)+'%')
     }
     on(begin,'click',()=>{if(!playing&&time>=duration)time=0;playing=!playing;ui();request()})
     on(reset,'click',()=>{time=0;playing=false;ui();request()})
     on(scrub,'input',()=>{time=Number(scrub.value);playing=false;ui();request()})
     on(query,'change',()=>{if(query.matches)playing=false;ui();request()})
     ui()
     return dt=>{
       if(playing){
         time=mod(time+dt*duration/max(.5,o.runtime||7),duration)
         ui()
         if(!reduced)animate()
         else request()
       }
       return time
     }
    }
    const routes=values('routes',3).map((r,i)=>({...r,duration:max(.0001,num(r.duration,30)),span:clamp(num(r.span,.78),.106,.91)}))
    const clock=timeline(o.maximum,o.start,o.autoplay)
    description(o.note+'. '+routes.map(x=>x.name+' round trip '+x.duration+' '+o.unit).join('. '))
    return (w,h,t,dt)=>{
     const time=clock(dt),n=routes.length,s=min(w,h),fs=min(w*.02,h*.04),sky=c(2),pad=w*.087
     const x0=pad*1.092,axis=h*.54,R=h*1.53/o.curvature
     rect(0,0,w,h,paper)
     const gx=ctx.createRadialGradient(x0,axis,0,x0,axis,s*.868)
     stops(gx,[rgba(c(0),.109),rgba(c(0),0)])
     rect(0,0,w,h,gx)
     ctx.save()
     ctx.beginPath();ctx.rect(0,h*.286,w,h*.504);ctx.clip()
     const drawArc=(x,col,lw)=>{
       let r=R+x-x0
       arc(x0-R,axis,r,-.64,.64,col,lw)
     }
     for(let i=0;i<o.rings;i++){
       const k=i/(o.rings-1)
       drawArc(x0 - k*min(w*.13,h*.32),rgba(c(0),.12+.6*(1-k)**4),max(.5,s*.0017))
     }
     ctx.setLineDash([1,4]);ctx.lineCap='round'
     for(let i=1;i<=16;i++)drawArc(x0+w*.92*i/16,rgba(sky,.292),1)
     ctx.setLineDash([])
     for(let i=0;i<n;i++){
       const r=routes[i],ink=c(i),y=axis+s*.059*(i+.5-n/2)
       const shift=axis-y,from=x0-R+sqrt(max(0,R**2-shift**2)),end=x0+w*.919*r.span
       const dest=x0-R+sqrt(max(0,(R+end-x0)**2-shift**2))
       ctx.setLineDash([3.2,6]);drawArc(end,rgba(ink,.778),s*.0028)
       ctx.setLineDash([]);line(from,y,dest,y,rgba(ink,.622),s*.0021)
       for(let p of [from,dest])circle(ctx,p,y,s*.00541,ink)
       const progress=time/r.duration
       const at=a=>from+(dest-from)*(1-abs(fract(a)*2-1))
       const pos=at(progress)
       ctx.shadowBlur=s*.046
       ctx.shadowColor=ink
       for(let j=40;j>0;j--){
         const a=progress-o.trail*j/40
         if(a<0)continue
         line(at(a),y,at(a+o.trail/40),y,rgba(ink,(1-j/41)**1.712),s*.008)
       }
       const radius=min(s*.0106,7)
       if(o.pulse==='dot')circle(ctx,pos,y,radius,o.ink)
       else if(o.pulse==='bar')rect(pos-radius*.388,y-radius*1.85,radius*.776,3.7*radius,o.ink)
       else poly([[pos,y-radius*1.43],[pos+radius*1.43,y],[pos,y+radius*1.43],[pos-radius*1.43,y]],o.ink)
       ctx.shadowBlur=0
     }
     ctx.restore()
     const size=min(w*.053,h*.086),u=(w-2*pad)/(n+1)
     const info=(i,name,value,suffix,tone)=>{
       const x=pad+u*i
       cap(name,x,h*.096,max(10,fs*1.063),tone,'left',u*.875)
       txt(value,x,h*.198,size,o.ink,500,'left',u*.57)
       const a=min(u*.57,width(value,size))+size*.157
       cap(suffix,x+a,h*.212,max(9.5,fs*.93),rgba(o.ink,.707),'left',u*.943-a)
     }
     info(0,o.timeLabel,format(floor(time)),o.unit,o.ink)
     routes.forEach((v,i)=>info(i+1,v.name,format(floor(time/v.duration)),o.result,c(i)))
     cap(o.note,w-pad,h*.833,max(9.5,fs*.971),rgba(o.ink,.75),'right',w*.55)
    }
  }
}
