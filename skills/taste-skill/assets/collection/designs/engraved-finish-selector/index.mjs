// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Choose a finish",
  "first": 2,
  "items": [
    {
      "name": "Iris",
      "code": "01",
      "color": "#585990",
      "angle": 0,
      "height": 0.792,
      "reach": 0.427,
      "radius": 0.132,
      "rake": -0.17,
      "taper": 0.08,
      "seams": 0,
      "mark": true,
      "markImage": ""
    },
    {
      "name": "Lagoon",
      "code": "02",
      "color": "#609ca7",
      "angle": -1,
      "height": 0.927,
      "reach": 0.501,
      "radius": -1,
      "rake": 0.135,
      "taper": 0.088,
      "seams": 2,
      "mark": true,
      "markImage": ""
    },
    {
      "name": "Seville",
      "code": "03",
      "color": "#df641e",
      "angle": 1,
      "height": 0.975,
      "reach": 0.493,
      "radius": 0.146,
      "rake": -0.08,
      "taper": 0.14,
      "seams": 0,
      "mark": true,
      "markImage": ""
    },
    {
      "name": "Peony",
      "code": "04",
      "color": "#eaaaca",
      "angle": 0,
      "height": 0.764,
      "reach": 0.462,
      "radius": 0.042,
      "rake": 0.058,
      "taper": 0.015,
      "seams": 2,
      "mark": true,
      "markImage": ""
    }
  ],
  "markImage": "",
  "maskMode": "Alpha",
  "markScale": 1,
  "markOpacity": 0.83,
  "showNames": true,
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#eeeff0",
  "ink": "#1a1424",
  "angle": 0,
  "span": 88,
  "scale": 1,
  "rounding": 0.075,
  "depth": 0.04,
  "reflection": 0.82,
  "engrave": 0.145,
  "spacing": 0.041,
  "stroke": 0.00165,
  "grain": 0.25,
  "seed": 827,
  "lift": 0.092,
  "duration": 0.52,
  "pointerX": 0.5,
  "pointerY": 0.5,
  "follow": true,
  "returnHome": true,
  "lag": 0.125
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.66,1.38,0.01],"seed":[0,4294967295,1],"angle":[-42,42,1],"grain":[0,1,0.01],"first":[1,8,1],"markScale":[0.4,1.8,0.01],"markOpacity":[0,1,0.01],"span":[25,125,1],"rounding":[0,0.295,0.001],"depth":[0,0.082,0.001],"reflection":[0,1,0.01],"engrave":[0.042,0.305,0.001],"spacing":[0.016,0.12,0.001],"stroke":[0.0008,0.008,0.0001],"lift":[0,0.14,0.001],"duration":[0,1.25,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.75,0.005]}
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
  const host=element('div',root,'view-engraved-finish-selector')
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
    const values=(key,n,minSize)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const num=(n,d=0)=>Number.isFinite(Number(n))?Number(n):d
    const {txt,cap,rect}=lettering(ctx,o)
    const samples=values('items',8,2).map((s,i)=>{
     const fallback=defaults.items[i%defaults.items.length]
     return {...fallback,...s,color:/^#[0-9a-f]{6}$/i.test(s?.color)?s.color:fallback.color}
    })
    const count=samples.length,white='#fffdf8'
    for(const [weight,font] of [[560,o.font],[500,o.captionFont]]){
     try{doc.fonts?.load(weight+' 16px '+font).then(request,()=>{})}catch{}
    }
    // Read the alpha or monochrome ink once. Cache the two impressions that form the bevel.
    const masks=new Map()
    for(const s of samples){
     const src=s.mark&&(s.markImage||o.markImage)
     if(!src||masks.has(src))continue
     const img=element('img')
     masks.set(src,null)
     if(/^https?:\/\//i.test(src))img.crossOrigin='anonymous'
     img.decoding='async'
     on(img,'load',()=>{
       if(!alive||!img.naturalWidth)return
       const k=min(1,768/max(img.naturalWidth,img.naturalHeight))
       const a=element('canvas'),b=element('canvas')
       a.width=b.width=max(1,round(k*img.naturalWidth))
       a.height=b.height=max(1,round(k*img.naturalHeight))
       const g=a.getContext('2d',{willReadFrequently:true}),j=b.getContext('2d')
       g.drawImage(img,0,0,a.width,a.height)
       try{
         const pixels=g.getImageData(0,0,a.width,a.height),p=pixels.data
         for(let i=0;i<p.length;i+=4){
           const l=(.213*p[i]+.715*p[i+1]+.072*p[i+2])/255
           p[i+3]*=o.maskMode==='Dark'?1-l:o.maskMode==='Light'?l:1
           p[i]=p[i+1]=p[i+2]=255
         }
         g.putImageData(pixels,0,0)
       }catch{return}
       j.drawImage(a,0,0)
       j.globalCompositeOperation='source-in';j.fillStyle=o.ink;j.fillRect(0,0,b.width,b.height)
       masks.set(src,[a,b])
       dispose(()=>{a.width=a.height=b.width=b.height=1})
       request()
     })
     dispose(()=>img.removeAttribute('src'))
     img.src=src
    }
    dispose(()=>masks.clear())
    // The four edge normals also define the parallel outlines for the recessed seams.
    function profile(vertices,radius){
     const edges=vertices.map(([x,y],i)=>{
       const [u,v]=vertices[(i+1)%4],len=max(.001,hypot(u-x,v-y))
       return [(y-v)/len,(u-x)/len]
     })
     return q=>{
       const xy=vertices.map(([x,y],i)=>{
         const [a,b]=edges[(i+3)%4],[u,v]=edges[i],z=q/max(.001,1+a*u+b*v)
         return [x+z*(a+u),y+z*(b+v)]
       })
       const path=new win.Path2D()
       path.moveTo((xy[0][0]+xy[3][0])/2,(xy[0][1]+xy[3][1])/2)
       for(let i=0;i<4;i++)path.arcTo(...xy[i],...xy[(i+1)%4],max(0,radius-q))
       path.closePath()
       return path
     }
    }
    let current=clamp(o.first-1,0,count-1),active=range(count,i=>+(i===current)),from=active.slice(),time=1
    const aim=[o.pointerX,o.pointerY],focus=aim.slice(),hit=[]
    let down=null
    host.tabIndex=0
    host.style.color=o.ink
    host.setAttribute('role','slider')
    host.setAttribute('aria-label',o.label)
    host.setAttribute('aria-valuemin','1')
    host.setAttribute('aria-valuemax',String(count))
    function selection(){
     const {name,code,color}=samples[current]
     host.setAttribute('aria-valuenow',String(current+1))
     host.setAttribute('aria-valuetext',[name,code,color].filter(Boolean).join(' · '))
     return {index:current,name,code,color}
    }
    selection()
    function pick(index){
     const next=clamp(index,0,count-1)
     if(next===current)return
     current=next;from=active.slice();time=0
     const detail=selection()
     request()
     host.dispatchEvent(new win.CustomEvent('swatchchange',{bubbles:true,detail}))
    }
    function hitTest([x,y]){
     ctx.save();ctx.resetTransform()
     let i=hit.length
     while(i--){
       const {cx,cy,a,path}=hit[i],u=x-cx,v=y-cy
       if(ctx.isPointInPath(path,u*cos(a)+v*sin(a),v*cos(a)-u*sin(a)))break
     }
     ctx.restore()
     return i
    }
    function track(p){
     if(o.follow&&!reduced){aim[0]=clamp(p[0]/w);aim[1]=clamp(p[1]/h);request()}
    }
    function leave(){
     if(o.returnHome){aim[0]=o.pointerX;aim[1]=o.pointerY;request()}
     host.style.cursor=''
    }
    on(host,'pointermove',ev=>{
     if(!ev.isPrimary)return
     const p=point(ev)
     if(ev.pointerType!=='touch')host.style.cursor=hitTest(p)>=0?'pointer':''
     track(p)
    })
    on(host,'pointerdown',ev=>{
     if(!ev.isPrimary||ev.button!==0)return
     const p=point(ev)
     down={p,id:ev.pointerId,index:hitTest(p)}
     host.setPointerCapture(ev.pointerId)
     track(p)
    })
    on(host,'pointerup',ev=>{
     if(down?.id!==ev.pointerId)return
     const {p,index}=down,[x,y]=point(ev),dx=x-p[0],dy=y-p[1]
     down=null
     if(ev.pointerType==='touch')leave()
     if(abs(dx)>min(54,w*.11)&&abs(dx)>abs(dy))pick(current+Math.sign(dx))
     else if(index>=0&&hypot(dx,dy)<12)pick(index)
    })
    on(host,'lostpointercapture',()=>{down=null})
    on(host,'pointercancel',()=>{down=null;leave()})
    on(host,'pointerleave',leave)
    on(host,'blur',leave)
    on(host,'keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey)return
     const next=({ArrowRight:current+1,ArrowUp:current+1,ArrowLeft:current-1,ArrowDown:current-1,Home:0,End:count-1})[e.key]
     if(Number.isFinite(next)){e.preventDefault();pick(next)}
    })
    function stamp(s,r,L,rake,chosen,i){
     if(!(o.markOpacity>0))return
     const mark=s.mark&&masks.get(s.markImage||o.markImage)
     const size=r*.45*o.markScale
     ctx.save();ctx.translate(0,-L+r*.593);ctx.rotate(atan2(rake,1));ctx.translate(i===count-1?0:count>4?-r*.178:i===0?-r*.354:-r*.051,0)
     const offset=max(.62/ratio,r*.006)
     // The pale lower lip and dark upper cut share exactly the same artwork.
     for(const bright of [true,false]){
       const y=bright?offset:0
       const alpha=(bright?.87:.818)*o.markOpacity*(.69+.31*chosen)
       const ink=bright?white:o.ink
       if(mark){
         const pic=mark[bright?0:1],k=min(size/pic.height,r*1.16/pic.width)
         const W=pic.width*k,H=pic.height*k
         ctx.globalAlpha=alpha
         ctx.drawImage(pic,-W/2,y-H/2,W,H)
         ctx.globalAlpha=1
       }else if(s.mark&&s.code)txt(s.code,0,y,size,rgba(ink,alpha),560,'center',r*1.11,o.font,-.058)
       if(o.showNames&&s.name){
         const top=y+(s.mark?max(.32*r,size*.6):0)
         cap(String(s.name).toLocaleUpperCase(),0,top,max(10,r*.108),rgba(ink,alpha*1.58),'center',r*(i===0?.81:count>4?.97:1.22))
       }
     }
     ctx.restore()
    }
    return (w,h,t,dt,ratio)=>{
     const still=reduced||!o.duration
     time=still?1:min(1,time+dt/o.duration)
     const eased=1-pow(1-time,4)*(1+4*time)
     const step=reduced||!o.lag?1:1-exp(-max(.008,dt)/o.lag)
     for(let i=0;i<2;i++)focus[i]=lerp(focus[i],aim[i],step)
     if(time<1||abs(focus[0]-aim[0])+abs(focus[1]-aim[1])>.0003)animate()
     const [x,y]=focus
     active=from.map((v,i)=>lerp(v,+(current===i),eased))
     const D=min(w*.68,h*.94)*o.scale,cx=w*.51,cy=h*.5+D*lerp(.662,.288,smooth(.985,1.226,h/w))
     const density=min(1,pow(4/count,1.3))
     rect(0,0,w,h,o.paper)
     hit.length=0
     for(let i=0;i<count;i++){
       const s=samples[i],chosen=active[i],k=s.color
       const r=.5*D*clamp(num(s.reach,.46),.18,.88)*density
       const L=D*(clamp(num(s.height,.9),.48,1.3)+chosen*o.lift)
       const rake=clamp(num(s.rake),-.3,.3),bottom=r*(1-clamp(num(s.taper),-.12,.45))
       const factor=count===2?.59:1
       const offset=active.reduce((a,v,j)=>a+v*Math.sign(i-j),0)
       const a=rad*(o.angle+clamp(num(s.angle),-90,90)+(i/(count-1)-.5)*o.span*factor*(1+.165*(x-.5))+3.06*offset)
       const R=min(r*.69,D*(num(s.radius,-1)<0?o.rounding:num(s.radius)))
       const q=profile([[-r,-L-r*rake],[r,-L+r*rake],[bottom,D*.36],[-bottom,D*.36]],R)
       const path=q(0)
       hit.push({cx,cy,a,path})
       ctx.save();ctx.translate(cx,cy);ctx.rotate(a)
       const depth=D*o.depth*density,dx=depth*(-.91*cos(a)+.41*sin(a)),dy=depth*(.41*cos(a)+.91*sin(a))
       const dark=mix(k,o.ink,.52)
       const fillPath=paint=>{ctx.fillStyle=paint;ctx.fill(path)}
       const strokePath=(p,color,size)=>{ctx.strokeStyle=color;ctx.lineWidth=size;ctx.stroke(p)}
       ctx.save()
       ctx.translate(dx,dy)
       ctx.shadowBlur=D*density*(.071+.014*chosen)*ratio
       ctx.shadowOffsetX=-D*.029*ratio;ctx.shadowOffsetY=D*.008*ratio;ctx.shadowColor=rgba(o.ink,.43)
       fillPath(dark)
       ctx.restore()
       const layers=min(36,ceil(depth*ratio))
       for(let j=layers;j>0;j--){
         const f=j/layers,z=exp(-pow((f-.72)/.18,2))
         ctx.save();ctx.translate(dx*f,dy*f)
         fillPath(mix(mix(k,o.ink,.64-.49*pow(1-f,2)),white,.69*z))
         ctx.restore()
       }
       const face=stops(ctx.createLinearGradient(-r,-L,r,-L+.51*D),[
        [0,mix(k,white,.094)],[.197,k],[.39,mix(k,white,.035)],[.85,mix(k,o.ink,.345)],[1,mix(k,o.ink,.46)]
       ])
       fillPath(face)
       ctx.clip(path)
       const X=-r*.35+r*(x-.5)*1.21-1.11*r*sin(a)
       fillPath(stops(ctx.createLinearGradient(X-r,-L,X+r,-L+.157*D),[
         [0,rgba(white,0)],[.22,rgba(white,.08*o.reflection)],[.43,rgba(white,.49*o.reflection)],[.57,rgba(white,.21*o.reflection)],[1,rgba(white,0)]
       ]))
       const ny=-L+r*rake
       fillPath(stops(ctx.createLinearGradient(r,ny,r-D*.195*rake,ny+D*(.126+.24*y)),[
        [0,rgba(white,.62*o.reflection)],[.026,rgba(white,.09*o.reflection)],[.099,rgba(white,.23*o.reflection)],[1,rgba(white,0)]
       ]))
       fillPath(stops(ctx.createLinearGradient(-r,0,r,0),[
        [0,rgba(o.ink,.4)],[.058,rgba(o.ink,.068)],[.21,rgba(o.ink,0)],[.89,rgba(o.ink,.016)],[1,rgba(o.ink,.42)]
       ]))
       strokePath(path,rgba(white,.47+.41*chosen),max(1.3,D*.0026))
       const weight=max(.52,D*o.stroke)
       for(let j=0;j<clamp(round(num(s.seams)),0,3);j++){
         const seam=q((o.engrave+o.spacing*j)*r)
         strokePath(seam,rgba(o.ink,.23),weight)
         ctx.save();ctx.translate(0,max(.44,weight*.76))
         strokePath(seam,rgba(white,(.8-.22*j)*(.84+.16*chosen)),weight)
         ctx.restore()
       }
       stamp(s,r,L,rake,chosen,i)
       ctx.restore()
     }
     // Portrait mounts reveal the binding post at the shared pivot.
     const pin=D*.035*density
     if(cy+pin<h){
       const shine=stops(ctx.createLinearGradient(cx-pin,cy-pin,cx+pin,cy+pin),[o.ink,'#ece9e6','#8a8684','#f3f1ea',o.ink])
       ctx.save();ctx.translate(cx,cy)
       ctx.shadowBlur=pin*.42*ratio;ctx.shadowOffsetY=pin*.24*ratio;ctx.shadowColor=rgba(o.ink,.57)
       circle(ctx,0,0,pin*1.14,rgba(o.ink,.63))
       ctx.restore()
       circle(ctx,cx,cy,pin,shine)
       circle(ctx,cx,cy,pin*.63,rgba(o.ink,.58))
       circle(ctx,cx,cy,pin*.49,mix(samples.at(-1).color,o.ink,.36))
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
