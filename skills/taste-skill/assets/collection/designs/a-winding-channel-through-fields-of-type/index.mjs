// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#f7f3e7",
  "colors": [
    "#113458",
    "#244968",
    "#147786"
  ],
  "characters": "T∆4 127 0625° 3' ⁄ 8  14  ≈ ◦ 094 N",
  "nearMarks": "   ·  -   +  ",
  "font": "IBM Plex Mono, monospace",
  "size": 9.6,
  "leading": 1.55,
  "spacing": 0.745,
  "channels": 2,
  "margin": 0.072,
  "winding": 0.164,
  "turns": 1.22,
  "thickness": 1.1,
  "horizontal": false,
  "seed": 380,
  "scale": 1,
  "strength": 1.27,
  "grain": 0.18,
  "speed": 0.27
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"size":[6,19,0.1],"leading":[1,3,0.01],"spacing":[0.57,1.4,0.01],"channels":[1,4,1],"margin":[0.01,0.26,0.001],"winding":[0,0.4,0.001],"turns":[0.4,3.8,0.01],"thickness":[0.5,4,0.1]}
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
  const host=element('div',root,'view-a-winding-channel-through-fields-of-type')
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
    const col=colors(o,defaults),field=noise(o.seed)
    const bank=Array.from(o.characters||'•'),light=Array.from(o.nearMarks||' ')
    let atlas
    function makeAtlas(size){
      const letters=[...new Set([...bank,...light])].slice(0,220)
      const s=ceil(size*2*1.35),plate=element('canvas')
      plate.width=16*s;plate.height=ceil(letters.length/16)*s
      const p=plate.getContext('2d')
      p.font='500 '+size*2+'px '+o.font
      p.textBaseline='middle';p.textAlign='center';p.fillStyle=col(0)
      const pos=new Map()
      letters.forEach((v,i)=>{const a=i%16*s,b=floor(i/16)*s;pos.set(v,[a,b]);p.fillText(v,a+s/2,b+s/2)})
      return {plate,s,pos,size}
    }
    doc.fonts?.load('500 14px '+o.font).then(()=>{atlas=null;request()}).catch(()=>{})
    return (w,h,t)=>{
      ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
      const size=max(o.size*o.scale,sqrt(w*h/18000)),dx=size*o.spacing,dy=size*o.leading
      const flip=o.horizontal,long=flip?w:h,span=flip?h:w,pad=span*o.margin
      if(!atlas||atlas.size!==size)atlas=makeAtlas(size)
      const {plate,s,pos}=atlas,rand=random(o.seed)
      function center(u,lane){
        const base=(lane+1)/(o.channels+1)
        const a=tau*u*o.turns+t*.42+lane*.78
        return span*(base+o.winding*(sin(a)+.32*sin(a*1.93+2.6))*(.95/o.channels**.65))
      }
      const paths=range(o.channels,i=>range(ceil(long)+2,j=>center(j/long,i)))
      for(let y=h%dy/2;y<h+dy/2;y+=dy){
        for(let x=w%dx/2;x<w+dx/2;x+=dx){
          const i=round(flip?x:y),j=flip?y:x,r=rand(),shade=rand()
          let gap=Infinity
          for(const path of paths){
            const slope=(path[i+1]-path[max(0,i-1)])*.5
            gap=min(gap,abs(j-path[i])/min(1.48,hypot(1,slope)))
          }
          const k=(gap-pad+size*(r-.5))/(size*2+pad*.26)
          if(k<-.76)continue
          const a=k<0?light:bank,cp=a[floor(a.length*r)]
          if(!pos.has(cp)||cp===' ')continue
          const [u,v]=pos.get(cp)
          ctx.globalAlpha=clamp(o.strength*smooth(-.86,.34,k)*(.35+shade*.5)*(.44+.66*field(x/86,y/71)))
          ctx.drawImage(plate,u,v,s,s,x-s/4,y-s/4,s/2,s/2)
        }
      }
      ctx.globalAlpha=clamp(.9*o.strength);ctx.lineWidth=o.thickness
      paths.forEach((path,lane)=>{ctx.beginPath()
        for(let i=0;i<path.length;i+=2)if(flip)ctx.lineTo(i,path[i]);else ctx.lineTo(path[i],i)
        ctx.strokeStyle=col(lane+1);ctx.stroke()
      })
      ctx.globalAlpha=1
      dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
