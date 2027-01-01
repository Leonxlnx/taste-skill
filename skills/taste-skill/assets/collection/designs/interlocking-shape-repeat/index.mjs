// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#130e29",
  "colors": [
    "#ff8059",
    "#ffbdcc",
    "#f3c35a",
    "#a7e1b4",
    "#11927d",
    "#2821b8"
  ],
  "size": 177,
  "rows": 2,
  "offset": 0.49,
  "turn": 2,
  "underprint": 0.46,
  "gutter": 0.058,
  "mode": "assorted",
  "alignY": 0.5,
  "scale": 1,
  "strength": 1,
  "grain": 0.25,
  "speed": 0,
  "seed": 925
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"size":[38,388,1],"rows":[1,9,1],"offset":[-1,1,0.01],"turn":[0,3,1],"underprint":[0,1,0.01],"gutter":[0,0.27,0.005],"alignY":[0,1,0.01]}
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
  const host=element('div',root,'view-interlocking-shape-repeat')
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
    const dye=colors(o,defaults),families=['fans','bridges','wedges','lobes']
    function unit(k,flip,col,second){
     ctx.save()
     if(flip){ctx.translate(2,0);ctx.scale(-1,1)}
     ctx.beginPath()
     if(k===0){ctx.moveTo(0,0);ctx.lineTo(.5,0);ctx.arc(.5,.5,.5,-PI*.5,PI*.5);ctx.lineTo(0,1)}
     if(k===1){ctx.moveTo(0,0);ctx.arc(0,.5,.5,-PI*.5,PI*.5);ctx.lineTo(0,0);ctx.moveTo(.5,0);ctx.lineTo(1,.5);ctx.lineTo(.5,1);ctx.lineTo(0,1);ctx.lineTo(0,0)}
     if(k===2){ctx.moveTo(0,0);ctx.lineTo(.63,0);ctx.lineTo(1,.5);ctx.lineTo(.63,1);ctx.lineTo(0,1)}
     if(k===3){ctx.moveTo(0,0);ctx.lineTo(.54,0);ctx.arc(.54,.23,.23,-PI/2,-.12);ctx.lineTo(1,.5);ctx.lineTo(.77,.77);ctx.arc(.54,.77,.23,0,PI/2);ctx.lineTo(0,1)}
     ctx.closePath();ctx.fillStyle=col;ctx.fill()
     ctx.clip()
     ctx.translate(.5,.5);ctx.rotate(o.turn*PI*.5);ctx.translate(-.5,-.5)
     ctx.globalAlpha=clamp(o.underprint*o.strength)
     ctx.fillStyle=second;ctx.beginPath()
     if(k===1||k===3){ctx.moveTo(.17,.5);ctx.lineTo(1,-.12);ctx.lineTo(1,1.12)}
     else{ctx.moveTo(.47,0);ctx.arc(.47,.5,.5,-PI*.5,PI*.5);ctx.lineTo(.47,1)}
     ctx.closePath();ctx.fill();ctx.restore()
    }
    return(w,h,t)=>{
     const s=min(h*.91/max(1,min(2,o.rows)),o.size*o.scale*(w<530?.78:1)),dx=(2+o.gutter)*s,dy=(1+o.gutter)*s
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
     ctx.globalAlpha=clamp(o.strength)
     for(let row=0;row<o.rows;row++){
       const shift=mod(t*.063*(row%2?-1:1),13)*dx
       const x0=w/2-s+(row%2?o.offset:0)*dx+shift
       const y=h*o.alignY-.5*(o.rows*dy-s*o.gutter)+row*dy
       for(let i=floor(-x0/dx);i*dx+x0<w;i++){
         const pick=random((o.seed+row*532361+mod(i,13)*45887)|0)
         const a=floor(pick()*6),b=(a+1+floor(pick()*3))%6
         const m=families.indexOf(o.mode)
         let k=m===-1?floor(pick()*4):m
         ctx.save();ctx.translate(x0+i*dx,y);ctx.scale(s,s)
         unit(k,false,dye(a),dye(b))
         unit(m===-1?floor(pick()*4):m,true,dye(pick()>.42?b:a),dye(pick()>.58?a:(b+2)%6))
         ctx.restore()
       }
     }
     ctx.globalAlpha=1
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
