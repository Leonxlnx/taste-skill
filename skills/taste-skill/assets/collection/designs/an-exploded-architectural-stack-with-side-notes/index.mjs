// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "label": "Explore the stages of parcel delivery",
  "paper": "#172039",
  "colors": [
    "#effbff",
    "#9baaff",
    "#f8ce75",
    "#121933",
    "#80bbe5",
    "#80bcce"
  ],
  "levels": [
    {
      "caption": "STAGE 01",
      "title": "Freight intake",
      "side": "left",
      "scene": "depot",
      "radius": 221,
      "tint": 1,
      "src": "",
      "imageSize": 1
    },
    {
      "caption": "STAGE 02",
      "title": "Parcel sorting",
      "side": "right",
      "scene": "conveyor",
      "radius": 206,
      "tint": 4,
      "src": "",
      "imageSize": 1
    },
    {
      "caption": "STAGE 03",
      "title": "Regional routing",
      "side": "left",
      "scene": "routing",
      "radius": 193,
      "tint": 5,
      "src": "",
      "imageSize": 1
    },
    {
      "caption": "STAGE 04",
      "title": "Proof of delivery",
      "side": "right",
      "scene": "record",
      "radius": 177,
      "tint": 1,
      "src": "",
      "imageSize": 1
    }
  ],
  "angle": 45,
  "elevation": 24,
  "spacing": 6,
  "thickness": 7,
  "glass": 0.48,
  "scale": 0.977,
  "lift": 12,
  "stroke": 1.04,
  "illumination": 0.36,
  "speed": 0.65,
  "grain": 0.155,
  "seed": 634,
  "selected": 1,
  "typeSize": 27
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
// Orthographic basis in physical units. Depth increases toward the eye.
function axon(ctx,X,Y,k,azimuth,elevation,roll=0){
 const a=cos(azimuth),b=sin(azimuth),s=cos(elevation),d=sin(elevation),p=cos(roll),q=sin(roll)
 const project=(x,y,z=0)=>{
    const u=(x*a-y*b)*k,v=((x*b+y*a)*d-z*s)*k
    return [X+u*p-v*q,Y+v*p+u*q,(x*b+y*a)*s+z*d]
 }
 const basis=[project(1,0,0),project(0,1,0),project(0,0,1)].map(([x,y,z])=>[x-X,y-Y,z])
 const render=(nodes,style,radius=.088)=>{
    const plan=nodes.map(n=>[n,...project(n.x,n.y,n.z)])
    plan.sort((a,b)=>a[3]-b[3]||(a[0].priority||0)-(b[0].priority||0))
    for(const [n,x,y] of plan){
       const w=n.w??n.size??1,h=n.h??n.size??1,d=n.d??n.size??1
       const sides=[w,h,d].map((k,i)=>basis[i].map(v=>v*k*.5))
       ctx.save();ctx.translate(x,y)
       for(let i=0;i<3;i++){
          const side=sides[i]
          if(abs(side[2])<.000021)continue
          const sign=Math.sign(side[2])
          const face=style(n,i,sign)
          if(!face)continue
          const u=sides[(i+1)%3],v=sides[(i+2)%3],dx=side[0]*sign,dy=side[1]*sign
          const r=min(.61,2*(n.radius??radius))
          const at=(a,b)=>[dx+u[0]*a+v[0]*b,dy+u[1]*a+v[1]*b]
          ctx.beginPath();ctx.moveTo(...at(1-r,-1))
          ctx.quadraticCurveTo(...at(1,-1),...at(1,-1+r))
          ctx.lineTo(...at(1,1-r));ctx.quadraticCurveTo(...at(1,1),...at(1-r,1))
          ctx.lineTo(...at(r-1,1));ctx.quadraticCurveTo(...at(-1,1),...at(-1,1-r))
          ctx.lineTo(...at(-1,r-1));ctx.quadraticCurveTo(...at(-1,-1),...at(r-1,-1))
          ctx.closePath()
          const {fill=face,stroke,lw=1}=face
          ctx.fillStyle=fill;ctx.fill()
          if(stroke&&lw>0){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
          if(n.face)n.face(i,sign,at,u,v)
       }
       ctx.restore()
    }
 }
 return {project,render,basis}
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
  const limits={"scale":[0.61,1,0.005],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[34,56,0.5],"grain":[0,1,0.01],"elevation":[18,32,0.5],"spacing":[0,125,1],"thickness":[2.5,15,0.25],"glass":[0.14,0.86,0.01],"lift":[0,28,1],"stroke":[0.72,1.8,0.01],"illumination":[0,0.72,0.01],"selected":[0,4,1],"typeSize":[17,35,0.5]}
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
  const host=element('div',root,'view-an-exploded-architectural-stack-with-side-notes')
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

    const levels=values('levels',5).map((v,i)=>({
     title:String(v.title||'Level '+(i+1)),
     caption:String(v.caption||String(i+1).padStart(2,'0')),
     scene:v.scene,side:v.side==='right'?1:-1,
     radius:clamp(num(v.radius,200),168,230),tint:c(round(num(v.tint,1))),
     art:load(v),imageSize:clamp(num(v.imageSize,1),.6,1.3)
    }))
    const anchors=[]
    function nearest(x,y){
     let id=-1,best=1
     anchors.forEach((v,i)=>{
      if(x>=v.l&&x<=v.r&&y>=v.t&&y<=v.b){best=0;id=i;return}
      const dx=abs(x-v.x)/v.half,dy=y-v.y
      const d=dx+abs(dy+v.height*.42)/(v.height*1.14)
      if(d<best){best=d;id=i}
     })
     return id
    }
    const chosen=cursor(levels.length,o.selected,nearest,i=>levels[i].caption+' '+levels[i].title,{name:o.label})
    const focus=levels.map((_,i)=>Number(i===chosen()))
    const light=c(0),glow=c(1),spark=c(2),night=c(3)
    let project,stepTime,level,pulse,T,lineWidth,k,alt
    const P3=(x,y,z=0)=>project(x,y,z).slice(0,2)
    const path3=(points,color=light,weight=1)=>poly(points.map(p=>P3(...p)),'',color,lineWidth*weight,false)
    const face3=(points,fill,edge=light,weight=.92)=>poly(points.map(p=>P3(...p)),fill,edge,lineWidth*weight,true)
    const dot3=(point,r,clr=light)=>circle(ctx,...P3(...point),r,clr)
    function shineAt(x,y,size,color,opacity=.39){
     const blur=stops(ctx.createRadialGradient(x,y,0,x,y,size),[[0,rgba(color,opacity)],[.33,rgba(color,opacity*.54)],[1,rgba(color,0)]])
     circle(ctx,x,y,size,blur)
    }
    function shine3(point,size,color,amount){shineAt(...P3(...point),size,color,amount)}
    function trace(points,t,color=spark,size=2){
     const n=points.length-1,progress=fract(t)*n,i=floor(progress),f=progress-i
     const a=points[i],b=points[i+1],at=a.map((v,j)=>lerp(v,b[j],f))
     shine3(at,size*5.7,color,.5);dot3(at,size,color)
    }
    function pane(x,y,X,Y,colors){
     const g=ctx.createLinearGradient(x,y,X,Y)
     return stops(g,colors)
    }
    function cuboid(x,y,z,a,b,h,shade=.5,C=T,edge=light){
     const A=x+a,B=y+b,H=z+h
     const [x0,y0]=P3(x,y,H),[x1,y1]=P3(A,B,z)
     const glass=(u,v)=>pane(x0,y0,x1,y1,[mix(night,C,shade*u),mix(night,C,shade*v)])
     face3([[x,B,z],[A,B,z],[A,B,H],[x,B,H]],glass(.91,.64),edge)
     face3([[A,B,z],[A,y,z],[A,y,H],[A,B,H]],glass(.75,.38),edge)
     face3([[x,y,H],[A,y,H],[A,B,H],[x,B,H]],glass(1.34,.9),edge)
    }
    function oval(x,y,z,r,axis=2,from=0,to=tau,n=36){
     return range(n+1,i=>{
      const a=lerp(from,to,i/n),u=r*cos(a),v=r*sin(a)
      return axis===2?[x+u,y+v,z]:axis===1?[x+u,y,z+v]:[x,y+u,z+v]
     })
    }
    function roundel(x,y,z,r,h,C=T){
     const side=oval(x,y,z,r,2,-o.angle*rad,PI-o.angle*rad)
     const top=side.map(p=>[p[0],p[1],z+h]).reverse()
     face3(side.concat(top),mix(night,C,.37),light)
     face3(oval(x,y,z+h,r),mix(night,C,.61),light)
    }
    function crate(x,y,z,d,tape=true){
     cuboid(x,y,z,d,d,d,.57)
     if(!tape)return
     const p=d*.375,q=d*.625
     face3([[x+p,y,z+d],[x+q,y,z+d],[x+q,y+d,z+d],[x+p,y+d,z+d]],rgba(light,.55),light,.55)
     face3([[x+p,y+d,z+d],[x+q,y+d,z+d],[x+q,y+d,z+d*.68],[x+p,y+d,z+d*.68]],rgba(light,.42),light,.57)
     path3([[x+d,y+d*.18,z+d*.18],[x+d,y+d*.62,z+d*.18]],light,1.5)
    }
    function floorGlass(R){
     const t=o.thickness,r=R-7
     const perimeter=[[-R,-R],[R,-R],[R,R],[-R,R]],inner=perimeter.map(([a,b])=>[a*r/R,b*r/R,0])
     const [x,y]=P3(-R,R),[X,Y]=P3(R,-R)
     const points=perimeter.map(p=>[...p,-t])
     face3(points,rgba(night,.28),rgba(light,.53),.85)
     const opacity=(.65+pulse*.26)*o.glass
     const shine=pane(x,y-48,X,Y+89,[rgba(T,opacity*.86),rgba(T,opacity*.35),rgba(T,opacity*.58)])
     face3(perimeter,shine,rgba(light,.95),1.3)
     path3([...inner,inner[0]],rgba(light,.62),.65)
     for(const i of [1,2]){
      const j=i+1
      face3([perimeter[i],perimeter[j],points[j],points[i]],rgba(T,.31+.29*(i===2)+pulse*.18),light,1.04)
     }
     for(const sx of [-1,1])for(const sy of [-1,1]){
      const a=R-14
      path3([[sx*(a-23),sy*a,0],[sx*a,sy*a,0],[sx*a,sy*(a-23),0]],light,1.22)
      dot3([sx*(a-5),sy*(a-5),0],1.53)
     }
     const glowPath=[[-r+8,r,-t*.56],[r,r,-t*.56],[r,-r+8,-t*.56]]
     path3(glowPath,rgba(light,.54),.42)
     if(pulse>.001){
      ctx.save();ctx.globalAlpha=pulse
      trace(glowPath,stepTime*.34+.32,spark,2.4)
      ctx.restore()
     }
    }

    function depot(){
     for(let n=0;n<11;n++){
      const p=-159+n*28
      path3([[p,-155],[p+11,-141]],rgba(T,.72),1.2)
     }
     for(const j of [50,65,136]){
      path3([[-177,j],[-144,j],[-144,j+14]],rgba(light,.46),.79)
     }
     for(let i=0;i<5;i++){
      const x=-128+49*i
      path3([[x,36],[x,153]],rgba(light,.64),.8)
     }
     for(let j=0;j<5;j++)path3([[108,156-j*7],[144,156-j*7]],light,1.43)
     face3([[-147,-52],[108,-52],[108,76],[-147,76]],rgba(night,.28),'')
     cuboid(-137,-83,0,213,147,8,.49)
     cuboid(-127,-75,8,194,115,55,.52)
     face3([[67,-75,63],[67,40,63],[67,-17,92]],mix(night,T,.46))
     face3([[-134,-81,62],[74,-81,62],[74,-17,94],[-134,-17,94]],mix(night,T,.53))
     face3([[-134,-17,94],[74,-17,94],[74,47,62],[-134,47,62]],mix(night,T,.72))
     for(let i=0;i<13;i++){
      const x=-125+i*15.8
      path3([[x,-81,62],[x,-17,94],[x,47,62]],rgba(light,.64),.6)
     }
     path3([[-134,-17,94],[74,-17,94]],light,1.57)
     path3([[-134,47,62],[74,47,62]],light,1.6)
     for(let i=0;i<4;i++){
      const x=-119+i*48
      face3([[x,41,9],[x+32,41,9],[x+32,41,44],[x,41,44]],rgba(night,.62))
      const opening=i===1||i===3?3:7
      for(let j=0;j<opening;j++)path3([[x+2,41,42-j*4],[x+30,41,42-j*4]],rgba(light,.7),.64)
      cuboid(x-2,41,46,36,8,3,.8)
      const lamp=[x+16,42,55]
      if(i===1||i===3)shine3(lamp,13,spark)
      dot3(lamp,1.82,i===1||i===3?spark:light)
      for(const a of [-3,35])cuboid(x+a,49,8,3.8,3.8,11,.83)
     }
     for(let j=0;j<5;j++){
      const y=-64+19*j
      face3([[67,y,34],[67,y+14,34],[67,y+14,53],[67,y,53]],rgba(light,.47),light,.67)
      path3([[67,y+7,34],[67,y+7,53]],night,.58)
     }
     face3(oval(67,-17,73,6,0),rgba(light,.62),light)
     cuboid(-62,73,0,75,44,5,.36)
     crate(-57,79,5,31)
     crate(-22,79,5,31)
     crate(-39,79,36,30)
     crate(-116,92,0,22)
     for(let i=0;i<3;i++)path3([[27,151-i*10],[37,143-i*10],[47,151-i*10]],light,1.37)
     const x=98,y=-21+5*sin(stepTime*1.1)
     cuboid(x,y,9,47,121,10,.39)
     cuboid(x,y,19,47,76,45,.63)
     cuboid(x+1,y+77,19,45,33,32,.58)
     cuboid(x+1,y+110,18,45,10,14,.49)
     face3([[x+46,y+109,33],[x+46,y+82,33],[x+46,y+82,46],[x+46,y+109,46]],mix(night,T,.21),light,.73)
     face3([[x+6,y+110,33],[x+41,y+110,33],[x+41,y+110,46],[x+6,y+110,46]],mix(night,T,.24))
     for(const i of [6,41]){
      dot3([x+i,y+120,23],2.7,spark)
      shine3([x+i,y+120,23],8,spark,.29)
     }
     for(const j of [15,34,98]){
      face3(oval(x+47,y+j,10,10,0),night)
      face3(oval(x+47,y+j,10,4,0),T)
     }
     for(const j of [9,20,31,42,53,64])path3([[x+47,y+j,26],[x+47,y+j,59]],rgba(light,.75),.68)
    }
    function conveyor(){
     for(const i of [-1,1]){
      const x=i<0?-156:66,y=i<0?78:-140
      cuboid(x,y,0,79,52,5,.51)
      for(let j=0;j<2;j++)crate(x+7+j*35,y+9,5,30)
      crate(x+9,y+8,35,28)
     }
     for(const y of [-36,26])for(const x of [-129,-43,43,122])cuboid(x,y,0,8,8,24,.29)
     cuboid(-157,-43,21,312,80,11,.5)
     face3([[-153,-38,32],[150,-38,32],[150,32,32],[-153,32,32]],mix(night,T,.28))
     for(let i=0;i<25;i++){
      const x=-151+i*12
      path3([[x,-37,32],[x,31,32]],rgba(light,.82),1.18)
     }
     for(const i of [-1,1])cuboid(-154,i*37-5,32,307,4,4,.74)
     cuboid(-12,-54,0,24,10,94,.53)
     const z=94,scan=-3+sin(stepTime*3.3)*8
     const tracked=[[-156,-47,36],[-74,-47,36],[-24,-47,36]]
     path3(tracked,light,.8);trace(tracked,stepTime*.72,light,2.1)
     const boxes=range(3,i=>-145+fract(stepTime*.123+.299+i/3)*259).sort((a,b)=>a-b)
     const screen=()=>{
      const points=[[scan,-44,32],[scan,40,32],[scan,40,z],[scan,-44,z]]
      face3(points,rgba(spark,.17),rgba(spark,.91),.8)
      path3([[scan,-41,z],[scan,40,z]],spark,2.8)
      shine3([scan,-2,76],31,spark,.3)
     }
     for(const x of boxes.filter(s=>s<scan-18))crate(x,-22,32,38)
     screen()
     for(const x of boxes.filter(s=>s>=scan-18))crate(x,-22,32,38)
     cuboid(-12,39,0,24,10,z,.54)
     cuboid(-14,-55,z,28,106,9,.76)
     for(let j=0;j<3;j++)dot3([0,49,83-j*7],1.8,j===2?spark:light)
     cuboid(69,84,0,73,43,11,.48)
     cuboid(73,85,11,45,30,3,.68)
     for(const x of [126,135])roundel(x,98,11,3.5,6)
     const messages=[[12,43,0],[32,43,0],[32,97,0],[69,97,0]]
     path3(messages,light,.92);trace(messages,stepTime*.51,spark)
     for(let i=0;i<5;i++){
      const x=79+i*7
      path3([[x,88,14],[x,108,14]],i%2?light:spark,i%2?1:2.2)
     }
    }

    function routing(){
     const spokes=[[-114,-116],[116,-122],[-113,113],[112,114]]
     function station(x,y){
      cuboid(x-22,y-22,0,44,44,16,.47)
      roundel(x,y,16,15,5)
      for(const z of [21,26])path3(oval(x,y,z,8),light,.77)
      dot3([x,y,30],2.65,spark)
      if(fract(stepTime*.7+x/530)<.45)shine3([x,y,30],11,spark,.29)
     }
     for(let i=0;i<spokes.length;i++){
      const [x,y]=spokes[i]
      for(let j=0;j<3;j++){
       const off=(j-1)*9
       const series=[[off,y,0],[x-off,y,0],[x-off,-off,0],[0,-off,0]]
       path3(series,rgba(light,.65),.74)
       trace(series,stepTime*.29+j*.32+i*.17,j===1?spark:light,j===1?2.36:1.55)
      }
     }
     for(const v of spokes.slice(0,2))station(...v)
     roundel(0,0,0,76,6)
     roundel(0,0,6,66,5)
     path3(oval(0,0,11,56),light,1.22)
     const [x,y]=P3(0,0,84),radius=63
     shineAt(x,y,102,T,.38)
     circle(ctx,x,y,radius,stops(ctx.createRadialGradient(x+22,y-32,3,x,y,radius),[
      [0,mix(night,T,.79)],[.47,mix(night,T,.49)],[.92,mix(night,T,.24)],[1,mix(night,T,.68)]
     ]))
     arc(x,y,radius,0,tau,light,lineWidth*1.35)
     const pointAt=(lng,lat,r=radius)=>{
      const tx=r*cos(lat)*sin(lng),ty=-r*sin(lat)
      const d=-.28
      return [x+cos(d)*tx-sin(d)*ty,y+cos(d)*ty+sin(d)*tx]
     }
     const rotation=stepTime*.22
     for(let j=0;j<10;j++){
      const longitude=mod(j*PI/10+rotation,PI)-PI*.5
      const path=range(42,i=>pointAt(longitude,-PI*.5+PI*i/41))
      poly(path,'',rgba(light,.61),lineWidth*.68,false)
     }
     for(let j=1;j<11;j++){
      const lat=PI*(j/11-.5)
      poly([pointAt(-PI*.5,lat),pointAt(PI*.5,lat)],'',rgba(light,.55),lineWidth*.68,false)
     }
     const nodes=[[-.92,.53],[.31,.04],[.83,.54],[-.67,-.29],[.3,-.74]].map(a=>pointAt(...a))
     for(const [a,b,bow] of [[0,1,39],[1,2,24],[3,4,36],[1,4,5]]){
      const A=nodes[a],B=nodes[b]
      const points=range(24,i=>{
       const f=i/23
       return [lerp(A[0],B[0],f)+sin(PI*f)*3,lerp(A[1],B[1],f)-sin(PI*f)*bow]
      })
      poly(points,'',light,lineWidth*1.2,false)
      const p=points[floor(fract(.47*stepTime+a*.23)*points.length)]
      circle(ctx,...p,1.77,spark)
     }
     for(const p of nodes){
      shineAt(...p,14,spark,.44)
      circle(ctx,...p,4.52,night);arc(...p,4.52,0,tau,light,lineWidth*.9)
      circle(ctx,...p,2.4,spark)
     }
     for(const v of spokes.slice(2))station(...v)
    }
    function record(){
     const x=-137,y=-72
     cuboid(x+36,y-14,0,78,27,6,.47)
     cuboid(x+61,y-8,6,23,10,19,.49)
     cuboid(x,y-7,18,151,7,111,.43)
     const face=[[x+6,y,23],[x+145,y,23],[x+145,y,123],[x+6,y,123]]
     face3(face,rgba(night,.46),rgba(light,.7))
     for(let i=0;i<3;i++){
      path3([[x+14,y,39+i*21],[x+137,y,39+i*21]],rgba(light,.35),.66)
     }
     for(let i=0;i<2;i++)path3([[x+14,y,114-7*i],[x+(i?41:64),y,114-7*i]],light,1.04)
     const tracePath=range(64,i=>{
      const progress=i/63
      return [x+11+progress*129,y,32+progress*58+sin(progress*PI*5)*9+sin(progress*PI*2)*4]
     })
     face3([...tracePath,[x+140,y,29],[x+11,y,29]],rgba(T,.31),'')
     path3(tracePath,light,1.56)
     trace(tracePath,fract(.23*stepTime+.44),spark,3.8)
     const receipt=[[37,-66,4],[114,-66,4],[114,-66,115],[37,-66,115]]
     face3(receipt,mix(night,T,.36),light,1.1)
     face3(oval(75,-66,83,19,1),rgba(T,.57),light)
     path3([[64,-66,82],[73,-66,74],[87,-66,93]],spark,2.45)
     for(const z of [53,46])path3([[49,-66,z],[z===53?103:89,-66,z]],light,1.1)
     for(let i=0;i<13;i++)path3([[49+4.24*i,-66,17],[49+4.24*i,-66,35]],light,i%3?.83:1.8)
     const cable=[[-67,43],[0,43],[0,88],[95,88]]
     path3(cable,light,1.08);trace(cable,stepTime*.29+.61,spark,2.5)
     crate(-112,14,0,65)
     for(let j=0;j<2;j++)cuboid(-33+j*16,-12,0,12,16,23+j*12,.51+j*.12)
     roundel(89,86,0,39,7)
     roundel(89,86,7,27,3)
     const [u,v]=P3(89,86,55+3*sin(stepTime*1.7))
     shineAt(u,v,48,spark,.16)
     ctx.save();ctx.translate(u,v)
     ctx.beginPath();ctx.moveTo(0,40)
     ctx.bezierCurveTo(6,29,25,11,25,-5)
     ctx.bezierCurveTo(25,-39,-25,-39,-25,-5)
     ctx.bezierCurveTo(-25,11,-7,31,0,40)
     ctx.fillStyle=mix(night,T,.55);ctx.fill()
     ink(light,lineWidth*1.62)
     circle(ctx,0,-6,9,spark);arc(0,-6,10,0,tau,light,lineWidth)
     ctx.restore()
    }

    function visual(){
     floorGlass(level.radius)
     const s=level.radius/200
     if(level.art?.naturalWidth){
      const W=2*level.radius*level.imageSize,H=1.02*level.radius*level.imageSize
      show(level.art,-W*.5,-H*.76,W,H,'contain')
      return
     }
     ctx.save();ctx.scale(s,s)
     if(level.scene==='conveyor')conveyor()
     else if(level.scene==='routing')routing()
     else if(level.scene==='record')record()
     else depot()
     ctx.restore()
    }
    const projectionFactor=cos(o.angle*rad)+sin(o.angle*rad)
    const slope=sin(o.elevation*rad)
    const floorHeight=level=>level.radius*projectionFactor*slope
    const ceiling=v=>v.radius/200*(v.scene==='routing'?146:v.scene==='record'||v.art?193:v.scene==='conveyor'?128:132)
    const rises=[0]
    for(let i=1;i<levels.length;i++){
     const current=levels[i],lower=levels[i-1]
     const clearance=ceiling(lower)+floorHeight(current)+o.thickness+o.lift
     rises.push(rises[i-1]+clearance+o.spacing)
    }
    const top=rises.at(-1)+max(floorHeight(levels.at(-1)),ceiling(levels.at(-1)))+o.lift+19
    const low=floorHeight(levels[0])+o.thickness+23
    const halfWidth=max(...levels.map(v=>v.radius*projectionFactor))
    return(w,h,t,dt)=>{
     stepTime=t
     const compact=w<665
     const n=levels.length,rows=ceil(n/2)
     const keyHeight=compact?min(h*.28,rows*46+18):0
     const area=h-keyHeight
     const centerX=w*.5,edge=compact?8:w*.045
     k=min((w-2*edge)/(2*halfWidth)*(compact?.935:.631),area/(top+low))*o.scale
     const centerY=area*.5+k*(top-low)*.5
     const textSize=min(o.typeSize*clamp(w/1300,.66,1.22),area*.06)
     lineWidth=o.stroke*max(.95,.60/k)
     const fill=stops(ctx.createLinearGradient(0,0,w*.18,h),[mix(paper,glow,.075),paper,mix(paper,night,.52)])
     rect(0,0,w,h,fill)
     const response=reduced?1:1-exp(-max(dt,.015)*9)
     for(let i=0;i<n;i++){
      const to=Number(i===chosen())
      focus[i]=lerp(focus[i],to,response)
      if(abs(to-focus[i])>.0006)animate()
      level=levels[i];pulse=focus[i]
      T=mix(level.tint,light,.12*pulse)
      const Y=centerY-k*(rises[i]+pulse*o.lift)
      const X=centerX
      const side=level.side,R=level.radius
      const projected=axon(ctx,0,0,1,o.angle*rad,o.elevation*rad)
      project=projected.project
      ctx.save();ctx.translate(X,Y);ctx.scale(k,k)
      ctx.lineJoin='round';ctx.lineCap='round'
      shineAt(0,-29,R*1.69,T,o.illumination*(.48+pulse*.41))
      visual()
      ctx.restore()
      const u=side===1?R:-R+24,v=side===1?-R+24:R
      const [x0,y0]=P3(u,v,-o.thickness)
      const anchorX=X+k*x0,anchorY=Y+k*y0
      anchors[i]={x:X,y:Y,half:R*projectionFactor*k,height:floorHeight(level)*k,
      side,anchorX,anchorY,active:pulse,l:0,r:0,b:0,t:0}
     }
     for(let i=0;i<n;i++){
      const a=anchors[i],v=levels[i],side=a.side
      const align=side>0?'left':'right'
      const color=mix(mix(light,v.tint,.21),light,a.active)
      const accent=mix(v.tint,spark,a.active)
      const {anchorX:x,anchorY:y}=a
      if(!compact){
       const lineY=y+k*27
       const labelArea=min(w*.173,w*.48-edge-a.half-24)
       const x1=side>0?w-edge-labelArea:edge+labelArea
       const edgeX=side>0?w-edge:edge
       const length=abs(edgeX-x1)-12
       const labelX=x1+side*12
       const pathColor=mix(paper,accent,.65+a.active*.32)
       poly([[x,y],[x,lineY],[x1,lineY]],'',pathColor,1,false)
       circle(ctx,x,y,3.8,accent)
       cap(v.caption,labelX,lineY-textSize*.72,textSize*.543,accent,align,length)
       txt(v.title,labelX,lineY+textSize*.54,textSize,color,440,align,length)
       Object.assign(a,{l:min(x1,edgeX),r:max(x1,edgeX),t:lineY-textSize*1.3,b:lineY+textSize*1.21})
      }else{
       const half=w*.5,slot=(keyHeight-6)/rows
       const left=half*(i%2)+w*.043
       const keyY=area+slot*(.49+floor(i*.5))
       const fs=min(w*.037,slot*.37)
       const number=String(i+1).padStart(2,'0')
       const dx=clamp(x+side*4,16,w-16),dy=y+14
       line(x,y,dx,dy-5,accent,.69)
       circle(ctx,x,y,2,accent)
       cap(number,dx,dy+2,min(11,fs*.8),accent)
       cap(number,left,keyY,fs*.76,accent,'left')
       txt(v.title,left+fs*1.55,keyY,fs,color,500,'left',half-w*.079-fs*1.55)
       Object.assign(a,{l:half*(i%2),r:half*(i%2+1),t:keyY-slot*.5,b:keyY+slot*.5})
      }
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
