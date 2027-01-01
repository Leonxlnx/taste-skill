// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#fafafa",
  "ink": "#282731",
  "colors": [
    "#4037ef",
    "#ffffff",
    "#9992fc"
  ],
  "data": [
    {
      "name": "Figma",
      "src": "media/devicon/figma.png",
      "x": 24,
      "y": 71
    },
    {
      "name": "TypeScript",
      "src": "media/devicon/typescript.png",
      "x": 39,
      "y": 89
    },
    {
      "name": "React",
      "src": "media/devicon/react.png",
      "x": 78,
      "y": 59
    },
    {
      "name": "VS Code",
      "src": "media/devicon/vscode.png",
      "x": 71,
      "y": 81
    },
    {
      "name": "Blender",
      "src": "media/devicon/blender.png",
      "x": 58,
      "y": 86
    },
    {
      "name": "Vite",
      "src": "media/devicon/vitejs.png",
      "x": 45,
      "y": 65
    },
    {
      "name": "Python",
      "src": "media/devicon/python.png",
      "x": 12,
      "y": 52
    }
  ],
  "nx": 5,
  "ny": 6,
  "icon": 0.037,
  "favored": 5,
  "xLabel": "Study time",
  "xUnit": "h",
  "yLabel": "Workshop score",
  "yUnit": "%",
  "frontier": true,
  "preferHigherX": false,
  "preferHigherY": true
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
function readSamples(data,signed=false,otherwise='0,1,0'){
  const parse=v=>Array.isArray(v)?v.slice(0,100000):String(v??'').trim().slice(0,2000000).split(/[\s,;]+/)
  const samples=parse(data).map(Number).filter(x=>Number.isFinite(x)).map(x=>signed?x:abs(x))
  if(samples.length<2)return parse(otherwise).map(Number)
  return samples
}
function sampleAt(arr,u,wrap=false){
  const n=arr.length,a=wrap?mod(u,n):clamp(u,0,n-1),i=floor(a)
  return lerp(arr[i],arr[(i+1)%n],a-i)
}
function reduceSamples(arr,n,mode='peak'){
  return range(n,i=>{
    if(n>=arr.length)return sampleAt(arr,i*(arr.length-1)/max(1,n-1))
    const a=floor(i*arr.length/n),b=floor((i+1)*arr.length/n)
    let sum=0,peak=0
    for(let j=a;j<b;j++){
      sum+=arr[j]*arr[j]
      if(abs(arr[j])>abs(peak))peak=arr[j]
    }
    return mode==='rms'?sqrt(sum/(b-a)):peak
  })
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
  const limits={"nx":[2,12,1],"ny":[2,12,1],"icon":[0.016,0.082,0.001],"favored":[1,20,1]}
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
  const host=element('div',root,'view-trade-off-plot-with-directly-labeled-marks')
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
    const {trace,ticks,plot,stroke}=seriesPlot(ctx,{cap,line,ink})
    const pts=values('data',20).map(p=>({...p,x:num(p.x),y:num(p.y),pic:load(p)}))
    const minimizeX=o.preferHigherX?-1:1,minimizeY=o.preferHigherY?-1:1
    const best=pts.map((p,i)=>!pts.some(q=>q!==p&&minimizeX*(q.x-p.x)<=0&&minimizeY*(q.y-p.y)<=0&&(q.x!==p.x||q.y!==p.y)))
    const limitsOf=a=>{
     const lo=min(...a),hi=max(...a),r=hi-lo||max(1,abs(hi))
     return [lo-r*.134,hi+r*.144]
    }
    let hits=[]
    const caption=p=>p.x+o.xUnit+'  /  '+p.y+o.yUnit
    const pick=cursor(pts.length,o.favored-1,(x,y)=>hits.findLast(f=>x>=f.x&&y>=f.y&&x<=f.x+f.width&&y<=f.y+f.height)?.i??-1,i=>pts[i].name+' '+caption(pts[i]),{name:o.xLabel+' and '+o.yLabel,click:true})
    return (w,h)=>{
     const compact=w<510,active=pick(),x=w*.115,y=h*.193,W=w*.797,H=h*.626,fs=min(h*.035,w*.028),u=min(w,h)
     rect(0,0,w,h,paper)
     const {X,Y}=plot(x,y,W,H,...limitsOf(pts.map(p=>p.x)),...limitsOf(pts.map(p=>p.y)),{ink:o.ink,size:w<360?max(9.5,fs*.781):fs*.781,nx:min(o.nx,compact?4:8),ny:o.ny,weight:.778,fx:v=>v+o.xUnit,fy:v=>v+o.yUnit})
     txt(o.yLabel,x,h*.091,fs*1.181,o.ink,554,'left',W*.478)
     txt(o.xLabel+' →',x+W,h*.091,fs*1.181,o.ink,554,'right',W*.478)
     const xy=pts.map(p=>[X(p.x),Y(p.y)])
     if(o.frontier)stroke(xy.filter((_,i)=>best[i]).sort(([x],[y])=>x-y),c(2),u*.0025,[4,4],false)
     const rad=fs*.332,dim=u*o.icon
     hits=[]
     const occupied=xy.map(([x,y])=>[x-rad*1.4,y-rad*1.4,rad*2.8,rad*2.8])
     const cross=([x,y,w,h],[a,b,c,d])=>max(0,min(x+w,a+c)-max(x,a))*max(0,min(y+h,b+d)-max(y,b))
     const order=[active,...pts.map((_,i)=>i).filter(i=>i!==active)]
     const positions=[]
     for(let i of order){
       const [a,b]=xy[i],p=pts[i],lit=i===active,padding=(lit?.622:.183)*fs
       const titleSize=lit?fs*1.043:fs*.963,bd=dim+padding*2+fs*.298
       const bw=min(max(width(p.name,titleSize,558)+bd,lit?width(caption(p),w<360?9.5:fs*.887,500,smallFace)+padding*2:0),W*(lit?.383:w<500?.366:.27)),bh=padding*2+max(dim,titleSize)+(lit?fs*1.49:0)
       let choice=null,score=Infinity
       for(let [vx,vy] of [[0,-1],[1,0],[0,1],[-1,0],[1,-1],[-1,-1],[1,1],[-1,1]]){
         const x1=a+vx*(rad+fs*.56+bw*.5)-bw*.5,y1=b+vy*(rad+fs*.491+bh*.5)-bh*.5
         const X0=clamp(x1,x*.548,w*.972-bw),Y0=clamp(y1,y*.757,h*.902-bh)
         const box=[X0,Y0,bw,bh]
         const loss=hypot(X0-x1,Y0-y1)*fs+hypot(X0+bw*.5-a,Y0+bh*.5-b)*.033+occupied.reduce((s,r)=>s+cross(r,box)*16,0)
         if(loss<score){choice=box;score=loss}
       }
       occupied.push(choice)
       positions[i]=[...choice,padding,titleSize]
     }
     for(let i of [...order].reverse()){
       const p=pts[i],lit=i===active,[a,b]=xy[i],[left,top,bw,bh,pad,type]=positions[i]
       if(lit){
         ctx.save();ctx.shadowColor=rgba(o.ink,.124);ctx.shadowBlur=u*.035;ctx.shadowOffsetY=u*.008
         rect(left,top,bw,bh,c(1),fs*.389,rgba(o.ink,.116),.861);ctx.restore()
         rect(left+fs*.132,top+bh-fs*.256,bw-fs*.264,fs*.256,c(0),fs*.153)
         cap(caption(p),left+pad,top+bh-pad-fs*.481,w<360?9.5:fs*.811,o.ink,'left',bw-pad*2)
       }else rect(left,top,bw,bh,rgba(paper,.775),fs*.296)
       const mid=top+pad+max(dim,type)*.5
       show(p.pic,left+pad,mid-dim*.5,dim,dim,'contain')
       txt(p.name,left+pad+dim+fs*.297,mid,type,o.ink,lit?638:511,'left',bw-2*pad-dim-fs*.297)
       hits.push({x:left,y:top,width:bw,height:bh,i})
     }
     for(let i of [...order].reverse()){
       const [a,b]=xy[i],lit=i===active
       circle(ctx,a,b,rad*1.337,paper);circle(ctx,a,b,rad,lit?c(0):o.ink)
       if(lit)arc(a,b,rad*1.764,0,tau,c(0),1.234)
       hits.push({x:a-14,y:b-14,width:28,height:28,i})
     }
    }
  }
}
