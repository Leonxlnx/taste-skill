// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "label": "Explore illustrated touring areas in Sicily",
  "paper": "#0868b9",
  "colors": [
    "#ffc447",
    "#ff9254",
    "#ffd873",
    "#ffa532",
    "#f67f49"
  ],
  "ink": "#6d1942",
  "selected": "#fff1a7",
  "leaves": "#007f5a",
  "seaFoam": "#7bdeea",
  "cream": "#fff9e7",
  "first": 8,
  "scale": 1,
  "aspect": 1.574,
  "centerX": 0.487,
  "centerY": 0.522,
  "outline": 0.9,
  "irregularity": 0.76,
  "labelSize": 1,
  "landmarkScale": 1,
  "sky": true,
  "speed": 0.24,
  "seed": 643,
  "coastJSON": "",
  "towns": [
    {
      "name": "Trapani",
      "x": 0.064,
      "y": 0.19
    },
    {
      "name": "Marsala",
      "x": 0.052,
      "y": 0.343
    },
    {
      "name": "Alcamo",
      "x": 0.17,
      "y": 0.23
    },
    {
      "name": "Palermo",
      "x": 0.292,
      "y": 0.12
    },
    {
      "name": "Corleone",
      "x": 0.264,
      "y": 0.374
    },
    {
      "name": "Agrigento",
      "x": 0.36,
      "y": 0.562
    },
    {
      "name": "Cefalù",
      "x": 0.46,
      "y": 0.221
    },
    {
      "name": "Enna",
      "x": 0.584,
      "y": 0.443
    },
    {
      "name": "Caltanissetta",
      "x": 0.454,
      "y": 0.471
    },
    {
      "name": "Gela",
      "x": 0.564,
      "y": 0.727
    },
    {
      "name": "Patti",
      "x": 0.7,
      "y": 0.156
    },
    {
      "name": "Messina",
      "x": 0.933,
      "y": 0.085
    },
    {
      "name": "Catania",
      "x": 0.798,
      "y": 0.489
    },
    {
      "name": "Siracusa",
      "x": 0.853,
      "y": 0.747
    },
    {
      "name": "Ragusa",
      "x": 0.708,
      "y": 0.84
    },
    {
      "name": "Adrano",
      "x": 0.748,
      "y": 0.358
    }
  ],
  "marks": [
    {
      "name": "Salt pans",
      "kind": "windmill",
      "x": 0.085,
      "y": 0.193,
      "size": 0.151,
      "src": ""
    },
    {
      "name": "Ancient temple",
      "kind": "temple",
      "x": 0.345,
      "y": 0.628,
      "size": 0.157,
      "src": ""
    },
    {
      "name": "Mount Etna",
      "kind": "volcano",
      "x": 0.82,
      "y": 0.292,
      "size": 0.191,
      "src": ""
    },
    {
      "name": "Citrus groves",
      "kind": "orange",
      "x": 0.718,
      "y": 0.81,
      "size": 0.149,
      "src": ""
    },
    {
      "name": "Lateen sail",
      "kind": "boat",
      "x": 1.004,
      "y": 0.693,
      "size": 0.136,
      "src": ""
    },
    {
      "name": "Bluefin tuna",
      "kind": "tuna",
      "x": 0.113,
      "y": 0.774,
      "size": 0.144,
      "src": ""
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.56,1.31,0.005],"speed":[0,4,0.05],"seed":[0,4294967295,1],"first":[1,36,1],"aspect":[0.68,3.8,0.005],"centerX":[0.24,0.76,0.002],"centerY":[0.22,0.78,0.002],"outline":[0,2.1,0.01],"irregularity":[0,1.6,0.01],"labelSize":[0.6,1.65,0.01],"landmarkScale":[0.51,1.48,0.01]}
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
  const host=element('div',root,'view-regional-patchwork-with-landmark-silhouettes')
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
    // Sicily. Natural Earth 1:50m land, public domain.
    // https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/
    // https://www.naturalearthdata.com/about/terms-of-use/
    let coast=[[0.9818,0.047],[0.9607,0.1177],[0.9503,0.1449],[0.8749,0.3178],[0.8663,0.3578],[0.861,0.4012],[0.8531,0.4393],[0.8426,0.4751],[0.8327,0.5207],[0.8346,0.5724],[0.8382,0.5977],[0.8472,0.6143],[0.8621,0.63],[0.8736,0.6539],[0.856,0.6758],[0.8754,0.7196],[0.8918,0.7456],[0.894,0.7716],[0.8937,0.7976],[0.8595,0.8464],[0.8461,0.8733],[0.8378,0.9058],[0.8342,0.9394],[0.838,0.9698],[0.8368,1],[0.8024,0.9962],[0.7671,0.9778],[0.7316,0.986],[0.6811,0.951],[0.6627,0.9447],[0.6459,0.9311],[0.6038,0.8228],[0.57,0.777],[0.5337,0.7414],[0.4966,0.7393],[0.4595,0.7433],[0.4267,0.7214],[0.36,0.6478],[0.2893,0.589],[0.2593,0.5507],[0.2456,0.5249],[0.2296,0.5078],[0.189,0.4909],[0.1527,0.4511],[0.1362,0.4482],[0.1006,0.453],[0.0824,0.4503],[0.064,0.4363],[0.0285,0.3895],[0.0059,0.3247],[0,0.2961],[0.016,0.2221],[0.035,0.1511],[0.0519,0.1312],[0.0715,0.1169],[0.0834,0.0959],[0.0934,0.0702],[0.1298,0.1444],[0.146,0.1623],[0.1625,0.1583],[0.1918,0.1317],[0.1942,0.1026],[0.2264,0.0656],[0.2674,0.065],[0.2864,0.0718],[0.2963,0.1052],[0.3119,0.1154],[0.33,0.1199],[0.3895,0.1836],[0.4061,0.1939],[0.423,0.1957],[0.4692,0.169],[0.5047,0.1588],[0.579,0.1735],[0.6191,0.1575],[0.6472,0.1557],[0.6881,0.1311],[0.7195,0.0902],[0.7359,0.0802],[0.7534,0.0772],[0.796,0.0798],[0.8387,0.089],[0.8567,0.0795],[0.8716,0.0528],[0.889,0.0407],[0.9081,0.0489],[0.9575,0.0031],[0.9793,0],[1,0.0176]]
    if(o.coastJSON)try{
     const sample=JSON.parse(o.coastJSON)
     if(Array.isArray(sample)&&sample.length>2&&sample.length<6000&&sample.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))coast=sample
    }catch{}
    const places=values('towns',36).map((p,i)=>({
      name:String(p.name||''),x:clamp(num(p.x,.5)),y:clamp(num(p.y,.5)),i,neighbors:new Set(),hue:-1
    }))
    const marks=values('marks',24).map(s=>({...s,art:load(s.src)}))
    const edgeCache=new Map(),rng=random(o.seed)
    const stretch=o.aspect*o.aspect
    function bisector(a,b,p){
     return ((p[0]-(a.x+b.x)*.5)*(b.x-a.x))*stretch+(p[1]-(a.y+b.y)*.5)*(b.y-a.y)
    }
    function clip(points,a,b){
     const result=[]
     if(!points.length)return result
     let p=points.at(-1),v=bisector(a,b,p)
     for(const q of points){
       const u=bisector(a,b,q)
       if((v<0)!==(u<0))result.push([lerp(p[0],q[0],v/(v-u)),lerp(p[1],q[1],v/(v-u))])
       if(u<=0)result.push(q)
       p=q;v=u
     }
     return result
    }
    function boundary(p,q,region){
     const token=point=>point.map(n=>round(n*1e5)).join(',')
     const key=[token(p),token(q)].sort().join('|')
     const existing=edgeCache.get(key)
     if(existing){
       region.neighbors.add(existing.region)
       existing.region.neighbors.add(region)
       return (token(existing.points[0])===token(p)?existing.points:existing.points.slice().reverse()).slice(0,-1)
     }
     const pts=[p],dx=q[0]-p[0],dy=q[1]-p[1],n=clamp(round(hypot(dx*o.aspect,dy)*18),1,7)
     for(let i=1;i<n;i++){
       const k=i/n,z=(rng()-.5)*.59*o.irregularity/n
       pts.push([p[0]+dx*k-dy*z/o.aspect,p[1]+dy*k+dx*z*o.aspect])
     }
     pts.push(q)
     edgeCache.set(key,{region,points:pts})
     return pts.slice(0,-1)
    }
    for(const a of places){
     let ring=[[-.1,-.1],[1.1,-.1],[1.1,1.1],[-.1,1.1]]
     for(const b of places)if(a!==b)ring=clip(ring,a,b)
     a.ring=ring.flatMap((p,i)=>boundary(p,ring[(i+1)%ring.length],a))
    }
    const palette=max(1,(o.colors?.length||defaults.colors.length))
    const undecided=new Set(places)
    while(undecided.size){
     const sorted=[...undecided].map(a=>({a,taken:new Set(Array.from(a.neighbors,p=>p.hue).filter(x=>x>=0))}))
     const {a,taken}=sorted.sort((m,n)=>n.taken.size-m.taken.size||n.a.neighbors.size-m.a.neighbors.size)[0]
     const start=floor(rng()*palette)
     a.hue=range(palette,i=>mod(start+i,palette)).find(k=>!taken.has(k))??start
     undecided.delete(a)
    }
    let outline,stamp='',unit=1,at,scale=1
    const chosen=cursor(places.length,o.first-1,(x,y)=>{
     if(!outline||!ctx.isPointInPath(outline,x*ratio,y*ratio))return -1
     return places.findIndex(p=>ctx.isPointInPath(p.path,x*ratio,y*ratio))
    },i=>places[i].name,{name:o.label})
    function prepare(w,h){
     stamp=[w,h].join(':')
     const W=min(w*.79,h*.847*o.aspect)*o.scale,H=W/o.aspect
     scale=W
     unit=clamp(W/837,.37,1.9)
     at=(u,v)=>[w*o.centerX+(u-.5)*W,h*o.centerY+(v-.5)*H]
     const shape=loop=>{
       const p=new win.Path2D()
       for(const v of loop)p.lineTo(...at(...v))
       p.closePath()
       return p
     }
     outline=shape(coast)
     for(const a of places)a.path=shape(a.ring)
    }
    const berry=o.ink,foam=o.seaFoam,milk=o.cream,green=o.leaves
    function cloud(x,y,size){
     ctx.save();ctx.translate(x,y);ctx.scale(size,size)
     rect(-.51,-.08,1.02,.262,milk,.14)
     rect(-.32,-.292,.559,.378,milk,.19)
     circle(ctx,.17,-.036,.163,milk)
     ctx.restore()
    }
    function sea(x,y,n,length){
     ctx.beginPath()
     ctx.moveTo(x,y)
     for(let i=0;i<n;i++)ctx.quadraticCurveTo(x+(i+.5)*length,y+length*.64,x+(i+1)*length,y)
     ink(foam,max(1.3,unit*2.7))
    }
    function icon(mark,t){
     const [x,y]=at(num(mark.x),num(mark.y)),s=clamp(num(mark.size,.14),.036,.53)*scale*o.landmarkScale
     const kind=String(mark.kind).toLowerCase()
     if(mark.art?.naturalWidth){show(mark.art,x-s*.5,y-s*.5,s,s,'contain');return}
     ctx.save();ctx.translate(x,y);ctx.scale(s/100,s/100)
     const disk=(u,v,r,color)=>circle(ctx,u,v,r,color)
     const oval=(u,v,rx,ry,angle,color)=>{ctx.beginPath();ctx.ellipse(u,v,rx,ry,angle,0,tau);ctx.fillStyle=color;ctx.fill()}
     if(kind==='windmill'){
       rect(-39,38,78,6,berry,3)
       poly([[-22,39],[-14,-9],[14,-9],[22,39]],milk)
       poly([[-21,-8],[0,-26],[21,-8]],berry)
       rect(-4,20,8,20,berry,4)
       rect(-4,31,8,10,berry)
       ctx.save();ctx.translate(0,-8);ctx.rotate(.588+t*.56)
       for(let i=0;i<6;i++){
          ctx.rotate(PI/3)
          line(0,0,0,-41,berry,2.5)
          poly([[0,-40],[13,-36],[2,-10],[0,-10]],berry)
       }
       disk(0,0,5,milk);disk(0,0,2.6,berry);ctx.restore()
     }else if(kind==='temple'){
       poly([[-49,-17],[0,-41],[49,-17]],berry)
       poly([[-27,-22],[0,-35],[27,-22]],milk)
       rect(-44,-14,88,5,berry)
       for(let i=0;i<6;i++){
         const x=-36+14.4*i
         rect(x-5,-8,10,5,berry,1.2)
         poly([[x-3,-4],[x+3,-4],[x+4,23],[x-4,23]],berry)
       }
       rect(-44,22,88,5,berry);rect(-49,29,98,5,berry)
       for(const [x,r] of [[-48,8],[-39,5],[42,8]]){
         ctx.beginPath();ctx.arc(x,34,r,PI,tau);ctx.fillStyle=green;ctx.fill()
       }
     }else if(kind==='volcano'){
       ctx.beginPath();ctx.moveTo(-50,30)
       ctx.quadraticCurveTo(-20,7,-13,-18)
       ctx.lineTo(11,-18);ctx.quadraticCurveTo(22,4,50,30);ctx.closePath();ctx.fillStyle=berry;ctx.fill()
       poly([[-14,-18],[11,-18],[18,-6],[8,-10],[5,-3],[-1,-10],[-5,-4],[-8,-10],[-18,-9]],milk)
       poly([[-30,29],[-4,-3],[-12,16],[-6,13],[-12,29]],c(1))
       disk(-1,-26,4,milk);disk(4,-34,6,milk);disk(12,-36,8,milk)
       disk(22+sin(t*.72)*2,-41,10,milk);disk(33+sin(t*.72)*2,-39,8,milk)
       rect(-47,30,94,5,green,3)
     }else if(kind==='orange'){
       poly([[-5,43],[-3,0],[4,0],[5,43]],berry)
       line(0,26,-18,6,berry,5.6);line(1,21,17,-4,berry,5.6)
       for(const [x,y,r] of [[-22,-1,20],[0,-21,23],[22,-7,22],[6,0,22]])disk(x,y,r,green)
       for(const [x,y] of [[-26,1],[-4,8],[12,-12],[-7,-23],[26,-4]]){
         disk(x,y,6.1,c(0));oval(x+3,y-6,4.2,1.8,-.52,milk)
       }
       rect(-24,42,48,5,berry,3)
     }else if(kind==='boat'){
       ctx.translate(0,sin(t*1.6)*2.5);ctx.rotate(sin(t)*.04)
       poly([[-43,22],[46,22],[28,37],[-28,37]],berry)
       line(-2,20,-2,-46,berry,3.1)
       poly([[-6,-40],[-6,17],[-38,17]],milk)
       poly([[3,-35],[3,17],[38,17]],c(0))
       poly([[0,-46],[21,-42],[0,-36]],c(2))
       rect(-36,37,77,5,foam,3)
     }else if(kind==='tuna'){
       ctx.rotate(-.207+sin(t*.84)*.055)
       poly([[-21,0],[-45,-18],[-40,0],[-45,18]],foam)
       poly([[-17,-10],[3,-25],[9,-11]],berry)
       ctx.beginPath();ctx.moveTo(-30,0)
       ctx.bezierCurveTo(-11,-22,27,-22,44,0)
       ctx.bezierCurveTo(26,22,-9,20,-30,0);ctx.fillStyle=foam;ctx.fill()
       ctx.beginPath();ctx.moveTo(-30,0);ctx.bezierCurveTo(-11,-22,27,-22,44,0)
       ctx.quadraticCurveTo(10,-6,-30,0);ctx.fillStyle=berry;ctx.fill()
       disk(26,-2,3,milk);disk(26,-2,1.6,berry)
       poly([[10,0],[-9,-3],[-1,8]],berry)
     }
     ctx.restore()
    }
    return(w,h,t)=>{
     if(stamp!==[w,h].join(':'))prepare(w,h)
     rect(0,0,w,h,paper)
     if(o.sky){
       cloud(...at(.48+sin(t*.38)*.022,.004),scale*.124)
       cloud(...at(.931+sin(.4+t*.38)*.016,.426),scale*.105)
       cloud(...at(.236+.017*sin(t*.4),.952),scale*.135)
       for(const [x,y,n,s] of [[-.065,.495,3,.04],[.067,.555,2,.027],[.389,.834,3,.032],[.91,.934,2,.04],[.562,.067,2,.032]])sea(...at(x,y),n,s*scale)
     }
     const selected=places[chosen()]
     ctx.save();ctx.clip(outline)
     ctx.fillStyle=c(0);ctx.fill(outline)
     for(const a of places){
       ctx.fillStyle=c(a.hue);ctx.fill(a.path)
       if(o.outline>0){ctx.strokeStyle=rgba(berry,.29);ctx.lineWidth=unit*o.outline;ctx.stroke(a.path)}
     }
     ctx.fillStyle=o.selected;ctx.fill(selected.path)
     ctx.strokeStyle=berry;ctx.lineWidth=max(1,unit*o.outline*1.6);ctx.stroke(selected.path)
     ctx.restore()
     for(const mark of marks)icon(mark,t)
     const name=selected.name.toLocaleUpperCase('en')
     if(name){
       const s=clamp(unit*13.4,9.5,23)*o.labelSize
       const W=min(w*.43,width(name,s,630,face,.033)+s*1.45),H=1.99*s
       const [x,y]=at(selected.x,selected.y),u=clamp(x,W/2+3,w-W/2-3),v=clamp(y,H/2+3,h-H/2-3)
       rect(u-W/2,v-H/2,W,H,berry,H*.12)
       txt(name,u,v,s,milk,630,'center',W-s,face,.033)
     }
    }
  }
}
