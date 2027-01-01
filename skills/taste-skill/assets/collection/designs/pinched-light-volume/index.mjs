// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#07080c",
  "colors": [
    "#8598ad",
    "#b5caff",
    "#fbffff"
  ],
  "corner": "upper right",
  "depth": 0.24,
  "span": 1.04,
  "spread": 0.118,
  "vanishX": 0.46,
  "vanishY": 0.5,
  "contour": 3.63,
  "particles": 29440,
  "guide": 0.54,
  "scale": 1,
  "strength": 1,
  "seed": 706,
  "grain": 0.11,
  "speed": 0.42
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"depth":[0.08,0.46,0.005],"span":[0.2,1.12,0.01],"spread":[0.024,0.34,0.002],"vanishX":[0.15,0.85,0.005],"vanishY":[0.15,0.85,0.005],"contour":[1.19,5.75,0.01],"particles":[0,48000,1],"guide":[0,1.3,0.01]}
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
  const host=element('div',root,'view-pinched-light-volume')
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
    const right=o.corner.endsWith('right'),low=o.corner.startsWith('lower')
    const strand=range(o.particles,()=>[r()<.5?0:1,pow(r(),1.52),(r()+r()+r()-1.5),(r()+r()+r()-1.5),r(),r()])
    const under=element('canvas'),g=under.getContext('2d',{willReadFrequently:true})
    let last=''
    function arrange(w,h,ratio){
     const s=min(w,h),fh=h*min(1.35,o.scale*.764),fw=min(w*.79,h*1.217)*o.scale
     const px=(w-fw)*.5+(right?fw:0),py=(h-fh)*.5+(low?fh:0)
     const ax=(right?-1:1),ay=(low?-1:1)
     const vx=w*o.vanishX,vy=h*o.vanishY
     const cx=2*o.depth*(vx-px)*ax,cy=2*o.depth*(vy-py)*ay
     const bw=fw*(1-2*o.depth),bh=fh*(1-2*o.depth)
     const coords=(k,x,z,f)=>{
       const a=1-pow(1-x,o.contour)
       return [cx*a+(!k?bw*o.span*pow(x,1.63):0)+s*o.spread*x*z,cy*a+(k?bh*o.span*pow(x,1.63):0)+s*o.spread*x*f]
     }
     under.width=round(w*ratio);under.height=round(h*ratio)
     g.setTransform(ax*ratio,0,0,ay*ratio,px*ratio,py*ratio)
     const line=(list,alpha,width,dash=[])=>{
       g.setLineDash(dash);g.beginPath();for(const [x,y] of list)g.lineTo(x,y)
       g.lineWidth=width;g.strokeStyle=rgba(dye(0),alpha*o.guide);g.stroke()
     }
     const a=[[0,0],[fw,0],[fw,fh],[0,fh]],b=[[cx,cy],[cx+bw,cy],[cx+bw,cy+bh],[cx,cy+bh]]
     for(let i=0;i<4;i++){
       const j=(i+1)%4
       line([a[i],a[j]],.49,.78,[2,3])
       line([b[i],b[j]],.69,.75,[5,3])
       line([a[i],b[i]],.5,.75)
       for(const [x,y] of [a[i],b[i]]){
         g.beginPath();g.arc(x,y,max(1.7,s*.0045),0,tau)
         g.lineWidth=.93;g.strokeStyle=rgba(dye(1),o.guide);g.stroke()
       }
     }
     g.globalCompositeOperation='lighter'
     for(let k=0;k<2;k++){
       const trace=range(141,i=>coords(k,i/140,0,0))
       g.beginPath()
       for(const [x,y] of trace)g.lineTo(x,y)
       const [x,y]=trace.at(-1),gradient=g.createLinearGradient(0,0,x,y)
       g.strokeStyle=stops(gradient,[[0,dye(2)],[.33,rgba(dye(1),.72)],[.62,rgba(dye(1),.21)],[1,rgba(dye(1),0)]])
       g.lineCap='round'
       for(let j=0;j<20;j++){
         g.lineWidth=max(.78,s*o.spread*.99*pow(j/20,2.38))
         g.globalAlpha=j===0?.73:.085*pow(1-j/26,2)
         g.stroke()
       }
     }
     const dots=g.getImageData(0,0,under.width,under.height),rgba8=dots.data
     const midTone=rgb(dye(1)),hi=rgb(dye(2))
     for(const [k,x,z,bend,level,weight] of strand){
       const f=.17+weight*weight*2.8
       const [u,v]=coords(k,x,z*f,bend*f)
       const d=max(.53,weight*weight*1.28)*min(1.4,s/451)
       const m=level>.9?hi:midTone
       const x0=round((px+u*ax)*ratio),y0=round((py+v*ay)*ratio)
       const size=max(1,round(d*ratio))
       const a=(.049+.47*level*level)*pow(1-x,.48)*pow(d*ratio/size,2)
       for(let j=y0;j<y0+size;j++)for(let i=x0;i<x0+size;i++){
         if(j<0||j>=under.height||i<0||i>=under.width)continue
         const idx=(j*under.width+i)*4,al=rgba8[idx+3]/255,newAl=min(1,al+a)
         for(let q=0;q<3;q++)rgba8[idx+q]=(rgba8[idx+q]*al+m[q]*a)/max(newAl,.00001)
         rgba8[idx+3]=newAl*255
       }
     }
     g.putImageData(dots,0,0)
     g.globalCompositeOperation='source-over';g.globalAlpha=1
     return [px,py]
    }
    let apex
    return (w,h,t,dt,ratio)=>{
     const size=[w,h,ratio].join('+')
     if(last!==size){apex=arrange(w,h,ratio);last=size}
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
     ctx.globalCompositeOperation=rgb(o.paper).reduce((a,c)=>a+c,0)>428?'multiply':'lighter'
     ctx.globalAlpha=clamp(o.strength*(.88+.09*cos(1.7*t)))
     ctx.drawImage(under,0,0,w,h)
     const [x,y]=apex,r=min(w,h)*(.28+.044*sin(t*.88))*o.scale
     ctx.fillStyle=stops(ctx.createRadialGradient(x,y,0,x,y,r),[[0,dye(2)],[.01,dye(2)],[.065,rgba(dye(2),.36)],[.29,rgba(dye(1),.095)],[1,rgba(dye(0),0)]])
     ctx.fillRect(0,0,w,h)
     ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
