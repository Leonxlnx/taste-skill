// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Public poster archive",
  "indexLabel": "Index",
  "returnLabel": "Gallery",
  "previousLabel": "Previous print",
  "nextLabel": "Next print",
  "enlargeLabel": "Zoom into print",
  "shrinkLabel": "Close detail",
  "unavailable": "Image unavailable",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#ece9df",
  "ink": "#171818",
  "accent": "#b0321d",
  "items": [
    {
      "name": "Trees",
      "title": "Spare our trees",
      "credit": "Stanley Thomas Clough",
      "alt": "A black leaf above a seed on a white field",
      "src": "media/prints/trees.webp",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "name": "Fountain",
      "title": "Buckingham Fountain",
      "credit": "John Buczak",
      "alt": "A fountain glows gold against a deep blue sky",
      "src": "media/prints/fountain.webp",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "name": "Wildlife",
      "title": "The national parks preserve wild life",
      "credit": "Frank S. Nicholson",
      "alt": "A deer in a stand of dark tree trunks",
      "src": "media/prints/wildlife.webp",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "name": "Forest fire",
      "title": "Prevent forest fire",
      "credit": "Work Projects Administration",
      "alt": "Black pine trees stand against a forest fire",
      "src": "media/prints/fire.webp",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "name": "Birds",
      "title": "Protect birds",
      "credit": "Work Projects Administration",
      "alt": "Two blue birds catch insects in flight",
      "src": "media/prints/birds.webp",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "name": "Airports",
      "title": "New York City municipal airports",
      "credit": "Harry Herzog",
      "alt": "A seaplane and two aircraft on a red field",
      "src": "media/prints/airport.webp",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "name": "Winter",
      "title": "They like winter in New York State",
      "credit": "Jack Rivolta",
      "alt": "Two blue-clad skiers in a snowy landscape",
      "src": "media/prints/winter.webp",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "name": "Pueblos",
      "title": "Pueblos of the Southwest",
      "credit": "Dorothy Waugh",
      "alt": "A geometric view of adobe buildings in ochre and burgundy",
      "src": "media/prints/pueblos.webp",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "name": "Planetarium",
      "title": "Adler Planetarium",
      "credit": "Work Projects Administration Federal Art Project",
      "alt": "Yellow stars on a dark blue sky",
      "src": "media/prints/planetarium.webp",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "name": "Parks",
      "title": "Protect your parks",
      "credit": "Work Projects Administration Poster Collection",
      "alt": "A single green tree on a yellow field",
      "src": "media/prints/parks.webp",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "name": "Flowers",
      "title": "Let them grow",
      "credit": "Work Projects Administration Poster Collection",
      "alt": "Two tall flowering stems on purple",
      "src": "media/prints/grow.webp",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "name": "Plains",
      "title": "Plains farms need trees",
      "credit": "Work Projects Administration Poster Collection",
      "alt": "A farm beside strips of green fields",
      "src": "media/prints/plains.webp",
      "focusX": 0.5,
      "focusY": 0.5
    },
    {
      "name": "Hawks",
      "title": "Know your birds",
      "credit": "Work Projects Administration",
      "alt": "A hawk perched on a branch",
      "src": "media/prints/hawks.webp",
      "focusX": 0.5,
      "focusY": 0.5
    }
  ],
  "first": 7,
  "wrap": true,
  "showCredit": true,
  "serials": true,
  "fit": "original",
  "columns": 2,
  "rows": 3,
  "angle": 36,
  "pitch": 2,
  "depth": 0.34,
  "scale": 0.98,
  "fade": 0.16,
  "weight": 540,
  "swipe": 0.13,
  "duration": 0.57,
  "zoom": 1.65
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
  const limits={"scale":[0.65,1.08,0.01],"angle":[0,59,1],"first":[1,80,1],"columns":[1,4,1],"rows":[1,5,1],"pitch":[-12,12,1],"depth":[0,0.48,0.005],"fade":[0,0.38,0.01],"weight":[350,850,10],"swipe":[0.06,0.4,0.01],"duration":[0,1.5,0.01],"zoom":[1,3,0.05]}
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
  const host=element('div',root,'view-poster-archive')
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
    const items=values('items',80,1).map((v,i)=>({
     src:str(v?.src),name:str(v?.name)||str(v?.title)||number(i),title:str(v?.title)||str(v?.name)||number(i),
     credit:str(v?.credit),alt:str(v?.alt),focusX:focus(v?.focusX),focusY:focus(v?.focusY)
    }))
    const N=items.length,resolve=i=>o.wrap?mod(i,N):clamp(i,0,N-1)
    const hostVars={'--sheet':paper,'--sub':muted,'--active':accent,'--face':o.font,'--mono':o.captionFont,'--rule':mix(paper,ink,.18),'--shade':mix(paper,ink,.045)}
    for(const [k,v] of Object.entries(hostVars))host.style.setProperty(k,v)
    host.style.color=ink;host.setAttribute('role','region');setLabel(o.label)
    const live=element('span',host,'print-live')
    live.setAttribute('aria-live','polite');live.setAttribute('aria-atomic','true')
    let current=min(N-1,o.first-1),solo=false,browsing=false,drag=null,suppress=false
    let panX=.5,panY=.5
    let hover=-1,navHover='',tilt=0,layout=null,before=null,progress=1
    const hot=items.map(()=>0)
    function createButton(parent,label,fn,name='print-hit'){
     const b=element('button',parent,name)
     b.type='button'
     if(label)b.setAttribute('aria-label',label)
     on(b,'click',e=>{if(!suppress||e.detail===0)fn()})
     return b
    }
    const main=createButton(host,'',()=>choose(current,!solo))
    const targets=items.map((v,i)=>{
     const b=createButton(host,[number(i),v.title,v.credit,v.alt].filter(Boolean).join(', '),()=>choose(i,false))
     b.tabIndex=-1
     on(b,'pointerenter',e=>{if(e.pointerType==='mouse'){hover=i;request()}})
     on(b,'pointerleave',()=>{if(hover===i)hover=-1;request()})
     return b
    })
    const index=element('ol',host,'print-index')
    index.hidden=true;index.setAttribute('aria-label',o.label||defaults.label)
    const previous=createButton(host,o.previousLabel||defaults.previousLabel,()=>choose(current-1,solo,false))
    const toggle=createButton(host,'',()=>openList(!browsing))
    const next=createButton(host,o.nextLabel||defaults.nextLabel,()=>choose(current+1,solo,false))
    for(const [key,b] of Object.entries({previous,next,toggle})){
     on(b,'pointerenter',e=>{if(e.pointerType==='mouse'){navHover=key;request()}})
     on(b,'pointerleave',()=>{navHover='';request()})
    }
    const rows=[]
    function fillIndex(){
     if(rows.length)return
     for(const [i,v] of items.entries()){
      const li=element('li',index),b=createButton(li,'',()=>{choose(i,false,false);openList(false)},'')
      element('span',b).textContent=number(i)
      const image=element('img',b)
      image.alt='';image.loading='lazy';image.decoding='async';image.draggable=false
      if(v.src){on(image,'error',()=>image.removeAttribute('src'),{once:true});image.src=v.src}
      const text=element('span',b)
      text.textContent=v.title
      if(v.credit&&o.showCredit)element('small',text).textContent=v.credit
      if(v.alt)b.setAttribute('aria-label',[number(i),v.title,v.credit,v.alt].filter(Boolean).join(', '))
      rows.push(b)
     }
    }
    dispose(()=>{for(const image of index.querySelectorAll('img'))image.removeAttribute('src')})
    function announce(){
     host.style.touchAction=solo&&!browsing?'pinch-zoom':'pan-y pinch-zoom'
     main.style.cursor=solo?'zoom-out':'zoom-in'
     const v=items[current]
     const label=[number(current)+' / '+N,v.title,v.credit,v.alt].filter(Boolean).join(', ')
     live.textContent=label
     main.setAttribute('aria-label',[(solo?o.shrinkLabel:o.enlargeLabel),label].filter(Boolean).join(', '))
     main.setAttribute('aria-expanded',String(solo))
     previous.disabled=!o.wrap&&current===0;next.disabled=!o.wrap&&current===N-1
     toggle.setAttribute('aria-expanded',String(browsing))
     toggle.setAttribute('aria-label',browsing?o.returnLabel||defaults.returnLabel:o.indexLabel||defaults.indexLabel)
     for(const [i,b] of rows.entries()){
      b.tabIndex=i===current?0:-1
      if(i===current)b.setAttribute('aria-current','true')
      else b.removeAttribute('aria-current')
     }
     request()
    }
    announce()
    function focusRow(focus=true){
     const b=rows[current]
     if(!b||!browsing)return
     if(focus)b.focus({preventScroll:true})
     const top=b.offsetTop,end=top+b.offsetHeight
     if(top<index.scrollTop)index.scrollTop=top
     else if(end>index.scrollTop+index.clientHeight)index.scrollTop=end-index.clientHeight
    }
    function openList(open){
     if(open===browsing)return
     browsing=open;hover=-1;navHover=''
     if(open)fillIndex()
     index.hidden=!open
     before=null;progress=1
     announce()
     if(open)focusRow()
     else {main.hidden=false;main.focus({preventScroll:true})}
    }
    function choose(input,zoom=solo,focus=true){
     const i=resolve(input)
     if(i===current&&zoom===solo){if(focus&&!browsing)main.focus({preventScroll:true});return}
     const changed=i!==current
     before=layout;progress=reduced||browsing||!o.duration?1:0
     current=i;solo=zoom;panX=items[i].focusX;panY=items[i].focusY
     hover=-1
     announce()
     if(browsing)focusRow(focus)
     else if(focus)main.focus({preventScroll:true})
     if(changed)emit('archivechange',{index:i,item:{...items[i]}})
    }
    function release(){
     if(!drag)return
     const {id,b}=drag
     drag=null
     if(b.hasPointerCapture(id))b.releasePointerCapture(id)
     request()
    }
    dispose(release)
    on(host,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary||drag)return
     suppress=false
     if(browsing||[toggle,previous,next].includes(e.target))return
     const [x,y]=point(e)
     drag={x,y,id:e.pointerId,b:e.target,dx:0,panX,panY}
     e.target.setPointerCapture(e.pointerId)
    })
    on(host,'pointermove',e=>{
     if(e.pointerId!==drag?.id)return
     const [x,y]=point(e)
     drag.dx=x-drag.x
     if(hypot(drag.dx,y-drag.y)>8)suppress=true
     if(suppress&&solo&&layout){
      const area=layout.main
      panX=clamp(drag.panX-drag.dx/max(1,area.fullW-area.w))
      panY=clamp(drag.panY-(y-drag.y)/max(1,area.fullH-area.h))
     }
     if(suppress)request()
    })
    on(host,'pointerup',e=>{
     if(e.pointerId!==drag?.id)return
     const [x,y]=point(e),dx=x-drag.x,dy=y-drag.y
     release()
     if(!solo&&suppress&&abs(dx)>max(24,w*o.swipe,abs(dy)))choose(current+(dx<0?1:-1))
    })
    function cancelDrag(){
     if(!drag)return
     suppress=true;panX=drag.panX;panY=drag.panY;release()
    }
    for(const type of ['pointercancel','lostpointercapture'])on(host,type,e=>{if(e.pointerId===drag?.id)cancelDrag()})
    on(host,'keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey)return
     if(solo&&!browsing&&e.shiftKey&&e.key.startsWith('Arrow')){
      e.preventDefault()
      panX=clamp(panX+.1*((e.key==='ArrowRight')-(e.key==='ArrowLeft')))
      panY=clamp(panY+.1*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
      request();return
     }
     let i=current
     const step=max(1,layout?.capacity||1)
     switch(e.key){
      case 'ArrowLeft':case 'ArrowUp':i--;break
      case 'ArrowRight':case 'ArrowDown':i++;break
      case 'Home':i=0;break
      case 'End':i=N-1;break
      case 'PageUp':i=max(0,i-step);break
      case 'PageDown':i=min(N-1,i+step);break
      case 'Escape':
       if(!drag&&!browsing&&!solo)return
       e.preventDefault()
       if(drag)cancelDrag()
       else if(browsing)openList(false)
       else choose(current,false)
       return
      default:return
     }
     e.preventDefault();release();choose(i)
    })
    const box=(x,y,w,h)=>({x,y,w:max(1,w),h:max(1,h)})
    function aspect(i){
     const img=read(i).image
     return img?.naturalWidth&&img.naturalHeight?img.naturalWidth/img.naturalHeight:.72
    }
    const blend=(a,b,u)=>Object.fromEntries(['x','y','w','h','skew','fullW','fullH','cover','thumb'].map(k=>[k,lerp(a[k]??0,b[k]??0,u)]))
    function geometry(w,h){
     const phone=w<560||w/h<1.17
     const D=min(w,h),pad=clamp(D*.032,8,32)
     const bar=N===1?0:clamp(h*.085,43,66)
     const H=h-bar-pad*1.25,W=w-2*pad
     const caption=clamp(h*(phone?.178:.145),51,108)
     const frontW=solo||N===1?W:W*(phone?.50:.396)
     const frontH=H-caption
     const ratio=aspect(current)
     const zoom=solo||N===1
     const cropFront=o.fit==='cover'&&!zoom
     const imgW=cropFront?frontW:min(frontW,frontH*ratio)
     const imgH=cropFront?frontH:imgW/ratio
     const fullW=imgW*(solo?o.zoom:1),fullH=imgH*(solo?o.zoom:1)
     const sw=min(fullW,frontW),sh=min(fullH,frontH)
     const x=(w-sw)*.5,y=pad+max(0,(frontH-sh)*.5)
     const main={...box(x,y,sw,sh),fullW,fullH,cover:Number(cropFront),thumb:0}
     const footW=phone||zoom?W:frontW+min(35,frontW*.08)
     const foot=box((w-footW)*.5,pad+frontH,footW,caption)
     const wallW=(W-frontW)*.5-pad*.56
     const wallH=phone?frontH:H
     const cols=min(o.columns,max(1,floor(wallW/105)))
     const nr=min(o.rows,max(1,floor(wallH/(phone?77:100))))
     const capacity=nr*cols
     const count=min(N,2*capacity+1)
     const start=o.wrap?current-floor(count*.5):clamp(current-floor(count*.5),0,N-count)
     const records=range(count,j=>resolve(start+j)).filter(i=>i!==current)
     const left=records.slice(0,ceil(records.length*.5)),right=records.slice(left.length)
     const slots=new Map()
     // Project two matching walls. Columns with a larger u are deeper in the
     // archive. The derivative of the projection supplies each print's slant.
     function wall(sign,rows){
      if(!rows.length||zoom)return
      const depthAngle=clamp(o.angle+sign*tilt*24,0,66)*rad
      const d=sin(depthAngle)*o.depth*2.35
      const pitch=tan(o.pitch*rad)*sign
      const project=u=>u*(1+d)/(1+d*u)
      const columns=min(cols,ceil(rows.length/nr))
      const rowCount=min(nr,ceil(rows.length/columns))
      const mid=pad+wallH*.5
      const margin=abs(pitch)*wallW*.55
      const cellH=(wallH-2*margin)/rowCount
      for(let k=0;k<rows.length;k++){
       const i=rows[k],order=sign===1?rows.length-1-k:k
       const c=floor(order/rowCount),remaining=min(rowCount,rows.length-c*rowCount)
       const r=sign===1?remaining-1-order%rowCount:order%rowCount
       const u=(c+.5)/columns
       const f=1/(1+u*d)
       const L=wallW*project(c/columns),R=wallW*project((c+1)/columns)
       const cx=sign<0?pad+(L+R)*.5:w-pad-(L+R)*.5
       const rawY=(r+.5-remaining*.5)*cellH
       const cy=mid+rawY*f+pitch*((L+R)*.5-wallW*.5)
       const skew=clamp(sign*(rawY*d/(wallW*(1+d))-pitch),-.32,.32)
       const width=R-L-4,height=cellH*f-4
       const hit=box(cx-width*.5,cy-height*.5,width,height)
       const fs=clamp(min(width*.141,height*.101),11.75,18.5)
       const labelH=clamp(fs*1.78,19,37)
       const available=height-labelH
       const ratio=aspect(i)*cos(depthAngle*.81)
       const drawW=max(1,min(width*.84,available*.91/(1/ratio+abs(skew)))*min(1.055,o.scale))
       const drawH=drawW/ratio
       const frame={...box(cx-drawW*.5,cy-(drawH+labelH)*.5,drawW,drawH),skew,fullW:drawW,fullH:drawH,thumb:1}
       const ty=frame.y+frame.h+abs(skew)*drawW*.5+labelH*.49
       slots.set(i,{i,hit,frame,cx,ty,fs,seat:sign+'/'+c+'/'+r,depth:u,row:r,opacity:1-o.fade*u})
      }
     }
     wall(-1,left);wall(1,right)
     const barH=max(1,bar-3)
     const room=min(W,clamp(w*.34,263,410))
     const button=min(barH,max(44,room*.16))
     const yBar=h-bar
     const nav={
      previous:box((w-room)*.5,yBar,button,barH),
      next:box((w+room)*.5-button,yBar,button,barH),
      toggle:box(w*.5+2,yBar,room*.5-button-6,barH),
      count:box((w-room)*.5+button+2,yBar,room*.5-button-6,barH)
     }
     return {w,h,phone,bar,main,foot,slots,capacity,nav,current,solo}
    }
    function place(b,box){
     b.hidden=!box
     if(!box)return
     Object.assign(b.style,{left:box.x+'px',top:box.y+'px',width:box.w+'px',height:box.h+'px'})
    }
    function controls(g){
     if(N===1){
      host.setAttribute('role','img')
      host.setAttribute('aria-label',[items[0].title,items[0].credit,items[0].alt].filter(Boolean).join(', '))
      for(const b of [main,targets[0],previous,toggle,next])b.hidden=true
      return
     }
     const prior=index.style.height
     index.style.height=g.h-g.bar+'px'
     if(browsing&&prior!==index.style.height)focusRow(false)
     place(main,!browsing&&g.main)
     place(previous,g.nav.previous);place(toggle,g.nav.toggle);place(next,g.nav.next)
     targets.forEach((b,i)=>place(b,!browsing&&g.slots.get(i)?.hit))
    }
    function poster(i,p,opacity=1){
     const {x,y,w:W,h:H,skew=0}=p,v=items[i]
     const {image,ready}=read(i)
     ctx.save();ctx.globalAlpha*=opacity
     ctx.transform(1,skew,0,1,x,y-skew*W*.5)
     ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip()
     if(ready()){
      const fullW=p.fullW||W,fullH=p.fullH||H
      if(p.cover>.5)show(image,0,0,W,H,'cover',v.focusX,v.focusY)
      else ctx.drawImage(image,(W-fullW)*panX,(H-fullH)*panY,fullW,fullH)
     }else{
      rect(0,0,W,H,mix(paper,ink,.105))
      if(!image||image.complete&&!image.naturalWidth){
       if(p.thumb>.5)cap(number(i),W*.5,H*.5,min(W,H)*.31,muted)
       else txt(o.unavailable,W*.5,H*.5,clamp(W*.095,12,22),muted,500,'center',W*.9)
      }
     }
     ctx.restore()
    }
    function placeLabel(s,alpha){
     const {i,cx,ty,fs,hit}=s
     const tone=hover===i?accent:ink
     const serialSize=clamp(fs*.68,10,14)
     const code=number(i)
     const cw=width(code,serialSize,500,o.captionFont,.012)+clamp(fs*.44,5,9)
     const codeW=o.serials&&hit.w>102&&cw<hit.w*.32?cw:0
     const fit=fitLabel(items[i].name,fs,hit.w-codeW-3,o.weight,11.75)
     const labelW=width(fit.text,fit.size,o.weight,o.font,fit.track)
     const start=cx-.5*(labelW+codeW)
     ctx.save();ctx.globalAlpha*=alpha
     if(codeW)cap(code,start,ty,serialSize,muted,'left',cw)
     txt(fit.text,start+codeW,ty,fit.size,tone,o.weight,'left',hit.w-codeW,o.font,fit.track)
     ctx.restore()
    }
    function walls(g,alpha,skip=[]){
     if(alpha<.001)return
     for(const [i,s] of g.slots){
      if(skip.includes(i))continue
      const p=s.frame
      const y=p.y-hot[i]*min(5,p.h*.04)
      poster(i,{...p,y},alpha*lerp(s.opacity,1,hot[i]))
      placeLabel(s,alpha)
     }
    }
    function caption(g,alpha){
     const {foot:b,current:i}=g,item=items[i]
     const X=b.x+b.w*.5,W=b.w-4
     const showCredit=o.showCredit&&item.credit
     const size=clamp(min(b.h*.35,W*.088),18,39)
     const fit=fitLabel(item.title,size,W,o.weight,size*.78,-.035)
     const two=fit.text!==item.title
     ctx.save();ctx.globalAlpha*=alpha
     let base=b.y+b.h*(showCredit?.38:.5)
     if(two){
      const n=clamp(min(b.h*(showCredit?.255:.35),size),14,34)
      const head=short(item.title,n,W,o.weight,o.font,-.035)
      const prefix=head.endsWith('…')?head.slice(0,-1):head
      const space=prefix.lastIndexOf(' ')
      const cut=head===item.title?head.length:space>prefix.length*.54?space:prefix.length
      const lines=[item.title.slice(0,cut).trim(),item.title.slice(cut).trim()].filter(Boolean)
      const lift=lines.length>1?n*.525:0
      lines.forEach((s,j)=>txt(short(s,n,W,o.weight,o.font,-.035),X,base-lift+j*n*1.05,n,ink,o.weight,'center',W,o.font,-.035))
     }else txt(fit.text,X,base,fit.size,ink,o.weight,'center',W,o.font,fit.track)
     if(showCredit){
      const n=clamp(b.h*.176,11.5,18)
      txt(short(item.credit,n,W,450),X,b.y+b.h*(two?.813:.739),n,muted,450,'center',W)
     }
     ctx.restore()
    }
    function navigation(g){
     if(N===1)return
     const {nav}=g,cy=nav.count.y+nav.count.h*.5
     for(const [name,sign,b] of [['previous',-1,previous],['next',1,next]]){
      const hit=nav[name],x=hit.x+hit.w*.5
      const a=clamp(hit.w*.23,8,15)
      const color=b.disabled?mix(paper,ink,.28):navHover===name?accent:ink
      line(x-sign*a,cy,x+sign*a,cy,color,1.7)
      poly([[x+sign*a*.38,cy-a*.63],[x+sign*a,cy],[x+sign*a*.38,cy+a*.63]],'',color,1.7)
     }
     const size=clamp(nav.count.h*.316,13.5,18)
     const count=number(before&&progress<.5?before.current:current)+' / '+String(N).padStart(2,'0')
     cap(count,nav.count.x+nav.count.w*.5,cy,size,ink,'center',nav.count.w-2)
     const label=toggle.getAttribute('aria-label'),x=nav.toggle.x+nav.toggle.w*.5
     const fit=fitLabel(label,size*1.1,nav.toggle.w-4,525,12)
     const tone=navHover==='toggle'?ink:accent
     txt(fit.text,x,cy,fit.size,tone,525,'center',nav.toggle.w-4,o.font,fit.track)
     const a=min(nav.toggle.w-4,width(fit.text,fit.size,525,o.font,fit.track))*.5
     line(x-a,cy+fit.size*.68,x+a,cy+fit.size*.68,tone,1)
    }
    const ease=u=>u*u*u*(10-15*u+6*u*u)
    function transition(old,g,t){
     const a=old.current,b=g.current
     if(a===b){
      if(g.solo)walls(old,1-smooth(0,.39,t))
      else walls(g,smooth(.56,1,t))
      poster(b,blend(old.main,g.main,ease(t)))
      caption(g,1)
      return
     }
     const from=old.slots.get(b),to=g.slots.get(a)
     const out=ease(clamp(t/.85)),incoming=ease(clamp((t-.13)/.87))
     const start=to?blend(old.main,to.frame,out):old.main
     const finish=from?blend(from.frame,g.main,incoming):g.main
     const seats=new Map([...old.slots.values()].map(s=>[s.seat,s]))
     // Recede one seat at a time. A seat carries only one label while
     // the foreground prints trade places, even if a jump spans several rows.
     for(const s of g.slots.values()){
      const prev=seats.get(s.seat)
      if(!prev)continue
      const half=.44-s.depth*.102-s.row*.022
      const p=smooth(.48-half,.48+half,t)
      const slot=p<.5?prev:s
      if(p<.5?prev.i===b:s.i===a)continue
      const ebb=sin(p*PI),depth=1-ebb*.21
      const v=slot.frame
      const W=v.w*depth,H=v.h*depth
      const y=v.y+v.h*.5
      const x=slot.cx+(g.w*.5-slot.cx)*ebb*.026
      const frame={...v,x:x-W*.5,y:y-H*.5,w:W,h:H,fullW:W,fullH:H}
      poster(slot.i,frame,slot.opacity*(1-ebb*.58))
      const clear=f=>{
       const skewH=abs(f.skew||0)*f.w*.5+3
       return slot.ty+slot.fs<f.y-skewH||slot.ty-slot.fs>f.y+f.h+skewH||slot.hit.x>f.x+f.w||slot.hit.x+slot.hit.w<f.x
      }
      if(clear(start)&&clear(finish))placeLabel(slot,1-ebb*.7)
     }
     poster(a,start,to?lerp(1,to.opacity,out):1-smooth(0,.51,t))
     poster(b,finish,from?lerp(from.opacity,1,incoming):smooth(.38,1,t))
     if(from)placeLabel(from,1-smooth(0,.13,t))
     if(to)placeLabel(to,smooth(.87,1,t))
     caption(t<.5?old:g,1-.6*sin(t*PI))
    }
    return(w,h,t,dt)=>{
     if(!before||reduced||!o.duration||before.w!==w||before.h!==h)progress=1
     else progress=clamp(progress+dt/o.duration)
     if(progress<1)animate()
     else before=null
     const aim=drag&&suppress&&!solo?clamp(drag.dx/max(w*o.swipe,24),-1,1):0
     tilt=lerp(tilt,aim,reduced?1:1-exp(-max(.012,dt)*16))
     if(abs(tilt-aim)>.005)animate()
     for(let i=0;i<N;i++){
      const n=Number(i===hover)
      hot[i]=lerp(hot[i],n,reduced?1:1-exp(-max(.012,dt)*18))
      if(abs(hot[i]-n)>.005)animate()
     }
     layout=geometry(w,h)
     controls(layout)
     rect(0,0,w,h,paper)
     if(!browsing){
      if(before)transition(before,layout,progress)
      else {walls(layout,1);poster(current,layout.main);caption(layout,1)}
     }
     navigation(layout)
    }
  }
}
