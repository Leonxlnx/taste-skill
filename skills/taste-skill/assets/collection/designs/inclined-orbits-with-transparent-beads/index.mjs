// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Advance the inclined glass orbits",
  "paper": "#d7dfd1",
  "ink": "#344459",
  "light": "#fff9e8",
  "shadow": "#1b1c46",
  "foil": "#fff2bd",
  "colors": [
    "#ff5932",
    "#41449a",
    "#ef9d37",
    "#159b93",
    "#984b95",
    "#72abaa"
  ],
  "angle": -17,
  "tilt": 15.8,
  "scale": 0.98,
  "ringWidth": 0.017,
  "weight": 1.04,
  "polish": 0.92,
  "transmission": 0.59,
  "grain": 0.205,
  "speed": 0.278,
  "fit": true,
  "clearance": 0.003,
  "seed": 5731,
  "specks": 124,
  "belt": 0.58,
  "tracks": [
    {
      "radius": 0.275,
      "weight": 0.82,
      "band": 0
    },
    {
      "radius": 0.373,
      "weight": 1,
      "band": 0.0048
    },
    {
      "radius": 0.442,
      "weight": 0.74,
      "band": 0
    },
    {
      "radius": 0.576,
      "weight": 0.92,
      "band": 0
    },
    {
      "radius": 0.655,
      "weight": 0.67,
      "band": 0
    }
  ],
  "items": [
    {
      "name": "Persimmon",
      "track": -1,
      "phase": 0,
      "rate": 0,
      "lift": 0,
      "radius": 0.099,
      "channel": 0,
      "material": "Ember",
      "collar": 0,
      "image": ""
    },
    {
      "name": "Cobalt",
      "track": 0,
      "phase": 144,
      "rate": 0.73,
      "lift": -0.005,
      "radius": 0.054,
      "channel": 1,
      "material": "Glass",
      "collar": 0,
      "image": ""
    },
    {
      "name": "Ochre",
      "track": 1,
      "phase": 58,
      "rate": 0.509,
      "lift": -0.083,
      "radius": 0.049,
      "channel": 2,
      "material": "Band",
      "collar": 1.61,
      "image": ""
    },
    {
      "name": "Lagoon",
      "track": 1,
      "phase": 306,
      "rate": 0.52,
      "lift": 0.019,
      "radius": 0.03,
      "channel": 3,
      "material": "Glass",
      "collar": 0,
      "image": ""
    },
    {
      "name": "Mauve",
      "track": 2,
      "phase": 217,
      "rate": 0.314,
      "lift": 0.059,
      "radius": 0.023,
      "channel": 4,
      "material": "Opal",
      "collar": 0,
      "image": ""
    },
    {
      "name": "Sea glass",
      "track": 2,
      "phase": 177,
      "rate": 0.36,
      "lift": -0.02,
      "radius": 0.014,
      "channel": 3,
      "material": "Glass",
      "collar": 0,
      "image": ""
    },
    {
      "name": "Flax",
      "track": 0,
      "phase": 237,
      "rate": 0.87,
      "lift": 0.024,
      "radius": 0.0125,
      "channel": 2,
      "material": "Glass",
      "collar": 0,
      "image": ""
    },
    {
      "name": "Periwinkle",
      "track": 2,
      "phase": 96,
      "rate": 0.251,
      "lift": -0.025,
      "radius": 0.018,
      "channel": 1,
      "material": "Band",
      "collar": 0,
      "image": ""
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
  const limits={"scale":[0.61,1.3,0.005],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-55,55,0.25],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"tilt":[6,37,0.25],"ringWidth":[0.006,0.052,0.001],"weight":[0.41,2.1,0.01],"clearance":[0,0.018,0.0005],"polish":[0.19,1.51,0.01],"transmission":[0,1,0.005],"specks":[0,380,1],"belt":[0,1,0.01]}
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
  const host=element('div',root,'view-inclined-orbits-with-transparent-beads')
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


      const tracks=values('tracks',11).map(z=>({
        distance:clamp(num(z.radius,.356),.09,1.76),
        stroke:clamp(num(z.weight,1),.23,3.8),
        band:clamp(num(z.band),0,.021)
      }))
      const candidates=values('items',19).map((v,i)=>({
        body:sphereTexture(c(round(num(v.channel,i))),v.material||'Glass',i),
        radius:clamp(num(v.radius,.03),.005,.215),
        lane:clamp(round(num(v.track,-1)),-1,tracks.length-1),
        lift:clamp(num(v.lift),-.31,.31),phase:rad*num(v.phase,0),pace:clamp(num(v.rate,1),-4,4),
        ring:clamp(num(v.collar),0,2.94),image:load(v.image)
      }))
      const items=[]
      const tilt=o.tilt*rad,foreshorten=sin(tilt),height=cos(tilt)
      const orbitRadius=v=>v.lane<0?0:tracks[v.lane].distance
      // Preserve brief eclipses. Reject only size combinations that cover the
      // other sphere for nearly half a revolution at the initial camera pitch.
      function available(v,phase){
        let ceiling=v.radius
        for(const a of items){
          const step=tau/(64*max(.0001,abs(v.pace),abs(a.pace)))
          const r=orbitRadius(v),s=orbitRadius(a)
          const gap=range(64,i=>{
            const p=phase+v.pace*step*i,q=a.phase+a.pace*step*i
            const dx=r*cos(p)-s*cos(q)
            const dy=foreshorten*(r*sin(p)-s*sin(q))-height*(v.lift-a.lift)
            return hypot(dx,dy)
          }).sort((a,b)=>a-b)
          ceiling=min(ceiling,gap[27]-a.radius-o.clearance)
          if(ceiling<.005)break
        }
        return ceiling
      }
      for(const body of candidates){
        if(!o.clearance){items.push(body);continue}
        const desired=body.radius
        let best=available(body,body.phase),angle=body.phase
        if(body.lane>=0&&best<max(.005,.45*desired)){
          for(let j=1;j<=16&&best<desired;j++){
            const phase=body.phase+ceil(j/2)*(j%2?1:-1)*PI/8
            const allowed=available(body,phase)
            if(allowed>best){best=allowed;angle=phase}
          }
        }
        if(best>=.005)items.push({...body,radius:best,phase:angle})
      }
      const rand=random(o.seed)
      const flecks=range(o.specks,i=>({
        x:rand()*1.25-.625,y:rand()*1.24-.62,d:rand(),orbit:rand()<o.belt,
        a:rand()*tau,span:.232+rand()**1.43*.178
      }))
      return(w,h,t,dt,ratio)=>{
        const [u,v]=follow(dt)
        const X=w*.507,Y=h*.499
        const roll=(o.angle-11*clamp(h/w-.59,0,.59))*rad
        const pitch=clamp(o.tilt*rad+(v-.5)*.51,.068,.72)
        let D=min(w*1.065,h*1.733)*o.scale
        if(o.fit){
          // Maximize each projected orbit analytically, including axial lift and
          // the independent major axis of a collar. Keep decorative rails unbounded.
          const cr=cos(roll),sr=sin(roll),cp=cos(pitch),sp=sin(pitch)
          const tilt=clamp(sin(pitch+.054),.18,.59),ca=cos(roll-.097),sa=sin(roll-.097)
          const pathX=hypot(cr,sr*sp),pathY=hypot(sr,cr*sp)
          const ringX=hypot(ca,sa*tilt),ringY=hypot(sa,ca*tilt)
          for(const bead of items){
            const d=orbitRadius(bead)
            const ring=bead.ring>1.09?bead.radius*bead.ring:0
            const lip=ring?min(bead.radius*.21,o.ringWidth*.229)+.002:0
            const x=d*pathX+abs(bead.lift*sr*cp)+max(bead.radius,ring*ringX+lip)
            const y=d*pathY+abs(bead.lift*cr*cp)+max(bead.radius,ring*ringY+lip)
            D=min(D,.483*w/x,.483*h/y)
          }
        }
        const pen=max(.48,o.weight*clamp(D/1100,.57,1.61))
        const {project}=axon(ctx,X,Y,D,0,pitch,roll)
        const phase=t*.438+(u-.5)*tau
        const globe=items.map((v,i)=>{
          const a=v.phase+phase*v.pace,r=v.lane<0?0:tracks[v.lane].distance
          const [x,y,z]=project(r*cos(a),r*sin(a),v.lift)
          return {...v,index:i,x,y,z:z*D,r:v.radius*D}
        }).sort((a,b)=>a.z-b.z)
        const sky=stops(ctx.createLinearGradient(w*.127,0,w*.899,h),[mix(paper,o.light,.235),paper,mix(paper,o.shadow,.074)])
        rect(0,0,w,h,sky)
        const speck=(s,fore)=>{
          if((s.d>.849)!==fore)return
          let x=X+s.x*w,y=Y+s.y*h
          if(s.orbit){
            const angle=s.a+phase*.044
            x=X+D*(s.span*cos(angle)+s.x*.31)
            y=Y+D*(.139+s.x*.183+.047*sin(angle)+.108*cos(angle))
          }
          const r=max(.56,D*(.00036+.00174*s.d*s.d))
          circle(ctx,x,y,r,rgba(s.orbit?c(1):o.ink,.203+.435*s.d))
        }
        for(const s of flecks)speck(s,false)
        const projected=tracks.map(track=>{
          const n=2*clamp(ceil(D*track.distance*.69),75,625)
          const points=range(n+1,i=>{
            const a=tau*i/n
            const [x,y,z]=project(track.distance*cos(a),track.distance*sin(a),0)
            return {x,y,z:z*D}
          })
          return {...track,points}
        })
        function orbit(track,near,mask=false){
          const {points,stroke,band}=track
          const half=(points.length-1)/2
          const start=near?0:half,end=near?half:points.length-1
          const path=new win.Path2D()
          let writing=false
          for(let j=start;j<=end;j++){
            const p=points[j]
            let show=true
            if(mask){
              let inside=false
              for(const ball of globe){
                const rr=(ball.r+pen*1.72)**2-(p.x-ball.x)**2-(p.y-ball.y)**2
                if(rr<=0)continue
                if(p.z<=ball.z+sqrt(rr)){show=false;break}
                inside=true
              }
              show=show&&inside
            }
            if(!show){writing=false;continue}
            if(writing)path.lineTo(p.x,p.y)
            else path.moveTo(p.x,p.y)
            writing=true
          }
          const thick=pen*stroke
          const width=band*D*(near?1:.34)
          ctx.lineWidth=max(.57,thick+width)
          ctx.strokeStyle=rgba(o.ink,near?.648:.423)
          ctx.stroke(path)
          if(width>pen*.55){
            ctx.lineWidth=max(.48,width-.77*pen)
            ctx.strokeStyle=rgba(o.foil,near?.96:.61)
            ctx.stroke(path)
          }
        }
        for(const tr of projected){orbit(tr,false);orbit(tr,true)}
        const halo=(b,front)=>{
          if(b.ring<=1.09)return
          ctx.beginPath()
          const a=front?0:PI,r=b.r*b.ring
          ctx.ellipse(b.x,b.y,r,r*clamp(sin(pitch+.054),.18,.59),roll-.097,a,a+PI)
          const stroke=clamp(o.ringWidth*D*.44,pen*1.45,b.r*.4)
          ink(rgba(o.ink,.69),stroke+pen*1.33)
          ink(front?o.foil:mix(o.foil,o.shadow,.24),stroke)
        }
        for(const b of globe){
          if(b.x<-3*b.r||b.y<-3*b.r||b.x>w+3*b.r||b.y>h+3*b.r)continue
          halo(b,false)
          // A reversed sample of the track sits behind the absorbing shell.
          const trans=o.transmission*.312
          if(trans>.01&&b.r>8){
            const r=b.r*.934
            ctx.save()
            ctx.translate(b.x,b.y)
            ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.clip()
            ctx.scale(-1,-1)
            ctx.globalAlpha=trans
            ctx.drawImage(canvas,(b.x-r*1.37)*ratio,(b.y-r*1.37)*ratio,r*2.74*ratio,r*2.74*ratio,-r,-r,r*2,r*2)
            ctx.restore()
          }
          orb(b.x,b.y,b.r,b.body)
          if(b.image?.naturalWidth){
            const edge=b.r*1.081
            ctx.save();ctx.globalAlpha=.91
            show(b.image,b.x-edge*.5,b.y-edge*.5,edge,edge,'contain')
            ctx.restore()
          }
          halo(b,true)
        }
        // Draw any nearer track sections back over the glass in depth order.
        for(const tr of projected){orbit(tr,false,true);orbit(tr,true,true)}
        for(const s of flecks)speck(s,true)
        dither(ctx,w,h,o.grain,o.seed)
      }
  }
}
