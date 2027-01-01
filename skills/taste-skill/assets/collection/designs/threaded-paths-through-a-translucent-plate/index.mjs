// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Turn a threaded acrylic guide",
  "paper": "#f4f3f0",
  "light": "#fffefa",
  "shadow": "#25344d",
  "colors": [
    "#2e9684",
    "#6c59ad",
    "#e69d4b",
    "#53b8c5"
  ],
  "glass": "#c4d6e5",
  "metal": "#889bad",
  "accent": "#e3ae63",
  "shape": "Rounded",
  "width": 1.55,
  "depth": 1.284,
  "corner": 0.238,
  "thickness": 0.108,
  "bevel": 0.018,
  "aperture": 0.121,
  "outline": [
    {
      "x": 0,
      "y": 0.34
    },
    {
      "x": 0.149,
      "y": 0.018
    },
    {
      "x": 0.835,
      "y": 0.011
    },
    {
      "x": 1,
      "y": 0.307
    },
    {
      "x": 1,
      "y": 0.689
    },
    {
      "x": 0.825,
      "y": 0.965
    },
    {
      "x": 0.158,
      "y": 1
    },
    {
      "x": 0,
      "y": 0.687
    }
  ],
  "sockets": [
    {
      "x": 0.199,
      "y": 0.243,
      "bore": 1.02,
      "thread": true,
      "channel": 0,
      "upper": 2,
      "lower": 1,
      "lean": 0.058,
      "phase": 53,
      "profile": "Bead",
      "image": ""
    },
    {
      "x": 0.493,
      "y": 0.225,
      "bore": 0.952,
      "thread": false,
      "channel": 2,
      "upper": 1,
      "lower": 1,
      "lean": 0.1,
      "phase": 0,
      "profile": "Disc",
      "image": ""
    },
    {
      "x": 0.792,
      "y": 0.252,
      "bore": 1.036,
      "thread": false,
      "channel": 1,
      "upper": 2,
      "lower": 2,
      "lean": -0.12,
      "phase": 174,
      "profile": "Spool",
      "image": ""
    },
    {
      "x": 0.218,
      "y": 0.741,
      "bore": 1.045,
      "thread": true,
      "channel": 2,
      "upper": 2,
      "lower": 1,
      "lean": 0.083,
      "phase": 237,
      "profile": "Bead",
      "image": ""
    },
    {
      "x": 0.496,
      "y": 0.751,
      "bore": 1.014,
      "thread": false,
      "channel": 2,
      "upper": 2,
      "lower": 2,
      "lean": -0.04,
      "phase": 206,
      "profile": "Disc",
      "image": ""
    },
    {
      "x": 0.79,
      "y": 0.715,
      "bore": 0.962,
      "thread": true,
      "channel": 1,
      "upper": 2,
      "lower": 2,
      "lean": 0.011,
      "phase": 172,
      "profile": "Spool",
      "image": ""
    }
  ],
  "angle": -32,
  "elevation": 42,
  "roll": 23,
  "scale": 0.951,
  "frost": 0.639,
  "blur": 0.023,
  "polish": 0.926,
  "grain": 0.205,
  "strand": 0.0245,
  "weight": 0.089,
  "length": 0.733,
  "joints": 9,
  "sway": 0.081,
  "speed": 0.305,
  "seed": 4218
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
// Orthographic basis in physical units. Depth increases toward the eye.
function axon(ctx,X,Y,k,azimuth,elevation,roll=0){
 const a=cos(azimuth),b=sin(azimuth),s=cos(elevation),d=sin(elevation),p=cos(roll),q=sin(roll)
 const project=(x,y,z=0)=>{
    const u=(x*a-y*b)*k,v=((x*b+y*a)*d-z*s)*k
    return [X+u*p-v*q,Y+v*p+u*q,(x*b+y*a)*s+z*d]
 }
 const basis=[project(1,0,0),project(0,1,0),project(0,0,1)].map(([x,y,z])=>[x-X,y-Y,z])
 const render=(nodes,style,radius=.088)=>{
    const plan=nodes.map(n=>[n,...project(n.x,n.y,n.z)])
    plan.sort((a,b)=>a[3]-b[3]||(a[0].priority||0)-(b[0].priority||0))
    for(const [n,x,y] of plan){
       const w=n.w??n.size??1,h=n.h??n.size??1,d=n.d??n.size??1
       const sides=[w,h,d].map((k,i)=>basis[i].map(v=>v*k*.5))
       ctx.save();ctx.translate(x,y)
       for(let i=0;i<3;i++){
          const side=sides[i]
          if(abs(side[2])<.000021)continue
          const sign=Math.sign(side[2])
          const face=style(n,i,sign)
          if(!face)continue
          const u=sides[(i+1)%3],v=sides[(i+2)%3],dx=side[0]*sign,dy=side[1]*sign
          const r=min(.61,2*(n.radius??radius))
          const at=(a,b)=>[dx+u[0]*a+v[0]*b,dy+u[1]*a+v[1]*b]
          ctx.beginPath();ctx.moveTo(...at(1-r,-1))
          ctx.quadraticCurveTo(...at(1,-1),...at(1,-1+r))
          ctx.lineTo(...at(1,1-r));ctx.quadraticCurveTo(...at(1,1),...at(1-r,1))
          ctx.lineTo(...at(r-1,1));ctx.quadraticCurveTo(...at(-1,1),...at(-1,1-r))
          ctx.lineTo(...at(-1,r-1));ctx.quadraticCurveTo(...at(-1,-1),...at(r-1,-1))
          ctx.closePath()
          const {fill=face,stroke,lw=1}=face
          ctx.fillStyle=fill;ctx.fill()
          if(stroke&&lw>0){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
          if(n.face)n.face(i,sign,at,u,v)
       }
       ctx.restore()
    }
 }
 return {project,render,basis}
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
  const limits={"scale":[0.61,1.03,0.005],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-69,12,0.25],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"width":[1.15,2.18,0.005],"depth":[1.04,1.96,0.005],"corner":[0.05,0.48,0.002],"thickness":[0.056,0.175,0.001],"bevel":[0.004,0.032,0.001],"aperture":[0.077,0.162,0.001],"elevation":[26,65,0.25],"roll":[-25,42,0.25],"frost":[0.18,0.96,0.005],"blur":[0,0.061,0.001],"polish":[0.15,1.3,0.005],"strand":[0.013,0.044,0.0005],"weight":[0.042,0.118,0.001],"length":[0.41,0.84,0.005],"joints":[5,16,1],"sway":[0,0.19,0.001]}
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
  const host=element('div',root,'view-threaded-paths-through-a-translucent-plate')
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

      const materials=new Map()
      dispose(()=>{for(const panel of materials.values())panel.width=panel.height=1;materials.clear()})
      function sphereTexture(pigment,mode='Glass',index=0){
        const key=pigment+mode+index
        if(materials.has(key))return materials.get(key)
        const sheet=element('canvas'),g=sheet.getContext('2d')
        const n=mode==='Opal'?166:mode==='Ember'?384:242
        sheet.width=sheet.height=n
        const pic=g.createImageData(n,n),px=pic.data
        const base=rgb(pigment),white=rgb(o.light),shadow=rgb(o.shadow)
        const rng=random(o.seed+51*index)
        const opaque=mode==='Opal',bright=mode==='Ember',varied=mode==='Band'
        const through=opaque?0:clamp(o.transmission,0,1)
        const eta=1/1.49
        const bell=x=>exp(-x*x)
        const softbox=(x,y,w,h,soft=.19)=>smooth(1+soft,1-soft,abs(x/w)**3+abs(y/h)**3)
        const glint=(x,y,w,h)=>bell(x/w)*bell(y/h)
        for(let i=0;i<n;i++)for(let j=0;j<n;j++){
          const x=(j+.5)*2/n-1,y=(i+.5)*2/n-1,r2=x*x+y*y
          if(r2>1)continue
          const k=(i*n+j)*4,z=sqrt(max(0,1-r2)),r=sqrt(r2)
          const facing=clamp(-.513*x-.741*y+.422*z,-1,1)
          const refraction=sqrt(1-eta*eta*r2)
          const chord=1+2*refraction*(eta*z-refraction)
          const backX=x*chord,backY=y*chord
          const reflectedX=2*x*z,reflectedY=2*y*z
          const edge=pow(1-z,2.4)
          const rim=bell((r-.966)/.024)
          const v1=.861*x-.509*y,v2=.509*x+.861*y
          const grain=(rng()-.5)*o.grain
          const broad=glint(v1+.091,v2+.458,.45,.196)
          const window=softbox(v1+.073,v2+.543,.227,.079,.46)*(.876+.124*sin(v1*14.1))
          const pin=glint(v1-.238,v2+.543,.053,.058)
          const window2=softbox(reflectedX-.716,reflectedY+.33,.071,.335,.47)
          const horizon=glint(v2-.71,v1+.16,.029,.419)
          const reflection=(window+.74*pin+.183*window2+.422*horizon)*o.polish
          const caustic=(bell((backX-.131)*4.67)*bell((backY-.244)*10.7)
                +.625*glint(x-.344,y-.637,.418,.201)+.64*glint(v1+.073,v2-.856,.461,.075))*through
          const equator=.463*x-.848*y+.215*z
          const stripe=varied?smooth(-.21,.25,sin(equator*21.58+index))*smooth(-1,.451,equator):0
          const darkSide=clamp(.17-facing)*.45
          const wideHighlight=clamp(.367+.497*facing)
          for(let q=0;q<3;q++){
            let color
            if(opaque){
              const lit=clamp(.456+.489*facing)
              const ambient=lerp(shadow[q],base[q],.314+.686*smooth(.036,.559,lit))
              color=lerp(ambient,white[q],.52*lit**1.875+.231*edge)
              color=lerp(color,white[q],clamp(.088*window+.139*broad)*o.polish)
            }else{
              const body=lerp(base[q],shadow[q],clamp(darkSide*.96+.143*edge+.29*stripe))
              const albedo=bright?.81+.164*z:.714+.284*z
              color=lerp(body*albedo,white[q],clamp(.141*wideHighlight+through*(.074+.15*broad)))
              const ref=clamp(caustic*.63*(bright?.661:1)+reflection*(bright?.48:.73)+.21*edge)
              color=lerp(color,white[q],ref)
              if(bright)color=lerp(color,min(255,base[q]*1.37+18),.345*smooth(.47,.878,r))
              const lip=clamp(rim*.497+edge*.113)
              color=lerp(color,white[q],lip)
              color=lerp(color,shadow[q],smooth(.978,1,r)*.42)
            }
            px[k+q]=color+grain*(opaque?41:22)
          }
          px[k+3]=255*clamp((1-r)*n*.5+.235)*clamp(1-through*(bright?.143:.317)*z*(1-clamp(reflection)))
        }
        g.putImageData(pic,0,0)
        materials.set(key,sheet)
        return sheet
      }
      function orb(x,y,r,texture,alpha=1,ctx2=ctx){
        if(!(r>0))return
        ctx2.save()
        ctx2.globalAlpha*=alpha
        ctx2.imageSmoothingEnabled=true
        ctx2.imageSmoothingQuality='high'
        ctx2.drawImage(texture,x-r,y-r,r*2,r*2)
        ctx2.restore()
      }


      const A=o.width*.5,B=o.depth*.5,Z=o.thickness*.5
      const oval=o.shape==='Oval'
      const cr=o.shape==='Capsule'?min(A,B):clamp(o.corner,.015,min(A,B))
      // A convex guide can be laid out by dragging perimeter points in any order.
      // Compute a hull first so an edited edge cannot fold through the socket field.
      const corners=values('outline',18,3).map(v=>[(clamp(num(v.x,.5))-.5)*o.width,(clamp(num(v.y,.5))-.5)*o.depth])
      corners.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
      const chain=points=>{
        const row=[]
        for(const p of points){
          while(row.length>1){
            const a=row.at(-2),b=row.at(-1)
            if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0])+.00001)break
            row.pop()
          }
          row.push(p)
        }
        return row.slice(0,-1)
      }
      const hull=[...chain(corners),...chain(corners.slice().reverse())]
      const cut=o.shape==='Custom'&&hull.length>=3
      const rim=cut?hull.flatMap((p,i)=>{
        const trim=v=>{
          const k=min(.39,cr/max(.001,hypot(v[0]-p[0],v[1]-p[1])))
          return [lerp(p[0],v[0],k),lerp(p[1],v[1],k)]
        }
        const a=trim(hull[mod(i-1,hull.length)]),b=trim(hull[(i+1)%hull.length])
        return range(17,j=>p.map((v,k)=>lerp(lerp(a[k],v,j/16),lerp(v,b[k],j/16),j/16)))
      }):[]
      const borders=rim.map((p,i)=>{
        const q=rim[(i+1)%rim.length],dx=q[0]-p[0],dy=q[1]-p[1],l=hypot(dx,dy)||1
        return {x:p[0],y:p[1],nx:-dy/l,ny:dx/l}
      })
      const edge=(x,y)=>{
        if(cut){
          let nearest=Infinity
          for(const b of borders)nearest=min(nearest,(x-b.x)*b.nx+(y-b.y)*b.ny)
          return nearest
        }
        if(oval)return (1-hypot(x/A,y/B))*min(A,B)
        const a=abs(x)-A+cr,b=abs(y)-B+cr
        return cr-hypot(max(a,0),max(b,0))-min(0,max(a,b))
      }
      const openings=[]
      // Pack additional apertures against the actual boundary, including the corner radii.
      for(const [i,s] of values('sockets',12).entries()){
        const x=(clamp(num(s.x,.5))-.5)*o.width,y=(clamp(num(s.y,.5))-.5)*o.depth
        const bore=clamp(num(s.bore,1),.681,1.22)
        const desired=clamp(o.aperture*bore,o.strand*1.41,.167)
        const space=(x,y)=>min(edge(x,y),...openings.map(q=>hypot(q.x-x,q.y-y)-q.r))-.032
        let best=null,score=-Infinity
        for(let k=-1;k<31*31;k++){
          const ex=k<0?x:((k%31)/15-1)*A,ey=k<0?y:(floor(k/31)/15-1)*B
          const r=min(desired,space(ex,ey))
          if(r<max(.04,o.strand*1.33))continue
          const rank=6*r-hypot(ex-x,ey-y)
          if(rank>score){best={x:ex,y:ey,r};score=rank}
          if(k<0&&r>=desired-.001)break
        }
        if(!best)continue
        const channel=round(num(s.channel,i))
        openings.push({...best,thread:!!s.thread,channel,lean:clamp(num(s.lean),-.28,.28),
          phase:rad*num(s.phase,0),upper:clamp(round(num(s.upper,2)),0,3),lower:clamp(round(num(s.lower,2)),0,3),
          profile:s.profile,image:load(s.image),weights:range(3,j=>sphereTexture(c(channel+j),'Opal',channel+j))})
      }
      const boundary=cut?rim:oval?range(160,i=>[A*cos(tau*i/160),B*sin(tau*i/160)]):range(4,j=>{
        const X=j===0||j===3?A-cr:cr-A,Y=j<2?B-cr:cr-B
        return range(27,i=>[X+cr*cos((j+i/26)*PI/2),Y+cr*sin((j+i/26)*PI/2)])
      }).flat()
      const holes=openings.map(q=>range(80,i=>[q.x+q.r*cos(i*tau/80),q.y+q.r*sin(i*tau/80)]))
      const coating=element('canvas'),walls=element('canvas'),rear=element('canvas')
      let model=null
      dispose(()=>{for(const panel of [coating,walls,rear])panel.width=panel.height=1;model=null})
      const flex=q=>smooth(.061,.994,q)
      function strandAt(s,side,q,phase){
        const bend=flex(q)*side
        const dx=bend*(s.lean+o.sway*.593*sin(phase+q*3.764))
        const dy=bend*(o.sway*.751*cos(phase-q*2.731))
        return [s.x+dx,s.y+dy,side*(Z+o.length*q)]
      }
      function weightAt(s,side,j,phase){
        const count=side>0?s.upper:s.lower
        const interval=count===1?.696:lerp(side<0&&count===2?.487:.354,.888,j/max(1,count-1))
        const [x,y,z]=strandAt(s,side,interval,phase)
        const r=min(o.strand,s.r*.424)
        const size=min(o.weight*lerp(.903,1.076,.5+.5*cos(s.phase+j*4)),o.length/(count+.472)*.611)
        const shift=((j+round(s.phase))%2===0?1:-1)*side
        const direction=shift*(.207+.39*sin(phase+j*4))+.19
        const x1=x+shift*(size+r*.54)*cos(direction),y1=y+shift*(size+r*.54)*sin(direction)
        return {x,y,z,x1,y1,size,interval}
      }
      function plate(w,h,ratio,azimuth,elevation){
        const roll=o.roll*rad
        const local=axon(ctx,0,0,1,azimuth,elevation,roll).project
        const limits=boundary.flatMap(([x,y])=>[local(x,y,Z),local(x,y,-Z)])
        const extend=(point,r)=>{
          limits.push([point[0]-r,point[1]-r],[point[0]+r,point[1]+r])
        }
        // Fit an entire sweep before drawing. The guide keeps a fixed zoom when
        // a spool swings out past the edge of a short or sharply tilted plate.
        for(const s of openings)if(s.thread){
          for(const side of [-1,1]){
            for(let j=0;j<=o.joints;j++){
              const q=j/o.joints
              const p=local(s.x+side*flex(q)*s.lean,s.y,side*(Z+o.length*q))
              extend(p,o.strand*1.17+o.sway*.958*flex(q))
            }
            const count=side>0?s.upper:s.lower
            const reach=s.profile==='Spool'?1.237:s.profile==='Disc'?1.052:1
            for(let j=0;j<count;j++)for(let sample=0;sample<16;sample++){
              const {x1,y1,z,size}=weightAt(s,side,j,tau*sample/16)
              extend(local(x1,y1,z),size*(reach+.012)+o.sway*.022+.002)
            }
          }
        }
        const xs=limits.map(x=>x[0]),ys=limits.map(x=>x[1])
        const x0=min(...xs),x1=max(...xs),y0=min(...ys),y1=max(...ys)
        const fit=(pixels,span)=>min(o.scale*pixels/(span+.066),pixels*.989/max(.001,span))
        const K=min(fit(w,x1-x0),fit(h,y1-y0))
        const X=w*.5-(x1+x0)*K*.5,Y=h*.5-(y1+y0)*K*.5
        const {project:P}=axon(ctx,X,Y,K,azimuth,elevation,roll)
        const silhouette=(ring,z)=>{
          const p=new win.Path2D()
          for(const [x,y] of ring){
            const [u,v]=P(x,y,z)
            p.lineTo(u,v)
          }
          p.closePath()
          return p
        }
        const top=silhouette(boundary,Z),bottom=silhouette(boundary,-Z)
        const face=new win.Path2D(top),base=new win.Path2D(bottom)
        const mouths=holes.map(ring=>{
          const p=silhouette(ring,Z)
          face.addPath(p)
          base.addPath(silhouette(ring,-Z))
          return p
        })
        for(const panel of [coating,walls,rear]){
          panel.width=max(1,round(w*ratio));panel.height=max(1,round(h*ratio))
          panel.getContext('2d').setTransform(ratio,0,0,ratio,0,0)
        }
        const side=walls.getContext('2d'),surface=coating.getContext('2d')
        const tint=o.glass,white=o.light,dark=o.shadow
        const px=max(.67,K*.00266)
        function wall(ring,hole){
          const light=hole?.696:.902
          for(let j=0;j<ring.length;j++){
            const a=ring[j],b=ring[(j+1)%ring.length]
            const dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)
            if(l<1e-6)continue
            const nx=dy/l,ny=-dx/l
            const view=(nx*sin(azimuth)+ny*cos(azimuth))*(hole?-1:1)
            if(view<0)continue
            const [x,y]=P(a[0],a[1],Z),[u,v]=P(b[0],b[1],Z)
            const [p,q]=P(b[0],b[1],-Z),[r,s]=P(a[0],a[1],-Z)
            const theta=atan2(ny,nx)
            const fade=clamp(.17+.46*(1-view)**2+.31*(.5+.5*cos(theta*4.9-.76))**4)
            const reflect=clamp(.16+.48*max(0,sin(theta*6.13+1.47))**5+.36*max(0,cos(theta*3.1))**6)
            const body=mix(tint,dark,fade*(hole?.78:.675))
            const gloss=mix(tint,white,reflect*light)
            const norm=hypot(u-x,v-y)||1
            const au=(v-y)/norm,av=(x-u)/norm
            const thick=au*(r-x)+av*(s-y)
            const g=stops(side.createLinearGradient(x,y,x+au*thick,y+av*thick),[
              [0,rgba(white,.90)],[.124,rgba(gloss,.918)],[.267,rgba(body,.86)],
              [.68,rgba(mix(body,gloss,.38),.83)],[.873,rgba(gloss,.908)],[1,rgba(white,.86)]
            ])
            side.beginPath();side.moveTo(x,y);side.lineTo(u,v);side.lineTo(p,q);side.lineTo(r,s);side.closePath()
            side.fillStyle=g;side.fill()
            side.strokeStyle=g;side.lineWidth=.601;side.stroke()
          }
        }
        side.fillStyle=rgba(tint,o.frost*.385)
        side.fill(base,'evenodd')
        wall(boundary,false)
        for(let i=0;i<holes.length;i++){
          side.save()
          side.clip(mouths[i])
          wall(holes[i],true)
          side.restore()
        }
        const gloss=stops(surface.createLinearGradient(X-K*.82,Y-K*.43,X+K*.715,Y+K*.49),[
          [0,rgba(white,.92)],[.144,rgba(tint,.766)],[.327,rgba(white,.447)],
          [.568,rgba(tint,.588)],[.845,rgba(white,.716)],[1,rgba(tint,.819)]
        ])
        surface.fillStyle=gloss
        surface.globalAlpha=o.frost*.98
        surface.fill(face,'evenodd')
        surface.globalAlpha=1
        surface.save()
        surface.clip(face,'evenodd')
        const bevel=K*o.bevel
        const edgeLight=stops(surface.createLinearGradient(X-K*.771,Y-K*.118,X+K*.76,Y+K*.082),[
          [0,white],[.131,mix(tint,dark,.328)],[.231,white],[.601,mix(tint,white,.49)],[.817,white],[1,mix(tint,dark,.295)]
        ])
        surface.lineWidth=bevel*2
        surface.strokeStyle=edgeLight
        surface.globalAlpha=.776
        surface.stroke(top)
        surface.globalAlpha=.9
        for(let i=0;i<mouths.length;i++){
          const s=openings[i],[x,y]=P(s.x,s.y,Z),r=K*s.r
          const g=stops(surface.createLinearGradient(x-r,y-r,x+r,y+r),[
            [0,white],[.3,mix(tint,dark,.16)],[.53,white],[.832,mix(tint,dark,.217)],[1,white]
          ])
          surface.lineWidth=bevel*1.595
          surface.strokeStyle=g;surface.stroke(mouths[i])
        }
        surface.restore()
        surface.lineWidth=px*1.121
        surface.strokeStyle=rgba(white,.974)
        surface.stroke(top)
        for(const p of mouths)surface.stroke(p)
        return {P,K,X,Y,azimuth,elevation,w,h,ratio,face,mouths}
      }
      function metal(p,q,r,highlight=false,cap=true){
        const dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy)
        if(d<.001)return
        const nx=-dy/d*r,ny=dx/d*r
        const body=highlight?o.accent:o.metal
        const strip=stops(ctx.createLinearGradient(p[0]-nx,p[1]-ny,p[0]+nx,p[1]+ny),[
          [0,mix(body,o.shadow,.52)],[.12,mix(body,o.shadow,.18)],[.298,mix(body,o.light,.91)],
          [.441,mix(body,o.light,.736)],[.664,mix(body,o.shadow,.28)],[.892,mix(body,o.light,.572)],[1,mix(body,o.shadow,.399)]
        ])
        line(p[0],p[1],q[0],q[1],strip,2*r,cap?'round':'butt')
      }
      // Cylinders share the projected plate normal. A complete front arc joins
      // each wall to its upper flange and the lip follows the same ellipse.
      function turned(x,y,r,elevation,pigment,reel){
        const dp=cos(elevation),dh=sin(elevation)
        const light=o.light,shade=o.shadow
        ctx.save()
        ctx.translate(x,y)
        ctx.rotate(o.roll*rad)
        ctx.scale(r,r)
        function drum(z,h,a,color,ribs=0,hole=0){
          const b=-z*dp,t=b-h*dp,v=a*dh
          const strip=stops(ctx.createLinearGradient(-a,0,a,.153),[
            [0,mix(color,shade,.41)],[.081,mix(color,light,.228)],[.286,mix(color,light,.524)],
            [.49,mix(color,light,.091)],[.74,mix(color,shade,.271)],[.933,mix(color,shade,.638)],[1,mix(color,light,.163)]
          ])
          ctx.beginPath()
          ctx.ellipse(0,b,a,v,0,0,PI)
          ctx.lineTo(-a,t);ctx.ellipse(0,t,a,v,0,PI,0,true)
          ctx.closePath();ctx.fillStyle=strip;ctx.fill()
          ink(strip,.014)
          for(let j=1;j<=ribs;j++){
            const y=lerp(b,t,j/(ribs+1))
            ctx.beginPath();ctx.ellipse(0,y,a,v,0,0,PI);ink(rgba(shade,.307),.022)
            ctx.beginPath();ctx.ellipse(0,y-.034,a,v,0,0,PI);ink(rgba(light,.437),.018)
          }
          const top=stops(ctx.createLinearGradient(-a,t-v,a,t+v),[
            [0,mix(color,light,.706)],[.309,mix(color,light,.405)],[.672,mix(color,light,.192)],[1,mix(color,shade,.23)]
          ])
          ctx.beginPath();ctx.ellipse(0,t,a,v,0,0,tau)
          ctx.fillStyle=top;ctx.fill()
          ink(rgba(light,.78),.018)
          if(hole>0){
            ctx.beginPath();ctx.ellipse(0,t,hole,hole*dh,0,0,tau)
            ctx.fillStyle=stops(ctx.createLinearGradient(-hole,t,hole,t),[color,mix(color,shade,.892),mix(color,shade,.66),color])
            ctx.fill();ink(rgba(light,.671),.028)
            ctx.save();ctx.clip()
            ctx.beginPath();ctx.ellipse(0,t+hole*.587,hole*.966,hole*dh,0,0,tau)
            ctx.fillStyle=shade;ctx.fill();ctx.restore()
          }
        }
        if(reel){
          const flange=mix(o.metal,pigment,.271)
          drum(-.744,.167,.984,flange)
          drum(-.577,1.154,.782,pigment,6)
          drum(.577,.167,.984,flange,0,.264)
        }else{
          drum(-.323,.646,1,pigment,0,.297)
        }
        ctx.restore()
      }
      function stems(P,K,t,side,elevation){
        const scene=[],shadows=[]
        const add=(depth,f)=>scene.push({depth,f})
        for(const s of openings){
          if(!s.thread)continue
          const phase=t*.94+s.phase,beadCount=side>0?s.upper:s.lower
          const r=min(o.strand,s.r*.424)
          const sequence=range(o.joints+1,j=>P(...strandAt(s,side,j/o.joints,phase)))
          for(let j=1;j<sequence.length;j++){
            const a=sequence[j-1],b=sequence[j]
            const d=K*r
            add((a[2]+b[2])*.5,()=>{
              metal(a,b,d)
              const dz=clamp(1.026*d/max(.001,hypot(a[0]-b[0],a[1]-b[1])),.13,.37)
              const gap=clamp(.441*dz,.033,.15)
              const elbow=k=>a.map((v,index)=>lerp(v,b[index],k))
              metal(elbow(.5-gap),elbow(.5+gap),d*1.14,(j+round(s.phase))%4===0,false)
            })
          }
          for(let j=0;j<beadCount;j++){
            const {x,y,z,x1,y1,size,interval}=weightAt(s,side,j,phase)
            const source=P(x,y,z),center=P(x1,y1,z)
            const stripe=(j+Number(side<0))%s.weights.length
            const texture=s.weights[stripe]
            add(min(center[2]-.01,source[2]-.045),()=>metal(source,center,K*r*.654,true))
            add(center[2]+.025,()=>{
              const [u,v]=center,R=K*size
              if(s.image?.naturalWidth)show(s.image,u-R,v-R,R*2,R*2,'contain')
              else if(s.profile==='Spool'||s.profile==='Disc')turned(u,v,R,elevation,c(s.channel+stripe),s.profile==='Spool')
              else orb(u,v,R,texture)
            })
            if(side>0)shadows.push({spot:P(x1+.18*z,y1+.22*z,Z),r:K*(size+z*.16),alpha:.18*(1-.89*interval)})
          }
        }
        scene.sort((a,b)=>a.depth-b.depth)
        return {draw:()=>{for(const q of scene)q.f()},shadows}
      }
      return (w,h,t,dt,ratio)=>{
        const [u,v]=follow(dt)
        const a=rad*o.angle+(u-.5)*.995,e=clamp(rad*o.elevation+(v-.5)*.632,.321,1.32)
        if(!model||w!==model.w||h!==model.h||ratio!==model.ratio||abs(a-model.azimuth)+abs(e-model.elevation)>.00028){
          model=plate(w,h,ratio,a,e)
        }
        const {P,K,X,Y,face,mouths}=model
        const ground=stops(ctx.createLinearGradient(0,0,w,h),[o.light,paper,mix(paper,o.glass,.137)])
        rect(0,0,w,h,ground)
        const lower=stems(P,K,t,-1,e),upper=stems(P,K,t,1,e)
        lower.draw()
        const frosted=rear.getContext('2d')
        frosted.drawImage(canvas,0,0,w,h)
        // Only the part under the acrylic receives the offset and diffusion.
        ctx.save()
        ctx.clip(face,'evenodd')
        ctx.filter='blur('+K*ratio*o.blur+'px)'
        ctx.globalAlpha=.972
        ctx.drawImage(rear,K*.011,-K*.012,w,h)
        ctx.restore()
        ctx.drawImage(walls,0,0,w,h)
        for(let i=0;i<openings.length;i++){
          const s=openings[i]
          if(!s.thread)continue
          const p=P(s.x,s.y,-Z),q=P(s.x,s.y,Z)
          ctx.save()
          ctx.clip(mouths[i])
          metal(p,q,K*o.strand)
          ctx.restore()
        }
        ctx.drawImage(coating,0,0,w,h)
        ctx.save()
        ctx.clip(face,'evenodd')
        for(const {spot:[x,y],r,alpha} of upper.shadows){
          const wash=stops(ctx.createRadialGradient(x,y,0,x,y,r*1.55),[rgba(o.shadow,alpha),rgba(o.shadow,0)])
          circle(ctx,x,y,r*1.55,wash)
        }
        ctx.restore()
        upper.draw()
        dither(ctx,w,h,o.grain,o.seed)
      }
  }
}
