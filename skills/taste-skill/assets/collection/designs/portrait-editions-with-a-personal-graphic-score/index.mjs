// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Anton\", Impact, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "label": "Fashion photography editions",
  "paper": "#17161b",
  "stock": "#f8f6ee",
  "ink": "#17161a",
  "byline": "Photograph by",
  "display": "Rail",
  "first": 1,
  "number": 1,
  "numbered": true,
  "scale": 0.951,
  "aspect": 0.658,
  "margin": 0.027,
  "spacing": 0.062,
  "baseline": 0.881,
  "lineWeight": 0.95,
  "density": 1,
  "depth": 0.91,
  "letterSize": 0.066,
  "ease": 0.089,
  "items": [
    {
      "src": "media/outdoor/outdoor-10.webp",
      "profile": "10",
      "name": "Brooke Cagle",
      "date": "20 Feb 2017",
      "title": "Street Style",
      "tint": "#eee9db",
      "pattern": "Pulse",
      "samples": "23 42 58 34 71 52 46 69 37 28 54 62 81 72 56 24 32 49 36 29 38 61 74 52 18 42 56 77 39 61 25",
      "offset": 0.493,
      "foot": 0.991,
      "scale": 0.993
    },
    {
      "src": "media/outdoor/outdoor-28.webp",
      "profile": "28",
      "name": "Clem Onojeghuo",
      "date": "26 Mar 2017",
      "title": "Leake Street",
      "tint": "#e1bda7",
      "pattern": "Trace",
      "samples": "15 68 23 84 54 59 14",
      "offset": 0.472,
      "foot": 0.996,
      "scale": 0.981
    },
    {
      "src": "media/outdoor/outdoor-32.webp",
      "profile": "32",
      "name": "Kris Atomic",
      "date": "14 Mar 2016",
      "title": "On the Catwalk",
      "tint": "#c5d3d9",
      "pattern": "Contour",
      "samples": "18 42 12 41 13 27 19 23",
      "offset": 0.518,
      "foot": 0.982,
      "scale": 0.993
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.56,1,0.005],"first":[0,14,1],"number":[1,999,1],"aspect":[0.52,0.83,0.002],"margin":[0.01,0.094,0.001],"spacing":[0.012,0.21,0.002],"baseline":[0.798,0.89,0.002],"lineWeight":[0.52,1.35,0.01],"density":[0.67,1.43,0.01],"depth":[0,1.35,0.01],"letterSize":[0.032,0.094,0.002],"ease":[0.04,0.28,0.002]}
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
  const host=element('div',root,'view-portrait-editions-with-a-personal-graphic-score')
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
    const vessels={"10":[960,640,434,189,107,441,"M458 216Q461 190 480 192Q518 185 519 235L525 249Q547 252 520 313L525 345L533 380L528 424L519 461L511 500L498 565L490 581L488 619Q487 630 465 625L467 597L476 570L478 560L484 502L488 467Q451 461 455 440L439 403L439 378L440 357L436 329L439 298L437 266L451 245L469 245L460 235L458 229L455 229Z M455 348L469 374L459 368Z M509 317L516 318L522 353Z"],"28":[960,1440,241,381,489,1004,"M483 436Q482 429 487 427L486 422L492 414L491 411Q494 404 501 404L503 400L511 397Q516 391 524 392L529 389Q537 385 544 387Q551 384 555 390L559 390L560 395L565 396L565 402L570 407L573 413L586 434L601 437Q608 439 605 452L600 460L595 459L599 468Q601 472 595 475L598 483L598 488L600 492L597 499Q602 520 582 521L581 526Q601 520 608 534Q665 546 676 563Q699 582 707 638L723 699L728 710L722 743Q726 776 660 785L669 808L663 821C676 883 646 921 636 960L644 979L641 990Q666 1066 658 1127L662 1143L655 1156L649 1158L642 1241L650 1283L645 1334Q655 1361 623 1375C597 1391 569 1379 575 1353Q586 1312 596 1280L602 1254L605 1201L598 1156L592 1149L591 1124L579 1034L563 986L566 962L550 890L542 873Q430 880 388 946L382 1037L375 1088L368 1163L378 1181Q396 1190 393 1216L356 1236L325 1264Q273 1302 243 1288L245 1272L279 1242L311 1188L321 1186L329 1157L321 1086L311 1083L313 1057L316 944Q311 894 361 866Q407 815 466 792L465 784C431 781 399 755 407 732L407 708L417 670L429 614Q436 571 479 552L521 529L517 492Q501 494 498 471L492 458Z M650 668L658 689L675 721L656 733L648 738L644 711Z M467 662L487 728L478 734L471 707Z M650 779L672 787L651 785Z"],"32":[960,640,278,195,113,391,"M300 257Q306 246 314 226Q329 179 354 208L360 262Q380 261 375 298L372 318L379 378L389 435L371 442Q377 473 365 519L369 537L372 554L364 562L347 566L347 537L354 520L351 479L351 445L335 446Q335 467 320 495L305 531L310 579L302 582L296 574L281 568L283 546L293 530L297 497L314 454L314 444L285 440L293 400L289 391L293 371L290 338L292 321L291 281L293 267Z M304 326L301 367L307 345Z M297 379L295 388L300 384Z M358 319L367 378L361 333Z"]}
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

    const models=values('items',20).map(spec=>{
     const a=String(spec.samples||'').trim().split(/[,\/\s]+/).slice(0,68).map(n=>clamp(num(n,50)/100))
     return {...spec,image:load(spec.src),sample:i=>a[mod(i,a.length)]}
    })
    const count=models.length
    let target=mod(o.first,count),scroll=target,solo=o.display==='Single'||count===1,close=Number(solo)
    let step=1,boxes=[],drag=null,hover=null,offsetX=0,offsetY=0
    host.tabIndex=0
    host.setAttribute('role','button')
    host.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Home End Escape Enter Space')
    function describe(){
     const index=mod(round(target),count),m=models[index]
     host.setAttribute('aria-label',[o.label,m.title,m.name,(index+1)+' of '+count,count===1?'':solo?'Show the rail':'Show this print'].filter(Boolean).join(', '))
     host.setAttribute('aria-pressed',String(solo))
     request()
    }
    function choose(index){
     if(count===1)return
     if(solo){solo=false}
     else {target=index;solo=true}
     describe()
    }
    on(host,'keydown',e=>{
     switch(e.key){
     case 'ArrowRight':target++;break
     case 'ArrowLeft':target--;break
     case 'Home':target-=mod(target,count);break
     case 'End':target+=count-1-mod(target,count);break
     case 'Escape':if(count>1)solo=false;break
     case ' ':case 'Enter':choose(target);break
     default:return
     }
     e.preventDefault();describe()
    })
    on(host,'click',e=>{if(!e.detail)choose(target)})
    function inside(x,y){return boxes.find(p=>abs(p.x-x)<p.w/2&&abs(p.y-y)<p.h/2)}
    on(host,'pointerdown',e=>{
     if(e.button||!e.isPrimary||drag)return
     const [x,y]=point(e),poster=inside(x,y)
     if(!poster)return
     drag={x,y,rail:scroll,prev:x,stamp:e.timeStamp,speed:0,index:poster.index,id:e.pointerId,moved:false}
     host.setPointerCapture(e.pointerId)
    })
    on(host,'pointermove',e=>{
     if(!e.isPrimary)return
     const [x,y]=point(e)
     hover=[x,y]
     if(drag&&drag.id===e.pointerId){
      if(hypot(x-drag.x,y-drag.y)>6)drag.moved=true
      if(drag.moved&&count>1){
       scroll=drag.rail-(x-drag.x)/step
       drag.speed=lerp(drag.speed,(drag.prev-x)/max(10,e.timeStamp-drag.stamp),.53)
       drag.prev=x;drag.stamp=e.timeStamp
      }
     }
     request()
    })
    on(host,'pointerleave',()=>{hover=null;request()})
    function release(e){
     if(!drag||e.pointerId!==drag.id)return
     const gesture=drag;drag=null
     if(e.type==='pointerup'&&!gesture.moved){choose(gesture.index);return}
     const speed=e.timeStamp-gesture.stamp<86?gesture.speed:0
     target=round(scroll+clamp(speed*139/step,-1.47,1.47))
     describe()
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])on(host,type,release)
    describe()

    // The engraving is computed once per sample sequence. Each path is an isoline
    // of the distance from two mirrored series of points, in print-width units.
    function contours(m){
     if(m.contours)return m.contours
     const N=134,W=N+1,H=ceil(N*1.93)
     const field=new Float32Array(W*(H+1)),path=new win.Path2D()
     const rails=[]
     for(let flip=0;flip<2;flip++){
      const pts=range(10,j=>[flip?1-.87*m.sample(9-j):m.sample(j),j*.243-.094])
      for(let i=1;i<pts.length;i++){
       const [x,y]=pts[i-1],[X,Y]=pts[i],dx=X-x,dy=Y-y
       rails.push([x,y,dx,dy,1/(dx*dx+dy*dy)])
      }
     }
     const dx=.1095
     for(let j=0;j<=H;j++)for(let i=0;i<W;i++){
      const x=i/N,y=j/N
      let d=10
      for(const [a,b,u,v,q] of rails){
       const t=clamp(((x-a)*u+(y-b)*v)*q)
       const z=sqrt((x-a-t*u)**2+(y-b-t*v)**2)
       d=min(d,z)-dx*.25*clamp(1-abs(d-z)/dx)**2
      }
      field[j*W+i]=d
     }
     const delta=.08/o.density
     for(let j=0;j<H;j++)for(let i=0;i<N;i++){
      const k=j*W+i
      const p=field[k],q=field[k+1],r=field[k+W+1],s=field[k+W]
      const lo=min(p,q,r,s),hi=max(p,q,r,s)
      const z=(ceil(lo/delta-.45)+.45)*delta
      if(z>hi)continue
      let hit=false
      const add=(a,b,x,y,X,Y)=>{
       if((a<z)===(b<z))return
       const t=(z-a)/(b-a)
       path[hit?'lineTo':'moveTo']((i+lerp(x,X,t))/N,(j+lerp(y,Y,t))/N)
       hit=!hit
      }
      add(p,q,0,0,1,0);add(q,r,1,0,1,1);add(r,s,1,1,0,1);add(s,p,0,1,0,0)
     }
     m.contours=path
     return path
    }
    function score(m,height){
     const sample=m.sample,k=o.lineWeight,dye=o.ink
     if(m.pattern==='Pulse'){
      const n=round(30*o.density)
      for(let i=-1;i<=n;i++){
       const x=(i+.5)/n,y=(.057+.886*sample(i))*height
       const span=.138+.049*sample(i+3)
       line(x,-.1,x,height+.1,dye,.00355*k)
       line(x,y-span/2,x,y+span/2,dye,min(.019,.621/n)*k)
      }
     }else if(m.pattern==='Contour'){
      ctx.save()
      ctx.translate(-.032,0);ctx.scale(1.064,height/1.316)
      ctx.strokeStyle=dye;ctx.lineWidth=.0294*k/o.density;ctx.lineCap='round'
      ctx.stroke(contours(m))
      ctx.restore()
     }else{
      ctx.save();ctx.scale(1,height)
      const x=.062+.135*sample(0),y=.132+sample(1)*.14
      const z=.708+sample(3)*.258,p0=.59+sample(2)*.12
      const a=.27+.154*sample(4),b=.493+(1-num(m.scale,1))*.42
      ctx.beginPath();ctx.moveTo(a-.25,-.16)
      ctx.bezierCurveTo(a-.13,.26,p0+.16,.167,p0,-.074)
      ctx.moveTo(-.13,.53)
      ctx.bezierCurveTo(.12,.59,.22,.93,.194,1.12)
      ctx.moveTo(a,b);ctx.lineTo(.713,b)
      ctx.bezierCurveTo(.855,b,.739,.77,1.14,.718)
      ink(dye,.044*k)
      ctx.beginPath();ctx.moveTo(x,-.15);ctx.lineTo(x,.313)
      ctx.bezierCurveTo(x,.458,.235,.407,.286,.587)
      ctx.bezierCurveTo(.384,.934,.48,.935,.75,1.1)
      ctx.moveTo(.081,1.12);ctx.bezierCurveTo(.103,.734,.23,.701,.318,.424)
      ctx.bezierCurveTo(.389,.201,.49,y,z-.093,y)
      ctx.quadraticCurveTo(z,y,z,y+.093);ctx.lineTo(z,.473)
      ctx.quadraticCurveTo(z,.568,1.12,.552)
      ink(dye,.0094*k)
      for(const [u,v] of [[x,.304],[z,.41]])line(u-.022,v,u+.022,v,dye,.009*k)
      line(.754,y-.017,.754,y+.017,dye,.009*k)
      line(-.13,.182,1.25,.182,rgba(dye,.38),.0014*k)
      ctx.restore()
     }
    }

    function poster(m,index,W,H,dx,dy){
     const side=o.margin*W
     const y=.079*H,right=W-side,span=W-side*2,height=H*.891-y
     rect(0,0,W,H,o.stock,W*.006)
     ctx.save()
     rect(side,y,span,height,m.tint||o.stock)
     ctx.clip()
     const pic=readObject(m.image,m.profile)
     const foot=clamp(num(m.foot,.99),.7,1),base=o.baseline*H
     const length=min(clamp(num(m.scale,1),.3,1.52)*height*.956,(base-y-.005*H))
     const X=clamp(num(m.offset,.5)) * span+side
     ctx.save()
     ctx.translate(side+dx*W,y+dy*W)
     ctx.scale(span,span)
     score(m,height/span)
     ctx.restore()
     if(pic){
      const ph=length/foot,pw=ph*pic.naturalWidth/pic.naturalHeight
      const factor=min(1,span*.986/pw),l=pw*factor,r=ph*factor
      const origin=clamp(X-l/2,side,right-l)
      ctx.drawImage(pic,origin,base-r*foot,l,r)
     }
     ctx.restore()
     const upper=s=>String(s||'').toUpperCase()
     txt(upper(o.byline),W*.5,H*.022,.022*W,o.ink,500,'center',W*.8,smallFace,.126)
     txt(upper(m.name),W*.5,H*.049,W*.0438,o.ink,400,'center',span*.927,face,.008)
     txt(upper(m.date),W*.5,H*.916,.024*W,o.ink,500,'center',W*.82,smallFace,.062)
     txt(upper(m.title),W*.5,H*.953,W*o.letterSize,o.ink,400,'center',W*(o.numbered?.704:.88),face,.004)
     if(o.numbered){
      const serial=String(o.number+index).padStart(2,'0')
      const box=W*.049
      rect(side,H*.969-box,box,box,o.ink)
      txt(serial,side+box*.5,H*.969-box*.5,W*.026,o.stock,500,'center',box*.837,smallFace,0)
      const k=W*.0065
      for(let n=0;n<count&&n<8;n++){
       const h=W*(index%8===n?.046:.022)
       const x=right-n*k*1.72-k
       rect(x,H*.969-h,k,h,o.ink)
      }
     }
    }
    return (w,h,t,dt)=>{
     rect(0,0,w,h,paper)
     const smoothing=reduced?1:1-exp(-max(.004,dt)/o.ease)
     const settle=(a,b)=>abs(b-a)<.00034?b:lerp(a,b,smoothing)
     if(!drag)scroll=settle(scroll,target)
     close=settle(close,Number(solo))
     const awake=hover&&!drag
     const x=awake?(hover[0]/w-.5)*.043*o.depth:0,y=awake?(hover[1]/h-.5)*.046*o.depth:0
     offsetX=settle(offsetX,x);offsetY=settle(offsetY,y)
     if(!reduced&&((!drag&&scroll!==target)||close!==Number(solo)||offsetX!==x||offsetY!==y))animate()
     const H=min(h,w/o.aspect)*o.scale,W=o.aspect*H
     step=W*(1+o.spacing)
     const X=w/2,Y=h/2
     boxes=[]
     const bounds=min(w,step*count-W*o.spacing*.27)
     ctx.save();ctx.beginPath();ctx.rect(X-bounds/2,0,bounds,h);ctx.clip()
     const times=ceil(min(count/2+1,bounds/(2*step)+1))
     for(let i=round(scroll)-times;i<=round(scroll)+times;i++){
      const index=mod(i,count),dx=i-scroll
      const opacity=1-clamp(abs(dx))*close
      const x=X+dx*step
      if(opacity<.003||abs(x-X)>bounds/2+W/2)continue
      if(opacity>.5)boxes.push({x,y:Y,w:W,h:H,index:i})
      ctx.save()
      ctx.translate(round(x-W/2),round(Y-H/2))
      ctx.globalAlpha=opacity
      poster(models[index],index,W,H,offsetX,offsetY)
      ctx.restore()
     }
     ctx.restore()
    }
  }
}
