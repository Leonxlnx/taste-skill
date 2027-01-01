// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f3f5ef",
  "ink": "#182a26",
  "colors": [
    "#214034",
    "#eb7130",
    "#94ad3d",
    "#398b90",
    "#c3d5ad"
  ],
  "unit": "ha",
  "category": "Land use",
  "angle": -76,
  "reach": 0.197,
  "hole": 0.465,
  "spacing": 1.55,
  "active": 2,
  "places": [
    {
      "name": "Woodland",
      "measure": 315
    },
    {
      "name": "Meadow",
      "measure": 167
    },
    {
      "name": "Crops",
      "measure": 138
    },
    {
      "name": "Water",
      "measure": 60
    },
    {
      "name": "Paths",
      "measure": 40
    }
  ],
  "precision": 1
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
  const limits={"angle":[-180,180,1],"reach":[0,0.48,0.002],"hole":[0.18,0.82,0.001],"spacing":[0,8,0.01],"active":[1,20,1],"precision":[0,3,1]}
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
  const host=element('div',root,'view-share-ring-with-a-movable-outer-edge')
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
    const groups=values('places',18),sum=groups.reduce((s,p)=>s+max(0,num(p.measure)),0)
    let start=0,rails=[],cx,cy,radius
    const pieces=groups.map((g,i)=>{
     const v=max(0,num(g.measure)),s=sum?v/sum:0,a=start,b=start+=s*tau
     return {a,b,value:v,name:g.name,pct:100*s,i,phi:(a+b)*.5+o.angle*rad}
    })
    const pick=cursor(groups.length,o.active-1,(x,y)=>{
     const label=rails.find(p=>abs(y-p.Y)<p.slop&&abs(x-p.X)<p.width)
     if(label)return label.i
     const r=hypot(x-cx,y-cy)
     if(r>radius*(1+o.reach)+6||r<radius*o.hole)return -1
     const a=mod(atan2(y-cy,x-cx)-o.angle*rad,tau)
     return pieces.findIndex(p=>a>=p.a&&a<p.b)
    },i=>pieces[i].name+' '+format(pieces[i].pct,o.precision)+' percent',{name:o.category})
    const pops=pieces.map(p=>Number(p.i===pick()))
    return (w,h,t,dt)=>{
     rect(0,0,w,h,paper);rails=[]
     const stack=w<h*1.35,H=stack?h*.605:h,W=stack?w:w*.607,u=min(W,H)
     cx=W*.5;cy=H*.49;radius=min(H*.324,W*.214)*1.17/(1+o.reach)
     const R=radius,I=R*o.hole,sz=clamp(u*.033,10,19)
     arc(cx,cy,(R+I)/2,0,tau,mix(paper,o.ink,.09),R-I)
     for(const p of pieces){
       const z=p.i===pick()?1:0
       pops[p.i]=reduced?z:lerp(pops[p.i],z,1-exp(-dt*17))
       if(abs(pops[p.i]-z)>.002)animate()
       const count=p.b-p.a,space=min(count*.22,o.spacing*.5*rad)
       const a=p.a+o.angle*rad+space,b=p.b+o.angle*rad-space
       if(count<=0)continue
       ctx.beginPath();ctx.arc(cx,cy,R*(1+o.reach*pops[p.i]),a,b)
       ctx.arc(cx,cy,I,b,a,true);ctx.closePath();ctx.fillStyle=c(p.i);ctx.fill()
     }
     for(let side of [-1,1]){
        const l=pieces.filter(p=>Math.sign(cos(p.phi))===side).sort((a,b)=>sin(a.phi)-sin(b.phi))
        const step=min(sz*1.61,.76*H/max(1,l.length)),pad=H*.105
        let y=pad-step
        for(let i=0;i<l.length;i++){
           const p=l[i],ax=cos(p.phi),ay=sin(p.phi),A=p.i===pick(),x=cx+side*W*(W<461?.277:.305)
           y=clamp(cy+ay*R*1.18,y+step,H-pad-(l.length-i-1)*step)
           const end=x+side*sz*.48
           const color=A?o.ink:mix(o.ink,paper,.2)
           const edge=R*(1+o.reach*pops[p.i])
           poly([[cx+ax*edge,cy+ay*edge],[cx+ax*R*(1+o.reach+.063),cy+ay*R*(1+o.reach+.063)],[x-side*sz*.55,y],[x,y]],'',rgba(o.ink,A?.8:.33),A?1.35:.85)
           circle(ctx,x,y,A?3.5:2.4,c(p.i))
           txt(p.name,end,y,min(.75*step,sz),color,A?635:450,side<0?'right':'left',W*(W<461?.191:.153))
           rails.push({X:x+side*W*.078,Y:y,i:p.i,width:W*.105,slop:step*.51})
        }
     }
     const g=pieces[pick()],X=stack?w/2:w*.659,Y=stack?h*.751:h*.485,align=stack?'center':'left'
     const size=stack?min(h*.13,w*.178):min(h*.183,w*.08)
     cap(o.category.toUpperCase(),X,Y-size*.94,size*.192,mix(o.ink,paper,.26),align,w*.29)
     txt(format(g.pct,o.precision)+'%',X,Y,size,o.ink,510,align,stack?w*.77:w*.312,face,-.068)
     const label=g.name+' · '+readingFormat.format(g.value)+' '+o.unit
     txt(label,X,Y+size*.87,size*.366,o.ink,470,align,stack?w*.85:w*.304)
    }
  }
}
