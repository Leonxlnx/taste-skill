// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Archivo\",sans-serif",
  "paper": "#201a1a",
  "colors": [
    "#fb8b4e",
    "#8fcbed",
    "#f6a4ed",
    "#eff18f"
  ],
  "ink": "#faf5e8",
  "fields": [
    {
      "name": "Daisies",
      "value": 53,
      "src": "media/fluent-garden/blossom.png"
    },
    {
      "name": "Tulips",
      "value": 74,
      "src": "media/fluent-garden/tulip.png"
    },
    {
      "name": "Fruit",
      "value": 63,
      "src": "media/fluent-garden/strawberry.png"
    },
    {
      "name": "Leaves",
      "value": 38,
      "src": "media/fluent-garden/herb.png"
    }
  ],
  "perToken": 5,
  "columns": 3,
  "gravity": 5.74,
  "bounce": 0.39,
  "tilt": 22,
  "seed": 120,
  "scale": 1.19,
  "recolor": true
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
  const limits={"scale":[0.65,1.45,0.002],"seed":[0,4294967295,1],"perToken":[1,25,1],"columns":[2,8,1],"gravity":[2,20,0.02],"bounce":[0,0.69,0.01],"tilt":[0,65,1]}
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
  const host=element('div',root,'view-brand-shapes-settling-into-columns')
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
    const fields=values('fields',10),cols=o.columns,n=fields.length,counts=fields.map(p=>clamp(round(num(p.value)/o.perToken),0,100))
    const rand=random(o.seed),height=ceil(max(1,...counts)/cols)
    const tokens=fields.flatMap((f,i)=>range(counts[i],j=>({i,k:j%cols,v:floor(j/cols),dx:(rand()-.5)*.181,theta:(rand()*2-1)*o.tilt*rad,delay:j*.037+i*.087})))
    const art=fields.map(f=>load(f.src)),layers=new Map()
    function imageFor(i){
     if(!art[i]?.naturalWidth||!o.recolor)return art[i]
     if(layers.has(i))return layers.get(i)
     const texture=element('canvas');texture.width=texture.height=196
     const g=texture.getContext('2d')
     show(art[i],0,0,196,196,'contain',.5,.5,g)
     g.globalCompositeOperation='source-in';g.fillStyle=c(i);g.fillRect(0,0,196,196)
     layers.set(i,texture)
     return texture
    }
    function reset(){
     for(let token of tokens){token.y=-.12;token.vy=0;token.done=false}
     clock=0;residue=0
    }
    let clock=0,residue=0
    const step=.008333333
    function solve(){
     clock+=step
     for(let b of tokens){
       if(b.done||clock<b.delay)continue
       b.vy+=o.gravity*step;b.y+=b.vy*step
       if(b.y>b.floor){
          b.y=b.floor;b.vy=-b.vy*o.bounce
          if(abs(b.vy)<.11)b.done=true
       }
     }
    }
    host.tabIndex=0;host.setAttribute('role','button');host.style.cursor='pointer'
    host.setAttribute('aria-label','Repeat. '+fields.map(f=>f.name+' '+f.value).join(', ')+'. Each symbol represents about '+o.perToken)
    const restart=()=>{reset();request()}
    on(host,'click',restart);on(host,'keydown',ev=>{if(ev.key===' '||ev.key==='Enter'){ev.preventDefault();restart()}})
    let layout=''
    return (w,h,t,dt)=>{
     rect(0,0,w,h,paper)
     const base=h*.927,top=h*.215,W=w*.923/n,x0=w*.0385
     const pitch=min(W*.93/cols,(base-top)/height),size=pitch*o.scale
     const key=w+'-'+h
     if(layout!==key){
       layout=key;reset()
       for(let b of tokens)b.floor=1-(b.v+.5)*pitch/(base-top)
       for(let j=0;j<67;j++)solve()
     }
     if(!reduced){
       residue+=dt
       while(residue>=step){solve();residue-=step}
       if(tokens.some(b=>!b.done))animate()
     }
     ctx.save();ctx.beginPath();ctx.rect(0,top,w,h-top);ctx.clip()
     for(let b of tokens){
       if(!reduced&&b.delay>clock)continue
       const x=x0+(b.i+.5)*W+(b.k-(cols-1)/2+b.dx)*pitch
       const y=top+(reduced?b.floor:b.y)*(base-top)
       ctx.save();ctx.translate(x,y)
       ctx.rotate(b.theta+(reduced?0:(b.floor-b.y)*.71))
       const tile=imageFor(b.i)
       if(tile?.naturalWidth||tile?.width)ctx.drawImage(tile,-size/2,-size/2,size,size)
       else circle(ctx,0,0,size*.41,c(b.i))
       ctx.restore()
     }
     ctx.restore()
     const sz=min(max(12.5,W*.184),h*.071)
     for(let i=0;i<n;i++){
       const x=x0+(i+.5)*W
       txt(fields[i].value,x,top*.39,sz,c(i),580,'center',W*.772)
       txt(fields[i].name,x,top*.737,max(10.5,sz*.556),o.ink,510,'center',W*.8)
     }
    }
  }
}
