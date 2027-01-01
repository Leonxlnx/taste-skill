// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "paper": "#f8eaca",
  "label": "Balance the partners",
  "ink": "#232037",
  "cream": "#fff9e7",
  "colors": [
    "#e95034",
    "#145d60",
    "#606bc0",
    "#efae36",
    "#ef96a4"
  ],
  "baseSkin": "#a84e35",
  "leftSkin": "#f9a36c",
  "rightSkin": "#ca6b43",
  "shadow": "#e6cfa7",
  "speed": 0.53,
  "angle": -2.7,
  "balance": 6,
  "fit": 0.925,
  "stroke": 1.55,
  "items": [
    {
      "name": "Blender",
      "src": "media/devicon/blender.png",
      "bg": "#fffaf0",
      "size": 0.63
    },
    {
      "name": "Figma",
      "src": "media/devicon/figma.png",
      "bg": "#232037",
      "size": 0.59
    },
    {
      "name": "React",
      "src": "media/devicon/react.png",
      "bg": "#252545",
      "size": 0.7
    },
    {
      "name": "Visual Studio Code",
      "src": "media/devicon/vscode.png",
      "bg": "#f9f9e3",
      "size": 0.57
    },
    {
      "name": "Git",
      "src": "media/devicon/git.png",
      "bg": "#fffdf4",
      "size": 0.55
    },
    {
      "name": "Vue",
      "src": "media/devicon/vuejs.png",
      "bg": "#e9f4dc",
      "size": 0.6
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
  const limits={"speed":[0,4,0.05],"angle":[-8,8,0.1],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"balance":[0,11,0.2],"fit":[0.62,0.965,0.005],"stroke":[0.6,2.4,0.05]}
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
  const host=element('div',root,'view-an-illustrated-balancing-act-for-integrations')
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

    const services=values('items',6).map(v=>({...v,image:load(v.src)}))
    host.setAttribute('aria-label',o.label+' · '+services.map(v=>v.name).join(', '))
    const inkColor=o.ink,ivory=o.cream,coral=c(0),green=c(1),blue=c(2),yellow=c(3),pink=c(4)
    function at(x,y,angle,f){ctx.save();ctx.translate(x,y);ctx.rotate(angle);f();ctx.restore()}
    function path(d,color){ctx.fillStyle=color;ctx.fill(new Path2D(d))}
    function seam(d,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=o.stroke*width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(new Path2D(d))}
    function ellipse(x,y,rx,ry,fill,rot=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,tau);ctx.fillStyle=fill;ctx.fill()}
    function star(x,y,r,fill){at(x,y,0,()=>{ctx.scale(r,r);path('M0 -1 L.19 -.25 L.81 -.52 L.38 .04 L.97 .39 L.27 .37 L.27 .98 L-.13 .48 L-.7 .77 L-.43 .17 L-1 -.18 L-.28 -.27 Z',fill)})}
    function profile(x,y,tilt,skin,hair,reverse=false){
     at(x,y,tilt,()=>{
      if(reverse)ctx.scale(-1,1)
      if(hair==='pony'){
        path('M-12 -10 Q-20 -39 -37 -23 C-50 -13 -39 9 -67 4 C-47 26 -20 13 -24 -8Z',inkColor)
        ellipse(-19,-16,3,7,yellow,-.61)
      }
      path('M-10 4 L-12 21 L2 21 L3 13 C11 16 17 10 16 3 L21 2 L16 -4 Q16 -20 -6 -15 Q-19 -13 -10 4',skin)
      if(hair==='curly'){
        for(let [x,y,r] of [[-16,1,7],[-14,-9,10],[-8,-17,9],[3,-17,9],[13,-16,6],[9,-12,6],[-9,-5,9]])circle(ctx,x,y,r,inkColor)
        rect(-18,-11,32,5,ivory,2)
      }else if(hair==='pony'){
        path('M-15 7 Q-27 -25 0 -22 Q17 -22 18 -9 Q7 -11 0 -4 L-8 -3 L-9 5 Z',inkColor)
        circle(ctx,8,-17,6,inkColor)
      }else{
        path('M-12 12 C-25 9 -24 -26 -7 -19 Q8 -29 18 -15 L13 -9 L5 -10 Q-3 -7 -6 0 L-8 9Z',inkColor)
        path('M-20 -11 Q-17 -32 8 -24 L16 -16 Q-7 -20 -20 -11',yellow)
      }
      circle(ctx,-6,2,4.7,skin)
      if(hair==='pony')circle(ctx,-6,7,3.8,ivory)
      ellipse(10,-2,1.35,1.97,inkColor)
      seam('M9 6 Q12 8 15 5',inkColor,.73)
      ellipse(5,3,2.9,1.6,mix(skin,coral,.7))
     })
    }
    function shoe(x,y,angle,reverse,shade){
     at(x,y,angle,()=>{
       if(reverse)ctx.scale(-1,1)
       path('M-12 -15 Q-4 -9 4 -14 C10 -16 10 -10 19 -9 Q29 -9 29 -3 Q28 0 25 0 L-10 0 Q-15 -1 -12 -15',shade)
       rect(-13,-3,42,3.5,inkColor,1.5)
       seam('M8 -11 L5 -7 M13 -9 L10 -6',ivory,1.1)
     })
    }
    function palm(x,y,side,skin){
     at(x,y,0,()=>{
      ctx.scale(side,1)
      path('M-16 7 Q-9 0 -5 -1 L-2 -8 Q1 -9 1 -2 L13 -3 L19 -7 Q22 -8 21 -4 Q19 2 11 4 L-9 12Z',skin)
     })
    }
    function emblem(i,x,y,r){
     const v=services[i]
     if(!v)return
     circle(ctx,x,y,r,v.bg)
     const W=r*2*clamp(num(v.size,.6),.32,.82)
     show(v.image,x-W/2,y-W/2,W,W,'contain')
    }
    function base(t){
     const skin=o.baseSkin
     path('M-26 46 L25 46 Q38 65 61 85 L85 105 L97 160 L69 165 L52 121 L2 90 L-52 120 L-73 165 L-101 158 L-88 100Z',inkColor)
     path('M1 90 Q18 61 18 48 L-27 46 L-88 100 L-101 158 L-74 165 L-51 119Z',green)
     seam('M-22 60 L-78 105 L-94 157 M27 60 L77 109 L88 158',ivory,1.42)
     for(let s of [-1,1]){
        rect(s*85-11,157,22,15,ivory)
        shoe(s*85,177,0,s===-1,coral)
     }
     path('M-35 -13 Q-65 2 -82 1 L-135 -42 L-149 -25 Q-110 21 -92 24 Q-71 30 -28 15Z',skin)
     path('M35 -13 L82 -5 L133 -41 L145 -22 Q111 12 96 17 Q79 24 31 12Z',skin)
     palm(-144,-42,-1,skin);palm(144,-42,1,skin)
     path('M-12 -20 L-53 -11 L-45 21 L-33 18 L-29 54 Q2 65 31 53 L31 16 L47 19 L54 -12 L13 -20Z',coral)
     path('M-11 -22 Q0 6 13 -20Z',ivory)
     star(1,21,19,yellow)
     rect(-30,47,61,7,inkColor,2)
     rect(-5,47,11,7,yellow,2)
     profile(0,-33,-.12+.05*sin(t),skin,'curly')
    }
    function leftPerformer(t){
     const skin=o.leftSkin,up=services.length>=6
     at(-143,-151,up?0:-.33,()=>{
      path('M-1 -24 Q-31 -6 -47 5 L-74 -15 L-96 -4 Q-74 38 -49 39 Q-37 43 13 21 Z',green)
      path('M-74 -14 L-86 -30 L-99 -22 L-91 0Z',yellow)
      at(-86,-19,PI,()=>{
         path('M-10 2 L-10 14 L18 14 Q28 18 31 9 Q30 2 17 2Z',coral)
         rect(-10,12,41,4,inkColor,2)
      })
     })
     path('M-117 -169 Q-110 -139 -121 -113 L-129 -60 L-155 -60 L-158 -121 L-161 -158 Z',blue)
     seam('M-146 -149 L-143 -67',pink,1.85)
     rect(-151,-65,17,14,ivory)
     shoe(-141,-45,0,true,yellow)
     if(up)emblem(5,-239,-220,34)
     const swing=.035*sin(t+.8)
     at(-135,-162,swing,()=>{
       path('M15 -53 L53 -24 L85 -39 L96 -28 Q62 4 46 -2 Q27 -10 12 -23Z',skin)
       palm(88,-35,1,skin)
       if(services.length>=5)emblem(4,94,-70,33)
       path('M-25 -53 L-54 -61 L-81 -99 L-97 -90 L-71 -48 Q-67 -38 -28 -27 Z',skin)
       palm(-88,-101,-1,skin)
       if(services.length>=2)emblem(1,-94,-145,42)
       path('M-9 -63 Q-19 -61 -43 -62 L-48 -29 L-31 -25 L-27 8 Q-1 16 23 5 L20 -23 L31 -15 L44 -39 L14 -60Z',yellow)
       path('M-30 -20 L20 -32 L21 -18 L-28 -5Z',pink)
       rect(-27,1,51,7,green,3)
       profile(-1,-74,-.08-.07*sin(t),skin,'pony')
     })
    }
    function rightPerformer(t){
     const skin=o.rightSkin
     path('M135 -166 L94 -188 Q74 -199 74 -214 L90 -266 L112 -261 L105 -224 L150 -203Z',coral)
     path('M145 -174 L166 -243 L188 -294 L213 -286 L198 -221 L181 -174Z',inkColor)
     seam('M162 -177 L181 -237 L200 -288',yellow,2.1)
     path('M93 -264 L94 -279 L111 -279 L107 -260Z',ivory)
     shoe(103,-276,PI+.16,false,blue)
     path('M191 -291 L199 -307 L216 -302 L207 -284Z',yellow)
     shoe(208,-311,PI,true,coral)
     if(services.length>=3)emblem(2,215,-353,42)
     path('M123 -135 L103 -87 L133 -43 L151 -44 L126 -88 L145 -130Z',skin)
     path('M131 -51 L116 -47 Q109 -43 119 -43 H153 L148 -52Z',skin)
     at(171,-122,services.length<4?-.5:0,()=>{
       path('M2 -6 Q25 28 34 30 L61 14 L70 28 Q39 61 23 54 L-6 29Z',skin)
       palm(67,19,1,skin)
     })
     if(services.length>=4)emblem(3,240,-142,37)
     path('M129 -195 L179 -181 L175 -146 L189 -127 L173 -98 L159 -106 L144 -102 L123 -113 L116 -141 L127 -150Z',green)
     path('M130 -188 L178 -176 L176 -165 L128 -176Z',ivory)
     path('M128 -169 L175 -157 L174 -146 L127 -159Z',pink)
     profile(146,-86,PI-.06+.049*sin(t),skin,'cap',true)
    }
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt)
     rect(0,0,w,h,paper)
     const theta=(o.angle+o.balance*((x-.5)*1.58+.29*sin(t*1.1)))*rad
     const ceiling=services.length>=3?-400:services.length>=2?-361:-309
     const top=ceiling-abs(sin(theta))*278,low=292
     const scale=min(w/(614+abs(sin(theta))*464),h/(low-top))*o.fit
     ctx.translate(w/2,h/2);ctx.scale(scale,scale);ctx.translate(-sin(theta)*285,-(top+low)/2)
     ellipse(0,273,158,14,o.shadow)
     ellipse(0,270,57,6,mix(o.shadow,inkColor,.16))
     emblem(0,0,229,40)
     at(0,229,theta,()=>{
       ctx.translate(0,-229)
       rect(-148,177,296,12,inkColor,4)
       rect(-148,177,296,4,blue,2)
       base(t);leftPerformer(t);rightPerformer(t)
     })
    }
  }
}
