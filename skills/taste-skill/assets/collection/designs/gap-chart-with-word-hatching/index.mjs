// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#fcfaf4",
  "ink": "#182929",
  "colors": [
    "#267aa2",
    "#b02c14"
  ],
  "caption": "Reserve",
  "overflow": "Shortfall",
  "loadLabel": "Draw",
  "hatch": "FREE",
  "hatchAngle": -38,
  "pitch": 1,
  "stroke": 2.4,
  "sample": 10,
  "unit": " kW",
  "data": [
    {
      "label": "6:00",
      "draw": 28,
      "capacity": 93
    },
    {
      "label": "7:00",
      "draw": 34,
      "capacity": 93
    },
    {
      "label": "8:00",
      "draw": 52,
      "capacity": 93
    },
    {
      "label": "9:00",
      "draw": 68,
      "capacity": 93
    },
    {
      "label": "10:00",
      "draw": 31,
      "capacity": 93
    },
    {
      "label": "11:00",
      "draw": 32,
      "capacity": 93
    },
    {
      "label": "12:00",
      "draw": 58,
      "capacity": 93
    },
    {
      "label": "13:00",
      "draw": 66,
      "capacity": 96
    },
    {
      "label": "14:00",
      "draw": 34,
      "capacity": 96
    },
    {
      "label": "15:00",
      "draw": 19,
      "capacity": 96
    },
    {
      "label": "16:00",
      "draw": 32,
      "capacity": 96
    },
    {
      "label": "17:00",
      "draw": 65,
      "capacity": 96
    },
    {
      "label": "18:00",
      "draw": 84,
      "capacity": 96
    },
    {
      "label": "19:00",
      "draw": 66,
      "capacity": 91
    },
    {
      "label": "20:00",
      "draw": 58,
      "capacity": 91
    },
    {
      "label": "21:00",
      "draw": 37,
      "capacity": 91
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"pitch":[0.5,2,0.01],"stroke":[0.6,6,0.1],"sample":[1,100,1],"hatchAngle":[-90,90,1]}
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
  const host=element('div',root,'view-gap-chart-with-word-hatching')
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
    const readingFormat=new Intl.NumberFormat(o.locale||'en-US',{maximumFractionDigits:4})
    const series=values('data',160,2),n=series.length
    const get=(i,k)=>max(0,num(series[i][k]))
    const delta=i=>get(i,'capacity')-get(i,'draw')
    const ceiling=max(1,...series.flatMap((_,i)=>[get(i,'draw'),get(i,'capacity')]))
    let left=0,dx=1
    const pick=cursor(n,o.sample-1,(x,y)=>clamp(round((x-left)/dx),0,n-1),i=>series[i].label+' '+o.loadLabel+' '+get(i,'draw')+o.unit+', '+(delta(i)<0?o.overflow:o.caption)+' '+abs(delta(i))+o.unit,{name:'Read a sample'})
    return (w,h)=>{
     rect(0,0,w,h,paper)
     const active=pick(),tone=c(delta(active)<0?1:0),fontSize=clamp(min(h*.048,w*.026),11,23)
     const base=h*.843,top=h*.235
     left=w*.063;dx=(w-2*left)/(n-1)
     const X=i=>left+dx*i,Y=(i,key)=>base-get(i,key)/ceiling*(base-top),x=X(active),y=Y(active,'draw'),z=Y(active,'capacity')
     const trace=(k,start=true)=>{
       if(start)ctx.beginPath()
       ctx.moveTo(left,Y(0,k))
       for(let i=1;i<n;i++)ctx.bezierCurveTo(X(i-.48),Y(i-1,k),X(i-.52),Y(i,k),X(i),Y(i,k))
     }
     for(let pass=0;pass<2;pass++){
        ctx.save()
        trace('draw')
        ctx.lineTo(w-left,pass?base:0);ctx.lineTo(left,pass?base:0);ctx.closePath();ctx.clip()
        trace('capacity')
        ctx.lineTo(w-left,pass?0:base);ctx.lineTo(left,pass?0:base);ctx.closePath();ctx.clip()
        ctx.fillStyle=rgba(c(pass),.034);ctx.fillRect(0,0,w,h)
        const tile=element('canvas'),s=clamp(fontSize*.51*o.pitch,6,16)
        const step=ceil(1.7*s),span=ceil(width(o.hatch,s,600,smallFace)+s*1.2)
        tile.width=span*2;tile.height=step*2
        const layer=tile.getContext('2d')
        layer.scale(2,2)
        layer.font='600 '+s+'px '+smallFace;layer.fillStyle=rgba(c(pass),.48)
        layer.fillText(o.hatch,s*.22,s*1.14)
        const pattern=ctx.createPattern(tile,'repeat')
        pattern.setTransform(new win.DOMMatrix().rotate(pass?-o.hatchAngle:o.hatchAngle).scale(.5))
        ctx.fillStyle=pattern;ctx.fillRect(0,0,w,h);ctx.restore()
     }
     trace('capacity');ink(o.ink,1)
     trace('draw');ink(c(0),o.stroke)
     const r=max(3,fontSize*.225)
     line(left,base,w-left,base,mix(o.ink,paper,.755))
     line(x,min(y,z),x,max(y,z),tone,max(1.8,o.stroke))
     for(const v of [y,z]){circle(ctx,x,v,r+1.6,tone);circle(ctx,x,v,r,paper)}
     const hop=max(1,ceil(n/(w/86)))
     for(let i=0;i<n;i++){
       line(X(i),base,X(i),base+(i===active?9:5),i===active?tone:mix(o.ink,paper,.5),1)
       if(i===active||(!(i%hop)&&abs(i-active)>=hop*.87))cap(series[i].label,clamp(X(i),26,w-26),base+h*.073,fontSize*.74,i===active?tone:mix(o.ink,paper,.34))
     }
     const align=w*.5<x?'right':'left'
     const reserve=(delta(active)<0?o.overflow:o.caption)+'  '+readingFormat.format(abs(delta(active)))+o.unit
     const load=o.loadLabel+'  '+readingFormat.format(get(active,'draw'))+o.unit
     const span=max(x,w-x)-left
     const compact=min(width(reserve,fontSize*1.24,580),w*.419)+min(width(load,fontSize*.85,500,smallFace,.012),w*.336)+fontSize>span
     txt(reserve,x,h*(compact?.132:.117),fontSize*1.24,tone,580,align,w*.419)
     cap(load,align==='right'?left:w-left,h*(compact?.067:.117),fontSize*.85,o.ink,align==='right'?'left':'right',compact?w*.8:w*.336)
     line(x,h*.17,x,min(y,z)-r*2,tone,.92)
    }
  }
}
