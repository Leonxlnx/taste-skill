// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#332321",
  "ink": "#332321",
  "colors": [
    "#fcdfb4",
    "#ce4833",
    "#5a3736",
    "#f59378",
    "#fffaf2"
  ],
  "image": "media/outdoor/outdoor-19.webp",
  "name": "A winter portrait",
  "caption": "Winter studies",
  "detail": "December issue",
  "centerX": 0.412,
  "centerY": 0.482,
  "scale": 0.963,
  "spacing": 0,
  "band": 0.637,
  "offset": 0.128,
  "lean": 27,
  "captionX": 0.753,
  "captionY": 0.759,
  "parallax": 0.069,
  "outline": "M108 306 Q108 294 114 269 L122 232 Q129 220 145 210 Q146 181 161 164 C167 144 157 136 170 117 Q183 87 198 65 Q203 52 230 41 Q263 31 293 43 Q320 43 329 76 Q345 98 356 139 L365 166 Q378 203 374 225 Q386 249 394 306 Z",
  "maskWidth": 460,
  "maskHeight": 306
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
  const limits={"scale":[0.61,1.68,0.005],"centerX":[0.05,0.95,0.005],"centerY":[0.08,0.9,0.005],"spacing":[-0.1,0.22,0.005],"band":[0.51,0.91,0.002],"offset":[-0.23,0.22,0.005],"lean":[-39,39,1],"captionX":[0.16,0.84,0.005],"captionY":[0.15,0.88,0.005],"parallax":[0,0.22,0.002],"maskWidth":[1,3000,1],"maskHeight":[1,3000,1]}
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
  const host=element('div',root,'view-portrait-across-stacked-capsules')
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
    const pic=load(o.image)
    let tx=0,actual=0,shape
    try{shape=o.outline?new win.Path2D(o.outline):null}catch{}
    if(o.parallax>0){
     host.tabIndex=0;host.style.touchAction='pan-y'
     host.setAttribute('role','slider')
     host.setAttribute('aria-label',(o.name||'Portrait')+' position')
     host.setAttribute('aria-description',[o.caption,o.detail].filter(Boolean).join(' · '))
     host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','100')
     host.setAttribute('aria-valuenow','50')
     function shift(next){
       tx=clamp(next,-.5,.5)
       host.setAttribute('aria-valuenow',String(round(50+100*tx)))
       request()
     }
     const move=ev=>shift(point(ev)[0]/max(1,w)-.5)
     on(host,'pointerdown',ev=>{if(ev.button===0)move(ev)})
     on(host,'pointermove',ev=>{if(!reduced||ev.buttons===1)move(ev)})
     on(host,'pointerleave',ev=>{if(ev.pointerType==='mouse'&&!reduced)shift(0)})
     on(host,'keydown',ev=>{
       if(ev.ctrlKey||ev.altKey||ev.metaKey)return
       const positions={Home:-.5,End:.5,Escape:0,ArrowLeft:tx-.1,ArrowRight:tx+.1,ArrowUp:tx+.1,ArrowDown:tx-.1}
       if(Object.hasOwn(positions,ev.key)){ev.preventDefault();shift(positions[ev.key])}
     })
    }else description([o.name,o.caption,o.detail].filter(Boolean).join(' · '))
    return(w,h,t,dt)=>{
     actual=reduced?tx:lerp(actual,tx,1-exp(-9*dt))
     if(!reduced&&abs(actual-tx)>.003)animate()
     rect(0,0,w,h,paper)
     const S=min(w,h),B=S*o.band,V=S*.323,X=w*.49,Y=h*.58,delta=actual*o.parallax*S
     function capsule(x,y,width,height,angle){
       const part=new win.Path2D();part.roundRect(-width/2,-height/2,width,height,height/2)
       const mask=new win.Path2D();mask.addPath(part,new win.DOMMatrix().translate(x,y).rotate(angle))
       return mask
     }
     for(let k=0;k<2;k++){
       const p=capsule(X+o.offset*S+delta*1.49,Y+(k-.62)*V,B,V,-o.lean*(k?-.24:1))
       ctx.fillStyle=c(k+2);ctx.fill(p)
     }
     const union=new win.Path2D()
     for(let k=0;k<2;k++){
       const z=k-.5,p=capsule(X+z*2*delta,Y+z*V*(1+o.spacing),B,V,0)
       union.addPath(p);ctx.fillStyle=c(k);ctx.fill(p)
     }
     if(pic?.naturalWidth){
      const H=S*o.scale,W=H*pic.naturalWidth/pic.naturalHeight
      const x=w*o.centerX-W*.5+delta*.22,y=h*o.centerY-H*.5
      const paint=()=>{
        ctx.save();ctx.translate(x,y)
        if(shape&&(o.outline!==defaults.outline||pic.naturalWidth===960&&pic.naturalHeight===638)){ctx.scale(W/o.maskWidth,H/o.maskHeight);ctx.clip(shape);ctx.drawImage(pic,0,0,o.maskWidth,o.maskHeight)}
        else ctx.drawImage(pic,0,0,W,H)
        ctx.restore()
      }
      ctx.save()
      const head=new win.Path2D()
      head.rect(X-B*.538,0,B*1.05,Y-V*.56)
      union.addPath(head);ctx.clip(union);paint();ctx.restore()
     }
     if(o.caption){
       const f=S*.035,W=S*.349,H=f*(o.detail?2.54:1.63)
       const x=clamp(w*o.captionX+delta*.78,W*.54,w-W*.54)-W/2,y=h*o.captionY-H*.5
       rect(x,y,W,H,rgba(c(4),.952),f*.54)
       txt(o.caption,x+f*.62,y+f*.83,f,o.ink,650,'left',W-1.25*f)
       cap(o.detail,x+f*.62,y+f*1.8,f*.676,mix(o.ink,c(4),.26),'left',W-1.25*f)
     }
    }
  }
}
