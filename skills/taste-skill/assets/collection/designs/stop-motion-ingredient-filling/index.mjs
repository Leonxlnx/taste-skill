// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/preserves/bottle.webp",
  "pointerX": 0.814,
  "pointerY": 0.499,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Citrus cordial",
  "paper": "#efe6d5",
  "colors": [
    "#7c1d01",
    "#d4550d",
    "#f0b22c"
  ],
  "items": [
    {
      "name": "Blood orange",
      "src": "media/cuts/blood.webp",
      "x": 0.404,
      "y": 0.492,
      "radius": 0.3
    },
    {
      "name": "Orange",
      "src": "media/cuts/half.webp",
      "x": 0.695,
      "y": 0.51,
      "radius": 0.437
    },
    {
      "name": "Lemon",
      "src": "media/cuts/lemons.webp",
      "x": 0.599,
      "y": 0.51,
      "radius": 0.193
    }
  ],
  "profile": "M362 106 L638 106 L643 201 Q644 224 689 259 C748 295 766 335 766 387 L766 903 Q766 948 733 948 Q500 956 266 948 Q234 947 234 905 L234 387 C234 324 258 285 311 259 Q356 224 357 201Z",
  "size": 0.918,
  "slices": 24,
  "across": 3,
  "fruitSize": 0.435,
  "steps": 9,
  "dwell": 0.47,
  "syrup": 0.73,
  "shine": 0.82,
  "cast": 0.73,
  "seed": 330,
  "grain": 0.187,
  "speed": 0.634,
  "registered": false,
  "fillStart": 0.02,
  "fillEnd": 0.98,
  "portrait": 0.4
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
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"size":[0.43,1.25,0.01],"slices":[3,79,1],"across":[1,6,1],"fruitSize":[0.14,0.91,0.01],"steps":[3,32,1],"dwell":[0.01,0.88,0.01],"syrup":[0,1,0.005],"shine":[0,1.45,0.01],"cast":[0,1,0.01],"fillStart":[0,1,0.001],"fillEnd":[0,1,0.001],"portrait":[0.1,1,0.01]}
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
  const host=element('div',root,'view-stop-motion-ingredient-filling')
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
    function cavity(profile,x,y,W,H){
     const p=new win.Path2D(profile)
     const transform=new win.DOMMatrix([W/1000,0,0,H/1000,x,y])
     const shape=new win.Path2D();shape.addPath(p,transform)
     return shape
    }
    function glassPaint(shape,X,Y,W,H,light){
     ctx.save();ctx.clip(shape)
     const g=ctx.createLinearGradient(X-W*.5,Y,X+W*.5,Y)
     rect(X-W*.5,Y,W,H,stops(g,[[0,rgba('#080609',.58*light)],[.083,rgba('#110806',.34*light)],[.136,rgba('#fffdf3',.225*light)],[.221,rgba('#ffedcb',.045*light)],[.57,rgba('#f4d0b1',0)],[.91,rgba('#100702',.45*light)],[1,rgba('#100603',.65*light)]]))
     const a=ctx.createLinearGradient(X-W*.5,Y,X+W*.5,Y)
     ctx.globalCompositeOperation='screen'
     rect(X-W*.5,Y,W,H,stops(a,[[0,rgba('#ffffff',0)],[.096,rgba('#ffffff',0)],[.113,rgba('#ffffff',.46*light)],[.164,rgba('#ffffff',.13*light)],[.224,rgba('#ffffff',0)],[.7,rgba('#ffffff',0)],[.874,rgba('#e7e9ef',.23*light)],[.912,rgba('#fff7e2',0)],[1,rgba('#fff8e4',.1*light)]]))
     ctx.restore()
    }
    function shadowAt(x,y,w,h,tint){
     if(!(w>0&&h>0))return
     ctx.save();ctx.translate(x,y);ctx.scale(w,h)
     circle(ctx,0,0,1,stops(ctx.createRadialGradient(0,0,0,0,0,1),[tint,rgba('#342515',0)]));ctx.restore()
    }
    // Discrete fill phases can also expose a real pre-lit, transparent product.
    let locked=null
    on(root,'image:seek',event=>{
     if(event.target!==root)return
     const v=event.detail,n=typeof v==='number'?v:v?.x
     if(v===null)locked=null
     else if(Number.isFinite(n))locked=clamp(n)
     else return
     request()
    })
    function stopPhase(t,focus,pressure){
     if(locked!==null)return locked
     const v=1-abs(fract(.432+.293*t)*2-1)
     return lerp(speed()?clamp(v*(1+o.dwell)):focus,focus,pressure)
    }
    // A series of registered photographs also covers objects that fill in
    // two dimensions. No colour masking, no blends and no simulated depth.
    if(o.registered&&Array.isArray(o.sequence)&&o.sequence.length>1){
      const poses=o.sequence.slice(0,40).map(load)
      return (w,h,t,dt)=>{
        const [x,y,a]=follow(dt)
        const step=round(stopPhase(t,x,a)*(poses.length-1))
        const image=poses[step]
        if(!image?.naturalWidth){
          if(!host.hasAttribute('data-step')&&art?.naturalWidth)show(art,0,0,w,h,'contain')
          return
        }
        ctx.clearRect(0,0,w,h)
        const W=w*o.size,H=h*o.size
        show(image,(w-W)*.5,(h-H)*.5,W,H,'contain')
        host.dataset.step=String(step)
      }
    }
    if(o.registered)return(w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt)
     rect(0,0,w,h,paper)
     if(!art?.naturalWidth)return
     const k=min(h*.88/art.naturalHeight,w*o.portrait/art.naturalWidth)*o.size
     const W=art.naturalWidth*k,H=art.naturalHeight*k,X=(w-W)*.5,Y=(h-H)*.5
     const top=min(o.fillStart,o.fillEnd),bottom=max(o.fillStart,o.fillEnd)
     const fill=round(stopPhase(t,x,a)*o.steps)/o.steps
     const boundary=lerp(o.fillStart,o.fillEnd,fill)
     const start=o.fillStart<o.fillEnd?boundary:top,end=o.fillStart<o.fillEnd?bottom:boundary
     // Keep both fixed ends. Tint only the part of the silhouette awaiting its next layer.
     ctx.drawImage(art,X,Y,W,H)
     if(end>start){
       ctx.save();ctx.beginPath()
       ctx.rect(X-.5,Y+H*start,W+1,(end-start)*H)
       ctx.clip()
       ctx.fillStyle=paper;ctx.fillRect(X-1,Y-1,W+2,H+2)
       ctx.globalAlpha=.13;ctx.drawImage(art,X,Y,W,H)
       ctx.restore()
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
    const fruit=values('items',12).map(s=>({...s,art:load(s)}))
    const rnd=random(o.seed)
    const batch=range(o.slices,i=>({tilt:(rnd()-.5)*.81,spread:rnd()-.5,x:rnd()-.5,big:.61+.72*rnd(),rotation:rnd()*tau}))
    const cuts=new Map()
    function slice(s){
     if(!s.art?.naturalWidth)return null
     if(cuts.has(s))return cuts.get(s)
     const tile=element('canvas');tile.width=tile.height=312
     const p=tile.getContext('2d')
     const W=s.art.naturalWidth,H=s.art.naturalHeight
     const x=clamp(num(s.x,.5))*W,y=clamp(num(s.y,.5))*H
     const radius=min(W,H)*clamp(num(s.radius,.5),.015,.5)
     p.beginPath();p.arc(156,156,155,0,tau);p.clip()
     p.drawImage(s.art,x-radius,y-radius,radius*2,radius*2,0,0,312,312)
     cuts.set(s,tile)
     return tile
    }
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt),H=min(w*1.48,h)*o.size,W=H*.76,X=w*.5,Y=h*.5-H*.5
     const glass=cavity(o.profile,X-W*.5,Y,W,H)
     rect(0,0,w,h,paper)
     const r=max(w,h)
     rect(0,0,w,h,stops(ctx.createRadialGradient(w*.394,h*.363,0,w*.5,h*.5,r*.84),[rgba('#ffffff',.16),rgba('#5e3210',.118)]))
     shadowAt(X+W*.104,Y+H*.95,W*.571,H*.047,rgba('#5b320b',o.cast*.64))
     shadowAt(X,Y+H*.953,W*.318,H*.022,rgba('#301507',o.cast))
     const phase=stopPhase(t,x,a)
     const count=round(phase*o.steps),n=ceil(count/o.steps*o.slices)
     ctx.save();ctx.clip(glass)
     const volume=Y+H*(.955-count/o.steps*.845)
     if(n>0){
       const sauce=stops(ctx.createLinearGradient(0,Y+H*.955,0,Y+H*.105),range(fruit.length+1,i=>rgba(c(min(fruit.length-1,i)),o.syrup)))
       rect(X-W*.5,volume,W,H,sauce)
       for(let i=0;i<n;i++){
         const item=batch[i],f=i/o.slices,fruitIndex=min(floor(f*fruit.length),fruit.length-1),img=slice(fruit[fruitIndex])
         if(!img)continue
         const u=(i%o.across+.5)/o.across-.5
         const neck=1-.5*smooth(.71,.95,f)
         const px=X+(u+item.x*.219+item.spread*.104)*W*.544*neck
         const py=Y+H*(.911-f*.763+item.spread*.083)
         const R=W*.528*o.fruitSize*item.big*neck*(1.22-y*.44)
         ctx.save();ctx.translate(px,py);ctx.rotate(item.rotation)
         ctx.transform(1,0,item.tilt*.33,.78+.17*item.big,0,0)
         ctx.shadowColor='#531c00';ctx.shadowBlur=min(11,R*.18)*ratio
         ctx.drawImage(img,-R*.5,-R*.5,R,R);ctx.restore()
       }
       ctx.save();ctx.globalAlpha=o.syrup*.41;ctx.globalCompositeOperation='multiply'
       rect(X-W*.5,Y,W,H,c(2));ctx.restore()
     }
     ctx.restore()
     glassPaint(glass,X,Y,W*.566,H,o.shine)
     show(art,X-W*.5,Y,W,H,'contain')
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
