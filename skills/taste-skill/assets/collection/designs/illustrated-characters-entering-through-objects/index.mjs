// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.12,
  "follow": true,
  "returnHome": true,
  "paper": "#fff4df",
  "ink": "#251b33",
  "colors": [
    "#fffef9",
    "#ffbf27",
    "#5557e4",
    "#fa593b",
    "#78ebc5",
    "#f19767"
  ],
  "speed": 0.63,
  "label": "A photographer disappears into a camera and emerges from a print",
  "stroke": 1,
  "movement": 0.81,
  "reveal": 0.89,
  "space": 0.03,
  "markImage": "",
  "scene": "Pair",
  "items": [
    {
      "part": "Camera",
      "src": ""
    },
    {
      "part": "Print",
      "src": ""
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
  const limits={"speed":[0,4,0.05],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"stroke":[0.56,1.46,0.01],"movement":[0,1.2,0.01],"reveal":[0,1,0.01],"space":[0,0.16,0.01]}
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
  const host=element('div',root,'view-illustrated-characters-entering-through-objects')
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

    const D=o.ink,Q=o.stroke,white=c(0),marigold=c(1),blue=c(2),red=c(3),mint=c(4),skin=c(5),indigo=mix(blue,D,.41),shadow=mix(red,D,.26)
    const F=(d,k=white,l=2.7)=>path(d,k,D,l*Q)
    const P=(d,l=2.8,k=D)=>path(d,'',k,l*Q)
    const L=(x,y,X,Y,n=2.7,k=D)=>line(x,y,X,Y,k,n*Q)
    const E=(x,y,a,b,k=white,l=2.8,rotation=0)=>oval(x,y,a,b,k,D,l*Q,rotation)
    const B=(x,y,w,h,k,r=2,l=2.5)=>rect(x,y,w,h,k,r,D,l*Q)
    const dash=(x,y,n,gap,length,angle=0,k=D,w=1.5)=>{
     group(x,y,angle,1,()=>{for(let i=0;i<n;i++)L(i*gap,0,i*gap+length*.14,length,w,k)})
    }
    function flash(x,y,r,shade=marigold){
     group(x,y,.15,r,()=>F('M0 -35Q2 -6 21 0Q1 3 0 34Q-3 3 -24 0Q-2 -3 0 -35Z',shade,2.4/r))
    }
    function portal(x,y,a,b,t){
     group(x,y,0,a,()=>{
       ctx.save();ctx.beginPath();ctx.arc(0,0,1,0,tau);ctx.clip()
       bead(0,0,1,D)
       for(let j=0;j<4;j++){
        const pts=[]
        for(let i=0;i<=64;i++){
          const u=i/64,v=PI*u*2.35+t*.82+j*tau/4
          pts.push([cos(v)*u,sin(v)*u])
        }
        for(let i=64;i>=0;i--){
          const u=i/64,v=PI*u*2.35+t*.82+j*tau/4+.68
          pts.push([cos(v)*u,sin(v)*u])
        }
        poly(pts,mint)
       }
       for(let j=0;j<15;j++){
         let v=j*2.4+t*.6,r=.58+.34*sin(j*.81)
         bead(cos(v)*r,sin(v)*r,.015,j%2?white:D)
       }
       ctx.restore()
     },b)
    }
    function camera(t){
     // Front chamfer and side grip, with a split-pane flash.
     F('M39 255L112 220L478 250Q502 252 503 277L502 479Q502 498 480 513L427 541L62 517Z',D)
     F('M38 258L110 225Q121 217 138 219L470 245Q493 246 501 261L430 305Z',white)
     F('M429 298L503 264L501 469Q500 492 473 506L427 531Z',red)
     F('M32 278Q29 250 56 251L404 279Q436 282 435 311L432 512Q430 540 407 538L56 507Q31 505 31 481Z',marigold)
     F('M36 391L435 422L431 507Q431 541 403 538L54 509Q30 503 31 478Z',D)
     F('M446 343L502 322L501 417L445 443Z',shadow,0)
     dash(451,359,7,4.6,39,-.32,D,1.9)
     F('M165 248L188 186L218 174L321 185L368 266Z',white)
     F('M310 198L341 191L366 263L346 271Z',D)
     E(109,250,46,16,D);E(108,235,38,16,red)
     F('M70 234L71 248Q111 268 146 248L146 235Q113 251 70 234Z',shadow)
     E(107,233,38,12,red)
     P('M79 233Q88 226 109 226',3,white)
     group(335,304,.078,1,()=>{
       B(0,0,76,45,white,8)
       B(7,6,62,32,D,4)
       for(let j=0;j<6;j++)L(14+j*9,13,16+j*9,32,4,white)
       B(9,53,35,12,red,4)
     })
     group(55,292,.06,1,()=>{
       B(0,0,62,44,D,6)
       B(7,5,47,30,blue,3)
       F('M8 28L27 6L42 6L17 33L8 33Z',white,0)
       E(27,69,11,12,D)
       E(27,69,6,7,white)
     })
     F('M49 432L136 440L135 488L48 482Z',indigo,0)
     dash(57,447,9,7,29,.08,white,2)
     dash(352,456,10,6,48,.09,marigold,2.9)
     E(285,406,129,130,D)
     E(272,412,127,129,white)
     E(263,414,125,127,D)
     E(250,419,126,126,indigo)
     E(246,420,119,119,D)
     E(241,420,109,110,blue)
     E(241,420,102,102,D)
     for(let j=0;j<38;j++)group(247,421,j*tau/38,1,()=>L(114,0,118,0,2.8,white))
     portal(241,420,99,99,t)
    }
    function shoe(){
     F('M-25 43L-33 -26L32 -27L23 38Z',white,2)
     F('M-30 -8L32 -11L31 -1L-30 2Z',red,0)
     F('M-30 6L31 3L29 10L-29 13Z',red,0)
     F('M-31 -28L-37 -56L-21 -69L17 -71C43 -62 60 -98 108 -69Q123 -58 115 -36L88 -21Q35 -9 -31 -28Z',D)
     F('M-31 -22L-37 -40L24 -42L46 -51L112 -51L112 -32C104 -7 68 -13 53 -8Q33 -1 26 6Q-3 -9 -21 1Z',red)
     F('M-37 -40L-39 -59L-23 -72L18 -73C51 -68 82 -96 111 -70L119 -52C95 -62 70 -44 38 -50Q9 -37 -37 -40Z',white)
     F('M-33 -52L-31 -61L-17 -67L12 -66L9 -56Z',D,1.4)
     F('M31 -62Q86 -85 103 -67L111 -60L64 -54Z',D,1.6)
     dash(53,-68,6,6,10,-.04,white,1.8)
     F('M78 -49Q89 -37 86 -15Q112 -12 116 -51Z',white)
     P('M-25 -14Q-5 -12 7 -25Q25 -37 38 -35',4.3,marigold)
     for(let i=0;i<3;i++){E(21+i*12,-20-i*2.5,3.8,4,white,1.6);L(21+i*12,-19-i*2,28+i*13,-7-i*4,3.5,white)}
     E(-16,-28,6,6,marigold,1.7)
    }
    function trousers(beat){
     // Behind the front knee the second shoe is deliberately foreshortened.
     group(211,342,-.075*beat,1,()=>{
       ctx.translate(-211,-342)
       group(139,179,-.74,-.79,shoe,.79)
       F('M209 432L125 321Q106 295 116 262L95 185L198 159L201 265L301 341L275 421Z',indigo)
       F('M129 297L139 313L193 366L169 302L180 256Z',D,0)
       F('M97 185L198 158L199 181L107 206Z',blue)
       P('M114 199L183 179 M133 280Q154 263 176 270M160 257L168 209',1.8,iceTone)
     })
     group(256,389,.075*beat,1,()=>{
       ctx.translate(-256,-389)
       group(344,140,.18,1,shoe)
       F('M153 402Q164 349 239 327L292 268L271 169L399 148C405 210 415 292 396 312L300 414Q282 452 209 435Z',blue)
       F('M266 169L404 146L406 165L270 189Z',indigo)
       P('M279 177L394 157 M194 390Q256 344 298 296Q324 265 311 225M307 206L305 185',2,iceTone)
       F('M286 334Q332 290 360 281Q346 306 313 329L275 379Z',indigo,0)
       P('M392 229L388 282Q365 330 310 378',3,D)
       F('M191 354L233 328L270 366L231 401L202 395Z',indigo,2.5)
       P('M197 362L233 341L258 367L231 391L207 387Z',1.8,iceTone)
       E(226,363,4,4,citrusTone,1.4)
       F('M159 407Q221 446 308 398Q277 488 279 540L211 531Q205 470 159 407Z',D)
       F('M192 459Q234 467 290 447L287 460Q238 479 198 473Z',white,1.3)
       F('M203 486Q247 491 283 474L281 487Q245 503 206 499Z',white,1.3)
       F('M209 511L279 504L278 518L212 525Z',white,1.3)
       F('M211 426L248 422L252 448L215 453Z',marigold)
       P('M220 438L242 434',3.3,D)
       for(let i=0;i<6;i++)bead(316+(i%3)*16,204+floor(i/3)*15,2.25,white)
     })
    }
    const iceTone=mix(white,mint,.65),citrusTone=marigold
    function leftSide(t,q,pose,v){
     camera(t)
     ctx.save()
     const mask=new Path2D('M-8 -3L555 -3L555 368L340 417C342 550 141 551 142 417L-8 376Z')
     ctx.clip(mask)
     group(0,(1-q)*43,0,1,()=>{
      if(pose?.naturalWidth)show(pose,33,23,456,470,'contain')
      else trousers(v)
     })
     ctx.restore()
     arc(241,420,102,.38,PI-.35,D,6,'round')
     arc(241,420,109,.91,2.14,blue,4,'round')
     arc(241,420,121,1.66,2.43,white,3,'round')
     flash(482,184,.87,white);flash(77,119,.62,mint)
     P('M212 135L190 99M225 124L220 79M240 129L257 103',4)
    }

    const photo=load(o.markImage)
    const selected=values('items',2)
    const cast=(o.scene==='Pair'?selected:[selected.find(e=>e.part===o.scene)||{part:o.scene}]).map(e=>({part:e.part,art:load(e.src)}))
    function printBase(t){
     F('M30 386L416 345L518 489L517 512L133 564L30 404Z',D)
     F('M30 386L133 544L133 564L30 404Z',shadow)
     F('M30 386L416 345L518 489L133 544Z',white)
     F('M59 396L404 357L479 455L131 496Z',D)
     ctx.save()
     ctx.clip(new Path2D('M59 396L404 357L479 455L131 496Z'))
     group(271,423,-.1,1,()=>portal(0,0,259,92,-t))
     ctx.restore()
     P('M59 396L404 357L479 455L131 496Z',3.3)
     F('M155 514L209 508L216 518L163 525Z',red)
     F('M209 508L233 505L241 515L216 518Z',marigold)
     F('M233 505L256 503L264 512L241 515Z',blue)
     dash(379,483,12,7,10,-.146,D,2)
    }
    function souvenir(t){
     F('M-54 -92L62 -92L54 33L-60 32Z',D)
     F('M-58 -91L53 -99L49 28L-65 35Z')
     F('M-48 -80L43 -87L41 3L-51 9Z',blue,2.2)
     if(photo?.naturalWidth){
       ctx.save();ctx.clip(new Path2D('M-48 -80L43 -87L41 3L-51 9Z'));show(photo,-54,-88,99,99);ctx.restore()
     }else{
       E(-7,-44,27,27,marigold)
       F('M-51 -24L-35 -43L-14 -27L8 -59L42 -34L41 3L-51 9Z',mint,2.2)
       F('M-50 -17L-34 -7L9 -28L41 -10L41 3L-51 9Z',indigo,2)
       bead(27,-72,4,white)
     }
     L(15,15,37,13,3.8)
     F('M-29 40L-37 12Q-44 1 -40 -6Q-34 -12 -20 -6Q-9 -4 -6 -10Q-6 -19 6 -14L23 1C36 15 31 32 22 42L-1 75L-30 65Z',skin)
     P('M-24 8L-11 19M-3 -8Q11 -3 13 10 M-20 23Q-6 28 -12 41',2.4)
     F('M-42 34L22 51L14 76L-51 61Z',marigold)
     L(-43,44,19,60,3.8)
    }
    function upper(t,v){
     // Far arm holding the miniature photograph by its bottom border.
     group(335,281,.087*v,1,()=>{
      ctx.translate(-335,-281)
      F('M302 272Q357 269 389 273L396 219L467 216C476 293 460 327 436 337Q392 353 312 344Z',red)
      F('M406 253L412 182L458 181L455 242Q426 255 406 253Z',skin)
      F('M396 230L474 218L478 248L392 257Z',marigold)
      P('M396 242L472 230 M371 288L393 276 M446 327L436 305',2.3)
      dash(404,242,10,6,9,-.15)
      group(448,148,.179+.035*v,.91,()=>souvenir(t))
     })
     // Loose jacket over a striped jersey.
     F('M131 421C123 350 152 288 194 268Q228 248 285 252Q335 254 378 276L390 350L350 438L216 483Z',red)
     F('M211 269L290 247C338 293 335 386 328 466L248 458Z',white)
     for(let j=0;j<5;j++){
       const y=318+30*j
       F('M'+(213+j*7)+' '+y+'l114 -18l2 14l-114 19Z',D,0)
     }
     F('M190 278L220 253L250 276Q235 344 283 469L166 440Z',red,2.3)
     F('M292 251L321 253Q367 357 336 450L316 449Q334 346 292 251Z',marigold)
     F('M196 263L230 246L258 263L251 342L200 312L216 293Z',marigold)
     P('M232 332Q237 389 260 454 M174 301L177 342M361 352Q346 369 348 386',2.4)
     for(let j=0;j<3;j++)E(224+j*5.5,351+j*32,7,7,white)
     flash(364,311,.59,white)
     // Collar, curls and sun visor.
     group(270,253,.054*v,1,()=>{
      ctx.translate(-270,-253)
      F('M217 184L220 256Q241 293 295 281L278 193Z',skin)
      F('M225 220L280 240L285 258L241 241Z',D,0)
      F('M212 220C174 252 132 219 153 197C113 193 110 147 142 140C114 103 154 76 181 94C185 51 228 57 245 78C270 49 313 71 306 105C359 89 362 137 339 151C378 175 347 217 328 202C339 229 302 248 278 218Z',D)
      P('M153 115Q139 130 163 151Q131 150 142 171M165 207Q188 220 181 194 M294 120Q322 105 330 138',2.5,indigo)
      F('M215 133Q239 97 286 114C311 120 316 144 322 162L340 184L324 193Q327 229 296 244Q272 255 246 230L231 207Q204 202 205 182L215 172Z',skin)
      F('M207 131Q200 157 226 184Q241 168 226 150Q240 149 238 124L304 132L295 104L204 114Z',D,1.2)
      E(215,187,13,16,skin,2)
      P('M208 183Q219 174 221 190M224 220Q230 233 252 240',2.2)
      E(215,212,11,15,marigold)
      F('M173 134Q175 65 239 68Q288 68 305 116L213 146Z',blue)
      F('M244 69Q289 74 308 112L243 125Q260 88 244 69Z',marigold)
      E(231,66,8,7,red)
      F('M177 129Q297 110 336 97Q356 97 357 108Q322 131 212 144L174 143Z',blue)
      P('M193 138Q264 126 316 114 M225 77Q203 91 206 112',2.2,white)
      F('M224 166Q279 144 331 143L333 153L327 155Q324 183 309 181Q299 180 296 163L292 164C284 207 252 199 246 172L228 179Z',D)
      P('M254 178L267 160 M262 183L276 161 M306 166L313 154',3.5,white)
      F('M278 206Q300 207 314 194C317 215 295 236 278 206Z',D,2.2)
      F('M281 207Q299 208 313 196L310 203Q297 212 286 212Z',white,0)
      P('M260 200L265 205 M267 198L271 202',2.5,shadow)
     })
    }
    function wrist(u){
     const warp=(x,y,dx,dy)=>' '+(x+dx*u)+' '+(y+dy*u)
     F('M'+warp(187,323,57,99)+'Q'+warp(168,278,2,63)+warp(134,307,-7,68)+'Q'+warp(108,326,-6,77)+warp(130,393,0,23)+'L177 441L221 411L'+warp(194,355,30,87),red)
     F('M137 416L193 374L214 392L156 442Z',marigold)
     F('M151 440L209 390L222 407L165 455Z',white)
     P('M157 448L215 398 M'+warp(133,343,15,37)+'L'+warp(140,371,22,12),3)
     F('M166 453Q192 481 212 492C227 503 234 500 229 489L224 482Q259 502 261 489L258 483Q283 495 280 478L270 470Q294 479 290 463C285 453 259 445 248 430Q274 438 274 427Q262 411 221 405Z',skin)
     P('M224 481L206 467M257 483L233 464M270 471L249 455M242 431L231 421',2.5)
     dash(154,416,10,5,8,-.64)
    }
    function rightSide(t,q,pose,v){
     printBase(t)
     ctx.save()
     ctx.clip(new Path2D('M-10 0H560V362L478 454L130 496L58 395L-10 391Z'))
     if(!pose?.naturalWidth){
       const u=1-q,p=(x,y,dx,dy)=>' '+(x+u*dx)+' '+(y+u*dy)
       F('M'+p(164,329,-71,68)+'Q'+p(176,286,-35,117)+p(201,283,0,147)+'L'+p(186,389,-11,84)+'L'+p(158,376,-51,38)+'Z',red)
     }
     group(0,(1-q)*146,0,1,()=>{
       if(pose?.naturalWidth)show(pose,47,19,459,469,'contain')
       else upper(t,v)
     })
     ctx.restore()
     P('M128 497L478 454',4)
     if(!pose?.naturalWidth)group(-55*(1-q),8*(1-q),0,1,()=>wrist(1-q))
     flash(87,201,.95,mint)
     flash(68,273,.55,marigold)
     P('M351 57L331 39M366 46L358 20M383 47L392 22',4)
    }
    return(w,h,t,dt)=>{
     const [x,y,a]=follow(dt)
     rect(0,0,w,h,paper)
     const count=cast.length,vertical=count>1&&h>w*1.04
     const cw=w/(vertical?1:count),ch=h/(vertical?count:1)
     const size=min(cw/550,ch/586)*(1-o.space)
     cast.forEach((v,i)=>{
       const ux=cw*(.5+(vertical?0:i)),uy=ch*(.5+(vertical?i:0))
       const sign=v.part==='Camera'?-1:1,beat=sin(t*3.1+sign)*o.movement
       const reveal=clamp(lerp(o.reveal,sign===1?x:1-x,a)+beat*.068)
       group(ux,uy,.014*beat+(y-.5)*a*.048,size,()=>{
        ctx.translate(-275,-293)
        if(sign===-1)leftSide(t,reveal,v.art,beat)
        else rightSide(t,reveal,v.art,beat)
       })
     })
    }
  }
}
