// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "label": "Shoreline guide",
  "first": 3,
  "wrap": true,
  "swipe": 0.22,
  "duration": 1.09,
  "opened": false,
  "heroImage": "media/scenes/island.webp",
  "paper": "#11322e",
  "ink": "#fbfaee",
  "colors": [
    "#e4ff62",
    "#e7eff2"
  ],
  "items": [
    {
      "name": "Garden",
      "src": "media/scenes/seaarch.webp",
      "x": 0.19,
      "y": 0.387
    },
    {
      "name": "East cove",
      "src": "media/scenes/surface.webp",
      "x": 0.416,
      "y": 0.197
    },
    {
      "name": "Reef",
      "src": "media/scenes/shoal.webp",
      "x": 0.64,
      "y": 0.757
    },
    {
      "name": "The channel",
      "src": "media/scenes/cat.webp",
      "x": 0.817,
      "y": 0.443
    },
    {
      "name": "Blue trail",
      "src": "media/scenes/petal.webp",
      "x": 0.352,
      "y": 0.59
    }
  ],
  "cloud": 0.58,
  "elevation": 1.55,
  "photo": 0.262,
  "radius": 0.011,
  "seed": 42,
  "speed": 0.06,
  "labels": true,
  "skyOnly": false,
  "clearSky": false,
  "travel": 0.131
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
function noise(seed){
  const samples=new Float32Array(65536),pick=random(seed)
  for(let i=0;i<samples.length;i++)samples[i]=pick()
  const at=(x,y)=>samples[((y&255)<<8)+(x&255)]
  return (x,y)=>{
    const i=floor(x),j=floor(y),u=x-i,v=y-j
    const a=u*u*(3-2*u),b=v*v*(3-2*v)
    return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b)
  }
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"first":[1,32,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"cloud":[0,1,0.01],"elevation":[1.03,2.38,0.01],"photo":[0.125,0.45,0.001],"radius":[0.004,0.036,0.001],"travel":[0,0.47,0.001]}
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
  const host=element('div',root,'view-aerial-hotspots-with-moving-cloud-cover')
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
     on(picture,'load',request);on(picture,'error',()=>{if(!o.skyOnly)announce();request()})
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
    function cloudBank(seed){
     const n=noise(seed),p=element('canvas'),s=p.getContext('2d')
     const W=p.width=377,H=p.height=242,image=s.createImageData(W,H)
     for(let j=0;j<H;j++)for(let i=0;i<W;i++){
        const u=i/W,v=j/H,x=(u-.5)*2,y=(v-.5)*2
        const a=smooth(.987,.24,sqrt(x*x+y*y))*.65
        let f=0,amp=.55;for(let k=6;k<=96;k*=2){f+=n(u*k,v*k)*amp;amp*=.56}
        const m=smooth(.3,.96,f),d=(j*W+i)*4
        image.data.set([209+42*m,224+30*m,235+20*m,255*a*m*1.52],d)
     }
     s.putImageData(image,0,0);s.globalCompositeOperation='source-atop';s.fillStyle=rgba(c(1),.43);s.fillRect(0,0,W,H)
     return p
    }
    const cloud=o.cloud>0?cloudBank(o.seed):null
    function mist(w,h,t){
     const S=min(w,h)
     if(cloud){
        ctx.save();ctx.globalAlpha=o.cloud;ctx.globalCompositeOperation='screen'
        const d=S*o.travel*sin(t*2.7)
        ctx.drawImage(cloud,-S*.89+d,-S*.36,S*1.98,S*1.444)
        ctx.drawImage(cloud,w-S*.976-d,h-S*.944,S*1.91,S*1.356)
        ctx.restore()
     }
    }
    if(o.skyOnly){
      // A glass layer can keep drifting while the host crossfades photography.
      // Never create invisible controls or load the unused gallery in this mode.
      const back=o.clearSky?null:load(o.heroImage)
      if(!o.clearSky)description(o.label)
      dispose(()=>{if(back)back.removeAttribute('src');imageCache.clear()})
      return(w,h,t)=>{
        if(!o.clearSky){rect(0,0,w,h,paper);show(back,0,0,w,h)}
        mist(w,h,t)
      }
    }
    const items=values('items',32).map((s,i)=>({...s,art:load(s),i}))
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
    let opened=!!o.opened,lifted=Number(opened)
    function openItem(should){
     if(opened===should)return
     opened=should
     if(reduced)lifted=Number(should)
     announce()
     request()
    }
    function lift(dt){
     lifted=clamp(lifted+(opened?1:-1)*dt/o.duration)
     if(lifted!==Number(opened))animate()
     return smooth(0,1,lifted)
    }
    const unavailable='Image unavailable'
    const missing=s=>!s.art||s.art.complete&&!s.art.naturalWidth
    function announce(){
      host.setAttribute('aria-valuenow',String(now+1))
      host.setAttribute('aria-valuetext',(now+1)+' / '+N+' · '+String(items[now].name||'')+(missing(items[now])?' · '+unavailable:'')+(opened?' · Detail open':' · Overview'))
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
    host.setAttribute('aria-keyshortcuts','Enter Escape')
    host.setAttribute('aria-label',o.label||'Gallery')
    host.setAttribute('aria-valuemin','1');host.setAttribute('aria-valuemax',String(N))
    announce()
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     if(e.key==='Enter'||e.key==='Escape'){openItem(e.key==='Enter'&&!opened);e.preventDefault();return}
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
       if(i>=0){openItem(!opened||i!==now);seek(i)}
       else openItem(false)
     }
    })
    on(host,'lostpointercapture',e=>{if(down&&down.p===e.pointerId){down=null;host.style.cursor='pointer';seek(round(position),true)}})

    const background=load(o.heroImage)
    return(w,h,t,dt)=>{
     const v=advance(dt),z=lift(dt)
     rect(0,0,w,h,paper)
     if(!background?.naturalWidth)return
     const I=background.naturalWidth,J=background.naturalHeight
     const S=min(w,h),small=w<h*1.05,A=min(w*(small?.58:o.photo),h*.57),B=small?min(A*.71,h*.32):min(A*1.139,h*.67)
     const u=clamp(lerp(num(items[previous].x,.5),num(items[now].x,.5),v))
     const a=clamp(lerp(num(items[previous].y,.5),num(items[now].y,.5),v))
     const horizontal=u>.5
     const lens=max(w/I,h/J)*lerp(1,o.elevation,z),W=I*lens,H=J*lens
     const left=lerp(clamp(w*.5-W*(small?(.5+(u-.5)*.8):.5),w-W,0),clamp(w*(small?.5:horizontal?.696:.304)-u*W,w-W,0),z)
     const top=lerp(clamp(h*.5-H*(.5+(a-.5)*.67),h-H,0),clamp(h*(small?a>.5?.716:.286:.5)-a*H,h-H,0),z)
     ctx.drawImage(background,left,top,W,H)
     mist(w,h,t)
     const X=left+W*u,Y=top+H*a
     for(const s of items){
        const R=clamp(S*o.radius,4,28),x=left+clamp(num(s.x,.5))*W,y=top+clamp(num(s.y,.5))*H
        ctx.save();ctx.shadowColor=rgba(paper,.82);ctx.shadowBlur=6*ratio
        const active=s.i===now,T=active?c(0):o.ink
        if(active)arc(x,y,R*1.76,0,tau,o.ink,1.3)
        circle(ctx,x,y,R*.848,T)
        if((o.labels&&(!small||active))||active)txt(s.name,x,y-R-15,max(12,min(18,S*.025)),T,600,'center',w*.207)
        ctx.restore();hit(s.i,x,y,max(41,R*4),max(42,R*4))
     }
     if(z>0){
        const b=S*.045,x=small?w*.5:horizontal?A/2+b:w-A/2-b,y=small?(a>.5?B/2+b:h-B/2-b):h*.5
        const cx=lerp(X,x,z),cy=lerp(Y,y,z),q=clamp(.19+.81*z)
        line(X,Y,cx,cy,rgba(o.ink,z*.68),1.1)
        ctx.save();ctx.globalAlpha=z
        ctx.translate(cx,cy);ctx.scale(q,q)
        ctx.shadowColor=rgba(paper,.36);ctx.shadowBlur=21*ratio
        rect(-A*.5-4,-B*.5-4,A+8,B+8,o.ink)
        ctx.shadowColor='transparent'
        if(missing(items[now]))cap(unavailable,0,0,clamp(A*.07,11,16),paper,'center',A*.86)
        else{
          if(v<1)show(items[previous].art,-A/2,-B/2,A,B)
          ctx.globalAlpha*=v;show(items[now].art,-A/2,-B/2,A,B)
        }
        ctx.restore()
        hit(now,cx,cy,A*q,B*q)
     }
    }
  }
}
