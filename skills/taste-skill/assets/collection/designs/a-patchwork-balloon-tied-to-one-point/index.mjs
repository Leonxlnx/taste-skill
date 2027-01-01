// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Steer the patchwork kite",
  "paper": "#fff8eb",
  "colors": [
    "#172529",
    "#ff521f",
    "#f3acbb",
    "#fbcf4e",
    "#4269ef",
    "#5dc9a1",
    "#fffdf1"
  ],
  "panels": [
    {
      "x": 62,
      "y": -65,
      "size": 124,
      "turn": 45,
      "fill": 5,
      "pattern": "solid",
      "ink": 6
    },
    {
      "x": -35,
      "y": -75,
      "size": 132,
      "turn": 45,
      "fill": 1,
      "pattern": "stripe",
      "ink": 3
    },
    {
      "x": -114,
      "y": -22,
      "size": 124,
      "turn": 45,
      "fill": 3,
      "pattern": "solid",
      "ink": 6
    },
    {
      "x": 121,
      "y": -5,
      "size": 121,
      "turn": 45,
      "fill": 2,
      "pattern": "dots",
      "ink": 1
    },
    {
      "x": -17,
      "y": -10,
      "size": 132,
      "turn": 45,
      "fill": 0,
      "pattern": "solid",
      "ink": 0
    },
    {
      "x": -120,
      "y": 37,
      "size": 117,
      "turn": 45,
      "fill": 2,
      "pattern": "solid",
      "ink": 1
    },
    {
      "x": 93,
      "y": 43,
      "size": 128,
      "turn": 45,
      "fill": 3,
      "pattern": "fan",
      "ink": 1
    },
    {
      "x": 13,
      "y": 72,
      "size": 130,
      "turn": 45,
      "fill": 4,
      "pattern": "solid",
      "ink": 3
    },
    {
      "x": -60,
      "y": 67,
      "size": 119,
      "turn": 45,
      "fill": 5,
      "pattern": "check",
      "ink": 0
    }
  ],
  "speed": 0.6,
  "wind": 8,
  "lean": -1.6,
  "stiffness": 10,
  "damping": 4.7,
  "cord": 133,
  "anchor": 0.52,
  "tieX": 13,
  "tieY": 143,
  "thread": 1.55,
  "roundness": 0.217,
  "scale": 0.935,
  "grain": 0.19,
  "seed": 218,
  "markImage": "",
  "markWidth": 174,
  "markY": 9,
  "waves": 3,
  "orbits": 4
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
  const limits={"scale":[0.55,0.99,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"wind":[0,14,0.1],"lean":[-15,15,0.1],"stiffness":[3,25,0.1],"damping":[3,8,0.1],"cord":[68,228,1],"anchor":[0.28,0.72,0.01],"tieX":[-150,150,1],"tieY":[-30,175,1],"thread":[0.65,4,0.05],"roundness":[0.014,0.47,0.001],"markWidth":[44,224,1],"markY":[-78,74,1],"waves":[1,6,1],"orbits":[0,8,1]}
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
  const host=element('div',root,'view-a-patchwork-balloon-tied-to-one-point')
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

    const panels=values('panels',28).map(p=>({
     x:clamp(num(p.x),-240,240), y:clamp(num(p.y),-190,190),
     size:clamp(num(p.size,122),25,220), angle:num(p.turn,45)*rad,
     fill:c(round(num(p.fill))), ink:c(round(num(p.ink))),pattern:p.pattern
    }))
    const mark=load(o.markImage)
    function panel(p){
     ctx.save()
     ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.scale(p.size,p.size)
     rect(-.5,-.5,1,1,p.fill,o.roundness)
     ctx.clip()
     const inkColor=p.ink
     if(p.pattern==='dots'){
      for(let i=0;i<8;i++)for(let j=0;j<7;j++)circle(ctx,i/7-.5+(j%2)/14,j/7-.43,.026,inkColor)
     }else if(p.pattern==='fan'){
      for(let i=0;i<30;i++){
       const a=PI*i/30
       poly([[-.17,.43],[-.17+2*cos(a+PI),.43+2*sin(a+PI)],[-.17+2*cos(a+PI+.041),.43+2*sin(a+PI+.041)]],inkColor)
      }
     }else if(p.pattern==='stripe'){
      for(let j=0;j<8;j++)rect(-.52,j/8-.5,1.04,.023,inkColor)
     }else if(p.pattern==='check'){
      for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i+j)%2===0)rect(i/6-.5,j/6-.5,1/6,1/6,inkColor)
     }else if(p.pattern==='ripple'){
      for(let i=0;i<13;i++)arc(-.5,-.5,.042+i*.12,0,tau,inkColor,.053)
     }
     ctx.restore()
    }
    function badge(){
     const k=o.markWidth
     if(mark&&show(mark,-k*.5,o.markY-k*.32,k,k*.64,'contain'))return
     ctx.save();ctx.translate(-k*.5,o.markY);ctx.scale(k/180,k/180)
     for(let j=0;j<o.waves;j++){
      const y=(j-(o.waves-1)*.5)*16
      ctx.beginPath();ctx.moveTo(0,y)
      for(let i=0;i<10;i++)ctx.quadraticCurveTo(i*18+9,y+(i%2===0?-10:10),i*18+18,y)
      ink(c(6),6.2,'butt')
     }
     ctx.restore()
    }
    function eyelet(x,y){
     circle(ctx,x,y,4.2,c(0));circle(ctx,x,y,2.4,paper)
    }
    const rng=random(o.seed)
    const dots=range(o.orbits,i=>({x:(i%2?1:-1)*(86+rng()*68),y:-113-rng()*37,r:1.4+rng()*1.8,p:rng()*tau}))
    const depth=o.cord+o.tieY
    const maxX=max(44,...panels.map(p=>abs(p.x)+p.size*.687),...dots.map(d=>abs(d.x)+12))
    const above=max(1,...panels.map(p=>-p.y+p.size*.687),...dots.map(d=>-d.y+12))
    const below=max(...panels.map(p=>p.y+p.size*.687),depth)
    const travel=(o.wind+abs(o.lean))*rad
    let angle=o.lean*rad,velocity=0
    return(w,h,t,dt)=>{
     const [x,y,a]=follow(dt)
     rect(0,0,w,h,paper)
     const target=rad*(o.lean+o.wind*clamp(.65*sin(1.63*t-.6)+.18*sin(2.7*t)+(x-.5)*a*1.83,-1,1))
     if(reduced){angle=target;velocity=0}
     else{
      const time=dt||.017
      velocity+=((target-angle)*o.stiffness-velocity*o.damping)*time
      angle=clamp(angle+time*velocity,-travel,travel)
      if(abs(velocity)+abs(angle-target)>.0005)animate()
     }
     const pad=4+maxX*travel*.265
     const S=o.scale*min(w*min(o.anchor,1-o.anchor)/(maxX+depth*sin(travel)+pad),h/(above+below+pad*2))
     ctx.save();ctx.translate(w*o.anchor,h*.5+S*((above-below)*.5+depth));ctx.scale(S,S)
     const lift=sin(t*2.9)*3+(y-.5)*a*9
     const X=sin(angle)*depth,Y=-cos(angle)*depth+lift
     const pitch=angle*.38+.017*sin(2.3*t)
     const u=X+cos(pitch)*o.tieX-sin(pitch)*o.tieY
     const v=Y+sin(pitch)*o.tieX+cos(pitch)*o.tieY
     ctx.beginPath();ctx.moveTo(0,0)
     const bow=clamp(-u*.15-velocity*48,-32,32)
     ctx.bezierCurveTo(bow,-o.cord*.36,u*.79+bow,v*.68,u,v)
     ink(c(0),o.thread)
     eyelet(0,0)
     ctx.translate(X,Y);ctx.rotate(pitch)
     for(const d of dots)arc(d.x+5*cos(t+d.p),d.y+7*sin(1.7*t+d.p),d.r,0,tau,c(0),1.6)
     for(const p of panels)panel(p)
     badge()
     eyelet(o.tieX,o.tieY)
     ctx.restore()
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
