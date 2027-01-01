// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#f0f3f6",
  "colors": [
    "#30445b",
    "#234bdf",
    "#248d93"
  ],
  "pitch": 18,
  "rowsPerStep": 1.12,
  "length": 0.79,
  "weight": 1.6,
  "angle": -27,
  "bend": 76,
  "spread": 0.201,
  "phase": 0.46,
  "clearWidth": 0.27,
  "clearHeight": 0.135,
  "centerX": 0.46,
  "centerY": 0.52,
  "follow": true,
  "roundCaps": true,
  "scale": 1,
  "strength": 1,
  "speed": 0.57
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"angle":[-180,180,1],"pitch":[8,45,0.5],"rowsPerStep":[0.5,1.8,0.01],"length":[0.2,1.3,0.01],"weight":[0.5,5,0.1],"bend":[-119,119,1],"spread":[0.04,0.48,0.001],"phase":[0,1,0.01],"clearWidth":[0,0.78,0.01],"clearHeight":[0,0.72,0.01],"centerX":[0,1,0.01],"centerY":[0,1,0.01]}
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
  const host=element('div',root,'view-a-diagonal-pulse-through-a-field-of-needles')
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
    const tone=colors(o,defaults)
    const lut=range(101,i=>mix(tone(0),tone(1),smooth(0,1,i/100)))
    let pointer=null
    if(o.follow){
      on(host,'pointermove',e=>{pointer=point(e);request()})
      on(host,'pointerleave',()=>{pointer=null;request()})
    }
    return (w,h,t)=>{
      ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
      const dx=max(sqrt(w*h/17000),o.pitch*o.scale),dy=dx*o.rowsPerStep
      const m=sin(o.angle*rad),n=cos(o.angle*rad),span=h*abs(n)+w*abs(m)
      const front=(o.phase-.5+.5*sin(.59*t))*span
      ctx.lineWidth=min(o.weight*sqrt(o.scale),dx*.45);ctx.lineCap=o.roundCaps?'round':'butt'
      for(let x=(w%dx)/2;x<w+dx/2;x+=dx)for(let y=h%dy/2;y<h+dy/2;y+=dy){
        const d=((y-h/2)*n-(x-w/2)*m-front)/span/o.spread
        const pulse=exp(-d*d*3)-.41*exp(-((d-.84)**2)*6)
        const v=pointer?exp(-((hypot(pointer[0]-x,pointer[1]-y)/min(w,h)*5)**2)):0
        const a=o.bend*rad*(pulse-v*.87)
        const gap=o.clearHeight*o.clearWidth?max(abs(y-o.centerY*h)-h*o.clearHeight*.5,abs(x-o.centerX*w)-w*o.clearWidth*.5):1e5
        const f=smooth(-4,dy*3.1,gap)
        if(f<.005)continue
        const l=dy*o.length*(.39+.08*abs(pulse))*(.66+.34*f),sx=sin(a)*l,sy=cos(a)*l
        ctx.globalAlpha=clamp(o.strength*f*(.54+.51*abs(pulse)+.25*v))
        ctx.strokeStyle=v>.38?tone(2):lut[round(clamp(abs(pulse))*100)]
        ctx.beginPath();ctx.moveTo(x-sx,y-sy);ctx.lineTo(x+sx,y+sy);ctx.stroke()
      }
    }
  }
}
