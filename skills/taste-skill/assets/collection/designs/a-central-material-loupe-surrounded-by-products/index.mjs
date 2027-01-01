// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "label": "Ceramics loupe",
  "first": 7,
  "wrap": true,
  "swipe": 0.28,
  "duration": 0.64,
  "paper": "#b8bfb0",
  "ink": "#20271e",
  "colors": [
    "#eef1d9"
  ],
  "items": [
    {
      "src": "media/ceramics/met-452297.webp",
      "name": "Blue blossom",
      "profile": "452297",
      "x": 0.515,
      "y": 0.5054,
      "radius": 0.419,
      "angle": -11,
      "focusX": 0.322,
      "focusY": 0.255,
      "detail": ""
    },
    {
      "src": "media/ceramics/met-446649.webp",
      "name": "Aster",
      "profile": "446649",
      "x": 0.51,
      "y": 0.4921,
      "radius": 0.419,
      "angle": 4,
      "focusX": 0.753,
      "focusY": 0.412,
      "detail": ""
    },
    {
      "src": "media/ceramics/met-451065.webp",
      "name": "Wild tulip",
      "profile": "451065",
      "x": 0.485,
      "y": 0.4975,
      "radius": 0.445,
      "angle": 0,
      "focusX": 0.576,
      "focusY": 0.608,
      "detail": ""
    },
    {
      "src": "media/ceramics/met-446657.webp",
      "name": "Two cypresses",
      "profile": "446657",
      "x": 0.505,
      "y": 0.4897,
      "radius": 0.445,
      "angle": 19,
      "focusX": 0.375,
      "focusY": 0.737,
      "detail": ""
    },
    {
      "src": "media/ceramics/met-444886.webp",
      "name": "Marigold",
      "profile": "444886",
      "x": 0.505,
      "y": 0.4794,
      "radius": 0.415,
      "angle": -6,
      "focusX": 0.592,
      "focusY": 0.214,
      "detail": ""
    },
    {
      "src": "media/ceramics/met-452208.webp",
      "name": "Rosette",
      "profile": "452208",
      "x": 0.505,
      "y": 0.4844,
      "radius": 0.424,
      "angle": 9,
      "focusX": 0.603,
      "focusY": 0.61,
      "detail": ""
    },
    {
      "src": "media/ceramics/met-444878.webp",
      "name": "Carnation",
      "profile": "444878",
      "x": 0.515,
      "y": 0.5053,
      "radius": 0.425,
      "angle": 15,
      "focusX": 0.32,
      "focusY": 0.483,
      "detail": ""
    },
    {
      "src": "media/ceramics/met-446538.webp",
      "name": "Ivy",
      "profile": "446538",
      "x": 0.515,
      "y": 0.5126,
      "radius": 0.435,
      "angle": -26,
      "focusX": 0.5,
      "focusY": 0.474,
      "detail": ""
    }
  ],
  "size": 0.498,
  "diameter": 0.273,
  "shadow": 1.13,
  "zoom": 3.47,
  "orbit": 0.949,
  "backlight": 0.149,
  "hover": true,
  "fontWeight": 550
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
  const limits={"first":[1,14,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"size":[0.21,0.69,0.005],"diameter":[0.104,0.391,0.002],"shadow":[0,2,0.01],"zoom":[1.1,8,0.01],"orbit":[0.723,1.18,0.002],"backlight":[0,0.45,0.001],"fontWeight":[100,900,5]}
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
  const host=element('div',root,'view-a-central-material-loupe-surrounded-by-products')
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
    const items=values('items',14).map((s,i)=>({...s,art:load(s),i}))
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
    const detail=items.map(s=>load(s.detail))
    const unavailable='Image unavailable'
    const failed=art=>!art||art.complete&&!art.naturalWidth
    const missing=s=>failed(s.art)&&failed(detail[s.i])
    function announce(){
      host.dispatchEvent(new CustomEvent("loupe:change",{bubbles:true,detail:{index:now,name:String(items[now].name||"")}}))
      host.setAttribute('aria-valuenow',String(now+1))
      host.setAttribute('aria-valuetext',(now+1)+' / '+N+' · '+String(items[now].name||'')+(missing(items[now])?' · '+unavailable:''))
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
    host.setAttribute('aria-label',o.label||'Gallery')
    host.setAttribute('aria-valuemin','1');host.setAttribute('aria-valuemax',String(N))
    on(root,"loupe:seek",e=>{
     if(Number.isFinite(e.detail?.index))seek(e.detail.index)
     })
    announce()
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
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
       if(i>=0)seek(i)
       else if(!o.wrap&&now===N-1&&x>=w*.5)move(-1)
       else if(!o.wrap&&now===0&&x<w*.5)move(1)
       else move(x<w*.5?-1:1)
     }
    })
    on(host,'lostpointercapture',e=>{if(down&&down.p===e.pointerId){down=null;host.style.cursor='pointer';seek(round(position),true)}})
    function tile(s,x,y,R,a,shadow){
     if(!s.art?.naturalWidth)return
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
    on(host,'pointermove',ev=>{
     if(!o.hover||down||ev.pointerType!=='mouse')return
     const i=under(...point(ev));if(i>=0&&i!==now)seek(i)
    })
    return(w,h,t,dt)=>{
     const v=advance(dt),S=min(w,h),X=w*.5,Y=h*.5,A=S*o.size
     rect(0,0,w,h,paper)
     rect(0,0,w,h,stops(ctx.createLinearGradient(0,h,w,0),[rgba(o.ink,o.backlight),rgba(o.ink,0),rgba(c(0),o.backlight)]))
     const step=tau/N
     for(const s of items){
       const theta=s.i*step-.34,notch=max(abs(cos(theta)),abs(sin(theta))),R=o.diameter*S*(.534+.112*cos(s.i*2.14))*(s.i===now?1.11:1)
       const x=X+X*o.orbit*cos(theta)/notch,y=Y+Y*o.orbit*sin(theta)/notch
       tile(s,x,y,R,num(s.angle)*rad,o.shadow)
       hit(s.i,x,y,R*1.91,R*1.91)
     }
     ctx.save();corner(X-A/2,Y-A/2,A,A);ctx.clip()
     function enlarge(i,z){
        const src=detail[i]?.naturalWidth?detail[i]:items[i].art
        if(!src?.naturalWidth)return
        const s=items[i],W=src.naturalWidth,H=src.naturalHeight
        const D=min(W,H)/max(1.034,(detail[i]?.naturalWidth?1:o.zoom)*z)
        ctx.drawImage(src,clamp(W*num(s.focusX,.5)-D*.5,0,W-D),clamp(H*num(s.focusY,.5)-D*.5,0,H-D),D,D,X-A*.5,Y-A*.5,A,A)
     }
     if(v<1)enlarge(previous,1)
     ctx.globalAlpha=v;enlarge(now,.776+v*.224);ctx.restore()
     if(missing(items[now]))cap(unavailable,X,Y,clamp(A*.076,11,16),o.ink,'center',A*.86)
     txt(items[now].name,X,Y+A*.5+S*.038,clamp(S*.023,11,21),o.ink,o.fontWeight,'center',A)
    }
  }
}
