// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "A thin red light in darkness",
      "src": "media/form/ray.webp"
    },
    {
      "name": "Hooded woman in snow",
      "src": "media/outdoor/outdoor-19.webp"
    },
    {
      "name": "Adler Planetarium",
      "src": "media/prints/planetarium.webp"
    },
    {
      "name": "Two orange jellyfish floating in dark water",
      "src": "media/cuts/pair.webp"
    },
    {
      "name": "Red stairs in a concrete atrium",
      "src": "media/form/shadow.webp"
    },
    {
      "name": "Frosted pine forest on rolling hills under a blue sky",
      "src": "media/valley/frost.webp"
    },
    {
      "name": "Fire-red steel stairs",
      "src": "media/form/flight.webp"
    },
    {
      "name": "New York City municipal airports",
      "src": "media/prints/airport.webp"
    },
    {
      "name": "Person jumping on skateboard in silhouette",
      "src": "media/cuts/jump.webp"
    },
    {
      "name": "Red doors along an empty passage",
      "src": "media/form/passage.webp"
    },
    {
      "name": "Concrete terraces against a blue sky",
      "src": "media/form/sky.webp"
    },
    {
      "name": "Three people dancing in black outfits",
      "src": "media/scroll/trio.webp"
    },
    {
      "name": "A translucent jellyfish with long tentacles swims in dark water",
      "src": "media/scroll/drifter.webp"
    },
    {
      "name": "Winter Fashion",
      "src": "media/outdoor/outdoor-9.webp"
    },
    {
      "name": "Wheat Field with Cypresses (1889)",
      "src": "media/museum/m436535.webp"
    },
    {
      "name": "Dark coat beside a door",
      "src": "media/form/coat.webp"
    },
    {
      "name": "Sneakers on black cubes",
      "src": "media/product/product-3.webp"
    },
    {
      "name": "Red light arc",
      "src": "media/form/arc.webp"
    },
    {
      "name": "Stairs to the sky",
      "src": "media/form/flight-two.webp"
    },
    {
      "name": "A figure in a courtyard of concrete columns",
      "src": "media/form/facade.webp"
    },
    {
      "name": "The Vans",
      "src": "media/product/product-35.webp"
    }
  ],
  "paper": "#08090c",
  "colors": [
    "#eff5ee"
  ],
  "speed": 0.074,
  "scale": 1,
  "angle": 12,
  "rows": 10,
  "aspect": 1.415,
  "gap": 0.26,
  "inside": false,
  "duration": 1.42,
  "tilt": 9,
  "port": 0.183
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
  const limits={"scale":[0.61,1.44,0.005],"speed":[0,4,0.05],"angle":[-180,180,1],"rows":[5,15,1],"aspect":[0.68,2,0.005],"gap":[0.06,0.53,0.005],"duration":[0.38,3.8,0.01],"tilt":[-49,49,1],"port":[0,0.48,0.001]}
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
  const host=element('div',root,'view-a-photo-sphere-seen-from-both-sides')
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
    // Map a normalized texture to a lattice of projected screen coordinates.
    // Each pair of triangles shares an edge. Extend the clip by a fraction of a
    // device pixel so fractional transforms don't reveal seams on the interior.
    function mesh(image,surface,M=1,N=1,fade=1){
     const iw=image?.naturalWidth||image?.width,ih=image?.naturalHeight||image?.height
     if(!(iw&&ih&&fade>.001))return
     const ax=iw/M,ay=ih/N
     const points=range(N+1,j=>range(M+1,i=>surface(i/M,j/N)))
     const draw=(a,b,c,x,y,X,Y)=>{
       if(!a||!b||!c)return
       const x0=a[0],y0=a[1],xx=b[0]-x0,yx=b[1]-y0,xy=c[0]-x0,yy=c[1]-y0
       if(abs(xx*yy-xy*yx)<.13||min(x0,b[0],c[0])>w||max(x0,b[0],c[0])<0||min(y0,b[1],c[1])>h||max(y0,b[1],c[1])<0)return
       const centerX=x0+(xx+xy)/3,centerY=y0+(yx+yy)/3
       ctx.save();ctx.beginPath()
       for(const p of [a,b,c]){
         const dx=p[0]-centerX,dy=p[1]-centerY,L=.89/(ratio*max(.1,hypot(dx,dy)))
         ctx.lineTo(p[0]+dx*L,p[1]+dy*L)
       }
       ctx.closePath();ctx.clip()
       ctx.transform(xx/X,yx/X,xy/Y,yy/Y,x0,y0)
       ctx.drawImage(image,-x,-y)
       ctx.restore()
     }
     ctx.save();ctx.globalAlpha*=fade
     for(let j=0;j<N;j++)for(let i=0;i<M;i++){
        const a=points[j][i],b=points[j][i+1],c=points[j+1][i],d=points[j+1][i+1]
        draw(a,b,c,ax*i,ay*j,ax,ay);draw(d,c,b,ax*(i+1),ay*(j+1),-ax,-ay)
     }
     ctx.restore()
    }
    const negatives=new Map()
    function plate(image,aspect,maxWidth=576,dx=.5,dy=.5){
     if(!image?.naturalWidth)return null
     const key=[aspect,maxWidth,dx,dy].join('|')
     if(!negatives.has(image))negatives.set(image,new Map())
     const group=negatives.get(image)
     if(group.has(key))return group.get(key)
     const p=element('canvas');p.width=min(maxWidth,round(image.naturalWidth*1.1));p.height=round(p.width/max(.22,aspect))
     show(image,0,0,p.width,p.height,'cover',dx,dy,p.getContext('2d'));group.set(key,p)
     return p
    }

    const art=values('items',96).map(s=>load(s))
    const grid=[],step=PI/o.rows
    for(let j=0;j<o.rows;j++){
     const p=-PI/2+(j+.5)*step,a=cos(p),y=sin(p)
     const n=max(3,round(tau*a/(step*o.aspect)))
     for(let i=0;i<n;i++)grid.push({p,a,y,b:tau*(i+.22*(j%2))/n,u:tau*a/n*(1-o.gap)*.5,v:step*(1-o.gap)*.5,i:grid.length})
    }
    let cam=+o.inside,inside=o.inside,turn=o.angle*rad,drag=null,spin=turn,change=0
    host.style.cursor='grab';host.style.touchAction='pan-y'
    host.tabIndex=0;host.setAttribute('role','button');host.setAttribute('aria-label','View from inside the photograph sphere')
    function toggle(){
     inside=!inside
     host.setAttribute('aria-pressed',String(inside));request()
    }
    host.setAttribute('aria-pressed',String(inside))
    on(host,'pointerdown',e=>{drag=[point(e)[0],spin];change=0;host.setPointerCapture(e.pointerId)})
    on(host,'pointermove',ev=>{if(drag){change=point(ev)[0]-drag[0];spin=drag[1]+change/w*PI;request()}})
    on(host,'pointerup',()=>{if(drag&&abs(change)<6)toggle();drag=null})
    on(host,'lostpointercapture',()=>drag=null)
    on(host,'keydown',e=>{if(['Enter',' '].includes(e.key))toggle();else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){spin+=e.key==='ArrowLeft'?-.41:.41;request()}else return;e.preventDefault()})
    return(w,h,t,dt)=>{
     if(!drag)spin+=dt*speed()*.96
     turn=lerp(turn,spin,reduced?1:1-exp(-11*dt))
     cam=reduced?+inside:clamp(cam+(inside?1:-1)*dt/o.duration)
     if(abs(cam-Number(inside))>.0001||abs(spin-turn)>.0005)animate()
     const P=smooth(0,1,cam),S=min(w,h)*o.scale,T=rad*o.tilt
     const C=lerp(2.94,.035,P),F=S*lerp(1.37,.61,P)
     rect(0,0,w,h,paper)
     const frames=[]
     for(const s of grid){
       const b=s.b+turn,x=sin(b)*s.a,z=cos(b)*s.a
       const R=[cos(b),0,-sin(b)],V=[-sin(b)*s.y,s.a,-cos(b)*s.y]
       const X=x,Y=s.y*cos(T)-z*sin(T),Z=s.y*sin(T)+z*cos(T)
       const distance=C-Z,side=C*Z-1,front=side>0
       if(distance<.086||abs(side)<.021)continue
       const d=hypot(X,Y),gap=Z>0?o.port*smooth(.06,.68,P):o.port*smooth(.69,1,P)
       const fade=smooth(gap,gap+.08,d)*smooth(.047,.45,distance)
       if(fade<.005)continue
       const surface=(a,b)=>{
         const u=(2*a-1)*s.u*(front?1:-1),v=(2*b-1)*s.v
         const U=u*R[0]+v*V[0],M=u*R[1]+v*V[1],N=u*R[2]+v*V[2]
         const q=distance-(M*sin(T)+N*cos(T))
         if(q<.064)return null
         return [w/2+F*(X+U)/q,h/2+F*(Y+M*cos(T)-N*sin(T))/q]
       }
       frames.push({distance,s,surface,fade:fade*(front?.985:.48+.52*smooth(.52,.98,P))})
     }
     for(const s of frames.sort((a,b)=>b.distance-a.distance)){
       const tile=plate(art[s.s.i%art.length],o.aspect,358)
       const r=s.distance<1.56?3:2
       mesh(tile,s.surface,r,r,s.fade)
     }
    }
  }
}
