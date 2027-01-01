// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "label": "Color sequence",
  "first": 7,
  "wrap": true,
  "swipe": 0.22,
  "duration": 0.64,
  "paper": "#fff8eb",
  "ink": "#212530",
  "colors": [
    "#264e7b",
    "#4a8199",
    "#80c1ab",
    "#efd87f",
    "#ffa668",
    "#dd746d",
    "#754c81"
  ],
  "items": [
    {
      "name": "Mallow",
      "src": "media/fluent-garden/sunflower.png"
    },
    {
      "name": "Seedling",
      "src": "media/fluent-garden/seedling.png"
    },
    {
      "name": "Blossom",
      "src": "media/fluent-garden/cherry-blossom.png"
    },
    {
      "name": "Bee",
      "src": "media/fluent-garden/honeybee.png"
    },
    {
      "name": "Water",
      "src": "media/fluent-garden/droplet.png"
    },
    {
      "name": "Cap",
      "src": "media/fluent-garden/mushroom.png"
    },
    {
      "name": "Butterfly",
      "src": "media/fluent-garden/butterfly.png"
    },
    {
      "name": "Tulip",
      "src": "media/fluent-garden/tulip.png"
    },
    {
      "name": "Cosmos",
      "src": "media/fluent-garden/blossom.png"
    },
    {
      "name": "Ring",
      "src": "media/fluent-garden/sun.png"
    },
    {
      "name": "Ladybird",
      "src": "media/fluent-garden/lady-beetle.png"
    },
    {
      "name": "Branch",
      "src": "media/fluent-garden/herb.png"
    },
    {
      "name": "Fruit",
      "src": "media/fluent-garden/strawberry.png"
    }
  ],
  "height": 0.62,
  "width": 0.693,
  "arc": 117,
  "lift": 0.098,
  "inset": 0.811,
  "radius": 0.075,
  "gloss": 0.3,
  "icons": 0.262,
  "labelSize": 0.099,
  "grain": 0.11,
  "seed": 8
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
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"first":[1,28,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"height":[0.34,0.83,0.005],"width":[0.36,0.98,0.002],"arc":[37,194,1],"lift":[0,0.16,0.001],"inset":[0.54,1.37,0.005],"radius":[0,0.23,0.005],"gloss":[0,0.92,0.01],"icons":[0.09,0.49,0.005],"labelSize":[0,0.116,0.001]}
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
  const host=element('div',root,'view-a-fan-with-a-continuous-color-sequence')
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
    const items=values('items',28).map((s,i)=>({...s,art:load(s),i}))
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

    const track=Array.isArray(o.colors)&&o.colors.length?o.colors:defaults.colors
    const matte=new Map()
    function mask(s){
     if(!s.art?.naturalWidth)return null
     if(matte.has(s.i))return matte.get(s.i)
     const tile=element('canvas'),p=tile.getContext('2d')
     tile.width=tile.height=134
     show(s.art,0,0,134,134,'contain',.5,.5,p)
     p.globalCompositeOperation='source-in';p.fillStyle=o.ink;p.fillRect(0,0,134,134)
     matte.set(s.i,tile);return tile
    }
    return(w,h,t,dt)=>{
     advance(dt)
     rect(0,0,w,h,paper)
     const A=min(w*.305,h*o.height*o.width),B=A/o.width,R=min(w*.465,h*o.inset),X=w*.5,Y=R+B+o.lift*h+h*.114
     const step=o.arc*rad/max(1,N-1)
     const group=items.map(s=>({...s,k:offset(s.i)})).sort((a,b)=>abs(b.k)-abs(a.k))
     for(const s of group){
        const ang=step*s.k,j=abs(s.k),hi=exp(-j*j*2),dist=R+B*.5+hi*h*o.lift
        const x=X+dist*sin(ang),y=Y-dist*cos(ang)
        const u=clamp(s.k/max(1,N-1)+.5)*(track.length-1)
        const color=mix(c(floor(u)),c(ceil(u)),fract(u))
        ctx.save();ctx.translate(x,y);ctx.rotate(ang)
        ctx.shadowColor='rgba(12,21,37,.163)';ctx.shadowOffsetX=ratio*A*.024*(s.k<0?-1:1);ctx.shadowBlur=A*ratio*.077
        rect(-A*.5,-B*.5,A,B,color,A*o.radius);ctx.shadowColor='transparent'
        rect(-A*.5,-B*.5,A,B,stops(ctx.createLinearGradient(-A*.5,-B*.5,A*.5,B*.5),[rgba("#ffffff",o.gloss),rgba("#ffffff",o.gloss*.11),rgba(c(0),.067)]),A*o.radius,rgba(o.ink,.46),1)
        const m=mask(s),L=A*o.icons,X0=(s.k<0?-1:1)*A*.318
        if(m)ctx.drawImage(m,X0-L*.5,-B*.389,L,L)
        if(hi>.6)txt(s.name,0,B*.287,A*o.labelSize,o.ink,650,'center',A*.713)
        ctx.restore();hit(s.i,x,y,A,B,ang)
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
