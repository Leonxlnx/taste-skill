// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.457,
  "pointerY": 0.484,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "paper": "#f4f3ef",
  "ink": "#ecece8",
  "label": "Roll four marbles around a pinwheel of ceramic channels",
  "colors": [
    "#8751d7",
    "#278dd4",
    "#f1602e",
    "#0bb5a0"
  ],
  "items": [
    {
      "angle": 0,
      "phase": 0.087,
      "direction": 1
    },
    {
      "angle": 90,
      "phase": 0.342,
      "direction": -1
    },
    {
      "angle": 180,
      "phase": 0.463,
      "direction": 1
    },
    {
      "angle": 270,
      "phase": 0.723,
      "direction": -1
    }
  ],
  "path": [
    {
      "x": 0.392,
      "y": 0.119
    },
    {
      "x": 0.598,
      "y": 0.118
    },
    {
      "x": 0.736,
      "y": 0.119
    },
    {
      "x": 0.816,
      "y": 0.153
    },
    {
      "x": 0.865,
      "y": 0.223
    },
    {
      "x": 0.869,
      "y": 0.309
    },
    {
      "x": 0.825,
      "y": 0.378
    },
    {
      "x": 0.749,
      "y": 0.399
    },
    {
      "x": 0.682,
      "y": 0.379
    },
    {
      "x": 0.65,
      "y": 0.334
    },
    {
      "x": 0.637,
      "y": 0.285
    }
  ],
  "lane": 0.147,
  "ball": 0.756,
  "speed": 0.219,
  "depth": 0.657,
  "pigment": 0.612,
  "trail": 0.448,
  "angle": -11,
  "scale": 0.906,
  "grain": 0.142,
  "seed": 882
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
function lettering(ctx,o){
 const family=o.font||'Inter Tight, sans-serif',face=o.captionFont||family
 function set(size,weight=500,font=family,spacing=-.018){
   ctx.font=weight+' '+max(size,.1)+'px '+font
   ctx.letterSpacing=(size*spacing)+'px'
 }
 function width(str,size,weight,font,spacing){
   set(size,weight,font,spacing)
   return ctx.measureText(String(str)).width
 }
 function txt(str,x,y,size,color,weight=500,align='center',limit=Infinity,font=family,spacing=-.018){
   if(!(size>0&&limit>0)||str==null)return
   const value=String(str)
   set(size,weight,font,spacing)
   if(limit<1e6){
     const n=ctx.measureText(value).width
     if(n>limit)set(size*limit/n,weight,font,spacing)
   }
   ctx.textAlign=align
   ctx.textBaseline='middle'
   ctx.fillStyle=color
   ctx.fillText(value,x,y+size*.012)
   ctx.letterSpacing='0px'
 }
 const cap=(str,x,y,size,color,align='center',limit=Infinity)=>txt(str,x,y,size,color,500,align,limit,face,.012)
 function rect(x,y,w,h,fill,r=0,stroke='',lw=1){
    if(!(w>0&&h>0))return
    ctx.beginPath()
    if(r>0)ctx.roundRect(x,y,w,h,min(r,w*.5,h*.5))
    else ctx.rect(x,y,w,h)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke&&lw>0){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
 }
 const ink=(color,lw=1,end='round')=>{
   if(color&&lw>0){ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap=end;ctx.lineJoin='round';ctx.stroke()}
 }
 const line=(x,y,X,Y,color,lw=1,end='round')=>{
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ink(color,lw,end)
 }
 const poly=(points,fill='',color='',lw=1,close=!!fill)=>{
   ctx.beginPath()
   for(const [x,y] of points)ctx.lineTo(x,y)
   if(close)ctx.closePath()
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(color)ink(color,lw)
 }
 const arc=(x,y,r,start,finish,color,lw=1,end='butt')=>{
   if(!(r>0&&abs(finish-start)>.00001))return
   ctx.beginPath();ctx.arc(x,y,r,start,finish,finish<start);ink(color,lw,end)
 }
 return {txt,cap,width,rect,line,poly,ink,arc}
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
function bead(ctx,x,y,r,color,light='#ffffff',shade='#130911',alpha=1){
 if(!(r>0))return
 ctx.save();ctx.translate(x,y)
 ctx.shadowBlur=1.27*r;ctx.shadowOffsetX=r*.051;ctx.shadowOffsetY=r*.448;ctx.shadowColor=rgba(shade,.534*alpha)
 const gloss=ctx.createRadialGradient(-r*.296,-r*.483,0,0,r*.03,r*1.065)
 circle(ctx,0,0,r,stops(gloss,[[0,mix(color,light,.873)],[.19,mix(color,light,.372)],[.469,color],[.84,mix(color,shade,.687)],[.972,mix(color,light,.126)],[1,light]]))
 ctx.shadowColor='transparent'
 ctx.beginPath();ctx.ellipse(-r*.305,-r*.614,r*.271,r*.115,-.383,0,tau)
 ctx.fillStyle=rgba(light,.876);ctx.fill()
 ctx.beginPath();ctx.ellipse(r*.526,r*.447,r*.238,r*.06,-.673,0,tau)
 ctx.fillStyle=rgba(light,.482);ctx.fill()
 ctx.restore()
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"lane":[0.034,0.24,0.001],"ball":[0.21,1,0.005],"depth":[0.08,1,0.005],"pigment":[0.092,0.98,0.002],"trail":[0.03,1,0.005]}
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
  const host=element('div',root,'view-marble-maze-silhouette')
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
    const c=colors(o,defaults),paper=o.paper
    const {txt,cap,width,rect,line,poly,ink,arc}=lettering(ctx,o)
    const num=(n,otherwise=0)=>Number.isFinite(Number(n))?Number(n):otherwise
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const format=(v,d=0)=>v.toLocaleString(o.locale||'en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
    const face=o.font,smallFace=o.captionFont||face
    for(const f of new Set([face,smallFace].filter(Boolean))){
      try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    }
    const initial=[o.pointerX,o.pointerY],aim=initial.slice(),focus=aim.slice()
    const vertical=0===1
    let engaged=0,pressure=0
    function announce(){
     const index=Number(vertical)
     host.setAttribute('aria-valuenow',String(round(aim[index]*100)))
     host.setAttribute('aria-valuetext',round(aim[index]*100)+'%')
    }
    function follow(dt){
     const m=reduced||o.lag===0?1:1-exp(-max(.01,dt)/o.lag)
     focus[0]=lerp(focus[0],aim[0],m);focus[1]=lerp(focus[1],aim[1],m)
     pressure=lerp(pressure,Number(engaged),m)
     if(abs(engaged-pressure)+abs(focus[0]-aim[0])+abs(focus[1]-aim[1])>.00021)animate()
     return [focus[0],focus[1],pressure]
    }
    function destination(x,y,on){
     aim[0]=clamp(x);aim[1]=clamp(y)
     engaged=Number(on)
     announce();request()
    }
    if(o.follow){
     host.setAttribute('role','slider');host.tabIndex=0
     host.setAttribute('aria-label',o.label)
     host.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
     host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','100')
     host.style.touchAction=vertical?'pan-x pinch-zoom':'pan-y pinch-zoom'
     announce()
     const trace=e=>{const [x,y]=point(e);destination(x/w,y/h,true)}
     const leave=()=>{if(o.returnHome)destination(initial[0],initial[1],false);else destination(aim[0],aim[1],false)}
     on(host,'pointermove',trace)
     on(host,'pointerdown',trace)
     on(host,'pointerleave',leave)
     on(host,'pointercancel',leave)
     on(host,'blur',leave)
     on(host,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const gap=e.shiftKey?.14:.03
       if(e.key==='Home'||e.key==='End'){const k=Number(e.key==='End');destination(vertical?aim[0]:k,vertical?k:aim[1],true)}
       else if(e.key==='Escape')destination(initial[0],initial[1],false)
       else if(e.key==='ArrowRight')destination(aim[0]+gap,aim[1],true)
       else if(e.key==='ArrowLeft')destination(aim[0]-gap,aim[1],true)
       else if(e.key==='ArrowUp')destination(aim[0],aim[1]-gap,true)
       else if(e.key==='ArrowDown')destination(aim[0],aim[1]+gap,true)
       else return
       e.preventDefault()
     })
    }else description(o.label)
    const arms=values('items',14)
    let beds,memory='',paths
    function machine(size){
     const d=clamp(round(size*ratio),120,1450),next=d
     if(memory===next)return
     memory=next
     const pts=values('path',64,2),rand=random(o.seed)
     const g=element('canvas');g.width=g.height=d
     const p=g.getContext('2d')
     const r=d*o.lane*.5
     p.lineCap=p.lineJoin='round'
     paths=arms.map((s,i)=>{
       const a=num(s.angle)*rad
       const curve=spline(pts.map(pt=>{const x=num(pt.x)-.5,y=num(pt.y)-.5;return {x:.5+cos(a)*x-sin(a)*y,y:.5+sin(a)*x+cos(a)*y}}),d,d,2.1,1.016)
       const path=new Path2D()
       for(const v of curve)path.lineTo(v.x,v.y)
       const stroke=(k,color,light=0)=>{
         p.save();p.translate(0,r*light)
         p.strokeStyle=color;p.lineWidth=max(.33,k*r);p.stroke(path);p.restore()
       }
       p.save();p.shadowColor=rgba('#5d4c35',o.depth*.42)
       p.shadowBlur=.507*r;p.shadowOffsetY=r*.265;p.shadowOffsetX=.079*r
       stroke(2.133,o.ink);p.restore()
       stroke(2.114,mix(o.ink,'#ffffff',.932))
       stroke(1.973,mix(o.ink,'#766650',o.depth*.379))
       for(let j=0;j<20;j++){
         const v=j/20
         stroke(1.879-1.026*v,mix(mix(o.ink,'#645846',o.depth*.21),o.ink,sqrt(v)),.184*v)
       }
       stroke(1.093,rgba('#ffffff',.47),.235)
       stroke(.38,rgba('#ffffff',.311),.459)
       return curve
     })
     beds=g
    }
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt)
     rect(0,0,w,h,paper);const D=min(w,h)*o.scale
     machine(D)
     const side=beds.width
     ctx.save();ctx.translate(w*.5,h*.5);ctx.rotate((o.angle+(y-.5)*a*18)*rad)
     ctx.scale(D/side,D/side);ctx.translate(-side*.5,-side*.5)
     ctx.drawImage(beds,0,0)
     const r=side*o.lane*.5
     for(let i=0;i<paths.length;i++){
       const path=paths[i],s=arms[i],rng=random(o.seed+i)
       const u=lerp(t+x,x,a)*num(s.direction,1)+num(s.phase)
       const k=.5-.482*cos(PI*u)
       const direction=sin(PI*u)*num(s.direction,1)<0?-1:1
       const v=lineAt(path,k),N=min(159,round(path.length*.56))
       ctx.lineCap=ctx.lineJoin='round'
       const trail=new Path2D()
       for(let j=0;j<=N;j++){
         const q=j/N,at=k-direction*o.trail*q
         if(at<0||at>1)break
         const {x,y,nx,ny}=lineAt(path,at)
         const R=r*.812
         const pin=rng()-.5
         if(q>.086&&rng()<.718)circle(ctx,x+nx*r*pin*1.471,y+ny*r*pin*1.471,r*(.008+.025*rng()),rgba(c(i),.682*(1-q)))
         circle(ctx,x,y,R,stops(ctx.createRadialGradient(x,y,0,x,y,R),[rgba(c(i),o.pigment*(1-q)**1.644*.192),rgba(c(i),0)]))
         trail.lineTo(x,y)
       }
       ctx.lineWidth=r*.085;ctx.strokeStyle=rgba(c(i),.14*o.pigment);ctx.stroke(trail)
       bead(ctx,v.x,v.y,r*o.ball,c(i))
     }
     ctx.restore();dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
