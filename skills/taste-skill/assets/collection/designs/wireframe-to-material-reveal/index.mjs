// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/form/flight.webp",
  "zoom": 1.034,
  "focusX": 0.5,
  "focusY": 0.536,
  "pointerX": 0.546,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "From contours to finished material",
  "paper": "#15161a",
  "colors": [
    "#e9ffd9",
    "#77827e",
    "#aecef0"
  ],
  "wireImage": "",
  "weight": 1.12,
  "cutoff": 62,
  "columns": 23,
  "fragments": 0.233,
  "layers": 0.546,
  "tilt": 0.24,
  "seed": 863,
  "grain": 0.077,
  "speed": 0.337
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
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"zoom":[1,3.8,0.01],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"weight":[0.33,3,0.01],"cutoff":[4,310,1],"columns":[8,61,1],"fragments":[0.016,0.59,0.001],"layers":[0.01,0.92,0.01],"tilt":[-0.74,0.74,0.01]}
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
  const host=element('div',root,'view-wireframe-to-material-reveal')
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
    // Browsers can expose dimensions before the pixels are available.
    function decodedPixels(img) {
      let available=false
      const mark=()=>{if(alive&&img.complete&&img.naturalWidth&&img.naturalHeight){available=true;request()}}
      if(img) {
        if(typeof img.decode==='function')img.decode().then(mark,()=>{if(img.complete)mark();else if(alive)on(img,'load',mark,{once:true})})
        else if(img.complete)mark()
        else on(img,'load',mark,{once:true})
      }
      return ()=>available
    }

    function frame(art,maxPixels=1700000,dim={}) {
     let key='',tile=null
     const ready=decodedPixels(art)
     return (W=w,H=h,zoom=o.zoom||1,x=o.focusX??.5,y=o.focusY??.5)=>{
       if(!ready())return null
       const r=min(ratio,sqrt(maxPixels/max(1,W*H))),iw=max(1,round(W*r)),ih=max(1,round(H*r))
       const next=[iw,ih,zoom,x,y].join('/')
       if(next===key)return tile
       if(!tile)tile=element('canvas')
       tile.width=iw;tile.height=ih
       const p=tile.getContext('2d',{willReadFrequently:!!dim.read})
       p.imageSmoothingQuality='high'
       if(dim.filter)p.filter=dim.filter
       show(art,(1-zoom)*iw*x,(1-zoom)*ih*y,iw*zoom,ih*zoom,'cover',x,y,p)
       if(dim.filter)p.filter='none'
       if(dim.finish)dim.finish(p,iw,ih)
       key=next
       return tile
     }
    }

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
     if(on)root.dispatchEvent(new win.CustomEvent('material:change',{detail:{fraction:aim[0]}}))
    }
    on(root,'material:seek',event=>{
     const t=event.detail?.fraction
     if(!Number.isFinite(t))return
     aim[0]=clamp(t);aim[1]=initial[1];engaged=1
     if(o.follow)announce()
     request()
    })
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
    // Cache a single registered source for each crop. Changing a viewport replaces the crop.
    // The knob is also the resting phase used by a reduced-motion or paused view.

    function linework(source,edge,aspect){
     const target=element('canvas')
     target.width=source.width;target.height=source.height
     const p=target.getContext('2d',{willReadFrequently:true})
     if(edge?.naturalWidth){
       p.fillStyle=paper;p.fillRect(0,0,target.width,target.height)
       show(edge,(1-o.zoom)*o.focusX*target.width,(1-o.zoom)*o.focusY*target.height,target.width*o.zoom,target.height*o.zoom,'cover',o.focusX,o.focusY,p)
       return target
     }
     p.drawImage(source,0,0)
     const W=target.width,H=target.height
     const im=p.getImageData(0,0,W,H),d=im.data
     const L=new Float32Array(W*H),r=rgb(paper),g=rgb(c(0))
     for(let i=0;i<L.length;i++)L[i]=d[4*i]*.328+d[4*i+1]*.537+d[4*i+2]*.135
     const s=max(1,round(o.weight*max(W,H)/884))
     for(let y=0;y<H;y++)for(let x=0;x<W;x++){
       const k=y*W+x,left=max(0,x-s),right=min(W-1,x+s),top=max(0,y-s)*W,bottom=min(H-1,y+s)*W
       const a=L[top+left],b=L[top+right],p=L[bottom+left],q=L[bottom+right]
       const u=b+q-a-p+2*(L[y*W+right]-L[y*W+left])
       const v=p+q-a-b+2*(L[bottom+x]-L[top+x])
       const m=clamp((sqrt(u*u+v*v)-o.cutoff)/144)
       for(let j=0;j<3;j++)d[4*k+j]=lerp(r[j],g[j],m)
     }
     p.putImageData(im,0,0);return target
    }
    const base=frame(art,1500000),outline=load(o.wireImage)
    let key='',lines
    return(w,h,t,dt,ratio)=>{
     const [v,y]=through(t,dt),original=base(w,h)
     rect(0,0,w,h,paper);if(!original)return
     const mark=[original.width,original.height,outline?.naturalWidth||0].join('/')
     if(key!==mark){key=mark;lines=linework(original,outline)}
     const cell=max(w,h)/o.columns,M=ceil(w/cell),N=ceil(h/cell)
     const tilt=o.tilt+(y-.5)*.49,D=.5*(1+abs(tilt))+o.fragments*.57
     const mask=(x,y)=>(x-.5)+(y-.5)*tilt
     const rand=random(o.seed)
     ctx.drawImage(lines,0,0,w,h)
     const chips=[]
     ctx.save();ctx.beginPath()
     for(let j=0;j<N;j++)for(let i=0;i<M;i++){
       const x=i*cell,p=j*cell
       const k=(v-.5)*2*D+mask((i+.5)/M,(j+.5)/N)-(rand()-.5)*o.fragments
       if(k>.081*o.fragments)ctx.rect(x-.3,p-.3,cell+.61,cell+.61)
       else if(k>-.437*o.fragments)chips.push([x,p,fract((i+217)*(j+68)*.276)])
     }
     ctx.clip();ctx.drawImage(original,0,0,w,h);ctx.restore()
     for(const [x,p,n]of chips){
       rect(x,p,cell+.19,cell+.19,rgba(c(n>.68?1:2),o.layers*(.37+n*.7)))
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
