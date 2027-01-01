// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "total": 120,
  "count": 84,
  "known": true,
  "product": "Cameras",
  "label": "Reserved",
  "remaining": "Available",
  "view": "Count",
  "locale": "en-US",
  "firstImage": "media/turntable/camera-view-33.webp",
  "secondImage": "media/turntable/camera-view-21.webp",
  "firstTilt": 11,
  "secondTilt": -13,
  "imageSize": 1.04,
  "shadow": 0.19,
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"Inter Tight\", Arial, sans-serif",
  "weight": 648,
  "paper": "#f7f2e7",
  "ink": "#1a1b19",
  "accent": "#ce3512",
  "track": "#ded9ce",
  "duration": 0.48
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
  const limits={"total":[0,999999999,1],"count":[0,999999999,1],"firstTilt":[-40,40,1],"secondTilt":[-40,40,1],"imageSize":[0.55,1.08,0.005],"shadow":[0,0.5,0.005],"weight":[350,850,1],"duration":[0,1.5,0.01]}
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
  const host=element('div',root,'view-product-availability')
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
    const {txt,width,rect,line}=lettering(ctx,o)
    const fg=o.ink,accent=o.accent,paper=o.paper
    for(const f of new Set([o.font,o.captionFont]))try{doc.fonts?.load('600 18px '+f).then(request,()=>{})}catch{}
    const amount=key=>{
     if(Object.hasOwn(options,key)){
       const raw=options[key]
       if(raw==null||raw===''||!Number.isFinite(+raw)||+raw<0)return null
     }
     return o[key]
    }
    const total=amount('total'),count=o.known?amount('count'):null
    const valid=total>0&&count!=null
    const canSwitch=valid&&count<=total&&!!o.remaining.trim()
    const makeFormat=opts=>{
     try{return new Intl.NumberFormat(o.locale,opts)}catch{return new Intl.NumberFormat('en-US',opts)}
    }
    const integer=makeFormat({maximumFractionDigits:0})
    const percent=makeFormat({style:'percent',maximumFractionDigits:1})
    const number=v=>v==null?'—':integer.format(v)
    const of=mode=>mode?total-count:count
    const label=mode=>mode?o.remaining:o.label
    const format=v=>valid?percent.format(v/total):'—'
    let target=canSwitch&&o.view==='Remaining',from=of(target),shown=from
    let phase=1,enter=0,aimX=0,aimY=0,dx=0,dy=0
    host.style.color=fg
    host.setAttribute('role','group')
    host.setAttribute('aria-label',o.product)
    const meter=element('div',host,'reading')
    const toggle=canSwitch?element('button',host,'switch'):null
    function announce(){
     const v=of(target),text=[number(total)+' '+o.product,number(v)+' '+label(target),format(v)].join(', ')
     meter.textContent=text
     meter.setAttribute('aria-label',text)
     if(valid&&count<=total){
       meter.setAttribute('role','meter')
       meter.setAttribute('aria-valuemin','0')
       meter.setAttribute('aria-valuemax',String(total))
       meter.setAttribute('aria-valuenow',String(v))
       meter.setAttribute('aria-valuetext',text)
     }
     if(toggle){
       toggle.setAttribute('aria-label',o.product+' · '+label(!target)+' · '+number(of(!target)))
       toggle.setAttribute('aria-description',text)
     }
    }
    if(toggle){
     toggle.type='button'
     on(toggle,'click',()=>{
       from=shown;target=!target;phase=0
       announce();request()
     })
    }
    announce()
    on(host,'pointermove',ev=>{
     if(reduced||o.duration===0||ev.pointerType!=='mouse')return
     const [x,y]=point(ev)
     aimX=clamp(x/w)-.5;aimY=clamp(y/h)-.5;request()
    })
    for(const event of ['pointerleave','pointercancel'])on(host,event,()=>{aimX=aimY=0;request()})
    function load(src){
     if(!src)return null
     const img=element('img')
     img.decoding='async'
     if(/^https?:\/\//i.test(src))img.crossOrigin='anonymous'
     on(img,'load',request)
     on(img,'error',request)
     dispose(()=>img.removeAttribute('src'))
     img.src=src
     return img
    }
    const first=load(o.firstImage),second=load(o.secondImage)
    const boxes=new WeakMap()
    function bounds(img){
     if(boxes.has(img))return boxes.get(img)
     const {naturalWidth:w,naturalHeight:h}=img
     const m=min(1,300/max(w,h)),cols=max(1,round(w*m)),rows=max(1,round(h*m))
     const layer=element('canvas');layer.width=cols;layer.height=rows
     let crop=[0,0,w,h]
     try{
       const g=layer.getContext('2d')
       g.drawImage(img,0,0,cols,rows)
       const pixels=g.getImageData(0,0,cols,rows).data
       let x0=cols,y0=rows,x1=-1,y1=-1
       for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
         if(pixels[(j*cols+i)*4+3]<8)continue
         x0=min(x0,i);x1=max(x1,i);y0=min(y0,j);y1=max(y1,j)
       }
       if(x1>x0&&y1>y0)crop=[x0*w/cols,y0*h/rows,(x1-x0+1)*w/cols,(y1-y0+1)*h/rows]
     }catch{}
     layer.width=layer.height=1
     boxes.set(img,crop)
     return crop
    }
    function cutout(img,x,y,w,h,angle,sign,scale,dist){
     if(!(img?.naturalWidth&&img.naturalHeight))return
     const a=(angle+sign*dx*6+dist*8)*rad
     const m=abs(cos(a)),n=abs(sin(a))
     const [ix,iy,iw,ih]=bounds(img)
     const fit=min(w/(m*iw+n*ih),h/(n*iw+m*ih))*min(.98,scale*.91)
     ctx.save()
     ctx.translate(x+sign*(dx*w*.068+dist*w*.12),y+sign*(dy*h*.10+dist*h*.12))
     ctx.rotate(a)
     ctx.globalAlpha=clamp(1-dist)
     if(o.shadow){
       ctx.shadowColor=rgba(fg,o.shadow)
       ctx.shadowBlur=min(w,h)*.085*ratio
       ctx.shadowOffsetX=sign*min(w,h)*.012*ratio
       ctx.shadowOffsetY=min(w,h)*.067*ratio
     }
     ctx.drawImage(img,ix,iy,iw,ih,-iw*fit*.5,-ih*fit*.5,iw*fit,ih*fit)
     ctx.restore()
    }
    function fitted(text,maxWidth,size,font,weight,tracking){
     return min(size,size*maxWidth/max(1,width(text,size,weight,font,tracking)))
    }
    return (w,h,t,dt)=>{
     const still=reduced||o.duration===0
     const step=still?1:dt/o.duration
     enter=clamp(enter+step);phase=clamp(phase+step)
     const ease=still?1:1-exp(-dt/.115)
     dx=lerp(dx,still?0:aimX,ease);dy=lerp(dy,still?0:aimY,ease)
     if(enter<1||phase<1||!still&&abs(dx-aimX)+abs(dy-aimY)>.0005)animate()
     const destination=of(target)
     shown=destination==null?null:round(lerp(from,destination,smooth(0,1,phase)))
     const progress=valid?clamp(shown/total):0
     const W=min(w,h*1.72),H=min(h,w*.86)
     const cx=w*.5,cy=h*.5
     const X=k=>cx+W*(k-.5),Y=k=>cy+H*(k-.5)
     const condensed=W/H<1.27
     const unit=condensed?.235:.205
     const gap=W*.019
     const top=Y(condensed?.263:.266),bottom=Y(condensed?.548:.574)
     const maxSize=min(H*.35,W*.245)
     const right=X(condensed?.515:.516)
     const current=number(shown),full=number(total)
     const maxDigit=(s,k)=>fitted(s,W*k,maxSize,o.font,o.weight,-.048)
     const lower=[number(count),canSwitch?number(total-count):'',current]
     const digitSize=min(maxDigit(full,.371),...lower.map(s=>maxDigit(s,.259)))
     const lowerWidth=max(...lower.map(s=>width(s,digitSize,o.weight,o.font,-.048)))
     const labelSize=min(W*.059,H*.082)
     const upperSize=fitted(o.product,W*unit,labelSize,o.captionFont,585,-.038)
     const lowerSize=min(upperSize*1.12,...[o.label,canSwitch?o.remaining:''].map(s=>fitted(s,W*(unit+.057),labelSize,o.captionFont,585,-.038)))
     const productEnd=right+gap+width(o.product,upperSize,585,o.captionFont,-.038)
     const lowerStart=right-lowerWidth
     const rise=pow(1-enter,3),kick=sin(phase*PI)
     const adjust=o.imageSize*(1+.024*kick)
     rect(0,0,w,h,paper)
     const endA=X(.989),startA=max(productEnd+W*.008,X(.69)),endB=min(lowerStart-W*.004,X(.32)),startB=X(.011)
     cutout(first,(startA+endA)*.5,top-H*.023,endA-startA,H*.457,o.firstTilt,1,adjust,rise)
     cutout(second,(startB+endB)*.5,bottom+H*.045,endB-startB,H*.431,o.secondTilt,-1,adjust,rise)
     for(let i=0;i<2;i++){
       const text=i?current:full,caption=i?label(target):o.product
       const y=i?bottom:top
       const s=i?lowerSize:upperSize
       const color=i?accent:fg
       const size=(i?min(digitSize,maxDigit(text,.26)):digitSize)*(text==='—'?.66:1)
       const baseline=y-min(size*.195,H*.057)
       txt(text,right,y,size,color,o.weight,'right',W*(i?.261:.372),o.font,-.048)
       txt(caption,right+gap,baseline,s,color,585,'left',W*(unit+(i?.057:0)),o.captionFont,-.038)
       if(i&&toggle){
         const x=right+gap+width(caption,s,585,o.captionFont,-.038)+gap*.78,y=baseline
         const length=max(14,labelSize*.69),weight=max(1.3,length*.069),head=length*.193
         for(const side of [-1,1]){
           const a=x+(side>0?length:0),b=x+(side<0?length:0),Y=y-side*length*.109
           line(a,Y,b,Y,color,weight)
           line(a,Y,a-side*head,Y-side*head,color,weight)
         }
       }
     }
     const y=Y(condensed?.822:.854),length=W*(condensed?.61:.514)
     const l=cx-length*.5,p=l+length*progress
     const height=min(H*.031,W*.026)
     rect(l,y-height*.5,length,height,o.track,height*.5)
     if(valid){
       rect(l,y-height*.5,p-l,height,accent,height*.5)
       const marker=format(shown),font=clamp(min(W*.033,H*.042),12,33)
       const mh=font*1.95,mw=min(W*.269,width(marker,font,640,o.captionFont,-.025)+font*1.24)
       rect(p-mw*.5,y-mh*.5,mw,mh,accent,mh*.5)
       txt(marker,p,y,font,paper,640,'center',mw-font*.89,o.captionFont,-.025)
     }
    }
  }
}
