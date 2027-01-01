// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Portrait landscapes",
  "paper": "#dce3db",
  "first": 0,
  "eyeLevel": 0.519,
  "subjectScale": 1,
  "markScale": 1.06,
  "brush": 0.013,
  "markOpacity": 0.96,
  "edgeTint": 0.064,
  "sceneZoom": 1.05,
  "parallax": 0.051,
  "seconds": 0.61,
  "grain": 0.14,
  "seed": 427,
  "items": [
    {
      "name": "A wool hood above a breaking wave",
      "src": "media/outdoor/outdoor-19.webp",
      "profile": "19",
      "eyeX": 0.546,
      "eyeY": 0.407,
      "scene": "media/transit/surf.webp",
      "focusX": 0.54,
      "focusY": 0.52,
      "phoneX": 0.74,
      "phoneY": 0.5,
      "ink": "#da2714",
      "edge": "#218b91",
      "gesture": "Tide",
      "markImage": "",
      "portrait": 0.84
    },
    {
      "name": "Gold fabric in the light of a desert ridge",
      "src": "media/outdoor/outdoor-8.webp",
      "profile": "8",
      "eyeX": 0.34,
      "eyeY": 0.25,
      "scene": "media/transit/dunes.webp",
      "focusX": 0.5,
      "focusY": 0.63,
      "phoneX": 0.5,
      "phoneY": 0.6,
      "ink": "#59251c",
      "edge": "#f48c31",
      "gesture": "Dune",
      "markImage": "",
      "portrait": 1.57
    },
    {
      "name": "A dark felt hat in a misty mountain forest",
      "src": "media/outdoor/outdoor-17.webp",
      "profile": "17",
      "eyeX": 0.425,
      "eyeY": 0.336,
      "scene": "media/scenes/dawn.webp",
      "focusX": 0.44,
      "focusY": 0.66,
      "phoneX": 0.6,
      "phoneY": 0.58,
      "ink": "#e3fa73",
      "edge": "#684018",
      "gesture": "Leaf",
      "markImage": "",
      "portrait": 1.17
    }
  ]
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
// A tile of stationary dither keeps fine tints smooth without temporal noise.
function dither(ctx,w,h,opacity,seed=1){
  if(!(opacity>0))return
  const doc=ctx.canvas.ownerDocument
  const cache=ctx.canvas.__paper
  let pattern=cache?.seed===seed?cache.pattern:null
  if(!pattern){
    const tile=doc.createElement('canvas'),s=173
    tile.width=tile.height=s
    const d=tile.getContext('2d'),pic=d.createImageData(s,s),r=random(seed)
    for(let i=0;i<pic.data.length;i+=4){
      const v=r()>.5?255:0
      pic.data[i]=pic.data[i+1]=pic.data[i+2]=v
      pic.data[i+3]=floor(255*r())
    }
    d.putImageData(pic,0,0);pattern=ctx.createPattern(tile,'repeat')
    ctx.canvas.__paper={seed,pattern}
  }
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.globalAlpha=clamp(opacity)*.155
  ctx.fillStyle=pattern
  ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)
  ctx.restore()
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"first":[0,12,1],"eyeLevel":[0.33,0.63,0.005],"subjectScale":[0.72,1.48,0.01],"markScale":[0.55,1.8,0.01],"brush":[0.003,0.045,0.001],"markOpacity":[0,1,0.01],"edgeTint":[0,0.54,0.005],"sceneZoom":[1,1.75,0.01],"parallax":[0,0.15,0.001],"seconds":[0.1,1.5,0.01]}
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
  const host=element('div',root,'view-portrait-stage-with-an-illustrated-middle-layer')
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
    const vessels={"8":[960,640,499,33,258,607,"M516 640L518 621L515 613L519 601L520 572L525 531L521 480Q517 438 530 415C537 395 566 357 587 332C589 306 592 299 605 288C577 296 553 269 564 235Q559 225 560 204L558 193Q551 180 549 184Q550 187 546 191L544 199Q535 216 515 206L512 183L508 168L511 160Q500 144 505 131L508 116Q499 63 562 44L579 38Q623 30 653 48Q668 58 671 71Q678 77 678 88Q683 102 694 106Q717 109 716 146Q720 164 718 179Q736 193 716 225Q702 231 715 265L726 295C752 332 750 338 753 387C757 425 748 437 744 451L734 514L731 565Q716 598 728 623L738 640Z M566 238C560 266 578 289 603 284L611 280Q595 285 588 274L572 253Z"],"17":[960,1440,92,116,611,744,"M129 860C122 784 87 729 96 662Q101 605 149 599Q135 582 156 573C204 556 209 552 227 440C124 301 161 110 385 135C400 96 498 126 538 212Q621 276 631 394C635 448 612 480 595 495L620 565L639 593L626 588L659 613L639 606L670 629L645 619L650 636L620 675Q665 702 686 767L701 789L685 791L704 860Z M154 590Q168 575 193 577L172 584L167 594Z"],"19":[960,638,218,75,609,563,"M221 638L253 489Q258 443 307 421C315 362 352 299 368 248Q394 177 435 120L469 94Q508 71 561 82L579 92Q641 85 663 140C685 175 711 267 725 315L749 376Q789 447 781 488C815 510 812 552 823 638Z"]}
    const shaped=new Map()
    function readObject(image,profile){
     if(!image?.naturalWidth||image.complete===false)return null
     const v=vessels[profile]
     if(!v||abs(image.naturalWidth/image.naturalHeight-v[0]/v[1])>.006)return image
     const key=profile+':'+image.src
     if(shaped.has(key))return shaped.get(key)
     const [W,H,x,y,width,height,path]=v
     const layer=element('canvas'),p=layer.getContext('2d')
     const zoom=min(image.naturalHeight/H,4.7)
     layer.naturalWidth=layer.width=ceil(width*zoom)
     layer.naturalHeight=layer.height=ceil(height*zoom)
     p.scale(zoom,zoom);p.translate(-x,-y)
     p.clip(new win.Path2D(path),'evenodd')
     p.drawImage(image,0,0,W,H)
     shaped.set(key,layer)
     return layer
    }

    const source=values('items',16).map(item=>({
     item,cut:load(item.src),scene:load(item.scene),mark:load(item.markImage),dry:null,subject:null
    }))
    const first=source[mod(o.first,source.length)]
    for(const image of [first.cut,first.scene])if(image){
     image.fetchPriority='high';image.decoding='sync'
    }
    host.setAttribute('aria-busy','true')
    const strokes={
     Tide:[[.025,.66],[.12,.42,.27,.12,.43,.13],[.59,.12,.18,.67,.086,.51],[.008,.34,.79,-.077,.873,.12],[.952,.31,.217,.43,.28,.66],[.379,1.02,.998,.085,.93,.458],[.89,.645,.55,.568,.697,.782],[.815,.958,.945,.855,.993,.735]],
     Dune:[[.04,.766],[.168,.567,.54,.023,.55,.027],[.545,.043,.039,.41,.069,.5],[.134,.634,.791,.043,.877,.11],[.935,.143,.264,.865,.373,.799],[.573,.677,.762,.391,.924,.349],[.983,.34,.664,.875,.761,.877],[.841,.886,.98,.69,.983,.686]],
     Leaf:[[.038,.78],[.01,.651,.214,.121,.309,.126],[.396,.129,.232,.925,.123,.779],[.031,.654,.51,.055,.661,.069],[.82,.081,.271,.58,.389,.72],[.48,.829,.789,.114,.902,.153],[.997,.193,.635,.835,.762,.86],[.846,.879,.96,.714,.983,.567]]
    }
    // Build the short bristle trails once in the mark's own coordinate system.
    function paintMark(state,index){
     if(state.dry)return state.dry
     const curve=strokes[state.item.gesture]||strokes.Tide
     const layer=element('canvas'),p=layer.getContext('2d')
     layer.width=1480;layer.height=920
     const points=[],rnd=random(o.seed+index*71)
     let [x,y]=curve[0]
     for(let j=1;j<curve.length;j++){
      const [a,b,c,d,e,f]=curve[j]
      for(let k=0;k<110;k++){
       const u=k/110,v=1-u
       const X=x*v*v*v+3*a*u*v*v+3*c*u*u*v+e*u*u*u
       const Y=y*v*v*v+3*b*u*v*v+3*d*u*u*v+f*u*u*u
       const dx=3*v*v*(a-x)+6*v*u*(c-a)+3*u*u*(e-c)
       const dy=3*v*v*(b-y)+6*v*u*(d-b)+3*u*u*(f-d)
       const s=(j-1+u)/(curve.length-1)
       const q=(.83+.28*sin(s*36+.28)+.15*cos(s*53))*smooth(0,.026,s)*smooth(1,.953,s)
       const z=o.brush*layer.height*q/max(.001,hypot(dx*1.61,dy))
       points.push([X*1480,Y*920,-dy*z,dx*1.61*z])
      }
      x=e;y=f
     }
     p.lineCap='round';p.lineJoin='round'
     const n=round(o.brush*2700)+13
     for(let k=0;k<n;k++){
      const side=(k/(n-1)-.5)*2
      p.strokeStyle=rgba(state.item.ink||'#bf361b',(.55+.45*rnd())*(1-.67*side*side))
      p.lineWidth=1.1+1.6*rnd()
      p.beginPath()
      for(let j=0;j<points.length;j++){
       const [x,y,nx,ny]=points[j],r=side+(rnd()-.5)*.19+.075*sin(j*.073+k*.33)
       const px=x+nx*r,py=y+ny*r
       if(j===0||rnd()<.06+.39*abs(side)**5)p.moveTo(px,py)
       else p.lineTo(px,py)
      }
      p.stroke()
     }
     const pulp=element('canvas'),s=pulp.getContext('2d')
     pulp.width=pulp.height=103
     const bits=s.createImageData(103,103)
     for(let i=3;i<bits.data.length;i+=4)bits.data[i]=205*rnd()**8
     s.putImageData(bits,0,0)
     p.globalCompositeOperation='destination-out'
     p.fillStyle=p.createPattern(pulp,'repeat');p.fillRect(0,0,layer.width,layer.height)
     state.dry=layer
     return layer
    }
    function subjectOf(s){
     if(s.subject)return s.subject
     const cut=readObject(s.cut,s.item.profile)
     if(!cut)return null
     const layer=element('canvas'),p=layer.getContext('2d')
     layer.width=cut.naturalWidth;layer.height=cut.naturalHeight
     p.drawImage(cut,0,0)
     p.globalCompositeOperation='source-atop';p.globalAlpha=o.edgeTint
     p.fillStyle=s.item.edge||s.item.ink;p.fillRect(0,0,layer.width,layer.height)
     s.subject=layer
     return layer
    }
    let base=mod(o.first,source.length),from=base,progress=1,dir=1,down
    let ax=0,ay=0,sx=0,sy=0
    host.tabIndex=0
    host.setAttribute('role','slider')
    host.setAttribute('aria-valuemin','1')
    host.setAttribute('aria-valuemax',String(source.length))
    host.setAttribute('aria-label',o.label)
    function announce(){
     host.setAttribute('aria-valuenow',String(base+1))
     host.setAttribute('aria-valuetext',source[base].item.name||o.label)
    }
    announce()
    function select(change){
     const next=mod(base+change,source.length)
     if(next===base)return
     from=base;base=next;progress=reduced?1:0;dir=Math.sign(change)
     announce();request()
    }
    on(host,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary)return
     down={id:e.pointerId,x:point(e)[0]}
     host.setPointerCapture(e.pointerId)
    })
    on(host,'pointermove',e=>{
     if(reduced||!e.isPrimary)return
     const [x,y]=point(e)
     ax=clamp(x/w)-.5;ay=clamp(y/h)-.5;request()
    })
    on(host,'pointerup',e=>{
     if(e.pointerId!==down?.id)return
     const delta=point(e)[0]-down.x
     down=null;select(delta>w*.065?-1:1)
    })
    const release=()=>{ax=ay=0;request()}
    on(host,'pointercancel',()=>{down=null;release()})
    on(host,'pointerleave',release)
    on(host,'blur',release)
    on(host,'keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey)return
     const keys={Home:-base,End:source.length-1-base,ArrowRight:1,ArrowLeft:-1,ArrowUp:1,ArrowDown:-1,' ':1,Enter:1}
     if(Object.hasOwn(keys,e.key)){e.preventDefault();select(keys[e.key])}
    })
    const cross=element('canvas'),overlay=cross.getContext('2d')
    function render(i,slide,ctx){
     const state=source[i],item=state.item
     const soft=clamp((1.5-w/h)*2.1)
     const cx=lerp(num(item.focusX,.5),num(item.phoneX,.5),soft)
     const cy=lerp(num(item.focusY,.5),num(item.phoneY,.5),soft)
     const D=min(w,h),dx=D*o.parallax*sx,dy=D*o.parallax*sy
     const z=max(o.sceneZoom,1+o.parallax*.56)
     show(state.scene,(1-z)*w/2-dx*.29,(1-z)*h/2-dy*.27,w*z,h*z,'cover',clamp(cx),clamp(cy),ctx)
     const pw=min(w*.933,h*1.11)*o.markScale
     ctx.save();ctx.translate(w*.5+dx*.33+slide*D*.063,h*.473+dy*.39)
     ctx.globalAlpha*=o.markOpacity
     if(!show(state.mark,-pw*.5,-pw*.329,pw,pw*.658,'contain',.5,.5,ctx)){
      const brush=paintMark(state,i)
      ctx.drawImage(brush,-pw*.5,-pw*.325,pw,pw*.65)
     }
     ctx.restore()
     const hero=subjectOf(state)
     if(!hero)return
     const eyeX=clamp(num(item.eyeX,.5),0,1),eyeY=clamp(num(item.eyeY,.36),.04,.82)
     const eyeLine=max(h*(eyeY+.025),h*o.eyeLevel+dy*.33)
     const height=clamp(h*num(item.portrait,1)*o.subjectScale,(h-eyeLine+1)/(1-eyeY),(eyeLine-h*.025)/eyeY)
     const width=height*hero.width/hero.height
     ctx.drawImage(hero,w*.5-width*eyeX+dx*.95+slide*D*.045,eyeLine-height*eyeY,width,height)
    }
    return(w,h,t,dt)=>{
     rect(0,0,w,h,paper)
     const active=source[base]
     if([active.cut,active.scene].some(image=>image&&!image.complete)){
      if(from!==base)render(from,0,ctx)
      host.setAttribute('aria-busy','true')
      return
     }
     const k=reduced?1:1-exp(-max(.004,dt)/.128)
     sx=lerp(sx,ax,k);sy=lerp(sy,ay,k)
     if(abs(sx-ax)+abs(sy-ay)>.001)animate()
     progress=reduced?1:clamp(progress+dt/o.seconds)
     const s=smooth(0,1,progress)
     if(s<1){
      render(from,-s*dir,ctx)
      if(cross.width!==canvas.width||cross.height!==canvas.height){cross.width=canvas.width;cross.height=canvas.height}
      overlay.setTransform(ratio,0,0,ratio,0,0)
      overlay.fillStyle=paper;overlay.fillRect(0,0,w,h)
      render(base,(1-s)*dir,overlay)
      ctx.save();ctx.globalAlpha=s;ctx.drawImage(cross,0,0,w,h);ctx.restore()
      animate()
     }else render(base,0,ctx)
     dither(ctx,w,h,o.grain,o.seed)
     if(host.getAttribute('aria-busy')!=='false')host.setAttribute('aria-busy','false')
    }
  }
}
