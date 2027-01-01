// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#f9f8f6",
  "ink": "#152026",
  "caption": "Built with tools\nyou already know.",
  "font": "Inter Tight, Arial, sans-serif",
  "fontSize": 0.112,
  "weight": 575,
  "tracking": -0.041,
  "x": 0.5,
  "y": 0.492,
  "wrap": 0.63,
  "columns": 6,
  "rows": 5,
  "stamp": 0.41,
  "clearance": 0.072,
  "fade": 0.61,
  "opacity": 0.66,
  "tint": "#364349",
  "monochrome": true,
  "names": true,
  "marks": [
    {
      "name": "React",
      "src": "media/devicon/react.png"
    },
    {
      "name": "Flutter",
      "src": "media/devicon/flutter.png"
    },
    {
      "name": "Figma",
      "src": "media/devicon/figma.png"
    },
    {
      "name": "Python",
      "src": "media/devicon/python.png"
    },
    {
      "name": "Astro",
      "src": "media/devicon/astro.png"
    },
    {
      "name": "Docker",
      "src": "media/devicon/docker.png"
    },
    {
      "name": "Rust",
      "src": "media/devicon/rust.png"
    },
    {
      "name": "Kotlin",
      "src": "media/devicon/kotlin.png"
    },
    {
      "name": "Blender",
      "src": "media/devicon/blender.png"
    },
    {
      "name": "Swift",
      "src": "media/devicon/swift.png"
    },
    {
      "name": "Vue",
      "src": "media/devicon/vuejs.png"
    },
    {
      "name": "Git",
      "src": "media/devicon/git.png"
    },
    {
      "name": "Node",
      "src": "media/devicon/nodejs.png"
    },
    {
      "name": "Svelte",
      "src": "media/devicon/svelte.png"
    },
    {
      "name": "Go",
      "src": "media/devicon/go.png"
    },
    {
      "name": "Vite",
      "src": "media/devicon/vitejs.png"
    },
    {
      "name": "TypeScript",
      "src": "media/devicon/typescript.png"
    },
    {
      "name": "Inkscape",
      "src": "media/devicon/inkscape.png"
    },
    {
      "name": "Nuxt",
      "src": "media/devicon/nuxtjs.png"
    },
    {
      "name": "Godot",
      "src": "media/devicon/godot.png"
    },
    {
      "name": "Angular",
      "src": "media/devicon/angular.png"
    },
    {
      "name": "Solid",
      "src": "media/devicon/solidjs.png"
    },
    {
      "name": "Ruby",
      "src": "media/devicon/ruby.png"
    },
    {
      "name": "Gatsby",
      "src": "media/devicon/gatsby.png"
    },
    {
      "name": "Tailwind",
      "src": "media/devicon/tailwindcss.png"
    },
    {
      "name": "VS Code",
      "src": "media/devicon/vscode.png"
    },
    {
      "name": "JavaScript",
      "src": "media/devicon/javascript.png"
    },
    {
      "name": "C++",
      "src": "media/devicon/cplusplus.png"
    }
  ],
  "seed": 314,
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"fontSize":[0.04,0.21,0.001],"weight":[100,900,1],"tracking":[-0.09,0.06,0.001],"x":[0.08,0.92,0.01],"y":[0.05,0.95,0.01],"wrap":[0.27,0.97,0.01],"columns":[3,9,1],"rows":[2,9,1],"stamp":[0.18,0.75,0.01],"clearance":[0,0.18,0.001],"fade":[0,1,0.01],"opacity":[0.04,1,0.01]}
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
  const host=element('div',root,'view-logo-wall-clearing-around-live-text')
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
    const images=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(images.has(src))return images.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     images.set(src,picture)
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
    const title=element('p',host,'statement')
    title.textContent=o.caption;host.style.background=o.paper
    Object.assign(title.style,{fontFamily:o.font,fontWeight:o.weight,letterSpacing:o.tracking+'em',color:o.ink})
    const descriptionNode=element('span',host,'description')
    descriptionNode.textContent=o.marks.map(m=>m.name).filter(Boolean).join(', ')
    const list=o.marks.map(m=>load(m)),surfaces=new Map(),rand=random(o.seed)
    let areas=[],old=''
    const measure=()=>{
     const el=doc.createRange()
     el.selectNodeContents(title)
     const box=host.getBoundingClientRect(),rx=w/max(1,box.width),ry=h/max(1,box.height)
     areas=Array.from(el.getClientRects()).filter(v=>v.width>0&&v.height>0).map(v=>({left:(v.left-box.left)*rx,right:(v.right-box.left)*rx,top:(v.top-box.top)*ry,bottom:(v.bottom-box.top)*ry}))
    }
    const observeTitle=new win.ResizeObserver(()=>{measure();request()});observeTitle.observe(title);dispose(()=>observeTitle.disconnect())
    const changes=new win.MutationObserver(()=>{measure();request()});changes.observe(title,{childList:true,subtree:true,characterData:true});dispose(()=>changes.disconnect())
    doc.fonts?.ready.then(()=>{if(alive){measure();request()}})
    function logo(i){
     const pic=list[i]
     if(!pic?.naturalWidth)return null
     if(!o.monochrome)return pic
     if(surfaces.has(i))return surfaces.get(i)
     const c=element('canvas'),g=c.getContext('2d')
     c.width=160;c.height=160*pic.naturalHeight/pic.naturalWidth
     g.drawImage(pic,0,0,c.width,c.height)
     g.globalCompositeOperation='source-in';g.fillStyle=o.tint;g.fillRect(0,0,c.width,c.height)
     surfaces.set(i,c)
     return c
    }
    const phase=range(140,()=>rand()*tau)
    return (w,h,t)=>{
     const key=w+' '+h,unit=min(h,w*.76)
     if(old!==key){
       old=key
       title.style.fontSize=clamp(o.fontSize*unit,17,185)+'px'
       title.style.left=o.x*100+'%';title.style.top=o.y*100+'%'
       title.style.width=min(.962,2*min(o.x,1-o.x),w<600?max(.87,o.wrap):o.wrap)*w+'px'
       measure()
     }
     if(!list.length)return
     const cols=clamp(floor(w/(o.names?107:59)),2,o.columns),nx=w/cols,ny=h/o.rows
     const size=min(nx*.297,ny*o.stamp),ri=unit*o.clearance
     for(let j=0;j<o.rows;j++)for(let i=0;i<cols;i++){
       const k=i+j*cols,l=k%list.length,img=logo(l)
       if(!img)continue
       const x=(i+.5)*nx,y=(j+.5)*ny+sin(t*.72+phase[k])*ny*.04
       const label=o.names?o.marks[l].name:''
       const fs=min(nx*.121,size*.69)
       ctx.font='650 '+fs+'px '+o.font
       ctx.textBaseline='middle'
       const hh=size*.91,ww=min((img.naturalWidth||img.width)/(img.naturalHeight||img.height)*hh,label?hh*1.72:nx*.66)
       const gap=label?min(nx*.057,8):0
       const tw=label?min(ctx.measureText(label).width,nx*.84-ww-gap):0
       const start=x-(ww+tw+gap)/2,end=start+ww+tw+gap
       let f=1
       for(const a of areas){
         const u=max(0,start-a.right,a.left-end),v=max(0,y-hh*.48-a.bottom,a.top-y-hh*.48)
         f=min(f,smooth(0,max(2,ri*1.78),hypot(u,v)))
       }
       if(f<.01)continue
       ctx.globalAlpha=o.opacity*f*(1-o.fade*(1-(j+.48)/o.rows))
       ctx.drawImage(img,start,y-hh*.5,ww,hh)
       if(tw>0){ctx.fillStyle=o.tint;ctx.fillText(label,start+ww+gap,y+fs*.011,tw)}
     }
    }
  }
}
