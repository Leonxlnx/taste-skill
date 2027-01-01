// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Inspect a partner mark",
  "hubName": "Aperture",
  "paper": "#fffefb",
  "colors": [
    "#19181a",
    "#fffdf8",
    "#c2ee63"
  ],
  "hubImage": "",
  "hubScale": 0.36,
  "blades": 8,
  "spread": 0.65,
  "speed": 0.28,
  "gap": 0.05,
  "radius": 0.085,
  "inset": 0.02,
  "selected": 0,
  "leftMask": [
    "101",
    "111",
    "110"
  ],
  "rightMask": [
    "111",
    "101",
    "011"
  ],
  "partners": [
    {
      "name": "Figma",
      "src": "media/devicon/figma.png",
      "surface": "#382943",
      "size": 0.5
    },
    {
      "name": "Visual Studio Code",
      "src": "media/devicon/vscode.png",
      "surface": "#d5edff",
      "size": 0.53
    },
    {
      "name": "React",
      "src": "media/devicon/react.png",
      "surface": "#15304a",
      "size": 0.56
    },
    {
      "name": "Kotlin",
      "src": "media/devicon/kotlin.png",
      "surface": "#ffd7e8",
      "size": 0.59
    },
    {
      "name": "Git",
      "src": "media/devicon/git.png",
      "surface": "#fff0b5",
      "size": 0.5
    },
    {
      "name": "Astro",
      "src": "media/devicon/astro.png",
      "surface": "#dedbff",
      "size": 0.5
    },
    {
      "name": "Tailwind CSS",
      "src": "media/devicon/tailwindcss.png",
      "surface": "#027899",
      "size": 0.56
    },
    {
      "name": "Svelte",
      "src": "media/devicon/svelte.png",
      "surface": "#ff3e00",
      "size": 0.63
    },
    {
      "name": "Rust",
      "src": "media/devicon/rust.png",
      "surface": "#ffc136",
      "size": 0.53
    },
    {
      "name": "Vite",
      "src": "media/devicon/vitejs.png",
      "surface": "#211648",
      "size": 0.52
    },
    {
      "name": "Vue",
      "src": "media/devicon/vuejs.png",
      "surface": "#e1efd5",
      "size": 0.51
    },
    {
      "name": "Webpack",
      "src": "media/devicon/webpack.png",
      "surface": "#215783",
      "size": 0.59
    },
    {
      "name": "Blender",
      "src": "media/devicon/blender.png",
      "surface": "#eee6dc",
      "size": 0.59
    },
    {
      "name": "Nuxt",
      "src": "media/devicon/nuxtjs.png",
      "surface": "#a8f4dc",
      "size": 0.6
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
  const limits={"speed":[0,4,0.05],"hubScale":[0.19,0.67,0.01],"blades":[4,14,1],"spread":[0.24,0.89,0.01],"gap":[0.016,0.14,0.001],"radius":[0,0.41,0.005],"inset":[0.003,0.12,0.001],"selected":[0,29,1]}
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
  const host=element('div',root,'view-partner-tiles-with-open-slots-at-the-edges')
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

    const hub=load(o.hubImage)
    const marks=values('partners',30).map((v,i)=>({
     name:v.name||'Partner '+(i+1),img:load(v),surface:v.surface||c(1),size:clamp(num(v.size,.51),.21,.86)
    }))
    const masks=['leftMask','rightMask'].map(k=>values(k,3).map(v=>String(v).slice(0,5)))
    const placements=[]
    for(let d=0;d<11&&placements.length<marks.length;d++){
     for(const row of [0,1,2])for(const side of [0,1]){
      const mask=masks[side][row]
      const used=mask?.[d]??(d<max(...masks[side].map(s=>s.length))?'0':'1')
      if(used==='0'||placements.length===marks.length)continue
      placements.push([(side?1:-1)*(2+d),row-1])
     }
    }
    const positions=[]
    function hit(x,y){
     return positions.findIndex(([X,Y,W])=>abs(x-X)<W*.5&&abs(y-Y)<W*.5)
    }
    const select=cursor(marks.length+1,o.selected,hit,i=>i===0?o.hubName:marks[i-1].name,{name:o.label})
    on(host,'pointerleave',ev=>{if(ev.pointerType==='mouse')select.jump(0)})
    on(host,'keydown',ev=>{if(ev.key==='Escape')select.jump(0)})
    const focus=range(marks.length+1,i=>Number(i===select()))
    function emblem(x,y,size,t){
     if(show(hub,x-size*.5,y-size*.5,size,size,'contain'))return
     ctx.save();ctx.translate(x,y)
     ctx.rotate(.18*sin(1.7*t)-.54)
     ctx.scale(size,size)
     for(let i=0;i<o.blades;i++){
      const a=tau/o.blades
      ctx.rotate(a)
      const u=o.spread*.29
      ctx.beginPath();ctx.moveTo(-.5,0)
      ctx.quadraticCurveTo(-.38,-a*.273,-u*cos(a*.905),-u*sin(a*.905))
      ctx.arc(0,0,u,PI+a*.905,PI,true)
      ctx.closePath();ctx.fillStyle=i===1?c(2):c(1);ctx.fill()
     }
     ctx.restore()
    }
    const wrap=()=>{
     const spots=[]
     for(let d=2;spots.length<marks.length;d++){
      for(let j=0;j<2*d+1;j++)for(const p of [[-d,j-d],[d,j-d],[j-d,-d],[j-d,d]]){
       if(abs(p[0])===d&&abs(p[1])===d)continue
       spots.push(p)
      }
      for(const p of [[-d,d],[d,-d],[-d,-d],[d,d]])spots.push(p)
     }
     return spots.slice(0,marks.length)
    }
    const ring=wrap()
    return(w,h,t,dt)=>{
     rect(0,0,w,h,paper)
     const square=w/h>.64&&w/h<1.53
     const vertical=w/h<=.64
     const cells=square?ring:vertical?placements.map(([x,y])=>[y,x]):placements
     const right=max(1,...cells.map(p=>p[0])),left=min(-1,...cells.map(p=>p[0]))
     const bottom=max(1,...cells.map(p=>p[1])),top=min(-1,...cells.map(p=>p[1]))
     const pitch=min(w/(right-left+1),h/(bottom-top+1))*(1-o.inset*2)
     const x=w*.5-(right+left)*pitch*.5,y=h*.5-(bottom+top)*pitch*.5
     const central=pitch*(3-o.gap),r=pitch*o.radius
     positions[0]=[x,y,central]
     const step=reduced?1:1-exp(-max(.012,dt)*13)
     focus.forEach((v,i)=>{
      const to=Number(i===select())
      focus[i]=lerp(v,to,step)
      if(abs(to-focus[i])>.001)animate()
     })
     for(let i=0;i<marks.length;i++){
      const p=marks[i],a=focus[i+1],X=x+pitch*cells[i][0],Y=y+pitch*cells[i][1]
      const W=pitch*(1-o.gap),D=W*(1-a*.064),d=W*p.size*(1+a*.088)
      positions[i+1]=[X,Y,W]
      rect(X-D*.5,Y-D*.5,D,D,p.surface,r)
      show(p.img,X-d*.5,Y-d*.5,d,d,'contain')
     }
     let surface=c(0),reveal=0
     for(let i=1;i<focus.length;i++){
       const a=focus[i]
       if(a<.0001)continue
       surface=mix(surface,marks[i-1].surface,a/(a+reveal+focus[0]))
       reveal+=a
     }
     rect(x-central*.5,y-central*.5,central,central,surface,r*1.4)
     ctx.save()
     ctx.globalAlpha=clamp(focus[0])
     emblem(x,y,central*o.hubScale*(.63+.37*focus[0]),t+reveal*3)
     for(let i=0;i<marks.length;i++){
      const a=focus[i+1],p=marks[i]
      if(a<.003)continue
      const d=central*p.size*(.6+.38*a)
      ctx.globalAlpha=clamp(a)
      show(p.img,x-d*.5,y-d*.5,d,d,'contain')
     }
     ctx.restore()
    }
  }
}
