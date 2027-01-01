// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Mountain atlas",
  "first": 1,
  "wrap": true,
  "swipe": 0.38,
  "duration": 1.39,
  "opened": false,
  "paper": "#0a100e",
  "colors": [
    "#0a0c0b"
  ],
  "items": [
    {
      "name": "Boardwalk",
      "src": "media/valley/boardwalk.webp"
    },
    {
      "name": "Aspens",
      "src": "media/valley/larches.webp"
    },
    {
      "name": "Barn",
      "src": "media/valley/house.webp"
    },
    {
      "name": "Crest",
      "src": "media/valley/hills.webp"
    },
    {
      "name": "Meadow",
      "src": "media/valley/trees.webp"
    },
    {
      "name": "Village",
      "src": "media/valley/village.webp"
    },
    {
      "name": "Moraine",
      "src": "media/valley/field.webp"
    },
    {
      "name": "Ice",
      "src": "media/valley/frost.webp"
    },
    {
      "name": "Cabin",
      "src": "media/valley/hut.webp"
    },
    {
      "name": "Basin",
      "src": "media/scenes/fog.webp"
    },
    {
      "name": "Lake",
      "src": "media/scenes/mist.webp"
    },
    {
      "name": "Peaks",
      "src": "media/scenes/cloud.webp"
    },
    {
      "name": "Islands",
      "src": "media/scenes/island.webp"
    }
  ],
  "mainWidth": 0.568,
  "mainHeight": 0.55,
  "gutter": 0.008,
  "parallax": 0.051,
  "shadow": 0.37,
  "speed": 0.186,
  "filmstrip": false,
  "wholeFrame": true,
  "detail": 0.16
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
  const limits={"speed":[0,4,0.05],"first":[1,45,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"mainWidth":[0.39,0.76,0.005],"mainHeight":[0.34,0.72,0.01],"gutter":[0,0.036,0.001],"parallax":[0,0.091,0.001],"shadow":[0,0.84,0.005],"detail":[0,1,0.01]}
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
  const host=element('div',root,'view-a-landscape-pulling-back-into-a-moving-contact-sheet')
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
     on(picture,'load',request);on(picture,'error',()=>{announce();request()})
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
    const items=values('items',45).map((s,i)=>({...s,art:load(s),i}))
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
    let opened=!!o.opened,lifted=Number(opened),aperture=null
    function openItem(should){
     aperture=null
     if(opened===should){request();return}
     opened=should
     if(reduced)lifted=Number(should)
     announce()
     request()
    }
    // Drive one continuous, reversible pullback with an external timeline.
    on(root,'sheet:seek',event=>{
     const d=event.detail
     if(Number.isFinite(d?.index))seek(clamp(round(d.index),0,N-1))
     if(d?.lift===null){aperture=null;request();return}
     if(!Number.isFinite(d?.lift))return
     aperture=clamp(d.lift)
     lifted=aperture
     if(opened!==(lifted>=.5)){opened=lifted>=.5;announce()}
     request()
    })
    function lift(dt){
     if(aperture!==null)return aperture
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
     if(e.button!==0||down||e.isPrimary===false)return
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
       if(i>=0){if(i===now||!o.filmstrip)openItem(!opened||i!==now);seek(i)}
       else openItem(false)
     }
    })
    on(host,'lostpointercapture',e=>{if(down&&down.p===e.pointerId){down=null;host.style.cursor='pointer';seek(round(position),true)}})

    return(w,h,t,dt)=>{
     const v=advance(dt),a=lift(dt)
     rect(0,0,w,h,paper)
     // A single roll uses the same camera and source order as the contact sheet.
     // Each frame has a continuous world position. Dragging halfway shows two
     // neighbours at equal strength, including at the wrap-around seam.
     if(o.filmstrip){
       const zoom=lerp(o.mainWidth,1.001,a),pitch=w*zoom
       const gap=(1-a)*min(w,h)*o.gutter
       const reach=ceil(w/(pitch*2)+.5)
       for(let q=floor(position)-reach;q<=ceil(position)+reach;q++){
         if(!o.wrap&&(q<0||q>=N)||N===1&&q!==round(position))continue
         const offset=q-position,X=w*.5+(offset-.5)*pitch+gap*.5,A=pitch-gap
         if(X>w||X+A<0)continue
         const j=mod(q,N),s=items[j]
         if(missing(s)){
           const [r,g,b]=rgb(paper),tone=.2126*r+.7152*g+.0722*b>130?'#141414':'#fcfcfa'
           if(s.art?.complete)cap(unavailable,X+A*.5,h*.5,clamp(min(h,A)*.042,11,18),tone,'center',A*.83)
         }else{
           ctx.save();corner(X,0,A,h);ctx.clip()
           const scale=1+o.detail*a
           const iw=s.art.naturalWidth,ih=s.art.naturalHeight
           const full=max(A/iw,h/ih),fit=min(A/iw,h/ih)
           const k=scale*(o.wholeFrame?lerp(fit,full,a):full)
           ctx.drawImage(s.art,X+(A-iw*k)*.5,(h-ih*k)*.5,iw*k,ih*k)
           const darkness=smooth(0,1,abs(offset))*o.shadow
           if(darkness>0)rect(X,0,A,h,rgba(c(0),darkness))
           ctx.restore()
         }
         hit(j,X+A*.5,h*.5,A,h)
       }
       return
     }
     const PA=o.mainWidth,PB=o.mainHeight,L=(1-PA)*.5,T=(1-PB)*.5
     const blocks=[[L,T,PA,PB],[0,T,L,PB],[L+PA,T,L,PB]]
     for(let side=0;side<2;side++){
       const shift=sin(t*1.79+.1)*o.parallax*(side?1:-1)
       const top=side?T+PB:0
       let x=-.133+shift
       for(let j=0;j<5;j++){
         let A=[.196,.357,.188,.243,.291][side?4-j:j]
         blocks.push([x,top,A,T]);x+=A
       }
     }
     const z=lerp(1,max(1/PA,1/PB)*1.012,a),gap=min(w,h)*o.gutter
     function panel(i,X,Y,A,B,s,k){
       ctx.save();ctx.globalAlpha=k
       if(!i){
          const cover=max(A/w,B/h)
          ctx.save();corner(X,Y,A,B);ctx.clip()
          if(missing(s)){
            const [r,g,b]=rgb(paper),tone=.2126*r+.7152*g+.0722*b>130?'#141414':'#fcfcfa'
            rect(X,Y,A,B,paper)
            const D=min(w,h,A,B)
            txt(s.name,w*.5,h*.5-D*.053,D*.069,tone,520,'center',min(w,A)*.8)
            cap(unavailable,w*.5,h*.5+D*.053,clamp(D*.042,11,18),tone,'center',min(w,A)*.8)
          }else show(s.art,w*.5-w*cover*.5,h*.5-h*cover*.5,w*cover,h*cover)
          ctx.restore()
       }else show(s.art,X,Y,A,B)
       if(i)rect(X,Y,A,B,rgba(c(0),o.shadow*.41))
       ctx.restore()
     }
     for(let i=blocks.length-1;i>=0;i--){
        const [u,v0,U,V]=blocks[i],X=w*.5+(u-.5)*w*z+gap*.5,Y=h*.5+(v0-.5)*h*z+gap*.5,A=w*z*U-gap,B=h*z*V-gap
        if(X>w||Y>h||X+A<0||Y+B<0)continue
        const j=mod(now+i,N)
        if(v<1)panel(i,X,Y,A,B,items[mod(previous+i,N)],1)
        panel(i,X,Y,A,B,items[j],v)
        hit(j,X+A*.5,Y+B*.5,A,B)
     }
    }
  }
}
