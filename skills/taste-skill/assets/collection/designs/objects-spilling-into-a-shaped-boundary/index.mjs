// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "frame": {
    "src": "media/frames/iphone-15-pro.webp",
    "aspect": 0.48824,
    "x": 0.05422,
    "y": 0.02353,
    "width": 0.88855,
    "height": 0.94265,
    "radius": 0.05
  },
  "image": "media/scenes/shoal.webp",
  "paper": "#f8f6f0",
  "colors": [
    "#164cea",
    "#658efc"
  ],
  "title": "Drop the aquarium pieces again",
  "focusX": 0.496,
  "focusY": 0.32,
  "items": [
    {
      "name": "Squid",
      "src": "media/fluent-reef/squid.png",
      "size": 0.92
    },
    {
      "name": "Shark",
      "src": "media/fluent-reef/shark.png",
      "size": 1.3
    },
    {
      "name": "Crab",
      "src": "media/fluent-reef/crab.png",
      "size": 1
    },
    {
      "name": "Dolphin",
      "src": "media/fluent-reef/dolphin.png",
      "size": 0.97
    },
    {
      "name": "Fish",
      "src": "media/fluent-reef/fish.png",
      "size": 0.92
    },
    {
      "name": "Blowfish",
      "src": "media/fluent-reef/blowfish.png",
      "size": 0.784
    },
    {
      "name": "Seal",
      "src": "media/fluent-reef/seal.png",
      "size": 1.22
    },
    {
      "name": "Jellyfish",
      "src": "media/fluent-reef/jellyfish.png",
      "size": 0.91
    },
    {
      "name": "Octopus",
      "src": "media/fluent-reef/octopus.png",
      "size": 0.92
    },
    {
      "name": "Turtle",
      "src": "media/fluent-reef/turtle.png",
      "size": 1.23
    },
    {
      "name": "Shrimp",
      "src": "media/fluent-reef/shrimp.png",
      "size": 0.87
    }
  ],
  "pieces": 17,
  "depth": 0.287,
  "shoulder": 0.385,
  "clearance": 0.196,
  "location": 0.5,
  "height": 0.537,
  "spread": 1.04,
  "bounce": 0.453,
  "friction": 0.57,
  "gravity": 3.817,
  "diameter": 0.147,
  "density": 0.267,
  "seed": 4,
  "rest": true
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
// A body consists of one or more circles attached to a shared center of mass.
// All distances and velocities use the shorter side of the viewport as one unit.
function solver(restitution,friction){
 const pile=[]
 function body(x,y,r,parts,angle,dx,dy,spin,skin){
   const outline=parts.map(([u,v,f])=>({u:u*r,v:v*r,r:f*r,x:0,y:0}))
   const b={x,y,r,outline,angle,dx,dy,spin,skin,im:1/(r*r),ii:2/r**4,bound:max(...outline.map(p=>hypot(p.u,p.v)+p.r))}
   pile.push(b);return b
 }
 function local(b){
   const a=cos(b.angle),s=sin(b.angle)
   for(const p of b.outline){
     p.x=b.x+a*p.u-s*p.v;p.y=b.y+s*p.u+a*p.v
   }
 }
 function contact(a,b,x,y,nx,ny,d){
   if(!(d>0))return
   const x0=x-a.x,y0=y-a.y,x1=b?x-b.x:0,y1=b?y-b.y:0
   const ra=x0*ny-y0*nx,rb=x1*ny-y1*nx
   const m=a.im+(b?b.im:0)
   const shove=.68*max(0,d-.00018)/m
   a.x+=nx*shove*a.im;a.y+=ny*shove*a.im
   if(b){b.x-=nx*shove*b.im;b.y-=ny*shove*b.im}
   const dx=a.dx-y0*a.spin-(b?b.dx-y1*b.spin:0),dy=a.dy+x0*a.spin-(b?b.dy+x1*b.spin:0)
   const rel=dx*nx+dy*ny
   if(rel>=0)return
   const impulse=-rel*(1+(rel<-.28?restitution:0))/(m+ra*ra*a.ii+(b?rb*rb*b.ii:0))
   const ta=x0*nx+y0*ny,tb=x1*nx+y1*ny
   const f=clamp((dx*ny-dy*nx)/(m+ta*ta*a.ii+(b?tb*tb*b.ii:0)),-friction*impulse,friction*impulse)
   const ix=impulse*nx-f*ny,iy=impulse*ny+f*nx
   a.dx+=ix*a.im;a.dy+=iy*a.im;a.spin+=(x0*iy-y0*ix)*a.ii
   if(b){b.dx-=ix*b.im;b.dy-=iy*b.im;b.spin-=(x1*iy-y1*ix)*b.ii}
 }
 function step(dt,gravity,walls,apply,iterations=5){
   for(const b of pile){
     b.dx*=.994;b.dy=b.dy*.999+gravity*dt;b.spin*=.988
     if(apply)apply(b,dt)
     b.x+=clamp(b.dx,-4,4)*dt;b.y+=clamp(b.dy,-4,4)*dt;b.angle+=clamp(b.spin,-17,17)*dt
   }
   for(let loop=0;loop<iterations;loop++){
     for(const a of pile){
       local(a)
       for(const p of a.outline)walls(a,p,contact)
     }
     for(let i=0;i<pile.length-1;i++){
       const a=pile[i]
       for(let j=i+1;j<pile.length;j++){
         const b=pile[j],dx=a.x-b.x,dy=a.y-b.y,R=a.bound+b.bound
         if(abs(dx)>R||abs(dy)>R||dx*dx+dy*dy>R*R)continue
         for(const p of a.outline)for(const q of b.outline){
           const u=p.x-q.x,v=p.y-q.y,r=p.r+q.r
           if(u*u+v*v>=r*r)continue
           const d=sqrt(u*u+v*v),nx=d>1e-8?u/d:0,ny=d>1e-8?v/d:-1
           contact(a,b,p.x-p.r*nx,p.y-p.r*ny,nx,ny,r-d)
         }
       }
     }
   }
 }
 return {body,pile,step}
}
function binWalls(W,H){
 return (a,p,contact)=>{
   if(p.x<p.r)contact(a,null,0,p.y,1,0,p.r-p.x)
   if(p.x+p.r>W)contact(a,null,W,p.y,-1,0,p.r+p.x-W)
   if(p.y+p.r>H)contact(a,null,p.x,H,0,-1,p.r+p.y-H)
 }
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"seed":[0,4294967295,1],"pieces":[1,47,1],"depth":[0.04,0.446,0.005],"shoulder":[0.182,0.546,0.005],"clearance":[0.06,0.512,0.001],"location":[0.15,0.85,0.005],"height":[0.217,0.753,0.005],"spread":[0.538,1.73,0.005],"bounce":[0.01,0.92,0.005],"friction":[0.05,1,0.005],"gravity":[0.91,7,0.01],"diameter":[0.041,0.22,0.002],"density":[0,0.59,0.002],"focusX":[0,1,0.005],"focusY":[0,1,0.005]}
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
  const host=element('div',root,'view-objects-spilling-into-a-shaped-boundary')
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
     on(picture,'load',request);on(picture,'error',request)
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
    // The glass is a second image. Its mask is expressed in frame coordinates.
    function handset(frame){
     const caseArt=load(frame.src)
     const aspect=clamp(num(frame.aspect,.51),.21,3.8)
     return {aspect,paint(art,X,Y,A,B,settings={}){
       const {focusX=.5,focusY=.5,shade=.25,glare=.119,spin=0}=settings
       if(!A||!B)return
       const x=-A*.5,y=-B*.5
       const sw=A*clamp(num(frame.width,.936)),sh=B*clamp(num(frame.height,.964))
       const sx=x+A*clamp(num(frame.x,.032)),sy=y+B*clamp(num(frame.y,.018))
       const r=B*clamp(num(frame.radius,.065),0,.41)
       ctx.save();ctx.translate(X,Y);ctx.rotate(spin)
       ctx.shadowBlur=min(68,ratio*min(A,B)*.079);ctx.shadowOffsetY=min(82,ratio*B*.026);ctx.shadowColor=rgba('#040414',shade)
       rect(sx,sy,sw,sh,'#141516',r)
       ctx.shadowColor='transparent'
       ctx.save();corner(sx,sy,sw,sh,r);ctx.clip()
       show(art,sx,sy,sw,sh,'cover',focusX,focusY)
       if(glare>0){
         const glow=stops(ctx.createLinearGradient(x,y,-x,-y),[[0,rgba('#ffffff',glare)],[.387,rgba('#ffffff',glare*.457)],[.399,rgba('#ffffff',0)],[1,rgba('#101020',glare*.43)]])
         rect(sx,sy,sw,sh,glow)
       }
       ctx.restore()
       show(caseArt,x,y,A,B,'contain')
       ctx.restore()
     }}
    }

    const icons=values('items',55).map(s=>({...s,art:load(s)}))
    const frame=handset(o.frame),art=load(o.image)
    const {body,step,pile}=solver(o.bounce,o.friction)
    let X=1,Y=1,wall,center=0,base=0,A=0,B=0,S=1,rng,elapsed=0,remainder=0,live=false,key='',amount=0
    host.setAttribute('role','button');host.tabIndex=0;host.setAttribute('aria-label',o.title)
    function ground(x){
     const t=abs(x-center)
     const crest=.032*cos(8.755*(x-center))-.026*sin(14*x)
     const edge=smooth(.489*A,.621*A+o.clearance*o.spread,t)
     return Y*lerp(1-o.shoulder+o.depth,1-o.shoulder+crest,edge)
    }
    function walls(b,p,hit){
     wall(b,p,hit)
     const depth=ground(p.x),grad=(ground(p.x+.0002)-ground(p.x-.0002))/.0004
     const norm=hypot(1,grad)
     if(p.y+p.r>depth)hit(b,null,p.x,depth,grad/norm,-1/norm,(p.y+p.r-depth)/norm)
     const left=center-A*.493,right=center+A*.493
     const L=clamp(p.x,left,right),T=clamp(p.y,base-B,base),dx=p.x-L,dy=p.y-T,n=hypot(dx,dy)
     if(n>1e-6&&n<p.r)hit(b,null,L,T,dx/n,dy/n,p.r-n)
    }
    function add(){
     const s=icons[amount%icons.length],r=o.diameter*clamp(num(s.size,1),.29,1.45)*.5
     const right=amount%2===0,edge=center+(right?1:-1)*A*.53
     const x=right?lerp(edge,X-r,rng()):lerp(r,edge,rng())
     body(clamp(x,r,X-r),-r*1.41,r,[[0,0,.883]],(rng()-.5)*.81,rng()*.114-.057,.621,(rng()-.5)*3.49,s);amount++
    }
    const tick=1/96
    function run(){
     elapsed+=tick
     if(amount<o.pieces&&elapsed>=amount*.041)add()
     step(tick,o.gravity,walls,(b)=>{
        b.spin-=b.angle*.423*tick
        if(b.y>ground(b.x)-b.r*1.3){b.spin*=.889;b.dx*=.982}
     },4)
     if(elapsed>o.pieces*.041+2.7)live=false
    }
    function reset(fast){
     rng=random(o.seed);pile.length=0;amount=elapsed=remainder=0;live=true
     if(fast||reduced){for(let i=0;i<397&&live;i++)run();live=false}
    }
    const replay=()=>{reset(false);request()}
    on(host,'click',replay)
    on(host,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();replay()}})
    return(w,h,t,dt,ratio)=>{
     const dims=w+':'+h
     if(key!==dims){
       key=dims;S=min(h,w);X=w/S;Y=h/S
       B=o.height*Y;A=B*frame.aspect;center=o.location*X
       base=min(.985*Y,ground(center)+.084*B)
       wall=binWalls(X,Y);reset(o.rest)
     }
     if(live){
       if(reduced)reset(true)
       else {remainder+=dt;while(remainder>=tick&&live){run();remainder-=tick};if(live)animate()}
     }
     rect(0,0,w,h,paper)
     const boundary=new Path2D()
     boundary.moveTo(0,h)
     for(let i=0;i<=320;i++){const u=i/320;boundary.lineTo(u*w,S*ground(u*X))}
     boundary.lineTo(w,h);boundary.closePath()
     ctx.fillStyle=stops(ctx.createLinearGradient(0,h*.56,0,h),[c(1),c(0)]);ctx.fill(boundary)
     frame.paint(art,center*S,(base-B*.5)*S,A*S,B*S,{focusX:o.focusX,focusY:o.focusY,shade:.317})
     ctx.save();ctx.clip(boundary)
     for(const b of pile){
       const x=b.x*S,y=S*ground(b.x),D=b.r*S
       const near=clamp(1-(y-b.y*S-D)/(D*2.7))
       ctx.save();ctx.translate(x+D*.186,y);ctx.scale(D*1.751,D*.447)
       circle(ctx,0,0,1,stops(ctx.createRadialGradient(0,0,0,0,0,1),[rgba('#060612',o.density*near),rgba('#060612',0)]));ctx.restore()
     }
     ctx.restore()
     for(const b of pile){
       const d=b.r*S*2.153
       ctx.save();ctx.translate(b.x*S,b.y*S);ctx.rotate(b.angle)
       show(b.skin.art,-d*.5,-d*.5,d,d,'contain');ctx.restore()
     }
    }
  }
}
