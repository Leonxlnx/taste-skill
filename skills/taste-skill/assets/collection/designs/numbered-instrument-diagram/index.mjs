// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#0d100f",
  "ink": "#f1f0eb",
  "colors": [
    "#ffd844",
    "#ff8657",
    "#9ba6a1",
    "#1c2523"
  ],
  "src": "",
  "selected": 2,
  "panelName": "Loop console",
  "stroke": 1.55,
  "dot": 0.038,
  "markers": [
    {
      "x": 0.189,
      "y": 0.192,
      "label": "Input gain",
      "note": "Trim the input before recording. The row of lights tracks the loudest sample.",
      "tone": 1
    },
    {
      "x": 0.674,
      "y": 0.191,
      "label": "Loop window",
      "note": "Move the two handles to choose the part that repeats. The highlighted portion is audible.",
      "tone": 0
    },
    {
      "x": 0.32,
      "y": 0.593,
      "label": "Sample bank",
      "note": "Hold a pad to audition its sound. A second tap keeps the selection active.",
      "tone": 0
    },
    {
      "x": 0.709,
      "y": 0.545,
      "label": "Channel level",
      "note": "Balance the new layer with the original while they play together.",
      "tone": 1
    },
    {
      "x": 0.859,
      "y": 0.826,
      "label": "Cue output",
      "note": "Listen to the selected channel independently of the mix.",
      "tone": 0
    }
  ],
  "controls": true,
  "legend": true,
  "weight": 567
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
  const limits={"stroke":[0.6,3,0.1],"selected":[1,15,1],"dot":[0.02,0.06,0.001],"weight":[340,800,1]}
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
  const host=element('div',root,'view-numbered-instrument-diagram')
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
     if(typeof o.resolveImage==='function'){
       const shot=o.resolveImage(src)
       if(shot?.naturalWidth&&shot.naturalHeight&&(shot.nodeName==='CANVAS'||shot.nodeName==='IMG')){
         imageCache.set(src,shot)
         return shot
       }
     }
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
    const markers=values('markers',15),image=load(o.src)
    let hits=[]
    const current=o.controls?cursor(markers.length,o.selected-1,(x,y)=>hits.findIndex(h=>hypot(x-h.x,y-h.y)<h.r),i=>markers[i].label+'. '+markers[i].note,{
     name:o.panelName,click:true,changed:index=>root.dispatchEvent(new win.CustomEvent('product:part',{detail:{index}}))
    }):(()=>{
     let active=clamp(round(o.selected)-1,0,markers.length-1)
     const announcePart=()=>description(o.panelName+'. '+markers[active].label+'. '+markers[active].note)
     announcePart()
     return Object.assign(()=>active,{jump:i=>{active=clamp(round(i),0,markers.length-1);announcePart();request()}})
    })()
    on(root,'product:seek',e=>{
     const i=e.detail?.index
     if(e.target===root&&Number.isFinite(i))current.jump(i)
    })
    function consolePlate(){
     const dark=paper,steel=c(2),shell=c(3),light=o.ink
     const weight=o.stroke
     rect(1,1,998,626,dark,54,steel,weight)
     ctx.save();ctx.beginPath();ctx.roundRect(1,1,998,626,54);ctx.clip()
     rect(0,0,1000,229,light);ctx.restore()
     rect(60,47,266,141,'',17,steel,1.66)
     for(let i=0;i<2;i++){
        const x=127+i*123
        circle(ctx,x,113,46,dark)
        arc(x,113,52,2.4,6.9,dark,1.5)
        line(x-19,87,x-29,75,light,4.6)
     }
     for(let i=0;i<11;i++)rect(81+20.5*i,163,14,5,i<7?dark:steel)
     rect(370,47,570,141,dark,17)
     rect(391,66,526,103,shell,4)
     rect(553,66,204,103,rgba(c(0),.132))
     for(let i=0;i<127;i++){
        const a=397+i*4.04,b=117,hh=1+abs(sin(i*.23)*cos(i*.165)*cos(i/21))*44
        line(a,b-hh,a,b+hh,a>551&&a<755?light:steel,2.24)
     }
     for(let x of [553,757]){
       rect(x-1,64,2,106,c(0));rect(x-5,64,11,11,c(0),2)
     }
     for(let row=0;row<4;row++)for(let j=0;j<4;j++){
       const x=59+j*128,y=264+81*row,hit=[1,4,6,9,13,14].includes(row*4+j)
       rect(x,y,112,65,hit?shell:dark,10,hit?light:steel,weight)
       if(hit)circle(ctx,x+17,y+17,3.8,c(0))
       cap((row*4+j+1).toString().padStart(2,'0'),x+92,y+48,13.7,steel)
     }
     rect(604,264,188,308,'',14,steel,weight)
     for(let i=0;i<2;i++){
        const x=664+i*84
        line(x,300,x,536,steel,weight*3.1)
        for(let s=0;s<21;s++)line(x-27,300+11.8*s,x-(s%5?21:15),300+11.8*s,steel,weight*.67)
        const y=i?461:351
        rect(x-23,y,46,43,shell,6,steel,weight)
        line(x-22,y+21,x+22,y+21,light,weight*2.15)
     }
     for(let i=0;i<3;i++){
        const x=882,y=318+i*100
        arc(x,y,43,0,tau,steel,weight)
        arc(x,y,38,0,tau,steel,weight*.75)
        arc(x,y,24,0,tau,light,weight)
        circle(ctx,x,y,13,shell)
     }
     for(let x of [32,968])for(let y of [269,552]){
        arc(x,y,6,0,tau,steel,weight*.62);line(x-3,y,x+3,y,steel,weight*.93)
     }
    }
    return (w,h)=>{
     const compact=w<645||h>w*.783,iw=image?.naturalWidth/1000,aspect=iw?image.naturalHeight/image.naturalWidth:.628
     const W=o.legend?min(w*(compact?.893:.568),h*(compact?.519:.758)/aspect):min(w*.975,h*.975/aspect)
     const H=W*aspect,ox=(compact||!o.legend?w*.5:w*.328)-W*.5,oy=h*(compact&&o.legend?.313:.5)-H*.5
     rect(0,0,w,h,paper)
     if(o.src&&!iw)return
     if(iw)show(image,ox,oy,W,H,'contain')
     else{ctx.save();ctx.translate(ox,oy);ctx.scale(W/1000,W/1000);consolePlate();ctx.restore()}
     const active=current(),m=markers[active],R=max(min(W*o.dot,h*.056),min(10,w*.027))
     hits=markers.map((p,i)=>{
       const x=ox+W*clamp(num(p.x)),y=oy+H*clamp(num(p.y)),ink=c(round(num(p.tone)))
       circle(ctx,x,y,R+1.9,paper)
       if(active===i){arc(x,y,R*1.237,0,tau,paper,R*.612);arc(x,y,R*1.334,0,tau,ink,R*.132)}
       circle(ctx,x,y,R,ink)
       txt(i+1,x,y,R*1.13,paper,o.weight,'center',R*1.45)
       return {x,y,r:max(18,R*1.276)}
     })
     if(!o.legend)return
     const x=w*(compact?.071:.681),y=h*(compact?.667:.322),span=w*(compact?.858:.272)
     const fs=min(w*(compact?.046:.019),h*.0474)
     cap(String(active+1).padStart(2,'0')+'  /  '+String(markers.length).padStart(2,'0'),x,y,fs*.73,c(round(num(m.tone))),'left')
     txt(m.label,x,y+fs*1.848,fs*1.656,o.ink,o.weight,'left',span)
     const note=String(m.note||'').trim().split(/\s+/)
     const wrap=size=>{
        let text='',a=[]
        for(const word of note){
          const next=text?text+' '+word:word
          if(text&&width(next,size,435)>span){a.push(text);text=word}
          else text=next
        }
        return a.concat(text)
     }
     let q=fs,lines=wrap(q)
     while(lines.length*q*1.31>h*.961-y-fs*2.94&&q>fs*.48){q*=.936;lines=wrap(q)}
     lines.forEach((s,i)=>txt(s,x,y+fs*3.63+i*q*1.31,q,rgba(o.ink,.837),435,'left',span))
    }
  }
}
