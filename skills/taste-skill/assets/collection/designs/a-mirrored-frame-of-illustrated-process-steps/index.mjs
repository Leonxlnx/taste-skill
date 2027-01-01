// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Turn the silk reels and open the moth wings",
  "paper": "#062e29",
  "colors": [
    "#e1c68e",
    "#fcf3c8",
    "#6ba392"
  ],
  "speed": 0.29,
  "stroke": 1.28,
  "scale": 0.958,
  "glow": 0.17,
  "grain": 0.25,
  "seed": 921,
  "center": "moth",
  "centerImage": "",
  "emblemScale": 0.97,
  "stages": [
    {
      "scene": "shoot",
      "rotation": -6
    },
    {
      "scene": "cocoon",
      "rotation": 4
    },
    {
      "scene": "wheel",
      "rotation": 0
    },
    {
      "scene": "loom",
      "rotation": 0
    }
  ],
  "spokes": 12,
  "rays": 24,
  "rail": 5,
  "inset": 96,
  "focusX": 0.5,
  "focusY": 0.5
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
  const limits={"scale":[0.72,1,0.005],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"stroke":[0.78,2.4,0.01],"glow":[0,0.48,0.005],"emblemScale":[0.61,1.08,0.005],"spokes":[6,19,1],"rays":[11,48,1],"rail":[2,7,1],"inset":[80,124,1],"focusX":[0,1,0.005],"focusY":[0,1,0.005]}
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
  const host=element('div',root,'view-a-mirrored-frame-of-illustrated-process-steps')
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

    const art=load(o.centerImage),stages=values('stages',6)
    const gold=c(0),glint=c(1),jade=c(2),dim=mix(gold,paper,.24)
    const paths=new Map()
    let stroke=o.stroke,time=0,turn=0,lift=0
    function path(p,color=gold,weight=1,fill=''){
     if(!paths.has(p))paths.set(p,new win.Path2D(p))
     const a=paths.get(p)
     if(fill){ctx.fillStyle=fill;ctx.fill(a)}
     ctx.strokeStyle=color;ctx.lineWidth=stroke*weight;ctx.stroke(a)
    }
    function at(x,y,k,a,callback){
     ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,k);callback();ctx.restore()
    }
    const ring=(x,y,r,C=gold,W=1)=>arc(x,y,r,0,tau,C,stroke*W)
    const rule=(x,y,X,Y,C=gold,W=1)=>line(x,y,X,Y,C,stroke*W)
    function bauble(x,y,size,fill=false){
     poly([[x,y-size],[x+size*.7,y],[x,y+size],[x-size*.7,y]],fill?gold:paper,gold,stroke,true)
    }
    function rosette(x,y,k=1){
     at(x,y,k,0,()=>{
      circle(ctx,0,0,21,paper);ring(0,0,20,dim)
      for(let i=0;i<8;i++){
       ctx.rotate(PI*.25)
       path('M0 -4 Q-7 -11 0 -18 Q7 -11 0 -4Z')
      }
      circle(ctx,0,0,3.8,gold)
     })
    }
    function leaf(x,y,s,a){
     at(x,y,s,a,()=>{
      path('M0 0 C-17 -2 -29 -23 -24 -34 C-11 -43 -9 -49 0 -65 C7 -55 14 -44 23 -39 C31 -23 20 -3 0 0Z',gold,1.25,paper)
      path('M0 0 Q-3 -18 0 -63 M-1 -8 Q-9 -23 -21 -25 M-1 -15 Q7 -29 23 -32 M-1 -24 Q-11 -36 -22 -35 M-1 -31 Q3 -37 14 -41 M0 -38 Q-7 -46 -12 -44',dim,1.1)
     })
    }
    function shoot(){
     path('M0 66 C-9 23 16 -9 -4 -66 M0 54 C-16 35 -28 42 -35 29 M2 22 Q8 5 31 2 M3 -10 Q-11 -24 -22 -24 M-1 -40 Q18 -46 24 -41 M0 23 Q-21 25 -44 17')
     leaf(-29,35,.61,-.95);leaf(16,6,.86,1.06)
     leaf(-2,-14,.89,-.97);leaf(4,-41,.65,.95)
     leaf(-4,-49,.54,-.22)
     for(let i=0;i<7;i++){
      const X=-44+i*4,Y=17+sin(i*.67)*5
      circle(ctx,X,Y,5,paper);ring(X,Y,4.7,i===6?glint:gold)
     }
     path('M-18 10 l3 -7 M-23 11 l-3 -6')
    }
    function pod(x,y,k,a){
     at(x,y,k,a,()=>{
      path('M0 -40 C-25 -37 -23 -19 -20 -6 C-18 7 -32 37 0 41 C31 39 18 11 20 -3 C26 -25 19 -38 0 -40Z',glint,1.24,paper)
      for(let j=0;j<12;j++){
       const Y=-31+j*5.65,W=17+2.6*cos(j*.99-3)
       ctx.beginPath();ctx.moveTo(-W,Y+4);ctx.quadraticCurveTo(6,Y-5,W,Y-4);ink(dim,stroke*.88)
       if(j%2===0)rule(-W,Y-1,W,Y+7,jade,.8)
      }
     })
    }
    function cocoon(){
     path('M0 -70 C2 -26 0 -31 -22 -26 C-65 -20 -61 9 -34 11 M0 -64 Q3 -27 36 -39 Q65 -42 56 -62 M0 -41 Q42 -41 34 -24')
     leaf(-11,-43,.67,-1.16)
     pod(-24,4,.93,.24);pod(29,12,1,-.28)
     path('M0 69 C1 48 14 56 29 49 M0 59 C1 47 -27 59 -34 41')
    }
    function wheel(){
     path('M0 -66 Q-3 -54 -18 -54 C-80 -54 -72 22 -47 33 L-24 55 Q0 55 0 69 M-30 52 L29 52 L0 0 Z M-40 57 H40')
     at(0,-5,1,turn,()=>{
      circle(ctx,0,0,48,paper)
      for(const r of [7,11,40,44,50])ring(0,0,r,r===44?jade:gold)
      for(let i=0;i<o.spokes;i++){
       ctx.rotate(tau/o.spokes)
       path('M0 -11 L0 -40 M-4 -39 Q0 -31 4 -39 M-2 -12 Q0 -21 2 -12')
      }
      circle(ctx,0,0,2.7,glint)
      rule(0,0,21,0,gold,2.7);circle(ctx,21,0,5,paper);ring(21,0,4)
     })
     bauble(58,0,6);bauble(58,16,4,true)
    }
    function loom(){
     path('M0 -66 C0 -43 34 -67 34 -45 M0 66 C0 43 -24 67 -24 48')
     rect(-56,-46,112,92,paper,8,gold,stroke)
     rect(-50,-40,100,80,'',4,gold,stroke)
     for(let i=0;i<14;i++){
      const x=-39+6*i
      rule(x,-40,x,40,i%2?dim:jade)
     }
     for(let i=0;i<6;i++)rule(-50,8+i*5,50,8+i*5,gold)
     for(const y of [-36,-27,34]){
      rect(-61,y,122,5,paper,2,gold,stroke)
     }
     const x=sin(turn*2)*20
     at(x,-7,1,0,()=>{
      path('M-41 0 Q0 -17 41 0 Q0 17 -41 0Z',glint,1.17,paper)
      rect(-14,-3,28,6,gold,3)
     })
    }
    function butterfly(){
     const wing=(s)=>{
      ctx.save();ctx.scale(s*(1-.055*cos(time*2.2)+lift*.095),1)
      path('M6 -14 C41 -53 132 -113 207 -91 Q214 -45 161 -1 Q168 48 107 85 Q65 101 12 41 Z',glint,1.7,paper)
      path('M11 18 Q106 -25 161 -1 M14 23 Q99 -17 159 3 M22 36 C65 87 108 104 146 16 M12 -8 C47 -54 144 -96 200 -86 C181 -35 151 -35 136 -6',gold,1.15)
      path('M8 -2 Q90 -63 141 -75 M11 7 Q51 -9 63 -38 M15 14 C67 -18 86 -35 95 -50 M32 21 Q61 22 132 7 M35 26 Q112 36 143 11 M24 26 Q96 64 125 46 M15 28 Q74 77 103 68',dim)
      path('M14 -6 Q117 -57 189 -83 Q141 -64 137 -8 M163 -4 Q165 -23 184 -31',gold,1.29)
      for(let i=0;i<11;i++){
       const X=105+7.61*i,Y=-77-i*4+.30*i*i
       circle(ctx,X,Y,1.5+(i%2)*.7,gold)
      }
      for(const [x,y,r] of [[115,-36,20],[94,43,14]]){
       circle(ctx,x,y,r+3,paper);ring(x,y,r,glint,1.3);ring(x,y,r*.79,dim)
       circle(ctx,x,y,r*.42,gold);circle(ctx,x-2,y-2,r*.18,paper)
      }
      for(let i=0;i<9;i++){
       const x=129+i*3.1,y=55-i*5.5
       circle(ctx,x,y,1.7,gold)
      }
      path('M4 -23 Q17 -77 69 -83 M5 4 Q43 23 39 63 M6 13 Q30 30 26 77',glint,1.27)
      for(let j=0;j<14;j++){
       const u=j/14,x=4+26*u+39*u*u,y=-23-108*u+48*u*u
       rule(x,y,x+8*(1-u*.58),y+5,gold,.99)
      }
      ctx.restore()
     }
     wing(1);wing(-1)
     path('M0 -31 Q-17 -21 -13 9 C-10 45 -6 63 0 74 C6 63 11 45 13 9 Q17 -21 0 -31Z',glint,1.76,paper)
     for(let i=0;i<8;i++){
      const x=10-i*.85,y=9+i*7
      ctx.beginPath();ctx.moveTo(-x,y);ctx.quadraticCurveTo(0,y+6,x,y);ink(gold,stroke)
     }
     circle(ctx,0,-12,7,gold)
    }
    function dawn(){
     circle(ctx,0,0,55,paper)
     for(let i=0;i<o.rays;i++){
      const a=i*tau/o.rays,r=i%2?40:48
      rule(31*cos(a),31*sin(a),r*cos(a),r*sin(a),dim)
      if(i%2===0)circle(ctx,(r+5)*cos(a),(r+5)*sin(a),1.85,gold)
     }
     for(const r of [17,21,26])ring(0,0,r)
     arc(-4,-2,7,0,tau,gold,stroke*1.3)
    }
    function hem(){
     for(let i=-5;i<=5;i++){
      const x=i*31
      poly([[x-15.5,0],[x,-20],[x+15.5,0],[x,20]],paper,gold,stroke)
      bauble(x,0,12)
      circle(ctx,x,0,2.5,gold)
      rule(x,20,x,30,dim)
     }
    }
    return(w,h,t,dt)=>{
     const [u,v,a]=follow(dt)
     time=t;turn=t*1.11+(u-.5)*5.5;lift=.5-v
     rect(0,0,w,h,paper)
     const W=1000,H=clamp(W*h/w,694,1560)
     const k=min(w/W,h/H)*o.scale
     stroke=o.stroke*max(1,.57/k)
     ctx.save();ctx.translate(w*.5,h*.5);ctx.scale(k,k)
     ctx.lineJoin='round';ctx.lineCap='round'
     const n=stages.length,X=W/2-o.inset,Y=H/2-67
     const g=stops(ctx.createRadialGradient(0,0,0,0,0,max(W,H)*.65),[rgba(jade,o.glow),rgba(jade,0)])
     rect(-w*.5/k,-h*.5/k,w/k,h/k,g)
     const y0=-Y+76,y1=Y-76,step=(y1-y0)/n,s=min(1.11,step/168,(o.inset*.73-15)/66)
     for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1)
      for(let j=0;j<o.rail;j++){
       const delta=(j-(o.rail-1)*.5)*5.8
       const x=X+delta,y=Y+delta
       ctx.beginPath();ctx.moveTo(41,-y)
       ctx.lineTo(X-76,-y);ctx.quadraticCurveTo(x,-y,x,-Y+76)
       ctx.lineTo(x,y0+10)
       ink(j%2?dim:gold,stroke)
       ctx.beginPath();ctx.moveTo(x,y1-10);ctx.lineTo(x,Y-76)
       ctx.quadraticCurveTo(x,y,X-76,y);ctx.lineTo(170,y)
       ink(j%2?dim:gold,stroke)
      }
      for(const y of [-Y,Y]){
       rosette(X-68,y+(y>0?-65:65),1.07)
       for(let j=0;j<5;j++){
        const x=185+j*25,q=y+(y>0?-29:29)
        bauble(x,q,j===2?9:5,j%2===1)
       }
      }
      leaf(94,-Y-20,.62,1.28);leaf(94,-Y+19,.62,1.76)
      leaf(196,Y+17,.68,1.34);leaf(261,Y+17,.61,1.44)
      rule(X+o.inset*.73,y0,X+o.inset*.73,y1,jade,.83)
      for(const y of [y0,y1])bauble(X,y,6,true)
      for(let i=0;i<n;i++){
       const p=stages[i],y=y0+(i+.5)*step
       const scene=[shoot,cocoon,wheel,loom][max(0,['shoot','cocoon','wheel','loom'].indexOf(p.scene))]
       const rotation=clamp(num(p.rotation),-16,16)*rad
       at(X,y,s,rotation,scene)
       for(const e of [-1,1]){
        rule(X-e*65*s*sin(rotation),y+e*65*s*cos(rotation),X,y+e*step*.5)
       }
       if(i>0)bauble(X,y-step*.5,6.6*s)
       const z=X+o.inset*.73
       rosette(z,y,.61)
       for(let j=0;j<3;j++)for(const d of [-1,1])bauble(z,y+d*step*(.18+j*.09),4.1,j===1)
      }
      ctx.restore()
     }
     at(0,-Y,1,0,dawn)
     at(0,Y,1,0,hem)
     if(o.center==='moth')at(0,2,o.emblemScale*min(1.18,(X-137)/222),0,butterfly)
     if(o.center==='image'){
      const width=2*(X-118)*o.emblemScale,height=(H-325)*o.emblemScale
      show(art,-width*.5,-height*.5,width,height,'contain',o.focusX,o.focusY)
     }
     ctx.restore()
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
