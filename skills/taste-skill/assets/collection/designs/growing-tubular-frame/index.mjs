// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#f6f5f2",
  "colors": [
    "#1a1b1e",
    "#5c5d62",
    "#d2d4d7",
    "#ffffff"
  ],
  "lines": [
    {
      "points": [
        {
          "x": -0.1,
          "y": 0.19
        },
        {
          "x": 0.271,
          "y": 0.19
        },
        {
          "x": 0.271,
          "y": 0.48
        },
        {
          "x": 0.152,
          "y": 0.48
        },
        {
          "x": 0.152,
          "y": 0.85
        },
        {
          "x": 0.55,
          "y": 0.85
        },
        {
          "x": 0.55,
          "y": 1.24
        }
      ]
    },
    {
      "points": [
        {
          "x": 0.106,
          "y": -0.12
        },
        {
          "x": 0.106,
          "y": 0.649
        },
        {
          "x": -0.14,
          "y": 0.649
        }
      ]
    },
    {
      "points": [
        {
          "x": 0.419,
          "y": -0.13
        },
        {
          "x": 0.419,
          "y": 0.15
        },
        {
          "x": 0.837,
          "y": 0.15
        },
        {
          "x": 0.837,
          "y": 0.53
        },
        {
          "x": 1.21,
          "y": 0.53
        }
      ]
    },
    {
      "points": [
        {
          "x": 1.1,
          "y": 0.264
        },
        {
          "x": 0.721,
          "y": 0.264
        },
        {
          "x": 0.721,
          "y": 0.76
        },
        {
          "x": 0.926,
          "y": 0.76
        },
        {
          "x": 0.926,
          "y": 1.22
        }
      ]
    },
    {
      "points": [
        {
          "x": -0.26,
          "y": 0.953
        },
        {
          "x": 0.353,
          "y": 0.953
        },
        {
          "x": 0.353,
          "y": 0.847
        }
      ]
    }
  ],
  "diameter": 0.043,
  "elbow": 0.056,
  "seamWidth": 1.55,
  "collars": true,
  "reflection": 0.76,
  "draw": 1,
  "grain": 0.11,
  "scale": 1,
  "seed": 413,
  "strength": 1,
  "speed": 0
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"diameter":[0.008,0.109,0.001],"elbow":[0,0.239,0.002],"seamWidth":[0.39,3,0.01],"reflection":[0.01,1,0.01],"draw":[0,1,0.001]}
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
  const host=element('div',root,'view-growing-tubular-frame')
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
    function route(list,w,h,r){
     const v=list.map(({x,y})=>[w*x,h*y])
     const path=new win.Path2D(),bands=[]
     let length=0
     if(v.length<2)return
     path.moveTo(...v[0])
     for(let i=1;i<v.length;i++){
       const [x,y]=v[i],a=v[i-1],b=v[i+1]
       const dx=x-a[0],dy=y-a[1],d=hypot(dx,dy)
       if(b){
         const u=min(d*.39,r,hypot(b[0]-x,b[1]-y)*.39)
         if(u>.02)path.arcTo(x,y,b[0],b[1],u)
         else path.lineTo(x,y)
       }else path.lineTo(x,y)
       if(d>r*2.85)bands.push({x:x-.5*dx,y:y-.5*dy,t:atan2(dy,dx),at:length+.5*d})
       length+=d
     }
     return {path,bands,length}
    }
    return (w,h,t)=>{
     const s=min(w,h),b=s*o.diameter*o.scale,r=max(.005,s*o.elbow*o.scale)
     const z=t*1.12,o1=speed()?clamp(1.37-1.6*max(0,sin(z+.16))):o.draw
     const keys=random(o.seed)
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
     ctx.lineJoin='round';ctx.lineCap='round'
     for(let i=0;i<o.lines.length;i++){
       const branch=route(o.lines[i].points,w,h,r)
       if(!branch)continue
       const {path,bands,length}=branch
       const extent=clamp(o1*o.lines.length-i)*length
       if(!extent)continue
       ctx.save();ctx.globalAlpha=clamp(o.strength)
       if(extent<length)ctx.setLineDash([extent,length*4])
       ctx.lineWidth=b;ctx.strokeStyle=dye(0)
       ctx.shadowColor='#080a1245';ctx.shadowBlur=b*ratio*.62;ctx.shadowOffsetX=ratio*b*.27;ctx.shadowOffsetY=ratio*b*.28;ctx.stroke(path)
       ctx.shadowColor='transparent'
       const rot=keys()*.27
       for(let j=0;j<=17;j++){
         const x=j/17
         const f=.28+.38*exp(-(((x-.45)*4)**2))+.42*o.reflection*exp(-(((x-.78)*8)**2))
         ctx.save();ctx.translate(-b*x*.21,-b*x*(.32-rot*.21))
         ctx.lineWidth=b*(.99-.938*x)
         ctx.strokeStyle=f<.68?mix(dye(0),dye(1),f):mix(dye(1),dye(2),clamp((f-.66)*3))
         ctx.stroke(path);ctx.restore()
       }
       ctx.setLineDash([])
       if(o.collars)for(const e of bands){
         if(e.at>extent||e.at<b*2)continue
         ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.t)
         const wid=b*o.seamWidth
         ctx.fillStyle=stops(ctx.createLinearGradient(0,-b*.57,0,b*.57),[[0,dye(0)],[.12,dye(1)],[.24,dye(2)],[.31,dye(1)],[.48,dye(0)],[.87,dye(1)],[1,dye(0)]])
         ctx.fillRect(-wid*.5,-b*.56,wid,b*1.12)
         ctx.fillStyle=dye(0);ctx.fillRect(-.38*wid,-.56*b,max(.7,.058*b),b*1.12)
         ctx.fillRect(.31*wid,-.56*b,max(.7,.058*b),b*1.12)
         ctx.restore()
       }
       ctx.restore()
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
