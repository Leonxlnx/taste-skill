// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f8faf8",
  "ink": "#19312c",
  "colors": [
    "#067968",
    "#e4a344",
    "#7995cd",
    "#d8e6e1"
  ],
  "history": "13,16,15,20,22,25,24,27,29,25,24",
  "scenarios": [
    {
      "name": "Storage",
      "series": "21,18,14,9,6,2,-1,-4,-7,-9,-10,-10,-11,-12"
    },
    {
      "name": "Solar",
      "series": "26,27,24,22,18,16,12,8,7,7,5,4,4,3"
    },
    {
      "name": "Base load",
      "series": "24,26,29,30,31,34,32,31,30,29,29,26,26,24"
    }
  ],
  "unit": "kW",
  "start": 0,
  "step": 1,
  "timeUnit": "h",
  "note": "Projected",
  "active": 1,
  "compare": true,
  "threshold": 0,
  "thickness": 2.2,
  "opacity": 0.56,
  "showGrid": true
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
  const limits={"start":[-100,2200,1],"step":[0.1,10,0.1],"active":[1,6,1],"threshold":[-25,35,1],"thickness":[1,4,0.1],"opacity":[0,1,0.01]}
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
  const host=element('div',root,'view-historical-series-splitting-into-forecasts')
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
    const past=readSamples(o.history,true).slice(0,2000)
    const list=values('scenarios',6).map(v=>({...v,d:[past.at(-1),...readSamples(v.series,true).slice(0,2000)]}))
    const join=past.length-1,count=join+max(...list.map(s=>s.d.length-1))
    const all=[...past,...list.flatMap(s=>s.d),0,o.threshold]
    const pick=cursor(list.length,o.active-1,(x,y)=>y<h*.19&&x<w*.816?floor((x/w-.078)*list.length/.715):-1,i=>list[i].name+', '+list[i].d.at(-1)+' '+o.unit,{name:o.note,click:true})
    return (w,h)=>{
     const active=pick(),sel=list[active],narrow=w<360
     const W=w*(narrow?.785:.806),H=h*.588,x=w*(narrow?.133:.112),y=h*.244,fs=min(h*.035,w*.028),u=min(w,h)
     rect(0,0,w,h,paper)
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
     const tab=w*.715/list.length
     for(let i=0;i<list.length;i++){
        const v=w*.078+tab*i
        const f=i===active?o.ink:rgba(o.ink,.642)
        circle(ctx,v+fs*.35,h*.092,fs*.307,i===active?c(i):rgba(o.ink,.295))
        const names=linesFor(list[i].name,fs*1.13,645,tab-fs*1.67)
        names.forEach((s,j)=>txt(s,v+fs*1.08,h*.092+(j-(names.length-1)*.5)*fs*1.286,fs*1.13,f,active===i?645:490,'left',tab-fs*1.67))
     }
     cap(o.unit,w*.914,h*.092,fs,o.ink,'right',w*.116)
     const {X,Y}=plot(x,y,W,H,o.start,o.start+count*o.step,min(...all),max(...all),{ink:o.ink,size:narrow?max(9.5,fs*.863):fs*.863,nx:w<533?5:7,ny:6,weight:o.showGrid?1:0,fx:v=>v+o.timeUnit})
     const coords=(d,offset=0)=>d.map((v,i)=>[X(o.start+(i+offset)*o.step),Y(v)])
     const a=coords(past),b=coords(sel.d,join),begin=b[0][0],limit=Y(o.threshold)
     const fill=(points,tone,from,to)=>{
        ctx.save();ctx.beginPath();ctx.rect(x,from,W,max(0,to-from));ctx.clip()
        trace(points)
        ctx.lineTo(points.at(-1)[0],limit);ctx.lineTo(points[0][0],limit);ctx.closePath()
        ctx.fillStyle=tone;ctx.fill();ctx.restore()
     }
     fill(a,rgba(c(3),.682),y,y+H)
     fill(b,rgba(c(active),o.opacity*.116),y,limit)
     fill(b,rgba(c(active),o.opacity*.536),limit,y+H)
     if(o.threshold!==0)line(x,limit,x+W,limit,rgba(o.ink,.401),1)
     stroke([[begin,y],[begin,y+H]],rgba(o.ink,.234),1,[2,3])
     if(o.compare)for(let i=0;i<list.length;i++)if(i!==active)stroke(coords(list[i].d,join),rgba(o.ink,.303),o.thickness*.775,[u*.004,u*.009])
     stroke(a,o.ink,o.thickness)
     stroke(b,c(active),o.thickness*1.18,[u*.01,u*.012])
     const [tx,ty]=b.at(-1)
     for(const [U,V] of [b[0],b.at(-1)]){
        circle(ctx,U,V,fs*.418,c(active))
        circle(ctx,U,V,fs*.226,paper)
     }
     const value=o.note+'   '+sel.d.at(-1)+' '+o.unit
     const labelType=narrow?max(10,fs*.89):fs*.89
     const labelW=narrow?min(W*.708,width(value,labelType,500,smallFace,.012)+fs*1.475):min(W*.47,width(value,fs*.889,500,smallFace)+fs*1.475)
     const X1=clamp(tx-labelW-fs*.775,x,x+W-labelW)
     let Y1=ty>y+H*.5?ty-fs*3.1:ty+fs*3.1,score=Infinity
     const avoid=[...a,...(o.compare?list.flatMap(s=>coords(s.d,join)):b)].filter(p=>p[0]>=X1-fs&&p[0]<=X1+labelW+fs)
     // Keep the taller readout above the curves on a narrow phone.
     if(narrow&&h>=270)Y1=h*.179
     else for(let i=0;i<34;i++){
       const ny=y+H*(.094+i*.812/33)
       const gap=abs(ty-ny)
       if(gap<fs*1.67)continue
       const cost=gap*.194+avoid.reduce((s,p)=>s+max(0,fs*1.467-abs(ny-p[1])),0)
       if(cost<score){score=cost;Y1=ny}
     }
     line(tx,ty,tx,Y1,c(active),1);line(tx,Y1,X1+labelW,Y1,c(active),1)
     rect(X1,Y1-fs*.946,labelW,fs*1.892,paper,fs*.19,c(active),1)
     cap(value,X1+labelW*.5,Y1,labelType,o.ink,'center',labelW-fs*.838)
    }
  }
}
