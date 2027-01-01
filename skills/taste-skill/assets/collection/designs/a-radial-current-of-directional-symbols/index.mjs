// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#10161a",
  "colors": [
    "#f67355",
    "#ff9773",
    "#f3dfae",
    "#b893ef",
    "#666ce8"
  ],
  "centerX": 0.48,
  "centerY": 1.17,
  "bands": 14,
  "angle": -8,
  "sweep": 173,
  "peak": 0.57,
  "turn": 54,
  "shape": "arrow",
  "symbol": "N",
  "font": "Inter Tight, sans-serif",
  "density": 1.05,
  "seed": 27,
  "scale": 1,
  "strength": 1,
  "speed": 0.46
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"centerX":[-0.25,1.25,0.01],"centerY":[0,1.5,0.01],"bands":[4,32,1],"sweep":[40,360,1],"peak":[0.1,0.9,0.01],"turn":[-170,170,1],"density":[0.45,1.7,0.01]}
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
  const host=element('div',root,'view-a-radial-current-of-directional-symbols')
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
    const ink=range(180,i=>{const q=i/180*4,j=floor(q);return mix(dye(j),dye(j+1),fract(q))})
    doc.fonts?.load('700 14px '+o.font).then(request).catch(()=>{})
    return (w,h,t)=>{
      ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
      const d=min(w*.78,h*1.24)*o.scale
      const step=d*.72/o.bands,arc=o.sweep*rad,serial=random(o.seed)
      const cx=w*o.centerX,cy=h*o.centerY-min(.175,max(0,1.3-w/h)*.49)*h
      for(let j=0;j<o.bands;j++){
        const u=(j+.5)/o.bands,r=d*(.253+u*.72)
        const count=max(1,floor(arc*r*o.density/step)),pitch=arc*r/count
        const frac=u<o.peak?u/o.peak:(1-u)/(1-o.peak)
        const offset=(j%2?.54:.06)+(serial()-.5)*.25
        for(let i=0;i<count;i++){
          const v=(i+offset)/count,a=(v-.5)*arc+o.angle*rad-PI*.5
          const x=cx+cos(a)*r,y=cy+sin(a)*r
          const pulse=sin(v*5.9-t*.7-u*2.7)
          const radius=.464*min(step,pitch)*(.12+.88*pow(max(frac,0),.61))*(.93+.07*pulse)
          if(x<-radius||x>w+radius||y<-radius||y>h+radius)continue
          const hue=clamp(v+.12*(u-.5)+.07*sin(t*.4+v*tau))
          ctx.save();ctx.translate(x,y)
          ctx.rotate(a+PI/2+o.turn*rad+u*1.45+pulse*.57+t*.21)
          ctx.globalAlpha=clamp(o.strength*(.57+.48*sqrt(frac)))
          circle(ctx,0,0,radius,ink[round(hue*179)])
          if(radius>1.8){
            ctx.scale(radius,radius)
            ctx.fillStyle=ctx.strokeStyle=o.paper
            ctx.lineWidth=.21;ctx.lineCap='square';ctx.lineJoin='miter'
            ctx.beginPath()
            if(o.shape==='arrow'){ctx.moveTo(0,.52);ctx.lineTo(0,-.52);ctx.moveTo(-.39,-.06);ctx.lineTo(0,-.52);ctx.lineTo(.39,-.06);ctx.stroke()}
            else if(o.shape==='letter'){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 1.31px '+o.font;ctx.fillText(String(o.symbol).slice(0,2),0,.05,1.44)}
            else if(o.shape==='cut')ctx.fillRect(-.15,-1.05,.3,1.54)
            else {ctx.moveTo(0,-.7);ctx.lineTo(.47,.54);ctx.lineTo(0,o.shape==='kite'?.73:.28);ctx.lineTo(-.47,.54);ctx.fill()}
          }
          ctx.restore()
        }
      }
    }
  }
}
