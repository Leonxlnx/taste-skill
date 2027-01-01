// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "paper": "#fffefb",
  "ink": "#131628",
  "colors": [
    "#344afa",
    "#9af3d4",
    "#ff6838",
    "#ffe066"
  ],
  "label": "Tilt a roller skate surrounded by a cassette, cherries, radio and skate-night doodles",
  "speed": 0.68,
  "centerImage": "",
  "paintImage": "",
  "angle": -12,
  "movement": 0.8,
  "stroke": 1,
  "paintScale": 1,
  "iconScale": 1,
  "flourishes": true,
  "cords": true,
  "items": [
    {
      "motif": "Cassette",
      "x": 163,
      "y": 126,
      "size": 1.04,
      "tilt": -19,
      "src": ""
    },
    {
      "motif": "Cherries",
      "x": 539,
      "y": 89,
      "size": 0.84,
      "tilt": 8,
      "src": ""
    },
    {
      "motif": "Planet",
      "x": 643,
      "y": 249,
      "size": 0.98,
      "tilt": -17,
      "src": ""
    },
    {
      "motif": "Radio",
      "x": 592,
      "y": 495,
      "size": 1.04,
      "tilt": 14,
      "src": ""
    },
    {
      "motif": "Bolt",
      "x": 297,
      "y": 541,
      "size": 0.93,
      "tilt": 17,
      "src": ""
    },
    {
      "motif": "Shades",
      "x": 109,
      "y": 395,
      "size": 1,
      "tilt": 19,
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
  const limits={"speed":[0,4,0.05],"angle":[-180,180,1],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"movement":[0,1.3,0.01],"stroke":[0.6,1.5,0.01],"paintScale":[0.72,1.06,0.01],"iconScale":[0.67,1.17,0.01]}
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
  const host=element('div',root,'view-doodle-surround')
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

    const black=o.ink,blue=c(0),mint=c(1),bright=c(2),yellow=c(3),white=paper
    const s=o.stroke
    const stamp=load(o.centerImage),wash=load(o.paintImage),objects=values('items',12).map(d=>({...d,art:load(d.src)}))
    const doodle=(d,F=white,w=4.4)=>path(d,F,black,w*s),trace=(d,w=3.55,k=black)=>path(d,'',k,w*s)
    const disc=(x,y,r,k=white)=>oval(x,y,r,r,k,black,4*s)
    function sparkle(x,y,z,paint=white){
     group(x,y,.045,z,()=>doodle('M0 -29Q3 -3 22 0Q1 3 0 29Q-3 3 -22 0Q-2 -4 0 -29Z',paint,3.8/z))
    }
    function skate(t){
     if(stamp?.naturalWidth){show(stamp,-164,-148,328,296,'contain');return}
     for(const x of [-88,87]){
       bead(x,100,37,blue)
       bead(x,100,13,mint)
       arc(x,100,25,2+t,3.22+t,white,5,'round')
       arc(x,100,25,5.1+t,6.32+t,white,5,'round')
     }
     path('M-144 38L151 38Q153 66 132 66L-113 66Q-144 66 -144 38Z',blue)
     path('M-142 32L-137 -100Q-135 -127 -118 -127L-26 -127Q-8 -127 -6 -111C-1 -63 29 -41 69 -31L116 -20Q156 -11 151 33Z',blue)
     path('M-129 -88C-122 -81 -62 -79 -35 -82L-31 -97Q-98 -94 -128 -103Z',mint)
     path('M-121 2L-90 -41L-101 -41L-62 -72L-75 -48L-56 -48L-89 -2L-81 -31Z',yellow)
     for(const [x,y,a] of [[-25,-76,-.2],[-16,-54,-.54],[-1,-35,-.73],[19,-22,-.86]]){
      group(x,y,a,1,()=>{rect(-1,-5.7,30,11.4,mint,7);bead(0,0,6,mint)})
     }
     path('M71 -12Q114 -11 134 14Q127 -7 100 -13Z',white)
     path('M-98 5Q-67 -30 -42 -10C0 23 43 -19 94 13C27 -3 19 29 -46 7Q-71 -4 -98 5Z',mint)
    }
    function cassette(t){
     doodle('M-69 -20Q-73 -40 -56 -41L62 -42Q74 -42 72 -29L75 42Q74 53 60 52L-61 54Q-70 53 -70 41Z',black)
     doodle('M-75 -40Q-75 -50 -65 -50L56 -48Q66 -47 67 -37L68 38Q68 46 58 47L-66 48Q-74 48 -74 40Z')
     doodle('M-61 -34L52 -32L51 11L-60 12Z',mint,3)
     doodle('M-39 -24Q-56 -22 -54 -9Q-53 4 -39 4L30 3Q44 3 44 -12Q43 -24 27 -23Z',black,2)
     for(let x of [-40,28]){
       bead(x,-10,10,white)
       group(x,-10,t*1.7,1,()=>{for(let j=0;j<4;j++)group(0,0,j*PI/2,1,()=>rect(-2,-11,4,5,black))})
     }
     rect(-22,-16,33,12,white,1)
     trace('M-50 47L-42 26L31 25L40 47 M-26 35L16 34',3)
     for(let x of [-64,57])bead(x,36,2.7,black)
    }
    function cherries(){
     trace('M-33 20C-24 -5 1 -16 -6 -62Q21 -29 30 14 M-6 -62L3 -72',5)
     doodle('M-5 -54Q23 -82 63 -58Q32 -29 -5 -54Z',mint)
     trace('M-3 -55L33 -60',2.4)
     doodle('M35 2C70 -9 83 42 46 60C5 73 -18 13 14 2Q21 -1 35 2Z',white)
     doodle('M-30 6C-66 -11 -85 37 -56 57C-27 79 15 39 -5 12Q-15 3 -30 6Z')
     trace('M-43 21Q-32 31 -21 19 M20 15Q29 23 43 12 M-57 28Q-62 38 -54 45 M52 42L57 34')
    }
    function planet(){
     disc(0,0,43)
     path('M-4 -42C-30 -15 5 5 -19 38Q-44 24 -43 -3Q-42 -34 -4 -42Z',black)
     trace('M-41 -11C-98 -13 -88 18 2 14C100 10 99 -17 41 -10',4.4)
     trace('M27 -23L35 -12 M24 24L16 30',3.3)
     sparkle(50,-49,.5,yellow)
    }
    function radio(t){
     doodle('M-48 -29L-48 -64Q-47 -73 -40 -71L42 -70Q50 -69 51 -60L49 -31L38 -31L38 -58L-36 -60L-35 -31Z')
     doodle('M-72 -31L-63 -43L74 -43L81 -35L80 43L68 54Z',black)
     doodle('M-76 -34L66 -34L68 54L-73 54Z')
     doodle('M-64 -23L54 -23L54 -7L-64 -7Z',mint,3)
     trace('M-19 -22L-19 -7 M-11 -16L39 -16 M-55 -17L-41 -17',2.6)
     for(let x of [-41,32]){
       disc(x,23,22,black)
       oval(x,23,13+1.5*sin(t*4),13+1.5*sin(t*4),black,white,2*s)
       bead(x,23,5,white)
     }
     for(let y=10;y<=40;y+=7)line(-12,y,2,y,black,2*s)
     trace('M44 -69L77 -98',3.3)
     disc(78,-99,4,bright)
    }
    function shades(){
     doodle('M-79 -12Q-68 -59 5 -39L3 -34Q-51 -44 -67 -9Z')
     doodle('M68 -6Q58 -61 -9 -47L-7 -40Q49 -43 55 -4Z')
     doodle('M-80 -13Q-41 -25 -4 -15Q33 -23 76 -16L77 -2L69 1Q60 47 27 36Q10 32 6 6Q-2 -3 -12 7Q-20 42 -46 38Q-67 36 -72 5L-80 2Z',white)
     path('M-62 -6Q-44 -11 -20 -6Q-21 27 -44 29Q-63 28 -62 -6 M14 -7Q37 -13 60 -7Q58 26 39 28Q15 28 14 -7',black)
     trace('M-51 9L-43 1 M-40 12L-33 4 M27 6L34 -1 M37 9L45 2',3.1,white)
    }
    function bolt(){
     doodle('M-12 -64L47 -68L8 -13L35 -14L-39 63L-17 9L-46 12Z',black)
     doodle('M-20 -66L39 -69L-2 -18L27 -16L-47 60L-26 4L-53 7Z',yellow)
    }
    const icons={Cassette:cassette,Planet:planet,Cherries:cherries,Radio:radio,Shades:shades,Bolt:bolt}
    return(w,h,t,dt)=>{
     const [x,y,a]=follow(dt),dx=(x-.5)*a*o.movement,dy=(y-.5)*a*o.movement
     rect(0,0,w,h,paper)
     const m=min(w/760,h/640)
     group(w/2,h/2,0,m,()=>{
      ctx.translate(-380,-320)
      group(380+dx*4,320+dy*5,-.05,o.paintScale,()=>{
       if(wash?.naturalWidth){show(wash,-340,-256,680,512,'contain');return}
       path('M-287 -40C-310 -103 -193 -156 -129 -173C-62 -196 -32 -218 17 -213C59 -209 48 -171 128 -195C258 -242 309 -169 235 -115C212 -99 175 -88 184 -78C196 -67 309 -135 310 -60C311 -17 262 7 211 37C159 73 261 23 267 93C274 148 132 183 75 211C-17 254 -114 212 -50 174C45 120 -148 214 -208 172C-267 130 -201 88 -168 63C-139 43 -221 80 -251 86C-300 99 -355 64 -302 1Q-276 -18 -287 -40Z',mint)
       path('M-322 4Q-244 5 -176 -74Q-209 -1 -322 22 M-145 176Q-77 176 25 126L-52 184Z M193 -63Q263 -103 302 -91Q248 -85 193 -63Z',white)
       for(let p of [[-326,58,8],[-287,-94,6],[-222,128,10],[198,165,14],[209,184,5],[272,-146,11],[127,-210,7],[-119,-193,9],[-75,211,6]])bead(...p,mint)
      })
      if(o.cords){
       trace('M166 168C209 236 77 259 87 209C96 175 157 216 110 259Q91 275 54 275 M527 487C431 475 422 545 472 536C510 529 465 480 405 554Q387 567 365 564',3.6)
      }
      group(369+dx*28,305+dy*25+4*sin(2*t)*o.movement,rad*o.angle+dx*.17+.03*sin(t*1.8)*o.movement,o.iconScale,()=>skate(t))
      objects.forEach((v,i)=>{
        const wave=sin(t*1.63+i*2.7)*o.movement
        const scale=clamp(num(v.size,1),.35,1.2)
        const X=clamp(num(v.x,380),80,680)+wave*2-dx*18,Y=clamp(num(v.y,300),77,541)+wave*5-dy*12
        group(X,Y,num(v.tilt,0)*rad+wave*.064,scale,()=>{
         if(v.art?.naturalWidth)show(v.art,-73,-66,146,132,'contain')
         else (icons[v.motif]||bolt)(t)
        })
      })
      if(o.flourishes){
        sparkle(298,84,.87+sin(t*3)*.07,yellow)
        sparkle(547,355,.73)
        sparkle(171,300,.6)
        sparkle(375,583,.44)
        trace('M146 58L138 30M112 68L83 47 M226 497L218 466M219 506L184 494 M682 150L692 125M698 166L719 154 M655 557L675 580 M666 539L701 550 M373 95L393 51 M394 99L427 77',4)
        for(const [u,v] of [[64,321],[250,184],[517,567],[623,320],[331,456],[575,169],[179,551]])bead(u,v,4.4,black)
        disc(54,166,6);disc(678,384,7);disc(401,521,5)
      }
     })
    }
  }
}
