// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Railway stills",
  "overviewLabel": "All stills",
  "previousLabel": "Previous page",
  "nextLabel": "Next page",
  "unavailable": "Image unavailable",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "first": 3,
  "opened": true,
  "wrap": true,
  "showCredit": true,
  "fit": "original",
  "paper": "#121212",
  "ink": "#f7f6f2",
  "accent": "#ff5938",
  "gutter": 16,
  "margin": 26,
  "duration": 0.52,
  "swipe": 0.14,
  "items": [
    {
      "src": "media/cuts/bench.webp",
      "name": "Window seat",
      "credit": "note thanun",
      "alt": "Empty red bench beneath a train window",
      "focusX": 0.5,
      "focusY": 0.62
    },
    {
      "src": "media/scroll/tracks.webp",
      "name": "Westbound",
      "credit": "Fumiaki Hayashi",
      "alt": "Sunlight on a railway platform at sunset",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "src": "media/scroll/express.webp",
      "name": "Night express",
      "credit": "Michael Shtern",
      "alt": "A yellow train in a blur of violet and amber lights",
      "focusX": 0.45,
      "focusY": 0.5
    },
    {
      "src": "media/cuts/city.webp",
      "name": "Between stops",
      "credit": "Carrie Borden",
      "alt": "An orange subway car waits at a station",
      "focusX": 0.54,
      "focusY": 0.47
    },
    {
      "src": "media/scroll/speed.webp",
      "name": "After hours",
      "credit": "Joshua Rawson-Harris",
      "alt": "A speeding train passes an empty platform at night",
      "focusX": 0.45,
      "focusY": 0.53
    },
    {
      "src": "media/scroll/station.webp",
      "name": "Last departure",
      "credit": "Adrian Orłów",
      "alt": "A silver carriage passes through a dark station",
      "focusX": 0.62,
      "focusY": 0.48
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
  const limits={"first":[1,42,1],"gutter":[4,32,1],"margin":[0,54,1],"duration":[0,1.2,0.01],"swipe":[0.06,0.4,0.01]}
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
  const host=element('div',root,'view-film-still-index')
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

    const {txt,width,rect,poly}=lettering(ctx,o)
    const values=(key,n,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const position=value=>Number.isFinite(value)?clamp(value):.5
    const items=values('items',42,1).map((v,i)=>({
     src:typeof v?.src==='string'?v.src:'',
     name:String(v?.name||'').trim()||String(i+1),
     credit:String(v?.credit||'').trim(),
     alt:String(v?.alt||'').trim(),
     focusX:position(v?.focusX),focusY:position(v?.focusY)
    }))
    const N=items.length,number=i=>String(i+1).padStart(2,'0')
    const frames=new Map()
    function imageFor(i){
     if(!frames.has(i)){
      const image=load(items[i].src)
      const ready=decodedPixels(image)
      frames.set(i,{image,ready})
     }
     return frames.get(i)
    }
    dispose(()=>{
     for(const img of images.values())img.removeAttribute('src')
     images.clear();frames.clear()
    })
    for(const family of [o.font,o.captionFont]){
     try{doc.fonts?.load('500 16px '+family).then(request,()=>{})}catch{}
    }
    const paper=o.paper,ink=o.ink,accent=o.accent,muted=mix(paper,ink,.68)
    host.style.setProperty('--sheet',paper)
    host.setAttribute('role','region')
    host.setAttribute('aria-label',o.label||defaults.label)
    const live=element('span',host,'still-live')
    live.setAttribute('aria-live','polite');live.setAttribute('aria-atomic','true')
    let selected=min(N-1,o.first-1),opened=N===1||o.opened,before=null,current=null,progress=1
    let drag=null,suppress=false,hover=-1,hot=false,forceFocus=false
    function button(label,invoke){
     const b=element('button',host,'still-hit')
     b.type='button'
     b.style.color=ink;b.setAttribute('aria-label',label)
     on(b,'click',e=>{if(!suppress||!e.detail)invoke(e)})
     return b
    }
    const viewAll=button(o.overviewLabel||defaults.overviewLabel,()=>choose(selected,false,true))
    const buttons=items.map((item,i)=>{
     const b=button([number(i),item.name,item.credit,item.alt].filter(Boolean).join(', '),()=>choose(i,!opened||selected!==i,true))
     on(b,'pointerenter',e=>{if(e.pointerType==='mouse'){hover=i;request()}})
     on(b,'pointerleave',()=>{if(hover===i)hover=-1;request()})
     return b
    })
    const previous=button(o.previousLabel||defaults.previousLabel,()=>page(-1))
    const next=button(o.nextLabel||defaults.nextLabel,()=>page(1))
    function placeButton(b,box,tab=true){
     b.hidden=!box
     b.tabIndex=box&&tab?0:-1
     if(!box)return
     Object.assign(b.style,{left:box.x+'px',top:box.y+'px',width:box.w+'px',height:box.h+'px'})
    }
    function announce(){
     const item=items[selected]
     live.textContent=[(selected+1)+' / '+N,item.name,item.credit].filter(Boolean).join(', ')
     buttons.forEach((b,i)=>b.setAttribute('aria-expanded',String(opened&&selected===i)))
    }
    function choose(index,expand=opened,focus=false){
     if(N===1)return
     const i=o.wrap?mod(index,N):clamp(index,0,N-1)
     if(i===selected&&expand===opened)return
     before=current
     selected=i;opened=expand
     progress=reduced||!o.duration?1:0
     forceFocus=focus
     announce();request()
     host.dispatchEvent(new win.CustomEvent('stillchange',{bubbles:true,detail:{index:selected,opened,item:{...items[selected]}}}))
    }
    function page(dir){
     if(!current)return
     const i=current.start+dir*current.capacity
     choose(clamp(i,0,N-1),opened,true)
    }
    announce()
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     let i=selected
     switch(e.key){
      case 'ArrowLeft':i--;break
      case 'ArrowRight':i++;break
      case 'ArrowDown':i+=opened?1:current?.columns||1;break
      case 'ArrowUp':i-=opened?1:current?.columns||1;break
      case 'Home':i=0;break
      case 'End':i=N-1;break
      case 'PageUp':i=max(0,i-current.capacity);break
      case 'PageDown':i=min(N-1,i+current.capacity);break
      case 'Escape':if(opened){e.preventDefault();choose(i,false,true)}return
      default:return
     }
     e.preventDefault();choose(i,opened,true)
    })
    function release(){
     if(!drag)return
     const {button:b,id}=drag
     drag=null
     if(b.hasPointerCapture(id))b.releasePointerCapture(id)
    }
    dispose(release)
    on(host,'pointerdown',e=>{
     if(!e.isPrimary||e.button!==0||drag)return
     suppress=false
     const [x,y]=point(e)
     drag={x,y,id:e.pointerId,button:e.target}
     e.target.setPointerCapture(e.pointerId)
    })
    on(host,'pointermove',e=>{
     if(e.pointerType==='mouse'){
      const [x,y]=point(e)
      const over=current?.toggle
      const onIcon=over&&x>over.x&&x<over.x+over.w&&y>over.y&&y<over.y+over.h
      if(hot!==!!onIcon){hot=!!onIcon;request()}
     }
     if(drag?.id!==e.pointerId)return
     const [x,y]=point(e)
     if(hypot(x-drag.x,y-drag.y)>8)suppress=true
    })
    on(host,'pointerleave',()=>{hot=false;request()})
    on(host,'pointerup',e=>{
     if(drag?.id!==e.pointerId)return
     const [x,y]=point(e),dx=x-drag.x,dy=y-drag.y
     release()
     if(suppress&&abs(dx)>max(25,w*o.swipe,abs(dy))){
      if(opened)choose(selected+(dx<0?1:-1),true,true)
      else if(current?.pager)page(dx<0?1:-1)
     }
    })
    for(const event of ['pointercancel','lostpointercapture'])on(host,event,e=>{if(e.pointerId===drag?.id)release()})

    const box=(x,y,w,h)=>({x,y,w:max(1,w),h:max(1,h)})
    const fit=(area,ratio)=>{
     const W=min(area.w,area.h*ratio),H=W/ratio
     return box(area.x+(area.w-W)*.5,area.y+(area.h-H)*.5,W,H)
    }
    const blend=(a,b,k)=>box(lerp(a.x,b.x,k),lerp(a.y,b.y,k),lerp(a.w,b.w,k),lerp(a.h,b.h,k))
    const ease=k=>k*k*k*(k*(6*k-15)+10)
    function short(s,size,limit,weight=500,font=o.font,track=-.02){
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
    function geometry(w,h){
     const phone=w<645||w/h<1.24
     const inset=min(o.margin,min(w,h)*.043),gap=min(o.gutter,min(w,h)*.041)
     const W=w-2*inset,H=h-2*inset,x=inset,y=inset
     const {image}=imageFor(selected)
     const ratio=image?.naturalWidth&&image.naturalHeight?image.naturalWidth/image.naturalHeight:16/9
     const slots=new Map()
     let columns=1,rows=1,narrow=false,main=null,title=null,toggle=null,viewer=null
     let nav=box(x,y,W,H),label=0,thumbGap=gap,compact=false
     if(opened){
      const captionH=min(H*.29,clamp(min(w,h)*.16,51,93))
      if(N===1){
       viewer=box(x,y,W,H-captionH)
       title=box(x,y+H-captionH,W,captionH)
      }else if(phone){
       narrow=true
       thumbGap=min(7,gap,max(4,(W-44*min(N,6))/max(1,min(N,6)-1)))
       const capacity=max(1,floor((W+thumbGap+.01)/(43.5+thumbGap)))
       columns=min(N,capacity)
       const paged=columns<N
       const frameH=clamp(H*.173,44,82)
       const bottom=frameH+(paged?40:0)
       nav=box(x,y+H-bottom,W,bottom)
       viewer=box(x,y,W,H-bottom-captionH-gap*.52)
       title=box(x,viewer.y+viewer.h,W,captionH)
      }else{
       const navWidth=clamp(W*(ratio<1.1 ? .405 : .286),min(W*.366,268),min(W*.43,490))
       const gutter=min(42,max(18,gap*1.74))
       nav=box(x+W-navWidth,y,navWidth,H)
       viewer=box(x,y,W-navWidth-gutter,H-captionH)
       title=box(x,viewer.y+viewer.h,viewer.w,captionH)
       rows=min(N,max(1,floor(H/49)))
       compact=navWidth<248
      }
      main=o.fit==='original'?fit(viewer,ratio):viewer
      if(!phone&&main.w>265&&viewer.w-main.w>100)title=box(main.x,title.y,main.w,captionH)
      const icon=max(37,min(52,captionH*.8))
      toggle=box(title.x+title.w-icon,title.y+(captionH-icon)*.5,icon,icon)
     }else{
      const maxCols=clamp(floor((W+gap)/((phone?127:157)+gap)),1,6)
      const maxRows=clamp(floor((H+gap)/((phone?75:107)+gap)),1,4)
      const count=min(N,maxCols*maxRows)
      const ideal=round(sqrt(count*W/H/1.44))
      columns=min(N,maxCols,max(ideal,ceil(count/maxRows)))
      rows=min(maxRows,ceil(N/columns))
      label=clamp(min(H*.077,(H/rows)*.275),21,42)
     }
     let capacity=columns*rows,pager=null,start=0
     if(capacity<N){
      if(!narrow)rows=min(rows,max(1,floor((nav.h-42+gap)/(opened?54:78))))
      capacity=columns*rows
      const ph=40,pw=44
      const midX=nav.x+nav.w*.5,py=nav.y+nav.h-ph
      pager={left:box(midX-86,py,pw,ph),right:box(midX+86-pw,py,pw,ph),midX,py}
      nav.h=max(1,nav.h-ph)
      start=floor(selected/capacity)*capacity
     }
     const cellW=(nav.w-(columns-1)*thumbGap)/columns
     const cellH=opened?nav.h/rows:(nav.h-(rows-1)*gap)/rows
     for(let k=0;k<capacity&&start+k<N;k++){
      const i=start+k,col=k%columns,row=floor(k/columns)
      const left=nav.x+col*(cellW+thumbGap),top=nav.y+row*(cellH+(opened?0:gap))
      const hit=box(left,top,cellW,cellH)
      let frame
      if(!opened)frame=box(left,top,cellW,cellH-label)
      else if(narrow)frame=hit
      else{
       const hh=clamp(cellH-min(gap,cellH*.22),34,min(111,cellH))
       const ww=min(hh*1.55,cellW*(compact ? .37 : .396))
       frame=box(left,top+(cellH-hh)*.5,ww,hh)
      }
      slots.set(i,{frame,hit,i})
     }
     return {slots,selected,opened,columns,capacity,nav,phone,narrow,compact,main,viewer,title,toggle,pager,start,ratio,gap}
    }
    function display(i,area,zoom=1){
     const {x,y,w:W,h:H}=area
     if(W<1||H<1)return
     const item=items[i],{image,ready}=imageFor(i)
     ctx.save()
     ctx.beginPath();ctx.rect(x,y,W,H);ctx.clip()
     rect(x,y,W,H,mix(paper,ink,.085))
     if(ready())show(image,x-(zoom-1)*W*.5,y-(zoom-1)*H*.5,W*zoom,H*zoom,'cover',item.focusX,item.focusY)
     else if(!image||image.complete&&!image.naturalWidth)txt(o.unavailable,x+W*.5,y+H*.5,clamp(H*.1,10,16),muted,500,'center',W*.9)
     ctx.restore()
    }
    function slotLabel(layout,s,alive){
     if(layout.narrow)return
     const {i,frame:p,hit}=s,item=items[i]
     const fg=i===layout.selected||hover===i?ink:mix(paper,ink,.8)
     const active=i===layout.selected
     ctx.save();ctx.globalAlpha*=alive
     if(!layout.opened){
      const H=hit.h-p.h,size=clamp(H*.49,12,21)
      const y=p.y+p.h+H*.54
      const codeSize=clamp(H*.36,10,14),xx=width(number(i),codeSize,400,o.captionFont)+9
      txt(number(i),p.x,y,codeSize,active?accent:muted,400,'left',xx,o.captionFont,.01)
      txt(short(item.name,size,p.w-xx,510),p.x+xx,y,size,fg,510,'left',p.w-xx)
     }else{
      const x=p.x+p.w+clamp(hit.w*.051,9,21),available=hit.x+hit.w-x
      const size=clamp(min(hit.h*.24,hit.w*.069),13.5,24)
      const cy=hit.y+hit.h*.5
      const numSize=clamp(hit.h*.15,10.5,14)
      txt(number(i),x,cy-size*.64,numSize,active?accent:muted,400,'left',available,o.captionFont,.014)
      txt(short(item.name,size,available,530),x,cy+size*.41,size,fg,530,'left',available)
     }
     ctx.restore()
    }
    function caption(layout,phase=1){
     const {title:b,toggle,selected:i}=layout
     const item=items[i]
     const n=smooth(.18,.56,phase),reveal=smooth(.54,.91,phase)
     const codeSize=clamp(b.h*.36,10,14)
     const codeW=n===1?0:width(number(i),codeSize,400,o.captionFont)+9
     const offset=(1-n)*codeW
     const W=b.w-offset-(N===1?0:reveal*(toggle.w+10))
     const size=lerp(clamp(b.h*.49,12,21),clamp(min(b.h*.42,b.w*.073),17,42),n)
     const detail=o.showCredit&&item.credit
     const args=[525,o.font,-.035]
     const measured=width(item.name,size,...args)
     const two=phase>.5&&measured>W*1.14
     const big=two?min(size,b.h*(detail ? .26 : .36)):max(size*.875,min(size,size*W/max(1,measured)))
     const first=short(item.name,big,W,...args)
     ctx.save()
     const baseline=b.y+lerp(.54,detail ? .422 : .51,n)*b.h
     if(phase<.55){
      rect(b.x,b.y,b.w,b.h,paper)
      ctx.save();ctx.globalAlpha*=1-smooth(.125,.33,phase)
      txt(number(i),b.x,baseline,codeSize,accent,400,'left',codeW,o.captionFont,.01)
      ctx.restore()
     }
     if(two&&first!==item.name){
      const prefix=first.slice(0,-1),space=prefix.lastIndexOf(' ')
      const cut=space>prefix.length*.61?space:prefix.length
      const lines=[item.name.slice(0,cut).trim(),item.name.slice(cut).trim()]
      for(let k=0;k<2;k++){
       const y=b.y+b.h*(detail ? .23 : .32)+big*k*1.075
       txt(short(lines[k],big,W,...args),b.x,y,big,ink,525,'left',W,o.font,-.035)
      }
     }else txt(first,b.x+offset,baseline,big,ink,525,'left',W,o.font,-.035)
     ctx.globalAlpha*=reveal
     if(detail){
      const s=clamp(size*.46,11.5,17.5)
      txt(short(item.credit,s,W,450),b.x,b.y+b.h*.825,s,muted,450,'left',W)
     }
     if(N===1){ctx.restore();return}
     const cx=toggle.x+toggle.w*.5,cy=toggle.y+toggle.h*.5
     const a=clamp(toggle.w*.157,5,8)
     for(let row=0;row<2;row++)for(let col=0;col<2;col++)rect(cx+(col ? .12 : -1.12)*a,cy+(row ? .12 : -1.12)*a,a,a,hot?ink:accent,1)
     ctx.restore()
    }
    function pager(layout){
     const p=layout.pager
     if(!p)return
     const pageNumber=floor(layout.start/layout.capacity)+1,total=ceil(N/layout.capacity)
     txt(pageNumber+' / '+total,p.midX,p.py+20,12,muted,400,'center',76,o.captionFont)
     for(const dir of [-1,1]){
      const area=dir<0?p.left:p.right,x=area.x+area.w*.5,y=area.y+area.h*.5
      const disabled=dir<0?previous.disabled:next.disabled
      poly([[x-dir*3,y-5],[x+dir*2,y],[x-dir*3,y+5]],'',disabled?mix(paper,ink,.24):ink,1.65)
     }
    }
    function controls(layout){
     if(N===1){
      host.setAttribute('role','img')
      host.setAttribute('aria-label',[items[0].name,items[0].credit,items[0].alt].filter(Boolean).join(', '))
      for(const b of [viewAll,buttons[0],previous,next])placeButton(b,null)
      return
     }
     const {pager:p,slots,viewer,title}=layout
     placeButton(viewAll,viewer&&box(viewer.x,viewer.y,viewer.w,viewer.h+title.h))
     buttons.forEach((b,i)=>placeButton(b,slots.get(i)?.hit,i===selected))
     placeButton(previous,p?.left);placeButton(next,p?.right)
     previous.disabled=layout.start===0
     next.disabled=layout.start+layout.capacity>=N
     if(forceFocus){
      forceFocus=false
      buttons[selected].focus({preventScroll:true})
     }
    }
    const zooms=items.map(()=>0)
    function drawSlots(sheet,amount=1,skip=-1,from=null,u=1){
     if(N===1)return
     for(const [i,s] of sheet.slots){
      if(skip===i)continue
      const delay=.12*(i-sheet.start)/max(1,sheet.slots.size-1)
      const opacity=smooth(0,1-delay,amount-delay)
      if(opacity<.001)continue
      const translate=r=>box(r.x+(sheet.narrow?0:1-opacity)*min(48,r.w*.21),r.y+(sheet.narrow?1-opacity:0)*24,r.w,r.h)
      const old=from?.slots.get(i)
      const frame=translate(old?blend(old.frame,s.frame,u):s.frame)
      const hit=translate(old?blend(old.hit,s.hit,u):s.hit)
      ctx.save();ctx.globalAlpha*=opacity
      display(i,frame,1+.065*zooms[i])
      slotLabel(sheet,{...s,frame,hit},1)
      if(i===sheet.selected&&sheet.opened)rect(frame.x-3,frame.y-3,frame.w+6,frame.h+6,'',0,accent,1.6)
      ctx.restore()
     }
    }
    function changeLayout(old,layout,p){
     // Give each thumbnail a single path between layouts. The chosen exposure
     // moves from its own crop, while the two adjacent sets exchange offstage.
     const viewer=layout.opened?layout:old,grid=layout.opened?old:layout
     const i=viewer.selected
     const slot=grid.slots.get(i)
     const start=slot?.frame||viewer.main
     const u=ease(p)
     const a=blend(start,viewer.main,u)
     const gridOpacity=1-smooth(.025,.44,p)
     const navOpacity=smooth(.41,.92,p)
     drawSlots(grid,gridOpacity,i)
     drawSlots(viewer,navOpacity)
     display(i,a)
     // Keep one horizontal title attached to the moving exposure.
     const labelH=slot?slot.hit.h-slot.frame.h:viewer.title.h
     const origin=box(a.x,a.y+a.h,a.w,lerp(labelH,viewer.title.h,u))
     const title=blend(origin,viewer.title,smooth(.57,.98,p))
     const toggle=box(title.x+title.w-viewer.toggle.w,title.y+(title.h-viewer.toggle.h)*.5,viewer.toggle.w,viewer.toggle.h)
     caption({...viewer,title,toggle},p)
    }
    function exchange(old,layout,p){
     const u=ease(p),area=layout.viewer,j=layout.selected
     const slot=layout.slots.get(j).frame
     // The opening starts at the selected row. Its crop expands over a
     // stationary full-frame image without stretching a portrait into a strip.
     const anchor=layout.narrow?box(slot.x,area.y+area.h,slot.w,1):box(area.x+area.w,slot.y,1,slot.h)
     const opening=blend(anchor,area,u)
     ctx.save()
     ctx.globalAlpha=1-smooth(.42,.88,p)
     display(old.selected,old.main,1+u*.046)
     ctx.restore()
     ctx.save();ctx.beginPath()
     ctx.rect(opening.x,opening.y,opening.w,opening.h);ctx.clip()
     rect(area.x,area.y,area.w,area.h,paper)
     display(j,layout.main,1+.043*(1-u))
     ctx.restore()
     drawSlots(layout,1,-1,old,u)
     caption({...layout,toggle:blend(old.toggle,layout.toggle,u),title:blend(old.title,layout.title,u)},1)
    }
    return(w,h,t,dt,ratio)=>{
     const layout=geometry(w,h)
     if(current&&(current.w!==w||current.h!==h))before=null
     current={...layout,w,h}
     controls(layout)
     progress=!before||reduced||!o.duration?1:clamp(progress+dt/o.duration)
     host.classList.toggle('changing',progress<.85)
     if(progress<1)animate()
     else before=null
     for(const i of layout.slots.keys()){
      const goal=Number(hover===i&&(i!==selected||!opened))
      zooms[i]=lerp(zooms[i],goal,reduced?1:1-exp(-max(.012,dt)*16))
      if(abs(zooms[i]-goal)>.005)animate()
     }
     rect(0,0,w,h,paper)
     if(before&&before.opened!==opened){
      changeLayout(before,layout,opened?progress:1-progress)
     }else if(before&&opened&&before.selected!==selected){
      exchange(before,layout,progress)
     }else{
      drawSlots(layout)
      if(opened){display(selected,layout.main);caption(layout,1)}
     }
     pager(layout)
    }
  }
}
