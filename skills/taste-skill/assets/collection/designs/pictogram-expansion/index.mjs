// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Honeybee",
      "src": "media/fluent-garden/honeybee.png",
      "productImage": "media/blossoms/honeybee.png"
    },
    {
      "name": "Lady beetle",
      "src": "media/fluent-garden/lady-beetle.png",
      "productImage": "media/blossoms/lady-beetle.png"
    },
    {
      "name": "Herb",
      "src": "media/fluent-garden/herb.png",
      "productImage": "media/blossoms/herb.png"
    },
    {
      "name": "Seedling",
      "src": "media/fluent-garden/seedling.png",
      "productImage": "media/blossoms/seedling.png"
    },
    {
      "name": "Butterfly",
      "src": "media/fluent-garden/butterfly.png",
      "productImage": "media/blossoms/butterfly.png"
    },
    {
      "name": "Tulip",
      "src": "media/fluent-garden/tulip.png",
      "productImage": "media/blossoms/tulip.png"
    },
    {
      "name": "Droplet",
      "src": "media/fluent-garden/droplet.png",
      "productImage": "media/blossoms/droplet.png"
    },
    {
      "name": "Mushroom",
      "src": "media/fluent-garden/mushroom.png",
      "productImage": "media/blossoms/mushroom.png"
    },
    {
      "name": "Sunflower",
      "src": "media/fluent-garden/sunflower.png",
      "productImage": "media/blossoms/sunflower.png"
    },
    {
      "name": "Blossom",
      "src": "media/fluent-garden/blossom.png",
      "productImage": "media/blossoms/blossom.png"
    },
    {
      "name": "Strawberry",
      "src": "media/fluent-garden/strawberry.png",
      "productImage": "media/blossoms/strawberry.png"
    },
    {
      "name": "Cherry blossom",
      "src": "media/fluent-garden/cherry-blossom.png",
      "productImage": "media/blossoms/cherry-blossom.png"
    }
  ],
  "paper": "#f4f4f0",
  "ink": "#182d26",
  "colors": [
    "#ffffff",
    "#edeae2",
    "#a19582"
  ],
  "first": 5,
  "columns": 4,
  "side": 0.67,
  "scale": 1,
  "depth": 2,
  "contrast": 0.131,
  "projection": 0.218,
  "lag": 0.33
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
  const limits={"scale":[0.55,2.6,0.01],"columns":[1,8,1],"first":[1,30,1],"side":[0.38,0.943,0.005],"depth":[0,5,1],"contrast":[0,0.51,0.002],"projection":[0,0.97,0.002],"lag":[0,0.8,0.01]}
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
  const host=element('div',root,'view-pictogram-expansion')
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
    function cursor(size,initial,hit,label,options={}){
      let active=clamp(round(initial),0,size-1)
      const announce=()=>{
        host.setAttribute('aria-valuenow',String(active+1))
        host.setAttribute('aria-valuetext',label(active))
        options.changed?.(active)
        request()
      }
      const jump=i=>{
        const v=clamp(round(i),0,size-1)
        if(Number.isFinite(v)&&v!==active){active=v;announce()}
      }
      host.tabIndex=0
      host.style.touchAction=options.touch||'pan-y'
      host.setAttribute('role','slider')
      host.setAttribute('aria-label',options.name||'Choose a value')
      host.setAttribute('aria-valuemin','1')
      host.setAttribute('aria-valuemax',String(size))
      const use=e=>{
        const i=hit(...point(e))
        host.style.cursor=i>=0?'pointer':''
        if(i>=0)jump(i)
      }
      on(host,'pointermove',ev=>{if(!options.click||ev.buttons===1)use(ev)})
      on(host,'pointerdown',ev=>{if(ev.button===0)use(ev)})
      on(host,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        const keys={Home:0,End:size-1,ArrowRight:active+1,ArrowLeft:active-1,ArrowDown:active-1,ArrowUp:active+1}
        if(Object.hasOwn(keys,e.key)){e.preventDefault();jump(keys[e.key])}
      })
      announce()
      return Object.assign(()=>active,{jump})
    }
    const items=values('items',30).map((s,i)=>({...s,i,art:load(s),model:load(s.productImage)}))
    let slots=[],elapsed=1,now=clamp(o.first-1,0,items.length-1)
    const pick=cursor(items.length,now,(x,y)=>slots.find(s=>abs(s.x-x)<s.r&&abs(s.y-y)<s.r)?.i??-1,i=>items[i].name,{name:'Open an icon',changed:i=>{if(now!==i){now=i;elapsed=0}}})
    return(w,h,t,dt,ratio)=>{
     elapsed=reduced||o.lag===0?1:min(1,elapsed+max(.012,dt)/o.lag)
     if(elapsed<1)animate()
     const v=smooth(0,1,elapsed)
     const phone=w<1.17*h,side=min(w,h),D=side*o.scale
     const count=items.length,cols=min(count,o.columns),rows=ceil(count/cols)
     const s=phone?min(h*.331/rows,w*.84/cols):min(w*.307/cols,h*.773/rows)
     const d=phone?min(h*.389,D*.551)*o.side/.67:min(w*.345,D*o.side)
     const X=phone?w*.53:w*.727,Y=phone?h*.701:h*.497
     const gx=phone?w*.5:w*.219,gy=phone?h*.213:h*.5
     slots=items.map((s0,i)=>({i,r:s*.5,x:gx+(i%cols-(min(cols,count-floor(i/cols)*cols)-1)*.5)*s,y:gy+(floor(i/cols)-(rows-1)*.5)*s}))
     const head=slots[pick()]
     rect(0,0,w,h,paper)
     const from=[head.x,head.y],tape=stops(ctx.createLinearGradient(...from,X,Y),[rgba(c(2),0),rgba(c(2),o.projection*.656),rgba(c(2),o.projection)])
     const n=phone?[1,0]:[0,1],add=(p,k)=>p.map((x,i)=>x+k*n[i])
     poly([add(from,-s*.237),add([X,Y],-d*.431),add([X,Y],d*.431),add(from,s*.237)],tape)
     for(const q of slots){
       const f=q.i===pick(),r=s*(f?.617:.486)
       ctx.save();ctx.globalAlpha=f?1:o.contrast
       const img=items[q.i].art
       show(img,q.x-r/2,q.y-r/2,r,r,'contain')
       if(!img?.naturalWidth)circle(ctx,q.x,q.y,r*.34,o.ink)
       ctx.restore()
     }
     for(let j=o.depth;j>=0;j--){
       const x=X-d*.074*j,y=Y+d*.026*j
       ctx.save();ctx.translate(x,y);ctx.rotate(-.048+j*.026)
       ctx.shadowColor=rgba(c(2),.284);ctx.shadowBlur=d*ratio*.077;ctx.shadowOffsetX=-.026*d*ratio;ctx.shadowOffsetY=.041*d*ratio
       rect(-d*.5,-d*.5,d,d,c(1),d*.168)
       ctx.shadowColor='transparent'
       rect(-d*.499,-d*.513,d,d,stops(ctx.createLinearGradient(d*.3,-d*.6,-d*.43,d*.61),[c(0),j?c(1):mix(c(0),paper,.63)]),d*.164,rgba('#ffffff',.721),d*.004)
       ctx.restore()
     }
     const q=items[pick()],r=d*lerp(.56,.793,v)
     ctx.save();ctx.translate(X,Y+d*(.066*(1-v)-.031));ctx.rotate(.041*(1-v))
     ctx.shadowBlur=d*.043*ratio;ctx.shadowOffsetY=d*.062*ratio;ctx.shadowColor=rgba(o.ink,.294)
     show(q.model?.naturalWidth?q.model:q.art,-r/2,-r/2,r,r,'contain')
     ctx.restore()
    }
  }
}
