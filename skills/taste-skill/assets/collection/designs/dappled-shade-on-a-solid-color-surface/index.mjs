// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#f7b621",
  "colors": [
    "#b56017",
    "#82520d"
  ],
  "branches": 10,
  "leaves": 16,
  "reach": 0.51,
  "penumbra": 0.023,
  "angle": 16,
  "wind": 0.046,
  "guardX": 0.482,
  "guardY": 0.48,
  "guardWidth": 0.31,
  "guardHeight": 0.29,
  "seed": 401,
  "scale": 1,
  "strength": 0.69,
  "grain": 0.142,
  "speed": 0.56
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"branches":[3,26,1],"leaves":[4,32,1],"reach":[0.13,0.91,0.01],"penumbra":[0.004,0.095,0.001],"wind":[0,0.29,0.001],"guardX":[0,1,0.005],"guardY":[0,1,0.005],"guardWidth":[0,0.84,0.005],"guardHeight":[0,0.84,0.005]}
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
  const host=element('div',root,'view-dappled-shade-on-a-solid-color-surface')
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
    const dye=colors(o,defaults),r=random(o.seed)
    const layer=element('canvas'),g=layer.getContext('2d'),shadow=element('canvas'),d=shadow.getContext('2d')
    const list=range(o.branches,i=>{
     const theta=i*2.39996323+o.seed*.31
     return {theta,phase:r()*tau,len:.56+r()*.74,bend:(r()-.5)*.84,petals:range(o.leaves,k=>({
       angle:(k%2?1:-1)*(.35+1.07*r()),loc:.036+.971*k/o.leaves,scale:.54+.77*r(),round:r()*.32+.35
     }))}
    })
    return(w,h,t)=>{
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
     const z=min(1,sqrt(132000/(w*h))),s=min(w,h)*z,pad=s*.24
     const rw=w*z,rh=h*z,W=round(rw+2*pad),H=round(rh+2*pad)
     if(W!==layer.width||H!==layer.height){layer.width=shadow.width=W;layer.height=shadow.height=H}
     d.clearRect(0,0,W,H)
     for(let i=0;i<2;i++){
       g.resetTransform();g.clearRect(0,0,W,H);g.fillStyle=dye(i);g.strokeStyle=dye(i)
       const turn=o.angle*rad
       for(let j=i;j<list.length;j+=2){
         const {theta,phase,len,bend,petals}=list[j],a=theta+turn
         const f=1/max(abs(cos(a)),abs(sin(a)),.01)
         const x=pad+rw*(.5+.56*cos(a)*f),y=pad+rh*(.5+.57*sin(a)*f)
         g.save();g.translate(x,y);g.rotate(a+PI+bend+o.wind*sin(t+phase))
         const distance=s*len*o.scale*o.reach
         g.beginPath();g.moveTo(-.09*s,0);g.quadraticCurveTo(distance*.4,bend*distance*.16,distance,0)
         g.lineWidth=.019*s;g.stroke()
         for(const p of petals){
           const width=p.scale*s*(i?.19:.246)*o.scale,height=p.round*width
           g.save()
           g.translate(p.loc*distance,p.loc*(1-p.loc)*bend*distance*.32);g.rotate(p.angle+o.wind*1.67*sin(t*1.37+phase+p.loc*8))
           g.beginPath();g.moveTo(0,0)
           g.bezierCurveTo(width*.16,-height*.68,width*.72,-height*.48,width,.061*height)
           g.bezierCurveTo(width*.69,height*.54,width*.23,height*.53,0,0)
           g.fill();g.restore()
         }
         g.restore()
       }
       d.filter='blur('+s*o.penumbra*(i?.77:1.55)+'px)';d.globalAlpha=clamp(o.strength*(i?.69:.76))
       d.drawImage(layer,0,0);d.resetTransform();d.filter='none'
     }
     d.globalAlpha=1
     if(o.guardWidth*o.guardHeight>0){
       d.globalCompositeOperation='destination-out'
       d.filter='blur('+s*.111+'px)';d.fillRect(pad+(o.guardX-o.guardWidth*.5)*rw,pad+(o.guardY-o.guardHeight*.5)*rh,o.guardWidth*rw,o.guardHeight*rh)
       d.filter='none';d.globalCompositeOperation='source-over'
     }
     ctx.drawImage(shadow,pad,pad,rw,rh,0,0,w,h)
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
