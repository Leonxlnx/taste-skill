// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "items": [
    {
      "src": "media/fluent-reef/dolphin.png",
      "name": "Dolphin",
      "shape": "diagonal",
      "size": 1.27
    },
    {
      "src": "media/fluent-reef/tropical-fish.png",
      "name": "Tropical fish",
      "shape": "wide",
      "size": 1.04
    },
    {
      "src": "media/fluent-reef/crab.png",
      "name": "Crab",
      "shape": "round",
      "size": 0.93
    },
    {
      "src": "media/fluent-reef/seal.png",
      "name": "Seal",
      "shape": "wide",
      "size": 1.07
    },
    {
      "src": "media/fluent-reef/blowfish.png",
      "name": "Blowfish",
      "shape": "round",
      "size": 0.82
    },
    {
      "src": "media/fluent-reef/lobster.png",
      "name": "Lobster",
      "shape": "tall",
      "size": 1.1
    },
    {
      "src": "media/fluent-reef/squid.png",
      "name": "Squid",
      "shape": "round",
      "size": 1.17
    },
    {
      "src": "media/fluent-reef/fish.png",
      "name": "Fish",
      "shape": "wide",
      "size": 1.03
    },
    {
      "src": "media/fluent-reef/shark.png",
      "name": "Shark",
      "shape": "wide",
      "size": 1.26
    },
    {
      "src": "media/fluent-reef/turtle.png",
      "name": "Turtle",
      "shape": "wide",
      "size": 0.93
    },
    {
      "src": "media/fluent-reef/octopus.png",
      "name": "Octopus",
      "shape": "round",
      "size": 1
    },
    {
      "src": "media/fluent-reef/shrimp.png",
      "name": "Shrimp",
      "shape": "round",
      "size": 1.19
    },
    {
      "src": "media/fluent-reef/spiral-shell.png",
      "name": "Spiral shell",
      "shape": "tall",
      "size": 0.88
    },
    {
      "src": "media/fluent-reef/jellyfish.png",
      "name": "Jellyfish",
      "shape": "tall",
      "size": 1
    }
  ],
  "paper": "#e9f2f8",
  "ink": "#152632",
  "title": "404",
  "label": "Replay the falling sea creatures",
  "weight": 720,
  "spacing": -0.05,
  "scale": 1,
  "seed": 47,
  "amount": 23,
  "gravity": 2.79,
  "friction": 0.59,
  "bounce": 0.32,
  "interval": 0.139,
  "rate": 1,
  "firstFrame": 1.324,
  "outline": 0.025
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
  const limits={"scale":[0.61,1.7,0.01],"seed":[0,4294967295,1],"weight":[200,900,10],"spacing":[-0.12,0.04,0.004],"amount":[1,44,1],"gravity":[0.6,6,0.05],"friction":[0.05,1,0.01],"bounce":[0,0.82,0.01],"interval":[0.065,0.39,0.002],"rate":[0.1,2.1,0.01],"firstFrame":[0,3,0.01],"outline":[0,0.16,0.005]}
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
  const host=element('div',root,'view-a-shower-of-decals-that-piles-up')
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

    const bank=values('items',65).map(s=>({...s,art:load(s)}))
    function die(s){
     if(s.decal)return s.decal
     const pic=s.art,dim=336,pad=dim*o.outline
     const tile=element('canvas');tile.width=tile.height=ceil(dim+2*pad)
     const p=tile.getContext('2d')
     if(pad>0){
       for(let j=0;j<20;j++)show(pic,pad+pad*cos(j*tau/20),pad+pad*sin(j*tau/20),dim,dim,'contain',.5,.5,p)
       p.globalCompositeOperation='source-in';p.fillStyle='#fffef9';p.fillRect(0,0,tile.width,tile.height)
       p.globalCompositeOperation='source-over'
     }
     show(pic,pad,pad,dim,dim,'contain',.5,.5,p)
     s.decal=tile;return tile
    }
    const hulls={round:[[0,0,.81]],wide:[[-.325,.066,.562],[.268,-.067,.618]],tall:[[0,-.31,.539],[0,.32,.615]],diagonal:[[-.319,.348,.448],[.166,-.169,.664]]}
    const {body,step,pile}=solver(o.bounce,o.friction)
    let rnd,clock=0,numBorn=0,targetCount=0,cost=0,S=1,X=1,Y=1,A=1,wallTest,active=true
    let prev='',hand=null,handX=0,handY=0
    const stepTime=1/112
    function init(staticShot){
     pile.length=0;hand=null;active=true;cost=0;numBorn=0;clock=0
     S=min(w,h);X=w/S;Y=h/S
     wallTest=binWalls(X,Y)
     rnd=random(o.seed)
     A=clamp(.104*o.scale,.038,min(.211,sqrt(.377*X*Y/max(1,o.amount)/PI)))
     targetCount=o.amount
     if(staticShot)for(let k=0;k<round(o.firstFrame/stepTime);k++)simulate()
    }
    function pull(b,dt){
     if(b===hand){
       b.dx=clamp((handX-b.x)*19,-3.23,3.23);b.dy=clamp((handY-b.y)*19,-3.23,3.23);b.spin*=.87
     }
    }
    function simulate(){
     clock+=stepTime
     if(numBorn<targetCount&&clock>numBorn*o.interval){
        const skin=bank[numBorn%bank.length],r=A*clamp(num(skin.size,1),.6,1.48)*(.93+rnd()*.15)
        const x=r+fract(.197+.618*numBorn+rnd()*.163)*(X-r*2)
        if(pile.some(b=>abs(b.x-x)<r+b.r&&b.y<r*.19&&abs(b.dy)<.1))targetCount=numBorn
        else{body(x,-r,r,hulls[skin.shape]||hulls.round,(rnd()-.5)*1.78,(rnd()-.5)*.81,.42+rnd()*.44,(rnd()-.5)*7.2,skin);numBorn++}
     }
     step(stepTime,o.gravity,wallTest,pull)
     if(!hand&&numBorn>=targetCount&&clock>targetCount*o.interval+.53){
       if(clock>targetCount*o.interval+6||pile.every(b=>abs(b.dy)+abs(b.dx)+abs(b.spin)*b.r<.022))active=false
     }
    }
    host.setAttribute('role','button');host.tabIndex=0;host.setAttribute('aria-label',o.label)
    function replay(){init(reduced);request()}
    on(host,'keydown',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();replay()}})
    on(host,'pointerdown',e=>{
     const [x,y]=point(e);handX=x/S;handY=y/S
     hand=pile.slice().reverse().find(b=>hypot(handX-b.x,handY-b.y)<b.bound)
     if(!hand){replay();return}
     active=true;clock=min(clock,targetCount*o.interval+.3);host.setPointerCapture?.(e.pointerId);request()
    })
    on(host,'pointermove',e=>{
     if(!hand)return
     const [x,y]=point(e);handX=clamp(x/S,hand.r,X-hand.r);handY=clamp(y/S,hand.r,Y-hand.r)
     if(reduced){hand.x=handX;hand.y=handY}
     request()
    })
    for(const type of ['pointerup','lostpointercapture','pointercancel'])on(host,type,()=>{if(hand){hand=null;active=true;clock=min(clock,targetCount*o.interval+.24);request()}})
    return(w,h,t,dt,ratio)=>{
     const dims=w+'x'+h
     if(prev!==dims){init(true);prev=dims}
     if(active&&!reduced){
       cost+=dt*o.rate
       while(cost>=stepTime){simulate();cost-=stepTime}
       if(active)animate()
     }
     rect(0,0,w,h,paper)
     txt(o.title,w*.488,h*.43,min(w*.48,h*.703),o.ink,o.weight,'center',w*.79,face,o.spacing)
     for(const b of pile){
       const image=b.skin.art
       if(!image?.naturalWidth)continue
       const D=b.r*S*2.087*(1+2*o.outline)
       ctx.save();ctx.translate(b.x*S,b.y*S);ctx.rotate(b.angle)
       ctx.drawImage(die(b.skin),-D*.5,-D*.5,D,D);ctx.restore()
     }
    }
  }
}
