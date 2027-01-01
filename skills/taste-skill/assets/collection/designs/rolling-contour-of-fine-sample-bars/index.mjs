// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Space Grotesk\",sans-serif",
  "captionFont": "\"IBM Plex Mono\",monospace",
  "paper": "#0c151c",
  "colors": [
    "#80b3c4",
    "#f2f4d0",
    "#fecb4a"
  ],
  "ink": "#edf9ff",
  "signal": "5.75,5.61,5.61,5.74,5.17,4.74,4.88,4.33,4.11,3.5,3.27,3.13,3.18,3.02,2.81,2.94,2.53,2.39,2.56,2.22,2.39,2.09,1.88,1.7,1.63,1.41,0.91,1.18,0.85,0.84,0.68,0.57,0.69,0.91,1.14,1.46,1.96,2.25,2.66,3.07,3.56,3.58,3.99,3.9,4.13,4.55,4.18,4.32,4.28,4.45,4.36,4.48,4.39,4.35,4.62,4.42,4.74,4.9,4.64,4.73,4.83,5.03,4.65,4.8,4.43,4.12,3.95,3.7,3.13,2.79,2.78,2.41,1.87,2.1,1.63,1.7,1.49,1.83,1.95,1.88,2.17,2.02,1.96,2.43,2.13,2.41,2.39,2.04,1.88,2.25,2.16,2.18,2.08,1.78,2.06,2.27,2.29,2.92,2.72,3.34,3.48,3.63,3.88,4.49,4.31,4.59,4.5,4.69,4.42,4.47,4.06,4.19,4.21,3.95,3.92,3.67,3.56,3.58,3.58,3.82,3.79,3.99,4.22,4.15,4.35,4.25,3.83,3.97,3.86,3.35,3.4,2.98,2.87,2.42,2.16,1.77,2.03,1.94,1.84,2.01,2.04,1.9,2.37,2.23,2.64,2.68,2.58,2.47,2.36,2.5,2.7,2.18,2.3,2.34,2.18,2.26,2.16,1.98,2.34,2.47,2.93,3.08,3.24,3.66,3.9,4.41,4.45,4.36,4.66,4.63,4.66,4.57,4.64,4.52,4.22,4.42,4.23,4.14,3.72,3.71,4.1,4.22,4.23,4.07,4.14,4.26,4.36,4.01,4.16,3.77,3.66,3.19,3.21,2.78,2.22,1.88,1.55,1.51,1.25,0.93,0.8,0.97,1.33,1.05,1.46,1.61,1.61,1.85,1.85,2.08",
  "start": 95,
  "firstHour": 3,
  "intervalMinutes": 5,
  "unit": "m",
  "window": 97,
  "weight": 0.25,
  "indicator": 0.5,
  "play": true,
  "rate": 2.08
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
function readSamples(data,signed=false,otherwise='0,1,0'){
  const parse=v=>Array.isArray(v)?v.slice(0,100000):String(v??'').trim().slice(0,2000000).split(/[\s,;]+/)
  const samples=parse(data).map(Number).filter(x=>Number.isFinite(x)).map(x=>signed?x:abs(x))
  if(samples.length<2)return parse(otherwise).map(Number)
  return samples
}
function sampleAt(arr,u,wrap=false){
  const n=arr.length,a=wrap?mod(u,n):clamp(u,0,n-1),i=floor(a)
  return lerp(arr[i],arr[(i+1)%n],a-i)
}
function reduceSamples(arr,n,mode='peak'){
  return range(n,i=>{
    if(n>=arr.length)return sampleAt(arr,i*(arr.length-1)/max(1,n-1))
    const a=floor(i*arr.length/n),b=floor((i+1)*arr.length/n)
    let sum=0,peak=0
    for(let j=a;j<b;j++){
      sum+=arr[j]*arr[j]
      if(abs(arr[j])>abs(peak))peak=arr[j]
    }
    return mode==='rms'?sqrt(sum/(b-a)):peak
  })
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"start":[1,1000,1],"firstHour":[0,23,1],"intervalMinutes":[1,120,1],"window":[9,200,1],"weight":[0.09,0.85,0.01],"indicator":[0.1,0.9,0.01],"rate":[0.1,14,0.01]}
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
  const host=element('div',root,'view-rolling-contour-of-fine-sample-bars')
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
    const data=readSamples(o.signal),n=data.length,maxValue=data.reduce((a,b)=>max(a,b),.0001)
    let current=mod(o.start-1,n),playing=o.play,pitch=1,grab=null,old=-1
    const read=i=>{
     const m=mod(o.firstHour*60+i*o.intervalMinutes,1440)
     return [floor(m/60),floor(m%60)].map(x=>String(x).padStart(2,'0')).join('∶')
    }
    host.tabIndex=0;host.setAttribute('role','slider');host.setAttribute('aria-valuemin',1);host.setAttribute('aria-valuemax',n)
    host.setAttribute('aria-label','View samples. Space to pause, arrows to step.')
    host.style.cursor='grab';host.style.touchAction='pan-y'
    on(host,'pointerdown',ev=>{
     if(ev.button!==0)return
     grab={x:point(ev)[0],c:current,play:playing}
     playing=false;host.setPointerCapture(ev.pointerId);host.style.cursor='grabbing'
    })
    on(host,'pointermove',ev=>{
     if(!grab)return
     current=mod(grab.c-(point(ev)[0]-grab.x)/pitch,n);request()
    })
    on(host,'pointerup',ev=>{
     if(grab&&abs(point(ev)[0]-grab.x)<4)playing=!grab.play
     grab=null;host.style.cursor='grab';request()
    })
    on(host,'pointercancel',()=>{playing=grab?.play||false;grab=null;host.style.cursor='grab';request()})
    on(host,'keydown',ev=>{
     if(ev.key===' '){ev.preventDefault();playing=!playing;request()}
     if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){
       ev.preventDefault();playing=false;current=mod(round(current)+(ev.key==='ArrowRight'?1:-1),n);request()
     }
    })
    return (w,h,t,dt)=>{
     if(playing&&!reduced){current=mod(current+o.rate*dt,n);animate()}
     rect(0,0,w,h,paper)
     const count=min(n,o.window,max(4,floor(w/4.5))),base=h*.881,high=h*.50
     pitch=w/count
     const center=w*o.indicator,mark=round(current),j=mod(mark,n)
     const x=center+(mark-current)*pitch,tip=base-high*data[j]/maxValue
     if(j!==old){old=j;host.setAttribute('aria-valuenow',j+1);host.setAttribute('aria-valuetext',read(j)+', '+data[j]+' '+o.unit)}
     const size=clamp(min(w*.049,h*.066),15,42),Y=h*.158
     for(let k=floor(current-count*o.indicator)-1;k<=ceil(current+count*(1-o.indicator))+1;k++){
       const X=center+(k-current)*pitch,q=data[mod(k,n)]/maxValue
       if(k===mark)continue
       const color=mix(c(0),c(1),pow(q,1.42)*.78)
       line(X,base,X,base-high*q,rgba(color,min(1,.14+min(X,w-X)/(w*.12))),max(1,pitch*o.weight),'butt')
     }
     const b=clamp(pitch*o.weight*1.7,1.75,8)
     line(x,base,x,tip,c(2),b,'butt')
     line(x,tip,x,Y+size*1.14,c(2),1)
     circle(ctx,x,tip,max(3,b*.92),c(2))
     const span=max(size*2,min(x,w-x)*1.9)
     cap(read(j),x,Y-size*(w<360?1.1:.985),w<360?max(10.5,size*.477):size*.477,c(0),'center',span)
     txt(format(data[j],2)+' '+o.unit,x,Y,size,o.ink,525,'center',span,face,-.048)
     if(!playing||reduced){for(const i of [-1,1])line(x+i*2.7,base+10,x+i*2.7,base+18,c(2),2,'butt')}
    }
  }
}
