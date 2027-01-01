// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#fffefc",
  "ink": "#28232c",
  "colors": [
    "#e98e28",
    "#e34753",
    "#a84d87",
    "#298b7b",
    "#eb707c",
    "#7167ad"
  ],
  "groups": [
    "Citrus",
    "Stone fruit",
    "Berries",
    "Melons",
    "Tropics",
    "Orchard"
  ],
  "items": [
    {
      "name": "Orange",
      "group": 0,
      "x": 47,
      "y": 19,
      "value": 137
    },
    {
      "name": "Mandarin",
      "group": 0,
      "x": 34,
      "y": 37,
      "value": 48
    },
    {
      "name": "Lime",
      "group": 0,
      "x": 9,
      "y": 18,
      "value": 26
    },
    {
      "name": "Grapefruit",
      "group": 0,
      "x": 10,
      "y": 7,
      "value": 17
    },
    {
      "name": "Pomelo",
      "group": 0,
      "x": 37,
      "y": 27,
      "value": 12
    },
    {
      "name": "Lemon",
      "group": 0,
      "x": 54,
      "y": 33,
      "value": 9
    },
    {
      "name": "Yuzu",
      "group": 0,
      "x": 29,
      "y": 9,
      "value": 8
    },
    {
      "name": "Kumquat",
      "group": 0,
      "x": 7,
      "y": 15,
      "value": 6
    },
    {
      "name": "Tangelo",
      "group": 0,
      "x": 13,
      "y": 32,
      "value": 5
    },
    {
      "name": "Etrog",
      "group": 0,
      "x": 37,
      "y": 24,
      "value": 5
    },
    {
      "name": "Peach",
      "group": 1,
      "x": 29,
      "y": 30,
      "value": 73
    },
    {
      "name": "Plum",
      "group": 1,
      "x": 11,
      "y": 22,
      "value": 26
    },
    {
      "name": "Apricot",
      "group": 1,
      "x": 25,
      "y": 48,
      "value": 14
    },
    {
      "name": "Nectarine",
      "group": 1,
      "x": 48,
      "y": 54,
      "value": 9
    },
    {
      "name": "Cherry",
      "group": 1,
      "x": 53,
      "y": 23,
      "value": 7
    },
    {
      "name": "Damson",
      "group": 1,
      "x": 29,
      "y": 28,
      "value": 5
    },
    {
      "name": "Mirabelle",
      "group": 1,
      "x": 11,
      "y": 54,
      "value": 4
    },
    {
      "name": "Gage",
      "group": 1,
      "x": 27,
      "y": 44,
      "value": 4
    },
    {
      "name": "Blueberry",
      "group": 2,
      "x": 18,
      "y": 27,
      "value": 125
    },
    {
      "name": "Raspberry",
      "group": 2,
      "x": 40,
      "y": 32,
      "value": 44
    },
    {
      "name": "Cranberry",
      "group": 2,
      "x": 65,
      "y": 8,
      "value": 24
    },
    {
      "name": "Currant",
      "group": 2,
      "x": 50,
      "y": 15,
      "value": 16
    },
    {
      "name": "Mulberry",
      "group": 2,
      "x": 25,
      "y": 32,
      "value": 11
    },
    {
      "name": "Bilberry",
      "group": 2,
      "x": 19,
      "y": 24,
      "value": 9
    },
    {
      "name": "Cloudberry",
      "group": 2,
      "x": 41,
      "y": 5,
      "value": 7
    },
    {
      "name": "Gooseberry",
      "group": 2,
      "x": 62,
      "y": 27,
      "value": 6
    },
    {
      "name": "Açaí",
      "group": 2,
      "x": 52,
      "y": 33,
      "value": 5
    },
    {
      "name": "Elderberry",
      "group": 2,
      "x": 22,
      "y": 15,
      "value": 4
    },
    {
      "name": "Melon",
      "group": 3,
      "x": 53,
      "y": 23,
      "value": 95
    },
    {
      "name": "Honeydew",
      "group": 3,
      "x": 68,
      "y": 29,
      "value": 34
    },
    {
      "name": "Galia",
      "group": 3,
      "x": 51,
      "y": 55,
      "value": 18
    },
    {
      "name": "Cantaloupe",
      "group": 3,
      "x": 25,
      "y": 43,
      "value": 12
    },
    {
      "name": "Casaba",
      "group": 3,
      "x": 31,
      "y": 20,
      "value": 9
    },
    {
      "name": "Crenshaw",
      "group": 3,
      "x": 60,
      "y": 38,
      "value": 7
    },
    {
      "name": "Charentais",
      "group": 3,
      "x": 64,
      "y": 55,
      "value": 5
    },
    {
      "name": "Mango",
      "group": 4,
      "x": 68,
      "y": 32,
      "value": 97
    },
    {
      "name": "Papaya",
      "group": 4,
      "x": 46,
      "y": 23,
      "value": 34
    },
    {
      "name": "Banana",
      "group": 4,
      "x": 29,
      "y": 5,
      "value": 19
    },
    {
      "name": "Coconut",
      "group": 4,
      "x": 44,
      "y": 28,
      "value": 12
    },
    {
      "name": "Lychee",
      "group": 4,
      "x": 71,
      "y": 32,
      "value": 9
    },
    {
      "name": "Passion fruit",
      "group": 4,
      "x": 72,
      "y": 14,
      "value": 7
    },
    {
      "name": "Pineapple",
      "group": 4,
      "x": 42,
      "y": 8,
      "value": 6
    },
    {
      "name": "Guava",
      "group": 4,
      "x": 29,
      "y": 38,
      "value": 5
    },
    {
      "name": "Kiwi",
      "group": 4,
      "x": 49,
      "y": 28,
      "value": 4
    },
    {
      "name": "Date",
      "group": 4,
      "x": 69,
      "y": 7,
      "value": 3
    },
    {
      "name": "Star fruit",
      "group": 4,
      "x": 67,
      "y": 16,
      "value": 3
    },
    {
      "name": "Apple",
      "group": 5,
      "x": 43,
      "y": 20,
      "value": 124
    },
    {
      "name": "Pear",
      "group": 5,
      "x": 37,
      "y": 39,
      "value": 43
    },
    {
      "name": "Quince",
      "group": 5,
      "x": 62,
      "y": 55,
      "value": 24
    },
    {
      "name": "Fig",
      "group": 5,
      "x": 77,
      "y": 31,
      "value": 15
    },
    {
      "name": "Grape",
      "group": 5,
      "x": 68,
      "y": 23,
      "value": 11
    },
    {
      "name": "Jujube",
      "group": 5,
      "x": 41,
      "y": 47,
      "value": 9
    },
    {
      "name": "Persimmon",
      "group": 5,
      "x": 38,
      "y": 49,
      "value": 7
    },
    {
      "name": "Loquat",
      "group": 5,
      "x": 64,
      "y": 22,
      "value": 6
    }
  ],
  "columns": 3,
  "padding": 0.024,
  "view": "Groups",
  "units": "crates",
  "xName": "Travel",
  "yName": "Cost",
  "duration": 0.881,
  "labels": true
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
  const limits={"columns":[1,6,1],"padding":[0.004,0.095,0.001],"duration":[0.15,3,0.01]}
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
  const host=element('div',root,'view-a-scatterplot-regrouping-into-bubble-clusters')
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
    const groups=values('groups',9).map((name,i)=>({name,i,children:[]}))
    const data=values('items',140).map((v,j)=>({...v,j,x:num(v.x),y:num(v.y),v:max(.01,num(v.value,1)),group:clamp(round(num(v.group)),0,groups.length-1)}))
    const peak=max(...data.map(p=>p.v))
    for(let p of data){p.r=sqrt(p.v/peak);groups[p.group].children.push(p)}
    const gap=o.padding
    let span=0
    for(let g of groups){
     const filled=[]
     for(let a of g.children.sort((u,v)=>v.r-u.r)){
       let best=Infinity,px=0,py=0
       for(let b of filled){
         const dist=a.r+b.r+gap
         for(let j=0;j<48;j++){
            const angle=(j/48+.14)*tau
            const x=b.px+dist*cos(angle),y=b.py+dist*sin(angle),score=x*x+y*y
            if(score>=best||filled.some(p=>(p.px-x)**2+(p.py-y)**2<(a.r+p.r+gap-1e-5)**2))continue
            best=score;px=x;py=y
         }
       }
       if(filled.length&&best===Infinity)px=max(...filled.map(p=>p.px+p.r))+gap+a.r
       a.px=px;a.py=py;filled.push(a)
     }
     if(!filled.length)continue
     const x0=min(...filled.map(d=>d.px-d.r)),y0=min(...filled.map(d=>d.py-d.r)),x1=max(...filled.map(d=>d.px+d.r)),y1=max(...filled.map(d=>d.py+d.r))
     for(let a of filled){a.px-=(x0+x1)/2;a.py-=(y0+y1)/2}
     span=max(span,x1-x0,y1-y0)
    }
    const bounds=k=>{
     const a=min(...data.map(d=>d[k])),b=max(...data.map(d=>d[k]))
     return [a,b===a?a+1:b]
    }
    const {plot}=seriesPlot(ctx,{cap,line,ink})
    let progress=Number(o.view==='Groups'),boxes=[],hover=-1
    const labels=['Scatter','Groups']
    const mode=cursor(2,progress,(x,y)=>y<h*.157&&x>w*.54?x<w*.765?0:1:-1,i=>labels[i],{name:'Chart view',click:true})
    on(host,'pointermove',ev=>{
     const [x,y]=point(ev)
     let k=boxes.findLast(c=>hypot(x-c.x,y-c.y)<c.r)?.p.j??-1
     if(k!==hover){hover=k;request()}
    })
    on(host,'pointerleave',()=>{hover=-1;request()})
    return (w,h,t,dt)=>{
     const target=mode()
     progress=reduced?target:progress+clamp(target-progress,-dt/o.duration,dt/o.duration)
     if(abs(progress-target)>1e-4)animate()
     const f=smooth(0,1,progress),fs=min(w*.032,h*.031)
     const compact=w<556,cols=min(groups.length,compact?min(o.columns,2):o.columns),rows=ceil(groups.length/cols)
     const W=w*.926/cols,H=h*.78/rows,k=min(W*.878,H*.776)/max(.001,span)
     rect(0,0,w,h,paper)
     const note=data[hover]
     const detail=note?note.name+' · '+format(note.v)+' '+o.units:o.xName+' × '+o.yName
     txt(detail,w*.062,h*.081,fs,o.ink,517,'left',w*.444)
     for(let i=0;i<2;i++){
       const x=w*(.65+i*.23)
       txt(labels[i],x,h*.081,fs*1.061,i===target?o.ink:rgba(o.ink,.57),i===target?623:477,'center',w*.177)
       if(i===target)line(x-fs*1.6,h*.121,x+fs*1.6,h*.121,o.ink,1.448)
     }
     ctx.globalAlpha=1-smooth(.02,.381,f)
     const {X,Y}=plot(w*.122,h*.234,w*.761,h*.598,...bounds('x'),...bounds('y'),{size:fs*.839,ink:o.ink,nx:5,ny:5})
     ctx.globalAlpha=smooth(.618,.983,f)
     for(let g of groups){
       g.x=w*.037+W*(g.i%cols+.5);g.y=h*.174+H*(floor(g.i/cols)+.395)
       txt(g.name,g.x,g.y+.502*H,min(H*.129,fs),o.ink,514,'center',W*.788)
     }
     ctx.globalAlpha=1;boxes=[]
     for(let p of data.slice().sort((a,b)=>a.j===hover?1:b.j===hover?-1:b.r-a.r)){
        const g=groups[p.group],r=max(.6,k*p.r),lit=p.j===hover
        const x=lerp(X(p.x),g.x+p.px*k,f),y=lerp(Y(p.y),g.y+p.py*k,f)
        boxes.push({x,y,r,p})
        circle(ctx,x,y,r,rgba(c(p.group),lit?1:.896))
        arc(x,y,r,0,tau,lit?o.ink:paper,lit?1.871:max(.54,min(1.539,r*.047)))
        if(o.labels&&r>fs*1.38&&width(p.name,9.5,584)<=r*1.69)txt(p.name,x,y,max(9.5,min(r*.347,fs)),paper,584,'center',r*1.69)
     }
    }
  }
}
