// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "paper": "#f3f4ed",
  "colors": [
    "#173828",
    "#ff5231",
    "#026aa1",
    "#9470c6"
  ],
  "track": "#dddfd7",
  "events": [
    {
      "name": "Valley run",
      "distance": 114
    },
    {
      "name": "Switchbacks",
      "distance": 93
    },
    {
      "name": "The pass",
      "distance": 48
    },
    {
      "name": "City route",
      "distance": 26
    }
  ],
  "ceiling": 120,
  "unit": "km",
  "gap": 1,
  "stroke": 0.53,
  "marker": 1.04,
  "runIn": 1.55,
  "replay": true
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
  const limits={"ceiling":[1,1000,1],"gap":[0.45,1.42,0.01],"stroke":[0.2,0.72,0.01],"marker":[0.5,1.6,0.01],"runIn":[0,5,0.05]}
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
  const host=element('div',root,'view-racetrack-comparison')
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
    const readingFormat=new Intl.NumberFormat(o.locale||'en-US',{maximumFractionDigits:4})
    const races=values('events',8),count=races.length,limit=max(o.ceiling,...races.map(t=>num(t.distance)))
    let since=0
    description(races.map(row=>row.name+' '+row.distance+' '+o.unit).join(', '))
    if(o.replay&&o.runIn){
      host.tabIndex=0;host.setAttribute('role','button');host.style.cursor='pointer'
      host.setAttribute('aria-label','Replay. '+canvas.getAttribute('aria-label'))
      const start=()=>{since=wall+.001;request()}
      on(host,'click',start);on(host,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();start()}})
    }
    return (w,h,t,dt)=>{
      rect(0,0,w,h,paper)
      const pct=o.runIn&&!reduced?clamp((wall-since)/o.runIn):1
      const p=1-pow(1-pct,3)
      if(pct<1)animate()
      const stack=w<h*1.14,cols=stack?min(count,2):1,rows=ceil(count/cols)
      const lh=stack?min(h*.49/rows,w*.168):min(h*.8/count,w*.094)
      const v=stack?0:1,hh=stack?h-lh*rows-h*.055:h,ww=stack?w:w*.657
      const R=min(hh*.28,ww*.19),step=min(2*R/(count+1.6),.155*R*1.4)*o.gap
      const units=clamp(step,0,1.59*R/max(1,count-1))
      const center=stack?w*.5:w*.618
      const cy=hh*.50,yA=cy-hh*.112,yB=cy+hh*.112
      const run=hh*.19
      const duration=run*2+2*PI*R+(yB-yA)
      for(let i=0;i<count;i++){
        const row=races[i],u=units*((count-1)*.5-i),a=R+u,b=R-u,x=center-R,y=center+R
        const l=units*o.stroke,value=max(0,num(row.distance))*p
        const dist=duration*clamp(value/limit),lenA=PI*a,lenB=PI*b,bridge=yB-yA
        const path=new Path2D()
        path.moveTo(x-a,yA+run);path.lineTo(x-a,yA)
        path.arc(x,yA,a,PI,2*PI)
        path.lineTo(y-b,yB);path.arc(y,yB,b,PI,0,true)
        path.lineTo(y+b,yB-run)
        ctx.lineWidth=l;ctx.lineCap='round'
        ctx.strokeStyle=o.track;ctx.stroke(path)
        if(dist>0){ctx.setLineDash([dist,duration*1.08]);ctx.strokeStyle=c(i);ctx.stroke(path);ctx.setLineDash([])}
        let mx,my
        const q=dist-run
        if(q<0){mx=x-a;my=yA-q}
        else if(q<lenA){mx=x-a*cos(q/a);my=yA-a*sin(q/a)}
        else if(q<lenA+bridge){mx=x+a;my=yA+q-lenA}
        else if(q<lenA+bridge+lenB){const angle=(q-lenA-bridge)/b;mx=y-b*cos(angle);my=yB+b*sin(angle)}
        else {mx=y+b;my=yB-q+lenA+bridge+lenB}
        const m=max(1,l*.78*o.marker)
        circle(ctx,mx,my,m+1.3,paper);circle(ctx,mx,my,m,c(i));circle(ctx,mx,my,m*.48,paper)
        const X=stack?w*(.08+(i%cols)*.46):w*.07,Y=(stack?hh+h*.007:h*.50-lh*rows*.5)+lh*(floor(i/cols)+.5)
        const width=stack?w*.355:w*.219,sz=min(lh*.48,width*.222)
        txt((num(row.distance)%1?readingFormat.format(value):format(value))+' '+o.unit,X,Y-lh*.112,sz,c(i),590,'left',width,face,-.051)
        txt(row.name,X,Y+lh*.235,clamp(lh*.194,10,26),c(i),510,'left',width)
      }
    }
  }
}
