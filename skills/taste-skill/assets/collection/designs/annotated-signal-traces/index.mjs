// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f8fafc",
  "colors": [
    "#224dcc",
    "#00855a",
    "#f84928"
  ],
  "ink": "#111621",
  "stroke": 1.75,
  "fade": 0.145,
  "guideCount": 10,
  "series": [
    {
      "name": "Edge",
      "field": "Latency",
      "unit": "ms",
      "pin": 0.318,
      "shape": "Curve",
      "data": "48,57,56,54,51,53,45,42,38,34,34,27,21,18,19,15,19,17,27,34,38,37,45,53,57,57,55,57,55,52,46,49,42,38,41,55,59,52,46,29,32,30,27,28,36,28,30,30,32,34,39,29,36,36,40,44,47,46,52,50,49,50,47,47,40,45,35,32,30,22,17,15,15,15,25,26,29,36,34,38,49,50,57,55,60,56,58,47,43,39,41,33,29,28,25,27,24,24,32,26,32,28,33,28,39,38,34,35,35,42,38,42,41,44"
    },
    {
      "name": "GPU",
      "field": "Queue",
      "unit": " jobs",
      "pin": 0.61,
      "shape": "Line",
      "data": "8,12,12,8,12,12,10,13,14,9,14,14,11,11,13,13,9,12,12,12,7,6,6,5,5,6,9,6,6,8,4,8,8,9,8,5,10,6,7,8,10,10,11,11,10,8,13,14,12,10,11,14,13,13,11,13,9,12,19,25,16,13,6,7,7,9,6,7,8,8,8,8,8,6,7,8,5,7,8,8,7,6,8,8,7,8,10,12,13,14,14,9,11,10,12,15,14,15,19,40,33,21,11,7,6,10,8,6,5,9,5,6,5,5,8,3,3,4,6,9,8,6,7,8,11,11,13,11,13,9,12,10,10,12,12,14,13,14,10,10,9,9,10,8,10,7,6,7,7,6,7,7,5,3,3,9,4,5,4,9,6,10,7"
    },
    {
      "name": "Cache",
      "field": "Size",
      "unit": " GB",
      "pin": 0.432,
      "shape": "Curve",
      "data": "18.8,19.3,19.8,20.1,19.9,20.1,19.5,19,18.7,18.4,18.1,17.8,17.9,18.2,18.8,19.3,19.9,20.4,21,21,20.9,20.6,20.1,19.6,19.2,18.8,18.7,18.6,18.7,18.7,19.2,19.5,19.7,20,20,19.5,19.2,18.6,18,17.6,17.2,16.8,17.1,17.5,18,18.6,19.6,20,20.7,21.1,21,20.8,20.6,20.1,19.7,19.2,19.1,19.1,19.3,19.6,19.9,20.1,20.2,20.6,20.3,20,19.4,18.8,18.3,17.4,17.3,16.8,17,17.3,17.4,18,18.9,19.4,19.9,20.2,20.5,20.4,19.9,19.4,19.2,18.9,18.6,18.7,19,19.5,20,20.2,20.6,20.8,20.8,20.5,20.3,19.6,18.9,18.2,17.8,17.5,17.4,17.8,18,18.4,19.1,19.5,19.8,20,20.1,19.8,19.4,19.1,18.6,18,17.7,17.8,18,18.4,19.1,19.6,20.2,20.4,20.7,20.7,20.4,19.9,19.5,19.1,18.8,18.7,18.5,18.7,19,19.5,19.7,20.3,20.5,20.7,20.2,20.2,19.4,18.8,18.1,17.8,17.3,17,17.1,17.7,18.1"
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
  const limits={"stroke":[0.6,4,0.1],"fade":[0,0.32,0.01],"guideCount":[0,30,1]}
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
  const host=element('div',root,'view-annotated-signal-traces')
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
    const rows=values('series',6).map(row=>{
     const data=readSamples(row.data,true),a=data.reduce((a,x)=>min(a,x),Infinity),b=data.reduce((b,x)=>max(b,x),-Infinity)
     return {...row,data,a,b}
    })
    let follow=null,frozen=false
    const reset=()=>{follow=null;frozen=false;request()}
    host.tabIndex=0;host.style.cursor='crosshair'
    description(rows.map(r=>r.name+' '+r.field+' range '+r.a+' to '+r.b+r.unit).join('. '))
    on(host,'pointermove',ev=>{if(!frozen){follow=clamp(point(ev)[0]/w);request()}})
    on(host,'pointerdown',ev=>{frozen=!frozen;follow=clamp(point(ev)[0]/w);request()})
    on(host,'pointerleave',()=>{if(!frozen)reset()})
    on(host,'keydown',ev=>{
     if(ev.key==='Escape')reset()
     if(['ArrowRight','ArrowLeft'].includes(ev.key)){ev.preventDefault();follow=clamp((follow??.5)+(ev.key==='ArrowRight'?.01:-.01));request()}
    })
    return (w,h)=>{
     rect(0,0,w,h,paper)
     const lh=h*.881/rows.length,font=clamp(min(w*.023,lh*.132),10,16)
     const edge=mix(paper,o.ink,.09)
     for(let j=0;j<o.guideCount;j++){
       const x=(j+.5)*w/o.guideCount
       line(x,h*.08,x,h*.92,edge,.75)
     }
     if(follow!=null)line(follow*w,h*.075,follow*w,h*.93,rgba(o.ink,.34))
     const labels=[]
     rows.forEach((row,i)=>{
        const data=reduceSamples(row.data,min(row.data.length,ceil(w*1.15)))
        const Y=v=>.5*h+lh*(i+.5-rows.length*.5)+lh*(.38-.63*(v-row.a)/max(.00001,row.b-row.a))
        const dx=w/(data.length-1)
        ctx.beginPath();ctx.moveTo(0,Y(data[0]))
        for(let j=1;j<data.length;j++){
           if(row.shape==='Curve')ctx.bezierCurveTo((j-.62)*dx,Y(data[j-1]),(j-.38)*dx,Y(data[j]),j*dx,Y(data[j]))
           else ctx.lineTo(j*dx,Y(data[j]))
        }
        ink(c(i),o.stroke)
        const index=round(clamp(follow??num(row.pin,.5))*(data.length-1)),value=data[index]
        const x=index*dx,y=Y(value)
        const n=row.name+' / '+row.field,measure=format(value,value%1?1:0)+row.unit
        labels.push({i,x,y,n,measure,baseline:.5*h+lh*(i+.5-rows.length*.5)})
     })
     if(o.fade>0)rect(0,0,w,h,stops(ctx.createLinearGradient(0,0,w,0),[[0,paper],[o.fade,rgba(paper,0)],[1-o.fade,rgba(paper,0)],[1,paper]]))
     for(const {i,x,y,n,measure,baseline} of labels){
        const p=font*.55,a=min(width(n,font,520,face),w*.36),b=min(width(measure,font*.88,500,smallFace),w*.225),W=a+b+5*p,H=font*1.94
        const X=clamp(x-W*.5,5,w-W-5),Y=clamp(y+(y>baseline+.12*lh?-1:1)*1.97*font,baseline-lh*.41,baseline+lh*.41)
        circle(ctx,x,y,font*.35,paper);circle(ctx,x,y,font*.219,c(i))
        rect(X,Y-H*.5,W,H,paper,4,rgba(o.ink,.17),1)
        txt(n,X+p,Y,font,o.ink,520,'left',a)
        line(X+a+p*2.32,Y-font*.57,X+a+p*2.32,Y+font*.57,edge)
        cap(measure,X+W-p,Y,font*.88,c(i),'right',b)
     }
    }
  }
}
