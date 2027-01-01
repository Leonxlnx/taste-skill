// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#061b21",
  "colors": [
    "#03998d",
    "#ff8053",
    "#8ebde3",
    "#ffda9d"
  ],
  "bundles": [
    {
      "start": 0.82,
      "first": -0.1,
      "second": 0.9,
      "end": 0.36,
      "leftWidth": 0.57,
      "rightWidth": 0.52,
      "focus": 0.67
    },
    {
      "start": 0.67,
      "first": 0.98,
      "second": 0.15,
      "end": 0.22,
      "leftWidth": 0.25,
      "rightWidth": 0.42,
      "focus": 0.42
    },
    {
      "start": 0.17,
      "first": 0.14,
      "second": 0.83,
      "end": 0.82,
      "leftWidth": 0.06,
      "rightWidth": 0.57,
      "focus": 0.13
    }
  ],
  "strands": 45,
  "weight": 0.72,
  "bloom": 0.32,
  "baseline": 0.89,
  "fray": 0.008,
  "seed": 622,
  "scale": 1,
  "strength": 1,
  "speed": 0.43,
  "grain": 0.11,
  "flatness": 0,
  "joinY": 0.5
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"strands":[6,90,1],"weight":[0.3,2,0.05],"bloom":[0,1,0.01],"baseline":[0.4,1.2,0.01],"fray":[0,0.04,0.001],"flatness":[0,1,0.005],"joinY":[0,1,0.005]}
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
  const host=element('div',root,'view-fine-wave-bundles-crossing-above-a-baseline')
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
    const dye=colors(o,defaults)
    let flat=o.flatness,axis=o.joinY
    on(root,'bundle:join',e=>{
     if(e.target!==root)return
     const d=e.detail
     if(d===null){flat=o.flatness;axis=o.joinY}
     else {
       const amount=typeof d==='number'?d:d?.amount
       if(Number.isFinite(amount))flat=clamp(amount)
       if(Number.isFinite(d?.y))axis=clamp(d.y)
     }
     request()
    })
    return (w,h,t)=>{
      const ink=o.paper,H=o.baseline*h
      ctx.fillStyle=ink;ctx.fillRect(0,0,w,h)
      const rand=random(o.seed)
      const Y=H*axis,swivel=1-flat
      const height=v=>v*swivel+Y*flat
      ctx.beginPath();ctx.rect(0,0,w,H);ctx.clip()
      for(let k=0;k<min(o.bundles.length,12);k++){
        const b=o.bundles[k],c=dye(k)
        const phase=t*.67+k*1.7
        const width=clamp(b.leftWidth,-2,2),right=clamp(b.rightWidth,-2,2)
        const u=clamp(b.focus+.064*sin(phase),.08,.92)
        const y0=H*b.start,y3=H*b.end
        const y1=H*(b.first+.13*cos(phase)),y2=H*(b.second+.11*sin(phase))
        const path=(p,offset=0)=>{
          const lo=width*p*H*o.scale,hi=right*p*H*o.scale
          ctx.moveTo(-w*.03,height(y0+lo))
          ctx.bezierCurveTo(w*(.23+offset),height(y1+lo*.74-hi*.62),w*(.66-offset),height(y2+hi*.52-lo*.74),w*1.05,height(y3+hi))
        }
        const tone=stops(ctx.createLinearGradient(0,0,w,0),[[0,rgba(c,.043)],[u*.64,rgba(c,.57)],[u,mix(c,dye(k+1),.29)],[u+(1-u)*.72,rgba(c,.57)],[1,rgba(c,.12)]])
        ctx.strokeStyle=tone
        if(o.bloom){
          ctx.globalAlpha=clamp(.39*o.bloom*o.strength*sqrt(swivel))
          ctx.lineWidth=max(3,H*.052*swivel);ctx.lineCap='round'
          for(let j=0;j<9;j++){ctx.beginPath();path(j/8-.5);ctx.stroke()}
        }
        ctx.lineWidth=o.weight*clamp(h/410,.89,1.8)
        for(let i=0;i<o.strands;i++){
          const a=i/(o.strands-1)-.5
          ctx.beginPath();path(a+o.fray*(rand()-.5),a*.055)
          ctx.globalAlpha=clamp(o.strength*sqrt(.003+.997*swivel)*(.64+.63*rand())*(1-.48*abs(a)))
          ctx.stroke()
        }
      }
      ctx.globalAlpha=1
      dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
