// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#e6d9bb",
  "colors": [
    "#0b383e",
    "#165153",
    "#087674",
    "#2b9795",
    "#4f83a4",
    "#143ca3"
  ],
  "pitch": 72,
  "grout": 2.1,
  "curve": 0.105,
  "jitter": 0.92,
  "relax": 0.47,
  "pool": 3.74,
  "translucency": 0.28,
  "fleck": 0.83,
  "wash": 0.42,
  "seed": 27854,
  "grain": 0.48,
  "strength": 1,
  "scale": 1,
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"pitch":[22,176,1],"grout":[0.5,8,0.1],"curve":[0,0.48,0.005],"jitter":[0.2,1.3,0.01],"relax":[0,0.95,0.01],"pool":[1.2,9,0.01],"translucency":[0,0.68,0.01],"fleck":[0,1.6,0.01],"wash":[0,0.84,0.01]}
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
  const host=element('div',root,'view-glazed-cellular-mosaic')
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
    const dye=colors(o,defaults),n=noise(o.seed+711),tile=element('canvas'),g=tile.getContext('2d',{willReadFrequently:true})
    let lastSize=''
    function build(w,h,r){
     const side=max(o.pitch*o.scale,sqrt(w*h/2100)),sx=ceil(w/side)+6,sy=ceil(h/side)+6
     tile.width=round(w*r);tile.height=round(h*r);g.setTransform(r,0,0,r,0,0);g.fillStyle=o.paper;g.fillRect(0,0,w,h)
     const rng=random(o.seed),sites=range(sx*sy,i=>[i%sx-2.65+(rng()-.5)*o.jitter,floor(i/sx)-2.65+(rng()-.5)*o.jitter])
     function cut(i){
      const [a,b]=sites[i],u=i%sx,v=floor(i/sx)
      let poly=[[a-2,b-2],[a+2,b-2],[a+2,b+2],[a-2,b+2]]
      for(let y=max(0,v-3);y<=min(sy-1,v+3);y++)for(let x=max(0,u-3);x<=min(sx-1,u+3);x++){
        const j=y*sx+x
        if(i===j||!poly.length)continue
        const [c,d]=sites[j],dx=c-a,dy=d-b,l=(c*c+d*d-a*a-b*b)/2
        if(dx*dx+dy*dy>10)continue
        let m=poly.at(-1),s=m[0]*dx+m[1]*dy-l
        const next=[]
        for(const z of poly){
          const f=z[0]*dx+z[1]*dy-l
          if((s<=0)!==(f<=0))next.push([lerp(m[0],z[0],s/(s-f)),lerp(m[1],z[1],s/(s-f))])
          if(f<=0)next.push(z)
          s=f;m=z
        }
        poly=next
      }
      return poly
     }
     if(o.relax>0){
       const relaxed=sites.map(([x,y],i)=>{
         const p=cut(i);let a=0,b=0
         for(const z of p){a+=z[0];b+=z[1]}
         return p.length?[lerp(x,a/p.length,o.relax),lerp(y,b/p.length,o.relax)]:[x,y]
       })
       for(let i=0;i<sites.length;i++)sites[i]=relaxed[i]
     }
     function warp(x,y){
       return [(x+.108*(n(x*2.7,y*2.7)-.5)+.22*(n(x*.72,y*.72)-.5))*side,
               (y+.108*(n(x*2.7+17,y*2.7)-.5)+.22*(n(x*.72+17,y*.72)-.5))*side]
     }
     g.lineJoin='round'
     for(let i=0;i<sites.length;i++){
       const [x,y]=sites[i],cx=x*side,cy=y*side
       if(cx<-side*1.35||cy<-side*1.35||cx>w+side*1.35||cy>h+side*1.35)continue
       const points=cut(i)
       if(points.length<3)continue
       const shape=new win.Path2D(),corners=points.map(([x,y])=>warp(x,y))
       for(let k=0;k<points.length;k++){
         const a=corners[(k-1+points.length)%points.length],b=corners[k],c=corners[(k+1)%points.length]
         const q=min(o.curve*side,.44*hypot(a[0]-b[0],a[1]-b[1]),.44*hypot(c[0]-b[0],c[1]-b[1]))
         if(!k)shape.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2)
         shape.arcTo(...b,...c,q)
       }
       shape.closePath()
       const p=n(x/o.pool+7.82,y/o.pool+9.4),t=clamp(1.38*p-.14+.28*(rng()-.5)),v=t*4.99
       const col=mix(dye(floor(v)),dye(floor(v)+1),fract(v))
       const sh=g.createLinearGradient(cx-side*.5,cy+side*.37,cx+side*.67,cy-side*.4)
       g.fillStyle=stops(sh,[mix(col,dye(0),.26),col,mix(col,o.paper,.13*rng())])
       g.globalAlpha=clamp(o.strength*(.99-(rng()<o.translucency?rng()*.49:.05*rng())))
       g.fill(shape)
       g.strokeStyle=mix(o.paper,col,.4);g.lineWidth=o.grout*1.96;g.stroke(shape)
       g.globalAlpha=1;g.strokeStyle=o.paper;g.lineWidth=o.grout;g.stroke(shape)
       g.save();g.clip(shape)
       const specks=min(side*side/39,226)*o.fleck
       for(let j=0;j<specks;j++){
         const px=rng()-.5,py=rng()-.5
         g.globalAlpha=clamp(o.strength*(.04+rng()*.18))
         g.fillStyle=rng()>.58?'#fbf8dc':'#051916'
         g.fillRect(cx+side*px*1.39,cy+side*py*1.39,.38+rng(),.65+pow(rng(),4)*side*.16)
       }
       if(rng()<.37*o.fleck){
         g.globalAlpha=clamp(.65*o.strength)
         circle(g,cx+(rng()-.5)*side*.49,cy+(rng()-.5)*side*.44,side*(.004+rng()*.02),'#071625')
       }
       g.restore();g.globalAlpha=1
     }
    }
    return (w,h,t,dt,ratio)=>{
     const key=[w,h,ratio].join('/')
     if(key!==lastSize){build(w,h,ratio);lastSize=key}
     ctx.drawImage(tile,0,0,w,h)
     ctx.save();ctx.globalCompositeOperation='screen'
     for(let j=0;j<2;j++){
       const x=w*(.32+.41*j+.17*sin(t*.4+j)),z=.33*w+.27*h
       const g=ctx.createLinearGradient(x-z*.5,h*.5+z*.38,x+z*.5,h*.5-z*.38)
       ctx.fillStyle=stops(g,[[0,rgba(dye(3),0)],[.42,rgba(dye(4),o.wash*.3)],[.55,rgba(o.paper,o.wash*.58)],[.556,rgba(dye(3),o.wash*.12)],[.59,rgba(dye(3),o.wash*.23)],[1,rgba(dye(3),0)]])
       ctx.fillRect(0,0,w,h)
     }
     ctx.restore()
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
