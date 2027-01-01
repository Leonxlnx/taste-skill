// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Alpine negatives",
  "first": 5,
  "wrap": true,
  "swipe": 0.22,
  "duration": 1.03,
  "opened": true,
  "items": [
    {
      "name": "Green alpine slopes with cloud on the peaks",
      "src": "media/valley/hills.webp"
    },
    {
      "name": "Wooden hut and a fence below a dark fir forest in winter",
      "src": "media/valley/hut.webp"
    },
    {
      "name": "Alpine valley with a village on wooded slopes below snowy peaks",
      "src": "media/valley/village.webp"
    },
    {
      "name": "Alpine meadow with fir trees and a long valley of blue ridges",
      "src": "media/valley/trees.webp"
    },
    {
      "name": "Green slopes and boulders below snow-streaked mountains",
      "src": "media/valley/field.webp"
    },
    {
      "name": "Frosted pine forest on rolling hills under a blue sky",
      "src": "media/valley/frost.webp"
    },
    {
      "name": "Weathered red barn on a lakeshore below snowy peaks",
      "src": "media/valley/house.webp"
    },
    {
      "name": "Wooden boardwalk across a dry plain toward snowy mountains",
      "src": "media/valley/boardwalk.webp"
    },
    {
      "name": "Golden larches on a mountainside under a blue sky",
      "src": "media/valley/larches.webp"
    }
  ],
  "paper": "#f3f5f8",
  "ink": "#171823",
  "colors": [
    "#e3eff5"
  ],
  "size": 0.334,
  "aspect": 0.762,
  "arc": 0.58,
  "depth": 1.02,
  "lean": 53,
  "spacing": 0.26,
  "opening": 0.28,
  "radius": 0.04,
  "shine": 0.45,
  "wash": 0.71,
  "shadow": 0.34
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
  const limits={"first":[1,28,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"size":[0.18,0.56,0.001],"aspect":[0.56,2.1,0.01],"arc":[0.14,1.15,0.01],"depth":[0.12,1.58,0.01],"lean":[16,77,1],"spacing":[0.09,0.67,0.01],"opening":[0,0.67,0.01],"radius":[0,0.22,0.005],"shine":[0,0.95,0.005],"wash":[0,1,0.01],"shadow":[0,1,0.01]}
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
  const host=element('div',root,'view-an-open-arc-of-prints-closing-into-a-file')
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
    const imageCache=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(imageCache.has(src))return imageCache.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',()=>{announce();request()})
     imageCache.set(src,picture)
     picture.src=src
     return picture
    }
    function show(image,x,y,w,h,fit='cover',posX=.5,posY=.5,context=ctx){
     if(!(image?.naturalWidth&&image.naturalHeight&&w>0&&h>0))return false
     const iw=image.naturalWidth,ih=image.naturalHeight
     const k=(fit==='contain'?min:max)(w/iw,h/ih)
     const a=min(w/k,iw),b=min(h/k,ih)
     context.drawImage(image,(iw-a)*posX,(ih-b)*posY,a,b,x+(w-a*k)*posX,y+(h-b*k)*posY,a*k,b*k)
     return true
    }
    function corner(x,y,w,h,r=0,context=ctx){
     context.beginPath()
     if(r>0)context.roundRect(x,y,w,h,min(r,w*.5,h*.5))
     else context.rect(x,y,w,h)
    }
    function crop(image,x,y,w,h,r=0,fit='cover',posX=.5,posY=.5){
     if(!(w>0&&h>0))return
     ctx.save();corner(x,y,w,h,r);ctx.clip();show(image,x,y,w,h,fit,posX,posY);ctx.restore()
    }
    const items=values('items',28).map((s,i)=>({...s,art:load(s),i}))
    const N=items.length
    let now=clamp(round(o.first)-1,0,N-1),target=now,position=now,previous=now,down=null,dragged=false,progress=1
    const within=(i,n=N)=>mod(i+n/2,n)-n/2
    const offset=(i,v=position)=>o.wrap?within(i-v):i-v
    let hitAreas=[]
    function hit(i,x,y,W,H,rotation=0){
      if(!(W>0&&H>0))return
      const ca=cos(rotation),sa=sin(rotation)
      hitAreas.push([i,(a,b)=>abs((a-x)*ca+(b-y)*sa)<=W*.5&&abs((b-y)*ca-(a-x)*sa)<=H*.5])
    }
    function under(x,y){
     for(let i=hitAreas.length-1;i>=0;i--)if(hitAreas[i][1](x,y))return hitAreas[i][0]
     return -1
    }
    let published=null
    let opened=!!o.opened,lifted=Number(opened)
    function openItem(should){
     if(opened===should)return
     opened=should
     if(reduced)lifted=Number(should)
     announce()
     request()
    }
    function lift(dt){
     lifted=clamp(lifted+(opened?1:-1)*dt/o.duration)
     if(lifted!==Number(opened))animate()
     return smooth(0,1,lifted)
    }
    const unavailable='Image unavailable'
    const missing=s=>!s.art||s.art.complete&&!s.art.naturalWidth
    function announce(){
      const key=now+'/'+opened
      const changed=published!==null&&published!==key
      published=key
      host.setAttribute('aria-valuenow',String(now+1))
      host.setAttribute('aria-valuetext',(now+1)+' / '+N+' · '+String(items[now].name||'')+(missing(items[now])?' · '+unavailable:'')+(opened?' · Detail open':' · Overview'))
      if(changed)root.dispatchEvent(new win.CustomEvent('prints:change',{detail:{index:now,name:String(items[now].name||''),opened}}))
    }
    on(root,'prints:seek',e=>{
     const d=e.detail||{}
     if(Number.isFinite(d.index))seek(clamp(round(d.index),0,N-1))
     if(typeof d.opened==='boolean')openItem(d.opened)
    })
    function seek(k,exact=false){
     const step=round(k)
     const old=now
     now=o.wrap?mod(step,N):clamp(step,0,N-1)
     if(now!==old){previous=old;progress=reduced?1:0;announce()}
     target=o.wrap?(exact?step:position+within(now-position)):now
     if(reduced)position=target
     request()
    }
    function move(delta){seek(round(target)+delta,true)}
    function advance(dt){
     const ease=reduced?1:1-exp(-8*dt/o.duration)
     if(!down||!dragged)position=lerp(position,target,ease)
     progress=reduced?1:clamp(progress+dt/o.duration)
     if((!down&&abs(position-target)>.00025)||progress<1)animate()
     else if(!down){position=now;target=now}
     hitAreas=[]
     return smooth(0,1,progress)
    }
    host.tabIndex=0
    host.style.cursor='pointer'
    host.style.touchAction='pan-y'
    host.setAttribute('role','slider')
    host.setAttribute('aria-keyshortcuts','Enter Escape')
    host.setAttribute('aria-label',o.label||'Gallery')
    host.setAttribute('aria-valuemin','1');host.setAttribute('aria-valuemax',String(N))
    announce()
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     if(e.key==='Enter'||e.key==='Escape'){openItem(e.key==='Enter'&&!opened);e.preventDefault();return}
     if(e.key==='End'||e.key==='Home')seek(e.key==='Home'?0:N-1)
     else if(e.key==='ArrowRight'||e.key==='ArrowUp'||e.key===' ')move(1)
     else if(e.key==='ArrowLeft'||e.key==='ArrowDown')move(-1)
     else return
     e.preventDefault()
    })
    on(host,'pointerdown',e=>{
     if(e.button!==0||down)return
     const [x,y]=point(e)
     down={p:e.pointerId,x,y,pos:position}
     dragged=false
     host.setPointerCapture(e.pointerId)
    })
    on(host,'pointermove',e=>{
     if(!down||down.p!==e.pointerId)return
     const [x,y]=point(e),dx=x-down.x
     if(!dragged&&abs(dx)<6)return
     dragged=true;host.style.cursor='grabbing'
     const v=down.pos-dx/max(54,w*o.swipe)
     position=o.wrap?v:clamp(v,0,N-1)
     seek(round(position),true)
     if(!reduced)position=o.wrap?v:clamp(v,0,N-1)
     request()
    })
    on(host,'pointerup',e=>{
     if(!down||down.p!==e.pointerId)return
     const [x,y]=point(e)
     down=null;host.style.cursor='pointer'
     if(dragged)seek(round(position),true)
     else{
       const i=under(x,y)
       if(i>=0){openItem(!opened||i!==now);seek(i)}
       else openItem(false)
     }
    })
    on(host,'lostpointercapture',e=>{if(down&&down.p===e.pointerId){down=null;host.style.cursor='pointer';seek(round(position),true)}})

    const plates=new Map()
    function thumbnail(s){
     if(!s.art?.naturalWidth)return null
     if(plates.has(s.i))return plates.get(s.i)
     const p=element('canvas'),g=p.getContext('2d')
     p.width=680;p.height=round(680/o.aspect)
     const R=680*o.radius
     corner(0,0,p.width,p.height,R,g);g.clip()
     show(s.art,0,0,p.width,p.height,'cover',.5,.5,g)
     const gloss=stops(g.createLinearGradient(0,0,p.width*.96,p.height),[[0,rgba(c(0),.24*o.shine)],[.38,rgba(c(0),.04*o.shine)],[.64,rgba(c(0),.64*o.shine)],[1,rgba(c(0),0)]])
     g.fillStyle=gloss;g.fillRect(0,0,p.width,p.height)
     corner(2,2,p.width-4,p.height-4,R,g);g.lineWidth=4;g.strokeStyle=rgba(c(0),o.wash);g.stroke()
     plates.set(s.i,p);return p
    }
    return(w,h,t,dt)=>{
     advance(dt)
     const z=lift(dt),A=min(h*o.aspect*.705,w*max(o.size,w<h?.58:.1)),B=A/o.aspect
     const S=items.map(s=>({...s,k:offset(s.i)})).sort((a,b)=>a.k-b.k)
     rect(0,0,w,h,paper)
     for(const s of S){
        const k=s.k,j=abs(k),phi=clamp(o.arc*k*.45,-1.44,1.44)
        const flat=k*(1.042-.076*abs(phi))
        const packed=k*o.spacing+o.opening*clamp(k,-1,1)*.84
        const X=w*.5+A*lerp(flat,packed,z)-A*z*.112
        const Y=h*.5+B*lerp(.43*(1-cos(phi))-.063,.011*k,z)
        const sn=sin(lerp(phi*.71,o.lean*rad,z)),L=lerp(1/(1+abs(phi)*.33),1/(1+.08*j),z)
        const U=A*L*sqrt(max(.01,1-sn*sn)),V=B*L
        const skew=.233*sn*o.depth
        const alpha=1-smooth(max(N*.5-.8,1.8),max(N*.5,2.4),j)
        if(alpha<=0)continue
        ctx.save();ctx.globalAlpha=alpha
        ctx.translate(X,Y);ctx.transform(1,skew,0,1,0,0)
        ctx.rotate(lerp(phi*.745,0,z))
        const p=thumbnail(s)
        if(p){
           ctx.shadowBlur=min(U,V)*.052*ratio;ctx.shadowColor=rgba(o.ink,o.shadow);ctx.shadowOffsetX=-4*ratio;ctx.shadowOffsetY=3*ratio
           ctx.drawImage(p,-U*.5,-V*.5,U,V)
           ctx.shadowColor='transparent'
           const fade=z*min(.52,j*.131)*o.wash/.71
           rect(-U*.5,-V*.5,U,V,rgba(c(0),fade),U*o.radius)
        }else if(s.i===now&&missing(s)){
           rect(-U*.5,-V*.5,U,V,c(0),U*o.radius,rgba(o.ink,.25),.8)
           cap(unavailable,0,0,clamp(U*.059,11,16),o.ink,'center',U*.72)
        }
        ctx.restore();hit(s.i,X,Y,U,V,lerp(phi*.745,0,z))
     }
    }
  }
}
