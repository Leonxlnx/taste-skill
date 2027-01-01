// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#0b090a",
  "ink": "#f3ede9",
  "colors": [
    "#e8ad62",
    "#a67f63"
  ],
  "title": "Camera detail",
  "weight": 529,
  "items": [
    {
      "src": "media/spots/camera-rig-0.webp",
      "name": "Self-timer",
      "detail": "DELAY LEVER",
      "x": 0.294,
      "y": 0.628
    },
    {
      "src": "media/spots/camera-rig-1.webp",
      "name": "Optics",
      "detail": "FRONT ELEMENT",
      "x": 0.597,
      "y": 0.652
    },
    {
      "src": "media/spots/camera-rig-2.webp",
      "name": "Viewfinder",
      "detail": "RANGE WINDOW",
      "x": 0.762,
      "y": 0.31
    },
    {
      "src": "media/spots/camera-rig-3.webp",
      "name": "Exposure",
      "detail": "SHUTTER DIAL",
      "x": 0.388,
      "y": 0.24
    }
  ],
  "selected": 1,
  "width": 0.627,
  "scale": 0.951,
  "y": 0.488,
  "light": 1.08,
  "duration": 0.387,
  "aspect": 1.38889,
  "grain": 0.077,
  "seed": 87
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
  const limits={"scale":[0.55,2.6,0.01],"seed":[0,4294967295,1],"grain":[0,1,0.01],"weight":[200,900,10],"selected":[0,14,1],"width":[0.28,0.783,0.005],"y":[0.27,0.68,0.005],"light":[0.47,1.87,0.005],"duration":[0.04,1.8,0.005],"aspect":[0.468,2.4,0.001]}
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
  const host=element('div',root,'view-a-traveling-highlight-across-the-parts-of-a-product')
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
    const scenes=values('items',15).map(s=>({...s,art:load(s)}))
    const panel=element('div',host,'light-strip')
    panel.setAttribute('role','group');panel.setAttribute('aria-label',o.title)
    panel.style.color=o.ink;panel.style.fontFamily=face
    panel.style.setProperty('--selected-color',c(0))
    let current=clamp(o.selected,0,scenes.length-1),index=current,prior=current,elapsed=1
    let W=1,H=1,X=0,Y=0
    const available=i=>!!scenes[i]?.art?.naturalWidth
    const failed=i=>!scenes[i].art||scenes[i].art.complete&&!available(i)
    function reveal(b){
     const left=b.offsetLeft-5,right=b.offsetLeft+b.offsetWidth+5
     if(left<panel.scrollLeft)panel.scrollLeft=left
     else if(right>panel.scrollLeft+panel.clientWidth)panel.scrollLeft=right-panel.clientWidth
    }
    function sync(){
     buttons.forEach((b,i)=>{
       const ready=available(i),selected=String(ready&&i===current)
       if(b.disabled===ready)b.disabled=!ready
       if(b.getAttribute('aria-pressed')!==selected)b.setAttribute('aria-pressed',selected)
     })
    }
    function choose(i){
     if(i===current||!available(i))return
     current=i;sync();reveal(buttons[i]);request()
    }
    const buttons=scenes.map((s,i)=>{
     const b=element('button',panel);b.type='button';b.textContent=s.name
     b.disabled=true;b.setAttribute('aria-pressed','false')
     on(b,'click',()=>choose(i))
     on(b,'focus',()=>reveal(b))
     on(b,'keydown',e=>{
       if(e.ctrlKey||e.altKey||e.metaKey)return
       const step={ArrowRight:1,ArrowLeft:-1,Home:1,End:-1}[e.key]
       if(!step)return
       e.preventDefault()
       let j=e.key==='Home'?0:e.key==='End'?scenes.length-1:i+step
       while(j>=0&&j<scenes.length&&!available(j))j+=step
       if(available(j)){choose(j);buttons[j].focus({preventScroll:true});reveal(buttons[j])}
     })
     return b
    })
    function move(e){
     const [x,y]=point(e)
     if(x<X||y<Y||x>X+W||y>Y+H)return
     let nearest=-1,d=.251
     scenes.forEach((s,i)=>{
       const delta=hypot((x-X)/W-num(s.x,.5),(y-Y)/H-num(s.y,.5))
       if(delta<d){nearest=i;d=delta}
     })
     if(nearest>=0)choose(nearest)
    }
    on(canvas,'pointermove',move);on(canvas,'pointerdown',move)
    const tile=element('canvas'),g=tile.getContext('2d',{willReadFrequently:true})
    const linear=Float32Array.from(range(256,i=>pow(i/255,2.2)))
    const srgb=Uint8ClampedArray.from(range(8193,i=>255*pow(i/8192,.454545)))
    const cache=new Map()
    let output,stamp=''
    function pixels(s,W,H){
     if(!s.art?.naturalWidth)return null
     if(W!==tile.width||H!==tile.height||!output){
       cache.clear();tile.width=W;tile.height=H
       output=g.createImageData(W,H);stamp=''
     }
     if(!cache.has(s)){
       g.clearRect(0,0,W,H);show(s.art,0,0,W,H,'contain',.5,.5,g)
       cache.set(s,g.getImageData(0,0,W,H).data)
       if(cache.size>3)cache.delete(cache.keys().next().value)
     }
     return cache.get(s)
    }
    function light(W,H,k){
     const a=pixels(scenes[prior],W,H),b=pixels(scenes[index],W,H)
     if(!a&&!b)return false
     const key=prior+'-'+index+'-'+k
     if(key===stamp)return true
     const A=a||b,B=b||a,P=output.data,gain=8192*o.light
     for(let j=0;j<A.length;j+=4){
       const u=(1-k)*A[j+3],v=k*B[j+3],alpha=u+v
       if(alpha>0){
         for(let q=j;q<j+3;q++)P[q]=srgb[min(8192,round(gain*(u*linear[A[q]]+v*linear[B[q]])/alpha))]
       }
       P[j+3]=alpha
     }
     g.putImageData(output,0,0);stamp=key
     return true
    }
    return(w,h,t,dt,ratio)=>{
     const thin=w<602||w<h*1.35
     panel.style.fontSize=clamp(w/57,10.5,17)+'px'
     panel.style.justifyContent=panel.scrollWidth>panel.clientWidth+1?'flex-start':'center'
     const dh=h*(thin?.659:.84)
     W=min(w*(thin?.869:o.width),dh*o.aspect)*o.scale
     H=W/o.aspect
     X=(w-W)*.5;Y=(thin?h*.436:h*o.y)-H*.5
     if(failed(current)){
       const fallback=scenes.findIndex((s,i)=>available(i))
       if(fallback>=0){current=index=prior=fallback;elapsed=1;reveal(buttons[current])}
     }
     sync()
     if(!available(current)){
       rect(0,0,w,h,paper)
       if(scenes.every((s,i)=>failed(i))){
         panel.setAttribute('aria-label',o.title+' · No images available')
         cap('No images available',w*.5,h*.5,max(10,w*.022),o.ink,'center',w*.84)
       }
       return
     }
     if(current!==index){
       prior=available(index)?index:current;index=current;elapsed=prior===index?1:0
     }
     elapsed=reduced?1:min(1,elapsed+dt/o.duration)
     const k=smooth(0,1,elapsed)
     if(k<1)animate()
     rect(0,0,w,h,paper)
     const s=scenes[k<.5?prior:index]
     const q=min(1.7,ratio,936/W),W1=max(1,round(W*q)),H1=max(1,round(H*q))
     if(light(W1,H1,k))ctx.drawImage(tile,X,Y,W,H)
     const right=num(s.x,.5)>.5
     const ax=X+W*clamp(num(s.x,.5)),ay=Y+H*clamp(num(s.y,.5))
     const py=clamp(ay,h*.236,h*.696)
     const size=clamp(w*.029,13,51),gutter=max(1,(w-W)*.5)
     ctx.save();ctx.globalAlpha=smooth(0,.438,abs(k-.5))
     const L=right?X+W*1.022:X-W*.022,align=right?'left':'right'
     if(!thin&&gutter>.107*w){
       line(ax,ay,L,py,rgba(c(1),.719),.873)
       circle(ctx,ax,ay,2.386,c(0))
       txt(s.name,L,py-size*.734,size,o.ink,o.weight,align,gutter*.789)
       cap(s.detail,L,py+size*.7,max(9.55,size*.348),c(0),align,gutter*.789)
     }else cap(s.detail,w*.5,h*.767,max(9,w*.026),c(0),'center',w*.72)
     ctx.restore();dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
