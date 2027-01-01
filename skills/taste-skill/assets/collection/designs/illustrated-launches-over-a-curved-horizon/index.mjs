// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.73,
  "pointerY": 0.47,
  "lag": 0.19,
  "follow": true,
  "returnHome": true,
  "label": "Launch a botanical expedition over the moon",
  "paper": "#c6c4fb",
  "colors": [
    "#ace2ef",
    "#f7a5bb",
    "#f5e1c4",
    "#8591d5",
    "#6163a6",
    "#a8cbe5",
    "#bd97e3",
    "#ff9368",
    "#76c5aa",
    "#457383",
    "#fff7db",
    "#f9c267"
  ],
  "outline": "#2c2240",
  "inkWeight": 1,
  "scale": 1,
  "planetX": 0.964,
  "horizon": 0.724,
  "radius": 0.934,
  "orbits": 0.72,
  "atmosphere": 0.92,
  "clouds": 0.88,
  "cloudHeight": 0.5,
  "cloudSpeed": 0.67,
  "grain": 0.39,
  "speed": 0.36,
  "seed": 472,
  "drift": 0.95,
  "progress": 1,
  "trail": 0.97,
  "flights": [
    {
      "name": "Glasshouse",
      "kind": "glasshouse",
      "launch": -45,
      "x": 0.187,
      "y": 0.794,
      "size": 0.215,
      "bend": -0.029,
      "depth": 0.03,
      "phase": 0.11,
      "jets": 0,
      "loop": false,
      "src": ""
    },
    {
      "name": "Seed capsule",
      "kind": "seed",
      "launch": -24,
      "x": 0.424,
      "y": 0.464,
      "size": 0.239,
      "bend": -0.082,
      "depth": 0.04,
      "phase": 0.48,
      "jets": 1,
      "loop": false,
      "src": ""
    },
    {
      "name": "Poppy balloon",
      "kind": "poppy",
      "launch": -15,
      "x": 0.729,
      "y": 0.203,
      "size": 0.232,
      "bend": 0.078,
      "depth": 0.12,
      "phase": 0.17,
      "jets": 0,
      "loop": false,
      "src": ""
    },
    {
      "name": "Flying pot",
      "kind": "planter",
      "launch": -9,
      "x": 0.648,
      "y": 0.593,
      "size": 0.207,
      "bend": -0.064,
      "depth": 0.05,
      "phase": 0.83,
      "jets": 0.88,
      "loop": false,
      "src": ""
    },
    {
      "name": "Folded glider",
      "kind": "glider",
      "launch": -0.5,
      "x": 0.905,
      "y": 0.405,
      "size": 0.148,
      "bend": 0.031,
      "depth": 0.31,
      "phase": 0.34,
      "jets": 0.61,
      "loop": false,
      "src": ""
    },
    {
      "name": "Distant canopy",
      "kind": "poppy",
      "launch": -38,
      "x": 0.106,
      "y": 0.484,
      "size": 0.086,
      "bend": -0.076,
      "depth": 0.67,
      "phase": 0.729,
      "jets": 0,
      "loop": true,
      "src": ""
    },
    {
      "name": "Distant garden",
      "kind": "glasshouse",
      "launch": -19,
      "x": 0.562,
      "y": 0.239,
      "size": 0.102,
      "bend": -0.043,
      "depth": 0.55,
      "phase": 0.785,
      "jets": 0,
      "loop": true,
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
  const limits={"scale":[0.56,1.35,0.005],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"inkWeight":[0.52,1.8,0.01],"planetX":[0.5,1.45,0.005],"horizon":[0.46,1.04,0.005],"radius":[0.5,1.85,0.005],"orbits":[0,1.7,0.01],"atmosphere":[0,1.45,0.005],"clouds":[0,1,0.005],"cloudHeight":[0.1,0.95,0.005],"cloudSpeed":[0,1.6,0.01],"drift":[0,1.9,0.005],"progress":[0.41,1.3,0.005],"trail":[0,1.6,0.01]}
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
  const host=element('div',root,'view-illustrated-launches-over-a-curved-horizon')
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
    // Local drawing coordinates use the center of each flying machine as origin.
    const flights=values('flights',24).map((q,i)=>({
     ...q,image:load(q.src),i,depth:clamp(num(q.depth)),
     size:clamp(num(q.size,.2),.015,.82),phase:num(q.phase,i*.253),
     jets:clamp(num(q.jets)),bend:clamp(num(q.bend),-.7,.7),
     x:clamp(num(q.x,.5),-.7,1.7),y:clamp(num(q.y,.5),-.7,1.7),
     launch:clamp(num(q.launch),-110,110)*rad
    })).sort((a,b)=>b.depth-a.depth)
    const key=o.outline,pink=c(1),gold=c(11),mint=c(8),teal=c(9),cream=c(10),fire=c(7),lav=c(6)
    const lilac=mix(lav,paper,.46),tan=mix(fire,c(2),.57),brass=mix(gold,fire,.43)
    const plum=mix(lav,key,.39),umber=mix(fire,key,.46),sea=mix(teal,key,.38)
    const bright=(col,p=.52)=>mix(col,cream,p)
    const dark=(col,p=.28)=>mix(col,key,p)
    const shades=new Map()
    function path(s){
     if(!shades.has(s))shades.set(s,new win.Path2D(s))
     return shades.get(s)
    }
    function fill(s,color,lineWidth=2.18,border=key){
     const q=path(s)
     if(color){ctx.fillStyle=color;ctx.fill(q)}
     if(lineWidth>0&&border){
        ctx.strokeStyle=border;ctx.lineWidth=lineWidth*o.inkWeight;ctx.stroke(q)
     }
     return q
    }
    const trace=(s,lw=1.48,color=key)=>fill(s,'',lw,color)
    function oval(x,y,a,b,color,stroke=key,lw=1.69,angle=0){
     ctx.beginPath();ctx.ellipse(x,y,a,b,angle,0,tau)
     if(color){ctx.fillStyle=color;ctx.fill()}
     if(stroke)ink(stroke,lw*o.inkWeight)
    }
    function dot(x,y,r,color=key){circle(ctx,x,y,r,color)}
    function place(x,y,s,angle,fn,flip=false){
     ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(flip?-s:s,s)
     fn();ctx.restore()
    }
    function glint(x,y,r,color=cream){oval(x,y,r,r*.49,color,'',0,-.7)}
    function scar(x,y,n=4,length=7,angle=-.31,color=key){
     place(x,y,1,angle,()=>{
      for(let i=0;i<n;i++)line(i*2.7,.88*sin(i*1.77),i*2.7+.61,length*(.8+.18*cos(i*4.44)),color,.82*o.inkWeight)
     })
    }
    // Small color changes and broken pen hatching distinguish the paired leaves.
    function leaf(dye=mint){
     fill('M0 0C-8-12-5-26 8-36Q17-42 17-52C30-36 29-19 18-11Q9-3 0 0Z',dye,1.98)
     fill('M0-1Q13-18 17-49C29-30 20-9 0-1Z',dark(dye,.24),0)
     trace('M-3 5Q15-16 17-44M8-11L21-23M11-19Q10-27 6-30M15-31L20-38',1.22)
     trace('M1-12Q0-18 5-24',1.52,bright(dye,.75))
    }
    function sunflower(){
     trace('M1 4C-8-24 8-42 2-61',3.3,sea)
     place(-4,-9,.55,-1.47,()=>leaf())
     place(-2,-24,.49,.82,()=>leaf(bright(mint,.25)))
     place(3,-58,.86,.06,()=>{
       for(let j=0;j<9;j++)place(0,0,1,j*tau/9,()=>{
         fill('M-3-7Q-12-17-2-26Q9-24 5-11Z',j%3===0?fire:gold,1.76)
         trace('M0-10L-1-18',1,umber)
       })
       oval(0,0,10.4,11.3,umber,key,1.66)
       for(let i=0;i<10;i++)dot(cos(i*2.33)*sqrt(i)*2.5,sin(i*2.33)*sqrt(i)*2.5,1.23,gold)
     })
    }
    function mushroom(){
     fill('M-6 0Q-8-7-3-17L4-18Q1-7 6-1Z',cream,1.4)
     fill('M-14-13C-15-17-10-25-3-28C5-30 11-27 14-18Q16-13 9-13Q2-14-7-12Q-12-11-14-13Z',fire,1.69)
     oval(-5,-21,2.8,2.1,cream,'',0,-.54)
     dot(5,-23,1.7,cream);dot(9,-17,1.3,cream)
    }
    function critter(hare=false,tool=false){
     const fur=hare?cream:tan
     if(hare){
        fill('M-14-25C-19-39-36-62-23-74Q-12-82-9-53L-5-31Z',bright(c(2)),2.55)
        fill('M-14-37C-21-46-27-68-22-68Q-16-69-14-37Z',pink,0)
        fill('M-6-27C-6-47-10-75 3-81C15-83 14-57 3-31Z',cream,2.45)
        fill('M0-43Q-1-68 5-73Q10-65 0-43Z',pink,0)
     }else{
        oval(4,-35,11,12,fur,key,2.2,-.25)
        oval(4,-35,6.6,7.6,pink,'')
     }
     fill('M-19 3Q-18-9-12-14C-24-25-15-41 0-37C11-36 11-31 16-28Q30-25 23-19Q18-13 10-12L15 4Z',fur,2.45)
     fill('M-16-26Q-11-18 1-15Q-10-6-7 3L-18 3Q-18-8-12-14Q-18-18-16-26Z',dark(fur,.2),0)
     if(!hare){
        oval(-14,-33,12.5,12,fur,key,2.16,-.37)
        oval(-14,-33,7.7,7,pink,'')
        trace('M-18-30Q-18-37-12-36',1.45)
        trace('M-19-42Q-14-46-10-42',1.73,cream)
     }
     oval(6,-26,1.9,3.8,key,'')
     dot(6.7,-27,1,cream)
     oval(24,-23,2.5,2.1,key,key,1.1)
     trace('M18-20Q16-16 13-19M17-21L27-18M19-22L29-21M0-33Q3-35 6-33',1.14)
     oval(.2,-18.7,4.7,2.34,pink,'')
     trace('M-7-7L-8-4M-4-7L-5-4',1.2)
     if(hare){
        fill('M-15-17Q-5-11 12-15L14-9Q-3-3-19-12Z',lav,1.7)
        fill('M-15-16Q-36-30-53-17L-48-15L-53-10Q-40-21-21-12Z',lav,1.72)
        trace('M-21-16Q-31-21-40-18',1.21,plum)
     }else{
        fill('M-16-16Q-6-9 11-13L13-8Q3-2-19-10Z',teal,1.96)
        trace('M-15-12Q-3-8 7-10',1.22,mint)
     }
     if(tool){
       place(19,-26,1,-.28,()=>{
          fill('M-3-3L26-5L26 5L-3 3Z',gold,1.8)
          fill('M13-5L34-7L34 7L13 5Z',brass,1.74)
          fill('M31-8H36V8H31Z',teal,1.44)
          trace('M16-3L30-4M0-1L11-2',1.39,cream)
       })
       fill('M9-4Q8-18 26-23Q32-23 31-19Q24-13 22-4Z',fur,1.76)
     }
    }
    function chick(){
     fill('M-17 8C-25-7-17-21-8-24L-13-31Q-8-32-3-28Q2-35 5-31L4-25C18-24 21-7 17 10Z',gold,2.1)
     fill('M-15 10Q-19-12-4-11Q8-12 9 10Z',cream,0)
     oval(-9,-12,2.3,3.67,key,'')
     oval(5,-12,2.28,3.67,key,'')
     fill('M-10-6L-1-10L2-6L-2-2Z',fire,1.37)
     oval(11,-5,4,2.7,pink,'')
     trace('M10 6Q13-4 17 1Q20 5 15 9M-14-18L-8-20M1-20L7-18',1.35)
    }
    function glasshouse(time){
     // Hinged landing legs, wicker soil tray and a continuous brass rim.
     for(const side of [-1,1])place(side*37,42,.86,0,()=>{
       fill('M-11-3L9-4L11 10L0 21L-10 18Z',teal,2.06)
       fill('M-7 6L4 5L6 24L-4 28Z',gold,1.8)
       oval(4,27,13.7,4.2,sea,key,1.9,-.08)
       trace('M-5 15L5 12M-4 19L5 16',1.09)
     },side<0)
     fill('M-77 8Q-80 32-52 46C-30 59 16 63 42 51Q76 40 77 9Z',mint,2.52)
     fill('M-72 20Q-11 46 70 17Q65 40 43 50Q-17 72-66 32Z',teal,0)
     fill('M-37 47Q28 50 66 29C53 54 8 64-37 47Z',sea,0)
     trace('M-64 29Q-35 46-17 43M-63 25L-51 31M45 37Q64 27 65 21',1.1)
     scar(11,47,9,6,.09)
     oval(0,9,81,15.7,dark(umber),key,2.09)
     fill('M-80 11Q-39-8 77 9C78-90-60-114-80 11Z',rgba(c(0),.67),2.46)
     place(-51,4,.85,-.37,()=>leaf())
     place(-39,1,.62,.34,()=>leaf(teal))
     place(37,6,.692,-.158,sunflower)
     place(-10,6,1.02,-.058,()=>critter())
     place(-47,12,.87,-.16,mushroom)
     place(-61,15,.61,.12,mushroom)
     place(56,10,.64,.14,()=>leaf())
     place(22,12,.65,-1.7,()=>leaf())
     fill('M-80 8C-45 21 41 22 80 7L80 18Q16 42-79 19Z',brass,2.29)
     fill('M-75 10Q-24 22 15 19L-5 24Q-36 26-75 15Z',cream,0)
     trace('M-58 20Q20 34 71 17',1.22,umber)
     for(let i=-3;i<=3;i++)dot(i*21.6,22.94-i*i*.68,1.31)
     fill('M-64-24Q-55-53-28-58Q-45-49-48-43L-53-43L-58-31Z',cream,0)
     glint(-31,-61,5.6)
     glint(-67,-16,3.3)
     trace('M46-39Q62-29 65-19',1.85,cream)
     trace('M-72-9L-70-14M-70-7L-67-11M69-11L72-5',1.22)
     const pulse=sin(time*2.1)*.063
     for(const sign of [-1,1])place(78*sign,13,.83,.31+pulse,()=>{
        fill('M0-3Q21-14 40-3L35 2L22 1Q13 7 0 5Z',lav,2.24)
        fill('M1 0Q23-5 35 0L26 2L3 5Z',plum,0)
        oval(4,2,4.3,5,fire,key,1.65)
        trace('M10-3L10 3M14-3L14 3',1)
     },sign<0)
    }
    function exhaust(time,x,y,s){
     place(x,y,s,0,()=>{
        const length=1+.09*sin(time*15)
        ctx.scale(1,length)
        fill('M-13 1C-21 17-12 24-10 32L-6 27Q-7 42 2 54Q5 40 9 29L15 36Q12 23 19 14Q20 6 13-1Z',fire,1.83)
        fill('M-11 3Q-15 9-8 20L-5 17Q1 23 1 36Q9 30 9 14L13 18L11 2Z',gold,0)
        fill('M-4 0Q-8 12 0 21Q8 10 5 1Z',cream,0)
     })
    }
    function seed(time,jets){
     if(jets)exhaust(time,0,61,.96*jets)
     for(const side of [-1,1])place(17*side,26,.76,.64,()=>{
       fill('M-4 0Q16-4 36 11Q47 27 45 45Q28 24 6 29Z',fire,2.47)
       fill('M8 3Q25 23 40 35Q25 22 4 25Z',umber,0)
       trace('M35 14L28 21M39 19L33 24',1.12)
     },side<0)
     fill('M-13 45L-16 61Q-5 67 15 61L11 43Z',teal,1.94)
     fill('M-19 56L17 56L18 64Q-1 67-19 63Z',mint,2.04)
     const shell='M0-83C-15-77-36-34-31 5Q-28 33-19 49C-13 54 9 54 19 49Q32 17 31-2C31-24 21-62 0-83Z'
     fill(shell,cream,2.52)
     fill('M2-79Q24-35 15-3Q8 27-9 51L18 49Q42-13 13-64Z',tan,0)
     fill('M17-53Q33-3 8 50L17 48Q40-11 17-53Z',fire,0)
     fill('M-19-53Q-9-76 0-84Q12-74 19-53Q0-47-19-53Z',fire,2.13)
     trace('M-14-55Q-7-70-2-74M-25-19Q-23-32-18-40',2.2,cream)
     trace('M-22-46Q-4-40 23-45M-21 40Q-11 44 21 40',1.43)
     trace(shell,2.13)
     place(-4,-82,.58,-1.32,()=>leaf())
     place(0,-81,.48,.6,()=>leaf())
     oval(-3,-8,24,24.7,brass,key,2.27)
     oval(-3,-8,20.23,20.86,sea,key,1.82)
     ctx.save();ctx.clip();place(-3,4,.832,.035,chick);ctx.restore()
     trace('M-20-9Q-17-20-12-21',1.83,cream)
     glint(-8,-24,2.17)
     fill('M-27 23Q-1 30 27 23L24 35Q7 39-24 36Z',mint,1.74)
     trace('M-20 27Q-3 31 16 28',1.27,cream)
     for(let i=-2;i<=2;i++)dot(i*10,33-i*i*.72,1.16)
     scar(11,40,4,5,.31)
     scar(21,8,3,7,.13)
    }
    function poppy(time){
     // Six silk gores follow separate curves from the poppy's crown.
     place(0,0,1,.034*sin(time*1.6),()=>{
       for(const [x,y,u] of [[-84,-16,-26],[-48,-13,-22],[-13,-11,-15],[29,-12,16],[57,-16,22],[85,-22,27]]){
         line(x,y,u,51,key,1.22*o.inkWeight)
       }
       fill('M-87-15Q-69-27-48-13Q-31-26-12-11Q9-26 26-12Q42-27 56-16Q70-31 86-20Q75-79 0-82Q-65-84-87-15Z',umber,2.1)
       fill('M-86-14C-95-26-88-47-72-60Q-65-70-53-71Q-38-88-8-83Q30-89 49-73Q62-76 75-58Q89-41 87-18Q70-26 57-13Q41-21 27-9Q6-20-10-7Q-34-20-49-9Q-67-24-86-14Z',pink,2.62)
       fill('M-86-15Q-87-54-42-76L-14-81Q-52-54-49-9Q-65-23-86-15Z',fire,0)
       fill('M-48-10Q-49-60-8-82Q-35-56-34-16Z',bright(pink,.54),0)
       fill('M-9-8C-12-36-13-64-4-83Q29-58 27-9Q9-21-9-8Z',fire,0)
       fill('M20-69Q40-47 41-17L55-14Q47-60 20-69Z',dark(pink,.16),0)
       fill('M55-13Q50-60 7-82Q72-74 77-24L86-18Q70-26 55-13Z',fire,0)
       trace('M-49-10Q-53-57-10-82M-9-9Q-13-47-4-82M27-10Q28-58-5-82M56-13Q50-59-1-83',1.68)
       trace('M-81-18L-82-23M-45-14L-45-21M-17-13L-18-20M20-14L20-22M64-19L63-26M76-28L73-33',1.37)
       trace('M-73-46Q-65-60-53-62M-39-45Q-34-59-26-63M-5-48L-4-62',2.6,cream)
       glint(-31,-68,4.2)
       scar(64,-46,6,9,-.35)
       oval(-7,-82,8.5,4.1,teal,key,1.79,-.08)
       trace('M-7-84Q-9-93-3-99',2.63)
       place(-4,-95,.46,1.41,()=>leaf())
     })
     place(-2,56,.98,-.054,()=>critter(false,true),true)
     fill('M-27 49Q0 58 26 49L20 83Q6 92-17 84Z',gold,2.24)
     fill('M-26 57Q-5 78 22 65L19 83Q1 90-16 84Z',brass,0)
     fill('M-29 48C-9 53 5 54 28 48L27 57Q-2 64-29 56Z',teal,2.06)
     trace('M-24 52Q-4 57 19 53',1.27,mint)
     trace('M-18 66Q1 72 22 64M-17 74Q5 81 20 73M-15 58L-11 84M-4 59L-3 86M8 59L6 86M17 56L14 84',1.27)
     place(-20,63,.53,-1.7,()=>leaf())
     oval(-18,50,5.6,3.8,tan,key,1.77)
     oval(9,53,4.7,3.8,tan,key,1.77)
     trace('M-12 87Q-10 95-3 95Q4 95 5 104M12 86Q12 93 19 93',1.15)
    }
    function wing(){
     fill('M0 5Q17-17 29-19Q49-29 48-15Q47-6 34-1C49-4 50 10 32 12Q42 22 26 24Q7 22 0 15Z',cream,2.35)
     fill('M4 13Q18 19 37 15Q34 22 24 22Q11 20 4 13Z',tan,0)
     trace('M2 12Q17 5 34-1M8 15L33 12M11 5Q25-9 36-12',1.55)
    }
    function planter(time,jets){
     if(jets)exhaust(time,2,44,1.04*jets)
     for(const sign of [-1,1])place(35*sign,-1,.91,-.16+sin(time*6.66)*.164,wing,sign<0)
     fill('M-22 33Q-6 46 21 32L19 48Q2 54-18 48Z',teal,2.2)
     oval(0,45,20.2,5.4,sea,key,1.88)
     trace('M-16 42Q-3 48 9 44',1.42,mint)
     oval(0,-4,45,11.3,umber,key,2.65)
     place(-24,-5,.56,-1.38,()=>leaf())
     place(25,-3,.56,.52,()=>leaf())
     place(1,-1,.93,.05,()=>critter(true,false),true)
     place(-22,-7,.67,-.27,()=>{
       fill('M-24-14H21V13H-24Z',cream,2.3)
       trace('M-22-12L0 3L19-12M-23 11L-6-2M6-2L20 11',1.7)
       dot(-1,1,4,fire)
     })
     fill('M-41 1Q-39 27-30 38C-22 47 17 45 27 38Q38 30 40 1Z',fire,2.47)
     fill('M-34 7Q-1 35 33 12L27 37Q8 48-27 39Z',umber,0)
     fill('M-45-7Q-1 4 44-7L43 7Q9 18-44 7Z',fire,2.37)
     trace('M-39-3Q-6 5 16 1M-34 15Q-33 24-29 28',2.12,cream)
     trace('M-24 32Q-1 39 22 33M15 5L39 0',1.31)
     oval(1,21,6,8.4,gold,key,1.62,-.25)
     trace('M0 20L3 25',1.27)
     scar(21,19,4,9,.23)
     oval(-10,-2,5.8,4,cream,key,1.83,-.2)
     oval(13,-3,6.1,4.3,cream,key,1.83,.15)
    }
    function glider(time){
     // A folded paper leaf with a tiny bird on the rear spar.
     place(-5,-20,1.16,.19,chick)
     fill('M-94-48L93 12L2 16L-25 43Z',cream,2.56)
     fill('M-94-48L-5 7L-25 43L-39 2Z',lav,2.02)
     fill('M-94-48L16 10L63 47L-16 16Z',c(0),2.29)
     fill('M-94-48L-20-4L13 7L64 47Q42 12 38 11Z',teal,0)
     trace('M-89-45L13 6L65 46M9 10L-7 11',1.64)
     scar(2,-7,4,7,-.9)
     scar(-33,4,3,7,-.13)
     place(59,15,.61,1.32+sin(time*4.5)*.11,()=>leaf())
    }
    const library={seed,glasshouse,planter,poppy,glider}
    // A cel is composed back to front. The distant cloud banks have lower contrast.
    function sky(w,h,t,ux,uy){
     const base=ctx.createLinearGradient(w*.27,0,w*.63,h)
     rect(0,0,w,h,stops(base,[[0,paper],[.32,mix(paper,c(5),.39)],[.7,c(0)],[1,c(2)]]))
     const glow=ctx.createRadialGradient(w*.27,h*.09,0,w*.27,h*.09,w*.62)
     rect(0,0,w,h,stops(glow,[[0,rgba(cream,.21)],[1,rgba(cream,0)]]))
     const unit=min(w,h*1.52)
     const rng=random(o.seed)
     const offset=o.cloudHeight-.5
     function bank(x0,y0,L,z,slope,tint,lum,amount,k){
       const R=unit*z
       const drift=sin(t*.19*o.cloudSpeed+k)*w*(.025+k*.003)+w*ux*.012
       const X=w*x0+drift,Y=(y0+offset+uy*.012)*h
       const P=new win.Path2D()
       P.moveTo(X,h+2*R)
       for(let i=0,x=-R*.24;x<w*L+R;x+=R*(.38+rng()*.52),i++){
         const y=Y+slope*x*h/w+R*(.19*sin(i*.88+k)+.16*rng())
         const width=R*(.57+rng()*.59),height=width*(.79+rng()*.43)
         P.ellipse(X+x,y,width,height,0,PI,2*PI)
       }
       P.lineTo(X+w*L+3*R,h+2*R);P.closePath()
       ctx.save();ctx.globalAlpha=o.clouds*amount
       const wash=ctx.createLinearGradient(X,Y-R*1.2,X+L*w,Y+R*1.16)
       ctx.fillStyle=stops(wash,[tint,lum]);ctx.fill(P);ctx.restore()
     }
     bank(-.16,.928,1.3,.14,-.38,c(5),c(0),.61,1)
     bank(-.19,.927,1.51,.111,-.424,c(5),c(3),.74,2)
     bank(-.16,.867,.96,.092,-.243,bright(pink,.47),c(2),.95,3)
     bank(-.15,1.079,1.46,.096,-.414,pink,lav,.96,4)
     bank(-.16,1.14,1.41,.138,-.292,bright(c(2),.68),pink,.93,5)
     bank(-.19,1.174,1.52,.121,-.349,pink,plum,.67,6)
    }
    function crater(rng,s=1){
     const shoal=bright(c(3),.61)
     fill('M-54-3C-53-16-18-18 3-16Q51-17 55-4Q60 7 28 11Q-8 19-44 8Z',rgba(c(4),.72),1.49)
     fill('M-52-5Q-4-17 46-4Q53-1 48 4Q60-3 46-10C21-19-40-18-52-5Z',dark(c(4),.58),0)
     fill('M-56-2Q-53 11-27 12Q18 19 47 7C30 21-40 23-56-2Z',shoal,0)
     trace('M-51-13Q-40-19-12-19M27 15Q46 13 54 7M-48 12L-55 7M-42 14L-47 10M-36 16L-41 13',1.73,dark(c(4),.57))
     scar(-9,-16,8,7,.38)
     for(let i=0;i<5;i++){
       const x=(rng()-.5)*122,y=12+rng()*10
       oval(x,y,1.2+rng()*2.5,1.26,key,'')
     }
    }
    function greenhouse(){
     fill('M-53 0L42 2L83 11L-12 9Z',rgba(key,.51),0)
     fill('M-51-1C-54-29-43-50-19-52Q16-57 39-46Q53-35 48 0Z',c(0),2.44)
     fill('M-21-51Q26-59 44-39Q53-28 47-3L11-4Q17-33-21-51Z',teal,0)
     place(-20,-2,.54,-.04,()=>leaf())
     place(-19,-7,.42,-1.55,()=>leaf())
     place(9,-2,.47,.12,()=>leaf())
     place(28,-2,.41,-.36,()=>leaf(teal))
     trace('M-45-20Q-41-34-31-37M-37-41L-32-43',2.4,cream)
     trace('M-30-50Q-9-53-3-5M-10-52Q17-50 18-3M12-52Q38-52 37-1M-49-24Q-16-20 48-25M-42-38Q-13-34 46-39',1.45)
     fill('M-53-6L48-8L51 1L-50 4Z',c(3),1.96)
     fill('M-34 0L-34-21Q-25-24-16-22L-15 2Z',c(4),1.74)
     trace('M-30-15H-22V-8H-30ZM-2-3L37-4',1.47,cream)
     scar(21,-3,6,6,.1)
    }
    function moduleHouse(antenna){
     fill('M-31-1L22-11L61-4L-1 6Z',rgba(key,.52),0)
     fill('M-32-1L-31-29L9-35L27-27L27-5L-9 5Z',lilac,2.1)
     fill('M-8-20L27-27V-5L-8 5Z',c(4),1.9)
     fill('M-31-29L7-36L27-27L-8-19Z',cream,1.84)
     trace('M-25-18L-12-13M-25-15L-12-10M-25-12L-12-7M-3-7L19-13',1.36)
     scar(-20,-4,4,5,.24)
     if(antenna){
        trace('M1-30L4-51M-4-33L2-48',2.08)
        fill('M-10-62Q-1-42 13-47Z',c(2),1.75)
        trace('M3-54L8-65',1.28);dot(9,-65,2.94,fire)
     }
    }
    function moon(w,h,t,X,Y,R,U){
     const rng=random(o.seed+42),unit=U/1050
     function rim(angle,rise,s,fn){
        const a=angle*rad,r=R-rise*unit
        place(X+r*sin(a),Y-r*cos(a),unit*s,a,fn)
     }
     const lunar=ctx.createLinearGradient(X-R*.46,Y-R,X+R*.15,Y-R*.56)
     ctx.save()
     ctx.beginPath();ctx.arc(X,Y,R,0,tau)
     ctx.fillStyle=stops(lunar,[[0,mix(c(5),lav,.58)],[.53,c(3)],[1,c(4)]])
     ctx.fill();ctx.clip()
     const rimLight=ctx.createLinearGradient(X-R*.67,Y-R*.8,X,Y-R*.75)
     arc(X,Y,R-8*unit,PI,2*PI,stops(rimLight,[cream,lilac,rgba(lav,0)]),16*unit)
     arc(X,Y,R-16*unit,PI,2*PI,rgba(cream,.4),2.31*unit)
     const haze=ctx.createLinearGradient(X-R*.66,0,X-R*.11,0)
     stops(haze,[[0,rgba(c(4),.02)],[.31,rgba(c(4),.37)],[1,rgba(c(4),0)]])
     arc(X,Y,R-54*unit,PI,1.51*PI,haze,41*unit,'round')
     arc(X,Y,R-172*unit,PI,1.51*PI,haze,104*unit,'round')
     arc(X,Y,R-182*unit,PI,1.51*PI,haze,2.4*unit,'round')
     for(let i=0;i<33;i++){
       const a=lerp(-51,16,rng()),v=27+rng()*246
       rim(a,v,.3+rng()*.55,()=>{
          trace('M-7 0Q-5-8 0-7L7 1L-8 0M-4-3L0-6L1-2',1.65)
          dot(-10,-2,1.56)
          dot(11,2,1.28)
          if(rng()<.41)trace('M-7 5L3 6M11 5L13 5',1.43)
       })
     }
     for(const [a,v,s] of [[-31,35,.61],[-21,117,1.09],[-7,63,.49],[.67,159,1.5],[8,56,.671],[-13,244,.71],[-37,102,.4]])rim(a,v,s,()=>crater(rng))
     for(let i=0;i<4;i++){
        const offset=i*5
        rim(-20,195-offset,1,()=>{
          trace('M-80-2Q-36 1-13-12Q13-31 34-29Q74-23 89-29Q97-36 143-39',.94+i*.55,rgba(c(4),.66))
        })
     }
     ctx.restore()
     arc(X,Y,R,PI,tau,key,2.86*unit*o.inkWeight)
     rim(-13.1,43,.77,greenhouse)
     rim(-19.1,64,.55,()=>moduleHouse(false))
     rim(-10.2,90,.51,()=>moduleHouse(true))
     rim(-1.5,43,.7,()=>moduleHouse(true))
     rim(-4.3,36,.48,()=>moduleHouse(false))
    }
    function streak(at,start,stop,distance,r,color,lw,alpha){
     const points=range(22,i=>{
       const t=i/21,u=lerp(start,stop,t),p=at(u),q=at(u+.004)
       const dx=q[0]-p[0],dy=q[1]-p[1],v=hypot(dx,dy)||1
       const offset=distance*lerp(.4,1,t)*r
       return [p[0]-dy/v*offset,p[1]+dx/v*offset]
     })
     const [a,b]=points[0],[x,y]=points.at(-1)
     const g=ctx.createLinearGradient(a,b,x,y)
     poly(points,'',stops(g,[[0,rgba(color,0)],[.36,rgba(color,.41*alpha)],[1,rgba(color,alpha)]]),lw)
    }
    return(w,h,time,dt)=>{
     ctx.lineJoin='round';ctx.lineCap='round'
     const [mx,my]=follow(dt),dx=mx-.5,dy=my-.5
     const t=reduced?0:time,U=min(w,h*1.44),k=U/1050
     const X=w*o.planetX+dx*U*.015,Y=h*o.horizon+o.radius*w+dy*U*.026,R=o.radius*w
     const compact=w<540||h<380
     sky(w,h,t,dx,dy)
     moon(w,h,t,X,Y,R,U)
     const lift=(.637+.494*mx)*o.progress
     for(const q of flights){
       if(compact&&(q.loop||q.size<.1))continue
       const x0=X+R*sin(q.launch),y0=Y-R*cos(q.launch)
       const phase=q.phase*tau+t*(.74+.36*q.depth)
       const growth=o.drift*(reduced?0:1)
       const loop=q.loop?fract(q.phase+t*(.066+.011*(q.i%4))*o.drift):1
       const altitude=lift*(q.loop?.11+loop*1.16:1+sin(phase)*.047*growth)
       const perspective=1-q.depth*.23
       const span=q.size*U*o.scale*perspective*(compact?1.06:1)
       const x1=w*q.x+cos(phase)*U*.011*growth+dx*U*.023*(1-q.depth)
       const y1=h*q.y+dy*U*.058*(1-q.depth)
       const bx=(x0+x1)*.5+q.bend*U*o.orbits,by=lerp(y0,y1,.61)
       const raw=v=>[lerp(lerp(x0,bx,v),lerp(bx,x1,v),v),lerp(lerp(y0,by,v),lerp(by,y1,v),v)]
       // Ease near craft away from the trim while preserving the launch point.
       const margin=span*(q.kind==='glasshouse'?.61:.52)
       const up=span*(q.kind==='poppy'?.57:.48)
       const down=span*(q.kind==='glasshouse'?.42:.56)
       const [tx,ty]=raw(altitude)
       const adjust=(v,lo,hi)=>{
          if(q.loop||lo>hi)return 0
          const m=min((hi-lo)/2,max(.01,U*.024))
          const p=v<lo+m?lo+m*exp((v-lo-m)/m):v>hi-m?hi-m*exp((hi-v-m)/m):v
          return (p-v)/max(.001,altitude)
       }
       const ax=adjust(tx,margin,w-margin),ay=adjust(ty,up,h-down)
       function at(v){
          const p=raw(v);return [p[0]+ax*v,p[1]+ay*v]
       }
       const [x,y]=at(altitude),[x2,y2]=at(altitude+.04)
       let turn=atan2(x2-x,y-y2)
       if(q.kind==='glasshouse')turn=-.097+.073*sin(phase)*growth
       else if(q.kind==='poppy')turn=.046+.069*sin(phase)*growth
       else if(q.kind==='glider')turn=-.294+.14*sin(phase)*growth
       else turn=clamp(turn,-.78,.74)+.05*sin(phase)*growth
       const amount=(1-clamp(q.depth*.74*o.atmosphere))*(q.loop?smooth(0,.16,loop)*(1-smooth(.8,1,loop)):1)
       ctx.save()
       ctx.globalAlpha=amount
       const scale=span/200*clamp(.76+altitude*.24,.72,1.08)
       const thrust=q.jets*o.trail
       if(thrust>0){
         // Join the departure path to the physical nozzle with its own tangent.
         const aft=scale*(q.kind==='seed'?59:q.kind==='glider'?26:43)
         const X=x-sin(turn)*aft,Y=y+cos(turn)*aft
         const L=hypot(X-x0,Y-y0),C=X-sin(turn)*L*.47,D=Y+cos(turn)*L*.47
         const [a,b]=at(altitude*.25)
         const wake=v=>{
            const u=1-v
            return [u*u*u*x0+3*u*u*v*a+3*u*v*v*C+v*v*v*X,u*u*u*y0+3*u*u*v*b+3*u*v*v*D+v*v*v*Y]
         }
         for(const s of [-1,1,0]){
           const brush=q.kind==='glider'?teal:s>0?fire:s===0?cream:umber
           const spread=s?1:.84
           streak(wake,max(0,1-thrust),1,.043*s,span,brush,max(.61,k*2.06*spread)*o.inkWeight,min(.98,thrust*.94)*smooth(9,43,L/max(.01,scale)))
         }
       }
       place(x,y,scale,turn,()=>{
          if(q.image?.complete&&q.image.naturalWidth)show(q.image,-100,-100,200,200,'contain')
          else (Object.hasOwn(library,q.kind)?library[q.kind]:glider)(t+q.phase*7.2,q.jets)
       })
       ctx.restore()
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
