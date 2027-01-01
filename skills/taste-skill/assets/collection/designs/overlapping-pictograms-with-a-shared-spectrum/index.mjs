// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Move the color field across the garden marks",
  "paper": "#040407",
  "colors": [
    "#5757ff",
    "#20c1fa",
    "#25df81",
    "#ffd748",
    "#ff6758",
    "#e648f7"
  ],
  "separator": "#fffef7",
  "items": [
    {
      "src": "media/fluent-garden/honeybee.png",
      "width": 1.08,
      "lift": -0.018,
      "phase": 0.012,
      "opacity": 0.97
    },
    {
      "src": "media/fluent-garden/cherry-blossom.png",
      "width": 1.02,
      "lift": 0.024,
      "phase": 0.088,
      "opacity": 0.96
    },
    {
      "src": "media/fluent-garden/droplet.png",
      "width": 0.77,
      "lift": -0.018,
      "phase": -0.015,
      "opacity": 0.98
    },
    {
      "src": "media/fluent-garden/seedling.png",
      "width": 1.03,
      "lift": -0.01,
      "phase": 0.018,
      "opacity": 1
    },
    {
      "src": "media/fluent-garden/butterfly.png",
      "width": 0.99,
      "lift": 0.012,
      "phase": 0.061,
      "opacity": 0.9
    },
    {
      "src": "media/fluent-garden/tulip.png",
      "width": 0.76,
      "lift": -0.006,
      "phase": 0.115,
      "opacity": 1
    }
  ],
  "split": 3,
  "overlap": 0.329,
  "slashWidth": 0.074,
  "slashTilt": 12,
  "breathing": 0.041,
  "axis": -12,
  "weight": 0.008,
  "contrast": 1.04,
  "speed": 0.28,
  "scale": 0.99,
  "blend": "Light"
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
  const limits={"scale":[0.48,1.11,0.005],"speed":[0,4,0.05],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"split":[1,15,1],"overlap":[0,0.45,0.005],"slashWidth":[0,0.18,0.002],"slashTilt":[-32,32,1],"breathing":[0.012,0.42,0.001],"axis":[-180,180,1],"weight":[0,0.038,0.001],"contrast":[0.45,1.75,0.01]}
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
  const host=element('div',root,'view-overlapping-pictograms-with-a-shared-spectrum')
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

    const items=values('items',16).map(entry=>({
     image:load(entry.src),width:clamp(num(entry.width,1),.35,2.1),
     lift:clamp(num(entry.lift,0),-.4,.4),phase:clamp(num(entry.phase,0),-.5,.5),
     opacity:clamp(num(entry.opacity,1),.08,1)
    }))
    const field=element('canvas'),layer=element('canvas')
    const F=256,G=64
    field.width=F;field.height=G
    const f=field.getContext('2d'),g=layer.getContext('2d')
    const data=f.createImageData(F,G)
    const inks=range(6,i=>rgb(c(i)))
    const composite={Light:'lighter',Screen:'screen',Multiply:'multiply',Flat:'source-over'}[o.blend]||'lighter'
    function spectrum(t,dx,dy){
     const A=cos(o.axis*rad),B=sin(o.axis*rad)
     let k=0
     for(let y=0;y<G;y++)for(let x=0;x<F;x++){
       const u=x/F,v=y/G
       const a=(u-.5)*8.55,b=(v-.5)*1.44
       const s=a*A+b*B + dx*.93
       const r=b*A-a*B*.33 + dy*.97
       const p=(s*.65+.36*sin(s*2.46+r*2.72+t)+.25*cos(r*3.46-s*1.29-t*.68)+r*.73+t*.17+.55)
       const z=mod(p*2.78,6),n=floor(z),frac=smooth(0,1,z-n)
       const w=.074*(.7+sin(s*2.28+r*5.2+t))+.028*cos(s*5-t)
       for(let j=0;j<3;j++){
         const ink=lerp(inks[n][j],inks[(n+1)%6][j],frac)
         data.data[k++]=(ink-128)*o.contrast+128+w*95
       }
       data.data[k++]=255
     }
     f.putImageData(data,0,0)
    }
    const split=clamp(o.split,1,max(1,items.length-1))
    const gap=items.length>1 ? abs(tan(o.slashTilt*rad))*1.13+o.slashWidth+2*o.breathing : 0
    let span=0,cut=0
    for(let i=0;i<items.length;i++){
     const item=items[i]
     if(i===split){cut=span+gap*.5;span+=gap}
     else if(i)span-=min(o.overlap,item.width*.56,items[i-1].width*.56)
     item.start=span
     span+=item.width
    }
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt)
     rect(0,0,w,h,paper)
     const maxLift=max(0,...items.map(v=>abs(v.lift)))
     const unit=min(w*.953/span,h*.899/max(1.37,1+maxLift*2))*o.scale
     const origin=(w-unit*span)/2,mid=h/2
     const factor=clamp(ratio*1.7,1.55,3)
     const n=clamp(ceil(unit*factor*2.26),4,1720)
     if(layer.width!==n||layer.height!==n){layer.width=n;layer.height=n}
     spectrum(t,x-.5,y-.5)
     for(const item of items){
       if(!item.image?.naturalWidth)continue
       const left=origin+unit*item.start,top=mid+unit*(item.lift-.5)
       const L=item.width+.095,H=1.095
       const wp=max(1,floor(n*L/2.26)),hp=max(1,floor(n*H/2.26))
       g.setTransform(1,0,0,1,0,0)
       g.clearRect(0,0,wp,hp);g.globalCompositeOperation='source-over'
       g.save()
       g.translate(.0475*wp/L,.0475*hp/H)
       g.imageSmoothingQuality='high'
       const r=o.weight*hp
       for(let k=0;k<(r>.1?7:1);k++){
         const q=k*tau/6
         show(item.image,k?r*cos(q):0,k?r*sin(q):0,wp*item.width/L,hp/H,'contain',.5,.5,g)
       }
       g.restore()
       g.globalCompositeOperation='source-in'
       const px=clamp(.065+.78*(item.start-.0475)/span+item.phase*.28,0,.98)
       const fieldW=min(1-px,.78*L/span)
       const py=clamp(.16+item.lift*.32,.005,.305)
       g.drawImage(field,px*F,py*G,fieldW*F,G*.685,0,0,wp,hp)
       ctx.save();ctx.globalAlpha=item.opacity
       ctx.globalCompositeOperation=composite
       ctx.drawImage(layer,0,0,wp,hp,left-.0475*unit,top-.0475*unit,unit*L,unit*H)
       ctx.restore()
     }
     if(o.slashWidth>0&&items.length>1){
       const dx=unit*tan(o.slashTilt*rad)*.571
       line(origin+unit*cut-dx,mid+unit*.571,origin+unit*cut+dx,mid-unit*.571,o.separator,unit*o.slashWidth,'butt')
     }
    }
  }
}
