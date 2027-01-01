// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/scroll/arm.webp",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.24,
  "follow": true,
  "returnHome": true,
  "label": "Guide a flock of little birds towards an upturned hand",
  "paper": "#07090c",
  "colors": [
    "#fbfaf4",
    "#ffcb59",
    "#ccd7de"
  ],
  "speed": 0.65,
  "seed": 1817,
  "signal": "Swift",
  "symbolImage": "",
  "count": 25,
  "spread": 0.88,
  "size": 1.04,
  "gap": 0.052,
  "angle": -29,
  "mirror": false,
  "photoFlip": true,
  "photoScale": 1.06,
  "anchorX": 0.782,
  "anchorY": 0.282,
  "targetX": 0.566,
  "targetY": 0.405,
  "response": 0.77,
  "exposure": 1.12,
  "grayscale": true,
  "blackMatte": true,
  "accent": true,
  "flutter": 0.8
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
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-55,50,1],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"count":[1,70,1],"spread":[0.28,1,0.01],"size":[0.5,1.9,0.01],"gap":[0.012,0.15,0.002],"photoScale":[0.48,2,0.01],"anchorX":[0,1,0.001],"anchorY":[0,1,0.001],"targetX":[0.32,0.76,0.01],"targetY":[0.22,0.7,0.01],"response":[0,1.2,0.01],"exposure":[0.25,2.4,0.01],"flutter":[0,1,0.01]}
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
  const host=element('div',root,'view-pointer-flock-meeting-a-photographed-gesture')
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
    const initial=[o.pointerX,o.pointerY],aim=initial.slice(),focus=aim.slice()
    const vertical=0===1
    let engaged=0,pressure=0
    function announce(){
     const index=Number(vertical)
     host.setAttribute('aria-valuenow',String(round(aim[index]*100)))
     host.setAttribute('aria-valuetext',round(aim[index]*100)+'%')
    }
    function follow(dt){
     const m=reduced||o.lag===0?1:1-exp(-max(.01,dt)/o.lag)
     focus[0]=lerp(focus[0],aim[0],m);focus[1]=lerp(focus[1],aim[1],m)
     pressure=lerp(pressure,Number(engaged),m)
     if(abs(engaged-pressure)+abs(focus[0]-aim[0])+abs(focus[1]-aim[1])>.00021)animate()
     return [focus[0],focus[1],pressure]
    }
    function destination(x,y,on){
     aim[0]=clamp(x);aim[1]=clamp(y)
     engaged=Number(on)
     announce();request()
    }
    if(o.follow){
     host.setAttribute('role','slider');host.tabIndex=0
     host.setAttribute('aria-label',o.label)
     host.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
     host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','100')
     host.style.touchAction=vertical?'pan-x pinch-zoom':'pan-y pinch-zoom'
     announce()
     const trace=e=>{const [x,y]=point(e);destination(x/w,y/h,true)}
     const leave=()=>{if(o.returnHome)destination(initial[0],initial[1],false);else destination(aim[0],aim[1],false)}
     on(host,'pointermove',trace)
     on(host,'pointerdown',trace)
     on(host,'pointerleave',leave)
     on(host,'pointercancel',leave)
     on(host,'blur',leave)
     on(host,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const gap=e.shiftKey?.14:.03
       if(e.key==='Home'||e.key==='End'){const k=Number(e.key==='End');destination(vertical?aim[0]:k,vertical?k:aim[1],true)}
       else if(e.key==='Escape')destination(initial[0],initial[1],false)
       else if(e.key==='ArrowRight')destination(aim[0]+gap,aim[1],true)
       else if(e.key==='ArrowLeft')destination(aim[0]-gap,aim[1],true)
       else if(e.key==='ArrowUp')destination(aim[0],aim[1]-gap,true)
       else if(e.key==='ArrowDown')destination(aim[0],aim[1]+gap,true)
       else return
       e.preventDefault()
     })
    }else description(o.label)
    const art=load(o.image)

    const curves=new Map()
    function path(d,fill='',color='',size=1) {
     let p=curves.get(d)
     if(!p){p=new Path2D(d);if(curves.size<460)curves.set(d,p)}
     if(fill){ctx.fillStyle=fill;ctx.fill(p)}
     if(color&&size>0){ctx.strokeStyle=color;ctx.lineWidth=size;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(p)}
    }
    const group=(x,y,r,s,fn,v=s)=>{ctx.save();ctx.translate(x,y);if(r)ctx.rotate(r);ctx.scale(s,v);fn();ctx.restore()}
    function oval(x,y,a,b,fill,color='',size=1,r=0){if(a<=0||b<=0)return;ctx.beginPath();ctx.ellipse(x,y,a,b,r,0,tau);if(fill){ctx.fillStyle=fill;ctx.fill()}if(color)ink(color,size)}
    const bead=(x,y,r,k)=>circle(ctx,x,y,r,k)

    const badge=load(o.symbolImage)
    let photo=null,groupKey='',flock=[]
    function contactPhoto(){
     if(photo||!art?.naturalWidth)return photo
     const a=element('canvas')
     const k=min(1,2200/max(art.naturalWidth,art.naturalHeight))
     a.width=max(1,round(art.naturalWidth*k));a.height=max(1,round(art.naturalHeight*k))
     const g=a.getContext('2d',{willReadFrequently:true})
     g.drawImage(art,0,0,a.width,a.height)
     try{
       const sample=g.getImageData(0,0,a.width,a.height),p=sample.data
       const tone=rgb(c(0))
       for(let j=0;j<p.length;j+=4){
         const shade=clamp((p[j]*.25+p[j+1]*.65+p[j+2]*.1)*o.exposure/255)
         if(o.blackMatte){
           p[j+3]*=pow(clamp((shade-.024)/.976),.82)
           if(o.grayscale){p[j]=tone[0];p[j+1]=tone[1];p[j+2]=tone[2]}
         }else if(o.grayscale){p[j]=shade*tone[0];p[j+1]=shade*tone[1];p[j+2]=shade*tone[2]}
       }
       g.putImageData(sample,0,0)
     }catch{}
     photo=a
     return a
    }
    function drawBird(col,u){
     if(badge?.naturalWidth){show(badge,-52,-28,56,56,'contain');return}
     if(o.signal==='Plane'){
       path('M0 0 L-53 -22 L-39 -2 L-49 14 L-29 10 L-22 18 L-19 8 Z',col)
       path('M-3.5 -.2 L-39 -2 L-44 9 Z',paper)
       path('M-9 2 L-28 9 L-23 13 Z',paper)
     }else if(o.signal==='Cursor'){
       path('M0 0 L-44 -22 L-40 -8 L-55 -8 L-55 7 L-40 7 L-44 21Z',col)
       path('M-14 -1L-36 -12L-34 -7Z',paper)
     }else{
       const f=.85+.27*u
       group(-20,-2,0,1,()=>{
         path('M-7 0 Q-17 -12 -15 -19 Q-11 -28 -3 -33 L-4 -28 L0 -31 Q-7 -14 12 0 L6 4Z',col)
       },f)
       group(-18,1,0,1,()=>{
         path('M-9 0 C-9 12 -3 26 9 29 L7 26 L13 27 Q5 20 9 3 L4 -3 Z',col)
       },1.57-f*.72)
       path('M0 0L-6 -2Q-10 -8 -19 -5L-29 -2L-51 -7L-36 1L-50 10L-27 4 Q-14 8 -6 2Z',col)
       bead(-9,-1.7,.92,paper)
     }
    }
    function makeFlock(aspect){
     const rng=random(o.seed),list=[]
     const S=.82+.2*clamp(aspect)
     const radius=min(.034*o.size*S,.283*sqrt(o.spread*aspect/max(1,o.count)))
     for(let i=0;i<o.count;i++){
       let best=0,candidate=null
       for(let trial=0;trial<34;trial++){
         const x=i===0?0:.072+.928*((i-1+rng()*.88)/max(1,o.count-1))
         const cy=(rng()-.5)*(.14+.8*pow(x,.65))*o.spread
         const y=i===0?0:cy
         const scale=radius*(i===0?1.12:.72+rng()*.42)
         let distance=999
         for(const p of list)distance=min(distance,hypot((p.x-x)*.47,(p.y-y)*aspect)/(p.scale+scale))
         if(distance>best){best=distance;candidate={x,y,scale,phase:rng()*tau}}
       }
       if(candidate){candidate.scale*=clamp(best*1.35,.57,1);list.push(candidate)}
     }
     flock=list
    }
    return(w,h,t,dt)=>{
     rect(0,0,w,h,paper)
     const [px,py,a]=follow(dt),dx=((o.mirror?1-px:px)-.5)*o.response,dy=(py-.5)*o.response
     if(o.mirror){ctx.translate(w,0);ctx.scale(-1,1)}
     const tx=clamp(o.targetX+dx*.17,.32,.78)*w,ty=clamp(o.targetY+dy*.31+.006*sin(1.7*t),.21,.69)*h
     const hand=contactPhoto()
     if(hand){
       const zoom=max(.68*(w-tx),min(h*1.26,(w-tx)*1.24))*o.photoScale/560
       const k=zoom*1680/hand.width
       const custom=!String(o.image).endsWith('scroll/arm.webp')
       group(tx,ty,(custom?o.angle:o.angle-13)*rad,(o.photoFlip?-1:1)*k,()=>{
          ctx.translate(-o.anchorX*hand.width,-o.anchorY*hand.height)
          if(!custom){ctx.beginPath();ctx.moveTo(1000,0);ctx.lineTo(1680,0);ctx.lineTo(1680,1120);ctx.lineTo(1090,1120);ctx.lineTo(908,697);ctx.lineTo(994,644);ctx.lineTo(1000,0);ctx.closePath();ctx.clip()}
          ctx.drawImage(hand,0,0)
       },k)
     }
     const key=w+'x'+h
     if(groupKey!==key){makeFlock(h/w);groupKey=key}
     const front=tx-o.gap*w,span=front*.906
     for(let i=flock.length-1;i>=0;i--){
       const f=flock[i],u=f.x,d=sin(f.phase+t*1.8)
       const size=f.scale*w*min(1,front/(.37*w)),gap=clamp(size*.65,.01*h,.145*h)
       const x=front-span*u+u*size*.14*d
       const y=clamp(ty+(h*.5-ty)*pow(u,.63)+h*f.y+u*size*.21*cos(f.phase+t*1.4)+h*.055*sin(u*5)*o.spread,gap,h-gap)
       const turn=clamp(.65*atan2(ty-y,max(1,tx-x)),-.62,.62)
       const k=size/55
       group(x,y,turn,k,()=>drawBird(i===0&&o.accent?c(1):i%5===3?c(2):c(0),o.flutter*sin(4*t+f.phase)))
     }
    }
  }
}
