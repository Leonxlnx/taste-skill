// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#323735",
  "ink": "#161c1a",
  "colors": [
    "#d8ff75",
    "#eae9de",
    "#1b211f"
  ],
  "portrait": "media/outdoor/outdoor-8.webp",
  "sleeve": "media/clasp/climbing-clip.webp",
  "frontImage": "",
  "backImage": "",
  "brand": "PLATE",
  "name": "Ari Lane",
  "number": "№ 0167",
  "group": "IMAGE LIBRARY",
  "message": "All floors",
  "location": "Reading room, 2F",
  "note": "RETURN TO DESK AFTER USE",
  "scale": 1,
  "aspect": 0.731,
  "lip": 0.035,
  "angle": 5,
  "swing": 3.37,
  "speed": 0.92,
  "reverse": false,
  "friction": 1.034,
  "grain": 0.119,
  "seed": 237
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
  const limits={"scale":[0.55,2.6,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"aspect":[0.491,1.27,0.001],"lip":[0,0.116,0.001],"swing":[0,14,0.01],"friction":[0.77,1.9,0.005]}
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
  const host=element('div',root,'view-two-sided-hanging-pass')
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

    // Coordinates are measured in units of one object's height, with +z toward
    // the eye. Faces are ordered before projection, keeping edges at steep angles.
    function project(cx,cy,size,yaw=0,pitch=0,roll=0,lens=4.8){
     const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll)
     const points=[],planes=[]
     function at(x,y,z){
       const X=x*a+z*b,D=z*a-x*b,Y=c*y-d*D,Z=y*d+c*D
       const scale=size*lens/max(.2,lens-Z)
       return [cx+scale*(X*e-Y*f),cy+scale*(X*f+Y*e),Z]
     }
     function plane(from,du,dv,mat){
       if(!mat)return
       const lookup=(u,v)=>at(from[0]+u*du[0]+v*dv[0],from[1]+u*du[1]+v*dv[1],from[2]+u*du[2]+v*dv[2])
       const A=lookup(0,0),B=lookup(1,0),C=lookup(1,1),D=lookup(0,1)
       const area=(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])
       if(area<.012)return
       const depth=(A[2]+B[2]+C[2]+D[2])*.25
       const corners=[A,B,C,D]
       points.push(...corners);planes.push({corners,depth,mat,lookup})
     }
     function block(x,y,z,X,Y,Z,surface){
        const t=typeof surface==='string'?{all:surface}:surface
        const l=x-X*.5,r=l+X,u=y-Y*.5,v=u+Y,b=z-Z*.5,f=b+Z
        const main=t.all
        plane([l,u,f],[X,0,0],[0,Y,0],t.front||main)
        plane([r,u,b],[-X,0,0],[0,Y,0],t.back||main)
        plane([l,u,b],[0,0,Z],[0,Y,0],t.left||main)
        plane([r,u,f],[0,0,-Z],[0,Y,0],t.right||main)
        plane([l,u,b],[X,0,0],[0,0,Z],t.top||main)
        plane([l,v,f],[X,0,0],[0,0,-Z],t.bottom||main)
     }
     function flush(){
       for(const {mat,corners,lookup} of planes.sort((a,b)=>a.depth-b.depth)){
          const style=typeof mat==='string'?{color:mat}:mat
          const {color,image,tint,edge,steps=4,fade=1}=style
          ctx.save()
          if(color)poly(corners,color,color,.62)
          if(image)mesh(image,lookup,steps,steps,fade)
          if(tint)poly(corners,tint)
          if(edge)poly(corners,'',edge,.76,true)
          ctx.restore()
       }
       planes.length=0
     }
     const bounds=()=>{const xs=points.map(a=>a[0]),ys=points.map(a=>a[1])
        return points.length?[(min(...xs)+max(...xs))*.5,(min(...ys)+max(...ys))*.5,max(...xs)-min(...xs),max(...ys)-min(...ys)]:[cx,cy,0,0]
     }
     return {at,plane,block,flush,bounds}
    }
    function ground(x,y,a,b,color){
     if(!(a>0&&b>0))return
     ctx.save();ctx.translate(x,y);ctx.scale(a,b)
     circle(ctx,0,0,1,stops(ctx.createRadialGradient(0,0,0,0,0,1),[color,'rgba(0,0,0,0)']))
     ctx.restore()
    }

    const clip=load(o.sleeve),portrait=load(o.portrait),faces=[load(o.frontImage),load(o.backImage)]
    let start=null,side=+o.reverse,z=side,v=0,pan=0,stamp='',cache=[]
    function announce(){
      host.setAttribute('aria-pressed',String(!!mod(side,2)))
      host.setAttribute('aria-label','Turn pass. '+(mod(side,2)?o.message+', '+o.location:o.name+', '+o.group))
      request()
    }
    host.tabIndex=0;host.setAttribute('role','button');announce()
    host.style.touchAction='pan-y pinch-zoom';host.style.cursor='grab'
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     if(e.key===' '||e.key==='Enter'||e.key==='ArrowRight')side++
     else if(e.key==='ArrowLeft')side--
     else return
     e.preventDefault();announce()
    })
    on(host,'pointerdown',e=>{
      if(start||e.button!==0)return
      start={id:e.pointerId,x:point(e)[0],z}
      host.setPointerCapture(e.pointerId);host.style.cursor='grabbing'
    })
    on(host,'pointermove',e=>{
     if(start?.id!==e.pointerId)return
     const d=(point(e)[0]-start.x)/min(h,w)
     z=start.z+d*2.613;v=0;pan=clamp(d*1.41,-1,1);request()
    })
    function stop(e){
     if(start?.id!==e.pointerId)return
     side=abs(z-start.z)<.033&&e.type==='pointerup'?side+1:round(z)
     start=null;host.style.cursor='grab';announce()
    }
    on(host,'pointerup',stop);on(host,'lostpointercapture',stop)
    doc.fonts?.ready.then(()=>{stamp='';request()})
    function plateFor(index){
     const height=986,width=round(o.aspect*height),b=width*o.lip
     const part=element('canvas');part.width=width;part.height=height
     const g=part.getContext('2d')
     const {rect,txt,cap,line}=lettering(g,o)
     rect(0,0,width,height,c(2))
     const X=width*.077,W=.846*width,Y=height
     rect(b,b,width-b*2,height-b*2,c(index),width*.0291);g.clip()
     if(faces[index]?.naturalWidth)show(faces[index],b,b,width-2*b,height-2*b,'cover',.5,.5,g)
     else if(!index){
        txt(o.brand,X,.143*Y,Y*.17,o.ink,797,'left',W*.638,face,-.069)
        cap(o.number,X+W,.14*Y,Y*.038,o.ink,'right',W*.295)
        show(portrait,X,Y*.24,W,Y*.45,'cover',.5,.348,g)
        txt(o.name,X,.79*Y,Y*.118,o.ink,543,'left',W,face,-.046)
        cap(o.group,X,.9*Y,Y*.032,o.ink,'left',W)
     }else{
        const rng=random(o.seed)
        cap(o.brand,X,Y*.093,.039*Y,o.ink,'left',W*.47)
        cap(o.number,X+W,Y*.093,.039*Y,o.ink,'right',W*.398)
        line(X,.148*Y,X+W,.148*Y,o.ink,3)
        txt(o.message,X,.258*Y,Y*.135,o.ink,652,'left',W)
        txt(o.location,X,.382*Y,Y*.056,o.ink,488,'left',W)
        for(let i=0;i<149;i++)if(rng()>.57)rect(X+W*i/149,Y*.607,W/149+1,Y*.204,o.ink)
        cap(o.note,X,Y*.893,Y*.036,o.ink,'left',W)
     }
     g.globalCompositeOperation='source-atop'
     rect(0,0,width,height,stops(g.createLinearGradient(0,0,width,Y),['#ffffff27','#ffffff00','#00000018']))
     return part
    }
    return(w,h,t,dt,ratio)=>{
     if(!start){
       if(reduced){pan=0;z=side;v=0}
       for(let j=0;j<5;j++){
          const delta=max(dt,.009)*.2
          v+=delta*(139*(side-z)-16*o.friction*v);z+=v*delta
          pan*=exp(-5*delta)
       }
       if(abs(side-z)+abs(v)+abs(pan)>.001)animate()
     }
     const next=[...faces,portrait].map(s=>s?.naturalWidth).join(',')+'#'
     if(stamp!==next){cache=[plateFor(0),plateFor(1)];stamp=next}
     const D=o.scale*min(w*.882/(o.aspect+.177),h*.606),top=h*.161
     const swing=rad*(o.angle+(reduced?0:o.swing*sin(2.07*t))+pan*-12-v*.38)
     const X=w*.5,Y=top,L=D*.196
     rect(0,0,w,h,stops(ctx.createLinearGradient(0,0,w,h),[mix(paper,'#ffffff',.127),paper,mix(paper,'#080909',.473)]))
     const stripe=max(2,D*.084)
     rect(X-stripe*.5,0,stripe,Y-D*.102,o.ink)
     for(let i=0;i<20;i++)line(X+stripe*(i*.05-.48),0,X+stripe*(i*.05-.48),Y-D*.102,rgba(c(1),.072),.44)
     const dx=X-sin(swing)*(D*.512+L),dy=Y+cos(swing)*(D*.512+L)
     const spin=z*PI
     const S=project(dx,dy,D,spin,-.041,swing,4.59)
     const edge=mix(c(2),'#ffffff',.147)
     ctx.save();ctx.translate(dx+D*.048,dy+D*.064);ctx.rotate(swing);ctx.filter='blur('+max(2,D*.044*ratio)+'px)'
     const R=D*o.aspect*(abs(cos(spin))+.049)
     rect(-R*.5,-D*.5,R,D,rgba('#080706',.6),D*.028);ctx.restore()
     const [tx,ty]=S.at(0,-.496,0)
     line(X,Y,tx,ty,edge,D*.035)
     line(X,Y,tx,ty,c(2),D*.026)
     show(clip,X-.086*D,Y-.134*D,.172*D,.274*D,'contain')
     const spec=rgba('#ffffff',.138*abs(sin(spin+.142)))
     S.block(0,0,0,o.aspect,1,.024,{all:edge,front:{image:cache[0],edge,tint:spec,steps:5},back:{image:cache[1],edge,tint:spec,steps:5}})
     S.flush()
     ctx.save();ctx.translate(tx,ty);ctx.rotate(swing)
     const A=D*(abs(cos(spin))+.09)
     rect(-A*.078,-D*.019,A*.156,D*.038,stops(ctx.createLinearGradient(-A*.078,0,A*.078,0),['#5b5c5b','#fcfbf6','#8e8d88','#2a2825','#c1c1bd']),D*.008)
     ctx.restore()
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
