// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0,
  "pointerY": 0.5,
  "lag": 0.19,
  "follow": true,
  "returnHome": true,
  "paper": "#e8e1d5",
  "floor": "#d7cec0",
  "light": "#fff8eb",
  "shade": "#30241b",
  "label": "Spread the camera stack for inspection",
  "spread": 0.24,
  "shadow": 0.89,
  "fit": 0.89,
  "correction": 23,
  "seat": 0.008,
  "grain": 0.036,
  "seed": 414,
  "items": [
    {
      "name": "Camera 01 · View 180°",
      "src": "media/turntable/camera-view-18.webp",
      "angle": 0,
      "offset": 0,
      "width": 1
    },
    {
      "name": "Camera 01 · View 320°",
      "src": "media/turntable/camera-view-32.webp",
      "angle": -8,
      "offset": 0.026,
      "width": 1
    },
    {
      "name": "Camera 01 · View 30°",
      "src": "media/turntable/camera-view-03.webp",
      "angle": 12,
      "offset": -0.031,
      "width": 1
    }
  ],
  "cutout": false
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
  const limits={"seed":[0,4294967295,1],"grain":[0,0.13,0.002],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"spread":[0.04,0.55,0.005],"shadow":[0,1.3,0.01],"correction":[0,37,1],"seat":[0,0.035,0.001],"fit":[0.49,0.96,0.01]}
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
  const host=element('div',root,'view-a-balanced-tower-of-rotated-product-views')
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

    const items=values('items',9).map(v=>{
     const ready=v.imprint?.nodeType===1&&(v.imprint.naturalWidth>0||v.imprint.tagName==='CANVAS'&&v.imprint.width>0)
     const source=ready?v.imprint:null
     return {...v,imprint:source,image:source?.naturalWidth?source:load(v.src),profile:null}
    })
    const precision=300
    function trace(v){
     const img=v.imprint||v.image,sample=element('canvas')
     const W=sample.width=precision,H=sample.height=round(clamp(W*(img.naturalHeight||img.height)/(img.naturalWidth||img.width),20,W*2.7))
     const g=sample.getContext('2d',{willReadFrequently:true})
     g.drawImage(img,0,0,W,H)
     let data=g.getImageData(0,0,W,H).data
     let points=[],sum=0,n=0
     const solid=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&data[4*(y*W+x)+3]>116
     for(let y=0;y<H;y++)for(let x=0;x<W;x++){
       if(!solid(x,y))continue
       n++;sum+=x
       if(!solid(x-1,y)||!solid(x+1,y)||!solid(x,y+1)||!solid(x,y-1))points.push([x-W/2,y-H/2])
     }
     if(!n)return null
     const scale=clamp(num(v.width,1),.2,2),angle=clamp(num(v.angle),-180,180)*rad
     const dx=clamp(num(v.offset),-.42,.42)*W
     const sourceX=Float64Array.from(points,p=>p[0]),sourceY=Float64Array.from(points,p=>p[1])
     const numPoints=sourceX.length
     function project(a){
       const co=cos(a)*scale,si=sin(a)*scale
       let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity,count=0
       low.fill(-Infinity);high.fill(Infinity)
       for(let i=0;i<numPoints;i++){
         const x=sourceX[i],y=sourceY[i]
         const X=round(dx+x*co-y*si),Y=x*si+y*co,j=X+shift
         minX=min(X,minX);maxX=max(X,maxX);minY=min(Y,minY);maxY=max(Y,maxY)
         if(low[j]===-Infinity)xs[count++]=j
         if(Y>low[j])low[j]=Y
         if(Y<high[j])high[j]=Y
       }
       for(let j=minX+1+shift;j<maxX+shift;j++)if(low[j]===-Infinity){
          low[j]=low[j-1];high[j]=high[j-1];xs[count++]=j
       }
       return {a,dx,n:count,minX,maxX,minY,maxY,center:dx+co*(sum/n-W/2),W:W*scale,H:H*scale,img}
     }
     return {project,angle}
    }
    // At 300 samples per width, the largest rotated part and its horizontal
    // offset fit in 992 columns on either side. Use a single pair of tables for
    // all angle trials. Keep insertion order for the sparse contact shadows.
    const shift=1024,columns=shift*2
    const xs=new Int16Array(columns),low=new Float64Array(columns),high=new Float64Array(columns)
    function settle(){
     const stack=[]
     for(const item of items){
       if(!item.imprint&&!item.image?.naturalWidth)continue
       const part=item.profile||(item.profile=trace(item))
       if(!part)continue
       const ground=stack.at(-1),trials=ground?ceil(o.correction*1.5):0
       let winner=null,best=Infinity,line=new Float64Array(columns)
       for(let i=-trials;i<=trials;i++){
         const da=i*o.correction/max(1,trials)
         const pose=part.project(part.angle+rad*da)
         let y=Infinity,L=Infinity,R=Infinity
         const target=pose.center*.63,half=(pose.maxX-pose.minX)*.12
         for(let k=0;k<pose.n;k++){
           const index=xs[k],x=index-shift
           if(ground&&ground.high[index]===Infinity)continue
           const gap=(ground?ground.y+ground.high[index]:0)-low[index]
           if(x<target-half)L=min(L,gap)
           if(x>target+half)R=min(R,gap)
           y=min(gap,y)
         }
         if(!Number.isFinite(y))y=ground.y+ground.minY-pose.maxY
         const score=abs(da)*.12+min(130,L-y)+min(130,R-y)
         if(!winner||score<best){
           const contacts=[]
           for(let k=0;k<pose.n;k++){
             const index=xs[k]
             if(ground&&ground.high[index]===Infinity)continue
             const gap=(ground?ground.y+ground.high[index]:0)-low[index]
             if(gap-y<=4)contacts.push(index-shift)
           }
           line.set(high)
           winner={...pose,high:line,y:y+(ground?o.seat*precision:0),contacts}
           best=score
         }
       }
       stack.push(winner)
     }
     return stack
    }
    let cached='',stack=[]
    on(root,'stack:print',e=>{
     if(e.target!==root||!(e.detail==null||Array.isArray(e.detail)))return
     for(const [i,item] of items.entries()){
        const layer=e.detail?.[i]
        item.profile=null
        item.imprint=layer instanceof win.HTMLCanvasElement&&layer.width>0&&layer.height>0?layer:null
     }
     cached='';request()
    })
    const texture=element('canvas');texture.width=texture.height=260
    const g=texture.getContext('2d'),noise=g.createImageData(260,260),rnd=random(o.seed)
    for(let i=0;i<noise.data.length;i+=4){let a=rnd()<.48?255:0;noise.data.set([a,a,a,220*rnd()],i)}
    g.putImageData(noise,0,0);const grain=ctx.createPattern(texture,'repeat')
    function darken(x,y,rx,ry,alpha){
     ctx.save();ctx.translate(x,y);ctx.scale(max(.1,rx),max(.1,ry))
     circle(ctx,0,0,1,stops(ctx.createRadialGradient(0,0,0,0,0,1),[rgba(o.shade,alpha*o.shadow),rgba(o.shade,0)]))
     ctx.restore()
    }
    const layer=element('canvas'),vtx=layer.getContext('2d')
    return(w,h,t,dt,ratio)=>{
     const [x]=through(0,dt),key=items.map(v=>v.image?.naturalWidth||0).join(',')
     if(key!==cached){stack=settle();cached=key}
     const bg=stops(ctx.createRadialGradient(w*.37,h*.32,0,w*.5,h*.45,max(w,h)*.82),[mix(paper,o.light,.49),paper,mix(paper,o.shade,.15)])
     if(!o.cutout)rect(0,0,w,h,bg)
     if(!stack.length)return
     const gap=precision*x*o.spread
     const X=min(...stack.map(v=>v.minX)),X2=max(...stack.map(v=>v.maxX))
     const top=min(...stack.map((v,i)=>v.minY+v.y-gap*i)),s=min(w/(X2-X),h/(-top))*o.fit
     const Y=(h-s*top)/2
     if(!o.cutout)rect(0,Y+h*-.095,w,h,stops(ctx.createLinearGradient(0,Y-h*.095,0,h),[o.floor,mix(o.floor,o.light,.6)]))
     ctx.save();ctx.translate(w/2-(X+X2)*s/2,Y);ctx.scale(s,s)
     let base=stack[0],cx=(base.minX+base.maxX)/2,bw=base.maxX-base.minX
     darken(cx+18,0,bw*.86,bw*.102,.28)
     darken(cx,0,bw*.54,bw*.032,.86)
     ctx.restore()
     if(layer.width!==canvas.width||layer.height!==canvas.height){layer.width=canvas.width;layer.height=canvas.height}
     for(let [i,p] of stack.entries()){
       const next=stack[i+1]
       vtx.setTransform(1,0,0,1,0,0);vtx.clearRect(0,0,layer.width,layer.height)
       vtx.setTransform(ratio*s,0,0,ratio*s,(w/2-(X+X2)*s/2)*ratio,Y*ratio*s/s)
       vtx.save();vtx.translate(p.dx,p.y-i*gap);vtx.rotate(p.a)
       vtx.drawImage(p.img,-p.W*.5,-p.H*.5,p.W,p.H);vtx.restore()
       if(next&&next.contacts.length&&o.shadow>0){
         vtx.save();vtx.globalCompositeOperation='source-atop'
         for(let j=0;j<next.contacts.length;j+=max(4,ceil(next.contacts.length/12))){
           const K=next.contacts[j]
           vtx.save();vtx.translate(K+1,p.y+p.high[K+shift]-i*gap)
           vtx.scale(.18*p.W+gap*.5,.087*p.W+gap*.32)
           circle(vtx,0,0,1,stops(vtx.createRadialGradient(0,0,0,0,0,1),[rgba('#000000',o.shadow*.79/(1+gap*.068)),rgba('#000000',0)]))
           vtx.restore()
         }
         vtx.restore()
       }
       ctx.drawImage(layer,0,0,w,h)
     }
     if(!o.cutout&&o.grain){ctx.globalAlpha=o.grain;rect(0,0,w,h,grain)}
    }
  }
}
