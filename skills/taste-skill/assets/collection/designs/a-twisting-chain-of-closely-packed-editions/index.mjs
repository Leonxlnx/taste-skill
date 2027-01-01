// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "label": "Field library",
  "first": 11,
  "wrap": true,
  "swipe": 0.13,
  "duration": 0.85,
  "items": [
    {
      "name": "Wildfires",
      "src": "media/prints/fire.webp"
    },
    {
      "name": "Woodlands",
      "src": "media/prints/wildlife.webp"
    },
    {
      "name": "Pueblos",
      "src": "media/prints/pueblos.webp"
    },
    {
      "name": "Starfall",
      "src": "media/prints/planetarium.webp"
    },
    {
      "name": "Birds",
      "src": "media/prints/birds.webp"
    },
    {
      "name": "Skiing",
      "src": "media/prints/winter.webp"
    },
    {
      "name": "Airports",
      "src": "media/prints/airport.webp"
    },
    {
      "name": "Plains",
      "src": "media/prints/plains.webp"
    },
    {
      "name": "Trees",
      "src": "media/prints/trees.webp"
    },
    {
      "name": "Wildflowers",
      "src": "media/prints/grow.webp"
    },
    {
      "name": "Parks",
      "src": "media/prints/parks.webp"
    }
  ],
  "paper": "#242423",
  "ink": "#251b15",
  "colors": [
    "#ebe2cd",
    "#e5b553",
    "#e38850",
    "#d1dcd8",
    "#5391af"
  ],
  "pages": "#fff9da",
  "size": 0.488,
  "aspect": 0.74,
  "thickness": 0.197,
  "gap": 0.038,
  "curve": 0.105,
  "twist": 17,
  "pitch": -21,
  "angle": 37,
  "spines": true,
  "swipeDirection": "forward",
  "speed": 0.21,
  "focus": 0.874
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
  const limits={"speed":[0,4,0.05],"angle":[17,77,1],"first":[1,42,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"size":[0.18,0.74,0.01],"aspect":[0.45,1.15,0.01],"thickness":[0.066,0.29,0.001],"gap":[0.005,0.23,0.001],"curve":[-0.19,0.19,0.001],"twist":[-38,38,1],"pitch":[-31,29,1],"focus":[0.15,0.98,0.01]}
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
  const host=element('div',root,'view-a-twisting-chain-of-closely-packed-editions')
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
    const items=values('items',42).map((s,i)=>({...s,art:load(s),i}))
    const N=items.length
    let now=clamp(round(o.first)-1,0,N-1),target=now,position=now,previous=now,down=null,dragged=false,progress=1
    const within=(i,n=N)=>mod(i+n/2,n)-n/2
    const offset=(i,v=position)=>o.wrap?within(i-v):i-v
    let hitAreas=[]
    function hit(i,x,y,W,H,rotation=0){
      if(!(W>0&&H>0))return
      const ca=cos(rotation),sa=sin(rotation)
      hitAreas.push([i,(a,b)=>abs((a-x)*ca+(b-y)*sa)<=W*.5&&abs((b-y)*ca-(a-x)*sa)<=H*.5])
    }
    function under(x,y){
     for(let i=hitAreas.length-1;i>=0;i--)if(hitAreas[i][1](x,y))return hitAreas[i][0]
     return -1
    }
    function announce(){
      host.setAttribute('aria-valuenow',String(now+1))
      host.setAttribute('aria-valuetext',(now+1)+' / '+N+' · '+String(items[now].name||''))
    }
    function seek(k,exact=false){
     const step=round(k)
     const old=now
     now=o.wrap?mod(step,N):clamp(step,0,N-1)
     if(now!==old){previous=old;progress=reduced?1:0;announce()}
     target=o.wrap?(exact?step:position+within(now-position)):now
     if(reduced)position=target
     request()
    }
    function move(delta){seek(round(target)+delta,true)}
    function advance(dt){
     const ease=reduced?1:1-exp(-8*dt/o.duration)
     if(!down||!dragged)position=lerp(position,target,ease)
     progress=reduced?1:clamp(progress+dt/o.duration)
     if((!down&&abs(position-target)>.00025)||progress<1)animate()
     else if(!down){position=now;target=now}
     hitAreas=[]
     return smooth(0,1,progress)
    }
    host.tabIndex=0
    host.style.cursor='pointer'
    host.style.touchAction='pan-y'
    host.setAttribute('role','slider')
    host.setAttribute('aria-label',o.label||'Gallery')
    host.setAttribute('aria-valuemin','1');host.setAttribute('aria-valuemax',String(N))
    announce()
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     if(e.key==='End'||e.key==='Home')seek(e.key==='Home'?0:N-1)
     else if(e.key==='ArrowRight'||e.key==='ArrowUp'||e.key===' ')move(1)
     else if(e.key==='ArrowLeft'||e.key==='ArrowDown')move(-1)
     else return
     e.preventDefault()
    })
    on(host,'pointerdown',e=>{
     if(e.button!==0||down)return
     const [x,y]=point(e)
     down={p:e.pointerId,x,y,pos:position}
     dragged=false
     host.setPointerCapture(e.pointerId)
    })
    on(host,'pointermove',e=>{
     if(!down||down.p!==e.pointerId)return
     const [x,y]=point(e),dx=x-down.x
     if(!dragged&&abs(dx)<6)return
     dragged=true;host.style.cursor='grabbing'
     const v=down.pos-dx/max(54,w*o.swipe)
     position=o.wrap?v:clamp(v,0,N-1)
     seek(round(position),true)
     if(!reduced)position=o.wrap?v:clamp(v,0,N-1)
     request()
    })
    on(host,'pointerup',e=>{
     if(!down||down.p!==e.pointerId)return
     const [x,y]=point(e)
     down=null;host.style.cursor='pointer'
     if(dragged)seek(round(position),true)
     else{
       const i=under(x,y)
       if(i>=0&&i!==now)seek(i)
       else if(!o.wrap&&now===N-1&&x>=w*.5)move(-1)
       else if(!o.wrap&&now===0&&x<w*.5)move(1)
       else move(x<w*.5?-1:1)
     }
    })
    on(host,'lostpointercapture',e=>{if(down&&down.p===e.pointerId){down=null;host.style.cursor='pointer';seek(round(position),true)}})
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

    const bindings=new Map()
    function spine(s){
     if(bindings.has(s.i))return bindings.get(s.i)
     const tile=element('canvas'),p=tile.getContext('2d')
     tile.width=round(595*o.thickness);tile.height=595
     const W=tile.width,accent=c(s.i)
     p.fillStyle=stops(p.createLinearGradient(0,0,W,0),[[0,mix(accent,o.ink,.27)],[.085,mix(accent,o.pages,.44)],[.39,accent],[.77,mix(accent,o.ink,.105)],[1,mix(accent,'#060404',.53)]])
     p.fillRect(0,0,W,595)
     if(o.spines){
       p.translate(W*.49,0)
       const {txt}=lettering(p,o)
       txt(String(s.i+1).padStart(2,'0'),0,538,min(28,W*.44),o.ink,700,'center',W*.69,smallFace)
       p.rotate(PI*.5)
       txt(s.name,43,0,min(45,W*.51),o.ink,646,'left',410)
     }
     bindings.set(s.i,tile);return tile
    }
    return(w,h,t,dt)=>{
     advance(dt)
     const U=min(h*o.size,w*.493),T=o.thickness,trim=.015
     rect(0,0,w,h,paper)
     const delta=o.swipeDirection==='forward'?1:-1
     const path=k=>{
       const step=U*(T+o.gap),d=k*step
       return d+max(0,d-w*.33)*.79
     }
     const X=w*o.focus,B=X>w*.33?(X+.79*w*.33)/1.79:X
     const start=position*delta-B/(U*(T+o.gap)),travel=.045*sin(t*2.7)
     const count=min(60,ceil(w/(U*(T+o.gap)))+6)
     for(let n=floor(start)-5;n<start+count;n++){
      if(!o.wrap&&(n*delta<0||n*delta>=N))continue
      const i=mod(n*delta,N),s=items[i],x=path(n-start+travel),a=x/w
      if(x<-U||x>w+U)continue
      const p=tau*(.79*a+.028)+travel
      const y=h*(.491+o.curve*sin(p))-U*.076*exp(-3.2*(n*delta-position)**2)
      const z=smooth(.195,1,a),scale=U*(1-.191*z)
      const tilt=lerp(75,o.angle,z)*rad,bank=o.twist*rad*cos(p)
      const frame=project(x,y,scale,tilt,o.pitch*rad+z*.183,bank,8.6)
      const tint=c(i),light=mix(tint,o.pages,.4)
      frame.block(0,0,0,o.aspect-trim,1-trim,T-.013,{all:mix(o.pages,o.ink,.46),top:o.pages})
      frame.block(0,0,T*.5,o.aspect,1,.012,{all:light,front:{image:plate(s.art,o.aspect,385),color:tint,tint:rgba('#090700',.1+.19*(1-z)),steps:3}})
      frame.block(0,0,-T*.5,o.aspect,1,.012,{all:tint,top:light})
      frame.block(-o.aspect*.5,0,0,.01,1,T,{all:tint,top:light,left:{color:tint,image:spine(s),steps:2}})
      frame.flush()
      hit(s.i,...frame.bounds())
     }
    }
  }
}
