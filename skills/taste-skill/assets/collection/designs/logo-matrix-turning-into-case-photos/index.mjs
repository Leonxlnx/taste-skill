// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#edeee9",
  "ink": "#101417",
  "colors": [
    "#465051"
  ],
  "items": [
    {
      "name": "Flutter",
      "src": "media/devicon/flutter.png",
      "image": "media/form/flight.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Rust",
      "src": "media/devicon/rust.png",
      "image": "media/form/sky.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Swift",
      "src": "media/devicon/swift.png",
      "image": "media/scenes/shoal.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "React",
      "src": "media/devicon/react.png",
      "image": "media/outdoor/outdoor-9.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "JavaScript",
      "src": "media/devicon/javascript.png",
      "image": "media/prints/planetarium.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Blender",
      "src": "media/devicon/blender.png",
      "image": "media/scenes/dahlia.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Figma",
      "src": "media/devicon/figma.png",
      "image": "media/product/product-3.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Node",
      "src": "media/devicon/nodejs.png",
      "image": "media/scenes/petal.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "TypeScript",
      "src": "media/devicon/typescript.png",
      "image": "media/analog/analog-12.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Docker",
      "src": "media/devicon/docker.png",
      "image": "media/cuts/swarm.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Vue",
      "src": "media/devicon/vuejs.png",
      "image": "media/form/facade.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Kotlin",
      "src": "media/devicon/kotlin.png",
      "image": "media/outdoor/outdoor-21.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Ruby",
      "src": "media/devicon/ruby.png",
      "image": "media/form/ray.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "VS Code",
      "src": "media/devicon/vscode.png",
      "image": "media/scenes/cloud.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Git",
      "src": "media/devicon/git.png",
      "image": "media/valley/village.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Astro",
      "src": "media/devicon/astro.png",
      "image": "media/cuts/face.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Go",
      "src": "media/devicon/go.png",
      "image": "media/epochs/mats0.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Tailwind",
      "src": "media/devicon/tailwindcss.png",
      "image": "media/valley/frost.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Python",
      "src": "media/devicon/python.png",
      "image": "media/analog/analog-24.webp",
      "link": "",
      "inset": 0.318
    },
    {
      "name": "Inkscape",
      "src": "media/devicon/inkscape.png",
      "image": "media/outdoor/outdoor-18.webp",
      "link": "",
      "inset": 0.318
    }
  ],
  "columns": 5,
  "phoneColumns": 4,
  "dwell": 0.38,
  "fade": 0.47,
  "trail": 2,
  "first": 12,
  "emboss": true,
  "rules": 0.23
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
  const limits={"columns":[2,10,1],"phoneColumns":[1,6,1],"dwell":[0.01,2,0.005],"fade":[0.1,1.4,0.01],"trail":[0,6,1],"first":[1,64,1],"rules":[0,1,0.005]}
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
  const host=element('div',root,'view-logo-matrix-turning-into-case-photos')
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
    const list=values('items',64).map(s=>({...s,art:load(s),photo:load(s.image),age:9,opacity:0}))
    let cols=1,C=1,R=1,last=-1,queue=[],initial=-1
    function where(x,y){
     if(x<0||y<0||x>=w||y>=h)return -1
     const n=floor(y/R)*cols+floor(x/C)
     return n>=list.length?-1:n
    }
    function open(i){
     const path=list[i]?.link
     if(!path||!/^https:\/\/|^\/(?!\/)/.test(path))return
     try{
       const url=new URL(path,doc.baseURI)
       if(url.protocol==='https:'||url.origin===win.location.origin)win.open(url.href,'_blank','noopener,noreferrer')
     }catch{}
    }
    on(host,'pointerdown',e=>{initial=where(...point(e))===pick()?pick():-1})
    on(host,'click',e=>{if(initial>=0&&initial===pick())open(initial)})
    on(host,'keydown',e=>{if(e.key==='Enter'){e.preventDefault();open(pick())}})
    const pick=cursor(list.length,o.first-1,where,i=>list[i].name,{name:'Project mark'})
    return(w,h,t,dt)=>{
     cols=min(list.length,w<540?o.phoneColumns:o.columns);C=w/cols;R=h/ceil(list.length/cols)
     const now=pick()
     if(now!==last){
       if(last>=0){
        queue=[last,...queue.filter(v=>v!==now&&v!==last)].slice(0,o.trail)
        list[last].age=0
       }else list[now].opacity=1
       last=now
     }
     rect(0,0,w,h,paper)
     list.forEach((s,i)=>{
       const x=(i%cols)*C,y=floor(i/cols)*R,D=min(C,R)*(1-2*clamp(num(s.inset,.32),0,.46))
       if(i!==now)s.age+=dt
       const ready=!!s.photo?.naturalWidth
       const target=Number(ready&&(i===now||(!reduced&&queue.includes(i)&&s.age<o.dwell)))
       s.opacity=!ready?0:reduced?target:clamp(s.opacity+(target?1:-1)*dt/(target?o.fade*.42:o.fade))
       if(s.opacity!==target||target&&i!==now)animate()
       ctx.save()
       if(s.opacity<1){
        if(o.emboss)ctx.filter='grayscale(1) brightness(.53) contrast(1.13)'
        if(!show(s.art,x+C/2-D/2,y+R/2-D/2,D,D,'contain'))txt(s.name,x+C/2,y+R/2,min(C,R)*.13,o.ink,590,'center',C*.76)
        ctx.filter='none'
       }
       if(s.opacity>.001){
         ctx.globalAlpha=smooth(0,1,s.opacity)
         show(s.photo,x,y,C,R)
       }
       ctx.restore()
       rect(x,y,C,R,'',0,rgba(c(0),o.rules*.67),.87)
       if(i===now&&!ready)rect(x+1.5,y+1.5,max(0,C-3),max(0,R-3),'',0,o.ink,1.4)
     })
    }
  }
}
