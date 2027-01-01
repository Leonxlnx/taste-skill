// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/scenes/dawn.webp",
  "depth": {
    "src": ""
  },
  "alt": "Sunlit treetops breaking through morning fog",
  "paper": "#bfada0",
  "focusX": 0.54,
  "focusY": 0.48,
  "pivotX": 0.594,
  "pivotY": 0.598,
  "radius": 0.202,
  "decay": 1.75,
  "twist": 2.13,
  "haze": 0.052,
  "protectSky": 0.31,
  "overscan": 1.068,
  "grain": 0.19,
  "seed": 42,
  "drift": true,
  "speed": 0.61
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
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"pivotX":[0,1,0.005],"pivotY":[0,1,0.005],"radius":[0.052,0.432,0.001],"decay":[0.2,6,0.05],"twist":[-5,5,0.01],"haze":[0,0.67,0.01],"protectSky":[0,0.81,0.005],"overscan":[1,1.8,0.005]}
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
  const host=element('div',root,'view-a-local-eddy-in-a-misty-photograph')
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
    const images=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(images.has(src))return images.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     images.set(src,picture)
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
    const source=load(o.image),depth=load(o.depth)
    description(o.alt)
    const plate=element('canvas'),g=plate.getContext('2d',{willReadFrequently:true}),patch=element('canvas'),pc=patch.getContext('2d')
    let last='',pixels,mask,nx=0,ny=0,center=null,target=null,amplitude=0,wait=0
    on(host,'pointermove',ev=>{
     const [x,y]=point(ev)
     const p=[x/w,y/h]
     amplitude=min(1.38,amplitude+.19+(target?hypot(p[0]-target[0],p[1]-target[1])*10:.47))
     target=p;if(!center)center=p.slice()
     wait=.83;request()
    })
    on(host,'pointerleave',()=>{wait=0;if(!speed()){amplitude=0;target=null}request()})
    function rebuild(w,h,ratio){
     const r=min(ratio,sqrt((speed()?1140000:3000000)/(w*h)))
     nx=plate.width=max(1,round(w*r));ny=plate.height=max(1,round(h*r))
     function read(img){
       const k=o.overscan
       show(img,-nx*(k-1)*.5,-ny*(k-1)*.5,nx*k,ny*k,'cover',o.focusX,o.focusY,g)
       return g.getImageData(0,0,nx,ny).data
     }
     mask=depth?.naturalWidth?read(depth):null
     pixels=read(source)
    }
    return(w,h,t,dt,ratio)=>{
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
     if(!source?.naturalWidth)return
     const k=[w,h,ratio,depth?.naturalWidth||0,!!speed()].join()
     if(last!==k){rebuild(w,h,ratio);last=k}
     ctx.drawImage(plate,0,0,w,h)
     if(speed()){
       wait-=dt
       amplitude*=exp(-dt*2.7/o.decay)
       if(wait<0&&amplitude<.014){target=null;center=null;amplitude=0}
     }
     const auto=o.drift?(1-smooth(.011,.29,amplitude))*(.51+.49*cos(t*1.1)):0
     const f=amplitude+auto
     if(f>.007){
       if(target){
         const u=speed()?1-exp(-max(.011,dt)*13):1
         center[0]=lerp(center[0],target[0],u);center[1]=lerp(center[1],target[1],u)
       }
       const ax=o.pivotX+.096*sin(t*.71),ay=o.pivotY+.057*sin(t*.82)
       const cx=((center?.[0]??0)*amplitude+ax*auto)/f*nx,cy=((center?.[1]??0)*amplitude+ay*auto)/f*ny
       const r=min(nx,ny)*o.radius
       const x0=max(0,floor(cx-r)),y0=max(0,floor(cy-r))
       const sw=min(nx-x0,ceil(2*r+2)),sh=min(ny-y0,ceil(2*r+2))
       if(sw>0&&sh>0){
         if(patch.width!==sw||patch.height!==sh){patch.width=sw;patch.height=sh}
         const pix=pc.createImageData(sw,sh),out=pix.data
         const lut=range(258,j=>{const a=o.twist*f*pow(max(0,1-j/256),3.7);return[cos(a),sin(a)]})
         for(let j=0;j<sh;j++)for(let i=0;i<sw;i++){
           const x=i+x0,y=j+y0,u=x-cx,v=y-cy,d=(u*u+v*v)/(r*r)
           if(d>=.975)continue
           const id=(j*sw+i)*4
           const protect=mask?mask[(y*nx+x)*4]/255:smooth(o.protectSky-.15,o.protectSky+.18,y/ny)
           const pos=256*d,j0=floor(pos),a=lut[j0],b=lut[j0+1]
           const k=lerp(a[0],b[0],fract(pos)),s=lerp(a[1],b[1],fract(pos))
           const xx=clamp(x+protect*((k-1)*u-s*v),0,max(0,nx-1.001))
           const yy=clamp(y+protect*(s*u+(k-1)*v),0,max(0,ny-1.001))
           const l=floor(xx),m=floor(yy),idx=(m*nx+l)*4
           for(let ch=0;ch<3;ch++){
             const id0=idx+ch,id1=id0+nx*4
             out[id+ch]=lerp(lerp(pixels[id0],pixels[id0+4],xx-l),lerp(pixels[id1],pixels[id1+4],xx-l),yy-m)
           }
           out[id+3]=255*smooth(.976,.86,d)
         }
         pc.putImageData(pix,0,0)
         ctx.drawImage(patch,x0*w/nx,y0*h/ny,sw*w/nx,sh*h/ny)
       }
     }
     ctx.fillStyle=rgba(o.paper,o.haze);ctx.fillRect(0,0,w,h);dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
