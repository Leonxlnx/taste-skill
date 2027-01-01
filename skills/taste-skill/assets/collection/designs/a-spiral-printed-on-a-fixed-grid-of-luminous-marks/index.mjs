// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#100e21",
  "colors": [
    "#6851aa",
    "#dd6551",
    "#fbac68",
    "#fff3d4"
  ],
  "arms": 3,
  "pitch": 2.08,
  "opening": 0.139,
  "spacing": 6.4,
  "centerX": 0.55,
  "centerY": 0.49,
  "falloff": 0.88,
  "phase": 0.42,
  "disturbance": 0.47,
  "sparkle": 0.28,
  "crosses": true,
  "interactive": true,
  "seed": 728,
  "scale": 1,
  "strength": 1,
  "speed": 0.44,
  "grain": 0.21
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"arms":[1,9,1],"pitch":[-6,6,0.01],"opening":[0.04,0.45,0.001],"spacing":[3,17,0.1],"centerX":[0,1,0.01],"centerY":[0,1,0.01],"falloff":[0.35,1.8,0.01],"phase":[0,1,0.001],"disturbance":[0,1,0.01],"sparkle":[0,1,0.01]}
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
  const host=element('div',root,'view-a-spiral-printed-on-a-fixed-grid-of-luminous-marks')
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
    const dye=colors(o,defaults),n=noise(o.seed)
    const tones=[o.paper,dye(0),dye(1),dye(2),dye(3)]
    const lut=range(72,i=>{const x=i/72*4;return mix(tones[floor(x)],tones[ceil(x)],fract(x))})
    let offset=0,grab
    if(o.interactive){
      host.style.touchAction='pan-y'
      canvas.style.cursor='ew-resize'
      on(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);grab={x:point(e)[0],offset}})
      on(canvas,'pointermove',e=>{if(grab){offset=grab.offset+(point(e)[0]-grab.x)/w;request()}})
      on(canvas,'lostpointercapture',()=>grab=null)
      canvas.tabIndex=0;description('Spiral print. Use the left and right arrow keys to rotate.')
      on(canvas,'keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();offset+=e.key==='ArrowRight'?.025:-.025;request()}})
    }
    let key='',cells=[]
    return (w,h,t)=>{
      ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
      const span=min(w,h),p=max(2.4,sqrt(w*h/48000),o.spacing*clamp(span/570,.74,1.28)*sqrt(o.scale))
      const id=w+'x'+h
      if(id!==key){
        key=id;cells=[]
        const next=random(o.seed),r0=span*o.scale
        for(let y=(h%p)/2;y<h+p/2;y+=p)for(let x=(w%p)/2;x<w+p/2;x+=p){
          const a=(x-w*o.centerX)/r0,b=(y-h*o.centerY)/r0
          const r=hypot(a,b),theta=atan2(b,a)
          const curl=(n(4*a+11,4*b+4)-.5)*.81+(n(17*a,17*b)-.5)*.24
          const fall=smooth(o.opening-.014,o.opening+.086,r+curl*.03)*exp(-max(0,r-o.opening-.12)*3.1/o.falloff)
          const phi=(theta+o.pitch*log(max(.005,r))+o.disturbance*curl)*o.arms
          const gate=next(),kind=next()
          if(fall>.023)cells.push({x,y,fall,phi,gate,kind})
        }
      }
      const drift=(o.phase+offset)*tau*o.arms+t*.6
      for(const {x,y,phi,fall,gate,kind} of cells){
        const arm=.5+.5*cos(phi+drift)
        const v=(.11+.28*arm**2+.73*arm**13+.28*(.5+.5*sin(phi*6+drift*6))**4*arm)*fall
        const ink=v*o.strength*(.74+.59*kind)+(.52-gate)*o.sparkle*(.3+fall)
        if(ink<.105)continue
        ctx.fillStyle=lut[clamp(floor(ink*63),0,71)]
        const size=p*clamp(.17+ink*.94,.17,.97)
        if(o.crosses&&kind>=.69&&size>p*.6){
          const s=size*.24
          ctx.fillRect(x-s/2,y-size/2,s,size)
          ctx.fillRect(x-size/2,y-s/2,size,s)
        }else if(kind<.49){
          const side=size*.83
          ctx.fillRect(x-side/2,y-side/2,side,side)
        }else circle(ctx,x,y,size*.45,ctx.fillStyle)
      }
      dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
