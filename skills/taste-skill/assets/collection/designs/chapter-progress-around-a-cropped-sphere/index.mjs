// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#070e12",
  "ink": "#eefafc",
  "colors": [
    "#3fbafc",
    "#55849b",
    "#60777f"
  ],
  "chapters": [
    {
      "label": "Search",
      "title": "Network coverage",
      "weight": 1
    },
    {
      "label": "Connect",
      "title": "First contact",
      "weight": 1.2
    },
    {
      "label": "Route",
      "title": "Choose a relay",
      "weight": 1.18
    },
    {
      "label": "Deliver",
      "title": "Signal received",
      "weight": 1
    },
    {
      "label": "Measure",
      "title": "Path quality",
      "weight": 1
    }
  ],
  "index": 3,
  "tilt": 22,
  "meridians": 22,
  "parallels": 11,
  "motion": 0.18,
  "stroke": 0.92,
  "orbit": 1.12,
  "speed": 0.43,
  "size": 0.714,
  "seed": 226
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
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"index":[1,18,1],"meridians":[6,52,1],"parallels":[4,26,1],"motion":[0,0.591,0.001],"stroke":[0.4,2.4,0.01],"orbit":[1.038,1.307,0.001],"tilt":[-66,66,1],"size":[0.51,1.303,0.01]}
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
  const host=element('div',root,'view-chapter-progress-around-a-cropped-sphere')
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
    const parts=values('chapters',18),sum=parts.reduce((s,q)=>s+max(.01,num(q.weight,1)),0)
    let starts=[],n=0
    for(let d of parts){
      const next=n+max(.01,num(d.weight,1))
      starts.push((n+next)/(2*sum));n=next
    }
    let queryHit=()=>-1
    const pick=cursor(parts.length,o.index-1,(x,y)=>queryHit(x,y),i=>parts[i].title+' · '+parts[i].label,{name:'Chapter',click:true})
    let position=starts[pick()]
    const rand=random(o.seed),lit=range(o.meridians*o.parallels,()=>rand()>.777)
    const tilt=o.tilt*rad,ca=cos(tilt),sa=sin(tilt)
    return (w,h,t,dt)=>{
     const compact=w<598,active=pick(),current=parts[active]
     const gap=starts[active]-position
     if(abs(gap)>.0003&&!reduced){position+=gap*(1-exp(-dt*11));animate()}
     else position=starts[active]
     const r=compact?w*.681:h*o.size,R=r*o.orbit,ox=compact?w*.5:w*.47-R,oy=compact?h*.562-R:h*.5
     const a0=compact?PI*.5:0,A=asin(clamp((compact?w:h)*.476/R,0,.996))
     const vec=u=>{const a=a0+(u-.5)*2*A*(compact?-1:1);return [ox+R*cos(a),oy+R*sin(a)]}
     const fs=min(w*.047,h*.0561),pen=o.stroke
     rect(0,0,w,h,paper)
     const screen=(a,b)=>{
        const x=sin(a)*cos(b),y=sin(b)
        return [ox+r*(ca*x-sa*y),oy+r*(sa*x+ca*y)]
     }
     const lum=ctx.createRadialGradient(ox,oy,r*.024,ox,oy,r)
     stops(lum,[rgba(c(0),.019),rgba(c(0),.057),rgba(c(0),.011)])
     circle(ctx,ox,oy,r,lum)
     for(let i=1;i<=o.parallels;i++){
        const phi=PI*(i/(o.parallels+1)-.5)
        poly(range(93,k=>screen(PI*(k/92-.5),phi)),'',rgba(c(1),.262),pen)
     }
     for(let i=0;i<o.meridians;i++){
        const lambda=mod(t*o.motion+tau*i/o.meridians+PI, tau)-PI
        if(abs(lambda)>PI*.5)continue
        poly(range(76,k=>screen(lambda,PI*(k/75-.5))),'',rgba(c(1),.307),pen)
        for(let j=1;j<=o.parallels;j++)if(lit[i*o.parallels+j-1]){
           let [x,y]=screen(lambda,PI*(j/(o.parallels+1)-.5))
           circle(ctx,x,y,fs*.093,c(0))
        }
     }
     arc(ox,oy,r,0,tau,rgba(c(1),.426),pen)
     arc(ox,oy,R,a0-PI*.5,a0+PI*.5,rgba(o.ink,.331),pen)
     const pts=starts.map(vec)
     for(let p of pts)circle(ctx,...p,fs*.199,o.ink)
     const [x,y]=vec(position)
     circle(ctx,x,y,fs*.526,c(0));circle(ctx,x,y,fs*.161,paper)
     const labelX=compact?w*.5:w*.583,align=compact?'center':'left'
     cap(String(active+1).padStart(2,'0')+'    '+current.label,labelX,h*(compact?.728:.457),fs*.721,c(0),align,w*.365)
     txt(current.title,labelX,h*(compact?.845:.561),fs*1.626,o.ink,560,align,w*(compact?.843:.366))
     queryHit=(x,y)=>{
       if(abs(hypot(x-ox,y-oy)-R)>max(31,fs*1.29))return -1
       const ds=pts.map(([a,b])=>hypot(x-a,y-b))
       return ds.indexOf(min(...ds))
     }
    }
  }
}
