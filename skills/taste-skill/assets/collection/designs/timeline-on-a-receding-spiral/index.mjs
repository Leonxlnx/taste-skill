// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Space Grotesk\",sans-serif",
  "paper": "#fafaf6",
  "ink": "#18201e",
  "colors": [
    "#fa4c28",
    "#64746c"
  ],
  "points": [
    {
      "year": "1986",
      "name": "Studio opens"
    },
    {
      "year": "1989",
      "name": "First edition"
    },
    {
      "year": "1994",
      "name": "English edition"
    },
    {
      "year": "1999",
      "name": "Audio archive"
    },
    {
      "year": "2001",
      "name": "Design library"
    },
    {
      "year": "2004",
      "name": "Dial collection"
    },
    {
      "year": "2005",
      "name": "Print lab"
    },
    {
      "year": "2006",
      "name": "Yearbook"
    },
    {
      "year": "2009",
      "name": "The workshop"
    },
    {
      "year": "2010",
      "name": "First residency"
    },
    {
      "year": "2011",
      "name": "Photography prize"
    },
    {
      "year": "2014",
      "name": "Summer school"
    },
    {
      "year": "2017",
      "name": "City museum"
    },
    {
      "year": "2019",
      "name": "Field notes"
    },
    {
      "year": "2020",
      "name": "Public archive"
    },
    {
      "year": "2022",
      "name": "Project rooms"
    },
    {
      "year": "2023",
      "name": "A new building"
    },
    {
      "year": "2024",
      "name": "Book fair"
    },
    {
      "year": "2025",
      "name": "Textile lab"
    },
    {
      "year": "2026",
      "name": "Forty years"
    }
  ],
  "turns": 4.03,
  "tilt": 0.474,
  "offset": 0.226,
  "stroke": 1.05,
  "active": 11,
  "direction": "Inward",
  "angle": 28,
  "zoom": 1.11,
  "weight": 525,
  "pointLabel": "Studio chronology",
  "clickOnly": false,
  "showFoot": true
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
  const limits={"angle":[-180,180,1],"turns":[1,8,0.01],"tilt":[0.14,0.91,0.01],"offset":[-0.42,0.42,0.001],"stroke":[0.42,3,0.01],"active":[1,70,1],"zoom":[0.78,1.44,0.01],"weight":[100,900,5]}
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
  const host=element('div',root,'view-timeline-on-a-receding-spiral')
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
    const rows=values('points',70),n=rows.length
    let marks=[],focus=clamp(o.active-1,0,n-1)
    const pick=cursor(n,focus,(x,y)=>{
     let best=32,winner=-1
     for(let m of marks){const r=hypot(m.x-x,m.y-y);if(r<best){best=r;winner=m.i}}
     return winner
    },i=>rows[i].year+', '+rows[i].name,{name:o.pointLabel,click:o.clickOnly,changed:index=>root.dispatchEvent(new win.CustomEvent('spiral:change',{detail:{index,year:rows[index].year,name:rows[index].name}}))})
    on(root,'spiral:seek',event=>{const n=event.detail?.index;if(Number.isFinite(n))pick.jump(n)})
    description(rows.map(t=>t.year+' '+t.name).join('. '))
    let seed=null
    function geometry(w,h){
     const a=min(w*.438,h*.365/o.tilt)*o.zoom,b=a*o.tilt
     let d=0,x=0,y=0
     const pts=range(1401,i=>{
       const u=1-i/1400,phi=o.angle*rad+u*tau*o.turns
       const X=a*(u*cos(phi)+(1-u)*o.offset),Y=b*(u*sin(phi)+(1-u)*.335)
       if(i)d+=hypot(X-x,Y-y)
       x=X;y=Y;return {x,y,d}
     })
     let m=0
     const order=range(n,i=>{
       const dist=d*(i+.18)/max(1,n-.26)
       while(m<pts.length-1&&pts[m].d<dist)m++
       return pts[m]
     })
     return {w,h,pts,order:o.direction==='Inward'?order:order.reverse()}
    }
    return (w,h,t,dt)=>{
     if(!seed||seed.w!==w||seed.h!==h)seed=geometry(w,h)
     const {pts,order}=seed,active=pick()
     if(abs(focus-active)>.004&&!reduced){focus=lerp(focus,active,1-exp(-11*dt));animate()}else focus=active
     const X=w*.5-.164*lerp(order[floor(focus)].x,order[ceil(focus)].x,fract(focus))
     const Y=h*(o.showFoot ? 0.432:.49)-.126*lerp(order[floor(focus)].y,order[ceil(focus)].y,fract(focus))
     const s=clamp(min(w*.024,h*.037),10.75,22)
     rect(0,0,w,h,paper)
     ctx.save();ctx.beginPath();ctx.rect(0,0,w,h*(o.showFoot ? 0.835:1));ctx.clip()
     ctx.beginPath();for(let p of pts)ctx.lineTo(X+p.x,Y+p.y);ink(rgba(c(1),.746),o.stroke)
     marks=order.map((p,i)=>({x:X+p.x,y:Y+p.y,i}))
     const shown=[]
     for(let m of [...marks].sort((a,b)=>abs(a.i-active)-abs(b.i-active))){
        const {x,y,i}=m,selected=i===active
        const size=s*(selected?1.12:.9)
        const ww=min(width(rows[i].year,size,o.weight,face)+size*.774,w*.145)
        if(!selected&&(x<ww*.5||x>w-ww*.5||y<size*.6||y>h*(o.showFoot ? 0.817:.976)||shown.some(b=>abs(x-b.x)<(ww+b.ww)*.55&&abs(y-b.y)<size*1.33))){
          circle(ctx,x,y,1.9,c(1));continue
        }
        shown.push({...m,ww})
        rect(x-ww*.5,y-size*.638,ww,size*1.276,selected?c(0):paper,selected?1.4:0)
        txt(rows[i].year,x,y,size,selected?paper:o.ink,o.weight,'center',ww*.844)
     }
     ctx.restore()
     if(!o.showFoot)return
     const row=rows[active]
     txt(row.year+'     '+row.name,w*.5,h*.922,clamp(min(w*.05,h*.065),14,38),o.ink,o.weight,'center',w*.84,face,-.043)
    }
  }
}
