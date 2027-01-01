// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#fafaf9",
  "ink": "#23221f",
  "colors": [
    "#d3492c",
    "#a6aaa6"
  ],
  "samples": "126,131,126,126,125,133,133,132,129,134,130,128,131,130,131,130,129,134,132,128,132,132,131,136,128,134,130,133,132,129,132,132,135,134,139,145,143,141,135,130,126,130,126,125,130,124,126,124,125,128,123,129,126,128,125,123,122,125,126,121,128,123,121,120,128,121,125,123,128,122,123,124,126,131,130,130,139,144,150,159,167,181,188,204,218,225,240,250,250,251,250,242,236,227,221,205,203,197,198,208,211,207,200,188,175,161,149,138,133,138,134,135,130,131,135,129,130,134,126,130,131,133,129,127,125,125,124,131,128,130,125,122,128",
  "baseline": 128,
  "mode": "Events",
  "threshold": 158,
  "unit": "ms",
  "timeUnit": "s",
  "step": 0.5,
  "start": 0,
  "measure": "Response time",
  "focus": 2,
  "fill": 0.185,
  "stroke": 2.6,
  "events": [
    {
      "start": 16,
      "end": 19.5,
      "label": "Retry"
    },
    {
      "start": 36.4,
      "end": 53.3,
      "label": "Warmup"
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
function seriesPlot(draw,pen){
 const {cap,line,ink}=pen
 function trace(values,curves=true,start=true){
   const pts=values.filter((d,i)=>!i||d[0]>values[i-1][0])
   if(!pts.length)return
   if(start){draw.beginPath();draw.moveTo(...pts[0])}
   else draw.lineTo(...pts[0])
   if(pts.length<2)return
   const slopes=pts.slice(1).map(([x,y],i)=>(y-pts[i][1])/(x-pts[i][0]))
   // Shape-preserving Hermite derivatives. Flat intervals have a zero slope at both ends.
   const m=pts.map((p,i)=>{
      if(!i)return slopes[0]
      if(i+1===pts.length)return slopes[i-1]
      const a=slopes[i-1],b=slopes[i]
      if(a*b<=0)return 0
      const L=p[0]-pts[i-1][0],R=pts[i+1][0]-p[0],u=2*R+L,v=R+2*L
      return (v+u)/(u/a+v/b)
   })
   for(let i=1;i<pts.length;i++){
      const [x0,y0]=pts[i-1],[x1,y1]=pts[i],d=(x1-x0)/3
      if(curves)draw.bezierCurveTo(x0+d,y0+d*m[i-1],x1-d,y1-d*m[i],x1,y1)
      else draw.lineTo(x1,y1)
   }
 }
 function ticks(low,high,n,inward=false){
    if(low===high){low-=.5;high+=.5}
    const raw=(high-low)/max(1,n),a=10**floor(Math.log10(raw))
    const step=([1,2,2.5,5,10].find(r=>a*r>=raw)||10)*a
    const l=(inward?ceil:floor)(low/step)*step,r=(inward?floor:ceil)(high/step)*step
    return range(max(0,round((r-l)/step)+1),i=>Number((l+i*step).toPrecision(8)))
 }
 function plot(x,y,w,h,lowX,hiX,lowY,hiY,options){
    const {size=12,weight=1,ink:color='#222222',nx=6,ny=6,fx=v=>v,fy=v=>v}=options
    const ys=ticks(lowY,hiY,ny),xs=ticks(lowX,hiX,nx,true)
    const X=d=>x+w*(d-lowX)/max(1e-8,hiX-lowX)
    const Y=d=>y+h*(1-(d-ys[0])/max(ys.at(-1)-ys[0],1e-8))
    ys.forEach(value=>{
      const a=Y(value)
      line(x,a,x+w,a,rgba(color,value===0?.42:.134),weight)
      cap(fy(value),x-size*.775,a,size,color,'right',x-size*1.35)
    })
    for(let i=0;i<xs.length;i++)cap(fx(xs[i]),X(xs[i]),y+h+size*1.809,size,color,'center',min(w*.206,w/max(1,xs.length)*.914))
    return {X,Y,ys,xs}
 }
 function stroke(pts,color,weight=2,pattern=[],smooth=true){
   draw.save();draw.setLineDash(pattern)
   trace(pts,smooth);ink(color,weight);draw.restore()
 }
 return {trace,ticks,plot,stroke}
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"baseline":[0,1000,1],"threshold":[0,1000,1],"step":[0.1,10,0.1],"start":[0,1000,1],"focus":[1,20,1],"fill":[0,0.65,0.005],"stroke":[1,5,0.05]}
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
  const host=element('div',root,'view-an-anomaly-isolated-on-a-quiet-sparkline')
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
    function cursor(size,initial,hit,label,options={}){
      let active=clamp(round(initial),0,size-1)
      const announce=()=>{
        host.setAttribute('aria-valuenow',String(active+1))
        host.setAttribute('aria-valuetext',label(active))
        options.changed?.(active)
        request()
      }
      const jump=i=>{
        const v=clamp(round(i),0,size-1)
        if(Number.isFinite(v)&&v!==active){active=v;announce()}
      }
      host.tabIndex=0
      host.style.touchAction=options.touch||'pan-y'
      host.setAttribute('role','slider')
      host.setAttribute('aria-label',options.name||'Choose a value')
      host.setAttribute('aria-valuemin','1')
      host.setAttribute('aria-valuemax',String(size))
      const use=e=>{
        const i=hit(...point(e))
        host.style.cursor=i>=0?'pointer':''
        if(i>=0)jump(i)
      }
      on(host,'pointermove',ev=>{if(!options.click||ev.buttons===1)use(ev)})
      on(host,'pointerdown',ev=>{if(ev.button===0)use(ev)})
      on(host,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        const keys={Home:0,End:size-1,ArrowRight:active+1,ArrowLeft:active-1,ArrowDown:active-1,ArrowUp:active+1}
        if(Object.hasOwn(keys,e.key)){e.preventDefault();jump(keys[e.key])}
      })
      announce()
      return Object.assign(()=>active,{jump})
    }
    const {trace,ticks,plot,stroke}=seriesPlot(ctx,{cap,line,ink})
    const arr=readSamples(o.samples,true).slice(0,3200),last=arr.length-1
    const eventMode=o.mode==='Events'
    let events=[]
    if(eventMode){
     events=values('events',40).map(v=>({label:v.label,start:clamp((num(v.start)-o.start)/o.step,0,last),end:clamp((num(v.end)-o.start)/o.step,0,last)})).filter(e=>e.end>e.start)
    }else{
     const sign=o.mode==='Below threshold'?-1:1,hot=v=>sign*(v-o.threshold)>0
     let from=hot(arr[0])?0:null
     for(let j=1;j<=last;j++){
       const a=arr[j-1],b=arr[j]
       if(hot(a)===hot(b))continue
       const x=j-1+(o.threshold-a)/(b-a)
       if(hot(b))from=x
       else{events.push({start:from,end:x,label:o.mode});from=null}
     }
     if(from!==null)events.push({start:from,end:last,label:o.mode})
    }
    for(let e of events){
     const xs=[e.start]
     for(let j=floor(e.start)+1;j<e.end;j++)xs.push(j)
     xs.push(e.end)
     e.data=xs.map(x=>[x,sampleAt(arr,x)])
     e.high=e.data.reduce((a,b)=>abs(b[1]-o.baseline)>abs(a[1]-o.baseline)?b:a)
    }
    const tick=a=>Number((o.start+a*o.step).toFixed(2))+o.timeUnit
    const pick=events.length?cursor(events.length,o.focus-1,x=>events.findIndex(e=>{const n=(x/w-.068)/.864*last;return n>=e.start-.5&&n<=e.end+.5}),i=>events[i].label+' '+tick(events[i].start)+' to '+tick(events[i].end),{name:o.measure}):()=>-1
    if(!events.length)description(o.measure+', no highlighted events')
    return (w,h)=>{
     const chosen=pick(),event=events[chosen],fs=min(w*.032,h*.061),x=w*.068,W=w*.864,H=h*.459,y=h*.344
     rect(0,0,w,h,paper)
     const lo=min(...arr,o.baseline),hi=max(...arr,o.baseline),X=i=>x+W*i/last,Y=v=>y+H*(hi-v)/max(.001,hi-lo)
     const baseline=Y(o.baseline)
     const title=event?event.label+'   ·   '+o.measure:o.measure
     txt(title,x,h*.177,fs*1.182,o.ink,554,'left',W*.644)
     if(event){
        const value=event.high[1]-o.baseline
        txt((value>0?'+':'')+format(value,abs(value)<10?1:0)+' '+o.unit,x+W,h*.177,fs*1.225,c(0),617,'right',W*.305)
     }
     cap(tick(0),x,h*.903,fs*.787,o.ink,'left',W*.245)
     cap(tick(last),x+W,h*.903,fs*.787,o.ink,'right',W*.245)
     ctx.save();ctx.setLineDash([3,5]);line(x,baseline,x+W,baseline,rgba(o.ink,.186),.88)
     if(!eventMode&&o.threshold<=hi&&o.threshold>=lo)line(x,Y(o.threshold),x+W,Y(o.threshold),rgba(c(0),.455),.88)
     ctx.restore()
     stroke(arr.map((v,i)=>[X(i),Y(v)]),c(1),o.stroke*.696,[],false)
     events.forEach((v,i)=>{
       const bright=i===chosen,a=X(v.start),b=X(v.end)
       const pos=v.data.map(([j,k])=>[X(j),Y(k)])
       trace(pos,false)
       ctx.lineTo(b,baseline);ctx.lineTo(a,baseline);ctx.closePath()
       ctx.fillStyle=rgba(c(0),o.fill*(bright?1:.465));ctx.fill()
       stroke(pos,bright?c(0):mix(c(0),paper,.357),o.stroke,[],false)
       if(bright){
          const [u,value]=v.high
          circle(ctx,X(u),Y(value),fs*.266,c(0))
          cap(tick(u),clamp(X(u),w*.361,w*.639),h*.903,fs*.791,c(0),'center',W*.228)
       }
     })
    }
  }
}
