// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Move the reflected light across the embossed tools",
  "paper": "#09080a",
  "colors": [
    "#140f12",
    "#a8512e",
    "#ffd9ab",
    "#fffcf6"
  ],
  "items": [
    {
      "name": "Git",
      "front": "media/devicon/git.png",
      "back": "media/devicon/git.png",
      "zoom": 1.42,
      "anchorX": 0.58,
      "anchorY": 0.47
    },
    {
      "name": "Vue",
      "front": "media/devicon/vuejs.png",
      "back": "media/devicon/vuejs.png",
      "zoom": 1.54,
      "anchorX": 0.48,
      "anchorY": 0.42
    },
    {
      "name": "Python",
      "front": "media/devicon/python.png",
      "back": "media/devicon/python.png",
      "zoom": 1.44,
      "anchorX": 0.57,
      "anchorY": 0.53
    },
    {
      "name": "Flutter",
      "front": "media/devicon/flutter.png",
      "back": "media/devicon/flutter.png",
      "zoom": 1.53,
      "anchorX": 0.39,
      "anchorY": 0.56
    },
    {
      "name": "Blender",
      "front": "media/devicon/blender.png",
      "back": "media/devicon/blender.png",
      "zoom": 1.48,
      "anchorX": 0.46,
      "anchorY": 0.51
    },
    {
      "name": "Nuxt",
      "front": "media/devicon/nuxtjs.png",
      "back": "media/devicon/nuxtjs.png",
      "zoom": 1.6,
      "anchorX": 0.56,
      "anchorY": 0.52
    }
  ],
  "columns": 3,
  "phoneColumns": 2,
  "gap": 0.066,
  "corner": 0.131,
  "bevel": 0.008,
  "lightAngle": -42,
  "glint": 0.86,
  "depth": 0.158,
  "edgeShadow": 0.34,
  "contrast": 0.68,
  "typeWeight": 617,
  "tracking": -0.036,
  "signature": 0.094,
  "logoRatio": 1.36,
  "markGap": 0.42,
  "grain": 0.037,
  "seed": 281,
  "speed": 0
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
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"columns":[1,6,1],"phoneColumns":[1,4,1],"gap":[0,0.21,0.001],"corner":[0,0.45,0.005],"bevel":[0.001,0.039,0.001],"lightAngle":[-180,180,1],"glint":[0,1.8,0.01],"depth":[0,0.5,0.005],"edgeShadow":[0,1,0.01],"contrast":[0,1,0.01],"typeWeight":[300,900,1],"tracking":[-0.09,0.06,0.001],"signature":[0.046,0.205,0.002],"logoRatio":[0.45,2.2,0.01],"markGap":[0,1,0.01]}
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
  const host=element('div',root,'view-edge-lit-relief-behind-a-wordmark')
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

    const brands=values('items',24).map(v=>({
     back:load(v.back),front:load(v.front),name:String(v.name||''),
     zoom:clamp(num(v.zoom,1.35),.35,3.8),
     ax:clamp(num(v.anchorX,.5),-.7,1.7),ay:clamp(num(v.anchorY,.5),-.7,1.7),
     tile:element('canvas'),badge:element('canvas')
    }))
    const ground=rgb(paper),alloy=rgb(c(0)),copper=rgb(c(1)),hi=rgb(c(2))
    function blur(src,N,M,r){
     const pass=(input,n,m,k)=>{
       const target=new Float32Array(input.length)
       const size=2*k+1
       for(let y=0;y<m;y++){
         const a=y*n
         let t=input[a]*(k+1)
         for(let i=1;i<=k;i++)t+=input[a+min(i,n-1)]
         for(let x=0;x<n;x++){
           target[x*m+y]=t/size
           t+=input[a+min(n-1,x+k+1)]-input[a+max(0,x-k)]
         }
       }
       return target
     }
     const k=max(1,round(r))
     return pass(pass(src,N,M,k),M,N,k)
    }
    function mold(item,W,H,ratio){
     const factor=min(2.4,max(ratio,1.32),428/max(W,H))
     const N=max(4,round(W*factor)),M=max(4,round(H*factor))
     const key=N+'x'+M+'-'+(item.back?.naturalWidth||0)
     if(item.key===key)return
     item.key=key
     const d=item.tile.getContext('2d',{willReadFrequently:true})
     item.tile.width=N;item.tile.height=M
     d.imageSmoothingQuality='high'
     const D=max(N,M)*item.zoom
     show(item.back,N*item.ax-D*.5,M*item.ay-D*.5,D,D,'contain',.5,.5,d)
     const p=d.getImageData(0,0,N,M)
     const mask=new Float32Array(N*M)
     for(let i=0;i<mask.length;i++)mask[i]=p.data[i*4+3]/255
     const r=max(.8,min(N,M)*o.bevel*.72)
     const lip=blur(mask,N,M,r)
     const mantle=blur(blur(mask,N,M,max(N,M)*.053),N,M,max(N,M)*.059)
     const glow=blur(mask,N,M,4*r)
     const light=new Float32Array(N*M*4)
     for(let j=0;j<M;j++)for(let i=0;i<N;i++){
       const k=i+j*N
       const x=(i+.5)/N-.5,y=(j+.5)/M-.5
       const pocket=1-o.contrast*exp(-19*x*x-55*y*y)
       const fall=exp(-5.4*x*x-4.9*y*y)*pocket
       const l=k-(i>0?1:0),right=k+(i<N-1?1:0),u=k-(j>0?N:0),b=k+(j<M-1?N:0)
       light[k*4]=(lip[l]-lip[right])*r
       light[k*4+1]=(lip[u]-lip[b])*r
       light[k*4+2]=fall
       light[k*4+3]=(.21*mask[k]+.45*mantle[k]+.26*abs(glow[k]-mask[k]))*fall*o.depth
     }
     item.field={d,N,M,p,light}
     item.last=''
    }
    function cast(item,W,H,angle,power){
     const {d,N,M,p,light}=item.field
     const key=round(angle*280)+':'+round(power*150)
     if(item.last===key)return
     item.last=key
     const dx=cos(angle),dy=sin(angle),buf=p.data
     for(let k=0;k<buf.length;k+=4){
       const f=light[k]*dx+light[k+1]*dy
       const shape=light[k+2]
       const glimmer=clamp((max(0,f)*1.13+max(0,-f)*.196)*power*shape)
       const shadow=clamp(-f)*o.edgeShadow*shape
       const inside=light[k+3]*(1.1+power*.36)
       for(let j=0;j<3;j++){
         const base=lerp(ground[j],alloy[j],.26+shape*.38)
         buf[k+j]=base*(1-shadow)+inside*(copper[j]-base)+glimmer*(hi[j]-base)*.84
       }
       buf[k+3]=255
     }
     d.putImageData(p,0,0)
    }
    function signature(item,x,y,W,H){
     const D=min(W,H)
     const image=item.front
     const ready=image?.naturalWidth>0
     if(ready&&!item.badge.ready){
       const size=min(1024,image.naturalWidth)
       const b=item.badge,g=b.getContext('2d')
       b.width=size;b.height=max(1,round(size*image.naturalHeight/image.naturalWidth))
       g.drawImage(image,0,0,b.width,b.height)
       g.globalCompositeOperation='source-in';g.fillStyle=c(3);g.fillRect(0,0,b.width,b.height)
       b.ready=true
     }
     const s=D*o.signature
     const words=item.name?width(item.name,s,o.typeWeight,face,o.tracking):0
     const h=ready?s*o.logoRatio*(words?1:1.67):0,w=ready?h*item.badge.width/item.badge.height:0
     const gap=words&&w?s*o.markGap:0
     const z=min(1,W*.79/max(w+gap+words,1),H*.52/max(s,h))
     const start=x-(w+gap+words)*z/2
     if(w>0){ctx.imageSmoothingQuality='high';ctx.drawImage(item.badge,start,y-h*z/2,w*z,h*z)}
     if(item.name)txt(item.name,start+(w+gap)*z,y,s*z,c(3),o.typeWeight,'left',W*.79,face,o.tracking)
    }
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt)
     rect(0,0,w,h,paper)
     const cols=min(brands.length,w<620?o.phoneColumns:o.columns)
     const rows=ceil(brands.length/cols)
     const space=o.gap*min(w/cols,h/rows)
     const W=(w-(cols+.22)*space)/cols,H=(h-(rows+.22)*space)/rows
     for(let i=0;i<brands.length;i++){
       const item=brands[i],row=floor(i/cols)
       const count=min(cols,brands.length-row*cols)
       const X=(w-(W+space)*count+space)/2+(i%cols)*(W+space)
       const Y=space*.61+row*(H+space)
       const proximity=exp(-2.2*((x*w-X-W*.5)**2+(y*h-Y-H*.5)**2)/(W*W+H*H))
       const theta=o.lightAngle*rad+(x-.5)*3.1+(y-.5)*1.82+sin(t*.72)*.44
       mold(item,W,H,ratio)
       cast(item,W,H,theta,o.glint*(1+a*proximity*1.14))
       ctx.save()
       const r=min(W,H)*o.corner
       corner(X,Y,W,H,r);ctx.clip()
       ctx.drawImage(item.tile,X,Y,W,H)
       signature(item,X+W*.5,Y+H*.5,W,H)
       ctx.restore()
       rect(X,Y,W,H,'',r,rgba(c(2),.099+.083*proximity*a),max(.55,min(W,H)*.0031))
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
