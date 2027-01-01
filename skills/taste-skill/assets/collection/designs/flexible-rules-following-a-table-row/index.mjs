// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "title": "Screening schedule",
  "paper": "#f8885d",
  "ink": "#260c12",
  "colors": [
    "#260c12",
    "#fff8e6"
  ],
  "weight": 602,
  "body": 1,
  "lag": 0.119,
  "selected": 2,
  "rows": [
    {
      "date": "12.04",
      "name": "Low Water",
      "format": "16 mm",
      "time": "14:30"
    },
    {
      "date": "13.04",
      "name": "Lateral Light",
      "format": "HD",
      "time": "17:00"
    },
    {
      "date": "14.04",
      "name": "Night Gardens",
      "format": "35 mm",
      "time": "18:45"
    },
    {
      "date": "16.04",
      "name": "Rehearsal",
      "format": "DV",
      "time": "16:00"
    },
    {
      "date": "17.04",
      "name": "False Spring",
      "format": "35 mm",
      "time": "18:15"
    },
    {
      "date": "19.04",
      "name": "By the River",
      "format": "16 mm",
      "time": "19:00"
    },
    {
      "date": "21.04",
      "name": "Red Pines",
      "format": "4K",
      "time": "21:00"
    }
  ],
  "swing": 0.172,
  "band": 0.28,
  "spread": 1.55,
  "hairline": 0.975,
  "inset": 0.056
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
  const limits={"weight":[200,900,10],"body":[0.72,1.574,0.005],"lag":[0.016,0.87,0.002],"selected":[-1,39,1],"swing":[0,0.363,0.002],"band":[0.06,0.542,0.001],"spread":[0.48,5,0.005],"hairline":[0.4,4,0.02],"inset":[0,0.273,0.002]}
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
  const host=element('div',root,'view-flexible-rules-following-a-table-row')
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
    const contents=values('rows',40),panel=element('div',host,'program'),table=element('table',panel),body=element('tbody',table)
    table.setAttribute('aria-label',o.title)
    table.style.fontFamily=face;table.style.fontWeight=String(o.weight)
    panel.style.boxSizing='border-box'
    const center=clamp(o.selected,-1,contents.length-1)
    let target=center,position=max(0,target),presence=Number(target>=0)
    const choose=i=>{target=i;request()}
    const rows=contents.map((s,i)=>{
     const r=element('tr',body);r.tabIndex=0
     for(const [key,amount] of [['date',17],['name',49],['format',18],['time',16]]){
       const cell=element(key==='name'?'th':'td',r,key==='name'?'':'code')
       if(key==='name')cell.scope='row';else cell.style.fontFamily=smallFace
       cell.style.width=amount+'%';cell.textContent=s[key]
     }
     on(r,'pointerenter',()=>choose(i))
     on(r,'focus',()=>choose(i))
     on(r,'keydown',e=>{
        if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return
        e.preventDefault();rows[e.key==='Home'?0:e.key==='End'?rows.length-1:clamp(i+(e.key==='ArrowDown'?1:-1),0,rows.length-1)].focus()
     })
     return r
    })
    on(panel,'pointerleave',()=>{if(!panel.contains(doc.activeElement))choose(center)})
    on(panel,'focusout',e=>{if(!panel.contains(e.relatedTarget))choose(center)})
    on(panel,'scroll',request,{passive:true})
    let dims=''
    const measure=new win.ResizeObserver(request)
    measure.observe(table);dispose(()=>measure.disconnect())
    return(w,h,t,dt)=>{
     const key=w+':'+h
     if(dims!==key){
      dims=key
      panel.style.fontSize=clamp(min(w/25,h/(rows.length*2.35))*o.body,12,76)+'px'
      panel.style.padding=h*o.inset+'px '+w*.037+'px'
     }
     const ease=reduced?1:1-exp(-max(.012,dt)/o.lag)
     presence=lerp(presence,Number(target>=0),ease)
     if(target>=0)position=lerp(position,target,ease)
     if((target>=0&&abs(target-position)>.0005)||abs(Number(target>=0)-presence)>.0005)animate()
     rect(0,0,w,h,paper)
     const box=panel.getBoundingClientRect(),R=rows.map(r=>r.getBoundingClientRect()),scale=h/max(1,box.height)
     for(let i=0;i<rows.length;i++){
       const k=smooth(.74,.12,abs(i-position))*presence
       const y=(R[i].top-box.top)*scale,H=R[i].height*scale
       if(k>.001)rect(0,y-.18,w,H+.38,rgba(c(0),smooth(.14,.97,k)))
       rows[i].style.color=k>.53?c(1):o.ink
     }
     const heights=R.map(r=>r.height*scale),bounds=[...R.map(r=>(r.top-box.top)*scale),(R.at(-1).bottom-box.top)*scale]
     for(let j=0;j<=rows.length;j++){
        const y=bounds[j],q=j-position-.5
        const a=presence*exp(-q*q/(o.spread*o.spread)),H=min(heights[max(0,j-1)],heights[min(rows.length-1,j)])
        const bend=-Math.sign(q)*o.swing*H*a
        ctx.beginPath();ctx.moveTo(-2,y)
        ctx.bezierCurveTo(.256*w,y+bend,.687*w,y-bend,w+2,y)
        ctx.lineWidth=o.hairline+H*o.band*a*a;ctx.strokeStyle=c(0);ctx.stroke()
     }
    }
  }
}
