// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#100f33",
  "colors": [
    "#201f73",
    "#7b5ca6",
    "#df9ccb",
    "#f6e5fa"
  ],
  "radius": 0.136,
  "curl": 1.04,
  "cooling": 3.26,
  "rim": 0.44,
  "viscosity": 0.895,
  "dye": 0.83,
  "drift": true,
  "follow": true,
  "quality": 306,
  "seed": 15542,
  "grain": 0.25,
  "speed": 0.83,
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"radius":[0.035,0.33,0.001],"curl":[0,2.1,0.01],"cooling":[0.42,14,0.01],"rim":[0.1,0.99,0.01],"viscosity":[0.54,0.99,0.005],"dye":[0.2,2,0.01],"quality":[142,510,1]}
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
  const host=element('div',root,'view-marbled-pointer-wake')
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
    const dye=colors(o,defaults),n=noise(o.seed),tile=element('canvas'),g=tile.getContext('2d')
    const palette=range(512,i=>{
     const v=i/511*3.999,k=floor(v);return rgb(mix(k===0?o.paper:dye(k-1),dye(k),fract(v)))
    })
    let sx,sy,ux,uy,size,pic,density,next,vx,vy,x1,y1,vort,press,swap,div,prev=null,hand=null,then=0,last=-4
    let pending=false
    if(o.follow){
     on(host,'pointermove',ev=>{
       const [x,y]=point(ev);hand=[x/w,y/h];last=wall;pending=true;request()
     })
     on(host,'pointerleave',()=>{prev=null;hand=null;last=wall})
    }
    function setup(w,h){
     const res=min(o.quality/min(w,h),sqrt(321000/(w*h)))
     ux=max(3,round(w*res/4));uy=max(3,round(h*res/4));size=min(ux,uy)
     sx=tile.width=ux*4;sy=tile.height=uy*4
     pic=g.createImageData(sx,sy)
     density=new Float32Array(sx*sy);next=new Float32Array(sx*sy)
     ;[vx,vy,x1,y1,vort,press,swap,div]=range(8,()=>new Float32Array(ux*uy))
     const Z=size*4*o.scale
     for(let y=0;y<sy;y++)for(let x=0;x<sx;x++){
       const u=(x-sx*.5)/Z,v=(y-sy*.5)/Z
       const c=u+.08*sin(v*7+u*2.7),d=v+.051*sin(u*6)-.22*u+.042*(n(u*8,v*9)-.5)
       const z=4.2*exp(-5*(c*c+d*d))
       const a=c*cos(z)-d*sin(z),b=c*sin(z)+d*cos(z)
       const f=hypot(a*.81-.21,b-.02)
       const dr=f-o.radius*2.1-.04*sin(8*a+3*b)-.034*n(a*6,b*5)
       const q=dr/(.45*o.radius)
       density[x+sx*y]=exp(-q*q*.49)*(.42+.24*cos(21*q+a*21)+.16*sin(q*6)+.21*n(11*u,13*v))+.14*n(2*u,1-v)
     }
     prev=null
    }
    function get(buf,x,y,w,h){
     x=clamp(x,.001,w-1.001);y=clamp(y,.001,h-1.001)
     const i=x|0,j=y|0,k=i+j*w
     return lerp(lerp(buf[k],buf[k+1],x-i),lerp(buf[k+w],buf[k+w+1],x-i),y-j)
    }
    function ink(x,y,dx,dy){
     const r=max(1,size*o.scale*o.radius),reach=r*1.6
     const flow=min(.67,hypot(dx,dy)/max(1,r))
     for(let i=max(0,floor(y-reach));i<min(uy,y+reach);i++)for(let j=max(0,floor(x-reach));j<min(ux,x+reach);j++){
       const a=(j-x)/r,b=(i-y)/r,q=exp(-(a*a+b*b)*1.6),k=j+i*ux
       vx[k]+=q*(.42*dx-b*o.curl*(.24+flow)*r*.27);vy[k]+=q*(.42*dy+a*o.curl*(.24+flow)*r*.27)
     }
     for(let i=max(0,floor((y-reach)*4));i<min(sy,(y+reach)*4);i++)for(let j=max(0,floor((x-reach)*4));j<min(sx,(x+reach)*4);j++){
       const a=(j*.25-x)/r,b=(i*.25-y)/r,f=sqrt(a*a+b*b)-.83+.056*(n(a*4+x,b*4+y)-.49)
       const k=j+i*sx
       density[k]=min(1.43,density[k]+o.dye*(.13+.47*flow)*(exp(-f*f*123)+.12*exp(-f*f*17)))
     }
    }
    function step(dt){
     const fade=pow(o.viscosity,dt*26),decay=exp(-dt/o.cooling)
     for(let y=1;y<uy-1;y++)for(let x=1;x<ux-1;x++){
       const k=y*ux+x
       vort[k]=(vy[k+1]-vy[k-1]-vx[k+ux]+vx[k-ux])*.5
       div[k]=-.5*(vx[k+1]-vx[k-1]+vy[k+ux]-vy[k-ux])
     }
     for(let j=0;j<6;j++){
       for(let y=1;y<uy-1;y++)for(let x=1;x<ux-1;x++){
         const k=y*ux+x;swap[k]=.25*(div[k]+press[k+1]+press[k-1]+press[k+ux]+press[k-ux])
       }
       const old=swap;swap=press;press=old
     }
     for(let y=1;y<uy-1;y++)for(let x=1;x<ux-1;x++){
       const k=y*ux+x,fx=abs(vort[k+1])-abs(vort[k-1]),fy=abs(vort[k+ux])-abs(vort[k-ux])
       const amp=vort[k]*o.curl*.23/(.0001+sqrt(fx*fx+fy*fy))
       vx[k]=clamp(vx[k]+fy*amp-.5*(press[k+1]-press[k-1]),-5,5)
       vy[k]=clamp(vy[k]-fx*amp-.5*(press[k+ux]-press[k-ux]),-5,5)
     }
     for(let y=0;y<uy;y++)for(let x=0;x<ux;x++){
       const i=x+y*ux,p=x-vx[i]*dt*27,q=y-vy[i]*dt*27
       x1[i]=fade*get(vx,p,q,ux,uy);y1[i]=fade*get(vy,p,q,ux,uy)
     }
     ;[x1,vx]=[vx,x1];[y1,vy]=[vy,y1]
     for(let y=0;y<sy;y++)for(let x=0;x<sx;x++){
       const i=x+y*sx,p=x-get(vx,x*.25,y*.25,ux,uy)*dt*108,q=y-get(vy,x*.25,y*.25,ux,uy)*dt*108
       next[i]=decay*get(density,p,q,sx,sy)
     }
     ;[density,next]=[next,density]
    }
    function develop(){
     const bytes=pic.data
     for(let i=0;i<density.length;i++){
       const gx=(density[i+1]||0)-(density[i-1]||0),gy=(density[i+sx]||0)-(density[i-sx]||0)
       const l=clamp((sqrt(gx*gx+gy*gy)*o.rim*1.46+density[i]*.54)*o.strength)
       const c=palette[round(511*l)]
       bytes[i*4]=c[0];bytes[i*4+1]=c[1];bytes[i*4+2]=c[2];bytes[i*4+3]=255
     }
     g.putImageData(pic,0,0)
    }
    let key=''
    return (w,h,t,dt)=>{
     const reset=key!==w+' '+h
     if(reset){setup(w,h);key=w+' '+h;then=t;last=wall-4}
     const playing=speed()>0&&(hand||o.drift||wall-last<o.cooling*4)
     const tick=playing&&t-then>=.018
     if(!reset&&(tick||pending)){
       const current=hand|| (o.drift&&wall-last>1.3?[.5+.285*sin(t*.99+.54),.5+.181*sin(2*t+.45)]:null)
       if(current){
         const x=current[0]*ux,y=current[1]*uy
         const dx=prev?x-prev[0]:0,dy=prev?y-prev[1]:0
         const steps=clamp(ceil(hypot(dx,dy)/max(1,size*o.radius*.4)),1,9)
         if(!prev||dx*dx+dy*dy>.002||pending)for(let k=1;k<=steps;k++)ink(x-(1-k/steps)*dx,y-(1-k/steps)*dy,dx/steps,dy/steps)
         prev=[x,y]
       }
       if(tick){step(clamp(t-then,.008,.047));then=t}
     }
     if(reset||tick||pending)develop()
     pending=false
     ctx.drawImage(tile,0,0,w,h);dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
