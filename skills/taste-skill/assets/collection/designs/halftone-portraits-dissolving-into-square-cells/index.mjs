// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Explore the halftone portrait group",
  "paper": "#fdfcf9",
  "ink": "#f13f22",
  "grid": 9,
  "density": 1,
  "scale": 0.988,
  "pitch": 3.72,
  "screen": 14,
  "softness": 1.04,
  "spread": 1,
  "seed": 185,
  "grain": 0.17,
  "items": [
    {
      "src": "media/outdoor/outdoor-28.webp",
      "name": "Street light",
      "profile": "28",
      "eyeX": 0.66,
      "eyeY": 0.073,
      "size": 1,
      "offsetX": 0,
      "offsetY": 0,
      "light": 1.04
    },
    {
      "name": "Unspoken",
      "src": "media/outdoor/outdoor-17.webp",
      "profile": "17",
      "eyeX": 0.425,
      "eyeY": 0.336,
      "size": 1,
      "offsetX": 0,
      "offsetY": 0,
      "light": 1.31
    },
    {
      "name": "After Dark",
      "src": "media/outdoor/outdoor-8.webp",
      "profile": "8",
      "eyeX": 0.34,
      "eyeY": 0.25,
      "size": 1,
      "offsetX": 0,
      "offsetY": 0,
      "light": 1.15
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
  const limits={"scale":[0.61,1,0.005],"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"grid":[6,15,1],"density":[0.18,1.8,0.01],"pitch":[1.2,6,0.05],"screen":[5,23,1],"softness":[0.12,1.52,0.01],"spread":[0.68,1.14,0.005]}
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
  const host=element('div',root,'view-halftone-portraits-dissolving-into-square-cells')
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
    const vessels={"8":[960,640,499,33,258,607,"M516 640L518 621L515 613L519 601L520 572L525 531L521 480Q517 438 530 415C537 395 566 357 587 332C589 306 592 299 605 288C577 296 553 269 564 235Q559 225 560 204L558 193Q551 180 549 184Q550 187 546 191L544 199Q535 216 515 206L512 183L508 168L511 160Q500 144 505 131L508 116Q499 63 562 44L579 38Q623 30 653 48Q668 58 671 71Q678 77 678 88Q683 102 694 106Q717 109 716 146Q720 164 718 179Q736 193 716 225Q702 231 715 265L726 295C752 332 750 338 753 387C757 425 748 437 744 451L734 514L731 565Q716 598 728 623L738 640Z M566 238C560 266 578 289 603 284L611 280Q595 285 588 274L572 253Z"],"9":[960,640,312,43,449,597,"M330 640L359 594Q324 609 315 551C313 519 336 480 350 463L368 416Q372 381 397 338L411 304L423 298Q422 270 446 251C431 229 426 173 450 135Q459 82 505 59L516 47L540 49L570 44L598 60Q649 83 670 173L679 181L691 185L708 207L715 232L709 228Q729 263 725 305Q743 307 757 377L742 375C731 453 688 507 664 548L659 604L668 640Z"],"17":[960,1440,92,116,611,744,"M129 860C122 784 87 729 96 662Q101 605 149 599Q135 582 156 573C204 556 209 552 227 440C124 301 161 110 385 135C400 96 498 126 538 212Q621 276 631 394C635 448 612 480 595 495L620 565L639 593L626 588L659 613L639 606L670 629L645 619L650 636L620 675Q665 702 686 767L701 789L685 791L704 860Z M154 590Q168 575 193 577L172 584L167 594Z"],"19":[960,638,218,75,609,563,"M221 638L253 489Q258 443 307 421C315 362 352 299 368 248Q394 177 435 120L469 94Q508 71 561 82L579 92Q641 85 663 140C685 175 711 267 725 315L749 376Q789 447 781 488C815 510 812 552 823 638Z"],"22":[960,1440,320,427,485,733,"M358 1160L343 1147L321 1146L334 1100Q331 1064 337 1027L343 1018L328 983Q310 960 349 919L363 884L368 857Q362 830 383 781L393 727L401 699Q412 642 459 649L494 643Q502 604 534 546L572 477C591 452 630 423 666 438Q737 406 725 500L734 529L737 582L746 638Q769 631 772 712L775 721Q808 745 796 791L780 825Q766 855 710 869L695 876L682 991L663 997Q679 1032 694 1160Z M691 598L705 609L709 652L697 656Z M405 1066L395 1078L394 1105L401 1086Z"],"28":[960,1440,241,381,489,1004,"M483 436Q482 429 487 427L486 422L492 414L491 411Q494 404 501 404L503 400L511 397Q516 391 524 392L529 389Q537 385 544 387Q551 384 555 390L559 390L560 395L565 396L565 402L570 407L573 413L586 434L601 437Q608 439 605 452L600 460L595 459L599 468Q601 472 595 475L598 483L598 488L600 492L597 499Q602 520 582 521L581 526Q601 520 608 534Q665 546 676 563Q699 582 707 638L723 699L728 710L722 743Q726 776 660 785L669 808L663 821C676 883 646 921 636 960L644 979L641 990Q666 1066 658 1127L662 1143L655 1156L649 1158L642 1241L650 1283L645 1334Q655 1361 623 1375C597 1391 569 1379 575 1353Q586 1312 596 1280L602 1254L605 1201L598 1156L592 1149L591 1124L579 1034L563 986L566 962L550 890L542 873Q430 880 388 946L382 1037L375 1088L368 1163L378 1181Q396 1190 393 1216L356 1236L325 1264Q273 1302 243 1288L245 1272L279 1242L311 1188L321 1186L329 1157L321 1086L311 1083L313 1057L316 944Q311 894 361 866Q407 815 466 792L465 784C431 781 399 755 407 732L407 708L417 670L429 614Q436 571 479 552L521 529L517 492Q501 494 498 471L492 458Z M650 668L658 689L675 721L656 733L648 738L644 711Z M467 662L487 728L478 734L471 707Z M650 779L672 787L651 785Z"]}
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

    const people=values('items',5).map(s=>({s,image:load(s.src)}))
    const plans=[
     [[.485,.385,.246]],
     [[.359,.301,.194],[.661,.568,.181]],
     [[.437,.25,.166],[.231,.487,.155],[.637,.585,.159]],
     [[.294,.245,.144],[.671,.232,.137],[.229,.618,.137],[.611,.644,.151]],
     [[.303,.195,.121],[.629,.175,.119],[.471,.42,.113],[.175,.639,.116],[.757,.644,.122]]
    ]
    let old='',board=[],cells=[]
    function form(image,eyeX,eyeY,top,bottom,D,ratio){
     // Draw a threshold screen only at the lower cut. The rest of the exposure stays continuous.
     const R=clamp(round(D*ratio),86,1820),p=R/D
     const canvas=element('canvas'),s=canvas.getContext('2d')
     canvas.width=canvas.height=R
     const unit=max(1.45,o.pitch*p*clamp(D/605,.69,1.22))
     const cx=R*eyeX,cy=R*eyeY,crown=R*top
     const edge=min(bottom*R,R-unit*1.7)
     const fade=max(unit*2.7,crown*.402*o.softness)
     s.fillStyle='#000';s.beginPath()
     const X1=max(0,floor((cx-1.49*crown)/unit)),X2=min(ceil(R/unit),ceil((cx+1.49*crown)/unit))
     for(let i=X1;i<=X2;i++){
      const x=(i+.5)*unit,dx=abs(x-cx)/crown
      const stop=edge-crown*(.077*dx*dx+.46*smooth(.87,1.54,dx)+.017*sin(i*.36))
      const start=floor((stop-fade)/unit)*unit
      s.rect(i*unit-.04,0,unit+.08,max(0,start))
      for(let y=start+unit*.34;y<stop+unit*.2;y+=unit){
       const r=unit*.75*pow(1-smooth(start-unit,stop,y),.51)
       if(r<.06)continue
       const x1=x+(round(y/unit)%2)*unit*.46
       s.moveTo(x1+r,y);s.arc(x1,y,r,0,tau)
      }
     }
     s.fill()
     s.globalCompositeOperation='source-in'
     const height=crown/clamp(num(image.s.eyeY,.35),.026,.9)
     const width=height*image.pic.width/image.pic.height
     s.drawImage(image.pic,cx-width*clamp(num(image.s.eyeX,.5)),cy-crown,width,height)
     return canvas
    }
    function compose(D,ratio){
     board=people.map((p,i)=>{
      const [u,v,r]=plans[people.length-1][i]
      const x=clamp(.5+(u-.5)*o.spread+num(p.s.offsetX)/o.grid,.14,.86)
      const y=clamp(.46+(v-.46)*o.spread+num(p.s.offsetY)/o.grid,.135,.77)
      const crown=min(y-.018,r*clamp(num(p.s.size,1),.57,1.34))
      const bottom=min(.97,y+crown*1.61)
      const pic=exposed(readObject(p.image,p.s.profile),0,clamp(num(p.s.light,1.08),.5,2.1),1.136)
      const art=pic?form({...p,pic},x,y,crown,bottom,D,ratio):null
      return {x,y,crown,bottom,art}
     })
     // A few linked runs hug the crown, outside shoulder and feet of the group.
     const n=o.grid,rnd=random(o.seed),map=new Map()
     const top=board.reduce((a,b)=>a.y-a.crown<b.y-b.crown?a:b)
     const right=board.reduce((a,b)=>a.x+a.crown>b.x+b.crown?a:b)
     const low=board.reduce((a,b)=>a.bottom>b.bottom?a:b)
     const left=board.reduce((a,b)=>a.x<b.x?a:b)
     const stamp=(ix,iy,style,front)=>{
      const i=round(ix),j=round(iy)
      if(i<0||i>=n||j<0||j>=n)return
      const blocked=board.some(b=>{
       const dx=abs((i+.5)/n-b.x)-.5/n,dy=abs((j+.5)/n-b.y)-.5/n
       return dx<b.crown*.79 && dy<b.crown*.85
      })
      map.set(i+n*j,{i,j,style,front:front&&!blocked})
     }
     const run=(b,u,v,parts)=>{
      const x=round((b.x+u*b.crown)*n-.5),y=round((b.y+v*b.crown)*n-.5)
      for(const [dx,dy,style,front] of parts)stamp(x+dx,y+dy,style,!!front)
     }
     run(top,.45,-1.23,[[0,0,2],[1,0,1],[-2,1,1],[-3,1,0]])
     run(right,1.54,-1.32,[[0,0,2],[0,1,2],[0,2,2],[0,3,0,1],[-1,4,0,1],[-2,4,1,1]])
     run(top,2.13,-.45,[[0,0,0],[1,-1,1]])
     run(left,.73,1.68,[[0,0,0,1],[-1,1,2,1],[-2,1,1]])
     run(low,-.33,1.91,[[0,0,2,1],[1,0,2,1],[1,-1,1,1],[2,0,0,1]])
     if(people.length===1)run(left,-1.43,.05,[[0,0,0],[0,1,1],[0,2,2]])
     const target=round((map.size||6)*o.density*(n/9)**.62)
     const extra=Array.from(map.values())
     for(let i=0;i<target*12&&map.size<target;i++){
      const p=extra[floor(rnd()*extra.length)]
      if(!p)break
      const a=floor(rnd()*4)*PI/2
      stamp(p.i+cos(a),p.j+sin(a),floor(rnd()*3),rnd()<.63)
     }
     cells=Array.from(map.values()).map(v=>({...v,order:rnd()})).sort((a,b)=>a.order-b.order).slice(0,target)
    }
    function screen(item,D,x,y,engage){
     const unit=D/o.grid,X=item.i*unit,Y=item.j*unit
     const dots=o.screen,k=unit/dots
     const response=engage*(1-smooth(.016,.257,hypot((item.i+.5)/o.grid-x,(item.j+.5)/o.grid-y)))
     if(item.style===0){rect(X,Y,unit+.1,unit+.1,o.ink);return}
     ctx.save();ctx.beginPath();ctx.rect(X,Y,unit+.2,unit+.2);ctx.clip()
     ctx.fillStyle=o.ink;ctx.beginPath()
     if(item.style===1){
      const half=k*(.43+.32*response)
      for(let i=0;i<dots;i++)for(let j=0;j<dots;j++){
       const a=X+(i+.5)*k,b=Y+(j+.5)*k
       ctx.moveTo(a+half,b);ctx.arc(a,b,half,0,tau)
      }
     }else{
      const side=k*(1+response*.95)
      for(let i=-1;i<=dots;i++)for(let j=-1;j<=dots;j++)if((i+j)%2===0)ctx.rect(X+i*k-.5*(side-k),Y+j*k-.5*(side-k),side+.07,side+.07)
     }
     ctx.fill();ctx.restore()
    }
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt)
     rect(0,0,w,h,paper)
     const D=min(w,h)*o.scale
     const signature=[D,ratio,...people.map(p=>p.image?.complete?p.image.naturalWidth:0)].join('_')
     if(signature!==old){old=signature;compose(D,ratio)}
     ctx.save();ctx.translate((w-D)/2,(h-D)/2)
     const px=(x*w-(w-D)/2)/D,py=(y*h-(h-D)/2)/D
     for(const tile of cells)if(!tile.front)screen(tile,D,px,py,a)
     for(const entry of board)if(entry.art)ctx.drawImage(entry.art,0,0,D,D)
     for(const tile of cells)if(tile.front)screen(tile,D,px,py,a)
     ctx.restore()
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
