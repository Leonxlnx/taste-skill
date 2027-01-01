// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Portrait and paintings by Vincent van Gogh",
  "paper": "#fffefb",
  "transparent": false,
  "master": "self",
  "layout": "Studio",
  "scale": 0.965,
  "portraitWidth": 608,
  "eyesX": 385,
  "eyesY": 238,
  "angle": 0,
  "colors": [
    "#122630",
    "#f1e7cc",
    "#184367",
    "#8b442b",
    "#edbd46"
  ],
  "ink": 0.821,
  "screen": 3.85,
  "stipple": 0.57,
  "originalScale": 0.944,
  "items": [
    {
      "key": "self",
      "src": "media/museum/m436532.webp",
      "title": "Self-Portrait with a Straw Hat",
      "year": "1887",
      "artist": "Vincent van Gogh",
      "credit": "The Metropolitan Museum of Art, 67.187.70a, CC0",
      "kind": "Portrait",
      "leftEyeX": 0.345,
      "leftEyeY": 0.395,
      "rightEyeX": 0.526,
      "rightEyeY": 0.404,
      "x": 120,
      "y": -65,
      "width": 608
    },
    {
      "key": "field",
      "src": "media/museum/m436535.webp",
      "title": "Wheat Field with Cypresses",
      "year": "1889",
      "artist": "Vincent van Gogh",
      "credit": "The Metropolitan Museum of Art, 1993.132, CC0",
      "kind": "Painting",
      "leftEyeX": 0.345,
      "leftEyeY": 0.395,
      "rightEyeX": 0.526,
      "rightEyeY": 0.404,
      "x": -3,
      "y": -36,
      "width": 850
    },
    {
      "key": "iris",
      "src": "media/museum/m436528.webp",
      "title": "Irises",
      "year": "1890",
      "artist": "Vincent van Gogh",
      "credit": "The Metropolitan Museum of Art, 58.187, CC0",
      "kind": "Painting",
      "leftEyeX": 0.345,
      "leftEyeY": 0.395,
      "rightEyeX": 0.526,
      "rightEyeY": 0.404,
      "x": -35,
      "y": 27,
      "width": 704
    },
    {
      "key": "sunflower",
      "src": "media/museum/m436524.webp",
      "title": "Sunflowers",
      "year": "1887",
      "artist": "Vincent van Gogh",
      "credit": "The Metropolitan Museum of Art, 49.41, CC0",
      "kind": "Painting",
      "leftEyeX": 0.345,
      "leftEyeY": 0.395,
      "rightEyeX": 0.526,
      "rightEyeY": 0.404,
      "x": 3,
      "y": 229,
      "width": 478
    }
  ],
  "regions": [
    {
      "work": "field",
      "x": 105,
      "y": 45,
      "width": 577,
      "height": 385,
      "finish": "Natural",
      "shiftX": -32,
      "shiftY": 14
    },
    {
      "work": "field",
      "x": 552,
      "y": 10,
      "width": 143,
      "height": 146,
      "finish": "Natural",
      "shiftX": -33,
      "shiftY": 37
    },
    {
      "work": "field",
      "x": 552,
      "y": 46,
      "width": 233,
      "height": 301,
      "finish": "Natural",
      "shiftX": -1,
      "shiftY": 18
    },
    {
      "work": "field",
      "x": 434,
      "y": 315,
      "width": 226,
      "height": 183,
      "finish": "Natural",
      "shiftX": 49,
      "shiftY": -15
    },
    {
      "work": "iris",
      "x": 55,
      "y": 103,
      "width": 214,
      "height": 349,
      "finish": "Natural",
      "shiftX": -14,
      "shiftY": 32
    },
    {
      "work": "iris",
      "x": 10,
      "y": 191,
      "width": 187,
      "height": 190,
      "finish": "Natural",
      "shiftX": 8,
      "shiftY": 44
    },
    {
      "work": "sunflower",
      "x": 55,
      "y": 335,
      "width": 227,
      "height": 163,
      "finish": "Natural",
      "shiftX": 36,
      "shiftY": -24
    },
    {
      "work": "self",
      "x": 229,
      "y": 45,
      "width": 360,
      "height": 453,
      "finish": "Natural",
      "shiftX": 0,
      "shiftY": 0
    },
    {
      "work": "self",
      "x": 151,
      "y": 105,
      "width": 182,
      "height": 117,
      "finish": "Natural",
      "shiftX": -16,
      "shiftY": 15
    },
    {
      "work": "self",
      "x": 494,
      "y": 45,
      "width": 143,
      "height": 156,
      "finish": "Natural",
      "shiftX": 18,
      "shiftY": 0
    },
    {
      "work": "self",
      "x": 348,
      "y": 10,
      "width": 204,
      "height": 120,
      "finish": "Ochre",
      "shiftX": 36,
      "shiftY": 11
    },
    {
      "work": "self",
      "x": 229,
      "y": 294,
      "width": 110,
      "height": 204,
      "finish": "Proof",
      "shiftX": 0,
      "shiftY": -32
    },
    {
      "work": "self",
      "x": 297,
      "y": 372,
      "width": 118,
      "height": 126,
      "finish": "Proof",
      "shiftX": 34,
      "shiftY": -31
    },
    {
      "work": "self",
      "x": 512,
      "y": 242,
      "width": 112,
      "height": 96,
      "finish": "Indigo",
      "shiftX": 15,
      "shiftY": -95
    },
    {
      "work": "self",
      "x": 498,
      "y": 379,
      "width": 134,
      "height": 119,
      "finish": "Natural",
      "shiftX": 23,
      "shiftY": -16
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
  const limits={"scale":[0.6,1.08,0.005],"angle":[-17,17,0.25],"portraitWidth":[440,803,1],"eyesX":[283,499,1],"eyesY":[161,321,1],"ink":[0,1,0.002],"screen":[2.15,10.5,0.05],"stipple":[0,1,0.02],"originalScale":[0.72,1,0.005]}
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
  const host=element('div',root,'view-a-portrait-pieced-together-from-related-works')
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

    const collection=values('items',16).map((w,i)=>({...w,id:i,image:load(w.src),editions:new Map()}))
    const byKey=new Map(collection.map(w=>[w.key,w]))
    const master=byKey.get(o.master)||collection.find(w=>w.kind==='Portrait')||collection[0]
    const blocks=values('regions',48).map(p=>{
     const work=byKey.get(p.work)||master
     const offset=Number(o.layout==='Alternate')
     const left=num(p.x)+num(p.shiftX)*offset,top=num(p.y)+num(p.shiftY)*offset
     const width=clamp(num(p.width,1),1,1600),height=clamp(num(p.height,1),1,1020)
     const finish=p.finish||'Natural'
     return {work,left,top,width,height,finish}
    })
    const span={x:0,y:0,k:1}
    let active=-1
    const attribution=work=>[work.title,work.year,work.artist,work.credit].filter(Boolean).join(', ')
    host.tabIndex=0;host.setAttribute('role','button')
    host.setAttribute('aria-keyshortcuts','Enter Space ArrowRight ArrowLeft Home End Escape')
    function setWork(id){
     active=id
     host.setAttribute('aria-pressed',String(id>=0))
     host.setAttribute('aria-label',id<0?o.label+'. Select a fragment to inspect its original.':attribution(collection[id])+'. Select to return to the portrait.')
     host.setAttribute('aria-description',id<0?collection.map(attribution).join('. '):'Use the arrow keys to view another painting or Escape to return.')
     request()
    }
    setWork(-1)
    function at(px,py){
     const x=(px-span.x)/span.k,y=(py-span.y)/span.k
     for(let i=blocks.length-1;i>=0;i--){
      const p=blocks[i]
      if(x>=p.left&&x<=p.left+p.width&&y>=p.top&&y<=p.top+p.height)return p.work.id
     }
     return -1
    }
    on(host,'pointermove',e=>{
     host.style.cursor=active>=0||at(...point(e))>=0?'pointer':'default'
    })
    on(host,'click',e=>{
     const id=active>=0?-1:e.detail?at(...point(e)):master.id
     setWork(id)
    })
    on(host,'keydown',e=>{
     const n=collection.length
     switch(e.key){
     case ' ':case 'Enter':setWork(active<0?master.id:-1);break
     case 'ArrowRight':setWork(mod(active+1,n));break
     case 'ArrowLeft':setWork(active<0?n-1:mod(active-1,n));break
     case 'Home':setWork(0);break
     case 'End':setWork(n-1);break
     case 'Escape':setWork(-1);break
     default:return
     }
     e.preventDefault()
    })

    // Process each proof just once. The original source is held separately.
    function edition(work,finish){
     const raw=work.image
     if(finish==='Natural'||o.ink===0)return raw
     if(work.editions.has(finish))return work.editions.get(finish)
     const surface=element('canvas'),s=surface.getContext('2d',{willReadFrequently:true})
     const k=min(finish==='Proof'?2:1,1590/max(raw.naturalWidth,raw.naturalHeight))
     const W=surface.width=max(1,round(raw.naturalWidth*k)),H=surface.height=max(1,round(raw.naturalHeight*k))
     s.drawImage(raw,0,0,W,H)
     const proof=finish==='Proof',warm=finish==='Ochre'
     const base=rgb(c(warm?3:proof?0:2)),paperTone=rgb(c(warm?4:1))
     try{
      const sheet=s.getImageData(0,0,W,H),bytes=sheet.data
      const p=tau/(o.screen*k)
      const wave=proof?range(W+H+1,x=>cos(x*p)):null
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
       const j=4*(y*W+x)
       const light=clamp((bytes[j]*.23+bytes[j+1]*.64+bytes[j+2]*.13-31)/209)
       const screen=proof?.5+.236*(wave[x+y]+wave[x+H-y]):0
       const v=proof?lerp(light,smooth(screen-.115,screen+.115,light),o.stipple):pow(light,warm?.87:1.26)
       for(let channel=0;channel<3;channel++){
        const ink=lerp(base[channel],paperTone[channel],v)
        bytes[j+channel]=lerp(bytes[j+channel],ink,o.ink)
       }
      }
      s.putImageData(sheet,0,0)
     }catch{}
     work.editions.set(finish,surface)
     return surface
    }
    function eyes(work){
     const W=work.image.naturalWidth,H=work.image.naturalHeight
     const left=clamp(num(work.leftEyeX,.35))*W,top=clamp(num(work.leftEyeY,.4))*H
     const right=clamp(num(work.rightEyeX,.56))*W,bottom=clamp(num(work.rightEyeY,.4))*H
     const a=right-left,b=bottom-top
     return {x:(left+right)/2,y:(top+bottom)/2,d:max(W*.047,hypot(a,b)),angle:atan2(b,a),W,H}
    }
    function registered(source,work,reference){
     const p=eyes(work)
     const scale=o.portraitWidth*reference.d/(reference.W*p.d)
     ctx.translate(o.eyesX,o.eyesY)
     ctx.rotate(o.angle*rad+reference.angle-p.angle)
     ctx.scale(scale,scale)
     ctx.drawImage(source,-p.x,-p.y,p.W,p.H)
    }

    return (w,h,t,dt,ratio)=>{
     ctx.imageSmoothingQuality='high'
     if(!o.transparent)rect(0,0,w,h,paper)
     if(active>=0){
      const k=o.originalScale
      show(collection[active].image,w*(1-k)/2,h*(1-k)/2,w*k,h*k,'contain')
      return
     }
     const loaded=image=>image?.naturalWidth&&image.complete
     if(!loaded(master.image))return
     const ref=eyes(master)
     const k=min(w/800,h/510)*o.scale
     span.x=(w-k*800)/2;span.y=(h-k*510)/2;span.k=k
     ctx.save();ctx.translate(span.x,span.y);ctx.scale(k,k)
     // Snap the shared boundaries in device space, including on fractional layouts.
     const sx=x=>(round((span.x+k*x)*ratio)/ratio-span.x)/k
     const sy=y=>(round((span.y+k*y)*ratio)/ratio-span.y)/k
     for(const block of blocks){
      const {work,finish,left,top,width,height}=block
      if(!loaded(work.image))continue
      const source=edition(work,finish)
      ctx.save()
      const x=sx(left),y=sy(top)
      ctx.beginPath();ctx.rect(x,y,sx(left+width)-x,sy(top+height)-y);ctx.clip()
      if(work===master||work.kind==='Portrait')registered(source,work,ref)
      else {
       const W=clamp(num(work.width,800),1,4000),H=W*work.image.naturalHeight/work.image.naturalWidth
       ctx.drawImage(source,num(work.x),num(work.y),W,H)
      }
      ctx.restore()
     }
     ctx.restore()
    }
  }
}
