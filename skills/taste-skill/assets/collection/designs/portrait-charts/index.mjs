// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/company/portrait-face.webp",
  "maskImage": "",
  "fit": "Photo",
  "focusX": 0.482,
  "focusY": 0.336,
  "faceLevel": 0.312,
  "zoom": 1,
  "items": [
    {
      "name": "Listeners",
      "unit": "",
      "samples": "11204,13404,14332,13206,15822,17221,15325,16920,17210,18982,16845,15772,14275,16554,18357,16732,19453,21885,22784,20174,20965,19646,18582,21477,23710,22420,24256,26840"
    },
    {
      "name": "Saves",
      "unit": "",
      "samples": "940,1190,1630,1341,1226,1431,1193,1494,1774,1863,1947,1894,2072,1851,1449,1662,1886,1955,2234,2342,2178,2188,2068,2537,2367,2694,2610,2836"
    },
    {
      "name": "Plays",
      "unit": "",
      "samples": "41217,43456,48739,49824,56722,51341,52456,60724,63591,63273,58408,61772,53108,52157,58394,62189,60319,64283,71452,75478,71862,70526,71475,78435,73815,81047,78557,83921"
    },
    {
      "name": "Shares",
      "unit": "",
      "samples": "720,698,530,830,912,1093,1236,1408,1132,914,959,1107,1091,868,950,1055,973,1104,1369,1462,1765,1904,1622,1485,1627,1524,1664,1582"
    }
  ],
  "labels": "Apr 1,Apr 2,Apr 3,Apr 4,Apr 5,Apr 6,Apr 7,Apr 8,Apr 9,Apr 10,Apr 11,Apr 12,Apr 13,Apr 14,Apr 15,Apr 16,Apr 17,Apr 18,Apr 19,Apr 20,Apr 21,Apr 22,Apr 23,Apr 24,Apr 25,Apr 26,Apr 27,Apr 28",
  "initial": 0,
  "locale": "en-US",
  "precision": 0,
  "label": "Audience trends",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#090b13",
  "ink": "#f8f9ff",
  "colors": [
    "#80edcc",
    "#f5be84",
    "#aca5ff",
    "#90caff"
  ],
  "panel": "#141a28",
  "opacity": 0.46,
  "opaque": false,
  "radius": 0.324,
  "level": 0.759,
  "tilt": 0.089,
  "depth": 0.3,
  "size": 1,
  "weight": 580,
  "duration": 0.58,
  "follow": true,
  "grain": 0.093,
  "seed": 42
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
// A tile of stationary dither keeps fine tints smooth without temporal noise.
function dither(ctx,w,h,opacity,seed=1){
  if(!(opacity>0))return
  const doc=ctx.canvas.ownerDocument
  const cache=ctx.canvas.__paper
  let pattern=cache?.seed===seed?cache.pattern:null
  if(!pattern){
    const tile=doc.createElement('canvas'),s=173
    tile.width=tile.height=s
    const d=tile.getContext('2d'),pic=d.createImageData(s,s),r=random(seed)
    for(let i=0;i<pic.data.length;i+=4){
      const v=r()>.5?255:0
      pic.data[i]=pic.data[i+1]=pic.data[i+2]=v
      pic.data[i+3]=floor(255*r())
    }
    d.putImageData(pic,0,0);pattern=ctx.createPattern(tile,'repeat')
    ctx.canvas.__paper={seed,pattern}
  }
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.globalAlpha=clamp(opacity)*.155
  ctx.fillStyle=pattern
  ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)
  ctx.restore()
}
function seriesPlot(draw,pen){
 const {cap,line,ink}=pen
 function trace(values,curves=true,start=true){
   const pts=values.filter((d,i)=>!i||d[0]>values[i-1][0])
   if(!pts.length)return
   if(start){draw.beginPath();draw.moveTo(...pts[0])}
   else draw.lineTo(...pts[0])
   if(pts.length<2)return
   const slopes=pts.slice(1).map(([x,y],i)=>(y-pts[i][1])/(x-pts[i][0]))
   // Shape-preserving Hermite derivatives. Flat intervals have a zero slope at both ends.
   const m=pts.map((p,i)=>{
      if(!i)return slopes[0]
      if(i+1===pts.length)return slopes[i-1]
      const a=slopes[i-1],b=slopes[i]
      if(a*b<=0)return 0
      const L=p[0]-pts[i-1][0],R=pts[i+1][0]-p[0],u=2*R+L,v=R+2*L
      return (v+u)/(u/a+v/b)
   })
   for(let i=1;i<pts.length;i++){
      const [x0,y0]=pts[i-1],[x1,y1]=pts[i],d=(x1-x0)/3
      if(curves)draw.bezierCurveTo(x0+d,y0+d*m[i-1],x1-d,y1-d*m[i],x1,y1)
      else draw.lineTo(x1,y1)
   }
 }
 function ticks(low,high,n,inward=false){
    if(low===high){low-=.5;high+=.5}
    const raw=(high-low)/max(1,n),a=10**floor(Math.log10(raw))
    const step=([1,2,2.5,5,10].find(r=>a*r>=raw)||10)*a
    const l=(inward?ceil:floor)(low/step)*step,r=(inward?floor:ceil)(high/step)*step
    return range(max(0,round((r-l)/step)+1),i=>Number((l+i*step).toPrecision(8)))
 }
 function plot(x,y,w,h,lowX,hiX,lowY,hiY,options){
    const {size=12,weight=1,ink:color='#222222',nx=6,ny=6,fx=v=>v,fy=v=>v}=options
    const ys=ticks(lowY,hiY,ny),xs=ticks(lowX,hiX,nx,true)
    const X=d=>x+w*(d-lowX)/max(1e-8,hiX-lowX)
    const Y=d=>y+h*(1-(d-ys[0])/max(ys.at(-1)-ys[0],1e-8))
    ys.forEach(value=>{
      const a=Y(value)
      line(x,a,x+w,a,rgba(color,value===0?.42:.134),weight)
      cap(fy(value),x-size*.775,a,size,color,'right',x-size*1.35)
    })
    for(let i=0;i<xs.length;i++)cap(fx(xs[i]),X(xs[i]),y+h+size*1.809,size,color,'center',min(w*.206,w/max(1,xs.length)*.914))
    return {X,Y,ys,xs}
 }
 function stroke(pts,color,weight=2,pattern=[],smooth=true){
   draw.save();draw.setLineDash(pattern)
   trace(pts,smooth);ink(color,weight);draw.restore()
 }
 return {trace,ticks,plot,stroke}
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"faceLevel":[0.12,0.6,0.005],"zoom":[0.6,2.1,0.005],"initial":[0,7,1],"precision":[0,6,1],"opacity":[0.28,0.97,0.01],"radius":[0.25,0.39,0.005],"level":[0.58,0.85,0.005],"tilt":[-0.22,0.22,0.005],"depth":[0.13,0.37,0.005],"size":[0.8,1.16,0.005],"weight":[350,850,1],"duration":[0,1.5,0.01]}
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
  const host=element('div',root,'view-portrait-charts')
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
    const c=colors(o,defaults),fg=o.ink,paper=o.paper
    const pen=lettering(ctx,o),{txt,cap,width,rect,line,ink}=pen
    const {trace}=seriesPlot(ctx,pen)
    const values=(key,n,minSize)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:[]).slice(0,n)
    const labels=String(o.labels??'').split(/[,\n;]/).map(v=>v.trim())
    const items=values('items',8,3).map((s,k)=>{
     const data=String(s?.samples??'').split(/[,\n;]/,5000).map(v=>v.trim()!==''&&Number.isFinite(+v)?+v:null)
     const real=data.filter(v=>v!=null)
     const low=real.length?min(...real):0,high=real.length?max(...real):1
     const levels=data.map(v=>v==null?null:high===low?.5:(high-v)/(high-low))
     return {name:String(s?.name||'Series '+(k+1)),unit:String(s?.unit||''),data,levels}
    })
    const n=items.length
    for(const f of new Set([o.font,o.captionFont]))try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    if(n<3){
     const text='Add at least three data series'
     description(text)
     return(w,h)=>{rect(0,0,w,h,paper);txt(text,w/2,h/2,18,fg,550,'center',w*.9)}
    }
    const makeFormatter=opts=>{
     try{return new Intl.NumberFormat(o.locale,opts)}catch{return new Intl.NumberFormat('en-US',opts)}
    }
    const full=makeFormatter({minimumFractionDigits:o.precision,maximumFractionDigits:o.precision})
    const short=makeFormatter({notation:'compact',maximumFractionDigits:1})
    const last=i=>items[i].data.length-1
    const amount=(i,j,compact=false)=>{
     const item=items[i],value=item.data[j]
     return value==null?'—':(compact?short:full).format(value)+item.unit
    }
    const stamp=j=>labels[j]||'#'+(j+1)
    const read=(i,j)=>items[i].name+', '+stamp(j)+', '+amount(i,j)
    let chosen=clamp(o.initial,0,n-1),index=last(chosen),locked=false
    let target=chosen,turn=target-(reduced||!o.duration?0:.32),start=turn,progress=0
    let followX=0,followY=0,aimX=0,aimY=0,held=null,nodes=[]
    host.style.color=fg
    host.tabIndex=0
    host.setAttribute('role','slider')
    host.setAttribute('aria-label',o.label)
    host.setAttribute('aria-valuemin','1')
    host.setAttribute('aria-valuemax',String(n))
    host.setAttribute('aria-description',items.map((_,i)=>read(i,last(i))).join('. '))
    function announce(){
     host.setAttribute('aria-valuenow',String(chosen+1))
     host.setAttribute('aria-valuetext',read(chosen,index))
     request()
    }
    function rotate(next){
     start=turn;target=round(next);progress=0
     chosen=mod(target,n)
     index=last(chosen);locked=false
     announce()
    }
    function inspect(j,fixed){
     const next=clamp(j,0,last(chosen))
     locked=fixed
     if(next!==index){index=next;announce()}
     else request()
    }
    announce()
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     const step=e.shiftKey?7:1
     if(e.key==='ArrowRight'||e.key==='Enter'||e.key===' ')rotate(target+1)
     else if(e.key==='ArrowLeft')rotate(target-1)
     else if(e.key==='ArrowUp')inspect(index+step,true)
     else if(e.key==='ArrowDown')inspect(index-step,true)
     else if(e.key==='Home')inspect(0,true)
     else if(e.key==='End'||e.key==='Escape')inspect(last(chosen),false)
     else return
     e.preventDefault()
    })
    const local=(node,x,y)=>{
     const X=x-node.x,Y=y-node.y,cs=cos(node.roll),sn=sin(node.roll)
     return [(X*cs+Y*sn)/node.w+.5,(Y*cs-X*sn)/node.h+.5]
    }
    function hit(x,y){
     for(let k=nodes.length-1;k>=0;k--){
       const node=nodes[k]
       if(node.z<-.01)continue
       const [u,v]=local(node,x,y)
       if(u>=0&&u<=1&&v>=0&&v<=1)return {node,u,v}
     }
     return null
    }
    const nearest=u=>round(clamp((u-.078)/.844)*last(chosen))
    on(host,'pointerdown',e=>{
     if(held||e.button!==0)return
     const [x,y]=point(e)
     held={id:e.pointerId,x,y,base:turn,moved:false,pick:hit(x,y)}
     host.setPointerCapture(e.pointerId)
    })
    on(host,'pointermove',e=>{
     const [x,y]=point(e)
     if(held){
       if(e.pointerId!==held.id)return
       if(abs(x-held.x)>5)held.moved=true
       if(held.moved){
         turn=held.base+(held.x-x)/max(96,w*.35)
         host.style.cursor='grabbing'
         request()
       }
       return
     }
     if(e.pointerType!=='mouse')return
     if(o.follow&&!reduced&&o.duration){
       aimX=clamp(x/w)-.5;aimY=clamp(y/h)-.5;request()
     }
     const area=hit(x,y)
     host.style.cursor=area?area.node.i===chosen?'crosshair':'pointer':'grab'
     if(!locked&&progress>=1){
       const j=area?.node.i===chosen&&area.v>.4?nearest(area.u):last(chosen)
       if(index!==j)inspect(j,false)
     }
    })
    function release(e){
     if(!held||e.pointerId!==held.id)return
     const {moved,pick}=held
     held=null;request()
     host.style.cursor='grab'
     if(moved){rotate(turn);return}
     if(e.type!=='pointerup'||!pick)return
     if(pick.node.i!==chosen){
       rotate(round(pick.node.slot))
     }else{
       const j=nearest(pick.u)
       if(pick.v<.36||locked&&index===j)inspect(last(chosen),false)
       else inspect(j,true)
     }
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])on(host,type,release)
    on(host,'pointerleave',()=>{
     aimX=aimY=0
     if(!locked&&index!==last(chosen))inspect(last(chosen),false)
     request()
    })
    let dirtyImage=true
    function load(src){
     if(!src)return null
     const img=element('img')
     img.decoding='async'
     if(/^https?:\/\//i.test(src))img.crossOrigin='anonymous'
     on(img,'load',()=>{dirtyImage=true;request()})
     on(img,'error',request)
     dispose(()=>img.removeAttribute('src'))
     img.src=src
     return img
    }
    const image=load(o.image),mask=load(o.maskImage)
    const layer=()=>{
     const el=element('canvas')
     dispose(()=>{el.width=el.height=1})
     return el
    }
    const back=layer(),subject=layer(),blur=layer()
    // The portable preview inlines the credited WebP. Match its dimensions and payload
    // size as well as its regular URL so replacement photos never inherit this contour.
    // Handle build tools that add a content hash and move the original to a media directory.
    const sampleUrl=/(?:^|\/)portrait-face(?:[.-][\w~-]{6,})?\.webp(?:$|[?#])/.test(String(o.image))
    const originalPrefix='data:image/webp;base64,'
    const inlineSample=String(o.image).startsWith(originalPrefix)&&o.image.length===originalPrefix.length+447668&&o.image.slice(originalPrefix.length+3072,originalPrefix.length+3112)==='oYpt0Y/uR3li2LuXWZ+Ms10eB++oqkrNAPBSJjVW'
    const outline='M695 755 Q684 687 690 674 Q674 626 712 603 Q761 569 823 581 Q868 574 897 614 Q941 647 926 764 Q951 751 940 801 L922 839 L909 846 L899 877 L900 901 Q940 920 975 969 L1091 1024 Q1163 1052 1176 1154 L1246 1650 L1240 2200 L398 2200 L438 1230 Q437 1110 488 1074 L650 977 Q685 929 727 914 L725 897 L705 850 Q688 840 676 774 Q673 742 695 755Z'
    let imageKey=''
    function background(w,h,ratio){
     const key=w+'|'+h+'|'+ratio
     if(!dirtyImage&&key===imageKey)return
     dirtyImage=false;imageKey=key
     const dpr=min(ratio,1.5)
     back.width=subject.width=ceil(w*dpr)
     back.height=subject.height=ceil(h*dpr)
     blur.width=ceil(w*.36);blur.height=ceil(h*.36)
     const base=back.getContext('2d'),face=subject.getContext('2d'),soft=blur.getContext('2d')
     base.scale(dpr,dpr);face.scale(dpr,dpr)
     base.fillStyle=paper;base.fillRect(0,0,w,h)
     if(image?.naturalWidth){
       const iw=image.naturalWidth,ih=image.naturalHeight
       const builtIn=(sampleUrl||inlineSample)&&iw===1680&&ih===2244
       const cut=o.fit==='Cutout'
       const scale=cut?min(w*.9/iw,h/ih)*o.zoom:max(w/iw,h/ih,builtIn?min(h/770,w/782):0)*o.zoom
       const W=iw*scale,H=ih*scale
       const align=(size,span,anchor,focus)=>clamp(size*anchor-span*focus,min(0,size-span),max(0,size-span))
       const x=align(w,W,.5,o.focusX),y=align(h,H,o.faceLevel,o.focusY)
       if(!cut)base.drawImage(image,x,y,W,H)
       if(cut||mask?.naturalWidth||builtIn){
         face.save()
         if(builtIn&&!cut&&!mask?.naturalWidth){
           face.translate(x,y)
           face.scale(W/1680,H/2244)
           face.clip(new win.Path2D(outline))
           face.drawImage(image,0,0,1680,2244)
         }else{
           face.drawImage(image,x,y,W,H)
           if(mask?.naturalWidth){
             face.globalCompositeOperation='destination-in'
             face.drawImage(mask,x,y,W,H)
           }
         }
         face.restore()
       }
     }
     soft.filter='blur(8px)'
     soft.drawImage(back,0,0,blur.width,blur.height)
     soft.drawImage(subject,0,0,blur.width,blur.height)
    }
    function arrange(w,h){
     const phone=w<580
     const panelWidth=min(w*(phone?.526:.31),h*.613)*o.size
     const sideWidth=min(panelWidth*.807,w*(phone?.274:.235))
     const radius=min(w*o.radius,w*.47-sideWidth*.55)
     const set=[]
     for(let i=0;i<n;i++){
       // Four spatial positions. Extra records enter as a rear panel leaves.
       const offset=mod(i-turn+n*.5,n)-n*.5
       if(abs(offset)>=min(2,n*.5))continue
       const a=offset*PI*.5,z=cos(a),s=sin(a)
       const front=pow(max(0,z),2.65)
       const alpha=(1-smooth(1.11,n===3?1.5:1.9,abs(offset)))*(.64+.36*clamp(z+1))
       if(alpha<.015)continue
       const x=w*.5+radius*s+followX*z*w*.016
       const roll=s*o.tilt+followX*.027
       let W=lerp(sideWidth,panelWidth,front)
       const taper=.105*s
       const aspect=.576+(phone?.111*(1-smooth(112,164,W)):0)
       const extentX=abs(cos(roll))+abs(sin(roll))*aspect*(1+abs(taper))
       W=min(W,(min(x,w-x)-max(6,w*.027))*2/extentX)
       const H=W*aspect
       const box=(abs(sin(roll))*W+abs(cos(roll))*H*(1+abs(taper)))*.5
       const pitch=phone?max(o.depth,.342):o.depth
       let y=h*(o.level-pitch*(1-z)+followY*.026*z)
       const safe=box+h*.04
       y=clamp(y,safe,h-safe)
       set.push({i,slot:turn+offset,z,x,y,roll,taper,w:W,h:H,alpha})
     }
     return set.sort((a,b)=>a.z-b.z)
    }
    function fit(label,w,size,weight){
     let s=String(label)
     if(width(s,size,weight,o.font,-.015)<=w)return s
     const chars=Array.from(s).slice(0,100)
     while(chars.length>1&&width(chars.join('')+'…',size,weight,o.font,-.015)>w)chars.pop()
     return chars.join('')+'…'
    }
    function plot(node,w,h,ratio){
     const {i,x,y,roll,taper,w:W,h:H,alpha}=node
     const color=c(i),active=i===chosen,item=items[i]
     const j=active?index:last(i)
     const r=min(28,max(8,W*.075))
     const compact=W<(active?127:144)
     const pad=W*.078
     const V=(p,rate)=>H*(.5+(rate-.5)*(1+taper*(1-2*p/W)))
     // The outer edge recedes. Text baselines and plotted samples follow the same plane.
     const pane=()=>{
       ctx.beginPath()
       ctx.moveTo(r,V(r,0));ctx.lineTo(W-r,V(W-r,0))
       ctx.quadraticCurveTo(W,V(W,0),W,V(W,0)+r)
       ctx.lineTo(W,V(W,1)-r);ctx.quadraticCurveTo(W,V(W,1),W-r,V(W-r,1))
       ctx.lineTo(r,V(r,1));ctx.quadraticCurveTo(0,V(0,1),0,V(0,1)-r)
       ctx.lineTo(0,V(0,0)+r);ctx.quadraticCurveTo(0,V(0,0),r,V(r,0))
       ctx.closePath()
     }
     const baseline=(v,draw)=>{
       ctx.save();ctx.transform(1,(V(W,v)-V(0,v))/W,0,1,0,V(0,v))
       draw()
       ctx.restore()
     }
     ctx.save();ctx.globalAlpha=alpha
     ctx.translate(x,y);ctx.rotate(roll);ctx.translate(-W*.5,-H*.5)
     ctx.save()
     ctx.shadowColor=rgba('#000000',.35);ctx.shadowOffsetY=H*.07*ratio;ctx.shadowBlur=H*.22*ratio
     pane();ctx.fillStyle=rgba(o.panel,.18);ctx.fill()
     ctx.restore()
     ctx.save();pane();ctx.clip()
     if(!o.opaque){
       ctx.save();ctx.setTransform(ratio,0,0,ratio,0,0)
       ctx.drawImage(blur,0,0,w,h);ctx.restore()
     }
     ctx.fillStyle=o.opaque?o.panel:rgba(o.panel,o.opacity)
     ctx.fillRect(0,-H*.1,W,H*1.2)
     ctx.restore()
     pane();ink(rgba(fg,active?.43:.32),1)
     const labelSize=clamp(W*.056,10,19)
     const captionSize=clamp(W*.043,9,14)
     const stampText=stamp(j)
     const stampW=min(W*.36,width(stampText,captionSize,500,o.captionFont,.012))
     const available=W-2*pad-(compact?0:stampW+8)
     const title=fit(item.name,available,labelSize,520)
     baseline(.159,()=>{
       txt(title,pad,0,labelSize,fg,520,'left',available,o.font,-.015)
       if(!compact)cap(stampText,W-pad,0,captionSize,mix(o.panel,fg,.81),'right',stampW+1)
     })
     const value=amount(i,j)
     const size=clamp(W*.135,16,52)
     const pretty=compact&&width(value,size,o.weight)>W-pad*2?amount(i,j,true):value
     baseline(.372,()=>txt(pretty,pad,0,size,fg,o.weight,'left',W-pad*2,o.font,-.036))
     const graphY=H*.567,span=W-2*pad
     const X=k=>pad+span*(last(i)?k/last(i):.5)
     const Y=(v,k)=>V(X(k),.567+.313*v)
     const parts=[]
     let list=[]
     for(let k=0;k<item.levels.length;k++){
       const v=item.levels[k]
       if(v==null){if(list.length)parts.push(list);list=[];continue}
       list.push([X(k),Y(v,k)])
     }
     if(list.length)parts.push(list)
     const lw=clamp(W*.0085,1.35,3.8)
     const tint=stops(ctx.createLinearGradient(0,graphY,0,H*.963),[rgba(color,.26),rgba(color,.006)])
     for(const pts of parts){
       if(pts.length<2){circle(ctx,...pts[0],lw,color);continue}
       trace(pts,pts.length<2*span)
       ink(color,lw)
       ctx.lineTo(pts.at(-1)[0],V(pts.at(-1)[0],.952));ctx.lineTo(pts[0][0],V(pts[0][0],.952));ctx.closePath()
       ctx.fillStyle=tint;ctx.fill()
     }
     const v=item.levels[j]
     if(active&&(locked||j!==last(i)))line(X(j),H*.533,X(j),H*.924,rgba(fg,.53),max(.7,lw*.44))
     if(v!=null){
       circle(ctx,X(j),Y(v,j),lw*2.39,o.panel)
       circle(ctx,X(j),Y(v,j),lw*1.63,color)
     }
     ctx.restore()
    }
    return (w,h,t,dt,ratio)=>{
     const still=reduced||o.duration===0
     if(!held){
       progress=still?1:clamp(progress+dt/o.duration)
       turn=lerp(start,target,1-pow(1-progress,3.45))
       if(progress<1)animate()
     }
     const f=still?1:1-exp(-dt/.145)
     followX=lerp(followX,still?0:aimX,f);followY=lerp(followY,still?0:aimY,f)
     if(!still&&abs(followX-aimX)+abs(followY-aimY)>.0005)animate()
     background(w,h,ratio)
     ctx.drawImage(back,0,0,w,h)
     nodes=arrange(w,h)
     for(const node of nodes)if(node.z<0)plot(node,w,h,ratio)
     ctx.drawImage(subject,0,0,w,h)
     for(const node of nodes)if(node.z>=0)plot(node,w,h,ratio)
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
