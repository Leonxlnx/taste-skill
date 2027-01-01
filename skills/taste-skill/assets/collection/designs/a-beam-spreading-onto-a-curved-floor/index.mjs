// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#242735",
  "colors": [
    "#738394",
    "#9ac2d7",
    "#fffef8"
  ],
  "originX": 0.5,
  "originY": 0.188,
  "landing": 0.746,
  "stem": 0.82,
  "spread": 0.326,
  "curve": 3.26,
  "rings": 3,
  "filaments": 40,
  "glints": 12,
  "grain": 0.146,
  "seed": 1055,
  "speed": 0.59,
  "scale": 1,
  "strength": 1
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"originX":[0.06,0.94,0.01],"originY":[0.04,0.47,0.005],"landing":[0.51,0.91,0.01],"stem":[0.34,2,0.01],"spread":[0.109,0.96,0.001],"curve":[1.5,6.1,0.01],"rings":[1,6,1],"filaments":[8,120,1],"glints":[0,25,1]}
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
  const host=element('div',root,'view-a-beam-spreading-onto-a-curved-floor')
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
    const dye=colors(o,defaults),r=random(o.seed),dots=range(o.glints,i=>[r()*2-1,r(),.067+.156*r()])
    function glow(x,y,w,h,tint){
     ctx.save();ctx.translate(x,y);ctx.scale(w,h)
     ctx.fillStyle=stops(ctx.createRadialGradient(0,0,0,0,0,1),[[0,tint],[.28,rgba(tint,.52)],[.7,rgba(tint,.14)],[1,rgba(tint,0)]])
     ctx.fillRect(-1,-1,2,2);ctx.restore()
    }
    return(w,h,t)=>{
     const x=w*o.originX,y=h*o.originY,L=h*o.landing,s=min(w,h)*o.scale
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
     ctx.globalAlpha=clamp(o.strength);ctx.globalCompositeOperation=rgb(o.paper).reduce((a,c)=>a+c,0)>428?'multiply':'lighter'
     ctx.save()
     ctx.beginPath();ctx.rect(-w,-h,3*w,3*h);ctx.clip()
     const foot=max(.01,h-L)
     const top=z=>L+.19*foot*(z/(s*.54))**2
     ctx.beginPath();ctx.moveTo(-2,h+2)
     for(let j=0;j<=200;j++)ctx.lineTo(w*j/200,top(w*j/200-x))
     ctx.lineTo(w+2,h+2);ctx.clip()
     glow(x,L,s*1.23,s*.438,dye(0));glow(x,L,s*.52,s*.214,mix(o.paper,dye(1),.471))
     ctx.restore()
     glow(x,L,s*.78,s*.12,mix(o.paper,dye(1),.294))
     ctx.strokeStyle=rgba(dye(1),.145);ctx.lineWidth=o.stem
     const strand=(q,v)=>{
       const u=clamp((v-.72)/.28)
       const top=clamp(v/.72)
       const level=v<.72?lerp(y,L,top):lerp(L,h*1.14,u)
       return [x+q*s*o.spread*(.265*pow(top,o.curve*1.37)+1.54*pow(u,.63)),level+q*q*.044*h*u]
     }
     for(let j=1;j<=6;j++){
       const k=j/6
       ctx.beginPath()
       for(let i=0;i<=72;i++)ctx.lineTo(...strand(k,i/100))
       for(let i=72;i>=0;i--)ctx.lineTo(...strand(-k,i/100))
       ctx.closePath();ctx.fillStyle=rgba(dye(1),.057*o.strength);ctx.fill()
     }
     for(let j=0;j<o.filaments;j++){
       const a=j/(o.filaments-1)*2-1
       ctx.globalAlpha=clamp(o.strength*(.38+.41*(1-abs(a))))
       ctx.beginPath()
       for(let i=0;i<=83;i++)ctx.lineTo(...strand(a,i/83))
       ctx.stroke()
     }
     ctx.globalAlpha=clamp(o.strength)
     glow(x,y,.082*s,.082*s,dye(0))
     for(let i=0;i<o.rings;i++){
       const z=.026*s*(i+1)*(i*.24+1)
       ctx.lineWidth=max(.47,s*.001);ctx.strokeStyle=rgba(dye(2),.24/(i+1))
       ctx.beginPath();ctx.arc(x,y,z,0,tau);ctx.stroke()
     }
     circle(ctx,x,y,s*.006,dye(2))
     for(const [a,f,v] of dots){
       const q=f<.36?fract(f+t*v):.695+.305*fract(f+t*v),[u,b]=strand(a,q)
       ctx.globalAlpha=clamp(o.strength*(1-abs(.54-q)*1.45))
       glow(u,b,s*.018,s*.018,dye(1));circle(ctx,u,b,s*(.0017+q*.0018),dye(2))
     }
     ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
