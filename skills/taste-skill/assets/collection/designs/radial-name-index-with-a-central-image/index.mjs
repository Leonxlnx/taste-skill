// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "label": "An index of subjects",
  "first": 16,
  "wrap": true,
  "swipe": 0.22,
  "duration": 0.64,
  "paper": "#fff5ed",
  "ink": "#211e23",
  "colors": [
    "#aa6954",
    "#fff4ec"
  ],
  "items": [
    {
      "name": "Sail",
      "src": "media/scenes/surface.webp"
    },
    {
      "name": "Lagoon",
      "src": "media/scenes/cat.webp"
    },
    {
      "name": "Turtle",
      "src": "media/scenes/shoal.webp"
    },
    {
      "name": "Clouds",
      "src": "media/scenes/white.webp"
    },
    {
      "name": "Island",
      "src": "media/scenes/island.webp"
    },
    {
      "name": "Hills",
      "src": "media/scenes/mist.webp"
    },
    {
      "name": "Window",
      "src": "media/scenes/seaarch.webp"
    },
    {
      "name": "Mirage",
      "src": "media/scenes/sparkle.webp"
    },
    {
      "name": "Courtyard",
      "src": "media/scenes/gateway.webp"
    },
    {
      "name": "Thread",
      "src": "media/scenes/colors.webp"
    },
    {
      "name": "Dyes",
      "src": "media/scenes/weave.webp"
    },
    {
      "name": "Workshop",
      "src": "media/scenes/sewing.webp"
    },
    {
      "name": "Yarn",
      "src": "media/scenes/studio.webp"
    },
    {
      "name": "Loom",
      "src": "media/scenes/loom.webp"
    },
    {
      "name": "Shuttle",
      "src": "media/scenes/warp.webp"
    },
    {
      "name": "Weaving",
      "src": "media/scenes/maker.webp"
    },
    {
      "name": "Bobbin",
      "src": "media/scenes/spools.webp"
    },
    {
      "name": "Net",
      "src": "media/scenes/light.webp"
    },
    {
      "name": "Satin",
      "src": "media/scenes/sheer.webp"
    },
    {
      "name": "Chairs",
      "src": "media/scenes/chairs.webp"
    },
    {
      "name": "Pleats",
      "src": "media/scenes/gills.webp"
    },
    {
      "name": "Flutes",
      "src": "media/scenes/brown.webp"
    },
    {
      "name": "Spores",
      "src": "media/scenes/cap.webp"
    },
    {
      "name": "Clearing",
      "src": "media/scenes/smallcap.webp"
    },
    {
      "name": "Moss",
      "src": "media/scenes/golden.webp"
    },
    {
      "name": "Cap",
      "src": "media/scenes/agaric.webp"
    },
    {
      "name": "Gills",
      "src": "media/scenes/stipe.webp"
    },
    {
      "name": "Fungus",
      "src": "media/scenes/cluster.webp"
    },
    {
      "name": "Folds",
      "src": "media/scenes/fan.webp"
    },
    {
      "name": "Layers",
      "src": "media/scenes/under.webp"
    },
    {
      "name": "Mist",
      "src": "media/scenes/fog.webp"
    },
    {
      "name": "Drift",
      "src": "media/scenes/dawn.webp"
    },
    {
      "name": "Peaks",
      "src": "media/scenes/cloud.webp"
    },
    {
      "name": "Propeller",
      "src": "media/scenes/airfield.webp"
    },
    {
      "name": "Sparks",
      "src": "media/scenes/torch.webp"
    },
    {
      "name": "Weld",
      "src": "media/scenes/hotshop.webp"
    },
    {
      "name": "Glass",
      "src": "media/scenes/crafter.webp"
    },
    {
      "name": "Foundry",
      "src": "media/scenes/smelt.webp"
    },
    {
      "name": "Furnace",
      "src": "media/scenes/bubble.webp"
    },
    {
      "name": "Prism",
      "src": "media/scenes/glasses.webp"
    },
    {
      "name": "Bloom",
      "src": "media/scenes/cereus.webp"
    },
    {
      "name": "Petal",
      "src": "media/scenes/magnolia.webp"
    },
    {
      "name": "Seeds",
      "src": "media/scenes/dahlia.webp"
    },
    {
      "name": "Vine",
      "src": "media/scenes/petal.webp"
    }
  ],
  "inner": 0.57,
  "print": 0.262,
  "size": 0.97,
  "typeScale": 1.13,
  "faceSize": 0.105,
  "angle": -63,
  "turn": false,
  "hover": true,
  "weight": 580,
  "labelWeight": 440,
  "activeWeight": 760,
  "showCenterLabel": true,
  "layout": "Index",
  "arc": 244,
  "dialColor": "#272827",
  "rim": 0.9,
  "reflection": 0.78,
  "divisions": 10,
  "warning": 0.16,
  "sweep": true,
  "printAspect": 1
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
  const limits={"angle":[-180,180,1],"first":[1,76,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"inner":[0.4,0.8,0.01],"print":[0.17,0.54,0.01],"size":[0.57,1.08,0.005],"typeScale":[0.61,1.7,0.01],"faceSize":[0.032,0.18,0.001],"weight":[350,850,10],"activeWeight":[280,900,10],"labelWeight":[280,900,10],"arc":[90,344,1],"rim":[0,1.3,0.01],"reflection":[0,1,0.01],"divisions":[1,20,1],"warning":[0,1,0.01],"printAspect":[0.45,2.1,0.005]}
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
  const host=element('div',root,'view-radial-name-index-with-a-central-image')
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
      for (const weight of new Set([o.weight,o.labelWeight,o.activeWeight]))try{doc.fonts?.load(weight+' 16px '+f).then(request,()=>{})}catch{}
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
    const items=values('items',76).map((s,i)=>({...s,art:load(s),i}))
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
    const unavailable='Image unavailable'
    const missing=s=>!s.proof&&(!s.art||s.art.complete&&!s.art.naturalWidth)
    function announce(){
      host.setAttribute('aria-valuenow',String(now+1))
      host.setAttribute('aria-valuetext',(now+1)+' / '+N+' · '+String(items[now].name||'')+(missing(items[now])?' · '+unavailable:''))
    }
    function seek(k,exact=false){
     const step=round(k)
     const old=now
     now=o.wrap?mod(step,N):clamp(step,0,N-1)
     if(now!==old){previous=old;progress=reduced?1:0;announce()
       host.dispatchEvent(new CustomEvent('dial:change',{bubbles:true,detail:{index:now,name:items[now].name}}))}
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
    announce()
    function synchronization(e){const k=e.detail?.index;if(!Number.isInteger(k)||k<0||k>=N)return;down=null;host.style.cursor='pointer';seek(k)}
    // Keep the index connected to a live, unsaved proof on the same page.
    on(root,'dial:proof',e=>{
     if(swept||e.target!==root)return
     const {index,canvas:sheet}=e.detail||{}
     if(!Number.isInteger(index)||!items[index])return
     if(sheet===null)items[index].proof=null
     else if(sheet instanceof win.HTMLCanvasElement&&sheet.width&&sheet.height)items[index].proof=sheet
     else return
     if(now===index||previous===index){announce();request()}
    })
    on(host,'dial:seek',synchronization)
    on(root,'dial:seek',e=>{if(e.target===root)synchronization(e)})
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
     const v=swept&&hypot(down.x-w*.5,down.y-h*.5)>min(w,h)*.47*o.size*o.inner?bearing(x,y):down.pos-dx/max(54,w*o.swipe)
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
       const i=under(x,y)<0?which(x,y):-1
       if(i>=0)seek(i)
       else if(!o.wrap&&now===N-1&&x>=w*.5)move(-1)
       else if(!o.wrap&&now===0&&x<w*.5)move(1)
       else move(x<w*.5?-1:1)
     }
    })
    on(host,'lostpointercapture',e=>{if(down&&down.p===e.pointerId){down=null;host.style.cursor='pointer';seek(round(position),true)}})

    // Partial arc for a dated index. The glass, index, print and marks
    // share the same center, even in a rectangular host. One native focus stop.
    const swept=o.layout==='Instrument',startAngle=o.angle*rad,fan=o.arc*rad
    const at=i=>startAngle+fan*(N>1?clamp(i/(N-1)):.5)
    function bearing(x,y){
     const v=mod(atan2(y-h*.5,x-w*.5)-startAngle+(tau-fan)*.5,tau)-(tau-fan)*.5
     return clamp(v/fan)*(N-1)
    }
    let timeLeft=swept&&o.sweep&&!reduced?1:0
    function instrument(w,h,dt){
     const blend=advance(dt),X=w*.5,Y=h*.5,D=min(w,h)*min(1.05,o.size),R=D*.467
     const dial=o.dialColor,needle=c(0),text=o.ink,lite=c(1),gloss=o.reflection
     if(!(D>1))return
     rect(0,0,w,h,paper)
     const r=R*(1-.056*o.rim)
     const hole=r*clamp(o.inner,.4,.77)
     const hand=at(position)
     ctx.save();ctx.translate(X,Y)
     // Outer ring. Radial material falloff and a single long studio reflection.
     const paint=(x,y,radius,fill)=>{
       ctx.beginPath();ctx.arc(x,y,radius,0,tau);ctx.fillStyle=fill;ctx.fill()
     }
     if(o.rim>.01){
       const rim=ctx.createLinearGradient(-R,-R,R*.62,R)
       ;[[0,'#61646a'],[.08,'#14171a'],[.17,'#e1e3e3'],[.3,'#939697'],[.42,'#d7d9de'],[.57,'#222327'],[.68,'#68686a'],[.814,'#141516'],[1,'#b4b2b0']].forEach(([f,k])=>rim.addColorStop(f,k))
       paint(0,0,R,rgba('#000000',.93))
       paint(0,0,R*(1-.008*o.rim),rim)
       paint(0,0,R*(1-.033*o.rim),'#101013')
       arc(0,0,r+(R-r)*.18,0,tau,rgba('#eeeeef',.34),R*.003*o.rim)
     }
     paint(0,0,r,dial)
     const tickLo=r*(.82+.025*o.rim)
     const size=min(r*.075*o.typeScale,(tickLo-hole)*.43)
     // A legible horizontal reading rather than angled labels on smaller screens.
     const labelR=hole+(tickLo-hole)*.49
     const tick=(a,first,last,k,width)=>{
       line(first*cos(a),first*sin(a),last*cos(a),last*sin(a),k,width,'butt')
     }
     const divs=min(o.divisions,max(1,floor(fan*tickLo/(max(1,N-1)*3))))
     const count=max(1,N-1)*divs
     const step=fan/max(1,N-1)
     const every=ceil((max(2.6,Math.min(5,Math.max(...items.map(item=>String(item.name).length))*.63))*size)/(step*labelR))
     const redCount=clamp(o.warning,0,1)
     ctx.save()
     for(let n=0;n<=count;n++){
       const k=n/divs,a=startAngle+n/count*fan
       const big=n%divs===0,mid=n%divs===divs*.5,active=abs(k-now)<.01,warning=redCount>0&&n/count>1-redCount-.0001
       const bright=warning?needle:text
       tick(a,big?tickLo:mid?r*.882:r*.915,r*.974,big?bright:rgba(bright,.72),max(.55,r*(big?.016:mid?.009:.0045)))
       if(big&&(active||(n/divs)%max(1,every)===0&&abs(k-now)>every-1)&&N>1){
          txt(items[k]?.name,labelR*cos(a),labelR*sin(a),size,active?lite:rgba(text,.9),active?o.activeWeight:o.labelWeight,'center',min(step*labelR*max(1,every)*.9,(tickLo-hole)*.9),smallFace,-.028)
       }
     }
     ctx.restore()
     if(timeLeft>0){
       if(reduced||down||now!==clamp(round(o.first)-1,0,N-1))timeLeft=0
       else{timeLeft=max(0,timeLeft-dt/(o.duration*1.52));animate()}
     }
     const launch=smooth(0,.52,1-timeLeft)*(1-smooth(.5,.996,1-timeLeft))
     const a=lerp(hand,startAngle+fan*.82,launch)
     // The tip never crosses the caption or the selected photograph.
     ctx.save();ctx.rotate(a)
     poly([[tickLo-r*.025,-.017*r],[r*.995,-r*.006],[r*.995,r*.006],[tickLo-r*.025,.017*r]],needle)
     arc(0,0,hole*1.025,-.113,.113,needle,r*.008)
     ctx.restore()
     // The caption is in the dead angle of the scale. Avoid a collision on a big arc.
     const mid=startAngle+fan+(tau-fan)*.5
     const capW=2*r*sin(min(PI/2,(tau-fan)*.5))*.86
     if(o.showCenterLabel!==false&&capW>.34*r){
       const str=String(items[now].caption||items[now].name)
       const d=(hole+r)*.5
       txt(str,cos(mid)*d,sin(mid)*d,min(D*o.faceSize,(r-hole)*.56),text,o.weight,'center',capW,face,-.038)
     }
     const showPrint=s=>{
        if(!s?.art?.naturalWidth)return false
        const scale=clamp(num(s.scale,1),1,5),z=hole*scale
        const sx=clamp(num(s.x,.5)),sy=clamp(num(s.y,.5))
        return show(s.art,-hole-(z-hole)*sx*2,-hole-(z-hole)*sy*2,z*2,z*2,'cover',sx,sy)
     }
     ctx.save()
     ctx.beginPath();ctx.arc(0,0,hole,0,tau);ctx.clip()
     if(blend<1)showPrint(items[previous])
     ctx.globalAlpha=blend
     showPrint(items[now])
     ctx.restore()
     if(missing(items[now]))cap(unavailable,0,0,min(14,hole*.16),text,'center',hole*1.5)
     if(gloss>0){
       const glass=ctx.createLinearGradient(-r*.56,-r,r*.48,r*.8)
       ;[[0,.44],[.08,.11],[.42,.015],[.43,.006],[.76,0],[.9,.05],[1,.25]].forEach(([pos,opacity])=>glass.addColorStop(pos,rgba('#ffffff',opacity*gloss)))
       paint(0,0,r,glass)
       arc(0,0,r*.991,-2.5,-1.72,rgba('#ffffff',.25*gloss),r*.0021)
     }
     hitAreas.push([now,(x,y)=>hypot(x-X,y-Y)<hole*1.033])
     ctx.restore()
    }

    function which(x,y){
     if(swept)return round(bearing(x,y))
     const angle=atan2(y-h*.5,x-w*.5)-o.angle*rad
     return mod(round(angle/tau*N+(o.turn?position:0)),N)
    }
    on(host,'pointermove',ev=>{
     if(!o.hover||o.turn||ev.pointerType!=='mouse'||down)return
     const [x,y]=point(ev),r=hypot(x-w*.5,y-h*.5)/min(w,h)
     if(r>o.inner*.41&&r<.51)seek(which(x,y))
    })
    return(w,h,t,dt)=>{
     if(swept)return instrument(w,h,dt)
     const v=advance(dt),X=w*.5,Y=h*.5,S=min(w,h)*o.size,R=S*.47,L=R*o.inner,A=min(o.print*S,1.54*L),tilt=o.angle*rad
     rect(0,0,w,h,paper)
     for(const s of items){
        const j=s.i,a=tilt+(j-(o.turn?position:0))*tau/N,b=cos(a)<0,dim=j!==now
        const high=dim?rgba(o.ink,.76):c(0)
        const size=min(23,max(11.5,S*.0177*o.typeScale),L*tau/N*.87)
        ctx.save();ctx.translate(X,Y);ctx.rotate(a)
        line(L*.918,0,L+size*.23,0,high,dim?.79:2)
        if(!dim)circle(ctx,L*.82,0,S*.0057,c(0))
        ctx.translate(L+size*.55,0)
        if(b)ctx.rotate(PI)
        txt(s.name,0,0,size*(dim?1:1.113),dim?high:o.ink,dim?o.labelWeight:o.activeWeight,b?'right':'left',R-L-size*.55,smallFace,.015)
        ctx.restore()
     }
     hitAreas.push([now,(x,y)=>hypot(x-X,y-Y)<L*.84])
     const W=A*min(o.printAspect,1),H=A/max(o.printAspect,1)
     const U=X-W*.5,V=Y-H*.5
     const print=s=>s.proof?ctx.drawImage(s.proof,U,V,W,H):show(s.art,U,V,W,H)
     if(!missing(items[now])){
       if(v<1)print(items[previous])
       ctx.save();ctx.globalAlpha=v;print(items[now]);ctx.restore()
     }
     const size=S*o.faceSize,main=(color)=>txt(items[now].name,X,Y,size,color,o.weight,'center',L*1.72,face,-.055)
     if(o.showCenterLabel!==false)main(o.ink)
     if(missing(items[now])){cap(unavailable,X,Y+L*.52,min(14,L*.11),o.ink,'center',L*1.35);return}
     if(o.showCenterLabel===false)return
     ctx.save();corner(U,V,W,H);ctx.clip();ctx.shadowBlur=6;ctx.shadowColor=rgba(o.ink,.34);main(c(1));ctx.restore()
    }
  }
}
