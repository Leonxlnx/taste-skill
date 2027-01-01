// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f8f6f1",
  "ink": "#28251d",
  "colors": [
    "#3161ac",
    "#59a1b0",
    "#519874",
    "#dcaa56",
    "#d96a44",
    "#8d6196"
  ],
  "stops": [
    "West",
    "Pier",
    "Park",
    "Union",
    "East",
    "Harbor"
  ],
  "flows": [
    {
      "from": 0,
      "to": 1,
      "amount": 39
    },
    {
      "from": 0,
      "to": 2,
      "amount": 24
    },
    {
      "from": 0,
      "to": 3,
      "amount": 18
    },
    {
      "from": 0,
      "to": 4,
      "amount": 4
    },
    {
      "from": 1,
      "to": 2,
      "amount": 12
    },
    {
      "from": 2,
      "to": 1,
      "amount": 14
    },
    {
      "from": 1,
      "to": 3,
      "amount": 17
    },
    {
      "from": 2,
      "to": 4,
      "amount": 13
    },
    {
      "from": 3,
      "to": 4,
      "amount": 21
    },
    {
      "from": 4,
      "to": 2,
      "amount": 10
    },
    {
      "from": 4,
      "to": 5,
      "amount": 8
    },
    {
      "from": 5,
      "to": 4,
      "amount": 22
    },
    {
      "from": 5,
      "to": 1,
      "amount": 6
    },
    {
      "from": 4,
      "to": 0,
      "amount": 9
    }
  ],
  "units": "rides",
  "emphasis": 0,
  "gap": 2.55,
  "depth": 0.078,
  "bend": 0.89,
  "opacity": 0.478,
  "direction": true,
  "angle": -90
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
  const limits={"angle":[-180,180,1],"emphasis":[0,14,1],"gap":[0,8,0.01],"depth":[0.01,0.176,0.001],"bend":[0.15,1,0.005],"opacity":[0.12,0.98,0.002]}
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
  const host=element('div',root,'view-chord-diagram-with-weighted-sectors')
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
    const groups=values('stops',14).map((name,i)=>({name,i,total:0,out:0,incoming:0,slots:[]}))
    let flows=values('flows',250).filter(d=>groups[d.from]&&groups[d.to]&&num(d.amount)>0).map(v=>({...v,n:num(v.amount)}))
    if(!flows.length)flows=[{from:0,to:0,n:1}]
    for(const f of flows)for(let k of ['from','to']){
      let g=groups[f[k]],other=f[k==='to'?'from':'to']
      g.total+=f.n
      g[k==='from'?'out':'incoming']+=f.n
      g.slots.push({flow:f,peer:other,k})
    }
    const total=flows.reduce((s,d)=>s+d.n,0),gap=o.gap*rad,count=groups.filter(g=>g.total>0).length
    const unit=(tau-count*gap)/max(1e-8,total*2)
    let phase=o.angle*rad
    for(let g of groups){
     g.a=phase
     g.slots.sort((l,r)=>mod(r.peer-g.i,groups.length)-mod(l.peer-g.i,groups.length))
     for(const s of g.slots){
       const next=phase+s.flow.n*unit
       s.flow[s.k+'Slot']=[phase,next]
       phase=next
     }
     g.b=phase
     if(g.total)phase+=gap
    }
    flows.sort((a,b)=>b.n-a.n)
    const summary=i=>i?groups[i-1].name+'    '+format(groups[i-1].out)+' out  /  '+format(groups[i-1].incoming)+' in':format(total)+' '+o.units
    let hit=()=>0
    const pick=cursor(groups.length+1,o.emphasis,(x,y)=>hit(x,y),summary,{name:'Stop'})
    return (w,h)=>{
     const R=min(h*.375,w*.389),ox=w*.5,oy=h*.465,active=pick()-1
     const inner=R*(1-o.depth)-R*.017,u=inner*(1-o.bend)
     rect(0,0,w,h,paper)
     const vec=(a,r)=>[ox+cos(a)*r,oy+sin(a)*r]
     hit=(x,y)=>{
       const a=mod(atan2(y-oy,x-ox)-rad*o.angle,tau)+rad*o.angle
       const r=hypot(y-oy,x-ox)
       if(r<inner*.636||r>R*1.272)return 0
       return groups.findIndex(g=>a>=g.a&&a<=g.b)+1
     }
     for(const lit of [false,true])for(const f of flows){
       const focus=f.from===active||f.to===active
       if(focus!==lit)continue
       const [a,b]=f.fromSlot,[d,e]=f.toSlot
       const tipRadius=o.direction?inner-min(R*.051,(e-d)*inner*.563):inner
       ctx.beginPath();ctx.arc(ox,oy,inner,a,b)
       ctx.bezierCurveTo(...vec(b,u),...vec(d,u),...vec(d,tipRadius))
       if(o.direction){ctx.lineTo(...vec(.5*(d+e),inner));ctx.lineTo(...vec(e,tipRadius))}
       else ctx.arc(ox,oy,inner,d,e)
       ctx.bezierCurveTo(...vec(e,u),...vec(a,u),...vec(a,inner));ctx.closePath()
       const alpha=active<0?o.opacity:lit?.757:.083
       const fill=ctx.createLinearGradient(...vec(.5*(a+b),inner),...vec(.5*(d+e),inner))
       stops(fill,[[0,rgba(c(f.from),alpha)],[.613,rgba(c(f.from),alpha*.916)],[1,rgba(c(f.to),alpha)]])
       ctx.fillStyle=fill;ctx.fill()
       ink(rgba(paper,lit?.951:.646),.74)
     }
     for(let g of groups)if(g.total>0){
        const lit=g.i===active
        const a=(g.a+g.b)*.5,p=vec(a,R*1.102)
        arc(ox,oy,R-o.depth*R*.5,g.a,g.b,c(g.i),R*o.depth)
        if(lit)arc(ox,oy,R*1.022,g.a,g.b,o.ink,R*.008)
        ctx.save();ctx.translate(...p)
        const rot=a+PI*.5;ctx.rotate(rot+(cos(rot)<0?PI:0))
        txt(g.name,0,0,R*.084,o.ink,lit?646:503,'center',min(R*.903,R*(g.b-g.a)*.92))
        ctx.restore()
     }
     txt(summary(active+1),w*.5,h*.944,min(h*.035,w*.047),o.ink,533,'center',w*.867,smallFace)
    }
  }
}
