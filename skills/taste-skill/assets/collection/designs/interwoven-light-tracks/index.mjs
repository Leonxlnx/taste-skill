// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#090b0f",
  "colors": [
    "#382e2b",
    "#b8a188",
    "#f3dfc7",
    "#fff7df"
  ],
  "lanes": [
    {
      "width": 0.256,
      "light": 0.48,
      "points": [
        {
          "x": -0.23,
          "y": 0.56
        },
        {
          "x": 0.09,
          "y": 0.77
        },
        {
          "x": 0.37,
          "y": 0.67
        },
        {
          "x": 0.63,
          "y": 0.18
        },
        {
          "x": 0.79,
          "y": 0.16
        },
        {
          "x": 1.24,
          "y": 0.63
        }
      ]
    },
    {
      "width": 0.36,
      "light": 0.77,
      "points": [
        {
          "x": 0.16,
          "y": 1.52
        },
        {
          "x": 0.08,
          "y": 0.98
        },
        {
          "x": 0.35,
          "y": 0.48
        },
        {
          "x": 0.54,
          "y": -0.27
        },
        {
          "x": 0.78,
          "y": -0.1
        },
        {
          "x": 1,
          "y": 0.81
        },
        {
          "x": 1.26,
          "y": 0.66
        }
      ]
    },
    {
      "width": 0.319,
      "light": 0.94,
      "points": [
        {
          "x": 0.13,
          "y": -0.45
        },
        {
          "x": 0.22,
          "y": 0.14
        },
        {
          "x": 0.39,
          "y": 0.51
        },
        {
          "x": 0.64,
          "y": 0.86
        },
        {
          "x": 0.92,
          "y": 0.93
        },
        {
          "x": 1.2,
          "y": 0.43
        }
      ]
    }
  ],
  "filaments": 147,
  "falloff": 0.62,
  "tension": 1.04,
  "position": 0.43,
  "image": "",
  "orientation": 0,
  "subjectSize": 0.115,
  "grain": 0.25,
  "seed": 87,
  "speed": 0.47,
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
// Resample Catmull–Rom knots at equal distances in the destination rectangle.
function spline(points,w,h,step=3,tension=1){
 const xy=points.filter(v=>Number.isFinite(v?.x)&&Number.isFinite(v?.y)).map(({x,y})=>[clamp(x,-3,4)*w,clamp(y,-3,4)*h])
 if(xy.length<2)return []
 const curve=[],smooth=(p,q,r,s,t)=>{
   const m=.5*tension*(r-p),n=.5*tension*(s-q)
   return q+t*(m+t*(3*(r-q)-2*m-n+t*(m+n-2*(r-q))))
 }
 let x=0,y=0,d=0
 for(let i=0;i<xy.length-1;i++){
   const a=xy[max(0,i-1)],b=xy[i],c=xy[i+1],e=xy[min(i+2,xy.length-1)]
   for(let j=0;j<=96;j++){
     if(i&&j===0)continue
     const u=smooth(a[0],b[0],c[0],e[0],j/96),v=smooth(a[1],b[1],c[1],e[1],j/96)
     if(curve.length)d+=hypot(x-u,y-v)
     curve.push({x:u,y:v,d});x=u;y=v
   }
 }
 const count=clamp(ceil(d/step),2,2000)
 let cursor=0
 const samples=range(count+1,i=>{
   const dist=i*d/count
   while(cursor<curve.length-2&&curve[cursor+1].d<dist)cursor++
   const a=curve[cursor],b=curve[cursor+1],t=(dist-a.d)/max(.0001,b.d-a.d)
   return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),d:dist,t:i/count}
 })
 for(let i=0;i<samples.length;i++){
   const a=samples[max(0,i-1)],b=samples[min(count,i+1)]
   const dx=b.x-a.x,dy=b.y-a.y,len=max(.001,hypot(dx,dy))
   Object.assign(samples[i],{nx:-dy/len,ny:dx/len,heading:atan2(dy,dx)})
 }
 return samples
}
function lineAt(samples,k){
 const t=clamp(k)*(samples.length-1),a=samples[floor(t)],b=samples[ceil(t)],f=fract(t)
 const nx=lerp(a.nx,b.nx,f),ny=lerp(a.ny,b.ny,f)
 return {x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),nx,ny,heading:atan2(-nx,ny)}
}
function strokeBand(g,points,amount=1){
 g.beginPath()
 for(let k=0;k<points.length;k++){
   const p=points[k],f=p.radius*amount
   g.lineTo(p.x+p.nx*f,p.y+p.ny*f)
 }
 for(let k=points.length-1;k>=0;k--){
   const p=points[k],f=points[k].radius*amount
   g.lineTo(p.x-p.nx*f,p.y-p.ny*f)
 }
 g.closePath()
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"filaments":[16,320,1],"falloff":[0,1.38,0.01],"tension":[0.3,1.5,0.01],"position":[0,1,0.005],"orientation":[-180,180,1],"subjectSize":[0.01,0.36,0.005]}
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
  const host=element('div',root,'view-interwoven-light-tracks')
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
    const color=colors(o,defaults),under=element('canvas'),g=under.getContext('2d',{willReadFrequently:true})
    const img=element('img')
    if(o.image){on(img,'load',request);img.src=o.image}
    let last='',paths=[]
    function render(w,h,r){
     under.width=round(w*r);under.height=round(h*r);g.setTransform(r,0,0,r,0,0)
     g.fillStyle=o.paper;g.fillRect(0,0,w,h)
     const rng=random(o.seed),s=min(w,h)
     paths=[]
     for(const lane of o.lanes.slice(0,8)){
       const a=spline(lane.points,w,h,5.6,o.tension)
       if(a.length<3)continue
       const wid=s*clamp(lane.width,.04,.89)*.5*o.scale
       for(let j=0;j<a.length;j++){
         const p=a[j],l=a[max(0,j-2)],u=a[min(a.length-1,j+2)],rate=hypot(u.nx-l.nx,u.ny-l.ny)/max(1,u.d-l.d)
         p.radius=min(wid,.91/max(.0001,rate))
       }
       for(let j=1;j<a.length;j++)a[j].radius=min(a[j].radius,a[j-1].radius+1.24)
       for(let j=a.length-2;j>=0;j--)a[j].radius=min(a[j].radius,a[j+1].radius+1.24)
       paths.push(a)
       strokeBand(g,a);g.fillStyle=color(0)
       g.shadowColor='#030306';g.shadowBlur=min(24,wid*r*.32);g.shadowOffsetY=wid*r*.19
       g.fill()
       g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetY=0
       const l=clamp(lane.light),count=o.filaments
       g.lineJoin='round'
       for(let j=0;j<count;j++){
         const q=(j/(count-1)-.5)*1.99
         const brightness=clamp((1-o.falloff*pow(abs(q+.064),2.64))+rng()*.23-.063+.065*sin(q*56))
         const value=clamp(o.strength*l*brightness)*2.999
         g.strokeStyle=mix(color(floor(value)),color(ceil(value)),fract(value))
         g.lineWidth=max(.38,(1.86+rng()*.93)*wid/count+.36)
         g.beginPath()
         for(const p of a)g.lineTo(p.x+p.radius*q*p.nx,p.y+p.radius*q*p.ny)
         g.stroke()
       }
     }
    }
    return (w,h,t,dt,ratio)=>{
     const key=[w,h,ratio].join('/')
     if(key!==last){render(w,h,ratio);last=key}
     ctx.drawImage(under,0,0,w,h)
     if(paths.length){
       const path=paths.at(-1),v=mod(o.position+t*.064,1),p=lineAt(path,v),s=min(w,h)
       ctx.save();strokeBand(ctx,path);ctx.clip()
       const r=.29*s*o.scale
       ctx.globalCompositeOperation='screen'
       ctx.fillStyle=stops(ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r),[rgba(color(3),.42),rgba(color(3),.11),rgba(color(3),0)])
       ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over'
       if(img.naturalWidth){
         const u=o.subjectSize*s,k=u*img.naturalHeight/img.naturalWidth
         ctx.translate(p.x,p.y);ctx.rotate(p.heading+o.orientation*rad)
         ctx.shadowColor='#0b0810b2';ctx.shadowBlur=u*ratio*.13;ctx.shadowOffsetX=ratio*u*.12;ctx.shadowOffsetY=ratio*u*.14
         ctx.drawImage(img,-u/2,-k/2,u,k)
       }
       ctx.restore()
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
