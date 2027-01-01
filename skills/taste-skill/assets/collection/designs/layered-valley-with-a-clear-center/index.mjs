// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#0c1a34",
  "colors": [
    "#1d3764",
    "#7b96b7",
    "#ffc995",
    "#6d7f9c",
    "#182e4a",
    "#071628"
  ],
  "opening": 0.48,
  "clearWidth": 0.294,
  "horizon": 0.754,
  "peaks": 0.345,
  "roughness": 0.88,
  "trees": 117,
  "bridge": true,
  "span": 0.46,
  "piers": 6,
  "grain": 0.25,
  "seed": 905,
  "scale": 1,
  "strength": 1,
  "speed": 0.39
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"opening":[0.1,0.9,0.005],"clearWidth":[0.03,0.72,0.005],"horizon":[0.46,0.92,0.005],"peaks":[0.13,0.69,0.005],"roughness":[0.18,1.58,0.01],"trees":[0,276,1],"span":[0.19,0.82,0.005],"piers":[2,12,1]}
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
  const host=element('div',root,'view-layered-valley-with-a-clear-center')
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
    const dye=colors(o,defaults),n=noise(o.seed),under=element('canvas'),g=under.getContext('2d',{willReadFrequently:true})
    let last=''
    function build(w,h,r){
     const pr=random(o.seed),s=min(w,h),z=h*o.horizon,terrain=s*o.scale
     under.width=round(w*r);under.height=round(h*r);g.setTransform(r,0,0,r,0,0)
     const sky=stops(g.createLinearGradient(0,0,0,z),[[0,o.paper],[.38,dye(0)],[.82,dye(1)],[1,dye(2)]])
     g.fillStyle=sky;g.fillRect(0,0,w,h)
     const glow=g.createRadialGradient(w*o.opening,z,0,w*o.opening,z,s*.43)
     g.fillStyle=stops(glow,[rgba(dye(2),.9),rgba(dye(2),.18),rgba(dye(2),0)])
     g.fillRect(0,0,w,h)
     function level(i,x){
       const u=x/w,d=abs(u-o.opening)
       const guard=smooth(o.clearWidth*.34,.57,d)
       const a=x/terrain
       let f=0,amp=.54
       for(let j=0;j<7;j++){
         const v=n(a*pow(2,j)*4.84+i*31.1,j*24.45+i)
         f+=amp*(abs(v-.53)*2-.38);amp*=.53
       }
       const ridge=.22*sin(14*a+.64*i)+.6*o.roughness*f
       const dy=(h-z)*.23*i
       return z+dy-terrain*o.peaks*((.89+.14*i)*guard+(.9*guard+.14)*ridge+.146)
     }
     for(let i=0;i<5;i++){
       const near=i===4,mid=i===3
       const high=mix(dye(3),dye(4),clamp(i*.39)),ink=mix(high,dye(5),max(0,(i-1)/3))
       if(near&&o.bridge){
         const x0=w*(o.opening-o.span*.5),x1=w*(o.opening+o.span*.5),y=z+.46*(h-z)
         const thick=max(1,s*.017),span=(x1-x0)/o.piers
         g.fillStyle=ink
         g.fillRect(x0-span*1.1,y,x1-x0+span*2.2,thick)
         g.fillRect(x0-span*1.1,y-thick*.54,x1-x0+span*2.2,.7)
         for(let k=-1;k<=o.piers;k++){
           const x=x0+k*span
           g.beginPath();g.moveTo(x,y);g.lineTo(x+span,y);g.lineTo(x+span,h)
           g.lineTo(x+span*.94,h);g.lineTo(x+span*.94,y+thick*3.1)
           g.bezierCurveTo(x+span*.94,y+thick*.6,x+span*.06,y+thick*.6,x+span*.06,y+thick*3.1)
           g.lineTo(x+span*.06,h);g.lineTo(x,h);g.fill()
           for(let j=0;j<9;j++)g.fillRect(x+j*span/9,y-thick*.54,.64,thick)
         }
       }
       const step=max(.72,w/2000),row=range(ceil(w/step)+1,j=>level(i,j*step))
       g.beginPath();g.moveTo(0,h)
       for(let j=0;j<row.length;j++)g.lineTo(j*step,row[j])
       g.lineTo(w,h);g.closePath()
       g.fillStyle=stops(g.createLinearGradient(0,z-terrain*.34,0,h),[ink,mix(ink,dye(1),near?0:.26)]);g.fill()
       if(i<3){
         const tint=mix(dye(2),dye(1),.59)
         for(let j=0;j<row.length-1;j++){
           const x=j*step,y=row[j],d=abs(x/w-o.opening),sun=clamp(.19+(row[j+1]-y)/step*.31)
           g.fillStyle=rgba(tint,sun*smooth(.068,.44,d)*.38*o.strength)
           g.fillRect(x,y,step+.1,(1+pr()*4)+s*.05*pow(n(x/13,i*7),2))
         }
       }else if(o.trees){
         g.fillStyle=ink
         for(let j=0;j<o.trees;j++){
           const x=pr()*w,y=level(i,x)
           const f=clamp((abs(x/w-o.opening)-.18)*3.3),b=terrain*(.021+.147*pr()**3)*f*(near?1:.49)
           if(b<1)continue
           const lean=(pr()-.5)*b*.13
           g.beginPath();g.moveTo(x+lean,y-b)
           for(let side of [-1,1]){
             for(let k=0;k<23;k++){
               const p=side<0?k/22:1-k/22
               const reach=b*p*(.041+.099*pr())*side
               g.lineTo(x+lean*(1-p)+reach,y-b+p*b*1.26)
             }
           }
           g.fill()
         }
       }
     }
    }
    const r=random(o.seed+3),stars=range(165,()=>[r(),r()*.62,r(),r()*tau])
    return (w,h,t,dt,ratio)=>{
     const key=[w,h,ratio].join()
     if(last!==key){build(w,h,ratio);last=key}
     ctx.drawImage(under,0,0,w,h)
     for(const [x,y,a,z] of stars){
       ctx.globalAlpha=clamp(o.strength*(.23+.19*sin(z+t*1.53))*smooth(.43,.11,y))
       circle(ctx,x*w,y*h,a*.83+.17,'#ffffee')
     }
     ctx.globalAlpha=1
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
