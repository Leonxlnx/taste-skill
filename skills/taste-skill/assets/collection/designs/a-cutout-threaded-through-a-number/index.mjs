// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Archivo\", Arial, sans-serif",
  "image": "media/clasp/climbing-clip.webp",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.16,
  "follow": true,
  "returnHome": false,
  "label": "Roll the clasp through the edition number",
  "text": "808",
  "paper": "#ff8151",
  "colors": [
    "#21152f"
  ],
  "transparent": false,
  "weight": 835,
  "tracking": -0.05,
  "textWidth": 0.906,
  "textHeight": 0.811,
  "aspect": 0.919,
  "entry": 1,
  "exit": 3,
  "layering": "Crossings",
  "frontMask": "M25 -3H102V61H55L78 102H-2V43H46V19Z",
  "angle": 52,
  "objectScale": 1.05,
  "offsetX": 0.015,
  "offsetY": 0.01,
  "contain": true,
  "inset": 0.023,
  "shadow": "#130929",
  "shadowAmount": 0.506,
  "shadowBlur": 0.017,
  "shadowX": 0.006,
  "shadowY": 0.012,
  "turn": 8,
  "travel": 0.027,
  "photoFill": false,
  "photoX": 0.5,
  "photoY": 0.5,
  "frontY": 0.5,
  "overlap": 0.16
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
  const limits={"angle":[-180,180,1],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"weight":[250,900,10],"tracking":[-0.118,0.166,0.001],"textWidth":[0.495,0.987,0.001],"textHeight":[0.35,0.968,0.001],"aspect":[0.68,1.3,0.001],"entry":[1,18,1],"exit":[1,18,1],"objectScale":[0.34,2.4,0.001],"offsetX":[-0.38,0.38,0.001],"offsetY":[-0.38,0.38,0.001],"inset":[0.008,0.19,0.001],"shadowAmount":[0,0.95,0.002],"shadowBlur":[0.001,0.093,0.001],"shadowX":[-0.06,0.06,0.001],"shadowY":[-0.06,0.06,0.001],"turn":[0,80,1],"travel":[0,0.79,0.001],"photoX":[0,1,0.005],"photoY":[0,1,0.005],"frontY":[0,1,0.001],"overlap":[-0.5,0.52,0.005]}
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
  const host=element('div',root,'view-a-cutout-threaded-through-a-number')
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
    // An optional external phase for narrative scroll, timed media and scene cuts.
    // Use follow:false and speed:0 when a parent owns the viewing position.
    let externalPhase=null
    on(root,'image:seek',event=>{
     if(event.target!==root)return
     const d=event.detail
     if(d===null)externalPhase=null
     else{
      const x=typeof d==='number'?d:d?.x
      if(!Number.isFinite(x))return
      const y=Number.isFinite(d?.y)?d.y:initial[1]
      externalPhase=[clamp(x),clamp(y),Number.isFinite(d?.pressure)?clamp(d.pressure):1]
     }
     request()
    })
    function through(t,dt){
     if(externalPhase)return externalPhase
     const [x,y,a]=follow(dt)
     if(!speed())return [x,y,a]
     const k=asin(clamp((initial[0]-.5)/.661,-1,1))
     const phase=clamp(.5+.661*sin(1.47*t+k))
     return [lerp(phase,x,a),y,a]
    }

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
    const initial=[o.pointerX,o.pointerY],aim=initial.slice(),focus=aim.slice()
    const vertical=0===1
    let engaged=0,pressure=0
    function announce(){
     const index=Number(vertical)
     host.setAttribute('aria-valuenow',String(round(aim[index]*100)))
     host.setAttribute('aria-valuetext',round(aim[index]*100)+'%')
    }
    function follow(dt){
     const m=reduced||o.lag===0?1:1-exp(-max(.01,dt)/o.lag)
     focus[0]=lerp(focus[0],aim[0],m);focus[1]=lerp(focus[1],aim[1],m)
     pressure=lerp(pressure,Number(engaged),m)
     if(abs(engaged-pressure)+abs(focus[0]-aim[0])+abs(focus[1]-aim[1])>.00021)animate()
     return [focus[0],focus[1],pressure]
    }
    function destination(x,y,on){
     aim[0]=clamp(x);aim[1]=clamp(y)
     engaged=Number(on)
     announce();request()
    }
    if(o.follow){
     host.setAttribute('role','slider');host.tabIndex=0
     host.setAttribute('aria-label',o.label)
     host.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
     host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','100')
     host.style.touchAction=vertical?'pan-x pinch-zoom':'pan-y pinch-zoom'
     announce()
     const trace=e=>{const [x,y]=point(e);destination(x/w,y/h,true)}
     const leave=()=>{if(o.returnHome)destination(initial[0],initial[1],false);else destination(aim[0],aim[1],false)}
     on(host,'pointermove',trace)
     on(host,'pointerdown',trace)
     on(host,'pointerleave',leave)
     on(host,'pointercancel',leave)
     on(host,'blur',leave)
     on(host,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const gap=e.shiftKey?.14:.03
       if(e.key==='Home'||e.key==='End'){const k=Number(e.key==='End');destination(vertical?aim[0]:k,vertical?k:aim[1],true)}
       else if(e.key==='Escape')destination(initial[0],initial[1],false)
       else if(e.key==='ArrowRight')destination(aim[0]+gap,aim[1],true)
       else if(e.key==='ArrowLeft')destination(aim[0]-gap,aim[1],true)
       else if(e.key==='ArrowUp')destination(aim[0],aim[1]-gap,true)
       else if(e.key==='ArrowDown')destination(aim[0],aim[1]+gap,true)
       else return
       e.preventDefault()
     })
    }else description(o.label)
    const art=load(o.image)
    const segmenter=win.Intl?.Segmenter?new win.Intl.Segmenter(undefined,{granularity:'grapheme'}):null
     const clusters=value=>segmenter?Array.from(segmenter.segment(String(value)),v=>v.segment):Array.from(String(value))
    const glyphs=clusters(String(o.text||defaults.text).trim()||defaults.text).slice(0,18)
       const word=glyphs.join('')
       if(o.follow){
         host.style.color=c(0)
         host.setAttribute('aria-description',word)
       }else description(word)
       let mask=null
       if(o.frontMask?.trim())try{mask=new win.Path2D(o.frontMask)}catch{}
       let fontVersion=0
       try{doc.fonts?.load(o.weight+' 320px '+face,word).then(()=>{fontVersion++;request()},()=>{})}catch{}
       const sheet=()=>element('canvas')
       const type=sheet(),lower=sheet(),upper=sheet(),sample=sheet(),depth=sheet()
       const g=type.getContext('2d'),object=lower.getContext('2d'),plane=upper.getContext('2d')
       const raster=sample.getContext('2d',{willReadFrequently:true})
       const maskPen=depth.getContext('2d')
       let A=0,B=0,W=0,H=0,measureKey='',imageKey=0,typeAlpha,depthMap,queue,owners,geometry,edges=[]
       let typeRise=0,typeOffset=0,scene='',sourceField,fieldWidth,fieldHeight,foreground

       // Shape the whole line at one scale. Suffix advances keep pair kerning
       // in the positioning of the two attachment points.
       function typeset(width,height){
         const key=[width,height,fontVersion].join('|')
         if(measureKey===key)return
         measureKey=key;W=width;H=height
         const q=min(1,414/max(W,H))
         A=max(1,round(W*q));B=max(1,round(H*q))
         for(const plate of [type,upper,lower]){plate.width=W;plate.height=H}
         for(const plate of [sample,depth]){plate.width=A;plate.height=B}
         depthMap=maskPen.createImageData(A,B);queue=new Int32Array(A*B);owners=new Uint8Array(A*B);foreground=new Uint8Array(A*B)
         const base=320
         g.font=o.weight+' '+base+'px '+face
         g.letterSpacing=(base*o.tracking)+'px'
         g.textBaseline='alphabetic';g.textAlign='left';g.fontKerning='normal'
         const m=g.measureText(word)
         const dx=max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),dy=max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
         const sy=min(W*o.textWidth/(dx*o.aspect),H*o.textHeight/dy),sx=sy*o.aspect
         const x=W/2+sx*(m.actualBoundingBoxLeft-dx/2),y=H/2+sy*(m.actualBoundingBoxAscent-dy/2)
         typeOffset=y+sy*m.actualBoundingBoxDescent;typeRise=sy*dy;scene=''
         g.save();g.translate(x,y);g.scale(sx,sy);g.fillStyle=c(0);g.fillText(word,0,0);g.restore()
         function center(n){
           const i=clamp(round(n)-1,0,glyphs.length-1)
           const suffix=g.measureText(glyphs.slice(i).join('')).width
           const v=g.measureText(glyphs[i])
           return x+sx*(m.width-suffix+(v.actualBoundingBoxRight-v.actualBoundingBoxLeft)/2)
         }
         const a=center(o.entry),b=center(o.exit)
         geometry={cx:(a+b)*.5,length:max(abs(a-b),sy*dy*1.019)}
         raster.drawImage(type,0,0,A,B)
         typeAlpha=raster.getImageData(0,0,A,B).data
       }

       // Sample only the two extreme occupied pixels on each image row.
       // Their projection bounds the photograph at every rotation.
       function outline(){
         if(imageKey===art.naturalWidth)return
         imageKey=art.naturalWidth;edges=[]
         const ar=art.naturalWidth/art.naturalHeight,alpha=sheet()
         const w=alpha.width=clamp(round(530*ar),64,880),h=alpha.height=530
         const pen=alpha.getContext('2d',{willReadFrequently:true})
         pen.drawImage(art,0,0,w,h)
         const data=pen.getImageData(0,0,w,h).data
         // Encode the cutout and the artist's mask together in object space.
         // Pointer movement now needs no readback from a moving canvas.
         fieldWidth=w;fieldHeight=h;sourceField=new Uint8Array(w*h)
         if(mask){
           pen.clearRect(0,0,w,h)
           pen.scale(w/100,h/100);pen.fill(mask,'evenodd')
           const selection=pen.getImageData(0,0,w,h).data
           for(let i=0;i<w*h;i++)if(data[4*i+3]>93)sourceField[i]=selection[4*i+3]>127?2:1
         }
         for(let j=0;j<h;j++){
           let lo=w,hi=-1
           for(let i=0;i<w;i++)if(data[(i+j*w)*4+3]>16){lo=min(lo,i);hi=i}
           if(hi>=lo)edges.push([(lo/w-.5)*ar,(j+.5)/h-.5],[((hi+1)/w-.5)*ar,(j+.5)/h-.5])
         }
         if(!edges.length)edges=[[-ar/2,-.5],[-ar/2,.5],[ar/2,-.5],[ar/2,.5]]
       }
       function place(fx,fy){
         const angle=rad*(o.angle+o.turn*(fx-.5)),co=cos(angle),si=sin(angle)
         let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
         for(const [x,y] of edges){
           const u=x*co-y*si,v=x*si+y*co
           left=min(left,u);right=max(right,u);top=min(top,v);bottom=max(bottom,v)
         }
         const bx=max(.001,right-left),by=max(.001,bottom-top)
         let h=geometry.length*o.objectScale
         let cx=geometry.cx+W*(o.offsetX+o.travel*(fx-.5)*.49)
         let cy=H*(.5+o.offsetY+o.travel*(fy-.5))
         if(o.contain){
           const pad=min(W,H)*o.inset
           h=min(h,(W-pad*2)/bx,(H-pad*2)/by)
           const x=pad+bx*h/2,y=pad+by*h/2
           cx=clamp(cx,x,W-x);cy=clamp(cy,y,H-y)
         }
         return {angle,h,w:h*art.naturalWidth/art.naturalHeight,x:cx-h*(left+right)*.5,y:cy-h*(top+bottom)*.5}
       }
       function project(pen,box,shape=false){
         const {x,y,w,h,angle}=box
         pen.save();pen.scale(pen.canvas.width/W,pen.canvas.height/H)
         pen.translate(x,y);pen.rotate(angle);pen.translate(-w/2,-h/2)
         if(shape){
           pen.scale(w/100,h/100);pen.fillStyle='#ffffff';pen.fill(mask,'evenodd')
         }else{
           pen.imageSmoothingQuality='high';pen.drawImage(art,0,0,w,h)
         }
         pen.restore()
       }
       function contacts(box){
         const co=cos(box.angle),si=sin(box.angle)
         const u=fieldWidth/box.w,v=fieldHeight/box.h
         const ix=co*W/A*u,iy=si*H/B*u,jx=-si*W/A*v,jy=co*H/B*v
         const x0=fieldWidth/2-u*(co*box.x+si*box.y)+(ix+iy)*.5
         const y0=fieldHeight/2-v*(co*box.y-si*box.x)+(jx+jy)*.5
         owners.fill(0)
         for(let row=0;row<B;row++){
           let x=x0+iy*row,y=y0+jy*row
           for(let i=row*A,end=i+A;i<end;i++,x+=ix,y+=jx){
             if(typeAlpha[4*i+3]<=97||x<0||y<0||x>=fieldWidth||y>=fieldHeight)continue
             const part=sourceField[floor(x)+floor(y)*fieldWidth]
             if(part){owners[i]=1;foreground[i]=part-1}
           }
         }
       }

       // Vote once per connected overlap, then extend that decision just beyond
       // the antialiased edge. A thin band of shadow can pass the edge of a stem
       // without introducing a mask seam through the object.
       function crossings(box){
         contacts(box)
         const count=A*B,offsets=[-A-1,-A,-A+1,-1,1,A-1,A,A+1]
         let front=0,back=0
         const threshold=max(3,round(count*.000067))
         for(let i=0;i<count;i++){
           if(owners[i]!==1)continue
           let end=1,vote=0
           queue[0]=i;owners[i]=4
           for(let head=0;head<end;head++){
             const index=queue[head],x=index%A
             vote+=foreground[index]
             for(const delta of offsets){
               const next=index+delta
               if(owners[next]!==1||abs(x-next%A)>1)continue
               owners[next]=4;queue[end++]=next
             }
           }
           const owner=vote*2>=end?3:2
           if(end>=threshold){if(owner===2)back++;else front++}
           for(let k=0;k<end;k++)owners[queue[k]]=owner
         }
         if(!front||!back)return false
         let end=0
         for(let i=0;i<count;i++)if(owners[i])queue[end++]=i
         let start=0
         const reach=ceil(min(A,B)*(o.shadowBlur*1.2+hypot(o.shadowX,o.shadowY)))+3
         for(let k=0;k<reach&&start<end;k++){
           const stop=end
           for(;start<stop;start++){
             const i=queue[start],x=i%A
             for(const delta of offsets){
               const next=i+delta
               if(owners[next]!==0||abs(x-next%A)>1)continue
               owners[next]=owners[i];queue[end++]=next
             }
           }
         }
         for(let i=0;i<count;i++)depthMap.data[i*4+3]=owners[i]===2?0:255
         maskPen.putImageData(depthMap,0,0)
         return true
       }
       function shadow(pen,direction=1){
         const u=min(W,H)
         pen.shadowColor=rgba(o.shadow,o.shadowAmount)
         pen.shadowBlur=o.shadowBlur*u
         pen.shadowOffsetX=o.shadowX*u*direction
         pen.shadowOffsetY=o.shadowY*u*direction
       }
       function photograph(x,y){
         const dw=art.naturalWidth,dh=art.naturalHeight
         const f=max(W/dw,H/dh),pw=f*dw,ph=f*dh
         const left=(W-pw)*clamp(o.photoX),top=(H-ph)*clamp(o.photoY)
         const key=[dw,dh,W,H].join('|')
         if(key!==scene){
           scene=key
           object.clearRect(0,0,W,H);object.imageSmoothingQuality='high'
           object.drawImage(art,left,top,pw,ph)
           plane.clearRect(0,0,W,H)
           if(mask){
             plane.save()
             plane.translate(left,top);plane.scale(pw/100,ph/100)
             plane.fillStyle='#fff';plane.fill(mask,'evenodd');plane.restore()
             plane.save();plane.globalCompositeOperation='source-in';plane.drawImage(lower,0,0);plane.restore()
           }
         }
         ctx.drawImage(lower,0,0)
         const maxMove=(1-o.textWidth)*.45
         const dx=W*clamp((x-.5)*o.travel,-maxMove,maxMove)
         const base=top+ph*clamp(o.frontY)+typeRise*(o.overlap+(y-.5)*o.travel*2.7)
         const dy=clamp(base,typeRise+.015*H,.985*H)-typeOffset
         ctx.save();if(o.shadowAmount>0)shadow(ctx)
         ctx.drawImage(type,round(dx),round(dy));ctx.restore()
         if(mask)ctx.drawImage(upper,0,0)
       }
       function compose(box){
         if(o.layering==='Behind'){
           project(ctx,box);ctx.drawImage(type,0,0);return
         }
         if(!mask||o.layering==='Above'||(o.layering==='Crossings'&&!crossings(box))){
           ctx.drawImage(type,0,0);project(ctx,box);return
         }
         if(o.layering==='Exact mask'){
           maskPen.clearRect(0,0,A,B);project(maskPen,box,true)
         }
         object.clearRect(0,0,W,H);project(object,box)
         if(o.shadowAmount>0){
           plane.clearRect(0,0,W,H)
           plane.save();shadow(plane)
           plane.drawImage(type,0,0)
           plane.restore()
           plane.save();plane.globalCompositeOperation='destination-out'
           plane.drawImage(depth,0,0,W,H);plane.restore()
           object.save();object.globalCompositeOperation='source-atop'
           object.drawImage(upper,0,0);object.restore()
         }
         ctx.drawImage(lower,0,0)

         // Composite the foreground against solid ink first, then apply the exact
         // glyph coverage. This keeps fractional edge pixels in both copies aligned.
         object.save();object.globalCompositeOperation='destination-in'
         object.drawImage(depth,0,0,W,H);object.restore()
         plane.fillStyle=c(0);plane.fillRect(0,0,W,H)
         plane.save();shadow(plane);plane.drawImage(lower,0,0);plane.restore()
         plane.save();plane.globalCompositeOperation='destination-in'
         plane.drawImage(type,0,0);plane.restore()
         ctx.drawImage(upper,0,0)
       }
       return(w,h,t,dt,ratio)=>{
         const [fx,fy]=through(0,dt)
         typeset(canvas.width,canvas.height)
         ctx.setTransform(1,0,0,1,0,0)
         if(!o.transparent)rect(0,0,W,H,paper)
         if(!art?.naturalWidth){ctx.drawImage(type,0,0);return}
         if(o.photoFill){photograph(fx,fy);return}
         outline();compose(place(fx,fy))
       }
  }
}
