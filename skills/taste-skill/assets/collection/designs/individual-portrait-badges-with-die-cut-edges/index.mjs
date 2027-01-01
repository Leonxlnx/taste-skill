// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Anton\", Impact, sans-serif",
  "label": "Portrait editions",
  "paper": "#f4f2ed",
  "ink": "#fffdf3",
  "transparent": true,
  "upright": false,
  "count": 3,
  "first": 0,
  "stampImage": "",
  "stampSize": 0.127,
  "points": 13,
  "spacing": 0.167,
  "scale": 0.921,
  "tilt": 1,
  "bandHeight": 0.267,
  "letterSize": 0.147,
  "seconds": 0.56,
  "monochrome": 1,
  "shadow": 0.058,
  "items": [
    {
      "src": "media/outdoor/outdoor-28.webp",
      "name": "Street light",
      "profile": "28",
      "eyeX": 0.66,
      "eyeY": 0.073,
      "crown": 0.29,
      "shape": "Square",
      "shell": "#deef43",
      "window": "#3c39c7",
      "band": "#481e48",
      "star": "#fe542b",
      "angle": -9
    },
    {
      "name": "Unspoken",
      "src": "media/outdoor/outdoor-17.webp",
      "profile": "17",
      "eyeX": 0.425,
      "eyeY": 0.336,
      "crown": 0.318,
      "shape": "Arch",
      "shell": "#fb5834",
      "window": "#efadf6",
      "band": "#402779",
      "star": "#ffc924",
      "angle": 8
    },
    {
      "name": "Midday",
      "src": "media/outdoor/outdoor-22.webp",
      "profile": "22",
      "eyeX": 0.65,
      "eyeY": 0.16,
      "crown": 0.295,
      "shape": "Square",
      "shell": "#93df9c",
      "window": "#fd623a",
      "band": "#1830ba",
      "star": "#ffde48",
      "angle": -6
    },
    {
      "name": "After dark",
      "src": "media/outdoor/outdoor-8.webp",
      "profile": "8",
      "eyeX": 0.34,
      "eyeY": 0.25,
      "crown": 0.304,
      "shape": "Arch",
      "shell": "#5029cc",
      "window": "#f7a3d8",
      "band": "#182551",
      "star": "#c5f948",
      "angle": 10
    },
    {
      "name": "First snow",
      "src": "media/outdoor/outdoor-19.webp",
      "profile": "19",
      "eyeX": 0.546,
      "eyeY": 0.407,
      "crown": 0.355,
      "shape": "Square",
      "shell": "#f696dd",
      "window": "#4631e7",
      "band": "#513577",
      "star": "#a7ee37",
      "angle": -10
    }
  ],
  "swap": true,
  "printWeight": 400,
  "allCaps": true,
  "spread": 1,
  "stampPaper": false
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
  const limits={"scale":[0.48,1.04,0.01],"count":[1,6,1],"first":[0,14,1],"stampSize":[0.032,0.185,0.002],"points":[5,27,1],"spacing":[0,0.67,0.01],"tilt":[0,1.8,0.01],"bandHeight":[0.19,0.36,0.005],"letterSize":[0.068,0.217,0.002],"seconds":[0.2,1.3,0.01],"monochrome":[0,1,0.01],"shadow":[0,0.3,0.005],"printWeight":[200,900,1],"spread":[0,1,0.005]}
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
  const host=element('div',root,'view-individual-portrait-badges-with-die-cut-edges')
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
    const vessels={"8":[960,640,499,33,258,607,"M516 640L518 621L515 613L519 601L520 572L525 531L521 480Q517 438 530 415C537 395 566 357 587 332C589 306 592 299 605 288C577 296 553 269 564 235Q559 225 560 204L558 193Q551 180 549 184Q550 187 546 191L544 199Q535 216 515 206L512 183L508 168L511 160Q500 144 505 131L508 116Q499 63 562 44L579 38Q623 30 653 48Q668 58 671 71Q678 77 678 88Q683 102 694 106Q717 109 716 146Q720 164 718 179Q736 193 716 225Q702 231 715 265L726 295C752 332 750 338 753 387C757 425 748 437 744 451L734 514L731 565Q716 598 728 623L738 640Z M566 238C560 266 578 289 603 284L611 280Q595 285 588 274L572 253Z"],"17":[960,1440,92,116,611,744,"M129 860C122 784 87 729 96 662Q101 605 149 599Q135 582 156 573C204 556 209 552 227 440C124 301 161 110 385 135C400 96 498 126 538 212Q621 276 631 394C635 448 612 480 595 495L620 565L639 593L626 588L659 613L639 606L670 629L645 619L650 636L620 675Q665 702 686 767L701 789L685 791L704 860Z M154 590Q168 575 193 577L172 584L167 594Z"],"19":[960,638,218,75,609,563,"M221 638L253 489Q258 443 307 421C315 362 352 299 368 248Q394 177 435 120L469 94Q508 71 561 82L579 92Q641 85 663 140C685 175 711 267 725 315L749 376Q789 447 781 488C815 510 812 552 823 638Z"],"22":[960,1440,320,427,485,733,"M358 1160L343 1147L321 1146L334 1100Q331 1064 337 1027L343 1018L328 983Q310 960 349 919L363 884L368 857Q362 830 383 781L393 727L401 699Q412 642 459 649L494 643Q502 604 534 546L572 477C591 452 630 423 666 438Q737 406 725 500L734 529L737 582L746 638Q769 631 772 712L775 721Q808 745 796 791L780 825Q766 855 710 869L695 876L682 991L663 997Q679 1032 694 1160Z M691 598L705 609L709 652L697 656Z M405 1066L395 1078L394 1105L401 1086Z"],"28":[960,1440,241,381,489,1004,"M483 436Q482 429 487 427L486 422L492 414L491 411Q494 404 501 404L503 400L511 397Q516 391 524 392L529 389Q537 385 544 387Q551 384 555 390L559 390L560 395L565 396L565 402L570 407L573 413L586 434L601 437Q608 439 605 452L600 460L595 459L599 468Q601 472 595 475L598 483L598 488L600 492L597 499Q602 520 582 521L581 526Q601 520 608 534Q665 546 676 563Q699 582 707 638L723 699L728 710L722 743Q726 776 660 785L669 808L663 821C676 883 646 921 636 960L644 979L641 990Q666 1066 658 1127L662 1143L655 1156L649 1158L642 1241L650 1283L645 1334Q655 1361 623 1375C597 1391 569 1379 575 1353Q586 1312 596 1280L602 1254L605 1201L598 1156L592 1149L591 1124L579 1034L563 986L566 962L550 890L542 873Q430 880 388 946L382 1037L375 1088L368 1163L378 1181Q396 1190 393 1216L356 1236L325 1264Q273 1302 243 1288L245 1272L279 1242L311 1188L321 1186L329 1157L321 1086L311 1083L313 1057L316 944Q311 894 361 866Q407 815 466 792L465 784C431 781 399 755 407 732L407 708L417 670L429 614Q436 571 479 552L521 529L517 492Q501 494 498 471L492 458Z M650 668L658 689L675 721L656 733L648 738L644 711Z M467 662L487 728L478 734L471 707Z M650 779L672 787L651 785Z"]}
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

    const models=values('items',18).map(spec=>({...spec,image:load(spec.src)}))
    const stamp=load(o.stampImage),amount=min(models.length,o.count)
    const A=1.38,H=A-o.bandHeight
    let hovered=-1,focused=-1,spread=o.spread
     on(root,'badge:deal',e=>{
       if(Number.isFinite(e.detail?.progress)){spread=clamp(e.detail.progress);request()}
     })
    host.setAttribute('role','group');host.setAttribute('aria-label',o.label)
    const badges=range(amount,i=>{
     const button=element('button',host)
     button.type='button'
     const id=mod(o.first+i,models.length)
     button.setAttribute('aria-label',models[id].name)
     on(button,'pointerenter',e=>{if(e.pointerType!=='touch'){hovered=i;request()}})
     on(button,'pointerleave',()=>{hovered=-1;request()})
     on(button,'focus',()=>{focused=button.matches(':focus-visible')?i:-1;request()})
     on(button,'blur',()=>{focused=-1;request()})
     on(button,'click',()=>{
       const index=badges[i].current,model=models[index]
       const detail={index,name:model.name,render:width=>printFile(model,width)}
       const event=new win.CustomEvent('badge:choose',{bubbles:true,cancelable:true,detail})
       if(host.dispatchEvent(event)&&o.swap)flip(i)
     })
     on(button,'keydown',e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowDown'){badges[mod(i+1,amount)].button.focus();e.preventDefault()}
      if(e.key==='ArrowLeft'||e.key==='ArrowUp'){badges[mod(i-1,amount)].button.focus();e.preventDefault()}
     })
     return {button,current:id,next:id,turn:1,lift:0}
    })
    function flip(i){
     const b=badges[i]
     if(b.turn<1)return
     function start(slot,next){
      slot.next=next;slot.turn=0
      slot.button.setAttribute('aria-label',models[next].name)
     }
     if(models.length===amount&&amount>1){
      const neighbor=badges[mod(i+1,amount)]
      if(neighbor.turn<1)return
      start(neighbor,b.current)
      start(b,neighbor.current)
     }else{
      let next=mod(b.current+1,models.length)
      for(let n=0;n<models.length&&badges.some(s=>s.next===next);n++)next=mod(next+1,models.length)
      start(b,next)
     }
     request()
    }
    function press(ctx,ratio,forPaper=false){
     const {rect,txt}=lettering(ctx,o)
     function cut(x,y,w,h,top,bottom){
     ctx.beginPath();ctx.roundRect(x,y,w,h,[top,top,bottom,bottom])
    }
    function rosette(x,y,r,fill){
     if(o.stampPaper&&stamp?.naturalWidth){ctx.beginPath();ctx.arc(x,y,r*1.35,0,tau);ctx.fillStyle=fill;ctx.fill()}
     if(show(stamp,x-r,y-r,2*r,2*r,'contain',.5,.5,ctx))return
     ctx.save();ctx.translate(x,y)
     ctx.beginPath()
     const at=(a,k)=>[r*k*cos(a),r*k*sin(a)]
     for(let j=0;j<o.points;j++){
      const a=j*tau/o.points,b=tau/o.points
      if(j===0)ctx.moveTo(...at(a,.81))
      ctx.bezierCurveTo(...at(a+b*.14,1.08),...at(a+b*.83,1.08),...at(a+b,.81))
     }
     ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.restore()
    }
    function print(spec,U,outlined){
     const dome=spec.shape==='Arch',R=dome?.5:.056
     ctx.save()
     ctx.scale(U,U)
     ctx.translate(-.5,-A/2)
     cut(0,0,1,A,R,.054)
     if(outlined){ctx.strokeStyle='#14223e';ctx.lineWidth=.039;ctx.stroke()}
     ctx.save();ctx.shadowBlur=U*.035*ratio;ctx.shadowOffsetY=U*.018*ratio;ctx.shadowColor=rgba('#180f0d',forPaper?0:o.shadow)
     ctx.fillStyle=spec.shell;ctx.fill();ctx.restore()
     ctx.clip()
     ctx.save()
     const bottom=dome?H:H-.052
     if(dome)cut(.054,.055,.892,bottom-.055,.446,.01)
     else {ctx.beginPath();ctx.ellipse(.5,(bottom+.065)/2,.387,(bottom-.065)/2,0,0,tau)}
     ctx.fillStyle=spec.window;ctx.fill();ctx.clip()
     const pic=exposed(readObject(spec.image,spec.profile),1-o.monochrome,1.12,1.07)
     if(pic){
      const eyeX=clamp(num(spec.eyeX,.5)),eyeY=clamp(num(spec.eyeY,.35),.025,.84)
      const level=H*.516
      const height=max((bottom-level+.01)/(1-eyeY),clamp(num(spec.crown,.32),.14,.55)/eyeY)
      const width=height*pic.width/pic.height
      ctx.drawImage(pic,.5-width*eyeX,level-height*eyeY,width,height)
     }
     ctx.restore()
     rect(0,H,1,A-H,spec.band)
     rosette(dome?.746:.818,dome?.22:.193,o.stampSize,spec.star)
     ctx.restore()
     // Set lettering in real CSS pixels for precise measurement on small labels.
     txt(o.allCaps?String(spec.name||'').toUpperCase():String(spec.name||''),0,(H/2)*U,U*min(o.letterSize,o.bandHeight*.714),o.ink,o.printWeight,'center',U*.858,face,o.allCaps?.012:-.018)
    }
     return print
    }
    const print=press(ctx,ratio)
    async function printFile(model,width=1280){
     const W=clamp(round(num(width,1280)),96,3072),sheet=element('canvas')
     const images=[model.image,stamp].filter(Boolean)
     await Promise.all(images.map(im=>im.decode?.()))
     await doc.fonts?.load(o.printWeight+' 24px '+face,model.name||'')
     sheet.width=W; sheet.height=ceil(A*W)
     const g=sheet.getContext('2d')
     g.translate(W*.5,sheet.height*.5)
     press(g,1,true)(model,W,false)
     return sheet
    }
    return(w,h,t,dt)=>{
     if(!o.transparent)rect(0,0,w,h,paper)
     const turn=o.upright?0:min(22,12*o.tilt)*rad
     const dx=cos(turn)+A*sin(turn),dy=sin(turn)+A*cos(turn)
     const gx=dx+o.spacing,gy=dy+o.spacing+.121
     let cols=1,rows=amount,unit=0
     for(let n=1;n<=amount;n++){
      const r=ceil(amount/n)
      const s=min(w/(gx*n-o.spacing+.103),h/(gy*r-o.spacing+.059))
      if(s>unit){cols=n;rows=r;unit=s}
     }
     const U=unit*o.scale
     for(let i=0;i<amount;i++){
      const b=badges[i],r=floor(i/cols),col=i%cols,last=min(cols,amount-r*cols)
      const endX=w/2+(col-(last-1)*.5)*unit*gx
      const endY=h/2+((r-(rows-1)*.5)*gy+(o.upright||last===1?0:i%2?.067:-.045))*unit
      const flight=reduced?1:smooth(i*.402/amount,1-(amount-1-i)*.402/amount,spread)
       const arc=sin(flight*PI)
       const X=lerp(w*.5+(i-(amount-1)/2)*U*.167,endX,flight)
       const Y=lerp(h*.59,endY,flight)-arc*U*.075
       const goal=Number(i===hovered||i===focused)
      b.lift=lerp(b.lift,goal,reduced?1:1-exp(-max(.004,dt)/.13))
      if(abs(goal-b.lift)>.001)animate()
      b.turn=reduced?1:clamp(b.turn+dt/o.seconds)
      if(b.turn<1)animate()
      else b.current=b.next
      const phase=smooth(0,1,b.turn),spec=models[phase<.5?b.current:b.next]
      const angle=o.upright?0:rad*clamp(num(spec.angle)*o.tilt,-22,22)*(1-.69*b.lift)+(.5-flight*.5)*(i%2?.54:-.54)
      const u=U*(.86+.14*flight+.024*b.lift),y=Y-b.lift*U*.026
      const hit=[X,y,U,angle].join('/')
      if(b.box!==hit){
       b.box=hit
       Object.assign(b.button.style,{left:(X-U/2)+'px',top:(y-U*A/2)+'px',width:U+'px',height:(U*A)+'px',transform:'rotate('+angle+'rad)'})
      }
      ctx.save();ctx.translate(X,y);ctx.rotate(angle)
      ctx.transform(max(.003,abs(cos(phase*PI))),.056*sin(phase*tau),0,1-.054*sin(phase*PI),0,0)
      print(spec,u,focused===i)
      ctx.restore()
     }
    }
  }
}
