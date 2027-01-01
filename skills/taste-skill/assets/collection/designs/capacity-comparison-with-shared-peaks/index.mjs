// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#0e1617",
  "ink": "#c8d7d2",
  "colors": [
    "#ff8760",
    "#87d9cc"
  ],
  "samples": "14,20,19,16,24,16,18,33,54,30,18,26,21,24,35,47,63,92,58,43,35,26,25,26,18,17,26,31,37,48,50,45,38,21,23,27,34,32,33,24,18,15,12,16,21,19,13",
  "ceiling": 63,
  "bucket": 4,
  "quantum": 12,
  "unit": "cores",
  "leftLabel": "Fixed",
  "rightLabel": "Adaptive",
  "period": 10,
  "unitCost": 0.043,
  "view": "Capacity",
  "currency": "€",
  "patternPitch": 5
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
  const limits={"ceiling":[1,280,1],"bucket":[1,32,1],"quantum":[1,64,1],"period":[1,60,1],"unitCost":[0,1,0.001],"patternPitch":[3,14,0.2]}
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
  const host=element('div',root,'view-capacity-comparison-with-shared-peaks')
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
    const demand=readSamples(o.samples),n=demand.length
    const blocks=range(ceil(n/o.bucket),i=>ceil(max(...demand.slice(i*o.bucket,(i+1)*o.bucket))/o.quantum)*o.quantum)
    const fixed=range(n,()=>o.ceiling),flex=demand.map((_,i)=>blocks[floor(i/o.bucket)])
    const peak=max(o.ceiling,...blocks),worst=demand.indexOf(demand.reduce((a,b)=>max(a,b)))
    const cost=a=>a.reduce((s,n)=>s+n,0)*o.period/60*o.unitCost
    let compare=o.view==='Cost'
    const toggle=()=>{compare=!compare;request()}
    host.tabIndex=0;host.setAttribute('role','button');host.style.cursor='pointer'
    on(host,'click',toggle)
    on(host,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle()}})
    return (w,h)=>{
     const compact=w<1.46*h
     const sx=compact?w*.084:w*.052,sz=clamp(min(h*.039,w*.036),12,21)
     rect(0,0,w,h,paper)
     const faded=rgba(o.ink,.54)
     const price=a=>o.currency+format(cost(a),2)
     const tick=(x,y,W,H,allocation,idx)=>{
       const color=c(idx),dx=W/n,X=i=>x+(i+.5)*dx,Y=v=>y+H*(1-v/peak),base=y+H
       const gap=max(0,demand[worst]-allocation[worst]),lw=clamp(W*.0036,1,2.1)
       for(let j=0;j<=4;j++)line(x,y+H*j/4,x+W,y+H*j/4,rgba(o.ink,.124),.7)
       const capacity=()=>{
         ctx.beginPath();ctx.moveTo(x,base)
         for(let i=0;i<n;i++){ctx.lineTo(x+i*dx,Y(allocation[i]));ctx.lineTo(x+(i+1)*dx,Y(allocation[i]))}
         ctx.lineTo(x+W,base)
       }
       const curve=()=>{
         ctx.beginPath();ctx.moveTo(x,base);ctx.lineTo(x,Y(demand[0]))
         for(let i=0;i<n;i++)ctx.lineTo(X(i),Y(demand[i]))
         ctx.lineTo(x+W,Y(demand[n-1]));ctx.lineTo(x+W,base)
       }
       function hatch(){
         ctx.save();capacity();ctx.clip()
         for(let j=x;j<x+W;j+=o.patternPitch)line(j,y,j,base,rgba(color,.233),1)
         ctx.restore();capacity();ink(color,lw*.83)
       }
       if(compare){
         if(!idx){ctx.save();ctx.setLineDash([6,5]);capacity();ink(c(0),lw);ctx.restore();return}
         hatch()
       }else{
         hatch()
         txt(idx?o.rightLabel:o.leftLabel,x,y-sz*1.72,sz*1.1,o.ink,525,'left',W*.4)
         cap(idx?format(peak)+' '+o.unit:format(o.ceiling)+' '+o.unit,x+W,y-sz*1.72,sz*.77,color,'right',W*.53)
         const count=demand.filter((v,i)=>v>allocation[i]).length
         const caption=count?count*o.period+' min over limit':'Peak covered'
         cap(caption,x,base+sz*1.67,sz*.814,color,'left',W*.612)
         cap(price(allocation),x+W,base+sz*1.67,sz*.836,o.ink,'right',W*.34)
       }
       curve();ctx.fillStyle=mix(paper,color,.133);ctx.fill()
       ctx.save();ctx.clip()
       const pitch=max(3.2,min(6,W*.013))
       // Dots never overlap. Fill their shared path once inside the demand clip.
       ctx.beginPath()
       for(let j=base-pitch*.5;j>=y;j-=pitch)for(let k=x;k<x+W;k+=pitch){
         ctx.moveTo(k+.79,j);ctx.arc(k,j,.79,0,tau)
       }
       ctx.fillStyle=rgba(color,.85);ctx.fill()
       if(!idx&&gap>0)rect(x,y,W,Y(o.ceiling)-y,c(0))
       ctx.restore()
       curve();ink(mix(color,o.ink,.51),lw*.78)
       circle(ctx,X(worst),Y(demand[worst]),3,color)
     }
     if(compare){
       const plotY=h*.35
       for(let i=0;i<2;i++){
         const x=i?w-sx:sx,align=i?'right':'left'
         txt(i?o.rightLabel:o.leftLabel,x,h*.111,sz,c(i),490,align,w*.365)
         txt(price(i?flex:fixed),x,h*.217,sz*1.77,o.ink,530,align,w*.34)
       }
       const delta=cost(flex)-cost(fixed)
       const message=(delta>0?'+':delta<0?'−':'')+o.currency+format(abs(delta),2)
       cap(message,w/2,h*.2,sz*.991,delta>0?c(0):c(1),'center',w*.232)
       for(let i=0;i<2;i++)tick(sx,plotY,w-2*sx,h*.494,i?flex:fixed,i)
       cap(n*o.period+' min',sx,h*.913,sz*.74,faded,'left')
       cap(o.currency+o.unitCost+' / unit-hour',w-sx,h*.913,sz*.74,faded,'right',w*.59)
     }else for(let i=0;i<2;i++){
       const W=compact?w-2*sx:(w-3*sx)*.5
       tick(compact?sx:sx+i*(W+sx),compact?h*(.151+.45*i):h*.239,W,compact?h*.267:h*.526,i?flex:fixed,i)
     }
     host.setAttribute('aria-label',(compare?'Change to capacity':'Change to cost')+'. '+o.leftLabel+' '+price(fixed)+', '+o.rightLabel+' '+price(flex)+'. Peak '+demand[worst]+' '+o.unit)
    }
  }
}
