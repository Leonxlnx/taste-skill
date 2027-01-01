// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Move a photographer’s accessories around the portrait",
  "paper": "#fff8eb",
  "sky": "#dbf1ff",
  "mount": "#b4b1ac",
  "colors": [
    "#a3eb19",
    "#7950d2"
  ],
  "model": {
    "name": "Midday",
    "src": "media/outdoor/outdoor-22.webp",
    "profile": "22",
    "eyeX": 0.65,
    "eyeY": 0.16
  },
  "items": [
    {
      "src": "media/objects/retro.webp",
      "profile": "3",
      "name": "Rangefinder",
      "size": 0.258,
      "tilt": -6,
      "lead": 0
    },
    {
      "src": "media/objects/retro.webp",
      "profile": "glasses",
      "name": "Spectacles",
      "size": 0.255,
      "tilt": 97,
      "lead": 4
    },
    {
      "src": "media/clasp/climbing-clip.webp",
      "profile": "",
      "name": "Key ring",
      "size": 0.216,
      "tilt": 21,
      "lead": -2
    },
    {
      "src": "media/analog/analog-19.webp",
      "profile": "film",
      "name": "Film cartridge",
      "size": 0.169,
      "tilt": 4,
      "lead": 0
    },
    {
      "src": "media/objects/retro.webp",
      "profile": "watch",
      "name": "Watch",
      "size": 0.346,
      "tilt": -12,
      "lead": 0
    }
  ],
  "botanicals": [
    {
      "name": "Herb",
      "src": "media/fluent-garden/herb.png",
      "x": -0.263,
      "y": 0.126,
      "angle": -35,
      "size": 0.442
    },
    {
      "name": "Blossom",
      "src": "media/fluent-garden/blossom.png",
      "x": 0.191,
      "y": -0.227,
      "angle": 18,
      "size": 0.29
    }
  ],
  "speed": 0.72,
  "scale": 1.033,
  "phase": 56,
  "radiusX": 0.336,
  "radiusY": 0.362,
  "incline": -8,
  "portrait": 0.249,
  "portraitAspect": 0.754,
  "zoom": 0.85,
  "monochrome": 0.966,
  "depth": 0.17,
  "pixels": 28,
  "botanicalTint": 0.89,
  "atlas": false,
  "atlasX": 0,
  "atlasY": 0,
  "columns": 2,
  "rows": 2,
  "botanicalPrint": true,
  "transparent": false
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
  const limits={"scale":[0.56,1.08,0.005],"speed":[0,4,0.05],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"phase":[-180,180,1],"radiusX":[0.246,0.495,0.002],"radiusY":[0.23,0.54,0.002],"incline":[-45,45,1],"portrait":[0.13,0.321,0.002],"portraitAspect":[0.54,1,0.005],"zoom":[0.6,1.52,0.01],"monochrome":[0,1,0.01],"depth":[0,0.48,0.002],"pixels":[10,88,1],"botanicalTint":[0,1,0.01],"atlasX":[-0.25,0.25,0.001],"atlasY":[-0.25,0.25,0.001],"columns":[1,8,1],"rows":[1,8,1]}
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
  const host=element('div',root,'view-objects-circulating-around-a-cutout-portrait')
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
    // An optional external phase for narrative scroll, timed media and scene cuts.
    // Use follow:false and speed:0 when a parent owns the viewing position.
    let externalPhase=null
    on(root,'image:seek',event=>{
     if(event.target!==root)return
     const d=event.detail
     if(d===null)externalPhase=null
     else{
      const x=typeof d==='number'?d:d?.x
      if(!Number.isFinite(x))return
      const y=Number.isFinite(d?.y)?d.y:initial[1]
      externalPhase=[clamp(x),clamp(y),Number.isFinite(d?.pressure)?clamp(d.pressure):1]
     }
     request()
    })
    function through(t,dt){
     if(externalPhase)return externalPhase
     const [x,y,a]=follow(dt)
     if(!speed())return [x,y,a]
     const k=asin(clamp((initial[0]-.5)/.661,-1,1))
     const phase=clamp(.5+.661*sin(1.47*t+k))
     return [lerp(phase,x,a),y,a]
    }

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
    const portraitOf=(()=>{const vessels={"8":[960,640,499,33,258,607,"M516 640L518 621L515 613L519 601L520 572L525 531L521 480Q517 438 530 415C537 395 566 357 587 332C589 306 592 299 605 288C577 296 553 269 564 235Q559 225 560 204L558 193Q551 180 549 184Q550 187 546 191L544 199Q535 216 515 206L512 183L508 168L511 160Q500 144 505 131L508 116Q499 63 562 44L579 38Q623 30 653 48Q668 58 671 71Q678 77 678 88Q683 102 694 106Q717 109 716 146Q720 164 718 179Q736 193 716 225Q702 231 715 265L726 295C752 332 750 338 753 387C757 425 748 437 744 451L734 514L731 565Q716 598 728 623L738 640Z M566 238C560 266 578 289 603 284L611 280Q595 285 588 274L572 253Z"],"17":[960,1440,92,116,611,744,"M129 860C122 784 87 729 96 662Q101 605 149 599Q135 582 156 573C204 556 209 552 227 440C124 301 161 110 385 135C400 96 498 126 538 212Q621 276 631 394C635 448 612 480 595 495L620 565L639 593L626 588L659 613L639 606L670 629L645 619L650 636L620 675Q665 702 686 767L701 789L685 791L704 860Z M154 590Q168 575 193 577L172 584L167 594Z"],"19":[960,638,218,75,609,563,"M221 638L253 489Q258 443 307 421C315 362 352 299 368 248Q394 177 435 120L469 94Q508 71 561 82L579 92Q641 85 663 140C685 175 711 267 725 315L749 376Q789 447 781 488C815 510 812 552 823 638Z"],"22":[960,1440,320,427,485,733,"M358 1160L343 1147L321 1146L334 1100Q331 1064 337 1027L343 1018L328 983Q310 960 349 919L363 884L368 857Q362 830 383 781L393 727L401 699Q412 642 459 649L494 643Q502 604 534 546L572 477C591 452 630 423 666 438Q737 406 725 500L734 529L737 582L746 638Q769 631 772 712L775 721Q808 745 796 791L780 825Q766 855 710 869L695 876L682 991L663 997Q679 1032 694 1160Z M691 598L705 609L709 652L697 656Z M405 1066L395 1078L394 1105L401 1086Z"],"28":[960,1440,241,381,489,1004,"M483 436Q482 429 487 427L486 422L492 414L491 411Q494 404 501 404L503 400L511 397Q516 391 524 392L529 389Q537 385 544 387Q551 384 555 390L559 390L560 395L565 396L565 402L570 407L573 413L586 434L601 437Q608 439 605 452L600 460L595 459L599 468Q601 472 595 475L598 483L598 488L600 492L597 499Q602 520 582 521L581 526Q601 520 608 534Q665 546 676 563Q699 582 707 638L723 699L728 710L722 743Q726 776 660 785L669 808L663 821C676 883 646 921 636 960L644 979L641 990Q666 1066 658 1127L662 1143L655 1156L649 1158L642 1241L650 1283L645 1334Q655 1361 623 1375C597 1391 569 1379 575 1353Q586 1312 596 1280L602 1254L605 1201L598 1156L592 1149L591 1124L579 1034L563 986L566 962L550 890L542 873Q430 880 388 946L382 1037L375 1088L368 1163L378 1181Q396 1190 393 1216L356 1236L325 1264Q273 1302 243 1288L245 1272L279 1242L311 1188L321 1186L329 1157L321 1086L311 1083L313 1057L316 944Q311 894 361 866Q407 815 466 792L465 784C431 781 399 755 407 732L407 708L417 670L429 614Q436 571 479 552L521 529L517 492Q501 494 498 471L492 458Z M650 668L658 689L675 721L656 733L648 738L644 711Z M467 662L487 728L478 734L471 707Z M650 779L672 787L651 785Z"]}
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
    return readObject})()
    const objectOf=(()=>{const vessels={"3":[500,375,158,107,189,121,"M159 226L159 122L166 118L167 113L179 108L200 109L205 116L206 111L219 111L221 116L226 113L237 113L240 118L308 118L310 112L335 112L337 118L345 121L346 227Z"],"film":[960,640,432,332,98,93,"M434 385L445 373L439 369L445 362L439 356L450 340L457 344L464 334L474 341L522 378L527 380L518 391L497 417L492 413L486 422Z"],"glasses":[1800,1350,264,298,252,653,"M282 302L321 302C340 323 414 319 465 373L498 346C509 344 517 377 504 382L476 404C512 582 377 566 342 599Q328 631 351 640C396 654 523 673 470 862L496 881Q507 893 498 916L488 920L454 889C425 918 338 923 313 948L277 948C243 736 311 644 305 611C293 533 248 464 282 302Z M334 506Q354 458 451 383Q401 332 323 338Z M339 562Q332 486 460 409C514 517 390 604 339 562Z M296 361C277 414 274 514 301 541Z M325 666Q441 644 465 745Q486 818 453 850C380 810 343 749 325 666Z M329 756L326 906Q382 919 438 874Q373 824 329 756Z M301 706L279 804L287 878Z"],"watch":[1800,1350,1298,82,233,1179,"M1349 149L1349 100Q1351 82 1396 84Q1451 81 1454 102L1454 152Q1474 168 1450 192L1457 426L1466 436L1473 478Q1513 508 1522 562L1530 565L1530 575L1521 578Q1514 627 1483 652L1481 681L1466 692L1471 1188Q1469 1230 1434 1257L1417 1254Q1377 1229 1378 1180L1360 690L1343 683L1342 656Q1257 574 1336 488L1336 461L1353 456L1345 434L1354 422L1357 190Q1343 173 1349 149Z M1358 140L1358 105Q1361 98 1396 99L1393 141Z M1407 141L1413 98L1446 102L1444 142Z"]}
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
    return readObject})()

    const tones=new Map()
    function exposed(pic,saturation=0,light=1,contrast=1){
     if(!pic?.naturalWidth)return null
     if(tones.has(pic))return tones.get(pic)
     const layer=element('canvas'),p=layer.getContext('2d')
     layer.naturalWidth=layer.width=pic.naturalWidth
     layer.naturalHeight=layer.height=pic.naturalHeight
     p.filter='grayscale('+(1-clamp(saturation))+') brightness('+light+') contrast('+contrast+')'
     p.drawImage(pic,0,0)
     tones.set(pic,layer)
     return layer
    }

    const sitter=o.model||defaults.model,raw=load(sitter.src)
    const outfit=values('items',14).map(s=>({...s,art:load(s.src)}))
    const accents=o.botanicalPrint?values('botanicals',5).map(s=>({...s,art:load(s.src)})):[]
    // The image cache retains ONE decoded sheet. Cut out one transparent cell per
    // item at its native resolution, once. Don't transfer adjacent edge samples.
    function fromSheet(item){
      if(!o.atlas)return objectOf(item.art,item.profile)
      if(item.cell)return item.cell
      const src=item.art
      if(!src?.naturalWidth||!src.complete)return null
      const id=clamp(Math.trunc(num(item.profile,outfit.indexOf(item))),0,o.columns*o.rows-1)
      const width=src.naturalWidth/o.columns,height=src.naturalHeight/o.rows
      const plate=element('canvas'),p=plate.getContext('2d')
      plate.naturalWidth=plate.width=max(1,floor(width))
      plate.naturalHeight=plate.height=max(1,floor(height))
      p.drawImage(src,width*((id%o.columns)+o.atlasX),height*(floor(id/o.columns)+o.atlasY),width,height,0,0,plate.width,plate.height)
      item.cell=plate
      return plate
    }
    function sprite(item,i){
     if(!item.art?.naturalWidth||item.art.complete===false)return null
     if(item.square)return item.square
     const surface=element('canvas'),p=surface.getContext('2d')
     surface.width=surface.height=o.pixels
     show(item.art,0,0,o.pixels,o.pixels,'contain',.5,.5,p)
     p.globalCompositeOperation='source-atop'
     p.globalAlpha=o.botanicalTint;p.fillStyle=c(i);p.fillRect(0,0,o.pixels,o.pixels)
     item.square=surface
     return surface
    }
    return(w,h,t,dt)=>{
     const [x,y,a]=externalPhase||follow(dt)
     if(!o.transparent)rect(0,0,w,h,stops(ctx.createLinearGradient(0,0,0,h),[o.sky,[.59,paper],paper]))
     const largest=outfit.reduce((z,p)=>max(z,clamp(num(p.size,.21),.056,.63)),.01)
     const R=o.portrait,Q=R/o.portraitAspect,beta=o.incline*rad
     const lateral=outfit.reduce((long,item)=>{
      const image=fromSheet(item)
      if(!image)return long
      const a=num(item.tilt)*rad-beta
      const span=(abs(cos(a))*image.naturalWidth+abs(sin(a))*image.naturalHeight)/max(image.naturalWidth,image.naturalHeight)
      return max(long,.5*span*clamp(num(item.size,.22),.05,.63))
     },.06)
     const A=max(o.radiusX,R+lateral+.011),B=max(o.radiusY,Q*.94)
     const extentX=hypot(A*cos(beta),B*sin(beta))+largest*.55
     const extentY=max(Q,hypot(B*cos(beta),A*sin(beta)))+largest*.57*(1+o.depth)
     const D=min(w/(2*extentX),h/(2*extentY))*o.scale
     ctx.save();ctx.translate(w*.5,h*.5)
     for(let i=0;i<accents.length;i++){
      const item=accents[i],art=sprite(item,i)
      if(!art)continue
      const size=D*clamp(num(item.size,.25),.025,.8)
      ctx.save();ctx.translate(D*num(item.x),D*num(item.y));ctx.rotate(num(item.angle)*rad)
      ctx.imageSmoothingEnabled=false
      ctx.drawImage(art,-size/2,-size/2,size,size)
      ctx.restore()
     }
     const sequence=outfit.map((item,i)=>{
      const phi=t*.384+(o.phase+num(item.lead))*rad+tau*(i/outfit.length+(x-.5)*.81)
      const u=A*cos(phi),v=B*sin(phi),z=sin(phi)
      const left=u*cos(beta)-v*sin(beta),top=v*cos(beta)+u*sin(beta)
      const size=clamp(num(item.size,.226),.05,.63)*(1+o.depth*z)
      const angle=rad*(num(item.tilt)+6.4*sin(phi*2)+(y-.5)*8)
      return {item,left,top,z,size,angle}
     }).sort((a,b)=>a.z-b.z)
     function prop(p){
      const pic=fromSheet(p.item)
      if(!pic)return
      const size=p.size*D
      ctx.save();ctx.translate(D*p.left,D*p.top);ctx.rotate(p.angle)
      ctx.shadowColor=rgba('#162039',.12);ctx.shadowBlur=D*.01*ratio;ctx.shadowOffsetY=ratio*D*.006
      show(pic,-size/2,-size/2,size,size,'contain')
      ctx.restore()
     }
     for(const item of sequence)if(item.z<0)prop(item)
     ctx.save()
     ctx.rotate(rad*(-7+(y-.5)*9))
     ctx.beginPath();ctx.ellipse(0,0,D*R,D*Q,0,0,tau)
     ctx.fillStyle=o.mount;ctx.fill();ctx.clip()
     const pic=exposed(portraitOf(raw,sitter.profile),1-o.monochrome,1.02,1.068)
     if(pic){
       const e=clamp(num(sitter.eyeY,.31),.057,.86),eyeX=clamp(num(sitter.eyeX,.5))
       const gh=D*Q,ey=-gh*.205
       const H=max(gh*1.25/(1-e),gh*.61*o.zoom/e)
       const W=H*pic.width/pic.height
       ctx.drawImage(pic,-W*eyeX,ey-H*e,W,H)
     }
     ctx.restore()
     for(const item of sequence)if(item.z>=0)prop(item)
     ctx.restore()
    }
  }
}
