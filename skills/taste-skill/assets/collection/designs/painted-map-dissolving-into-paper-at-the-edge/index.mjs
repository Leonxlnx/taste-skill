// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "label": "Plants along an illustrated country walk",
  "paper": "#f8f6ee",
  "colors": [
    "#efce83",
    "#d3c36f",
    "#ba713c",
    "#94a34c",
    "#49705e",
    "#243c2b",
    "#92baca",
    "#9e4830"
  ],
  "outline": "#4f4235",
  "typeColor": "#302b23",
  "roadColor": "#fffcf4",
  "painting": "",
  "mask": "",
  "aspect": 1.266,
  "scale": 1,
  "centerX": 0.5,
  "centerY": 0.49,
  "irregularity": 0.88,
  "edge": 0.96,
  "wash": 0.89,
  "branches": 1,
  "grain": 0.17,
  "seed": 702,
  "legend": "Top left",
  "keySize": 1,
  "markerSize": 1,
  "first": 4,
  "drawRoad": true,
  "roadWidth": 1,
  "route": [
    {
      "x": 0.034,
      "y": 0.108
    },
    {
      "x": 0.168,
      "y": 0.19
    },
    {
      "x": 0.32,
      "y": 0.312
    },
    {
      "x": 0.436,
      "y": 0.39
    },
    {
      "x": 0.57,
      "y": 0.456
    },
    {
      "x": 0.72,
      "y": 0.588
    },
    {
      "x": 0.82,
      "y": 0.666
    },
    {
      "x": 0.999,
      "y": 0.788
    }
  ],
  "categories": [
    {
      "key": "flower",
      "name": "In flower",
      "color": "#bc3f2a",
      "src": ""
    },
    {
      "key": "fruit",
      "name": "In fruit",
      "color": "#356840",
      "src": ""
    }
  ],
  "stops": [
    {
      "name": "Wood sorrel",
      "distance": 0.176,
      "key": "flower"
    },
    {
      "name": "Wild strawberry",
      "distance": 0.259,
      "key": "fruit"
    },
    {
      "name": "Dog rose",
      "distance": 0.348,
      "key": "flower"
    },
    {
      "name": "Blackberry",
      "distance": 0.456,
      "key": "fruit"
    },
    {
      "name": "Hawthorn",
      "distance": 0.558,
      "key": "fruit"
    },
    {
      "name": "Chicory",
      "distance": 0.687,
      "key": "flower"
    },
    {
      "name": "Red clover",
      "distance": 0.785,
      "key": "flower"
    }
  ]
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.57,1.56,0.005],"seed":[0,4294967295,1],"grain":[0,1,0.01],"aspect":[0.68,2.4,0.001],"centerX":[0.18,0.82,0.005],"centerY":[0.22,0.78,0.005],"irregularity":[0,1.5,0.01],"edge":[0,1.2,0.005],"wash":[0.28,1,0.005],"branches":[0.12,1.45,0.01],"keySize":[0.7,1.3,0.01],"markerSize":[0.6,1.4,0.01],"first":[1,36,1],"roadWidth":[0.5,2,0.005]}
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
  const host=element('div',root,'view-painted-map-dissolving-into-paper-at-the-edge')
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
    function cursor(size,initial,hit,label,options={}){
      let active=clamp(round(initial),0,size-1)
      const announce=()=>{
        host.setAttribute('aria-valuenow',String(active+1))
        host.setAttribute('aria-valuetext',label(active))
        options.changed?.(active)
        request()
      }
      const jump=i=>{
        const v=clamp(round(i),0,size-1)
        if(Number.isFinite(v)&&v!==active){active=v;announce()}
      }
      host.tabIndex=0
      host.style.touchAction=options.touch||'pan-y'
      host.setAttribute('role','slider')
      host.setAttribute('aria-label',options.name||'Choose a value')
      host.setAttribute('aria-valuemin','1')
      host.setAttribute('aria-valuemax',String(size))
      const use=e=>{
        const i=hit(...point(e))
        host.style.cursor=i>=0?'pointer':''
        if(i>=0)jump(i)
      }
      on(host,'pointermove',ev=>{if(!options.click||ev.buttons===1)use(ev)})
      on(host,'pointerdown',ev=>{if(ev.button===0)use(ev)})
      on(host,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        const keys={Home:0,End:size-1,ArrowRight:active+1,ArrowLeft:active-1,ArrowDown:active-1,ArrowUp:active+1}
        if(Object.hasOwn(keys,e.key)){e.preventDefault();jump(keys[e.key])}
      })
      announce()
      return Object.assign(()=>active,{jump})
    }
    // The painting, the road and its survey marks share the same coordinates.
    const W=1024,H=808
    const cats=values('categories',7),icons=cats.map(r=>load(r.src)),events=values('stops',36)
    const paint=load(o.painting),mask=load(o.mask)
    const ready=image=>image?.complete&&image.naturalWidth>0
    const waiting=image=>image&&!image.complete
    const coords=values('route',60,2).map(p=>({x:num(p.x,.5),y:num(p.y,.5)}))
    const route=spline(coords,W,H,2)
    const places=events.map(row=>{
      const category=max(0,cats.findIndex(c=>c.key===row.key))
      return {name:row.name,category,...lineAt(route,clamp(num(row.distance)))}
    })
    const list=places.map(r=>r.name+', '+cats[r.category].name)
    host.setAttribute('aria-description',list.join('. '))
    const nib=o.outline
    function sheet(width,height){
     const surface=element('canvas');surface.width=width;surface.height=height
     return surface
    }
    function landscape(){
     const rng=random(o.seed),grain=noise(o.seed+53),wander=o.irregularity
     const stock=sheet(1638,1293),g=stock.getContext('2d')
     const S=stock.width/W,V=stock.height/H
     g.scale(S,V);g.lineCap='round';g.lineJoin='round'
     const {rect,poly,ink,arc,line}=lettering(g,o)
     const jitter=mag=>(rng()-.5)*mag*2
     const any=seq=>seq[floor(rng()*seq.length)]
     const dot=(x,y,r,dye)=>circle(g,x,y,r,dye)
     const bytes=new Map();const veil=(dye,a)=>{if(!bytes.has(dye))bytes.set(dye,'rgba('+rgb(dye).join(',')+',');return bytes.get(dye)+clamp(a)+')'}
     // A loaded brush splits around corners. Wash and ink follow independent
     // perturbations of each control polygon.
     function rough(pts,r=.95,step=5,loop=true){
       const a=[]
       for(let j=0;j<pts.length-(loop?0:1);j++){
         const [x,y]=pts[j],[u,v]=pts[(j+1)%pts.length],n=ceil(hypot(x-u,y-v)/step)
         for(let k=0;k<n;k++){
           const t=k/n,dx=lerp(x,u,t),dy=lerp(y,v,t)
           a.push([dx+wander*r*(jitter(.52)+2*grain(dx*.061,dy*.05)-1),dy+wander*r*(jitter(.48)+2*grain(dy*.068,dx*.05)-1)])
         }
       }
       if(!loop)a.push(pts.at(-1))
       return a
     }
     function spill(x,y,l,b,r=.25,n=13){
       const phase=rng()*tau
       return range(n,i=>{
          const a=i/n*tau+phase,k=1+jitter(r)*wander
          return [x+l*cos(a)*k,y+b*sin(a)*k]
       })
     }
     function dab(x,y,l,b,color,amount,r=.33,outline=''){
        poly(spill(x,y,l,b,r),veil(color,amount),outline,.6)
     }
     function wash(pts,color,alpha=1,lineAlpha=.4){
       poly(rough(pts,4.6,4),veil(color,.21*alpha))
       poly(rough(pts,1.3,4),veil(color,.41*alpha))
       poly(rough(pts,2.8,5),veil(color,.22*alpha))
       if(lineAlpha)poly(rough(pts,.9), '',veil(nib,lineAlpha),.79,true)
     }
     function pen(pts,color,lw=.83,shake=.7,step=4){
       poly(rough(pts,shake,step,false),'',color,lw)
     }
     function short(x,y,l,b,color,density=1){
        for(let i=0;i<density;i++){
          const X=x+jitter(l),Y=y+jitter(b)
          line(X,Y,X+jitter(1.7),Y+rng()*2.2,veil(color,.24+rng()*.49),.42+rng()*.57)
        }
     }
     function canopy(x,y,r=12,weight=1){
       const tint=rng(),dark=mix(c(5),nib,.12+rng()*.35)
       const leaf=tint>.36?mix(c(4),c(3),rng()):mix(c(3),c(1),rng()*.86)
       const sun=mix(leaf,c(0),.21+rng()*.47)
       const q=spill(x,y,r*(.83+rng()*.21),r*(.83+rng()*.33),.32,22)
       const shadow=q.map(([a,b])=>[a+r*.47,b+r*.38])
       poly(shadow,veil(dark,.36*weight))
       if(r>7){
         const cap=q.slice(0,8).map(([ax,ay])=>[ax+r*.46,ay+r*.39])
         poly(cap,'',veil(nib,.51*weight),.81)
       }
       poly(rough(q,.94,3.8),veil(dark,.45*weight))
       poly(q,veil(leaf,.72*weight),veil(dark,.78*weight),.78)
       for(let i=0;i<7;i++){
          const a=tau*(i+rng()*.2)/7
          const k=r*(.45+rng()*.3),X=x+cos(a)*k,Y=y+sin(a)*k
          const color=X+Y<x+y?sun:leaf
          const pts=spill(X,Y,r*(.25+rng()*.31),r*(.28+rng()*.25),.28,8)
          poly(pts,veil(color,(.31+rng()*.34)*weight))
          if(i<2||i===6)poly(pts.slice(0,5),'',veil(dark,.91*weight),.72+rng()*.56)
       }
       dab(x-r*.28,y-r*.21,r*.56,r*.56,sun,.56*weight)
       if(r>9){
         const u=x+r*.55,v=y+r*.78
         pen([[x+r*.07,y+r*.29],[u,v],[x+r*.43,y+r*1.07]],veil(nib,.72*weight),.88,.34,2)
         line(u,v,x+r*.64,y+r*.25,veil(nib,.78*weight),.77)
         short(x+r*.51,y+r*.4,r*.61,r*.53,dark,9)
         const rootX=x+r*.78,rootY=y+r*1.12
         const twig=veil(mix(nib,c(5),.44),.92*weight)
         pen([[rootX+1.6,rootY+1.9],[rootX-1,rootY-2],[x+r*.41,y+r*.68],[x+r*.23,y+r*.37]],twig,1.34,.4,2)
         pen([[x+r*.27,y+r*.56],[x+r*.33,y+r*.43],[x+r*.62,y+r*.2]],twig,.85,.58,2)
         pen([[rootX-2,rootY-3],[x+r*.07,y+r*.76],[x-r*.18,y+r*.54]],twig,.8,.33,1.5)
         pen([[x-r*.71,y+r*.21],[x-r*.64,y+r*.47],[x-r*.35,y+r*.38]],veil(dark,.73),.72,.57,1.5)
         dab(x-r*.36,y-r*.41,r*.43,r*.31,paper,.15*weight,.46)
       }
       short(x,y,r*.67,r*.69,sun,3)
       if(rng()<.36)dot(x+jitter(r*1.35),y+jitter(r*1.42),.63+rng()*1.34,veil(leaf,.58))
     }
     const trees=[]
     function stand(x,y,u,v,r=10,thick=1,opacity=1){
        const len=hypot(u-x,v-y)
        const n=max(1,round(len/(r*1.06)*thick*o.branches))
        pen([[x,y],[u,v]],veil(c(4),opacity*.15),r*1.8,r*.62,r)
        for(let i=0;i<n;i++){
          const s=(i+rng()*.8)/n
          const X=lerp(x,u,s)+jitter(r*.67),Y=lerp(y,v,s)+jitter(r*.93)
          trees.push([X,Y,r*(.49+rng()*.88),opacity*(.79+rng()*.21)])
          if(rng()<.34)trees.push([X+jitter(r*1.4),Y+jitter(r*1.4),r*(.24+rng()*.46),opacity])
        }
     }
     function verge(x,y,u,v){
       pen([[x,y],[u,v]],veil(nib,.23),2.6,.7,3)
       pen([[x,y],[u,v]],veil(o.roadColor,.78),1.96,.6,3)
     }
     function parcel(pts,fill,mode,angle,spacing){
       wash(pts,fill,.96,.43)
       g.save()
       const clip=rough(pts,2.35)
       g.beginPath();for(const [x,y] of clip)g.lineTo(x,y)
       g.closePath();g.clip()
       const ox=pts.reduce((a,p)=>a+p[0],0)/pts.length,oy=pts.reduce((a,p)=>a+p[1],0)/pts.length
       const R=max(...pts.map(([x,y])=>hypot(x-ox,y-oy)))+9
       g.translate(ox,oy);g.rotate(angle*rad)
       const pulse=mode==='vine'
       const seedColor=pulse?mix(fill,c(5),.44):mix(fill,nib,.38)
       for(let i=0;i<R*.4;i++){
          const x=jitter(R),y=jitter(R)
          dab(x,y,3+rng()*14,rng()*49+8,any([c(0),fill,c(3),paper]),.04+rng()*.112,.45)
       }
       for(let a=-R;a<R;a+=spacing){
          const x=a+jitter(.79)
          const points=[[x,-R],[x+jitter(2),-R*.42],[x+jitter(2),R*.18],[x,R]]
          if(mode==='fruit'){
            pen(points,veil(seedColor,.18),1.3,.4,9)
            for(let y=-R;y<R;y+=spacing*.92){
               if(rng()<.083)continue
               canopy(x+jitter(1.45),y+jitter(1.65),spacing*(.21+rng()*.17),.79)
            }
          }else{
            const weight=pulse?spacing*(.43+rng()*.21):1+rng()*2.2
            pen(points,veil(seedColor,pulse?.39+rng()*.3:.14+rng()*.14),weight,1.1)
            pen(points.map(([u,v])=>[u-weight*.49,v]),veil(paper,pulse?.68:.39),pulse?1.31:.87,.46)
            for(let t=-R;t<R;t+=13+rng()*14){
              const u=x+jitter(.9)
              if(rng()>.16)pen([[u,t],[u+jitter(1),t+5+rng()*14]],veil(seedColor,.22+rng()*.42),.45+rng()*1.35,.72)
              short(u,t,weight*.63,6,nib,pulse?4:2)
            }
          }
       }
       g.restore()
       const border=rough(pts,.89)
       poly(border,'',veil(nib,.32),.58,true)
       for(let i=0;i<border.length;i+=9){
         poly(border.slice(i,i+2+floor(rng()*5)),'',veil(nib,.53),.78)
       }
     }
     function cottage(x,y,s,b,angle,dye){
       g.save();g.translate(x,y);g.rotate(angle)
       const A=-s*.5,B=-b*.5
       const q=[[A,B],[-A,B],[-A,-B],[A,-B]]
       const edge=veil(nib,.91)
       poly(rough(q.map(([u,v])=>[u+8,v+6]),1),veil(nib,.29))
       poly(rough(q.map(([u,v])=>[u+3,v+4]),.36),veil(paper,.95),edge,.85)
       poly(rough(q,.56),mix(dye,paper,.28),edge,1)
       poly(rough([[A,0],[-A,0],[-A,-B],[A,-B]],.35),veil(mix(dye,nib,.37),.66),edge,.7)
       for(let i=A+3;i<-A-1;i+=2.66){
          line(i,B+.5,i+jitter(.4),-.49,veil(paper,.23+rng()*.28),.41+rng()*.46)
          line(i,.63,i+jitter(.59),-B-.4,veil(nib,.19+rng()*.22),.46)
       }
       pen([[A-1,0],[-A+1,0]],edge,1.23,.25,3)
       pen([[A-1,-1],[-A+1,-1]],veil(paper,.77),.79,.16,3)
       rect(-A-7,B+1,3.4,4,mix(nib,paper,.53),.23,edge,.75)
       for(let i=A+3;i<-A-2;i+=9)rect(i,-B+.42,3.25,2.4,edge)
       short(0,-B+7,s*.65,5,nib,9)
       g.restore()
     }
     function cluster(x,y,s,kind=0){
       g.save();g.translate(x,y);g.scale(s,s)
       const v=y>0?-1:1
       const pad=[[-55,-42],[46,-51],[58,-17],[53,48],[-42,45],[-61,12]]
       wash(pad,paper,1.26,.53)
       const walk=[[10,5],[6,42*v],[-3,abs(y/s)*v]]
       pen(walk,veil(nib,.54),9.2,.52)
       pen(walk,veil(o.roadColor,.97),7.3,.65)
       const hut=[[-32,-11],[13,15],[23,-27]]
       pen(hut,veil(nib,.21),5,.21);pen(hut,veil(paper,.87),4,.24)
       if(kind===1){
         cottage(21,8,43,23,.075,c(7))
         cottage(33,-9,24,17,1.596,c(7))
         cottage(-33,-9,24,17,.018,nib)
         for(const i of [0,1,2]){
            const y=7+9*i
            rect(-41,y,26,8,mix(c(6),paper,.63),0,veil(nib,.78),.63)
            line(-41,y+3,-15,y+3,veil(paper,.95),1.3)
            for(let x=-38;x<-15;x+=4)line(x,y+.2,x,y+7.8,veil(nib,.49),.5)
         }
         canopy(14,32,8)
       }else if(kind===2){
         cottage(3,-11,75,27,.02,mix(c(7),c(0),.24))
         cottage(-25,21,32,18,-.27,nib)
         canopy(42,-26,13)
       }else{
         cottage(-25,-13,36,23,-.098,c(7))
         cottage(-36,4,19,17,PI*.46,c(7))
         cottage(28,1,39,29,PI*.5,mix(nib,paper,.26))
         cottage(-9,27,17,12,.14,nib)
       }
       canopy(-6,-34,11)
       canopy(38,28,8)
       canopy(-45,29,7.3)
       short(6,1,48,42,nib,27)
       g.restore()
     }
     // The pond has a darker bank, a band of exposed shore and scratched reeds.
     function pond(){
       const rim=[[-320,93],[-298,68],[-281,48],[-261,39],[-230,42],[-204,60],[-204,86],[-184,126],[-204,151],[-232,152],[-268,138],[-306,128]]
       const pts=spline([rim.at(-1),...rim,rim[0],rim[1]].map(([x,y])=>({x:x/W,y:y/H})),W,H,3)
       const edge=pts.filter(p=>p.t>.085&&p.t<.918).map(p=>[p.x,p.y])
       const outline=rough(edge,2)
       poly(outline,veil(paper,.91),veil(c(5),.72),5.4)
       poly(outline,veil(c(6),.82),veil(paper,.81),3.7)
       g.save();g.clip()
       for(let i=0;i<160;i++){
          const x=-251+jitter(81),y=98+jitter(68)
          dab(x,y,2+rng()*18,rng()*14,any([c(4),c(6),c(5),paper]),.029+rng()*.058)
          if(i%3===0)line(x,y,x+3+rng()*6,y-2,veil(paper,.48),.65)
       }
       for(const [x,y] of edge){
          dab(x-1,y-2,rng()*8,rng()*8,c(5),.091)
          if(rng()<.46)line(x,y,x+1,y+jitter(8),veil(c(5),.57),.67)
       }
       g.restore()
       poly(rough(edge,.75),'',veil(nib,.62),.93,true)
     }
     if(!ready(paint)){
       g.save();g.translate(W*.517,H*.443);g.rotate(.512)
       rect(-749,-634,1498,1268,mix(c(0),paper,.69))
       for(let i=0;i<1260;i++){
          const x=jitter(562),y=jitter(482)
          const hue=any([c(0),c(1),c(1),c(3),paper,c(0),c(2)])
          dab(x,y,8+rng()*43,8+rng()*54,hue,.059+rng()*.125,.53)
          short(x,y,24,17,nib,2)
       }
       const fields=[
         [[[-540,-270],[-347,-267],[-369,-37],[-545,-41]],c(0),'crop',-6,5],
         [[[-344,-282],[-205,-265],[-205,-31],[-354,-35]],mix(c(3),paper,.47),'fruit',-6,18],
         [[[-199,-366],[17,-334],[-11,-197],[-187,-211]],c(1),'crop',21,7],
         [[[-192,-198],[-82,-185],[-76,-34],[-187,-33]],c(0),'crop',-5,5],
         [[[-67,-182],[67,-187],[66,-46],[-69,-39]],mix(c(1),paper,.36),'crop',0,8],
         [[[73,-176],[213,-195],[229,-31],[83,-44]],mix(c(3),paper,.47),'vine',-7,10],
         [[[227,-158],[394,-153],[411,-29],[249,-34]],mix(c(2),paper,.41),'vine',-9,11],
         [[[230,-382],[391,-379],[393,-170],[225,-179]],c(0),'crop',0,5],
         [[[413,-376],[581,-349],[579,-65],[431,-34]],mix(c(3),paper,.54),'fruit',-12,20],
         [[[22,-411],[204,-402],[202,-246],[42,-231]],c(0),'crop',10,5],
         [[[-491,39],[-365,46],[-375,204],[-520,191]],c(1),'crop',-7,6],
         [[[-385,193],[-176,178],[-164,371],[-397,371]],mix(c(2),paper,.55),'vine',-8,10],
         [[[-150,41],[-20,39],[-33,244],[-153,247]],c(0),'crop',4,5],
         [[[-18,34],[154,20],[193,363],[-10,364]],mix(c(3),paper,.53),'vine',-8,11],
         [[[176,166],[306,169],[328,376],[207,381]],mix(c(2),paper,.49),'vine',-10,10],
         [[[319,31],[493,34],[495,192],[328,187]],c(1),'crop',-6,5],
         [[[-142,261],[-34,256],[-26,421],[-139,414]],mix(c(1),paper,.3),'fruit',-5,18],
         [[[346,202],[508,197],[531,387],[362,391]],c(0),'crop',-7,6]
       ]
       for(const field of fields)parcel(...field)
       verge(-513,22,-373,23);verge(-172,29,-172,353)
       verge(164,19,186,325);verge(300,24,311,274)
       verge(235,-19,207,-185);verge(-75,-14,-77,-208)
       pond()
       const lanes=[
         [-520,20,-374,22,12,1.7],[-376,39,-376,267,13,1.6],[-365,39,-331,39,14,2],
         [-342,58,-332,152,15,1.4],[-326,145,-194,164,14,1.72],[-312,42,-257,23,11,1.3],
         [-198,114,-178,47,10,1.4],[-182,26,-76,24,10,1.13],
         [-169,38,-166,344,12,1.4],[-143,252,-19,250,10,1.15],[-25,240,-15,29,10,1.3],
         [15,14,142,8,7.6,1.2],[160,23,197,347,8,1.13],
         [173,43,188,153,9,1.27],[195,154,312,158,13,1.14],[283,23,501,24,10,1.15],
         [314,33,316,177,10,1.17],[334,197,374,341,11,1.21],[485,38,494,208,9,1.46],
         [-477,-34,-211,-21,10,1.52],[-376,-135,-365,-44,11,1.5],[-201,-167,-200,-35,9,1.3],
         [-188,-19,-44,-24,8,1.47],[-196,-205,-52,-194,11,1.7],[-44,-175,44,-192,11,1.2],
         [69,-51,67,-158,10,1.35],[98,-27,223,-20,8,1.4],[227,-166,240,-33,9,1.01],
         [242,-171,417,-167,10,1.4],[251,-23,409,-18,8,1.1],[410,-187,421,-34,13,1.7],
         [99,-202,198,-216,12,1.1],[232,-339,218,-235,12,1.2],[26,-315,38,-245,10,1.38],
         [318,-314,372,-344,12,1.4],[413,-304,456,-321,9,1.16],[-329,266,-207,291,8,1.46]
       ]
       for(const row of lanes)stand(...row)
       for(let i=0;i<92;i++){
         const x=jitter(542),y=jitter(376)
         if(abs(y)>225||x<-397||x>400)trees.push([x,y,4+rng()*10,.62])
       }
       trees.sort((a,b)=>a[1]-b[1])
       for(const tree of trees)canopy(...tree)
       cluster(-15,-104,1.08);cluster(240,88,.92,1);cluster(452,-104,.73,2)
       g.restore()
     }else g.drawImage(paint,0,0,W,H)
     if(o.drawRoad){
       const r=o.roadWidth
       const lane=(slot,noiseSize)=>route.map(({x,y,nx,ny})=>{
         const d=slot*r+jitter(noiseSize)*wander
         return [x+nx*d,y+ny*d]
       })
       poly(lane(0,.35),'',veil(nib,.35),21*r)
       poly(lane(0,.29),'',veil(o.roadColor,.97),19.6*r)
       poly(lane(0,.22),'',veil(nib,.79),13.3*r)
       poly(lane(0,.32),'',mix(nib,o.roadColor,.77),11.87*r)
       poly(lane(-1.6,.31),'',veil(o.roadColor,.61),6*r)
       for(const s of [-1,1]){
         const q=lane(s*4.5,.51)
         for(let i=0;i<route.length;i+=9){
            poly(q.slice(i,i+4+floor(rng()*8)),'',veil(nib,.24+rng()*.21),.45+rng()*.28)
         }
       }
       for(const {x,y,nx,ny} of route){
          const u=jitter(4.5)*r
          line(x+u*nx,y+u*ny,x+u*nx+2,y+u*ny+1,veil(nib,.26),.65)
          if(rng()<.18)short(x+nx*11*r,y+ny*11*r,2,2,nib,3)
       }
     }
     if(ready(mask)){
       g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0,W,H);g.globalCompositeOperation='source-over'
     }else if(o.edge){
       // A broad tide of dilute paint breaks into fibers at three scales.
       const a=sheet(W,H),m=a.getContext('2d'),layer=m.createImageData(W,H)
       const rimU=range(W,i=>pow(abs((i/W-.51)/.478),2.46)),rimV=range(H,j=>pow(abs((j/H-.508)/.485),2.46))
       const flutterU=range(W,i=>cos(i/W*18)),flutterV=range(H,j=>.081*sin(j/H*13))
       const cornerU=range(W,i=>smooth(.5,.105,i/W)),cornerV=range(H,j=>smooth(.31,.081,j/H))
       for(let j=0,k=3;j<H;j++)for(let i=0;i<W;i++,k+=4){
          const u=i/W,v=j/H
          const x=(u-.51)/.478,y=(v-.508)/.485
          const rim=rimU[i]+rimV[j]
          const corner=cornerU[i]*cornerV[j]
          let d=1.12-rim-corner*.66+flutterV[j]*flutterU[i]
          if(d<.58&&d>-.72){
            const flakes=grain(i*.019,j*.021)*.445+grain(i*.047,j*.052)*.26+grain(i*.149,j*.19)*.13+rng()*.098-.465
            d+=flakes*(.45+.84*wander)
          }
          const outer=min(u,1-u,v,1-v)
          const opacity=lerp(1,smooth(-.033,.265,d)*smooth(.004,.064,outer),min(1,o.edge*1.19))
          layer.data[k]=round(opacity*255)
       }
       m.putImageData(layer,0,0)
       g.globalCompositeOperation='destination-in';g.drawImage(a,0,0,W,H);g.globalCompositeOperation='source-over'
       for(let i=0;i<(ready(paint)?0:3300);i++){
          const a=rng()*tau,k=.91+rng()*.158
          const x=522+476*Math.sign(cos(a))*pow(abs(cos(a)),.79)*k,y=401+377*Math.sign(sin(a))*pow(abs(sin(a)),.79)*k
          if(x<26||y<28||x>W-25||y>H-25||x<240&&y<135)continue
          const dye=any([c(0),c(1),c(2),c(3),c(4)])
          const size=.21+pow(rng(),4)*5.5
          if(size>4.06&&rng()<.25)canopy(x,y,size*1.6,.5+rng()*.31)
          else dab(x,y,size,size*(rng()+.66),dye,.14+rng()*.28,.48)
       }
     }
     return stock
    }
    let cached=null,markers=[],keyHits=[],showName=false
    // Studio replaces an instance synchronously. An unclaimed painting is released at the next microtask.
    const slot=Symbol.for('atelier.R381.painting'),signature=JSON.stringify([o.seed,o.irregularity,o.branches,o.roadColor,o.drawRoad,o.roadWidth,o.edge,o.colors,o.paper,o.outline,o.painting,o.mask,coords])
    const shrink=art=>{art.width=art.height=1}
    const prior=root[slot]
    if(prior){
     delete root[slot]
     if(prior.signature===signature)cached=prior.art
     else shrink(prior.art)
    }
    dispose(()=>{
     if(!cached)return
     const art=cached;cached=null
     if(!Object.isExtensible(root)||(paint&&!ready(paint))||(mask&&!ready(mask))){shrink(art);return}
     const pending={signature,art}
     Object.defineProperty(root,slot,{value:pending,configurable:true})
     win.queueMicrotask(()=>{
       if(root[slot]===pending){delete root[slot];shrink(art)}
     })
    })
    function legendAt(x,y){return keyHits.findIndex(q=>x>=q[0]&&x<=q[2]&&y>=q[1]&&y<=q[3])}
    function hit(x,y){
     if(legendAt(x,y)>-1)return -1
     let item=-1,distance=Infinity
     for(const [i,[X,Y,r]] of markers.entries()){
        const d=hypot(X-x,Y-y)
        if(d<distance&&d<max(25,r*2.7,min(w,h)*.081)){distance=d;item=i}
     }
     return item
    }
    const pick=cursor(places.length,o.first-1,hit,i=>list[i],{name:o.label})
    function reveal(){showName=true;request()}
    on(host,'pointermove',ev=>{
     const [x,y]=point(ev)
     if(hit(x,y)>=0)reveal()
     if(legendAt(x,y)>-1)host.style.cursor='pointer'
    })
    on(host,'pointerdown',ev=>{
     const [x,y]=point(ev),k=legendAt(x,y)
     if(k>=0){
        for(let j=1;j<=places.length;j++){
           const pos=(j+pick())%places.length
           if(places[pos].category===k){pick.jump(pos);reveal();break}
        }
     }else if(hit(x,y)>=0)reveal()
    })
    on(host,'keydown',ev=>{if(ev.key.startsWith('Arrow')||['Home','End'].includes(ev.key))reveal()})
    function pin(x,y,r,i){
     const color=cats[i].color||c(5)
     ctx.save();ctx.translate(x,y);ctx.scale(r,r)
     ctx.shadowColor=rgba(nib,.27);ctx.shadowBlur=2;ctx.shadowOffsetY=1
     circle(ctx,0,0,1.13,o.roadColor)
     ctx.shadowColor='transparent'
     circle(ctx,0,0,.958,color)
     if(ready(icons[i]))show(icons[i],-.7,-.7,1.4,1.4,'contain')
     else if(cats[i].key==='fruit'){
       ctx.beginPath();ctx.moveTo(-.17,-.1);ctx.quadraticCurveTo(-.1,-.46,.06,-.53);ctx.lineTo(.32,.08);ink(o.roadColor,.085)
       circle(ctx,-.259,.127,.258,o.roadColor);circle(ctx,.267,.254,.273,o.roadColor)
       ctx.beginPath();ctx.moveTo(-.02,-.419);ctx.quadraticCurveTo(-.37,-.69,-.61,-.32);ctx.quadraticCurveTo(-.31,-.224,-.02,-.419);ctx.fillStyle=o.roadColor;ctx.fill()
     }else{
       for(let j=0;j<5;j++){
          ctx.rotate(tau/5);ctx.beginPath();ctx.ellipse(0,-.353,.15,.248,0,0,tau);ctx.fillStyle=o.roadColor;ctx.fill()
       }
       circle(ctx,0,0,.149,o.roadColor)
     }
     ctx.restore()
    }
    return(w,h,t,dt,ratio)=>{
     rect(0,0,w,h,paper)
     if(!cached){
        if(waiting(paint)||waiting(mask))return
        cached=landscape()
     }
     const a=min(w,h*o.aspect)*o.scale,b=a/o.aspect,X=w*o.centerX-a*.5,Y=h*o.centerY-b*.5
     ctx.imageSmoothingQuality='high';ctx.globalAlpha=o.wash
     ctx.drawImage(cached,X,Y,a,b)
     ctx.globalAlpha=1
     dither(ctx,w,h,o.grain,o.seed)
     const unit=clamp(min(a/W,b/H),.72,1.32)
     const radius=11.4*unit*o.markerSize
     markers=places.map(({x,y})=>[X+x*a/W,Y+y*b/H,radius])
     const chosen=pick()
     const z=o.keySize*unit
     const f=max(11,z*14.1),row=max(20,f*1.67)
     const panelWidth=min(w*.38,max(...cats.map(c=>width(c.name,f,560)))+f*4.56)
     const panelHeight=row*cats.length+f*.42
     const margin=max(9,f*1.9)
     const keyX=o.legend.endsWith('left')?margin:w-panelWidth-margin
     const keyY=o.legend.startsWith('Top')?margin:h-panelHeight-margin
     if(o.legend!=='Hidden'){
        ctx.save();ctx.translate(keyX+panelWidth*.51,keyY+panelHeight*.5);ctx.scale(max(1,panelWidth*.86),max(1,panelHeight*.92))
        const halo=ctx.createRadialGradient(0,0,0,0,0,1)
        rect(-1,-1,2,2,stops(halo,[[0,rgba(paper,.94)],[.61,rgba(paper,.84)],[1,rgba(paper,0)]]))
        ctx.restore()
     }
     for(const [i,p] of markers.entries())if(i!==chosen)pin(...p,places[i].category)
     const [x,y]=markers[chosen],r=places[chosen],R=radius*1.16
     arc(x,y,R*1.31,0,tau,cats[r.category].color,1.12*unit)
     pin(x,y,R,r.category)
     if(showName){
        const size=max(11,unit*13.8)
        const name=String(r.name||'')
        const box=min(w-24,width(name,size,560)+size*1.56)
        const left=clamp(x-box*.5,12,w-12-box)
        const conflict=o.legend!=='Hidden'&&left+box>keyX&&left<keyX+panelWidth&&y-R*1.69-size*1.92<keyY+panelHeight&&y>keyY
        const top=conflict||y<50*unit?y+R*1.69:y-R*1.69-size*1.92
        rect(left,top,box,size*1.92,o.typeColor,size*.32)
        txt(name,left+box*.5,top+size*.96,size,paper,560,'center',box-size)
     }
     keyHits=[]
     if(o.legend!=='Hidden'){
        const left=keyX,top=keyY
        for(const [i,category] of cats.entries()){
           const n=places.filter(r=>r.category===i).length
           const y=top+f*.21+row*(i+.5)
           pin(left+f*.72,y,f*.589,i)
           txt(category.name,left+f*1.89,y,f,o.typeColor,560,'left',panelWidth-f*3.46)
           txt(n,left+panelWidth-f*.44,y,f,o.outline,460,'right',f*1.22)
           keyHits.push([left,y-row*.5,left+panelWidth,y+row*.5])
        }
     }
    }
  }
}
