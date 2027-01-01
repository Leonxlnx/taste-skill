// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Archivo\",sans-serif",
  "captionFont": "\"IBM Plex Mono\",monospace",
  "paper": "#100f11",
  "colors": [
    "#fe611a",
    "#ffd997",
    "#fea444"
  ],
  "frames": [
    {
      "value": "18,527",
      "label": "ATTENDANCE",
      "note": "DAY  01",
      "icon": ""
    },
    {
      "value": "04:12:36",
      "label": "RACE CLOCK",
      "note": "LEG 02",
      "icon": ""
    },
    {
      "value": "FINISH",
      "label": "CHECKPOINT",
      "note": "KM 42",
      "icon": ""
    }
  ],
  "columns": 127,
  "letterWeight": 810,
  "light": 0.81,
  "dot": 0.714,
  "margin": 0.067,
  "interval": 3.3,
  "persistence": 0.47,
  "speed": 0.7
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
  const limits={"speed":[0,4,0.05],"columns":[66,213,1],"letterWeight":[400,900,1],"light":[0,1.15,0.01],"dot":[0.25,0.95,0.01],"margin":[0,0.16,0.01],"interval":[1,15,0.05],"persistence":[0.08,0.94,0.01]}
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
  const host=element('div',root,'view-emissive-dot-scoreboard')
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
    const frames=values('frames',20),pics=frames.map(v=>load(v.icon))
    const N=o.columns
    let backing,prints,source='',clock=0,paused=false,frame=0,last=''
    function next(){
     frame=mod(frame+1,frames.length)
     clock=0;paused=false;request()
    }
    if(frames.length>1){
    host.tabIndex=0;host.setAttribute('role','button');host.style.cursor='pointer'
    on(host,'click',next)
    on(host,'keydown',ev=>{if(ev.key===' '||ev.key==='Enter'){ev.preventDefault();next()}})
    }else{host.setAttribute('role','img')}
    doc.fonts?.ready.then(()=>{source='';request()})
    function plate(k,r){
     const row=frames[k],buffer=element('canvas'),s=3
     buffer.width=N*s;buffer.height=s*r
     const d=buffer.getContext('2d',{willReadFrequently:true})
     d.scale(s,s)
     const {txt,cap}=lettering(d,o)
     const icon=pics[k]?.naturalWidth?min(.18*N,r*.42):0
     if(icon)show(pics[k],0,r*.344-icon*.5,icon,icon,'contain',.5,.5,d)
     txt(row.value,N*.5+icon*.55,r*.35,r*.738,'#ffffff',o.letterWeight,'center',N-icon*1.14,o.font,-.037)
     cap(row.label,.5,r*.874,r*.24,'#ffffff','left',N*.583)
     cap(row.note,N-.5,r*.874,r*.24,'#ffffff','right',N*.36)
     const image=d.getImageData(0,0,N*s,r*s).data
     return range(N*r,i=>{
       const x=i%N*s,y=floor(i/N)*s
       let sum=0
       for(let j=0;j<s;j++)for(let m=0;m<s;m++)sum+=image[((y+j)*N*s+x+m)*4+3]
       return smooth(.055,.91,sum/(255*s*s))
     })
    }
    return (w,h,t,dt,scale)=>{
     const pitch=min(w*(1-o.margin*2)/N,h/24),r=clamp(floor(h*(1-o.margin*2)/pitch),21,ceil(N*.492))
     const ox=.5*(w-pitch*N),oy=.5*(h-pitch*r)
     const key=[r, ...pics.map(pic=>pic?.naturalWidth)].join()
     if(source!==key){prints=frames.map((_,k)=>plate(k,r));source=key;last=''}
     if(!paused)clock+=dt*speed()
     if(clock>o.interval){clock-=o.interval;frame=(frame+1)%frames.length}
     host.setAttribute('aria-label',frames[frame].label+' '+frames[frame].value+' '+frames[frame].note+(frames.length>1?'. Next reading':''))
     const phase=frames.length>1?smooth(o.interval*(1-o.persistence*.48),o.interval,clock):0
     const upcoming=prints[(frame+1)%frames.length],one=prints[frame]
     const token=[w,h,frame,round(phase*1000),key].join()
     if(last===token&&backing){ctx.drawImage(backing,0,0,w,h);return}
     last=token
     rect(0,0,w,h,paper)
     const lamps=element('canvas');lamps.width=N;lamps.height=r
     const surface=lamps.getContext('2d'),img=surface.createImageData(N,r)
     const sx=pitch*o.dot*.5,background=mix(paper,c(0),.087)
     const inks=range(16,i=>mix(background,c(2),i/15))
     const base=rgb(c(0))
     for(let i=0;i<one.length;i++){
       const j=i%N,k=floor(i/N),x=ox+(j+.5)*pitch,y=oy+(k+.5)*pitch
       const v=lerp(one[i],upcoming[i],smooth(0,.35,phase-k/r*.65))
       circle(ctx,x,y,sx,inks[round(v*15)])
       if(v>.12)circle(ctx,x,y,sx*.67,rgba(c(1),v))
       const p=i*4
       img.data[p]=base[0];img.data[p+1]=base[1];img.data[p+2]=base[2];img.data[p+3]=255*v
     }
     surface.putImageData(img,0,0)
     ctx.globalCompositeOperation='lighter'
     for(const [blur,alpha] of [[.88,.75],[3.6,.64]]){
       ctx.globalAlpha=clamp(o.light*alpha);ctx.filter='blur('+pitch*blur*scale+'px)'
       ctx.drawImage(lamps,ox,oy,pitch*N,pitch*r)
     }
     if(!backing)backing=element('canvas')
     backing.width=canvas.width;backing.height=canvas.height
     backing.getContext('2d').drawImage(canvas,0,0)
    }
  }
}
