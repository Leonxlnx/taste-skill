// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Dance chapters",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#e6ecef",
  "ink": "#101417",
  "track": "#67757b",
  "accent": "#b93719",
  "chapters": [
    {
      "src": "media/scroll/blue.webp",
      "title": "Overture",
      "credit": "Jimmy Liu",
      "alt": "Silhouettes on a blue stage",
      "duration": 42,
      "focusX": 0.51,
      "focusY": 0.5
    },
    {
      "src": "media/scroll/spot.webp",
      "title": "Prologue",
      "credit": "Nicolas Ladino Silva",
      "alt": "Dancers in warm stage light",
      "duration": 68,
      "focusX": 0.77,
      "focusY": 0.5
    },
    {
      "src": "media/scroll/arm.webp",
      "title": "Gesture",
      "credit": "Jayanth Muppaneni",
      "alt": "A dancer raises one arm in silhouette",
      "duration": 47,
      "focusX": 0.56,
      "focusY": 0.52
    },
    {
      "src": "media/scroll/movement.webp",
      "title": "In motion",
      "credit": "Kazuo ota",
      "alt": "A blur of white tutus crossing the stage",
      "duration": 82,
      "focusX": 0.47,
      "focusY": 0.5
    },
    {
      "src": "media/scroll/ballet.webp",
      "title": "Duet",
      "credit": "Ariel Salgado",
      "alt": "Two dancers balance on a blue stage",
      "duration": 109,
      "focusX": 0.46,
      "focusY": 0.5
    },
    {
      "src": "media/scroll/red.webp",
      "title": "Solo",
      "credit": "Ricardo Moura",
      "alt": "A seated dancer in a red tutu reaches upward",
      "duration": 36,
      "focusX": 0.44,
      "focusY": 0.55
    },
    {
      "src": "media/scroll/white.webp",
      "title": "Reprise",
      "credit": "Sou Jest",
      "alt": "A dancer in a white tutu rests under a spotlight",
      "duration": 67,
      "focusX": 0.09,
      "focusY": 0.58
    }
  ],
  "current": 4,
  "loop": true,
  "showCredit": true,
  "showTime": true,
  "showNumbers": true,
  "crest": 0.62,
  "edges": 0.77,
  "spread": 0.304,
  "indicator": 0.056,
  "stroke": 1.2,
  "divisions": 24,
  "scale": 1,
  "neighborScale": 0.59,
  "titleScale": 1,
  "easing": 11,
  "swipe": 0.29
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
  const limits={"scale":[0.65,1.08,0.01],"current":[1,36,1],"crest":[0.5,0.67,0.005],"edges":[0.58,0.82,0.005],"spread":[0.27,0.345,0.001],"indicator":[0.03,0.095,0.001],"stroke":[0.6,3,0.1],"divisions":[4,48,1],"neighborScale":[0.35,0.78,0.01],"titleScale":[0.75,1.38,0.01],"easing":[5,28,0.5],"swipe":[0.14,0.45,0.01]}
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
  const host=element('div',root,'view-chapter-dial')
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
    // Browsers can expose dimensions before the pixels are available.
    function decodedPixels(img) {
      let available=false
      const mark=()=>{if(alive&&img.complete&&img.naturalWidth&&img.naturalHeight){available=true;request()}}
      if(img) {
        if(typeof img.decode==='function')img.decode().then(mark,()=>{if(img.complete)mark();else if(alive)on(img,'load',mark,{once:true})})
        else if(img.complete)mark()
        else on(img,'load',mark,{once:true})
      }
      return ()=>available
    }

    const {txt,width,rect,line,poly,cap,arc}=lettering(ctx,o)
    const values=(key,n,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const str=v=>typeof v==='string'?v.trim():''
    const focus=v=>Number.isFinite(v)?clamp(v):.5
    const {paper,ink,accent}=o
    const muted=mix(paper,ink,.68)
    const number=i=>String(i+1).padStart(2,'0')
    const frames=new Map()
    function read(i){
     if(!frames.has(i)){
      const image=load(items[i]?.src)
      frames.set(i,{image,ready:decodedPixels(image)})
     }
     return frames.get(i)
    }
    dispose(()=>{
     for(const img of images.values())img.removeAttribute('src')
     images.clear();frames.clear()
    })
    for(const family of new Set([o.font,o.captionFont])){
     try{doc.fonts?.load('500 16px '+family).then(request,()=>{})}catch{}
    }
    function short(s,size,limit,weight=500,font=o.font,track=-.018){
     if(width(s,size,weight,font,track)<=limit)return s
     const letters=Array.from(s)
     let lo=0,hi=letters.length
     while(lo<hi){
      const n=ceil((lo+hi)*.5)
      if(width(letters.slice(0,n).join('')+'…',size,weight,font,track)>limit)hi=n-1
      else lo=n
     }
     return letters.slice(0,lo).join('').trimEnd()+'…'
    }
    function fitLabel(s,size,limit,weight,floorSize,track=-.025){
     const n=max(floorSize,min(size,size*limit/max(1,width(s,size,weight,o.font,track))))
     return {text:short(s,n,limit,weight,o.font,track),size:n,track}
    }
    function setLabel(s){
     host.setAttribute('aria-label',s||defaults.label)
    }
    function emit(name,detail){
     host.dispatchEvent(new win.CustomEvent(name,{bubbles:true,detail}))
    }
    const items=values('chapters',36,1).map((v,i)=>({
     src:str(v?.src),title:str(v?.title)||number(i),credit:str(v?.credit),alt:str(v?.alt),
     duration:Number.isFinite(v?.duration)&&v.duration>0?clamp(v.duration,.01,86400):1,
     focusX:focus(v?.focusX),focusY:focus(v?.focusY)
    }))
    const N=items.length,repeat=o.loop&&N>2
    let total=0
    const starts=items.map(v=>{const start=total;total+=v.duration;return start})
    const clock=sec=>{
     const s=floor(sec),hours=floor(s/3600),pad=n=>String(n).padStart(2,'0')
     return (hours?hours+':':'')+pad(floor(s/60)%60)+':'+pad(s%60)
    }
    const resolve=i=>repeat?mod(i,N):clamp(i,0,N-1)
    const nearest=(i,p)=>repeat?p+mod(i-p+N*.5,N)-N*.5:i
    let current=min(N-1,o.current-1),target=current,angle=current
    let hits=[],drag=null,hover=-1
    const lifts=items.map(()=>0)
    setLabel(o.label)
    host.style.setProperty('--needle',accent)
    host.style.cursor='grab'
    host.setAttribute('role','slider');host.tabIndex=0
    host.setAttribute('aria-valuemin','1');host.setAttribute('aria-valuemax',String(N))
    function announce(){
     const item=items[current]
     host.setAttribute('aria-valuenow',String(current+1))
     host.setAttribute('aria-valuetext',[(current+1)+' / '+N,item.title,clock(starts[current]),item.credit,item.alt].filter(Boolean).join(', '))
    }
    announce()
    function select(index,notify=true,cue=false){
     const next=o.loop?mod(round(index),N):resolve(round(index))
     const changed=next!==current
     current=next
     target=repeat?round(nearest(next,angle)):next
     if(reduced)angle=target
     announce();request()
     if(notify&&(changed||cue))emit('chapterchange',{index:current,chapter:{...items[current]},seconds:starts[current],duration:items[current].duration,total})
    }
    // An external transport can move the dial without triggering another seek.
    on(root,'chaptertime',e=>{
     if(drag||!Number.isFinite(e.detail?.seconds))return
     const sec=clamp(e.detail.seconds,0,total)
     const i=starts.findLastIndex(t=>t<=sec)
     if(i!==current)select(i,false)
    })
    function pick(x,y){
     for(const s of hits)if(hypot(x-s.x,y-s.y)<=max(22,s.r)||abs(x-s.x)<s.w*.5&&y>=s.top&&y<=s.bottom)return s.i
     return -1
    }
    function release(){
     if(!drag)return
     const id=drag.id
     drag=null
     if(host.hasPointerCapture(id))host.releasePointerCapture(id)
     host.style.cursor='grab'
     request()
    }
    dispose(release)
    on(host,'pointerdown',e=>{
     if(drag||!e.isPrimary||e.button!==0)return
     const [x,y]=point(e)
     hover=-1
     drag={x,y,id:e.pointerId,item:pick(x,y),origin:angle,moved:false,next:current}
     host.toggleAttribute('data-touch',e.pointerType==='touch')
     host.focus({preventScroll:true})
     host.setPointerCapture(e.pointerId)
     host.style.cursor='grabbing';request()
    })
    on(host,'pointermove',e=>{
     const [x,y]=point(e)
     if(!drag){
      if(e.pointerType==='mouse'){
       const n=pick(x,y)
       if(n!==hover){hover=n;host.style.cursor=n<0?'grab':'pointer';request()}
      }
      return
     }
     if(drag.id!==e.pointerId)return
     const dx=x-drag.x,dy=y-drag.y
     if(!drag.moved&&(abs(dx)<6||abs(dx)<abs(dy)))return
     drag.moved=true
     const p=drag.origin-dx/max(54,w*o.swipe)
     const n=resolve(p)
     drag.next=round(n)
     if(!reduced)angle=n
     request()
    })
    on(host,'pointerleave',()=>{hover=-1;request()})
    on(host,'pointerup',e=>{
     if(drag?.id!==e.pointerId)return
     const [x,y]=point(e),d=drag
     release()
     if(d.moved)select(d.next)
     else if(d.item>=0&&hypot(x-d.x,y-d.y)<13)select(d.item,true,true)
    })
    for(const type of ['pointercancel','lostpointercapture'])on(host,type,e=>{if(drag?.id===e.pointerId)release()})
    on(host,'blur',()=>{release();host.removeAttribute('data-touch')})
    on(host,'keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey)return
     let i=current
     switch(e.key){
      case 'ArrowRight':case 'ArrowUp':i++;break
      case 'ArrowLeft':case 'ArrowDown':i--;break
      case 'PageUp':i=min(N-1,i+5);break
      case 'PageDown':i=max(0,i-5);break
      case 'Home':i=0;break
      case 'End':i=N-1;break
      case 'Escape':i=drag?current:min(N-1,o.current-1);break
      case ' ':case 'Enter':break
      default:return
     }
     e.preventDefault();host.removeAttribute('data-touch')
     release();select(i,true,e.key==='Enter'||e.key===' ')
    })
    function artwork(s){
     const {x,y,r,i}=s,{image,ready}=read(i),v=items[i]
     const d=r*(1+lifts[i]*.063)
     ctx.save()
     ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.clip()
     rect(x-r,y-r,r*2,r*2,mix(paper,ink,.105))
     if(ready())show(image,x-d,y-d,2*d,2*d,'cover',v.focusX,v.focusY)
     else if(!image||image.complete&&!image.naturalWidth)cap(number(i),x,y,r*.54,muted)
     ctx.restore()
    }
    function label(s,H){
     const {x,i,k,top,w:W}=s,v=items[i]
     const tint=mix(muted,ink,k)
     const small=clamp(H*.029,11,16)
     const showKey=o.showNumbers||o.showTime
     const stamp=[o.showNumbers?number(i):'',o.showTime?clock(starts[i]):''].filter(Boolean).join('  /  ')
     const readable=o.showTime?clock(starts[i]):number(i)
     if(showKey){
      const one=width(stamp,small,500,o.captionFont,.012)<=W?stamp:readable
      cap(one,x,top+small*.5,small,k>.69?accent:tint,'center',W)
     }
     const detail=o.showCredit&&v.credit&&k>.35
     const base=clamp(min(H*.045,W*.17),13.5,25),large=clamp(min(H*.094,w*.065),20,58)
     const size=lerp(base,large,k)*o.titleScale
     const y0=top+(showKey?small+clamp(H*.013,4,8):0)
     const room=max(12,H-y0-(detail?small*1.6:0)-5)
     const weight=round(lerp(517,584,k))
     const fit=fitLabel(v.title,min(room*.94,size),W,weight,clamp(min(H*.053,W*.14),12.5,19),-.035)
     const wrap=k>.72&&room>34&&(fit.text!==v.title||fit.size<size*.62)
     if(wrap){
      const n=clamp(min(room*.43,size*.83,size*W*1.69/max(1,width(v.title,size,weight,o.font,fit.track))),12.5,35)
      const head=short(v.title,n,W,weight,o.font,fit.track)
      const first=head.endsWith('…')?head.slice(0,-1):head
      const space=first.lastIndexOf(' ')
      const cut=head===v.title?head.length:space>first.length*.54?space:first.length
      const lines=[v.title.slice(0,cut).trim(),v.title.slice(cut).trim()].filter(Boolean)
      const y=y0+n*.54
      lines.forEach((value,j)=>txt(short(value,n,W,weight,o.font,fit.track),x,y+j*n*1.06,n,ink,weight,'center',W,o.font,fit.track))
      s.bottom=y+n*(lines.length===1?.59:1.65)
     }else{
      const yy=y0+fit.size*.57
      txt(fit.text,x,yy,fit.size,ink,weight,'center',W,o.font,fit.track)
      s.bottom=yy+fit.size*.62
     }
     if(detail){
      const creditSize=clamp(H*.031,11.5,18)
      const pos=min(H-creditSize*.74,s.bottom+creditSize*1.04)
      ctx.save();ctx.globalAlpha*=smooth(.35,.84,k)
      txt(short(v.credit,creditSize,W,455),x,pos,creditSize,muted,455,'center',W)
      ctx.restore();s.bottom=pos+creditSize*.6
     }
    }
    return(w,h,t,dt)=>{
     if(!drag||!drag.moved){
      const d=target-angle
      if(reduced||abs(d)<.0006){angle=target=current}
      else {angle=lerp(angle,target,1-exp(-o.easing*dt));animate()}
     }
     rect(0,0,w,h,paper);hits=[]
     // Fit a circle through a crest and two measured points. Markers use
     // angle rather than a horizontal translation so their spacing follows it.
     const X=w*.5,Y=min(h*o.crest,h-clamp(h*.285,90,172)),span=w*o.spread
     const guard=clamp(h*.174,51,84)
     const outerX=min(w*.495,span+(o.showTime||o.showNumbers?clamp(h*.029,11,16)*4.5:span*.5))
     const drop=max(10,h-Y-guard)
     const clearR=(outerX*outerX+drop*drop)/(2*drop)
     const maxRise=clearR-sqrt(max(0,clearR*clearR-span*span))
     const rise=min(max(span*.055,h*o.edges-Y),span*.22,(h-Y)*.34,maxRise)
     const R=(rise*rise+span*span)/(2*rise),cy=Y+R,step=atan2(span,R-rise)
     const at=(a,r=R)=>[X+sin(a)*r,cy-cos(a)*r]
     const guide=clamp(h*o.indicator,12,35)
     const gap=guide+clamp(h*.028,10,19)
     const radius=max(1,min((Y-gap-clamp(h*.04,8,24))*.5*o.scale,(span-10)/(1+o.neighborScale),(Y-gap-9)*.5))
     const limit=min(1.43,asin(clamp((w*.495)/R)))
     const amount=min(o.divisions,max(4,floor(step*R/4.7)))
     const tick=step/amount,bound=ceil(limit/tick)
     const marker=round(angle*amount)
     const height=clamp(h*.024,6,16)
     const count=round(angle)
     // Chapter intervals have equal angles. The divisions move with the track.
     arc(X,cy,R,-PI*.5-limit,-PI*.5+limit,o.track,o.stroke)
     for(let j=marker-bound;j<=marker+bound;j++){
      const a=(j-angle*amount)*tick
      if(abs(a)>limit)continue
      const major=j%amount===0,mid=j%max(2,round(amount/4))===0
      const len=major?height*1.48:mid?height:height*.55
      const p=at(a,R+3),q=at(a,R+3+len)
      line(...p,...q,major?ink:o.track,major?max(1.5,o.stroke*1.35):o.stroke,'butt')
     }
     const needle=clamp(guide*.143,2.1,4.7)
     line(X,Y-guide,X,Y+8,accent,max(2,o.stroke*1.5),'butt')
     circle(ctx,X,Y-guide,needle,accent)
     const candidates=[]
     for(let j=count-2;j<=count+2;j++){
      if(!repeat&&(j<0||j>=N))continue
      const offs=j-angle,delta=abs(offs)
      if(delta>min(1.73,N===1?1:repeat?N*.5:2))continue
      const a=offs*step
      if(abs(a)>1.49)continue
      const [x,y]=at(a),i=resolve(j)
      const k=1-smooth(0,.985,delta)
      const r=radius*lerp(o.neighborScale,1,k)
      const alpha=1-smooth(1.04,1.58,delta)
      if(alpha<.001||x+r<0||x-r>w)continue
      const aim=Number(hover===i)
      lifts[i]=lerp(lifts[i],aim,reduced?1:1-exp(-17*max(.01,dt)))
      if(abs(lifts[i]-aim)>.005)animate()
      const clearance=lerp(height*1.48+clamp(h*.034,9,20),gap,k)
      const orbit=R+clearance+r
      const portraitY=cy-sqrt(max(0,orbit*orbit-(x-X)*(x-X)))
      candidates.push({i,x,y:portraitY,r,k,alpha,top:y+lerp(clamp(h*.042,11,22),clamp(h*.052,16,30),k),w:0})
     }
     candidates.sort((a,b)=>a.x-b.x)
     for(let j=0;j<candidates.length;j++){
      const s=candidates[j],prev=candidates[j-1],next=candidates[j+1]
      const space=min(prev?s.x-prev.x:Infinity,next?next.x-s.x:Infinity)
      const padding=max(6,min(w*.026,16)),edge=min(s.x,w-s.x)
      s.w=max(1,min(w*.79,space-padding,2*edge-padding))
      // Keep the outside edge of each horizontal timestamp clear of the curve.
      const textWidth=min(s.w,(o.showTime||o.showNumbers?clamp(h*.029,11,16)*(o.showTime&&o.showNumbers?8.2:5):s.w))
      const outer=min(R*sin(limit),abs(s.x-X)+textWidth*.5)
      s.top=max(s.top,cy-sqrt(max(0,R*R-outer*outer))+max(9,h*.024))
      ctx.save();ctx.globalAlpha=s.alpha
      artwork(s)
      if(s.w>33&&s.top+(o.showTime||o.showNumbers?34:17)<h)label(s,h)
      ctx.restore()
      if(s.alpha>.32)hits.push(s)
     }
    }
  }
}
