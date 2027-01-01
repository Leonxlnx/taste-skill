// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Turn a continuous photographic print route",
  "paper": "#211932",
  "light": "#fffada",
  "colors": [
    "#89e0d0",
    "#ffab7b",
    "#bfa9ff",
    "#fff3dc"
  ],
  "levels": [
    {
      "height": -0.5
    },
    {
      "height": -0.245
    },
    {
      "height": 0.012
    },
    {
      "height": 0.268
    },
    {
      "height": 0.5
    }
  ],
  "route": [
    {
      "x": -0.5,
      "y": 0.292,
      "level": 0,
      "channel": 2,
      "opacity": 0.29
    },
    {
      "x": -0.5,
      "y": -0.5,
      "level": 0,
      "channel": 2,
      "opacity": 0.29
    },
    {
      "x": 0.5,
      "y": -0.5,
      "level": 0,
      "channel": 0,
      "opacity": 0.94
    },
    {
      "x": 0.5,
      "y": 0.5,
      "level": 0,
      "channel": 0,
      "opacity": 0.94
    },
    {
      "x": -0.5,
      "y": 0.5,
      "level": 0,
      "channel": 0,
      "opacity": 0.94
    },
    {
      "x": -0.5,
      "y": 0.5,
      "level": 1,
      "channel": 1,
      "opacity": 1
    },
    {
      "x": 0.5,
      "y": 0.5,
      "level": 1,
      "channel": 1,
      "opacity": 1
    },
    {
      "x": 0.5,
      "y": -0.5,
      "level": 1,
      "channel": 1,
      "opacity": 1
    },
    {
      "x": 0.5,
      "y": -0.5,
      "level": 2,
      "channel": 2,
      "opacity": 0.33
    },
    {
      "x": -0.5,
      "y": -0.5,
      "level": 2,
      "channel": 2,
      "opacity": 0.33
    },
    {
      "x": -0.5,
      "y": 0.5,
      "level": 2,
      "channel": 0,
      "opacity": 0.72
    },
    {
      "x": 0.5,
      "y": 0.5,
      "level": 2,
      "channel": 0,
      "opacity": 0.72
    },
    {
      "x": 0.5,
      "y": 0.5,
      "level": 3,
      "channel": 0,
      "opacity": 1
    },
    {
      "x": 0.5,
      "y": -0.5,
      "level": 3,
      "channel": 0,
      "opacity": 1
    },
    {
      "x": 0.5,
      "y": -0.5,
      "level": 4,
      "channel": 2,
      "opacity": 0.91
    },
    {
      "x": -0.5,
      "y": -0.5,
      "level": 4,
      "channel": 2,
      "opacity": 0.91
    },
    {
      "x": -0.5,
      "y": 0.5,
      "level": 4,
      "channel": 2,
      "opacity": 0.91
    },
    {
      "x": -0.5,
      "y": 0.5,
      "level": 3,
      "channel": 3,
      "opacity": 1
    },
    {
      "x": 0.218,
      "y": 0.5,
      "level": 3,
      "channel": 3,
      "opacity": 1
    },
    {
      "x": 0.218,
      "y": 0.5,
      "level": 4,
      "channel": 3,
      "opacity": 1
    },
    {
      "x": 0.5,
      "y": 0.5,
      "level": 4,
      "channel": 3,
      "opacity": 1
    },
    {
      "x": 0.5,
      "y": -0.229,
      "level": 4,
      "channel": 3,
      "opacity": 1
    },
    {
      "x": -0.229,
      "y": -0.229,
      "level": 4,
      "channel": 3,
      "opacity": 1
    },
    {
      "x": -0.229,
      "y": 0.321,
      "level": 4,
      "channel": 3,
      "opacity": 1
    }
  ],
  "stations": [
    {
      "name": "Negative",
      "shape": "film",
      "segment": 5,
      "position": 0.495,
      "size": 0.348,
      "face": "wall",
      "channel": 1,
      "image": ""
    },
    {
      "name": "Print",
      "shape": "printer",
      "segment": 6,
      "position": 0.5,
      "size": 0.315,
      "face": "wall",
      "channel": 1,
      "image": ""
    },
    {
      "name": "Prism",
      "shape": "prism",
      "segment": 12,
      "position": 0.53,
      "size": 0.421,
      "face": "wall",
      "channel": 0,
      "image": ""
    },
    {
      "name": "Camera",
      "shape": "camera",
      "segment": 17,
      "position": 0.505,
      "size": 0.331,
      "face": "wall",
      "channel": 3,
      "image": ""
    }
  ],
  "aperture": 0.208,
  "opening": 0.413,
  "blades": 7,
  "lensX": 0.088,
  "lensY": 0.088,
  "lensImage": "",
  "stroke": 0.0087,
  "elbow": 0.044,
  "gap": 0.014,
  "arrow": 0.148,
  "angle": 44,
  "elevation": 29,
  "turn": 25,
  "scale": 0.951,
  "pulse": 0.0175,
  "direction": "Forward",
  "phase": 0.849,
  "speed": 0.604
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.57,1.025,0.001],"speed":[0,4,0.05],"angle":[24,66,0.25],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"aperture":[0,0.297,0.001],"opening":[0.207,0.67,0.001],"blades":[4,10,1],"lensX":[-0.25,0.25,0.001],"lensY":[-0.25,0.25,0.001],"stroke":[0.004,0.0138,0.0001],"elbow":[0,0.126,0.001],"gap":[0.002,0.036,0.001],"arrow":[0.052,0.242,0.001],"elevation":[18,47,0.25],"turn":[4,49,0.25],"pulse":[0,0.038,0.0005],"phase":[0,1,0.001]}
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
  const host=element('div',root,'view-a-continuous-wire-path-through-an-isometric-cube')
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

      const sub=(a,b)=>a.map((v,i)=>v-b[i])
      const distance=(a,b)=>hypot(...sub(a,b))
      const unit=a=>a.map(v=>v/(hypot(...a)||1))
      const add=(a,b,q=1)=>a.map((v,i)=>v+b[i]*q)
      const between=(a,b,q)=>a.map((v,i)=>lerp(v,b[i],q))
      const retreat=(a,b,r)=>between(a,b,clamp(r/max(.000001,distance(a,b)),0,.434))
      const curve=(a,b,c,n=8)=>range(n,j=>{
        const f=(j+1)/n
        return between(between(a,b,f),between(b,c,f),f)
      })
      // Trim only the adjacent pieces of each elbow. No global smoothing drifts off the lattice.
      function soft(points,r){
        if(r<=0)return points
        const list=[points[0]]
        for(let i=1;i<points.length-1;i++){
          const left=retreat(points[i],points[i-1],r),right=retreat(points[i],points[i+1],r)
          list.push(left,...curve(left,points[i],right,6))
        }
        list.push(points.at(-1))
        return list
      }
      const levels=values('levels',12).map(v=>clamp(num(v.height),-2,2))
      const route=values('route',80,2).map(p=>({
        p:[clamp(num(p.x),-2,2),clamp(num(p.y),-2,2),levels[clamp(round(num(p.level)),0,levels.length-1)]],
        channel:round(num(p.channel)),opacity:clamp(num(p.opacity,1),.04,1)
      }))
      const stations=values('stations',16,0).map(v=>({
        segment:round(num(v.segment)),position:clamp(num(v.position,.5),.03,.97),
        size:clamp(num(v.size,.32),.041,.78),shape:v.shape,roof:v.face==='roof',
        channel:round(num(v.channel)),image:load(v.image)
      })).sort((a,b)=>a.position-b.position)
      const lens=load(o.lensImage)
      const direction=o.direction==='Reverse'?-1:1
      const mesh=[],plates=[]
      let total=0
      function strand(points,color,width=1,travel=false,slot=null){
        if(points.length<2)return
        const metres=[0]
        for(let j=1;j<points.length;j++)metres[j]=metres[j-1]+distance(points[j-1],points[j])
        if(metres.at(-1)<.000001)return
        mesh.push({points,color,width,metres,start:travel?total:-1,slot})
        if(travel)total+=metres.at(-1)
      }
      const regular=(n,r,start=0,x=0,y=0)=>range(n+1,i=>[x+r*cos(start+tau*i/n),y+r*sin(start+tau*i/n)])
      function station(v,base,U,V,size){
        const P=(u,y)=>add(add(base,U,u*size),V,y*size)
        const plate={P,image:v.image}
        plates.push(plate)
        const ink=c(v.channel)
        const mark=(pts,r=.028,color=ink,width=.91,travel=false)=>{
          const xyz=soft(pts,r).map(([x,y])=>P(x,y))
          strand(xyz,color,width,travel,plate)
        }
        const through=(pts,r=.06)=>mark(pts,r,ink,1,true)
        if(v.shape==='film'){
          through([[-.5,0],[-.5,.293],[.5,.293],[.5,0]])
          mark([[-.5,0],[-.5,-.293],[.5,-.293],[.5,0]],.057,ink,1)
          for(const k of [-1,1]){
            mark([[-.5,k*.178],[.5,k*.178]],0,ink,.781)
            for(let j=0;j<6;j++){
              const x=(j-2.5)*.162
              mark([[x-.018,k*.236],[x+.018,k*.236]],0,ink,.91)
            }
          }
          for(const x of [-.304,.083,.46])mark([[x,.178],[x,-.178]],0,ink,.781)
        }else if(v.shape==='printer'){
          through([[-.5,0],[-.44,0],[-.44,.151],[.44,.151],[.44,0],[.5,0]],.044)
          mark([[-.44,0],[-.44,-.17],[-.291,-.17]],.045,ink,1)
          mark([[.44,0],[.44,-.17],[.291,-.17]],.045,ink,1)
          mark([[-.277,.151],[-.277,.368],[.277,.368],[.277,.151]],.024)
          mark([[-.339,-.068],[.339,-.068]],0)
          mark([[-.273,-.068],[-.273,-.365],[.273,-.365],[.273,-.068]],.029)
          for(const y of [-.173,-.253])mark([[-.168,y],[y===-.173?.168:.067,y]],0,ink,.706)
          mark([[-.321,.05],[-.253,.05]],0,c(3),1.18)
        }else if(v.shape==='prism'){
          through([[-.5,0],[-.133,0],[.141,.01],[.5,0]],0)
          mark([[-.143,-.204],[-.252,-.204],[0,.268],[.252,-.204],[-.143,-.204]],.042,ink,1)
          mark([[.141,.01],[.472,.13]],0,c(1),.719)
          mark([[.141,.01],[.472,-.13]],0,c(2),.719)
        }else{
          through([[-.5,0],[-.46,0],[-.46,.209],[-.225,.209],[-.157,.339],
            [.157,.339],[.225,.209],[.46,.209],[.46,0],[.5,0]],.045)
          mark([[-.46,0],[-.46,-.286],[.46,-.286],[.46,0]],.05,ink,1)
          mark(regular(38,.161,0,0,-.021),0,ink,1)
          mark([[-.364,.093],[-.288,.093]],0,c(1),1.22)
        }
      }
      const knots=route.map(a=>a.p)
      for(let i=0;i<knots.length-1;i++){
        const A=knots[i],B=knots[i+1],u=unit(sub(B,A))
        const color=mix(paper,c(route[i].channel),route[i].opacity)
        const p0=i===0?A:retreat(A,B,o.elbow),p1=i===knots.length-2?B:retreat(B,A,o.elbow)
        const length=distance(p0,p1)
        if(length>.0001){
          const sites=stations.filter(v=>v.segment===i)
          let at=0
          for(let j=0;j<sites.length;j++){
            const site=sites[j]
            const position=length*site.position
            const reach=min(position-at,j+1<sites.length?(sites[j+1].position*length-position)*.5:length-position)
            const size=min(site.size,1.948*reach)
            if(size<.027)continue
            const normal=abs(u[2])>.998?[1,0,0]:site.roof?unit([u[1],-u[0],0]):unit(sub([0,0,1],u.map(q=>q*u[2])))
            strand([add(p0,u,at),add(p0,u,position-size*.5)],color,1,true)
            station(site,add(p0,u,position),u,normal,size)
            at=position+size*.5
          }
          strand([add(p0,u,at),p1],color,1,true)
        }
        if(i<knots.length-2&&o.elbow>0){
          const next=retreat(B,knots[i+2],o.elbow)
          strand([p1,...curve(p1,B,next)],color,1,true)
        }
      }
      // Terminate on the local horizontal plane, or fold the point against a vertical finish.
      const path=direction===1?knots:knots.slice().reverse()
      const tip=path.at(-1),heel=path.slice(0,-1).reverse().find(p=>distance(p,tip)>.0001)
      if(heel){
        const u=unit(sub(tip,heel)),v=abs(u[2])>.999?[1,0,0]:unit([u[1],-u[0],0])
        const r=min(distance(tip,heel)*.488,o.arrow),base=add(tip,u,-r)
        const channel=direction===1?route.at(-2).channel:route[0].channel
        strand([add(base,v,r*.67),tip,add(base,v,-r*.67)],c(channel),1.196)
      }
      const origin=[o.lensX,o.lensY,max(...levels)]
      let radius=o.aperture
      for(const {points} of mesh)for(let i=1;i<points.length;i++){
        const p=points[i-1],q=points[i]
        if(abs(p[2]-origin[2])+abs(q[2]-origin[2])>.0001)continue
        const d=sub(q,p),f=sub(origin,p)
        const near=clamp((f[0]*d[0]+f[1]*d[1])/max(.000001,d[0]*d[0]+d[1]*d[1]))
        radius=min(radius,distance(origin,add(p,d,near))-.026-o.stroke)
      }
      if(radius>.042){
        const P=(u,v)=>add(origin,[u,-v,0],radius*2)
        const top={P,image:lens,round:true}
        plates.push(top)
        const ring=(r,k,n=60,start=0,width=1)=>strand(regular(n,r,start).map(([x,y])=>P(x,y)),c(k),width,false,top)
        const m=o.blades,delta=tau/m,opening=o.opening*.448
        ring(.5,2)
        ring(opening,2,m,.51,.952)
        const theta=Math.acos(clamp(opening*cos(delta*.5)/.5))
        for(let i=0;i<m;i++){
          const a=i*delta+.51,b=a-delta*.5+theta
          strand([P(opening*cos(a),opening*sin(a)),P(.5*cos(b),.5*sin(b))],c(2),.843,false,top)
        }
      }
      const cross=(a,b)=>a[0]*b[1]-a[1]*b[0]
      const bounds=mesh.flatMap(s=>s.points)
      const planes=P=>plates.map(stamp=>{
        const point=(x,y)=>P(...stamp.P(x,y))
        const C=point(0,0),U=sub(point(1,0),C),V=sub(point(0,1),C)
        const det=cross(U,V)
        return {stamp,U,V,C,det,local:p=>[cross(sub(p,C),V)/det,cross(U,sub(p,C))/det]}
      }).filter(s=>abs(s.det)>.04)
      function project(w,h,azimuth,elevation){
        const ortho=axon(ctx,0,0,1,azimuth,elevation).project
        let x0=1e3,x1=-1e3,y0=1e3,y1=-1e3
        for(const a of bounds){
          const [x,y]=ortho(...a)
          x0=min(x0,x);y0=min(y0,y);x1=max(x1,x);y1=max(y1,y)
        }
        const K=min(w/(x1-x0+.127),h/(y1-y0+.127))*o.scale
        const P=axon(ctx,(w-(x1+x0)*K)*.5,(h-(y1+y0)*K)*.5,K,azimuth,elevation).project
        const pen=max(.665,K*o.stroke)
        const shape=planes(P)
        function ribbon(){return {length:0,cuts:[]}}
        const wire=ribbon(),cuts=new Set([wire])
        const parts=[],strokes=[]
        for(const geo of mesh){
          const trace=geo.start>=0?wire:ribbon()
          cuts.add(trace)
          const points=geo.points.map(p=>P(...p))
          const pieces=[]
          for(let i=1;i<points.length;i++){
            const A=points[i-1],B=points[i],D=sub(B,A),len=hypot(D[0],D[1])
            if(len<.0001)continue
            const q={A,B,D,len,trace,geo,at:trace.length,
              begin:geo.start+geo.metres[i-1],finish:geo.start+geo.metres[i],
              x0:min(A[0],B[0]),x1:max(A[0],B[0]),y0:min(A[1],B[1]),y1:max(A[1],B[1])}
            trace.length+=len
            parts.push(q)
            pieces.push(q)
          }
          if(pieces.length)strokes.push({geo,pieces,trace,depth:points.reduce((s,p)=>s+p[2],0)/points.length})
        }
        // Sweep projected segments left to right, resolving depth at the crossing itself.
        parts.sort((p,q)=>p.x0-q.x0)
        const crossGap=(p,t,half)=>p.trace.cuts.push([p.at+t*p.len-half,p.at+t*p.len+half])
        for(let i=0;i<parts.length;i++){
          const p=parts[i]
          for(let j=i+1;j<parts.length;j++){
            const q=parts[j]
            if(q.x0>p.x1+.00001)break
            if(q.y0>p.y1||q.y1<p.y0)continue
            const det=cross(p.D,q.D)
            if(abs(det)<.00001)continue
            const delta=sub(q.A,p.A)
            const a=cross(delta,q.D)/det,b=cross(delta,p.D)/det
            if(a<-.00001||a>1.00001||b<-.00001||b>1.00001)continue
            const z=lerp(p.A[2],p.B[2],a)-lerp(q.A[2],q.B[2],b)
            if(abs(z)<.001)continue
            const half=(K*o.gap+pen*.965)/max(.629,abs(det)/(p.len*q.len))
            if(z<0)crossGap(p,a,half)
            else crossGap(q,b,half)
          }
          // Reserve the interior of a projected glyph if a more distant line passes behind it.
          for(const plate of shape){
            if(p.geo.slot===plate.stamp)continue
            const a=plate.local(p.A),b=plate.local(p.B)
            const extent=plate.stamp.round?[.504,.504]:[.528,.367]
            let lo=0,hi=1
            for(let j=0;j<2;j++){
              const d=b[j]-a[j],r=extent[j]
              if(abs(d)<.00001){if(abs(a[j])>=r)hi=-1;continue}
              const u=(-r-a[j])/d,v=(r-a[j])/d
              lo=max(lo,min(u,v));hi=min(hi,max(u,v))
            }
            if(lo>=hi)continue
            const gap=t=>{
              const [u,v]=between(a,b,t)
              return plate.C[2]+plate.U[2]*u+plate.V[2]*v-lerp(p.A[2],p.B[2],t)
            }
            const gl=gap(lo),gh=gap(hi)
            if(gl<.001&&gh<.001)continue
            if(gl<.001)lo=lerp(lo,hi,gl/(gl-gh))
            if(gh<.001)hi=lerp(lo,hi,gl/(gl-gh))
            p.trace.cuts.push([p.at+lo*p.len-pen,p.at+hi*p.len+pen])
          }
        }
        for(const trace of cuts){
          const merged=[]
          for(const pair of trace.cuts.sort((a,b)=>a[0]-b[0])){
            const last=merged.at(-1)
            if(last&&last[1]>=pair[0])last[1]=max(last[1],pair[1])
            else merged.push(pair)
          }
          trace.cuts=merged
        }
        const render=[],travel=[]
        for(const {geo,pieces,trace,depth} of strokes){
          let current=[]
          const flush=()=>{if(current.length>1)render.push({depth,current,geo});current=[]}
          for(const q of pieces){
            const append=(a,b)=>{
              if(b-a<.0001)return
              const t0=(a-q.at)/q.len,t1=(b-q.at)/q.len
              const A=between(q.A,q.B,t0),B=between(q.A,q.B,t1)
              if(!current.length)current.push(A)
              current.push(B)
              if(geo.start>=0)travel.push({A,B,geo,begin:lerp(q.begin,q.finish,t0),finish:lerp(q.begin,q.finish,t1)})
            }
            let cursor=q.at,end=cursor+q.len
            for(const [a,b] of trace.cuts){
              if(b<=cursor)continue
              if(a>=end)break
              append(cursor,a)
              flush()
              cursor=max(cursor,b)
              if(cursor>=end)break
            }
            append(cursor,end)
          }
          flush()
        }
        for(const {U,V,C,stamp} of shape)if(stamp.image)render.push({depth:C[2],C,U,V,stamp})
        render.sort((a,b)=>a.depth-b.depth)
        return {w,h,azimuth,elevation,K,pen,render,travel}
      }
      let scene=null
      return(w,h,t,dt)=>{
        const [x,y]=follow(dt)
        const a=clamp(o.angle+(x-.5)*o.turn,21,69)*rad
        const e=clamp(o.elevation+(y-.5)*o.turn*.666,15,51)*rad
        if(!scene||scene.w!==w||scene.h!==h||abs(a-scene.azimuth)+abs(e-scene.elevation)>.00008)scene=project(w,h,a,e)
        const {K,pen,render,travel}=scene
        rect(0,0,w,h,paper)
        for(const p of render){
          if(p.stamp){
            const {U,V,C}=p
            if(!p.stamp.image?.naturalWidth)continue
            const s=p.stamp.round?.907:.786
            ctx.save()
            ctx.transform(...U.slice(0,2),-V[0],-V[1],C[0],C[1])
            show(p.stamp.image,-s*.5,-s*.5,s,s,'contain')
            ctx.restore()
          }else if(!p.geo.slot?.image?.naturalWidth){
            poly(p.current,'',p.geo.color,p.geo.width*pen)
          }
        }
        if(!o.pulse||total<.001)return
        const location=mod(o.phase*total+direction*t,total)
        const tail=min(total*.219,.56)
        let bead
        for(const p of travel){
          if(p.geo.slot?.image?.naturalWidth)continue
          const {begin,finish,A,B}=p
          if(finish-begin<.000001)continue
          const at=u=>between(A,B,(u-begin)/(finish-begin))
          if(begin<=location&&finish>=location)bead=at(location)
          for(const tip of [location,location+direction*total]){
            const end=tip-direction*tail
            const l=max(begin,min(tip,end)),r=min(finish,max(tip,end))
            if(l>=r)continue
            const [x0,y0]=at(l),[x1,y1]=at(r)
            const bright=q=>mix(p.geo.color,o.light,.94*smooth(0,1,(q-end)/(tip-end)))
            const g=stops(ctx.createLinearGradient(x0,y0,x1,y1),[bright(l),bright(r)])
            line(x0,y0,x1,y1,g,pen*1.12)
          }
        }
        if(bead){
          const size=max(pen*.98,K*o.pulse)
          circle(ctx,bead[0],bead[1],size+pen*.926,paper)
          circle(ctx,bead[0],bead[1],size,o.light)
        }
      }
  }
}
