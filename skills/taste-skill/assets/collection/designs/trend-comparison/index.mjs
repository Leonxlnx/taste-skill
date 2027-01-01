// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "data": "00:00,1311,1.51,0.64\n00:15,1364,1.59,0.73\n00:30,1350,1.45,0.72\n00:45,1306,1.32,0.68\n01:00,1270,1.17,0.65\n01:15,1253,1.04,0.63\n01:30,1264,0.95,0.60\n01:45,1299,0.92,0.55\n02:00,1318,1.12,0.51\n02:15,1288,1.28,0.51\n02:30,1242,1.15,0.53\n02:45,1260,1.17,0.53\n03:00,1352,1.38,0.49\n03:15,1425,1.36,0.46\n03:30,1399,1.34,0.51\n03:45,1321,1.56,0.65\n04:00,1313,1.58,0.80\n04:15,1432,1.35,0.84\n04:30,1619,1.18,0.73\n04:45,1802,1.08,0.56\n05:00,1978,1.02,0.45\n05:15,2194,1.02,0.48\n05:30,2480,1.06,0.57\n05:45,2848,1.25,0.63\n06:00,3314,1.40,0.60\n06:15,3832,1.29,0.54\n06:30,4244,1.30,0.53\n06:45,4466,1.56,0.61\n07:00,4715,1.61,0.75\n07:15,5289,1.57,0.89\n07:30,6074,1.76,1.01\n07:45,6578,1.76,1.10\n08:00,6588,1.45,1.13\n08:15,6524,1.27,1.08\n08:30,6960,1.26,0.95\n08:45,8019,1.33,0.78\n09:00,9372,1.51,0.68\n09:15,10728,1.77,0.70\n09:30,12119,2.15,0.82\n09:45,13648,2.50,0.94\n10:00,15202,2.49,0.98\n10:15,16597,2.42,0.94\n10:30,17567,2.53,0.91\n10:45,17483,2.43,0.96\n11:00,15918,2.13,1.05\n11:15,13611,2.04,1.09\n11:30,11903,1.89,1.00\n11:45,11156,1.52,0.82\n12:00,10575,1.34,0.64\n12:15,9528,1.37,0.56\n12:30,8298,1.38,0.59\n12:45,7533,1.43,0.67\n13:00,7430,1.54,0.73\n13:15,7615,1.76,0.77\n13:30,7677,2.08,0.83\n13:45,7605,2.24,0.95\n14:00,7648,2.37,1.06\n14:15,7989,2.59,1.05\n14:30,8713,2.48,0.94\n14:45,9899,2.08,0.86\n15:00,11423,1.93,0.87\n15:15,12754,1.85,0.89\n15:30,13425,1.54,0.85\n15:45,13844,1.45,0.75\n16:00,15004,1.67,0.69\n16:15,16958,1.88,0.74\n16:30,18327,2.06,0.92\n16:45,18064,2.25,1.09\n17:00,16907,2.45,1.15\n17:15,16138,2.67,1.10\n17:30,15732,2.66,1.00\n17:45,14779,2.48,0.96\n18:00,13036,2.41,1.05\n18:15,11120,2.18,1.19\n18:30,9632,1.72,1.24\n18:45,8792,1.52,1.12\n19:00,8663,1.50,0.90\n19:15,9189,1.30,0.73\n19:30,9978,1.28,0.69\n19:45,10382,1.52,0.73\n20:00,10162,1.61,0.79\n20:15,9827,1.56,0.84\n20:30,9796,1.57,0.89\n20:45,9592,1.62,0.92\n21:00,8552,1.68,0.91\n21:15,6917,1.67,0.81\n21:30,5473,1.62,0.66\n21:45,4515,1.71,0.56\n22:00,3782,1.65,0.54\n22:15,3062,1.26,0.59\n22:30,2406,1.07,0.62\n22:45,1910,1.12,0.57\n23:00,1586,0.99,0.47\n23:15,1403,0.94,0.41\n23:30,1336,1.18,0.49\n23:45,1347,1.26,0.66",
  "metric": "Page views",
  "metricUnit": "",
  "metricPrecision": 0,
  "series": [
    {
      "name": "Mobile load"
    },
    {
      "name": "Desktop load"
    }
  ],
  "unit": "s",
  "precision": 2,
  "locale": "en-US",
  "labelAxis": "Time",
  "totalAxis": "Views",
  "spacing": "Labels",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#fbfcff",
  "ink": "#152039",
  "colors": [
    "#6194ef",
    "#142144",
    "#ec631f",
    "#046954",
    "#963b93"
  ],
  "overview": 0.115,
  "span": 0.66,
  "first": 0.62,
  "lineWidth": 2.55,
  "fill": 0.78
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
  const limits={"metricPrecision":[0,6,1],"precision":[0,6,1],"overview":[0.09,0.22,0.005],"span":[0.05,1,0.005],"first":[0,1,0.001],"lineWidth":[1,5,0.05],"fill":[0.1,1,0.01]}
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
  const host=element('div',root,'view-trend-comparison')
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
    const c=colors(o,defaults),pen=lettering(ctx,o),{txt,cap,width,rect,line,ink}=pen
    const {trace}=seriesPlot(ctx,pen)
    const values=(key,n,minSize)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const series=values('series',4,1)
    const columns=[o.metric,...series.map((item,k)=>item?.name||'Series '+(k+1))]
    const paper=o.paper,fg=o.ink,muted=mix(paper,fg,.72)
    host.style.color=fg
    for(const f of new Set([o.font,o.captionFont]))try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    const number=v=>v!=null&&v.trim()!==''&&Number.isFinite(+v)?+v:null
    const rows=String(o.data??'').trim().split(/[;\n\r]+/,60000).map(s=>{
     const [key,...cells]=s.trim().split(s.includes('\t')?'\t':',')
     return {label:key.trim(),data:columns.map((_,j)=>number(cells[j]))}
    }).filter(r=>r.label)
    const n=rows.length
    if(n<2||!rows.some(r=>r.data.some(v=>v!=null))){
     const message='Add at least two labeled rows with measurements'
     description(message)
     return (w,h)=>{rect(0,0,w,h,paper);txt(message,w/2,h/2,16,fg,500,'center',w*.87)}
    }
    function formatter(options){
     try{return new Intl.NumberFormat(o.locale,options)}catch{return new Intl.NumberFormat('en-US',options)}
    }
    const formats=[o.metricPrecision,o.precision].map(p=>formatter({minimumFractionDigits:p,maximumFractionDigits:p}))
    const short=formatter({notation:'compact',maximumFractionDigits:2})
    const unit=k=>k?o.unit:o.metricUnit
    const amount=(v,k)=>v==null?'—':formats[k?1:0].format(v)+unit(k)
    const compressed=(v,k)=>(abs(v)>0&&abs(v)<.01?v.toExponential(1):short.format(v))+unit(k)
    const hhmm=/^(\d\d?):(\d\d)(?::(\d\d))?$/
    function stamp(s){
     const m=s.match(hhmm)
     if(m)return +m[1]*3600 + +m[2]*60 + +(m[3]||0)
     if(/^\d{4}-\d\d-\d\d(?:T|$)/.test(s))return Date.parse(s)
     return Number(s)
    }
    function normalize(input){
     const delta=input.at(-1)-input[0]
     if(!Number.isFinite(delta)||delta<=0||input.some((x,i)=>!Number.isFinite(x)||i>0&&x<=input[i-1]))return null
     return input.map(v=>(v-input[0])/delta)
    }
    const regular=normalize(rows.map(r=>stamp(r.label)))||range(n,i=>i/(n-1))
    let sum=0
    const totals=rows.map(({data:[x]})=>sum+=x>0?x:NaN)
    const weighted=o.totalAxis?.trim()&&normalize(totals)
    let total=!!weighted&&o.spacing==='Totals'
    let positions=total?weighted:regular
    let active=round((n-1)*o.first)
    const minGap=max(1,ceil((n-1)*.025))
    const span=clamp(round((n-1)*o.span),minGap,n-1)
    let lo=clamp(active-round(span*.5),0,n-1-span),hi=lo+span
    let left=0,plotWidth=1,hold=null
    const display=i=>total?compressed(totals[i],0):rows[i].label
    const reading=i=>[rows[i].label,...columns.map((name,k)=>name+' '+amount(rows[i].data[k],k)),...(total?[o.totalAxis+' '+amount(totals[i],0)]:[])].join(', ')
    function nearest(x){
     let a=0,b=n-1
     while(a+1<b){
       const middle=(a+b)>>1
       if(positions[middle]<=x)a=middle
       else b=middle
     }
     return abs(positions[a]-x)<abs(positions[b]-x)?a:b
    }
    function place(el,x,y,w,h){
     Object.assign(el.style,{left:x+'px',top:y+'px',width:max(1,w)+'px',height:max(1,h)+'px'})
    }
    function target(type,name,role,style){
     const el=element(type,host,'target '+(style||''))
     el.setAttribute('aria-label',name)
     if(role)el.setAttribute('role',role)
     if(type==='button')el.type='button'
     return el
    }
    const buttons=weighted?[o.labelAxis,o.totalAxis].map((name,i)=>{
     const b=target('button',i?'Space by accumulated '+name:'Space by '+name)
     on(b,'click',()=>{total=!!i;positions=total?weighted:regular;sync()})
     return b
    }):[]
    const main=target('div','Inspect '+columns.join(', '),'slider','inspect')
    const track=target('div','Overview','group','range')
    const start=target('div','First visible sample','slider','handle')
    const end=target('div','Last visible sample','slider','handle')
    function state(el,i,a,b,label){
     el.setAttribute('aria-valuemin',a+1)
     el.setAttribute('aria-valuemax',b+1)
     el.setAttribute('aria-valuenow',i+1)
     el.setAttribute('aria-valuetext',label)
    }
    function sync(){
     buttons.forEach((v,i)=>v.setAttribute('aria-pressed',String(i===Number(total))))
     active=clamp(active,lo,hi)
     state(main,active,0,n-1,reading(active))
     state(start,lo,0,hi-minGap,display(lo))
     state(end,hi,lo+minGap,n-1,display(hi))
     request()
    }
    function move(left,idx=active){
     const size=hi-lo
     lo=clamp(left,0,n-1-size)
     hi=lo+size
     active=idx
    }
    function select(i){
     active=clamp(i,0,n-1)
     if(active<lo)move(active)
     if(active>hi)move(active-(hi-lo))
     sync()
    }
    function change(el,i){
     if(el===main)return select(i)
     if(el===start)lo=clamp(i,0,hi-minGap)
     if(el===end)hi=clamp(i,lo+minGap,n-1)
     sync()
    }
    for(const el of [main,start,end]){
     el.tabIndex=0
     on(el,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const here=el===main?active:el===start?lo:hi
       const jump=max(1,round((hi-lo)/5))
       const offsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,PageUp:jump,PageDown:-jump,Home:-here,End:n-1-here}
       if(!Object.hasOwn(offsets,e.key))return
       e.preventDefault()
       const delta=offsets[e.key]
       if(e.shiftKey){
         const x=lo,idx=active
         move(lo+delta)
         active=idx+lo-x
         sync()
       }else change(el,here+delta)
     })
    }
    const fromEvent=e=>clamp((point(e)[0]-left)/plotWidth)
    function scrub(e){
     const x=fromEvent(e)
     const i=nearest(lerp(positions[lo],positions[hi],x))
     if(i!==active)select(i)
    }
    function pointer(e){
     if(!hold||hold.id!==e.pointerId){
       if(!hold&&e.currentTarget===main&&e.pointerType==='mouse'&&!e.buttons)scrub(e)
       return
     }
     const {el,offset,index}=hold
     if(el===main)return scrub(e)
     const i=nearest(fromEvent(e))
     if(el===track){move(i-offset);active=lo+index;sync()}
     else change(el,i-offset)
    }
    for(const el of [main,track,start,end]){
     on(el,'pointerdown',e=>{
       if(e.button!==0||hold)return
       el.setPointerCapture(e.pointerId)
       const i=nearest(fromEvent(e))
       if(el===track&&(i<lo||i>hi))move(i-round((hi-lo)/2),i)
       hold={id:e.pointerId,el,index:active-lo,offset:i-(el===end?hi:lo)}
       pointer(e)
     })
     on(el,'pointermove',pointer)
     for(const name of ['pointerup','pointercancel','lostpointercapture'])on(el,name,e=>{
       if(hold?.id===e.pointerId)hold=null
     })
    }
    sync()
    // Choose tick steps independently, with the grid shared across both axes.
    function scale(keys,zero){
     let low=Infinity,high=-Infinity
     for(const r of rows)for(const k of keys){
       const v=r.data[k]
       if(v!=null){low=min(low,v);high=max(high,v)}
     }
     if(!Number.isFinite(low))return null
     if(zero||low>=0&&low<=high*.48){low=min(low,0);high=max(high,0)}
     if(low===high){const offset=abs(low||1)*.2;high+=offset;if(low)low-=offset}
     const mag=10**floor(Math.log10((high-low)/4))
     for(const m of [1,1.2,1.5,2,2.5,3,4,5,6,7.5,8,10,12,15]){
       const step=mag*m,base=floor(low/step)*step
       if(base+step*4>=high-step*1e-8){
         const ticks=range(5,j=>+(base+j*step).toPrecision(10))
         return {ticks,level:v=>1-(v-base)/(step*4)}
       }
     }
     return null
    }
    const scales=[scale([0],true),scale(range(series.length,k=>k+1),false)]
    const coords=columns.map((_,k)=>rows.map(r=>r.data[k]==null?null:scales[k?1:0]?.level(r.data[k])))
    const colorsAt=k=>c(k),dash=k=>[[],[],[7,5],[1,5],[10,4,2,4]][k]
    const runs=new Map()
    function plotData(k,a,b,width,mini){
     const id=[k,a,b,width,mini,total].join('|')
     if(runs.has(id))return runs.get(id)
     // Retain every gap, first, last and both extremes in each pixel column.
     const parts=[]
     let list=[],x0=null,first,low,high,last
     const flush=()=>{
       if(x0===null)return
       for(const i of new Set([first,min(low,high),max(low,high),last])){
         list.push([width*(positions[i]-positions[a])/(positions[b]-positions[a]),coords[k][i]])
       }
       x0=null
     }
     const finish=()=>{flush();if(list.length)parts.push(list);list=[]}
     for(let i=a;i<=b;i++){
       const v=coords[k][i]
       if(v==null){finish();continue}
       const x=floor(width*(positions[i]-positions[a])/(positions[b]-positions[a]))
       if(x!==x0){flush();first=low=high=i;x0=x}
       if(v<coords[k][low])low=i
       if(v>coords[k][high])high=i
       last=i
     }
     finish()
     if(runs.size>=24)runs.clear()
     runs.set(id,parts)
     return parts
    }
    return (w,h)=>{
     const compact=w<620,narrow=w<470,count=columns.length
     const pad=clamp(w*.04,12,56),small=clamp(min(w/73,h/38),10,14)
     const yLabel=clamp(min(h*.029,w*.022),11,16)
     const chartLeft=pad+(scales[0]?small*(compact?2.9:3.85):0)
     const chartRight=w-pad-(scales[1]?small*(compact?2.9:3.85):0)
     left=chartLeft;plotWidth=max(1,chartRight-chartLeft)
     const buttonHeight=clamp(h*.075,29,44)
     const buttonWidth=buttons.length?min(w*.30,max(132,small*12.7)):0
     const below=buttons.length&&w<770
     const twoRows=count>=4&&w<590
     const cols=twoRows?ceil(count/2):count
     const legendSpace=w-2*pad-(!below?buttonWidth:0)
     const step=legendSpace/cols
     const blockHeight=clamp(h*(twoRows?.136:.182),44,108)
     const header=(twoRows?2:1)*blockHeight
     const chartY=header+clamp(h*.039,9,24)
     const bottomPad=clamp(h*.053,10,35)
     const overviewHeight=max(26,o.overview*h)
     const overviewY=h-overviewHeight-bottomPad
     const baseline=max(chartY+24,overviewY-small*3.8)
     const H=baseline-chartY
     const q=clamp(plotWidth/780,.66,1)
     rect(0,0,w,h,paper)
     const fit=(name,size,maxWidth,font=o.font)=>{
       let s=String(name)
       if(width(s,size,535,font)<maxWidth)return s
       const chars=Array.from(s).slice(0,100)
       while(chars.length>1&&width(chars.join('')+'…',size,535,font)>maxWidth)chars.pop()
       return chars.join('')+'…'
     }
     const valueSize=min(blockHeight*.41,step*.183,45)
     for(let k=0;k<count;k++){
       const j=k%cols,y=floor(k/cols)*blockHeight
       const x=pad+step*j
       const tag=y+blockHeight*.34
       const color=colorsAt(k)
       if(!k)rect(x,tag-yLabel*.34,yLabel*.92,yLabel*.68,color,2)
       else{
         ctx.setLineDash(dash(k).map(v=>v*.8))
         line(x,tag,x+yLabel*1.35,tag,color,2.4)
         ctx.setLineDash([])
       }
       const indent=yLabel*(k?1.82:1.35)
       txt(fit(columns[k],max(10,yLabel*.91),step-indent-6),x+indent,tag,yLabel,muted,535,'left',step-indent-6)
       const v=rows[active].data[k]
       txt(amount(v,k),x,y+blockHeight*.738,valueSize,v==null?muted:fg,560,'left',step-8,o.font,-.036)
     }
     function toggle(x,y,w,bh){
       rect(x,y,w,bh,mix(paper,fg,.07),bh*.5)
       for(let j=0;j<buttons.length;j++){
         const a=x+j*w*.5
         if(j===Number(total))rect(a+3,y+3,w*.5-6,bh-6,fg,bh*.5)
         txt(j===0?o.labelAxis:o.totalAxis,a+w*.25,y+bh*.5,min(15,bh*.385),j===Number(total)?paper:fg,560,'center',w*.5-16)
         place(buttons[j],a,y,w*.5,bh)
       }
     }
     if(buttons.length&&!below)toggle(w-pad-buttonWidth,header*.57-buttonHeight*.5,buttonWidth,buttonHeight)
     const switchSpace=below?buttonHeight+8:0
     const top=chartY+switchSpace,depth=max(20,H-switchSpace)
     if(below)toggle(pad,chartY-5,max(132,buttonWidth),buttonHeight)
     const xAt=(i,a=lo,b=hi)=>left+plotWidth*(positions[i]-positions[a])/(positions[b]-positions[a])
     const seek=xAt(active)
     const pillText=display(active)
     const axisWidth=(text,size=small)=>width(text,size,500,o.captionFont,.012)
     if(below){const limit=w-2*pad-max(132,buttonWidth)-10;cap(fit(rows[lo].label+' – '+rows[hi].label,small,limit,o.captionFont),w-pad,chartY-5+buttonHeight*.5,small,muted,'right',limit)}
     const limit=compact?pad+small*1.68:pad+small*2.7
     for(let j=0;j<5;j++){
       const y=top+(4-j)*depth/4
       if(depth<116&&j%2)continue
       line(left,y,chartRight,y,rgba(fg,j===0?.19:.115),1,'butt')
       for(let k=0;k<2;k++){
         if(!scales[k])continue
         const v=scales[k].ticks[j]
         const text=compressed(v,k)
         cap(text,k?chartRight+small*.72:left-small*.72,y,small,k?muted:mix(fg,c(0),.61),k?'left':'right',limit)
       }
     }
     function paintSeries(y,depth,a,b,mini){
       const lineSize=o.lineWidth*(mini?.45:q)
       ctx.save()
       ctx.beginPath();ctx.rect(left-1,y-2,plotWidth+2,depth+4);ctx.clip()
       for(let k=0;k<count;k++){
         const color=colorsAt(k)
         const segments=plotData(k,a,b,plotWidth,mini)
         const shade=!k&&stops(ctx.createLinearGradient(0,y,0,y+depth),[rgba(color,o.fill),rgba(color,o.fill*.52),rgba(color,o.fill*.075)])
         ctx.setLineDash(dash(k).map(v=>v*(mini?.53:q)))
         for(const run of segments){
           const pts=run.map(([x,v])=>[left+x,y+depth*v])
           if(pts.length<2){circle(ctx,...pts[0],max(1,lineSize),color);continue}
           const soften=b-a<plotWidth*.45
           trace(pts,soften)
           ink(color,lineSize*(k?1:.7))
           if(!k){
             const zero=y+depth*scales[0].level(0)
             ctx.lineTo(pts.at(-1)[0],zero)
             ctx.lineTo(pts[0][0],zero)
             ctx.closePath();ctx.fillStyle=shade;ctx.fill()
           }
         }
       }
       ctx.restore()
     }
     paintSeries(top,depth,lo,hi,false)
     line(seek,top,seek,baseline,rgba(fg,.58),1.25)
     for(let k=0;k<count;k++){
       const v=coords[k][active]
       if(v==null)continue
       const sy=top+v*depth
       circle(ctx,seek,sy,7*q,paper)
       circle(ctx,seek,sy,4.7*q,colorsAt(k))
     }
     const pill=total?rows[active].label+' · '+pillText:pillText
     const pillWidth=min(plotWidth,axisWidth(pill)+small*1.7)
     const pillX=clamp(seek,left+pillWidth*.5,chartRight-pillWidth*.5)
     const axisY=baseline+small*1.75
     const labelsFit=clamp(floor(plotWidth/(small*8)),2,8)
     let prior=-Infinity
     for(let j=0;j<=labelsFit;j++){
       const idx=nearest(lerp(positions[lo],positions[hi],j/labelsFit)),s=display(idx)
       const size=min(axisWidth(s),plotWidth/labelsFit*.86)
       const x=clamp(xAt(idx),left+size*.5,chartRight-size*.5)
       if(x-size*.5<prior+small)continue
       if(abs(x-pillX)<(pillWidth+size)*.5+small)continue
       cap(s,x,axisY,small,muted,'center',size+.5)
       prior=x+size*.5
     }
     {
       rect(pillX-pillWidth*.5,axisY-small,pillWidth,small*2,fg,5)
       cap(pill,pillX,axisY,small,paper,'center',pillWidth-small)
     }
     const y=overviewY,s=overviewHeight
     const l=xAt(lo,0,n-1),r=xAt(hi,0,n-1)
     rect(left,y,plotWidth,s,mix(paper,fg,.035),4)
     paintSeries(y,s,0,n-1,true)
     rect(left-1,y-3,l-left+1,s+6,rgba(paper,.59))
     rect(r,y-3,chartRight-r+2,s+6,rgba(paper,.59))
     rect(l,y-2,r-l,s+4,rgba(c(0),.05),4,fg,1.15)
     const rail=clamp(s*.22,8,12)
     const center=(l+r)*.5
     for(const x of [min(l,center-rail*.61),max(r,center+rail*.61)]){
       rect(x-rail*.5,y-2,rail,s+4,fg,4)
       rect(x-.8,y+s*.31,1.6,s*.38,paper,1)
     }
     place(main,left,top,plotWidth,depth+small*.32)
     place(track,left-6,y-5,plotWidth+12,s+10)
     const inward=min(15,(r-l)*.32)
     place(start,l-18,y-5,18+inward,s+10)
     place(end,r-inward,y-5,18+inward,s+10)
    }
  }
}
