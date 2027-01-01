// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#a3dbce",
  "ink": "#0a211d",
  "colors": [
    "#f9f8ef",
    "#202330",
    "#e7e867",
    "#d7e7e3"
  ],
  "items": [
    {
      "name": "Flutter",
      "src": "media/devicon/flutter.png",
      "col": 1,
      "row": 0,
      "tile": 0,
      "inset": 0.16
    },
    {
      "name": "Rust",
      "src": "media/devicon/rust.png",
      "col": 2,
      "row": 0,
      "tile": 2,
      "inset": 0.16
    },
    {
      "name": "Swift",
      "src": "media/devicon/swift.png",
      "col": 3,
      "row": 0,
      "tile": 0,
      "inset": 0.16
    },
    {
      "name": "Python",
      "src": "media/devicon/python.png",
      "col": 0,
      "row": 1,
      "tile": 0,
      "inset": 0.16
    },
    {
      "name": "Docker",
      "src": "media/devicon/docker.png",
      "col": 1,
      "row": 1,
      "tile": 1,
      "inset": 0.16
    },
    {
      "name": "Blender",
      "src": "media/devicon/blender.png",
      "col": 2,
      "row": 1,
      "tile": 0,
      "inset": 0.16
    },
    {
      "name": "Figma",
      "src": "media/devicon/figma.png",
      "col": 3,
      "row": 1,
      "tile": 1,
      "inset": 0.18
    },
    {
      "name": "Vite",
      "src": "media/devicon/vitejs.png",
      "col": 4,
      "row": 1,
      "tile": 0,
      "inset": 0.16
    },
    {
      "name": "Astro",
      "src": "media/devicon/astro.png",
      "col": 0,
      "row": 2,
      "tile": 0,
      "inset": 0.16
    },
    {
      "name": "React",
      "src": "media/devicon/react.png",
      "col": 1,
      "row": 2,
      "tile": 1,
      "inset": 0.16
    },
    {
      "name": "VS Code",
      "src": "media/devicon/vscode.png",
      "col": 2,
      "row": 2,
      "tile": 0,
      "inset": 0.16
    },
    {
      "name": "Git",
      "src": "media/devicon/git.png",
      "col": 3,
      "row": 2,
      "tile": 2,
      "inset": 0.16
    },
    {
      "name": "TypeScript",
      "src": "media/devicon/typescript.png",
      "col": 4,
      "row": 2,
      "tile": 1,
      "inset": 0.16
    },
    {
      "name": "Godot",
      "src": "media/devicon/godot.png",
      "col": 1,
      "row": 3,
      "tile": 0,
      "inset": 0.16
    },
    {
      "name": "Nuxt",
      "src": "media/devicon/nuxtjs.png",
      "col": 2,
      "row": 3,
      "tile": 1,
      "inset": 0.16
    }
  ],
  "first": 7,
  "angle": -37,
  "tilt": 0.574,
  "scale": 0.993,
  "lift": 0.197,
  "radius": 0.191,
  "gap": 0.137,
  "shadow": 0.23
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
  const limits={"scale":[0.6,1.56,0.002],"angle":[-180,180,1],"first":[1,64,1],"tilt":[0.26,0.9,0.005],"lift":[0,0.54,0.005],"radius":[0.015,0.5,0.005],"gap":[0.028,0.45,0.001],"shadow":[0,0.65,0.005]}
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
  const host=element('div',root,'view-foreshortened-tile-field')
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
    const a=o.angle*rad,ca=cos(a),sa=sin(a)
    const tiles=values('items',64).map((s,i)=>({...s,i,art:load(s),lift:0,u:num(s.col)*ca-num(s.row)*sa,v:num(s.col)*sa+num(s.row)*ca})),z=tiles.slice().sort((a,b)=>a.v-b.v)
    let hit=[]
    const pick=cursor(tiles.length,o.first-1,(x,y)=>hit.findIndex(fn=>fn(x,y)),i=>tiles[i].name,{name:'Application'})
    tiles[pick()].lift=1
    const left=min(...tiles.map(t=>t.u)),right=max(...tiles.map(t=>t.u)),top=min(...tiles.map(t=>t.v)),bottom=max(...tiles.map(t=>t.v))
    return(w,h,t,dt,ratio)=>{
     const S=min(w/(right-left+1.86),h/((bottom-top+2.01)*o.tilt+.52))*o.scale,A=S*(1-o.gap)
     rect(0,0,w,h,paper)
     for(const s of z){
       const desired=Number(pick()===s.i)
       s.lift=reduced?desired:lerp(s.lift,desired,1-exp(-11*dt))
       if(abs(s.lift-desired)>.001)animate()
       const x=w*.5+(s.u-.5*(left+right))*S,y=h*.535+(s.v-.5*(top+bottom))*S*o.tilt
       const m=clamp(num(s.inset,.16),.01,.44),l=o.lift*A*s.lift,B=(1-m*2)*A,k=c(round(num(s.tile)))
       hit[s.i]=(X,Y)=>{
         const p=X-x,q=(Y-y+l)/o.tilt
         return abs(p*ca+q*sa)<A/2&&abs(q*ca-p*sa)<A/2
       }
       function place(y0){ctx.setTransform(ratio,0,0,ratio,x*ratio,y0*ratio);ctx.scale(1,o.tilt);ctx.rotate(a)}
       ctx.save();place(y)
       ctx.shadowBlur=A*(.054+.17*s.lift)*ratio;ctx.shadowOffsetX=(A*.047+.11*l)*ratio;ctx.shadowOffsetY=(A*.095+.19*l)*ratio
       ctx.shadowColor=rgba(o.ink,o.shadow)
       rect(-A/2,-A/2,A,A,rgba(o.ink,o.shadow*(.57-.14*s.lift)),A*o.radius)
       ctx.shadowBlur=ctx.shadowOffsetX=ctx.shadowOffsetY=0
       place(y-l+A*.045)
       rect(-A/2,-A/2,A,A,mix(k,o.ink,.21),A*o.radius)
       place(y-l)
       rect(-A/2,-A/2,A,A,k,A*o.radius,rgba('#ffffff',.19),.8)
       if(!show(s.art,-B/2,-B/2,B,B,'contain'))txt(s.name,0,0,A*.22,o.ink,630,'center',B)
       ctx.restore()
     }
    }
  }
}
