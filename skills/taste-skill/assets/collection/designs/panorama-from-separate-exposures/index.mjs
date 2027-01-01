// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "label": "Photo sequence",
  "first": 6,
  "wrap": false,
  "swipe": 0.22,
  "duration": 0.64,
  "paper": "#11100e",
  "ink": "#eeeada",
  "colors": [
    "#ffa647",
    "#838984"
  ],
  "items": [
    {
      "name": "Frame 01",
      "src": "",
      "bias": 3
    },
    {
      "name": "Frame 02",
      "src": "",
      "bias": 7
    },
    {
      "name": "Frame 03",
      "src": "",
      "bias": 5
    },
    {
      "name": "Frame 04",
      "src": "",
      "bias": 0
    },
    {
      "name": "Frame 05",
      "src": "",
      "bias": 4
    },
    {
      "name": "Frame 06",
      "src": "",
      "bias": -3
    },
    {
      "name": "Frame 07",
      "src": "",
      "bias": 6
    },
    {
      "name": "Frame 08",
      "src": "",
      "bias": 2
    },
    {
      "name": "Frame 09",
      "src": "",
      "bias": -1
    },
    {
      "name": "Frame 10",
      "src": "",
      "bias": 0
    }
  ],
  "image": "media/fieldworks/station-3.webp",
  "project": "Station 9a",
  "credit": "D. Scott   /   J. Irwin",
  "panWidth": 6.94,
  "panHeight": 0.733,
  "gap": 0.0017,
  "strip": 0.108,
  "rules": true,
  "alignedPanels": false,
  "expanded": false,
  "activeWidth": 0.62,
  "centres": "",
  "onePanorama": false,
  "magnification": 1.94,
  "motionBand": false,
  "bandTop": 0,
  "bandBottom": 1,
  "slope": 0,
  "feather": 0.004,
  "stationary": ""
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
  const limits={"first":[1,45,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"panWidth":[2.5,14,0.01],"panHeight":[0.35,0.8,0.005],"gap":[0,0.03,0.0001],"strip":[0.06,0.165,0.005],"activeWidth":[0.1,0.94,0.01],"magnification":[1,4,0.02],"bandTop":[0,1,0.001],"bandBottom":[0,1,0.001],"slope":[-0.7,0.7,0.001],"feather":[0.002,0.08,0.001]}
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
  const host=element('div',root,'view-panorama-from-separate-exposures')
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
    const items=values('items',45).map((s,i)=>({...s,art:load(s),i}))
    const N=items.length
    let now=clamp(round(o.first)-1,0,N-1),target=now,position=now,previous=now,down=null,dragged=false,progress=1
    const within=(i,n=N)=>mod(i+n/2,n)-n/2
    const offset=(i,v=position)=>o.wrap?within(i-v):i-v
    let hitAreas=[]
    function hit(i,x,y,W,H,rotation=0){
      if(!(W>0&&H>0))return
      const ca=cos(rotation),sa=sin(rotation)
      hitAreas.push([i,(a,b)=>abs((a-x)*ca+(b-y)*sa)<=W*.5&&abs((b-y)*ca-(a-x)*sa)<=H*.5])
    }
    function under(x,y){
     for(let i=hitAreas.length-1;i>=0;i--)if(hitAreas[i][1](x,y))return hitAreas[i][0]
     return -1
    }

    let expanded=!!o.expanded
    const widths=items.map((s,i)=>share(i))
    const centres=String(o.centres||'').split(',').map(s=>s.trim()===''?.5:clamp(num(s.trim(),50)*.01))
    function share(i){
     if(!expanded||N===1)return 1/N
     const main=max(1/N,o.activeWidth)
     return i===now?main:(1-main)/(N-1)
    }
    function emit(){
     announce()
     root.dispatchEvent(new win.CustomEvent('exposure:change',{detail:{index:now,expanded:!!(o.alignedPanels&&expanded),name:items[now].name||''}}))
     request()
    }
    on(root,'exposure:seek',e=>{
     const d=e.detail||{}
     if(Number.isFinite(d.index))seek(clamp(round(d.index),0,N-1),false,d.expanded)
     else if(typeof d.expanded==='boolean'&&d.expanded!==expanded){expanded=d.expanded;emit()}
    })
    function announce(){
      host.setAttribute('aria-valuenow',String(now+1))
      host.setAttribute('aria-valuetext',(now+1)+' / '+N+' · '+String(items[now].name||'')+(o.alignedPanels?(expanded?' · Detail':' · Overview'):''))
    }
    function seek(k,exact=false,open=true){
     const step=round(k)
     const old=now
     now=o.wrap?mod(step,N):clamp(step,0,N-1)
     const state=expanded
     if(o.alignedPanels)expanded=!!open
     if(now!==old){previous=old;progress=reduced?1:0}
     if(now!==old||expanded!==state)emit()
     target=o.wrap?(exact?step:position+within(now-position)):now
     if(reduced)position=target
     request()
    }
    function move(delta){seek(round(target)+delta,true)}
    function advance(dt){
     const ease=reduced?1:1-exp(-8*dt/o.duration)
     if(!down||!dragged)position=lerp(position,target,ease)
     progress=reduced?1:clamp(progress+dt/o.duration)
     if((!down&&abs(position-target)>.00025)||progress<1)animate()
     else if(!down){position=now;target=now}
     hitAreas=[]
     return smooth(0,1,progress)
    }
    host.tabIndex=0
    host.style.cursor='pointer'
    host.style.touchAction='pan-y'
    host.setAttribute('role','slider')
    host.setAttribute('aria-label',o.label||'Gallery')
    host.setAttribute('aria-valuemin','1');host.setAttribute('aria-valuemax',String(N))
    announce()
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     if(o.alignedPanels&&(e.key==='Enter'||e.key==='Escape')){seek(now,false,e.key==='Enter'&&!expanded);e.preventDefault();return}
     if(e.key==='End'||e.key==='Home')seek(e.key==='Home'?0:N-1)
     else if(e.key==='ArrowRight'||e.key==='ArrowUp'||e.key===' ')move(1)
     else if(e.key==='ArrowLeft'||e.key==='ArrowDown')move(-1)
     else return
     e.preventDefault()
    })
    on(host,'pointerdown',e=>{
     if(e.button!==0||down)return
     const [x,y]=point(e)
     down={p:e.pointerId,x,y,pos:position}
     dragged=false
     host.setPointerCapture(e.pointerId)
    })
    on(host,'pointermove',e=>{
     if(!down||down.p!==e.pointerId)return
     const [x,y]=point(e),dx=x-down.x
     if(!dragged&&abs(dx)<6)return
     dragged=true;host.style.cursor='grabbing'
     const v=down.pos-dx/max(54,w*o.swipe)
     position=o.wrap?v:clamp(v,0,N-1)
     seek(round(position),true)
     if(!reduced)position=o.wrap?v:clamp(v,0,N-1)
     request()
    })
    on(host,'pointerup',e=>{
     if(!down||down.p!==e.pointerId)return
     const [x,y]=point(e)
     down=null;host.style.cursor='pointer'
     if(dragged)seek(round(position),true)
     else{
       const i=under(x,y)
       if(o.alignedPanels&&i>=0)seek(i,false,i!==now||!expanded)
       else if(i>=0&&i!==now)seek(i)
       else if(!o.wrap&&now===N-1&&x>=w*.5)move(-1)
       else if(!o.wrap&&now===0&&x<w*.5)move(1)
       else move(x<w*.5?-1:1)
     }
    })
    on(host,'lostpointercapture',e=>{if(down&&down.p===e.pointerId){down=null;host.style.cursor='pointer';seek(round(position),true)}})
    const panorama=o.onePanorama&&o.alignedPanels
    const source=(panorama||items.some(s=>!s.src))?load(o.image):null
    let closer=expanded?1:0
    const spots=items.map((s,i)=>o.centres.trim()&&Number.isFinite(centres[i])?centres[i]:(i+.5)/N)
    // A trail belongs to the individual exposure. The shared horizontal band
    // can cover the whole photo or isolate one moving subject in the frame.
    // The source texture and stationary foreground always stay in registration.
    const trails=new Map()
    function trackMotion(s,src){
     if(!o.motionBand||!src?.naturalWidth||!(num(s.trail)>0))return null
     if(trails.has(s.i))return trails.get(s.i)
     const width=min(1920,src.naturalWidth),height=max(1,round(width*src.naturalHeight/src.naturalWidth))
     const plate=element('canvas');plate.width=width;plate.height=height
     const g=plate.getContext('2d')
     g.drawImage(src,0,0,width,height)
     const r=max(1,round(clamp(num(s.trail),0,.22)*width/2))
     const slope=num(o.slope,0),soft=max(.002,o.feather)
     const begin=min(o.bandTop,o.bandBottom),end=max(o.bandTop,o.bandBottom)
     const y0=max(0,Math.floor((begin-abs(slope)-soft)*height)),y1=min(height,Math.ceil((end+abs(slope)+soft)*height))
     if(y1<=y0)return null
     const keep=String(o.stationary||'').split(',').map(p=>p.trim().split(':').map(Number)).filter(p=>p.length===2&&p.every(Number.isFinite))
     const open=Float32Array.from({length:width},(_,x)=>{
       let a=1,u=x/width
       for(const [lo,hi] of keep)a*=1-smooth(lo-soft,lo,u)*(1-smooth(hi,hi+soft,u))
       return a
     })
     try{
       const shot=g.getImageData(0,y0,width,y1-y0),rgba=shot.data
       const power=Float32Array.from({length:256},(_,c)=>Math.pow(c/255,2.2))
       const prefix=new Float64Array((width+1)*3)
       for(let y=y0;y<y1;y++){
         const off=(y-y0)*width*4
         for(let x=0;x<width;x++)for(let ch=0;ch<3;ch++)prefix[3*x+3+ch]=prefix[3*x+ch]+power[rgba[off+x*4+ch]]
         for(let x=0;x<width;x++){
           const t=y/height-x/width*slope
           const a=smooth(begin-soft,begin+soft,t)*(1-smooth(end-soft,end+soft,t))*open[x]
           if(a<.002)continue
           const l=max(0,x-r),right=min(width,x+r+1)
           for(let ch=0;ch<3;ch++){
             const old=rgba[off+x*4+ch],v=(prefix[right*3+ch]-prefix[l*3+ch])/(right-l)
             rgba[off+x*4+ch]=255*Math.pow(clamp(lerp(power[old],v,a)),1/2.2)
           }
         }
       }
       g.putImageData(shot,0,y0)
     }catch{trails.set(s.i,null);return null}
     trails.set(s.i,plate);return plate
    }
    function frame(s,x,y,W,H){
     ctx.save()
     rect(x,y,W,H,paper)
     if(s.art?.naturalWidth){
       const f=centres[s.i]??.5,k=s.art.naturalWidth/s.art.naturalHeight
       const slice=min(1,W/max(.01,k*H))
       const pos=slice<1?clamp((f-slice*.5)/(1-slice)):.5
       const trail=trackMotion(s,s.art)
       if(trail){
         const scale=max(W/trail.width,H/trail.height),a=min(trail.width,W/scale),b=min(trail.height,H/scale)
         ctx.drawImage(trail,(trail.width-a)*(o.alignedPanels?pos:.5),(trail.height-b)*.5,a,b,x,y,W,H)
       }else show(s.art,x,y,W,H,'cover',o.alignedPanels?pos:.5,.5)
     }
     else if(source?.naturalWidth)ctx.drawImage(source,s.i*source.naturalWidth/N,0,source.naturalWidth/N,source.naturalHeight,x,y,W,H)
     if(s.bias)rect(x,y,W,H,rgba(s.bias>0?o.ink:paper,clamp(abs(num(s.bias))*.01,0,.8)))
     ctx.restore()
    }
    return(w,h,t,dt)=>{
     advance(dt)
     rect(0,0,w,h,paper)
     if(panorama&&source?.naturalWidth){
       const goal=Number(expanded)
       closer=lerp(closer,goal,reduced?1:1-exp(-8*dt/o.duration))
       if(abs(goal-closer)>.00025)animate()
       else closer=goal
       // One source, one scale. Preserve the subject's proportions between stops.
       const u=clamp(position,0,N-1),k=Math.floor(u)
       const focus=lerp(spots[k],spots[min(k+1,N-1)],u-k)
       const scale=max(w/source.naturalWidth,h/source.naturalHeight)*exp(log(o.magnification)*closer)
       const W=source.naturalWidth*scale,H=source.naturalHeight*scale
       const x=clamp(w*.5-W*focus,w-W,0)
       ctx.drawImage(source,x,(h-H)*.5,W,H)
       for(let i=0;i<N;i++){
         const l=i?x+W*(spots[i-1]+spots[i])*.5:0
         const r=i===N-1?w:x+W*(spots[i]+spots[i+1])*.5
         hit(i,(l+r)/2,h/2,r-l,h)
       }
       return
     }
     if(o.alignedPanels){
       // Share the remaining pixels instead of adding independent rounded widths.
       const g=min(w/max(1,N*3),w*o.gap)
       const area=w-(N-1)*g
       const ease=reduced?1:1-exp(-7.2*dt/o.duration)
       let x=0
       items.forEach((s,i)=>{
         const goal=share(i)
         widths[i]=lerp(widths[i],goal,ease)
         if(abs(widths[i]-goal)*area>.08)animate()
         const right=i===N-1?w:x+widths[i]*area
         const left=round(x*ratio)/ratio,R=round(right*ratio)/ratio
         if(R>left){
           frame(s,left,0,R-left,h)
           hit(i,(left+R)/2,h/2,R-left,h)
         }
         x=right+g
       })
       return
     }
     const H=h*min(o.panHeight,1-o.strip-.134),W=H*o.panWidth/N,gap=W*o.gap
     const y=(h-H-h*(o.strip+.112))*.5
     const pos=W*N>w?clamp(w/2-W*(position+.5),w-W*N,0):(w-W*N)/2
     for(let i=0;i<N;i++)if(pos+W*i<w&&pos+W*(i+1)>0)frame(items[i],pos+W*i,y,W-gap,H)
     const f=clamp(w/81,10.5,17),tw=w*.912/N,th=h*o.strip,Y=h*.958-th
     items.forEach((s,i)=>{
       const x=w*.044+i*tw,hi=i===now
       ctx.save();ctx.globalAlpha=hi?1:.54
       frame(s,x,Y,tw*.955,th)
       ctx.restore()
       if(o.rules)for(let k=0;k<8;k++)line(x+k*tw/8,Y-4,x+k*tw/8,Y-(k?6:11),rgba(o.ink,k?.46:.85),.87)
       hit(i,x+tw*.5,Y+th*.5,tw,th+20)
     })
     rect(w*.044+tw*now,Y-1,tw*.958,th+2,'',0,c(0),2)
     const y0=Y-h*.063
     txt(o.project,w*.044,y0,f*1.13,o.ink,640,'left',w*.265)
     cap(items[now].name,w/2,y0,f,c(0),'center',w*.29)
     cap(o.credit,w*.956,y0,f*.92,o.ink,'right',w*.275)
    }
  }
}
