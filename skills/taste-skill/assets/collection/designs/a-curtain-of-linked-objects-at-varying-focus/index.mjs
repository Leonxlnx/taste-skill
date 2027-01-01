// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#d8e0de",
  "colors": [
    "#69947b",
    "#afc486",
    "#e7d891",
    "#d9dfc5",
    "#eff8ef"
  ],
  "image": "",
  "strands": 18,
  "modules": 5,
  "pitch": 0.018,
  "bend": 0.068,
  "link": 0.55,
  "depth": 0.44,
  "focus": 2,
  "guard": 0.17,
  "seed": 440,
  "scale": 1,
  "strength": 0.94,
  "speed": 0.42,
  "grain": 0.093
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"strands":[4,41,1],"modules":[1,9,1],"pitch":[0.009,0.057,0.001],"bend":[0.01,0.15,0.001],"link":[0,1.3,0.01],"depth":[0,1.2,0.01],"focus":[1,4,1],"guard":[0,0.48,0.005]}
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
  const host=element('div',root,'view-a-curtain-of-linked-objects-at-varying-focus')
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
    const dye=colors(o,defaults),r=random(o.seed)
    const img=load(o.image)
    const plate=element('canvas'),g=plate.getContext('2d')
    const strings=range(o.strands,i=>{
     const z=i%4
     const x=(i+.28+.43*r())/o.strands
     return {x:x+Math.sign(x-.5)*o.guard*exp(-abs(x-.5)*4),z,phase:tau*r(),extent:r()*.66+.34,
     beads:range(o.modules,k=>({color:dye(floor(r()*4)),y:(k+r()*.45+.33)/o.modules,size:.029+.028*r()}))}
    })
    const tiles=new Map()
    function ball(color){
     if(tiles.has(color))return tiles.get(color)
     const tile=element('canvas');tile.width=tile.height=136
     const c=tile.getContext('2d')
     const face=c.createRadialGradient(41,32,1,71,70,75)
     circle(c,68,68,67,stops(face,[[0,mix(color,dye(4),.84)],[.21,mix(color,dye(4),.67)],[.64,color],[.9,mix(color,'#172d21',.47)],[1,mix(color,dye(4),.29)]]))
     tiles.set(color,tile);return tile
    }
    return(w,h,t,dt,ratio)=>{
     const s=min(w,h),r=min(ratio,sqrt((speed()?600000:2500000)/(w*h)))
     const width=round(w*r),height=round(h*r),pad=s*r*.14
     if(plate.width!==round(width+2*pad)||plate.height!==round(height+2*pad)){plate.width=round(width+2*pad);plate.height=round(height+2*pad)}
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
     for(let z=0;z<4;z++){
       const k=s*o.scale*(.34+.278*z)
       g.resetTransform();g.clearRect(0,0,plate.width,plate.height);g.setTransform(r,0,0,r,pad,pad)
       for(const strand of strings){
         if(strand.z!==z)continue
         const {x,phase,extent,beads}=strand
         const fx=y=>x*w+k*o.bend*extent*(sin(y*6.35+phase+t*.31)+.75*sin(t*.71+y*2.7+phase))
         const gap=max(4,s*o.pitch*(.79+.18*z))/h
         const link=ball(mix(dye(0),dye(4),.64))
         if(o.link>0){
           g.beginPath()
           for(let v=-.2;v<1.24;v+=gap)g.lineTo(fx(v),v*h)
           g.lineWidth=clamp(k*.007*o.link,.5,4);g.strokeStyle=rgba(dye(0),.48);g.stroke()
           const d=max(1.65,k*.026*o.link)
           for(let v=-.2;v<1.24;v+=gap)g.drawImage(link,fx(v)-.5*d,v*h-.5*d,d,d)
         }
         for(const b of beads){
           const d=min(.53*h/o.modules,b.size*k),px=fx(b.y)-d,py=b.y*h-d
           if(!show(img,px,py,2*d,2*d,'contain',.5,.5,g))g.drawImage(ball(b.color),px,py,2*d,2*d)
         }
       }
       const blur=abs(z+1-o.focus)
       ctx.filter=blur*o.depth>0?'blur('+min(36,blur**1.39*o.depth*ratio*s*.008)+'px)':'none'
       ctx.globalAlpha=clamp(o.strength*(.56+.134*z))
       ctx.drawImage(plate,-pad/r,-pad/r,plate.width/r,plate.height/r)
     }
     ctx.filter='none';ctx.globalAlpha=1
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
