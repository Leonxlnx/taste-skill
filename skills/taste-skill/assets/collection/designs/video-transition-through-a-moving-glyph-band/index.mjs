// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"IBM Plex Mono\", monospace",
  "image": "media/valley/field.webp",
  "zoom": 1,
  "focusX": 0.5,
  "focusY": 0.5,
  "pointerX": 0.399,
  "pointerY": 0.602,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "backImage": "media/valley/boardwalk.webp",
  "rearX": 0.5,
  "rearY": 0.5,
  "rearZoom": 1,
  "label": "Move the glyph band through the footage",
  "paper": "#0a110e",
  "ink": "#efff8d",
  "columns": 97,
  "band": 0.173,
  "blocks": 4,
  "disturbance": 0.144,
  "weight": 612,
  "threshold": 0.439,
  "marks": ".·=+:x*#%",
  "speed": 0.306,
  "reverse": false,
  "seed": 651,
  "movie": "",
  "secondMovie": ""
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
function noise(seed){
  const samples=new Float32Array(65536),pick=random(seed)
  for(let i=0;i<samples.length;i++)samples[i]=pick()
  const at=(x,y)=>samples[((y&255)<<8)+(x&255)]
  return (x,y)=>{
    const i=floor(x),j=floor(y),u=x-i,v=y-j
    const a=u*u*(3-2*u),b=v*v*(3-2*v)
    return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b)
  }
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"zoom":[1,3.8,0.01],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"rearX":[0,1,0.005],"rearY":[0,1,0.005],"rearZoom":[1,3.8,0.01],"weight":[200,900,10],"columns":[27,181,1],"blocks":[1,9,1],"band":[0.06,0.412,0.001],"threshold":[0.08,0.94,0.002],"disturbance":[0,0.413,0.001]}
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
  const host=element('div',root,'view-video-transition-through-a-moving-glyph-band')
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

    function frame(art,maxPixels=1700000,dim={}) {
     let key='',tile=null
     const ready=decodedPixels(art)
     return (W=w,H=h,zoom=o.zoom||1,x=o.focusX??.5,y=o.focusY??.5)=>{
       if(!ready())return null
       const r=min(ratio,sqrt(maxPixels/max(1,W*H))),iw=max(1,round(W*r)),ih=max(1,round(H*r))
       const next=[iw,ih,zoom,x,y].join('/')
       if(next===key)return tile
       if(!tile)tile=element('canvas')
       tile.width=iw;tile.height=ih
       const p=tile.getContext('2d',{willReadFrequently:!!dim.read})
       p.imageSmoothingQuality='high'
       if(dim.filter)p.filter=dim.filter
       show(art,(1-zoom)*iw*x,(1-zoom)*ih*y,iw*zoom,ih*zoom,'cover',x,y,p)
       if(dim.filter)p.filter='none'
       if(dim.finish)dim.finish(p,iw,ih)
       key=next
       return tile
     }
    }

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
    // Cache a single registered source for each crop. Changing a viewport replaces the crop.
    // The knob is also the resting phase used by a reduced-motion or paused view.


    const front=frame(art),rear=frame(load(o.backImage))
    function plates(W=w,H=h){return [front(W,H),rear(W,H,o.rearZoom,o.rearX,o.rearY)]}

    const noiseAt=noise(o.seed)
    function video(url){
     if(!url)return null
     const v=element('video'),tile=element('canvas'),p=tile.getContext('2d',{willReadFrequently:true})
     v.muted=true;v.defaultMuted=true;v.playsInline=true;v.loop=true;v.crossOrigin='anonymous';v.preload='metadata'
     let failed=false
     const update=()=>{
       if(!alive||failed||!visible||reduced||doc.hidden){v.pause();return}
       if(v.paused&&v.readyState>=2)v.play().catch(()=>{})
     }
     on(v,'loadeddata',()=>{update();request()})
     on(v,'error',()=>{failed=true;v.pause()})
     on(v,'timeupdate',request)
     on(query,'change',update);on(doc,'visibilitychange',update)
     if(win.IntersectionObserver){
       const watch=new win.IntersectionObserver(([entry])=>{if(!entry.isIntersecting)v.pause();else update()})
       watch.observe(host);dispose(()=>watch.disconnect())
     }
     v.src=url
     dispose(()=>{v.pause();v.removeAttribute('src');v.load()})
     return(a,W,H,x,y,zoom)=>{
       if(failed||reduced||v.readyState<2||!v.videoWidth||!a)return a
       if(tile.width!==a.width||tile.height!==a.height){tile.width=a.width;tile.height=a.height}
       const size=zoom*max(tile.width/v.videoWidth,tile.height/v.videoHeight)
       p.drawImage(v,(tile.width-v.videoWidth*size)*x,(tile.height-v.videoHeight*size)*y,v.videoWidth*size,v.videoHeight*size)
       return tile
     }
    }
    const va=video(o.movie),vb=video(o.secondMovie)
    let glyphs
    function alphabet(){
     const plate=element('canvas');plate.width=plate.height=36
     const g=plate.getContext('2d',{willReadFrequently:true})
     const choices=Array.from(o.marks||defaults.marks).slice(0,39)
     const scores=choices.map(k=>{
       g.clearRect(0,0,36,36);g.font=o.weight+' 28px '+face;g.textAlign='center';g.textBaseline='middle'
       g.fillText(k,18,18)
       const buf=g.getImageData(0,0,36,36).data
       let mass=0;for(let i=3;i<buf.length;i+=4)mass+=buf[i]
       return [k,mass]
     })
     return scores.sort((a,b)=>a[1]-b[1]).map(p=>p[0])
    }
    doc.fonts?.ready?.then(()=>{glyphs=null;request()})
    const average=element('canvas'),low=average.getContext('2d',{willReadFrequently:true})
    return(w,h,t,dt,ratio)=>{
     const [v,z]=through(t,dt),[a,b]=plates()
     if(!a||!b){rect(0,0,w,h,paper);return}
     const A=va?va(a,w,h,o.focusX,o.focusY,o.zoom):a
     const B=vb?vb(b,w,h,o.rearX,o.rearY,o.rearZoom):b
     if(v<.002||v>.998){ctx.drawImage(v>.5?B:A,0,0,w,h);return}
     if(!glyphs)glyphs=alphabet()
     const step=max(w,h)/o.columns,n=ceil(w/step),m=ceil(h/step)
     if(average.width!==n||average.height!==m){average.width=n;average.height=m}
     low.drawImage(A,0,0,n,m)
     low.globalAlpha=v;low.drawImage(B,0,0,n,m);low.globalAlpha=1
     const pixels=low.getImageData(0,0,n,m).data
     const size=o.band+o.disturbance*.61,at=lerp(-size,1+size,v)
     const frontMask=new Path2D(),rearMask=new Path2D(),cells=[]
     rect(0,0,w,h,paper)
     const snap=p=>round(p*ratio)/ratio
     for(let j=0;j<m;j++)for(let i=0;i<n;i++){
       const k=floor(i/o.blocks),l=floor(j/o.blocks)
       const row=(j+.5)*step/h
       const density=noiseAt(k*3.47+11,l*2.35)
       const curve=o.disturbance*((noiseAt(k*.29,61)-.5)*.81+(density-.5)*.63)
       const d=(o.reverse?row:1-row)-at+curve
       const q=d/o.band
       const x=snap(step*i),y=snap(step*j),W=snap((i+1)*step)-x,H=snap((j+1)*step)-y
       if(q>.55&&density>.73||q>.8)frontMask.rect(x,y,W,H)
       else if(q<-.56&&density<.32||q<-.77)rearMask.rect(x,y,W,H)
       else if(abs(q)<.54||density>.68){
         const idx=(j*n+i)*4
         const brightness=(.23*pixels[idx]+.67*pixels[idx+1]+.1*pixels[idx+2])/255
         const a=clamp(brightness-o.threshold+.551+.29*(z-.5))
         cells.push([x+.5*W,y+.52*H,brightness,a])
       }
     }
     ctx.save();ctx.clip(frontMask);ctx.drawImage(A,0,0,w,h);ctx.restore()
     ctx.save();ctx.clip(rearMask);ctx.drawImage(B,0,0,w,h);ctx.restore()
     ctx.font=o.weight+' '+step*1.249+'px '+face;ctx.textBaseline='middle';ctx.textAlign='center'
     const colors=range(42,i=>mix(paper,o.ink,.244+.756*(i/41)**.75))
     for(const [x,y,val,a] of cells){
       ctx.fillStyle=colors[round(a*41)]
       ctx.fillText(glyphs[round(a*(glyphs.length-1))],x,y)
     }
    }
  }
}
