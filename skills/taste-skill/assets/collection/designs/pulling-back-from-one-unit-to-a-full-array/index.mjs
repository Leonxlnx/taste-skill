// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.754,
  "pointerY": 0.493,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "paper": "#0b0e12",
  "colors": [
    "#abb5ba",
    "#e3edf8",
    "#555a62"
  ],
  "label": "Pull back from a single mixer to the full batch",
  "items": [
    {
      "name": "M / 06 · mixer · angle 1",
      "src": "media/racks/console-0.webp"
    },
    {
      "name": "M / 06 · mixer · angle 2",
      "src": "media/racks/console-1.webp"
    },
    {
      "name": "M / 06 · mixer · angle 3",
      "src": "media/racks/console-2.webp"
    },
    {
      "name": "M / 06 · mixer · angle 4",
      "src": "media/racks/console-3.webp"
    },
    {
      "name": "M / 06 · mixer · angle 5",
      "src": "media/racks/console-4.webp"
    },
    {
      "name": "M / 06 · mixer · angle 6",
      "src": "media/racks/console-5.webp"
    },
    {
      "name": "M / 06 · mixer · angle 7",
      "src": "media/racks/console-6.webp"
    },
    {
      "name": "M / 06 · mixer · angle 8",
      "src": "media/racks/console-7.webp"
    }
  ],
  "lanes": 5,
  "rows": 6,
  "step": 1.027,
  "aisle": 1.34,
  "distance": 3.88,
  "lift": 0.669,
  "angle": 0.61,
  "contact": 0.266,
  "falloff": 0.495,
  "light": 0.783,
  "speed": 0.201,
  "grain": 0.119,
  "seed": 614,
  "inventory": 0,
  "featured": 0,
  "nearScale": 0,
  "cutout": false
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
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[0.19,1.33,0.005],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"lanes":[1,15,1],"rows":[1,17,1],"step":[0.625,2.4,0.005],"aisle":[0.58,2.49,0.005],"distance":[1,8,0.01],"lift":[0,1.3,0.005],"contact":[0.07,0.5,0.005],"falloff":[0,1.84,0.005],"light":[0,1,0.005],"inventory":[0,255,1],"featured":[0,28,1],"nearScale":[0,2,0.005]}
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
  const host=element('div',root,'view-pulling-back-from-one-unit-to-a-full-array')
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
    // An optional external phase for narrative scroll, timed media and scene cuts.
    // Use follow:false and speed:0 when a parent owns the viewing position.
    let externalPhase=null
    on(root,'image:seek',event=>{
     if(event.target!==root)return
     const d=event.detail
     if(d===null)externalPhase=null
     else{
      const x=typeof d==='number'?d:d?.x
      if(!Number.isFinite(x))return
      const y=Number.isFinite(d?.y)?d.y:initial[1]
      externalPhase=[clamp(x),clamp(y),Number.isFinite(d?.pressure)?clamp(d.pressure):1]
     }
     request()
    })
    function through(t,dt){
     if(externalPhase)return externalPhase
     const [x,y,a]=follow(dt)
     if(!speed())return [x,y,a]
     const k=asin(clamp((initial[0]-.5)/.661,-1,1))
     const phase=clamp(.5+.661*sin(1.47*t+k))
     return [lerp(phase,x,a),y,a]
    }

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
     // A count is information. Keep the whole set readable while a person scrolls.
     // Only intentional dragging changes it. Free exploration still follows hover.
     if(o.inventory>0){
       let drag=null
       on(host,'pointerdown',e=>{
        if(e.button!==0||!e.isPrimary)return
        drag=e.pointerId
        try{host.setPointerCapture(drag)}catch{}
        trace(e)
       })
       on(host,'pointermove',e=>{if(e.pointerId===drag)trace(e)})
       const release=e=>{if(e.pointerId===drag){drag=null;leave()}}
       for(const name of ['pointerup','pointercancel','lostpointercapture'])on(host,name,release)
     }else{
       on(host,'pointermove',trace)
       on(host,'pointerdown',trace)
       on(host,'pointerleave',leave)
       on(host,'pointercancel',leave)
     }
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
    // The knob is also the resting phase used by a reduced-motion or paused view.


    const samples=values('items',28).map(load)
    const cover=(o.inventory>0&&o.featured>0&&samples.length>1)?samples.splice(min(o.featured,samples.length)-1,1)[0]:null
    const views=samples
    const shadow=(X,Y,A,B,ink)=>{
     ctx.save();ctx.translate(X,Y);ctx.scale(max(.1,A),max(.1,B))
     circle(ctx,0,0,1,stops(ctx.createRadialGradient(0,0,0,0,0,1),[ink,rgba('#000000',0)]));ctx.restore()
    }
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=through(t,dt)
     const k=smooth(0,1,x),D=min(h,w*.74),z=1.094+k*o.distance
     const pitch=.057+k*o.lift*.47+(y-.5)*a*.11
     const X=w*.5,foot=h*(.745+k*.083),lift=h*(.123+.656*k)*sin(pitch)
     const depth=.11+.177*k
     const f=D*1.292
     const imageAt=(angle)=>{
       const i=round(clamp(.5+angle*.5/o.angle)*(views.length-1))
       return views[i]?.naturalWidth?views[i]:views.find(p=>p?.naturalWidth)
     }
     const floor=stops(ctx.createLinearGradient(0,h*.073,0,h),[[0,paper],[.387,mix(paper,c(2),k*.272)],[.74,mix(paper,c(0),.296)],[1,paper]])
     if(!o.cutout)rect(0,0,w,h,floor)
     // Inventory mode displays an exact count. The view backs off far enough to
     // keep even the last corner in the frame, including on narrow artboards.
     if(o.inventory>0){
       const count=o.inventory
       const gapX=o.step
       const gapY=o.aisle*(.58+o.lift*.32)
       let columns=1,best=0
       for(let cols=1;cols<=min(count,o.lanes);cols++){
         const n=ceil(count/cols)
         const fit=min(w/((cols-1)*gapX+1.17),h/((n-1)*gapY+1.12))
         const rank=fit*(1-(cols*n-count)/count*.26)
         if(rank>best){columns=cols;best=rank}
       }
       const span=ceil(count/columns),mid=(span-1)*.5
       const full=min(w/((columns-1)*gapX+1.12),h/((span-1)*gapY+1.04))
       const nearest=min(w,h)*(o.nearScale||min(1.48,.9+o.distance*.122))
       const size=exp(lerp(log(nearest),log(full),k))
       const drift=(y-.5)*a*(1-k)*.08
       const pivot=Math.floor((columns-1)*.5)
       for(let j=span-1;j>=0;j--){
         const n=min(columns,count-j*columns)
         const perspective=1-.12*j/max(1,span-1)
         const A=size*perspective
         const cy=h*.5+size*((k*mid-j)*gapY+drift)
         if(cy<-.55*A||cy>h+.55*A)continue
         const shade=lerp(1,exp(-o.falloff*.58*j/max(1,span-1)),k)
         for(let i=0;i<n;i++){
           const lane=i-lerp(pivot,(n-1)*.5,k)
           const px=w*.5+A*gapX*lane
           if(px<-.53*A||px>w+.53*A)continue
           const ax=clamp(-lane/max(1,(columns-1)*.5),-1,1)*o.angle
           const im=(j===0&&i===pivot&&cover?.naturalWidth)?cover:imageAt(ax)
           const visible=(j===0&&i===pivot)?1:smooth(0,.274,k)
           ctx.save();ctx.globalAlpha=shade*visible
           if(o.contact>0)shadow(px,cy+A*o.contact,A*.565,A*o.contact*.53,rgba('#000000',.51*(cover?smooth(0,.35,k):1)))
           if(im?.naturalWidth)show(im,px-A*.5,cy-A*.5,A,A,'contain')
           ctx.restore()
         }
       }
       if(!o.cutout)dither(ctx,w,h,o.grain,o.seed)
       return
     }
     // Front aspect remains constant as camera distance changes.
     for(let j=o.rows-1;j>=0;j--){
       const Z=j*o.aisle,dist=z+Z*cos(pitch)
       const size=f/dist
       const cy=foot-(lift*Z+f*Z*sin(pitch))/dist
       if(cy<-.037*size)continue
       const light=exp(-Z*o.falloff)
       if(!j){
         ctx.save();ctx.globalAlpha=o.light
         const g=stops(ctx.createLinearGradient(0,cy-h*.195,0,cy+h*.188),[rgba(c(1),0),rgba(c(0),.47),rgba(c(1),0)])
         rect(0,cy-h*.195,w,h*.383,g);ctx.restore()
       }
       for(let i=0;i<o.lanes;i++){
         const lane=i-Math.floor(o.lanes*.5)
         const u=lane*o.step,px=X+size*u
         if(px<-.53*size||px>w+.53*size)continue
         const im=imageAt(atan2(-u,dist)),H=size*o.contact
         const fade=(.25+.75*light)*(j===0?1:smooth(0,.459,k))*smooth(-size*.3,h*.295,cy)
         ctx.save();ctx.globalAlpha=fade
         shadow(px,cy-H*.07,size*.654,H*.48,'#010103e1')
         if(im?.naturalWidth)show(im,px-size*.5,cy-H-size*.5,size,size,'contain')
         ctx.restore()
       }
     }
     if(!o.cutout)dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
