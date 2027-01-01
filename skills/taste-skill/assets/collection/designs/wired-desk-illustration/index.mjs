// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "colors": [
    "#ea6b52",
    "#7089db",
    "#ffbc47"
  ],
  "ink": "#272635",
  "paper": "#f8f6ef",
  "lead": 1.021,
  "wash": 0.754,
  "first": 1,
  "stroke": 0.0108,
  "scale": 0.941,
  "seed": 729,
  "grain": 0.252,
  "pulse": 0.7,
  "speed": 0.217,
  "items": [
    {
      "name": "Rhythm",
      "src": "media/racks/console-9.webp",
      "x": 0.397,
      "y": 0.628,
      "size": 0.572,
      "angle": -6
    },
    {
      "name": "Monitor",
      "src": "media/racks/console-8.webp",
      "x": 0.634,
      "y": 0.276,
      "size": 0.486,
      "angle": 9
    },
    {
      "name": "Trim",
      "src": "media/dial/knob.webp",
      "x": 0.208,
      "y": 0.237,
      "size": 0.218,
      "angle": 47
    }
  ],
  "wires": [
    {
      "from": 0,
      "to": 1,
      "plug": 0.28,
      "port": 0.24,
      "path": [
        {
          "x": 0.538,
          "y": 0.953
        },
        {
          "x": 0.819,
          "y": 0.885
        },
        {
          "x": 0.961,
          "y": 0.612
        },
        {
          "x": 0.899,
          "y": 0.317
        },
        {
          "x": 0.817,
          "y": 0.732
        },
        {
          "x": 0.696,
          "y": 0.685
        }
      ]
    },
    {
      "from": 1,
      "to": 2,
      "plug": -0.172,
      "port": 0,
      "path": [
        {
          "x": 0.44,
          "y": 0.552
        },
        {
          "x": 0.355,
          "y": 0.246
        },
        {
          "x": 0.413,
          "y": 0.083
        },
        {
          "x": 0.529,
          "y": 0.243
        },
        {
          "x": 0.338,
          "y": 0.438
        }
      ]
    },
    {
      "from": 0,
      "to": -1,
      "plug": -0.296,
      "port": 0,
      "path": [
        {
          "x": 0.207,
          "y": 0.981
        },
        {
          "x": 0.048,
          "y": 0.778
        },
        {
          "x": 0.066,
          "y": 0.42
        },
        {
          "x": 0.133,
          "y": 0.636
        },
        {
          "x": 0.085,
          "y": 0.76
        },
        {
          "x": 0.04,
          "y": 0.93
        }
      ]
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
function noise(seed){
  const samples=new Float32Array(65536),pick=random(seed)
  for(let i=0;i<samples.length;i++)samples[i]=pick()
  const at=(x,y)=>samples[((y&255)<<8)+(x&255)]
  return (x,y)=>{
    const i=floor(x),j=floor(y),u=x-i,v=y-j
    const a=u*u*(3-2*u),b=v*v*(3-2*v)
    return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b)
  }
}
// Draw a dry outline and a separate wash from a photographed or rendered object.
function lineStudio(doc){
 const cache=new WeakMap()
 return (art,ink,base,tint,pressure=.8,wash=.71,width=930)=>{
   if(!art?.naturalWidth)return null
   const key=ink+base+tint+pressure+wash+width
   let entries=cache.get(art)
   if(!entries){entries=new Map();cache.set(art,entries)}
   if(entries.has(key))return entries.get(key)
   const g=doc.createElement('canvas'),s=min(width,art.naturalWidth),h=max(1,round(s*art.naturalHeight/art.naturalWidth))
   g.width=s;g.height=h
   const p=g.getContext('2d',{willReadFrequently:true})
   p.drawImage(art,0,0,s,h)
   const pixels=p.getImageData(0,0,s,h),buf=pixels.data
   const level=new Float32Array(s*h)
   for(let i=0;i<level.length;i++){
     const a=buf[i*4+3]/255
     level[i]=a*(buf[i*4]*.213+buf[i*4+1]*.715+buf[i*4+2]*.072)/255+(1-a)
   }
   const dark=rgb(ink),color=rgb(tint),paper=rgb(base),rng=random(20148),n=noise(389)
   const gap=max(1,round(s/408))
   for(let y=0;y<h;y++)for(let x=0;x<s;x++){
     const i=y*s+x,k=4*i
     const e=gap
     let dx=level[i+e]-level[i-e],dy=level[i+e*s]-level[i-e*s]
     const edge=clamp(sqrt(dx*dx+dy*dy)||0)*.81+(.248*(1-level[i]))
     const skip=rng(),weight=clamp((edge*2.13+(skip-.58)*.354)*pressure)
     const water=wash*clamp(.171+(1-level[i])*.617+n(x*.031,y*.031)*.334-.127*skip)
     if(!buf[k+3])continue
     for(let q=0;q<3;q++)buf[k+q]=lerp(lerp(paper[q],color[q],water),dark[q],weight)
   }
   p.putImageData(pixels,0,0)
   entries.set(key,g)
   return g
 }
}
// Resample Catmull–Rom knots at equal distances in the destination rectangle.
function spline(points,w,h,step=3,tension=1){
 const xy=points.filter(v=>Number.isFinite(v?.x)&&Number.isFinite(v?.y)).map(({x,y})=>[clamp(x,-3,4)*w,clamp(y,-3,4)*h])
 if(xy.length<2)return []
 const curve=[],smooth=(p,q,r,s,t)=>{
   const m=.5*tension*(r-p),n=.5*tension*(s-q)
   return q+t*(m+t*(3*(r-q)-2*m-n+t*(m+n-2*(r-q))))
 }
 let x=0,y=0,d=0
 for(let i=0;i<xy.length-1;i++){
   const a=xy[max(0,i-1)],b=xy[i],c=xy[i+1],e=xy[min(i+2,xy.length-1)]
   for(let j=0;j<=96;j++){
     if(i&&j===0)continue
     const u=smooth(a[0],b[0],c[0],e[0],j/96),v=smooth(a[1],b[1],c[1],e[1],j/96)
     if(curve.length)d+=hypot(x-u,y-v)
     curve.push({x:u,y:v,d});x=u;y=v
   }
 }
 const count=clamp(ceil(d/step),2,2000)
 let cursor=0
 const samples=range(count+1,i=>{
   const dist=i*d/count
   while(cursor<curve.length-2&&curve[cursor+1].d<dist)cursor++
   const a=curve[cursor],b=curve[cursor+1],t=(dist-a.d)/max(.0001,b.d-a.d)
   return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),d:dist,t:i/count}
 })
 for(let i=0;i<samples.length;i++){
   const a=samples[max(0,i-1)],b=samples[min(count,i+1)]
   const dx=b.x-a.x,dy=b.y-a.y,len=max(.001,hypot(dx,dy))
   Object.assign(samples[i],{nx:-dy/len,ny:dx/len,heading:atan2(dy,dx)})
 }
 return samples
}
function lineAt(samples,k){
 const t=clamp(k)*(samples.length-1),a=samples[floor(t)],b=samples[ceil(t)],f=fract(t)
 const nx=lerp(a.nx,b.nx,f),ny=lerp(a.ny,b.ny,f)
 return {x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),nx,ny,heading:atan2(-nx,ny)}
}
function strokeBand(g,points,amount=1){
 g.beginPath()
 for(let k=0;k<points.length;k++){
   const p=points[k],f=p.radius*amount
   g.lineTo(p.x+p.nx*f,p.y+p.ny*f)
 }
 for(let k=points.length-1;k>=0;k--){
   const p=points[k],f=points[k].radius*amount
   g.lineTo(p.x-p.nx*f,p.y-p.ny*f)
 }
 g.closePath()
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"lead":[0.1,2,0.005],"wash":[0,1.3,0.005],"first":[1,14,1],"stroke":[0.001,0.03,0.0002],"pulse":[0,1,0.005]}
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
  const host=element('div',root,'view-wired-desk-illustration')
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
    const draw=lineStudio(doc)
    const items=values('items',14).map((s,i)=>({...s,i,art:load(s)}))
    const wires=values('wires',22)
    let boxes=[]
    const chosen=cursor(items.length,o.first-1,(x,y)=>boxes.find(b=>abs(x-b.x)<b.r&&abs(y-b.y)<b.h)?.i??-1,i=>items[i].name,{name:'Equipment channel'})
    return(w,h,t,dt,ratio)=>{
     rect(0,0,w,h,paper)
     const D=min(w,h*1.692)*o.scale,H=D/1.692,x0=(w-D)*.5,y0=(h-H)*.5
     boxes=items.map((s,i)=>{
       const x=x0+D*num(s.x),y=y0+H*num(s.y),r=clamp(num(s.size),.08,1.2)*D*.5
       return {x,y,r,h:i===2?r:r*.577,i,rotation:rad*num(s.angle),item:s}
     })
     for(const [i,s] of wires.entries()){
       const port=(ix,u)=>{
          if(ix<0||!boxes[round(ix)])return null
          const {x,y,r,rotation,h:half}=boxes[round(ix)]
          return {x:(x+u*r*2*cos(rotation)-sin(rotation)*half*.773)/w,y:(y+u*r*2*sin(rotation)+cos(rotation)*half*.773)/h}
       }
       const from=port(num(s.from),num(s.plug)),to=port(num(s.to),num(s.port))
       const path=spline([from,...(Array.isArray(s.path)?s.path:[]).map(u=>({x:(x0+D*num(u.x))/w,y:(y0+H*num(u.y))/h})),to].filter(Boolean),w,h,2,1.28)
       if(!path.length)continue
       const active=[num(s.from),num(s.to)].includes(chosen())
       const thick=max(1.6,D*o.stroke)
       const pen=active?o.ink:mix(paper,o.ink,.705)
       ctx.beginPath();for(const p of path)ctx.lineTo(p.x,p.y)
       ink(pen,thick);ink(paper,thick*.794)
       if(active){
          const f=fract(t+i*.128)
          ctx.beginPath()
          for(const p of path)if(fract(f-p.t)<.333*o.pulse){
            if(p.t<.01||fract(f-p.t)>.333*o.pulse-.019)ctx.moveTo(p.x,p.y)
            ctx.lineTo(p.x,p.y)
          }
          ink(c(chosen()),thick*.654)
       }
       if(!to){
         const u=path.at(-1),E=thick
         ctx.save();ctx.translate(u.x,u.y);ctx.rotate(u.heading)
         rect(0,-E*.78,E*3.1,E*1.56,pen,E*.24)
         rect(E*3.12,-E*.379,E*1.714,E*.759,c(2),E*.29,pen,E*.141)
         for(let j=0;j<4;j++)line(E*(.46+j*.42),-E*.68,E*(.46+j*.42),E*.68,paper,E*.094)
         ctx.restore()
       }
     }
     for(const b of boxes){
        const s=b.item,art=draw(s.art,o.ink,paper,c(b.i),o.lead,o.wash,826)
        if(!art)continue
        ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.rotation)
        const H=b.r*art.height/art.width
        ctx.drawImage(art,-b.r,-H,b.r*2,H*2)
        ctx.restore()
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
