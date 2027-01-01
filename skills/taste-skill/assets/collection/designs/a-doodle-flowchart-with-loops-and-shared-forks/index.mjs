// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#fff8eb",
  "ink": "#191f1b",
  "colors": [
    "#22211e",
    "#c5dcf4",
    "#ffcb8f",
    "#fb6d56",
    "#aad4b0",
    "#696de2"
  ],
  "nodes": [
    {
      "name": "Seed",
      "x": 0.83,
      "y": 0.239,
      "shape": "square",
      "fill": "bloom",
      "size": 1,
      "src": ""
    },
    {
      "name": "Plan",
      "x": 0.506,
      "y": 0.514,
      "shape": "diamond",
      "fill": "bars",
      "size": 1.114,
      "src": ""
    },
    {
      "name": "Review",
      "x": 0.15400000000000003,
      "y": 0.215,
      "shape": "square",
      "fill": "sketch",
      "size": 0.852,
      "src": ""
    },
    {
      "name": "Ideas",
      "x": 0.834,
      "y": 0.651,
      "shape": "disc",
      "fill": "grid",
      "size": 0.694,
      "src": ""
    },
    {
      "name": "Test",
      "x": 0.15500000000000003,
      "y": 0.774,
      "shape": "square",
      "fill": "grid",
      "size": 0.882,
      "src": ""
    },
    {
      "name": "Publish",
      "x": 0.61,
      "y": 0.861,
      "shape": "triangle",
      "fill": "solid",
      "size": 0.541,
      "src": ""
    }
  ],
  "arrows": [
    {
      "from": 0,
      "to": 2,
      "route": "loop"
    },
    {
      "from": 3,
      "to": 0,
      "route": "direct"
    },
    {
      "from": 3,
      "to": 1,
      "route": "direct"
    },
    {
      "from": 3,
      "to": 5,
      "route": "direct"
    },
    {
      "from": 1,
      "to": 2,
      "route": "fork"
    },
    {
      "from": 1,
      "to": 4,
      "route": "fork"
    }
  ],
  "weight": 2.86,
  "loop": 0.104,
  "wobble": 0.36,
  "seed": 260,
  "grain": 0.24,
  "scale": 1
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
function wiring(ctx){
 const tip=(x,y,a,lw,len,tone,closed=false)=>{
   const p=[[x+cos(a+2.56)*len,y+sin(a+2.56)*len],[x,y],[x+cos(a-2.56)*len,y+sin(a-2.56)*len]]
   ctx.beginPath();for(const q of p)ctx.lineTo(...q)
   ctx.lineWidth=lw;ctx.lineJoin='round';ctx.lineCap='round'
   if(closed){ctx.fillStyle=tone;ctx.fill()}else{ctx.strokeStyle=tone;ctx.stroke()}
 }
 const trace=(pts,width,color,{elbow=0,arrow=0,dash=null,phase=0,closed=false}={})=>{
   const p=pts.filter((xy,k)=>!k||hypot(xy[0]-pts[k-1][0],xy[1]-pts[k-1][1])>.001)
   if(p.length<2)return
   ctx.save();ctx.beginPath()
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round'
   ctx.moveTo(...p[0])
   const last=p.at(-1),v=p.at(-2)
   for(let j=1;j<p.length-1;j++){
      const [x,y]=p[j],a=p[j-1],b=p[j+1]
      if(elbow>0)ctx.arcTo(x,y,b[0],b[1],min(elbow,hypot(a[0]-x,a[1]-y)/2,hypot(b[0]-x,b[1]-y)/2))
      else ctx.lineTo(x,y)
   }
   ctx.lineTo(...last)
   if(dash){ctx.setLineDash(dash);ctx.lineDashOffset=-phase}
   ctx.stroke();ctx.restore()
   if(arrow>0)tip(...last,atan2(last[1]-v[1],last[0]-v[0]),width,arrow,color,closed)
 }
 const elbowAt=(p,u)=>{
   const lens=p.slice(1).map(([x,y],i)=>hypot(x-p[i][0],y-p[i][1]))
   const d=lens.reduce((s,x)=>s+x,0)
   let r=d*u
   for(let i=0;i<lens.length;i++){
     if(lens[i]>.001&&r<=lens[i])return p[i].map((x,j)=>lerp(x,p[i+1][j],r/lens[i]))
     r-=lens[i]
   }
   return p.at(-1)
 }
 const cubic=(a,b,c,d,k)=>a.map((v,i)=>v*(1-k)**3+3*b[i]*(1-k)**2*k+3*c[i]*k*k*(1-k)+d[i]*k**3)
 const wire=(p,width,color,arrow=0,dash=null,phase=0)=>{
    ctx.beginPath();ctx.moveTo(...p[0]);ctx.bezierCurveTo(...p[1],...p[2],...p[3])
    ctx.lineWidth=width;ctx.strokeStyle=color
    if(dash){ctx.setLineDash(dash);ctx.lineDashOffset=-phase}
    ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0
    if(arrow)tip(...p[3],atan2(p[3][1]-p[2][1],p[3][0]-p[2][0]),width,arrow,color)
 }
 const weave=(a,b,bend=.53,vertical=false)=>{
    if(vertical)return [a,[a[0],lerp(a[1],b[1],bend)],[b[0],lerp(b[1],a[1],bend)],b]
    return [a,[lerp(a[0],b[0],bend),a[1]],[lerp(b[0],a[0],bend),b[1]],b]
 }
 return {trace,tip,wire,cubic,weave,elbowAt}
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
  const limits={"scale":[0.57,1.23,0.005],"seed":[0,4294967295,1],"grain":[0,1,0.01],"weight":[0.87,5,0.05],"loop":[0,0.174,0.001],"wobble":[0,1,0.005]}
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
  const host=element('div',root,'view-a-doodle-flowchart-with-loops-and-shared-forks')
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
    const imageCache=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(imageCache.has(src))return imageCache.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     imageCache.set(src,picture)
     picture.src=src
     return picture
    }
    function show(image,x,y,w,h,fit='cover',posX=.5,posY=.5,context=ctx){
     if(!(image?.naturalWidth&&image.naturalHeight&&w>0&&h>0))return false
     const iw=image.naturalWidth,ih=image.naturalHeight
     const k=(fit==='contain'?min:max)(w/iw,h/ih)
     const a=min(w/k,iw),b=min(h/k,ih)
     context.drawImage(image,(iw-a)*posX,(ih-b)*posY,a,b,x+(w-a*k)*posX,y+(h-b*k)*posY,a*k,b*k)
     return true
    }
    function corner(x,y,w,h,r=0,context=ctx){
     context.beginPath()
     if(r>0)context.roundRect(x,y,w,h,min(r,w*.5,h*.5))
     else context.rect(x,y,w,h)
    }
    function crop(image,x,y,w,h,r=0,fit='cover',posX=.5,posY=.5){
     if(!(w>0&&h>0))return
     ctx.save();corner(x,y,w,h,r);ctx.clip();show(image,x,y,w,h,fit,posX,posY);ctx.restore()
    }
    const {trace,tip,wire,cubic,weave,elbowAt}=wiring(ctx)
    const nodes=values('nodes',18).map(s=>({...s,icon:load(s.src)}))
    const links=values('arrows',40).filter(s=>nodes[s.from]&&nodes[s.to]&&s.from!==s.to)
    description(links.map(s=>nodes[s.from].name+' → '+nodes[s.to].name).join('. '))
    return (w,h)=>{
     const unit=min(w,h),pen=clamp(unit/570,.57,1.93)*o.weight,rand=random(o.seed)
     const box=min(w,h*1.361),height=min(h,w*1.012),W=box*.96,H=height*.963
     rect(0,0,w,h,paper)
     const pts=nodes.map(v=>({x:w*.5+W*(clamp(num(v.x,.5))-.5),y:h*.5+H*(clamp(num(v.y,.5))-.5),r:unit*clamp(num(v.size,1),.31,1.477)*.123*o.scale,shape:v.shape}))
     const reach=(p,a)=>{
        const x=cos(a),y=sin(a)
        if(p.shape==='disc')return p.r
        if(p.shape==='diamond')return p.r*1.178/(abs(x)+abs(y))
        if(p.shape==='triangle')return p.r/max(.01,y,abs(x)*1.591-y*.65)
        return p.r/max(abs(x),abs(y))
     }
     function winding(A,B,loop){
       const dx=B.x-A.x,dy=B.y-A.y,a=atan2(dy,dx)
       const start=reach(A,a)+pen*1.483,stop=hypot(dx,dy)-reach(B,a+PI)-pen*2.087
       const D=stop-start,C=pen*o.wobble
       if(D<=1)return
       ctx.save();ctx.translate(A.x,A.y);ctx.rotate(a);ctx.translate(start,0)
       const curve=clamp(D*.085,-w*.027,w*.033)*o.wobble
       ctx.beginPath();ctx.moveTo(0,0)
       const r=loop?D*o.loop:0
       if(r>pen){
          ctx.bezierCurveTo(.189*D,curve,.29*D,-curve,.366*D,0)
          ctx.bezierCurveTo(.366*D+1.25*r,r*.327,.366*D+r,-1.836*r,.366*D,-r*1.284)
          ctx.bezierCurveTo(.366*D-.632*r,-r*.802,.366*D+.371*r,.57*r,.366*D+r*.904,r*.283)
          ctx.bezierCurveTo(D*.771,r*.496,D*.922,-C,D,0)
       }else ctx.bezierCurveTo(.304*D,curve*1.367,.722*D,-curve*2,D,0)
       ink(o.ink,pen);tip(D,0,.099,pen,pen*4.99,o.ink);ctx.restore()
     }
     for(let s of links){
       const a=pts[s.from],b=pts[s.to]
       if(s.route!=='fork'){winding(a,b,s.route==='loop');continue}
       const direction=Math.sign(b.x-a.x)||1,x=a.x+(reach(a,0)+pen*2.06)*direction
       const end=b.x-(reach(b,PI)+pen*2.08)*direction
       const stem=x+unit*.035*direction
       const side=Math.sign(b.y-a.y)||1,dy=min(abs(b.y-a.y),unit*.114)
       const dest=b.y-side*(reach(b,PI*.5)+pen*2.18)
       if(Math.sign(dest-a.y)!==side||abs(dest-a.y)<unit*.021){winding(a,b,false);continue}
       ctx.beginPath();ctx.moveTo(x,a.y);ctx.lineTo(stem,a.y)
       ctx.bezierCurveTo(b.x,a.y,b.x,dest-side*dy*.424,b.x,dest)
       ink(o.ink,pen);tip(b.x,dest,side*PI*.5,pen,pen*4.79,o.ink)
     }
     pts.forEach(({x,y,r,shape},i)=>{
       const v=nodes[i],color=c(i)
       ctx.save();ctx.translate(x,y)
       ctx.rotate((rand()-.5)*o.wobble*.124)
       ctx.beginPath()
       if(shape==='disc')ctx.arc(0,0,r,0,tau)
       else if(shape==='triangle'){ctx.moveTo(0,-r*1.24);ctx.lineTo(r,r*.917);ctx.lineTo(-r,r*.917);ctx.closePath()}
       else if(shape==='diamond'){const u=r*1.178;ctx.moveTo(-u,0);ctx.lineTo(0,u);ctx.lineTo(u,0);ctx.lineTo(0,-u);ctx.closePath()}
       else ctx.roundRect(-r,-r,r*2,r*2,r*.051)
       ctx.fillStyle=color;ctx.fill();ctx.clip()
       if(v.icon?.naturalWidth)show(v.icon,-r*.596,-r*.596,r*1.192,r*1.192,'contain')
       else if(v.fill==='bloom'){
          for(let j=0;j<9;j++){
             ctx.rotate(tau/9);ctx.beginPath()
             ctx.ellipse(0,-r*.384,r*.223,r*(.428+rand()*.044),0,0,tau)
             ctx.fillStyle=c(2);ctx.fill()
          }
          circle(ctx,0,0,r*.142,color)
       }else if(v.fill==='grid'){
          for(let j=-5;j<=5;j++){
             const k=r*j*.24,t=rgba(o.ink,.683)
             line(-r*1.3,k,r*1.3,k,t,pen*.297);line(k,-r*1.3,k,r*1.3,t,pen*.297)
          }
       }else if(v.fill==='sketch'){
          ctx.beginPath()
          for(let j=0;j<=314;j++){
             const u=j/314*tau
             const X=r*(.478*cos(3*u)+.307*cos(8*u+.3)),Y=r*(.328*sin(3*u+.3)+.502*sin(8*u))
             ctx.lineTo(X,Y)
          }
          ink(o.ink,pen*.794)
       }else if(v.fill==='bars'){
          ctx.rotate(-.246)
          for(let j=-6;j<=6;j++)rect(j*r*.343,-2*r,r*.149,4*r,rgba(o.ink,.754))
       }
       ctx.restore()
     })
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
