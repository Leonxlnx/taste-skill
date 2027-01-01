// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Anton\", Impact, sans-serif",
  "image": "media/turntable/camera-detail-04.webp",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.19,
  "follow": true,
  "returnHome": false,
  "label": "Turn the photographic lettering",
  "bands": [
    {
      "text": "STILL LIFE",
      "repeats": 3,
      "radius": 0.397,
      "phase": -0.006,
      "travel": 1,
      "channel": 0
    },
    {
      "text": "IN MOTION",
      "repeats": 3,
      "radius": 0.448,
      "phase": 0.006,
      "travel": -1,
      "channel": 0
    }
  ],
  "paper": "#c4cce1",
  "halo": "#f9f8ff",
  "glass": "#e6edff",
  "shine": "#ffffff",
  "rim": "#394456",
  "colors": [
    "#11101a"
  ],
  "weight": 400,
  "tracking": -0.012,
  "letterHeight": 0.776,
  "gutter": 0.237,
  "height": 0.169,
  "gap": 0.218,
  "tilt": -0.8,
  "perspective": 0.495,
  "artWidth": 0.874,
  "artX": -0.039,
  "artY": -0.012,
  "angle": -5,
  "artOpacity": 1,
  "refraction": 0.013,
  "frontOpacity": 0.995,
  "backOpacity": 0.209,
  "tint": 0.306,
  "edgeOpacity": 0.49,
  "highlight": 0.49,
  "period": 21,
  "speed": 0.517,
  "paused": false,
  "grain": 0.25,
  "seed": 802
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
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"weight":[200,900,10],"tracking":[-0.074,0.128,0.001],"letterHeight":[0.36,0.91,0.002],"gutter":[0.035,0.304,0.001],"height":[0.087,0.247,0.001],"gap":[0.035,0.419,0.001],"tilt":[-16,16,0.25],"perspective":[0.192,0.663,0.001],"artWidth":[0.316,1.3,0.001],"artX":[-0.25,0.25,0.001],"artY":[-0.25,0.25,0.001],"artOpacity":[0.15,1,0.005],"refraction":[0,0.042,0.001],"frontOpacity":[0.38,1,0.005],"backOpacity":[0,0.65,0.005],"tint":[0,0.68,0.002],"edgeOpacity":[0.08,0.94,0.002],"highlight":[0,1,0.005],"period":[7,76,0.25]}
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
  const host=element('div',root,'view-transparent-cylindrical-bands-of-type')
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
    const art=load(o.image)
    const list=values('bands',5).map(a=>({
         text:String(a.text||'').trim().slice(0,200),n:clamp(round(num(a.repeats,3)),1,9),
         R:clamp(num(a.radius,.418),.174,.477),phase:num(a.phase),travel:clamp(num(a.travel,1),-4,4),
         channel:round(num(a.channel)),atlas:null,key:''
       }))
       const caption=[...new Set(list.map(a=>a.text))].filter(Boolean).join(' · ')
       const running=o.speed
       if(o.paused)o.speed=0
       if(o.follow){
         host.setAttribute('aria-description',caption)
         host.style.color=c(0)
         on(host,'keydown',e=>{
           if(e.key===' '&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
             e.preventDefault()
             if(!e.repeat){o.speed=o.speed?0:running;request()}
           }
         })
       }else description(caption)
       let fontVersion=0
       try{
         doc.fonts?.load(o.weight+' 174px '+face,caption).then(()=>{fontVersion++;request()},()=>{})
       }catch{}
       function letteringAtlas(b,density){
         const length=tau*b.R/b.n
         const width=clamp(ceil(length*density*1.55),720,3480)
         const height=clamp(ceil(o.height*density*1.55),128,1024)
         const key=[fontVersion,width,height].join('|')
         if(b.key===key)return b.atlas
         const a=b.atlas||element('canvas')
         b.key=key;b.atlas=a;a.width=width;a.height=height
         const g=a.getContext('2d')
         if(!b.text)return a
         const base=275
         g.textAlign='left';g.textBaseline='alphabetic'
         g.font=o.weight+' '+base+'px '+face;g.letterSpacing=o.tracking*base+'px'
         const m=g.measureText(b.text)
         const W=max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),H=max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
         const gap=max(W,m.width)+W*o.gutter
         const sx=width/gap,sy=min(height*o.letterHeight/H,sx*1.34)
         g.translate(width/2,height/2);g.scale(sx,sy)
         g.fillStyle=c(b.channel)
         g.fillText(b.text,m.actualBoundingBoxLeft-W*.5,m.actualBoundingBoxAscent-H*.5)
         return a
       }

       // Invert the camera projection at whole device-pixel column boundaries.
       // The two roots are the front and back faces of the same hollow cylinder.
       function surface(b,cx,cy,scale,slope,start,far,ratio){
         const r=b.R,s=r*scale,p=r*o.perspective
         const width=s/sqrt(1-p*p),rise=r*slope
         const H=o.height*scale
         // Rotation changes the texture origin alone. Keep the projected rails
         // and their sampling coordinates until the actual view changes.
         const key=[cx,cy,scale,slope,ratio].join('/')
         const layer=far?'reverse':'obverse'
         if(b[layer]?.key===key){b[layer].start=start;return b[layer]}
         const samples=[]
         const left=round((cx-width)*ratio),right=round((cx+width)*ratio)
         const stride=clamp(round((right-left)/113),1,12)
         for(let pixel=left;pixel<=right;){
           const x=clamp((pixel/ratio-cx)/s,-width/s,width/s)
           const a=asin(clamp(x/hypot(1,p*x),-1,1))
           const phi=(far?PI-a:a)-atan2(p*x,1),z=cos(phi),k=1/(1-p*z)
           const y=cy+(b.level+rise*z)*scale*k,h=H*k
           samples.push({x:pixel/ratio,y,h,u:(phi/tau)*b.n+.5})
           if(pixel===right)break
           // Narrow strips at the steep silhouette and wider strips at the
           // center keep the rim smooth while reducing texture uploads.
           const edge=min(pixel-left,right-pixel)/max(1,right-left)
           const step=clamp(round(stride*sqrt(edge*5.7)),1,stride)
           pixel=min(right,pixel+step)
         }
         const band=new win.Path2D(),top=new win.Path2D(),bottom=new win.Path2D()
         for(const q of samples){
           top.lineTo(q.x,q.y-q.h/2)
           bottom.lineTo(q.x,q.y+q.h/2)
           band.lineTo(q.x,q.y-q.h/2)
         }
         for(let i=samples.length-1;i>=0;i--){
           const q=samples[i]
           band.lineTo(q.x,q.y+q.h/2)
         }
         band.closePath()
         const side={b,cx,cy,scale,width,samples,band,top,bottom,far,start,key}
         b[layer]=side;return side
       }
       function impression(side){
         const {b,far,samples}=side
         const tex=b.atlas
         if(!tex||!b.text)return
         const W=tex.width,H=tex.height
         const bleed=far?0:.238*smooth(.928,1,o.frontOpacity)
         ctx.save();ctx.globalAlpha=far?o.backOpacity:o.frontOpacity
         for(let i=1;i<samples.length;i++){
           const a=samples[i-1],z=samples[i]
           const du=abs(z.u-a.u)
           const mid=fract((a.u+z.u)/2-side.start*b.n)
           const left=mid-du/2,right=mid+du/2
           if(du<1e-10||left<0||right>1)continue
           const p=far?z:a,q=far?a:z
           const h=(a.h+z.h)/2
           ctx.setTransform((q.x-p.x)*ratio,(q.y-p.y)*ratio,0,h*ratio,p.x*ratio,(p.y-h/2)*ratio)
           const e=min(bleed/max(1,abs(q.x-p.x)*ratio),left/du,(1-right)/du)
           ctx.drawImage(tex,(left-e*du)*W,0,du*(1+2*e)*W,H,-e,0,1+2*e,1)
         }
         ctx.restore()
       }
       const print=element('canvas')
       let printKey='',printScale=1
       function photo(cx,cy,s,shift=0){
         if(!art?.naturalWidth)return
         const key=[s,ratio,art.naturalWidth].join('/')
         if(printKey!==key){
           const w=s*o.artWidth*ratio,h=w*art.naturalHeight/art.naturalWidth
           const a=abs(cos(o.angle*rad)),b=abs(sin(o.angle*rad))
           const size=min(1,2750/max(w*a+h*b,h*a+w*b))
           print.width=max(1,ceil((w*a+h*b)*size)+2)
           print.height=max(1,ceil((h*a+w*b)*size)+2)
           const p=print.getContext('2d')
           p.translate(print.width/2,print.height/2);p.rotate(o.angle*rad);p.scale(size,size)
           p.imageSmoothingQuality='high';p.drawImage(art,-w/2,-h/2,w,h)
           printKey=key;printScale=size
         }
         const k=(1+shift)/(ratio*printScale)
         const width=print.width*k,height=print.height*k
         ctx.save()
         ctx.globalAlpha*=o.artOpacity
         ctx.drawImage(print,cx+s*o.artX-width/2,cy+s*o.artY-height/2,width,height)
         ctx.restore()
       }
       function glass(side){
         const {band,far,width,cx,cy,scale,top,bottom}=side
         const light=(color,n)=>rgba(color,n*o.highlight)
         const gradient=()=>ctx.createLinearGradient(cx-width,cy,cx+width,cy)
         ctx.save()
         ctx.clip(band)
         if(!far&&o.refraction>0){
           ctx.save();ctx.globalAlpha=.72;photo(cx,cy,scale,o.refraction);ctx.restore()
         }
         ctx.fillStyle=stops(gradient(),[
           [0,rgba(o.rim,.149)],[.035,rgba(o.glass,.52*o.tint)],[.155,rgba(o.glass,.87*o.tint)],
           [.49,rgba(o.glass,far?.33*o.tint:o.tint)],[.881,rgba(o.glass,.75*o.tint)],
           [.974,rgba(o.glass,.39*o.tint)],[1,rgba(o.rim,.167)]
         ])
         ctx.fill(band)
         impression(side)
         if(!far){
           ctx.fillStyle=stops(gradient(),[
             [0,light(o.rim,.38)],[.009,light(o.shine,.795)],[.018,light(o.glass,.21)],[.031,light(o.shine,.66)],
             [.072,light(o.shine,.062)],[.193,light(o.shine,0)],[.267,light(o.shine,.096)],[.47,light(o.shine,0)],
             [.752,light(o.shine,0)],[.839,light(o.shine,.13)],[.922,light(o.shine,0)],[.963,light(o.shine,.62)],
             [.977,light(o.shine,.124)],[.992,light(o.shine,.87)],[1,light(o.rim,.49)]
           ])
           ctx.fill(band)
         }
         ctx.restore()
         ctx.save()
         const edge=clamp(scale*.00141,.688,2.4)
         for(const wire of [top,bottom]){
           ctx.save();ctx.translate(0,edge)
           ctx.strokeStyle=light(o.shine,far?.59:.962);ctx.lineWidth=edge*1.24;ctx.stroke(wire)
           ctx.restore()
           ctx.lineWidth=edge;ctx.strokeStyle=rgba(o.rim,o.edgeOpacity*(far?.44:1));ctx.stroke(wire)
         }
         ctx.restore()
       }
       return(w,h,t,dt,ratio)=>{
         const [fx,fy]=follow(dt)
         const cx=w/2,cy=h/2
         const slope=sin(rad*o.tilt+(fy-.5)*.178)
         let width=.001,height=.001
         for(let i=0;i<list.length;i++){
           const b=list[i],p=b.R*o.perspective
           b.level=(i-(list.length-1)*.5)*(o.height+o.gap)
           width=max(width,b.R/sqrt(1-p*p))
           height=max(height,(abs(b.level)+o.height*.5+b.R*(abs(sin(rad*o.tilt))+.021))/(1-p))
         }
         const s=min(w*.469/width,h*.441/height,w*1.18,h*1.273)
         rect(0,0,w,h,paper)
         const wash=ctx.createRadialGradient(cx-s*.107,cy-s*.023,s*.061,cx,cy,max(s*.73,h*.51))
         rect(0,0,w,h,stops(wash,[[0,o.halo],[.518,mix(o.halo,paper,.552)],[1,paper]]))
         const front=[]
         for(const b of list){
           const start=b.phase+b.travel*(t/o.period+(fx-.5)*.369)
           letteringAtlas(b,s*ratio)
           glass(surface(b,cx,cy,s,slope,start,true,ratio))
           front.push(surface(b,cx,cy,s,slope,start,false,ratio))
         }
         photo(cx,cy,s)
         for(const side of front)glass(side)
         dither(ctx,w,h,o.grain,o.seed)
       }
  }
}
