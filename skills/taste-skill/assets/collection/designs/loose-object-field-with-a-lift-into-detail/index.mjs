// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "label": "Iznik dishes",
  "first": 5,
  "wrap": true,
  "swipe": 0.22,
  "duration": 0.64,
  "opened": false,
  "paper": "#e9e9df",
  "ink": "#201d19",
  "colors": [
    "#d4d8c8"
  ],
  "items": [
    {
      "src": "media/ceramics/met-452297.webp",
      "name": "Blue blossom",
      "x": 0.515,
      "y": 0.5054,
      "radius": 0.419,
      "size": 1.2
    },
    {
      "src": "media/ceramics/met-446649.webp",
      "name": "Aster",
      "x": 0.51,
      "y": 0.4921,
      "radius": 0.419,
      "size": 0.88
    },
    {
      "src": "media/ceramics/met-451065.webp",
      "name": "Wild tulip",
      "x": 0.485,
      "y": 0.4975,
      "radius": 0.445,
      "size": 1.05
    },
    {
      "src": "media/ceramics/met-446657.webp",
      "name": "Two cypresses",
      "x": 0.505,
      "y": 0.4897,
      "radius": 0.445,
      "size": 0.74
    },
    {
      "src": "media/ceramics/met-444886.webp",
      "name": "Marigold",
      "x": 0.505,
      "y": 0.4794,
      "radius": 0.415,
      "size": 1.3
    },
    {
      "src": "media/ceramics/met-452208.webp",
      "name": "Rosette",
      "x": 0.505,
      "y": 0.4844,
      "radius": 0.424,
      "size": 0.8
    },
    {
      "src": "media/ceramics/met-444878.webp",
      "name": "Carnation",
      "x": 0.515,
      "y": 0.5053,
      "radius": 0.425,
      "size": 0.93
    },
    {
      "src": "media/ceramics/met-446538.webp",
      "name": "Ivy",
      "x": 0.515,
      "y": 0.5126,
      "radius": 0.435,
      "size": 1.09
    },
    {
      "src": "media/ceramics/met-446648.webp",
      "name": "Ottoman blue",
      "x": 0.5,
      "y": 0.4607,
      "radius": 0.39,
      "size": 0.92
    }
  ],
  "size": 1.04,
  "scatter": 0.5,
  "shadow": 0.86,
  "detail": 0.72,
  "pane": 0.55,
  "rotation": 13,
  "seed": 41,
  "fontWeight": 520,
  "clearWidth": 0,
  "clearHeight": 0,
  "openText": "Detail open",
  "overviewText": "Overview",
  "gather": false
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
  const limits={"seed":[0,4294967295,1],"first":[1,30,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"size":[0.34,1.42,0.01],"scatter":[0,1.4,0.01],"shadow":[0,2,0.02],"detail":[0.42,0.88,0.01],"pane":[0.36,0.72,0.01],"rotation":[0,90,1],"fontWeight":[100,900,5],"clearWidth":[0,0.98,0.01],"clearHeight":[0,0.98,0.01]}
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
  const host=element('div',root,'view-loose-object-field-with-a-lift-into-detail')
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
      try{doc.fonts?.load(o.fontWeight+' 16px '+f).then(request,()=>{})}catch{}
    }
    const imageCache=new Map(),decoded=new WeakSet()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(imageCache.has(src))return imageCache.get(src)
     const supplied=typeof o.resolveImage==='function'?o.resolveImage(src):undefined
     if(supplied?.naturalWidth&&supplied?.naturalHeight){
       imageCache.set(src,supplied)
       decoded.add(supplied)
       return supplied
     }
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     // Painting the first response must not synchronously decode the whole set.
     on(picture,'load',async()=>{
       try{await picture.decode()}catch{}
       if(alive&&picture.naturalWidth){decoded.add(picture);request()}
     })
     on(picture,'error',()=>{announce();request()})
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
    const items=values('items',30).map((s,i)=>({...s,art:load(s),i}))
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
      host.dispatchEvent(new CustomEvent("field:change",{bubbles:true,detail:{index:now,name:String(items[now].name||""),open:opened}}))
      host.setAttribute('aria-valuenow',String(now+1))
      host.setAttribute('aria-valuetext',(now+1)+' / '+N+' · '+String(items[now].name||'')+(missing(items[now])?' · '+unavailable:'')+ ' · '+(opened?o.openText:o.overviewText))
    }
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
    on(root,"field:seek",e=>{
     if(Number.isFinite(e.detail?.index))seek(e.detail.index)
     if(typeof e.detail?.open==="boolean")openItem(e.detail.open)
    })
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
       if(i>=0){const toggle=!opened||i!==now;seek(i);openItem(toggle)}
       else openItem(false)
     }
    })
    on(host,'lostpointercapture',e=>{if(down&&down.p===e.pointerId){down=null;host.style.cursor='pointer';seek(round(position),true)}})
    function tile(s,x,y,R,a,shadow){
     if(!decoded.has(s.art))return
     const I=s.art, W=I.naturalWidth,H=I.naturalHeight
     ctx.save();ctx.translate(x,y);ctx.rotate(a)
     if(num(s.radius)>0){
       const zoom=R/(W*max(.01,num(s.radius)))
       ctx.save();ctx.shadowBlur=min(68,shadow*ratio*R*.28);ctx.shadowOffsetX=R*.028*shadow*ratio;ctx.shadowOffsetY=R*.146*shadow*ratio;ctx.shadowColor=rgba(o.ink,.31)
       circle(ctx,0,0,R,o.ink);ctx.restore()
       ctx.beginPath();ctx.arc(0,0,R,0,tau);ctx.clip()
       ctx.drawImage(I,-clamp(num(s.x,.5))*W*zoom,-clamp(num(s.y,.5))*H*zoom,W*zoom,H*zoom)
     }else{
       ctx.shadowBlur=min(68,shadow*ratio*R*.15);ctx.shadowOffsetY=R*.15*shadow*ratio;ctx.shadowColor=rgba(o.ink,.25)
       show(I,-R,-R,2*R,2*R,'contain')
     }
     ctx.restore()
    }
    let places,hash,blankW=o.clearWidth,blankH=o.clearHeight
    on(root,"field:reserve",e=>{
     const {width,height}=e.detail||{}
     if(!Number.isFinite(width)||!Number.isFinite(height))return
     blankW=width;blankH=height;hash='';request()
    })
    function plan(w,h){
     const rand=random(o.seed),cols=clamp(round(sqrt(N*w/h)),1,N),rows=ceil(N/cols)
     const A=w/cols,B=h/rows
     const P=items.map((s,i)=>{
       const j=floor(i/cols),n=min(cols,N-j*cols)
       const x=(i%cols+.5)*w/n,y=(j+.5)*B
       return {i,x:x+(rand()-.5)*A*o.scatter,y:y+(rand()-.5)*B*o.scatter,r:min(A,B)*.389*o.size*clamp(num(s.size,1),.2,2),a:(rand()*2-1)*o.rotation*rad}
     })
     const blankX=w*clamp(blankW,0,.98)*.5,blankY=h*clamp(blankH,0,.98)*.5
     if(blankX>0&&blankY>0){
       // Walk the perimeter by diameter. This keeps small samples between larger ones.
       const run=P.reduce((v,p)=>v+p.r,0),d=2*(w+h)
       let prev=0
       for(const p of P){
         const u=mod((prev+p.r/2)/run+.026+(rand()-.5)*.021*o.scatter,1)*d
         prev+=p.r
         const edge=.63+(rand()-.42)*o.scatter
         const x=u<w?u:u<w+h?w-p.r*edge:u<2*w+h?2*w+h-u:p.r*edge
         const y=u<w?p.r*edge:u<w+h?u-w:u<2*w+h?h-p.r*edge:d-u
         p.x=x;p.y=y
       }
       function fit(p){
         const dx=p.x-w*.5,dy=p.y-h*.5
         const ax=abs(dx)-blankX,ay=abs(dy)-blankY
         const dist=hypot(max(0,ax),max(0,ay))
         // Push outward along the shortest vector to the text box.
         if(dist<p.r){
           if(ax>0&&ay>0){
             const q=p.r/max(dist,.0001)-1
             p.x+=Math.sign(dx)*q*ax;p.y+=Math.sign(dy)*q*ay
           }else if(ax>ay)p.x=w*.5+(dx<0?-1:1)*(blankX+p.r)
           else p.y=h*.5+(dy<0?-1:1)*(blankY+p.r)
         }
         p.x=clamp(p.x,0,w)
         p.y=clamp(p.y,0,h)
         p.r=min(p.r,hypot(max(0,abs(p.x-w*.5)-blankX),max(0,abs(p.y-h*.5)-blankY)))
       }
       for(const p of P)fit(p)
       for(let z=0;z<33;z++){
         for(const p of P)for(const v of P){
           if(v.i>=p.i)break
           const x=p.x-v.x,y=p.y-v.y,distance=max(.001,hypot(x,y)),m=(p.r+v.r)*1.047
           if(distance<m){
             const q=(m/distance-1)*.49
             p.x+=x*q;p.y+=y*q;v.x-=x*q;v.y-=y*q
           }
         }
         for(const p of P)fit(p)
       }
       return P
     }
     for(let z=0;z<33;z++){
       for(const s of P){
         for(const v of P){
           if(v.i>=s.i)break
           const x=s.x-v.x,y=s.y-v.y,d=max(.001,hypot(x,y)),m=(s.r+v.r)*1.12
           if(d<m){
             const q=(m/d-1)*.43
             s.x+=x*q;s.y+=y*q;v.x-=x*q;v.y-=y*q
           }
         }
         s.x=clamp(s.x,s.r*.43,w-s.r*.43);s.y=clamp(s.y,s.r*.46,h-s.r*.46)
       }
     }
     return P
    }
    return(w,h,t,dt)=>{
     const v=advance(dt),open=lift(dt)
     if(hash!==w+' '+h){hash=w+' '+h;places=plan(w,h)}
     const top=w<h*1.12,W=top?w:w*o.pane,H=top?h*o.pane:h
     rect(0,0,w,h,paper)
     // Optional index alongside the lifted part. Entries hidden behind an
     // opaque enlargement would otherwise be unreachable on a small screen.
     function spare(s,active){
       if(!o.gather||open===0||active===s.i||N<2)return s
       const a=top?w:w-W,b=top?h-H:h,n=N-1
       const cols=n<=3?(top?n:1):clamp(round(sqrt(n*a/b)),1,n)
       const rows=ceil(n/cols),slot=s.i-(s.i>active?1:0)
       const j=floor(slot/cols),i=slot%cols,count=min(cols,n-j*cols)
       const dw=a/count,dh=b/rows
       const r=.427*min(dw,dh)*clamp(o.size*sqrt(num(items[s.i].size,1)),.6,1.08)
       const drift=o.scatter*clamp(num(items[s.i].size,1),.2,1.2)
       const x=(top?0:W)+dw*(.5+i)+(i%2===0?1:-1)*.075*drift*max(0,dw-r*2)
       const y=(top?H:0)+dh*(.5+j)+(j%2===0?-1:1)*.075*drift*max(0,dh-r*2)
       return {...s,x:lerp(s.x,x,open),y:lerp(s.y,y,open),r:lerp(s.r,r,open)}
     }
     function reach(s){
       const b=spare(s,now)
       if(!o.gather||v===1||previous===now)return b
       const a=spare(s,previous)
       return {...s,x:lerp(a.x,b.x,v),y:lerp(a.y,b.y,v),r:lerp(a.r,b.r,v)}
     }
     for(const tile0 of places){
       const s=reach(tile0)
       if(s.i===now||s.i===previous&&v<1&&previous!==now)continue
       tile(items[s.i],s.x,s.y,s.r,s.a,o.shadow)
       hit(s.i,s.x,s.y,s.r*1.8,s.r*1.8)
     }
     if(open>0){
       rect(0,0,top?w:W*open,top?H*open:h,c(0))
       hit(now,W*.5,H*.5,W,H)
       ctx.save();ctx.globalAlpha=open*v
       if(missing(items[now]))cap(unavailable,W*.5,H*.456,clamp(min(W,H)*.055,11,17),o.ink,'center',W*.82)
       txt(items[now].name,W*.5,H*.935,min(25,H*.055),o.ink,o.fontWeight,'center',W*.79);ctx.restore()
     }
     function paintPiece(s,k){
       const x=lerp(s.x,W*.5,k),y=lerp(s.y,H*.456,k),r=lerp(s.r,min(W,H)*o.detail*.5,k)
       tile(items[s.i],x,y,r,s.a*(1-k),o.shadow*(1+k*.6))
       hit(s.i,x,y,r*1.84,r*1.84)
     }
     if(v<1&&previous!==now)paintPiece(spare(places[previous],now),open*(1-v))
     paintPiece(v<1?spare(places[now],previous):places[now],open*(previous===now?1:v))
     if(host.matches(':focus')&&open<.01){const s=places[now];arc(s.x,s.y,s.r*1.11,0,tau,o.ink,1.7)}
    }
  }
}
