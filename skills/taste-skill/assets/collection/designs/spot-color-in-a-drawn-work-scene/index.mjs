// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.18,
  "follow": true,
  "returnHome": true,
  "paper": "#fcf8ef",
  "ink": "#282422",
  "colors": [
    "#efc1a0",
    "#8c462e",
    "#ff892e",
    "#c5835a",
    "#372a32"
  ],
  "label": "Two dressmakers examining a pattern in a sewing studio",
  "speed": 0.53,
  "stroke": 0.97,
  "roomInk": 0.84,
  "focus": 0.5,
  "movement": 0.78,
  "backdropImage": "",
  "figureImage": "",
  "patchImage": "",
  "showRoom": true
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
  const limits={"speed":[0,4,0.05],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"stroke":[0.62,1.4,0.02],"roomInk":[0.15,1,0.01],"focus":[0,1,0.01],"movement":[0,1,0.01]}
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
  const host=element('div',root,'view-spot-color-in-a-drawn-work-scene')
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

    let inkTone=o.ink
    const weight=o.stroke,cloth=paper
    const light=c(0),umber=c(1),gold=c(2),skin=c(3),hair=c(4)
    const drawing=(d,f=paper,lw=2.8)=>path(d,f,inkTone,lw*weight)
    const pen=(d,w=2.2,k=inkTone)=>path(d,'',k,w*weight)
    const pupil=(x,y,r,k=inkTone)=>bead(x,y,r,k)
    const E=(x,y,a,b,k=paper,rot=0,lw=2.2)=>oval(x,y,a,b,k,inkTone,lw*weight,rot)
    const st=(x,y,X,Y,lw=2,k=inkTone)=>line(x,y,X,Y,k,lw*weight)
    const hatched=(x,y,n,gap=5,length=12,a=0,w=1.6)=>{
     group(x,y,a,1,()=>{for(let j=0;j<n;j++){st(j*gap,cos(j*3),j*gap+6,length+2*sin(1.7*j),w)}})
    }
    function spool(x,y,z){
     group(x,y,0,z,()=>{
       E(0,0,21,5)
       drawing('M-16 -5L-14 -39L15 -40L17 -3Q2 3 -16 -5Z')
       for(let j=0;j<7;j++)pen('M-14 '+(-5-j*4.6)+'l30 -3.2',1.45)
       E(0,-40,20,5);E(0,-40,5,1.8,inkTone)
     })
    }
    function dummy(){
     drawing('M951 511L941 217L955 215L964 504Z')
     drawing('M922 93L924 123C904 139 862 133 846 169C830 204 845 251 858 284Q867 300 849 345C834 379 829 407 831 447Q921 471 1051 450C1052 401 1047 357 1019 318Q1007 300 1026 247C1048 185 1030 151 993 143L964 129L964 93Z')
     E(943,94,23,5)
     drawing('M937 92Q926 73 941 72Q957 72 949 92Z',inkTone)
     pen('M922 125Q938 133 962 129 M887 147C850 197 881 240 884 293Q867 399 872 443 M994 141Q1015 206 993 299Q1023 378 1018 453 M942 130Q934 322 943 447 M857 288Q940 309 1017 290 M854 304Q966 323 1015 301',1.9)
     drawing('M892 136Q911 168 947 180L962 201Q979 164 987 139Q978 129 976 142L954 182Q913 142 892 136Z')
     pen('M1013 165C970 211 941 272 884 292M1026 179Q1004 214 957 248Q948 276 930 296M1014 311Q988 340 961 348',2.2)
     hatched(992,351,7,5,21,-.19)
    }
    function sewing(){
     drawing('M-20 558L83 507L282 506L311 545L265 563L-20 569Z')
     drawing('M39 523L219 518L217 462C218 432 200 429 168 431L93 434L93 449L38 447L34 380Q39 363 59 362L254 362Q279 362 276 384L286 509L306 527L266 544L36 547Z')
     drawing('M40 523L266 522L269 546L35 548Z')
     pen('M218 515L273 515L280 507 M193 376L269 375 M203 378L204 418 M61 451L61 473L72 474L72 450 M65 475L65 513L81 515 M57 489L46 489L46 469 M118 385L118 415L173 416L173 382Z M132 389L130 407 M143 392L142 408 M152 390L152 409 M160 392L160 407 M228 398L248 399 M247 430L244 491',2.2)
     E(269,407,13,28);E(274,406,7,22)
     E(83,391,13,14);E(83,391,6,6)
     E(238,459,10,12);pupil(238,459,4)
     hatched(124,402,7,6,6,-.3,1)
     spool(184,356,1)
     spool(227,356,.91)
     pen('M186 316Q97 287 79 375L67 412L59 485 M89 535C144 512 113 506 103 511Q91 523 186 528',1.6)
    }
    function note(x,y,r,style){
     group(x,y,r,1,()=>{
       drawing('M-2 0L148 -3L150 174Q133 183 0 175Z')
       drawing('M55 -7L102 -10L103 10L50 12Z',paper,1.7)
       if(style===0){
        pen('M58 31Q56 42 39 44L21 80L40 86L50 74L49 101L28 137C59 149 108 147 125 135L101 97L99 70L112 84L126 73L103 43L84 31Q74 45 58 31Z M50 96L101 93M61 37L74 57L85 35 M73 58L72 87 M62 106L57 135M86 106L94 136 M72 108L74 136')
        hatched(37,148,12,6,6,0,1.13)
       }else if(style===1){
        pen('M32 117Q59 80 46 27L105 29Q87 83 126 116L121 146L36 144Z M89 38L76 72L59 35 M67 127L74 111L80 128 M24 63L24 148 M16 71L24 61L32 71M14 139L24 149L31 139')
        ctx.setLineDash([6,5]);pen('M74 83L74 141 M50 34L100 35M38 138L116 139',1.4);ctx.setLineDash([])
       }else{
        pen('M17 51Q84 25 131 48 M26 73L92 68 M38 92L103 87 M77 132L52 114L83 106L104 133Q83 147 52 140L38 136L61 119')
       }
     })
    }
    function wall(){
     ctx.save();inkTone=mix(paper,o.ink,o.roomInk)
     for(let j=0;j<23;j++){const x=17+j*45;st(x,24,x+sin(j)*4,301,1.45)}
     for(let j=0;j<=6;j++){const y=34+j*43;st(15,y,1006,y+3*cos(j),1.35)}
     note(69,84,-.09,0);note(196,47,.095,1);note(364,67,-.04,2);note(552,46,-.07,0);note(682,94,.05,1)
     drawing('M0 520L1127 476L1120 559L0 585Z')
     pen('M0 538L930 517 M308 534L309 574 M349 531L349 572')
     dummy()
     sewing()
     drawing('M1057 509L1047 404L1133 390L1119 501Z')
     for(let j=0;j<5;j++)group(1082+j*4,432,-.46+j*.21,.92,()=>{
      drawing('M-6 0L-3 -97L1 -116L6 -98L6 0Z')
      pen('M-3 -97L4 -98')
     })
     drawing('M1041 454L1140 450L1134 546Q1092 556 1050 549Z')
     hatched(1063,510,8,7,23,-.32)
     inkTone=o.ink;ctx.restore()
    }
    function handTape(){
     drawing('M478 225C514 231 500 328 474 522L492 528C516 359 537 233 496 214Z',gold,2.4)
     for(let j=0;j<34;j++){const u=j/33;st(511-33*u*u,255+j*8,511-33*u*u+(j%4===0?13:7),256+j*8,1.65)}
     drawing('M588 218Q623 232 603 477L617 478Q642 236 604 211Z',gold,2.4)
     for(let j=0;j<25;j++)st(616-.18*j,262+8*j,616-.18*j+(j%4===0?9:5),262+8*j,1.45)
    }
    function shirt(){
     drawing('M489 205Q447 201 403 246C381 278 360 377 332 405Q310 419 334 469L384 485Q391 438 418 401L416 481L392 578L644 578L669 237L619 208Z')
     drawing('M474 205Q491 245 540 241Q609 234 610 214L643 257L608 470Q520 492 413 470Q410 373 439 295Z')
     ctx.save()
     ctx.clip(new Path2D('M476 218L608 231L636 288L610 467Q500 490 410 468Q415 372 444 297Z'))
     for(let j=0;j<16;j++){
      const y=243+j*15
      pen('M409 '+y+'q75 '+(34-j)+' 242 16',3.5)
     }
     ctx.restore()
     pen('M428 366Q411 398 406 422 M366 365L392 388 M350 407Q364 407 385 430M437 250Q420 302 404 311 M418 457L395 535M424 471L418 559 M416 485Q483 503 608 491 M540 503Q553 543 545 581 M460 483Q435 531 414 526')
     pupil(534,491,4)
     drawing('M467 249Q441 310 429 401L426 482L450 440L467 307L475 260Z')
     drawing('M329 439Q342 420 377 448L388 470L344 487Q322 468 329 439Z')
     handTape()
    }

    const backdrop=load(o.backdropImage),figure=load(o.figureImage),patch=load(o.patchImage)
    function firstHead(x,nod,shut){
     group(554,225,nod,1,()=>{
      ctx.translate(-554,-225)
      drawing('M507 207Q486 162 498 131C506 95 542 70 576 77C645 81 636 154 645 217Q656 283 609 342L611 247Q606 228 576 241L538 258Q516 325 553 352C506 341 482 316 486 263Q487 217 490 196L460 219Q484 160 500 136',umber)
      path('M519 116L549 113Q555 234 609 235L604 275Q547 281 521 265Z',light)
      path('M535 219Q561 269 606 264L606 277Q539 268 535 219Z',umber)
      drawing('M531 120Q542 93 575 101Q637 115 620 202C610 228 613 244 600 260Q585 275 556 253Q523 228 531 120Z',light,1.8)
      path('M500 180Q512 96 555 91C624 82 632 149 628 194L612 199Q603 181 595 137L597 193L571 189L564 171L560 190L541 189L532 219L509 271Z',umber)
      pen('M496 161Q481 238 501 307M543 98C497 150 499 252 521 312M552 106Q520 176 530 245Q528 315 549 341 M587 103Q622 109 627 176 M565 107C542 147 546 169 540 194 M582 122L586 178M563 165L562 192M596 149L605 192M620 198Q624 271 611 307M607 251L595 267 M552 248Q569 263 586 264 M508 199Q489 277 521 321',2.2)
      pen('M566 83Q525 85 506 131M542 194L546 159 M556 109Q551 151 556 180M577 124L578 182M609 187L599 131 M598 269L604 279M532 223Q530 253 537 278',1.45)
      pen('M541 195Q553 187 565 194M595 192Q611 186 616 190',3)
      pen('M544 200Q556 207 567 201M595 200Q603 206 612 201',3)
      if(shut<.85){oval(560+x,204,3.8,4*(1-shut),inkTone);oval(604+x,203,3.5,4*(1-shut),inkTone)}
      pen('M580 200L589 222Q591 226 582 226M570 226L574 227M569 239Q580 235 593 235Q598 237 604 234M581 244Q589 247 596 243',2.25)
      pen('M572 94L591 149M541 132Q526 220 539 282M509 197Q495 269 518 306',1.4,light)
      for(const [u,v] of [[552,219],[555,216],[561,221],[600,217],[604,215]])pupil(u,v,1.12)
     })
    }
    function jacket(){
     drawing('M634 329Q662 290 717 278L799 244Q887 248 924 289C960 337 911 453 917 505L931 576L701 591L691 527Q657 439 634 329Z')
     pen('M676 309Q662 343 699 364 M686 410L704 483 M849 276Q913 285 922 319 M900 322Q879 354 872 407L856 443 M915 361Q886 378 873 404 M823 553Q863 536 905 557 M672 443L678 455')
     drawing('M707 295L736 354L771 325L803 362L844 262L808 241Z')
     pen('M768 334Q783 411 773 490M779 340L787 453 M707 325L728 356 M804 414L848 418L838 478L801 475Z M807 423L842 425',2.2)
     for(let j=0;j<4;j++)E(775+j*1.72,361+j*38,4,4)
     drawing('M910 297Q955 344 927 407L916 501Q907 547 843 553L820 487C822 471 856 416 858 396')
     pen('M856 454Q886 443 895 451 M840 468Q876 463 888 473 M903 395Q903 332 921 320')
     drawing('M818 478L863 484Q887 514 862 556L829 552Z',cloth)
     E(855,541,3.5,4,inkTone)
     hatched(843,492,4,5,12,.2)
    }
    function secondHead(x,nod,shut){
     group(752,298,nod,1,()=>{
      ctx.translate(-752,-298)
      path('M741 302L778 322L806 298L815 214Z',skin)
      path('M732 301L781 320L809 248Z',umber)
      drawing('M692 198C685 213 688 235 692 251L698 268Q697 282 715 295Q727 315 743 319Q773 324 798 267C807 274 823 266 824 246L812 165L715 158Z',skin,2)
      drawing('M692 219Q684 202 742 212Q758 218 771 247L800 253C808 232 818 254 810 264Q836 261 851 224Q864 187 853 149Q809 86 746 114C695 118 666 157 681 188Q675 216 692 219Z',hair)
      drawing('M768 121C752 95 774 80 789 94C787 73 814 67 830 83C848 66 869 84 866 99C891 103 899 126 882 142C895 159 881 182 851 176',hair)
      pen('M684 201Q684 157 718 143M726 126Q693 166 698 189M728 157Q699 207 715 204M751 138Q731 171 742 205M774 133Q805 161 802 204M798 224Q842 193 819 162M805 239Q842 228 844 198M784 108Q764 93 785 86M827 99Q835 81 850 95M875 137Q853 143 865 159',1.5,mix(hair,light,.57))
      pen('M708 142C668 156 666 186 685 194M772 116C758 88 790 74 802 97M862 121Q900 152 872 170M795 99Q818 83 830 112 M843 237Q820 256 830 267 M735 180Q712 204 728 216 M791 231L806 216',1.8)
      pen('M687 230Q697 241 707 241M727 246Q758 239 771 253',4.1)
      pen('M691 243Q697 251 709 251 M727 256Q741 269 756 261M760 259L753 263 M712 252L710 271Q701 275 707 280L718 280M718 295Q729 290 746 294 M725 301Q734 304 743 300 M804 253Q808 248 810 252',2.6)
      if(shut<.8){oval(704+x,251,3.7,4.1*(1-shut),inkTone);oval(738+x,263,4.6,4.6*(1-shut),inkTone)}
      E(807,268,7.8,10,gold,.4,1.7)
      E(812,278,10,10,gold,0,1.8)
      for(let j=0;j<5;j++)pupil(743+j*5.2,276+sin(j*2.7)*3,1.15)
     })
    }
    function papers(nod){
     drawing('M367 503Q342 504 336 492L329 467Q328 446 342 445L392 467L392 497Q387 504 367 503Z',light)
     group(373,472,nod*.7,1,()=>{
       ctx.translate(-373,-472)
       drawing('M293 394Q354 432 414 462Q464 518 530 576L386 500L338 465Z')
       pen('M332 425L400 464L480 537 M364 452L403 474',1.5)
     })
     drawing('M337 469Q329 467 332 477Q341 494 365 492L375 487Q376 483 348 476Z',light,1.9)
     pen('M342 492Q368 502 380 493M349 481L362 487',1.6)
     drawing('M701 522L741 511Q791 556 814 570Q818 584 776 595L737 600Q697 600 688 562Z',skin)
     group(641,521,nod,1,()=>{
       ctx.translate(-641,-521)
       drawing('M478 423Q530 455 649 425L692 538L647 564Q558 538 478 423Z')
       if(patch?.naturalWidth)show(patch,567,456,77,66,'contain')
       else{
         group(607,491,-.24,1,()=>{
           for(let j=0;j<7;j++)group(0,0,tau*j/7,1,()=>{drawing('M0 -3C-18 -16 -12 -32 0 -29Q16 -23 0 -3Z',cloth,1.8)})
           E(0,1,8,7,gold,0,1.75)
           pen('M0 9L10 36Q19 22 32 19Q28 37 10 36 M8 33Q4 19 -13 21Q-11 28 8 33',1.9)
         })
       }
       pen('M532 460L558 464 M544 469L566 475 M642 447L655 471 M655 528L670 522',1.6)
     })
     drawing('M606 554Q602 543 612 546L624 558Q616 541 627 548L638 559Q632 542 646 551L656 555Q669 546 671 552Q674 571 653 582Q617 596 606 554Z',light,2.1)
     pen('M624 558L639 580M638 559Q652 578 659 574M656 556L667 566',1.7)
     drawing('M839 494C803 491 754 451 721 457Q700 465 683 464Q671 464 677 473L705 478L678 485Q666 488 674 494Q683 499 712 493L687 517Q678 528 688 529L700 527Q683 540 698 542Q734 536 752 512Q758 504 775 522L821 544C835 538 841 518 839 494Z',skin,2.2)
     pen('M698 526L724 502M703 478Q726 476 732 468M717 493L726 488M690 524L699 518M689 489L680 490M731 512Q742 501 757 497M805 525L823 531',1.9)
     drawing('M715 558Q727 553 740 522Q744 515 751 524L746 547Q762 531 779 535L807 551Q821 563 814 577Q796 588 776 594',skin,2.2)
     drawing('M716 583L730 573L824 541L829 551L735 584Z',gold,2)
     drawing('M716 583L730 573L735 584Z',cloth,1.8)
     path('M716 583L722 578L725 583Z',inkTone)
     drawing('M731 561Q742 561 760 545C767 539 785 535 778 550Q763 570 744 575',skin,2.1)
     drawing('M757 578L782 563C807 545 817 558 810 568Q797 582 774 586',skin,2.1)
     pen('M775 578L792 566 M767 543Q768 549 776 550 M799 554L803 561M744 574Q741 568 744 564',1.6)
    }
    function desk(){
     drawing('M-28 593L1166 560L1165 789L-12 770Z')
     pen('M98 605L270 598M975 587L1099 584M264 681L405 680M988 663L1146 657',1.5)
     drawing('M367 608L587 593L650 677L381 682Z')
     drawing('M381 583L570 577L592 648L391 666Z')
     pen('M411 597L467 596L491 621L477 649 M470 594L530 590L559 625L499 633 M476 601L490 604 M411 615L444 612',1.7)
     ctx.save();ctx.setLineDash([6,6]);pen('M399 649L575 635L559 587',1.6);ctx.restore()
     group(901,611,.17,1,()=>{
       drawing('M-215 13Q-110 -14 30 -9Q81 -8 101 17L78 25C27 -9 -43 13 -210 37Z',gold,2.2)
       for(let j=0;j<30;j++)st(-194+9*j,11-13*sin(j*.094),-194+9*j,(j%4===0?25:17)-13*sin(j*.094),1.6)
       drawing('M101 17Q119 40 95 67L71 67Q87 40 78 25Z',gold,1.8)
     })
     spool(163,642,1.25)
     spool(217,633,.8)
     E(1023,650,57,20);drawing('M967 648Q966 615 1008 609Q1068 603 1079 643Q1047 664 967 648Z')
     for(let j=0;j<6;j++){
      const u=971+j*20,v=598+11*cos(j*2.8)
      st(1016+(j-2.5)*12,627+sin(j*4)*6,u,v,1.9)
      E(u,v,4,4,gold)
     }
     pen('M167 641C197 658 324 622 292 654C272 675 250 627 335 654M227 649Q208 673 151 680 M758 688L990 685',1.7)
    }
    return(w,h,t,dt)=>{
     const [x,y,a]=follow(dt),dx=(x-.5)*a*o.movement,dy=(y-.5)*a*o.movement
     const wave=.017*o.movement*sin(t*2.4),nod=wave+dx*.068+dy*.018
     const blink=offset=>reduced||!o.speed?0:smooth(.112,0,abs(mod(t+offset,3.8)-2.85))
     rect(0,0,w,h,paper)
     const scale=min(h/710,w/830)
     const pan=clamp(w/scale,830,1150)
     const left=w*.5-(pan*.5+(1150-pan)*o.focus)*scale
     group(left,(h-710*scale)*.5,0,scale,()=>{
       if(o.showRoom)group(-dx*11,-dy*4,0,1,()=>{
          if(backdrop?.naturalWidth)show(backdrop,0,0,1150,710)
          else wall()
       })
       if(!figure?.naturalWidth){shirt();firstHead(dx*5,-nod,blink(0));jacket();secondHead(dx*4,nod,blink(.66))}
       desk()
       if(figure?.naturalWidth)show(figure,0,0,1150,710,'contain')
       else papers(nod*1.66)
     })
    }
  }
}
