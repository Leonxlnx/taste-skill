// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "mode": "paired",
  "samples": [
    {
      "left": 0.5,
      "right": 0.24
    },
    {
      "left": 0.85,
      "right": 0.32
    },
    {
      "left": 0.56,
      "right": 0.74
    },
    {
      "left": 0.45,
      "right": 0.95
    },
    {
      "left": 0.81,
      "right": 0.32
    },
    {
      "left": 0.21,
      "right": 0.47
    },
    {
      "left": 0.13,
      "right": 0.14
    },
    {
      "left": 0.2,
      "right": 0.24
    },
    {
      "left": 0.16,
      "right": 0.85
    },
    {
      "left": 0.6,
      "right": 0.59
    },
    {
      "left": 0.48,
      "right": 0.88
    },
    {
      "left": 0.86,
      "right": 0.68
    },
    {
      "left": 0.74,
      "right": 0.61
    },
    {
      "left": 0.66,
      "right": 0.47
    },
    {
      "left": 0.29,
      "right": 0.21
    },
    {
      "left": 0.24,
      "right": 0.11
    },
    {
      "left": 0.63,
      "right": 0.41
    },
    {
      "left": 0.59,
      "right": 0.78
    },
    {
      "left": 0.83,
      "right": 0.56
    },
    {
      "left": 0.69,
      "right": 0.2
    },
    {
      "left": 0.4,
      "right": 0.15
    },
    {
      "left": 0.93,
      "right": 0.48
    },
    {
      "left": 0.54,
      "right": 0.9
    },
    {
      "left": 0.16,
      "right": 0.7
    }
  ],
  "source": "sequence",
  "duration": 5.4,
  "position": 0.388,
  "playing": true,
  "gain": 1,
  "response": 0.112,
  "trail": 0.94,
  "depth": 0.71,
  "rings": 26,
  "inner": 0.108,
  "outer": 0.904,
  "distribution": 1.1,
  "angle": -10,
  "aspect": 0.925,
  "convergence": 1,
  "stroke": 1.18,
  "opacity": 0.91,
  "contactX": 0.5,
  "contactY": 0.5,
  "soften": 0.72,
  "sweep": 0.48,
  "shapeImage": "",
  "mask": "alpha",
  "threshold": 0.47,
  "paper": "#faf8f2",
  "colors": [
    "#171a20",
    "#ec4224"
  ],
  "label": "Signal contours",
  "interactive": true,
  "showGuide": false,
  "font": "\"IBM Plex Mono\", monospace",
  "leftLabel": "L",
  "rightLabel": "R"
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
  const limits={"angle":[-180,180,0.5],"duration":[0.6,40,0.1],"position":[0,1,0.001],"gain":[0,3,0.01],"response":[0,1,0.001],"trail":[0.03,4,0.01],"depth":[0,1,0.01],"rings":[3,62,1],"inner":[0.015,0.72,0.005],"outer":[0.33,0.985,0.005],"distribution":[0.49,2.4,0.01],"aspect":[0.31,1.3,0.005],"convergence":[0,1,0.01],"stroke":[0.45,3.8,0.01],"opacity":[0.21,1,0.01],"contactX":[0.05,0.95,0.005],"contactY":[0.05,0.95,0.005],"soften":[0,1,0.01],"sweep":[0,0.9,0.01],"threshold":[0.01,0.99,0.005]}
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
  const host=element('div',root,'view-tangent-visualizer')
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
     if(typeof src!=='string'||!src.trim())return null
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
    const values=(key,n,m)=>Array.isArray(o[key])&&o[key].length>=m?o[key].slice(0,n):defaults[key]
    const fixed=v=>Number.isFinite(v)?clamp(v):0
    const samples=values('samples',128,2).map(p=>[fixed(p?.left),fixed(p?.right)])
    const shape=load(o.shapeImage)
    const c=colors(o,defaults),{txt,line,rect}=lettering(ctx,o)
    const ellipse=new win.Path2D()
    ellipse.ellipse(1,0,1,1,0,0,tau)
    ellipse.closePath()
    const base={path:ellipse,custom:false}
    let drawing=base
    // Join the midpoint crossings of a binary alpha or luminance mask. Trace all
    // components and counters so a supplied shape keeps its negative space.
    function outline(){
      if(!shape?.naturalWidth)return base
      const side=288,gap=5,S=2*side
      const tile=element('canvas');tile.width=tile.height=side
      const g=tile.getContext('2d',{willReadFrequently:true})
      const mask=new Uint8Array(side*side)
      try{
        show(shape,gap,gap,side-2*gap,side-2*gap,'contain',.5,.5,g)
        const raw=g.getImageData(0,0,side,side).data
        for(let i=0;i<mask.length;i++){
          const j=4*i,a=raw[j+3]/255,v=(raw[j]*.2126+raw[j+1]*.7152+raw[j+2]*.0722)/255
          mask[i]=(o.mask==='alpha'?a:a*(o.mask==='dark'?1-v:v))>=o.threshold?1:0
        }
      }catch{return base}
      finally{tile.width=tile.height=1}
      const adj=new Map(),edges=[]
      function connect(a,b){
        if(!adj.has(a))adj.set(a,[])
        if(!adj.has(b))adj.set(b,[])
        adj.get(a).push(b);adj.get(b).push(a)
      }
      for(let y=0;y<side-1;y++)for(let x=0;x<side-1;x++){
         const i=y*side+x,v=mask[i],r=mask[i+1],b=mask[i+side+1],l=mask[i+side]
         if(v===r&&v===b&&v===l)continue
         const j=2*(y*S+x)
         edges.length=0
         if(v!==r)edges.push(j+1)
         if(r!==b)edges.push(j+S+2)
         if(l!==b)edges.push(j+2*S+1)
         if(v!==l)edges.push(j+S)
         if(edges.length===4&&v){connect(edges[0],edges[3]);connect(edges[1],edges[2])}
         else{connect(edges[0],edges[1]);if(edges.length===4)connect(edges[2],edges[3])}
      }
      if(!adj.size||adj.size>12500)return base
      const loops=[],seen=new Set()
      let left=S,right=0,top=S,bottom=0
      for(const first of adj.keys()){
         if(seen.has(first))continue
         let id=first,previous=-1
         const ring=[]
         while(!seen.has(id)){
           seen.add(id)
           const ns=adj.get(id)
           ring.push([id%S,floor(id/S)])
           const next=ns[0]===previous?ns[1]:ns[0]
           previous=id;id=next
         }
         if(ring.length<8)continue
         // Smooth stair steps along the contour without welding adjacent contours.
         let filtered=ring
         for(let pass=0;pass<6;pass++){
           filtered=filtered.map(([x,y],i)=>{
              const [a,b]=filtered[(i+filtered.length-1)%filtered.length]
              const [u,v]=filtered[(i+1)%filtered.length]
              return [(a+2*x+u)*.25,(b+2*y+v)*.25]
           })
         }
         loops.push(filtered)
         for(const [x,y] of filtered){left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y)}
      }
      if(!loops.length||left===right||top===bottom)return base
      const middle=(top+bottom)/2
      let anchor=Infinity
      for(const ring of loops)for(const [x,y] of ring)if(x===left&&abs(y-middle)<abs(anchor-middle))anchor=y
      const k=2/(right-left),path=new win.Path2D(),points=[]
      for(const ring of loops){
        const pts=ring.map(([x,y])=>[(x-left)*k,(y-anchor)*k])
        points.push(...pts)
        const [x0,y0]=pts[0],[x1,y1]=pts.at(-1)
        path.moveTo((x0+x1)*.5,(y0+y1)*.5)
        pts.forEach(([x,y],i)=>{
          const [u,v]=pts[(i+1)%pts.length]
          if(!x&&!y){path.lineTo(0,0);path.lineTo(u*.5,v*.5)}
          else path.quadraticCurveTo(x,y,(x+u)*.5,(y+v)*.5)
        })
        path.closePath()
      }
      return {path,points,custom:true}
    }
    if(shape){
       const refresh=()=>{drawing=outline();request()}
       on(shape,'load',refresh)
       if(shape.complete)refresh()
    }
    let pos=o.position,running=o.playing,live=o.source==='live',snap=true
    let history=[],bins=null,drag=null,ignore=false,clock=null,liveTime=0
    let levels=[]
    const button=o.interactive?element('button',host):null
    const label=String(o.label||defaults.label)
    const notify=()=>{
     const still=query.matches
     if(button){
        const action=still?(live?'Update snapshot':'Next sample'):(running?'Pause':'Resume')
        button.setAttribute('aria-label',label+' · '+action)
        button.setAttribute('aria-keyshortcuts',live?'Enter Space Escape':'Enter Space ArrowLeft ArrowRight Home End Escape')
        if(still)button.removeAttribute('aria-pressed')
        else button.setAttribute('aria-pressed',String(running))
     }
     host.dispatchEvent(new win.CustomEvent('tangentstate',{bubbles:true,detail:{
       position:pos,playing:running&&!still,source:live?'live':'sequence'
     }}))
    }
    const stamp=()=>win.performance.now()*.001
    function resetTime(){clock=null}
    on(doc,'visibilitychange',resetTime)
    on(query,'change',()=>{resetTime();snap=true;notify();request()})
    function seek(n){
     pos=clamp(n);running=false;live=false
     resetTime();snap=true;notify();request()
    }
    function toggle(){
     if(reduced){advanceStill();return}
     running=!running
     resetTime();notify();request()
    }
    function advanceStill(){
     if(live){snap=true;request()}
     else seek(mod(pos+1/samples.length,1))
    }
    if(button){
      button.type='button';button.style.color=c(0)
      on(button,'click',e=>{if(ignore&&e.detail){ignore=false;return}toggle()})
      on(button,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        if(e.key==='Escape'){
           live=o.source==='live';running=o.playing;pos=o.position
           resetTime();snap=true;notify();request();e.preventDefault();return
        }
        const step=e.shiftKey?.1:1/samples.length
        const keys={Home:0,End:1,ArrowLeft:pos-step,ArrowRight:pos+step}
        if(!Object.hasOwn(keys,e.key)||live)return
        e.preventDefault();seek(keys[e.key])
      })
      on(button,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return
        const [x,y]=point(e)
        ignore=false;drag={id:e.pointerId,x,y}
        button.setPointerCapture(e.pointerId)
      })
      on(button,'pointermove',e=>{
        if(e.pointerId!==drag?.id)return
        const x=point(e)[0]
        if(!ignore&&abs(drag.x-x)<5)return
        ignore=true;if(!live)seek(x/max(w,1))
      })
      // A browser may suppress the synthesized click immediately after a swipe.
      // Activate a touch on release and consume any subsequent compatibility click.
      on(button,'pointerup',e=>{
        if(e.pointerId!==drag?.id)return
        if(e.pointerType==='touch'&&!ignore){
          ignore=true
          const [x,y]=point(e)
          if(hypot(x-drag.x,y-drag.y)<9)toggle()
        }
        drag=null
      })
      on(button,'lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null})
    }else description(label)
    notify()
    const arrayLike=a=>Array.isArray(a)||win.ArrayBuffer.isView(a)&&Number.isFinite(a.length)
    function channel(a){
     if(Number.isFinite(a))return [fixed(a)]
     if(!arrayLike(a)||!a.length)return null
     const n=min(512,a.length)
     return range(n,i=>fixed(a[round(i*(a.length-1)/max(1,n-1))]))
    }
    on(root,'tangentlevels',e=>{
     const data=e.detail
     const a=channel(data?.left??data),b=channel(data?.right)||a
     if(!a)return
     if(!live){live=true;snap=running&&!reduced;resetTime();notify()}
     liveTime=stamp()
     if(a.length>1||b.length>1){bins=[a,b];history.length=0}
     else{
        bins=null
        history.push([liveTime,a[0],b[0]])
        while(history.length>2&&(history[1][0]<liveTime-o.trail||history.length>512))history.shift()
     }
     if(!running||reduced)return
     animate()
    })
    on(root,'tangentcontrol',e=>{
     const data=e.detail
     if(!data||typeof data!=='object')return
     if(data.source==='live'||data.source==='sequence'){
        const next=data.source==='live';if(next!==live)snap=true
        live=next
     }
     if(Number.isFinite(data.position)){pos=clamp(data.position);snap=true}
     if(typeof data.playing==='boolean'){running=data.playing}
     if(data.sample===true){snap=true}
     resetTime();notify();request()
    })
    const sourceValue=(side,k,now)=>{
     if(!live){
       const t=mod(pos-k*o.trail/o.duration,1)*samples.length
       const j=floor(t),u=t-j
       return lerp(samples[j%samples.length][side],samples[(j+1)%samples.length][side],smooth(0,1,u))
     }
     if(bins){
       const a=bins[side],v=k*(a.length-1)
       return lerp(a[floor(v)],a[ceil(v)],fract(v))
     }
     if(!history.length)return 0
     const t=now-k*o.trail
     let lo=0,hi=history.length-1
     while(hi-lo>1){
        const mid=(hi+lo)>>1
        if(history[mid][0]<=t)lo=mid
        else hi=mid
     }
     const a=history[lo],b=history[hi]
     return lerp(a[side+1],b[side+1],clamp((t-a[0])/max(.00001,b[0]-a[0])))
    }
    dispose(()=>{
      if(drag&&button?.hasPointerCapture(drag.id))button.releasePointerCapture(drag.id)
      for(const image of images.values())image.removeAttribute('src')
      images.clear();history=[];bins=null;levels=[];drag=null;drawing=base;lastBounds=null
    })
    const plate=element('canvas'),p=plate.getContext('2d')
    dispose(()=>{plate.width=plate.height=1})
    const paired=o.mode!=='single',channels=paired?2:1
    let lastBounds=null
    function fit(w,h){
     if(lastBounds?.drawing===drawing&&lastBounds.w===w&&lastBounds.h===h)return lastBounds
     const angle=o.angle*rad,ca=cos(angle),sa=sin(angle)
     const guide=o.showGuide?clamp(h*.085,28,44):0
     let X=0,Y=0,U=0,V=0
     const add=(x,y)=>{X=min(X,x);U=max(U,x);Y=min(Y,y);V=max(V,y)}
     for(let i=0;i<channels;i++){
       const sign=paired&&!i?-1:1
       for(const k of [-.5,.5]){
          const skew=k*o.sweep*o.depth
          const x=sign*ca-skew*sa,y=sign*sa+skew*ca
          if(!drawing.custom){
            const dx=hypot(x,sa*o.aspect),dy=hypot(y,ca*o.aspect)
            add(x+dx,y+dy);add(x-dx,y-dy)
          }else{
            for(const [a,b] of drawing.points){
               add(x*a-sa*b*o.aspect,y*a+ca*b*o.aspect)
            }
          }
       }
     }
     const H=max(1,h-guide),R=max(.01,o.outer*min(w/max(.01,U-X),H/max(.01,V-Y)))
     const x=-X*R+(w-(U-X)*R)*o.contactX,y=-Y*R+(H-(V-Y)*R)*o.contactY
     return lastBounds={x,y,R,guide,angle,w,h,drawing}
    }
    function playFrame(now,n){
      const dt=clock==null?0:clamp(now-clock,0,.125)
      clock=now
      if(!live&&running&&!reduced)pos=mod(pos+dt/o.duration,1)
      if(levels.length!==channels*n){levels=new Float32Array(channels*n);snap=true}
      if((!running||reduced)&&!snap)return
      const factor=snap||reduced||!o.response?1:1-exp(-max(.001,dt)/o.response)
      let delta=0
      for(let i=0;i<channels;i++)for(let j=0;j<n;j++){
        const index=n*i+j
        const to=clamp(o.gain*sourceValue(i,1-j/(n-1),now))
        const old=levels[index]
        levels[index]=lerp(old,to,factor)
        delta=max(delta,abs(levels[index]-to))
      }
      snap=false
      if(running&&!reduced&&(!live||delta>.0007||!bins&&history.length>1&&now-liveTime<o.trail))animate()
    }
    function family(i,n,R){
     const sign=paired&&!i?-1:1,color=c(i)
     const offset=i*n
     const now=levels[offset+n-1]
     const span=R*(1-o.depth*.291*(1-now))
     const amounts=[0]
     for(let j=1;j<n;j++){
       const k=j/(n-1),v=levels[offset+j]
       const width=pow(k,o.distribution)-pow((j-1)/(n-1),o.distribution)
       amounts[j]=amounts[j-1]+width*(1+o.depth*(1-v)*1.48)
     }
     const step=span*(1-o.inner)*(1+o.convergence)/(n-1)
     const stroke=clamp(o.stroke*clamp(R/158,.75,1.56),.48,max(.48,step*.667))
     p.lineJoin='round';p.lineCap='round';p.lineWidth=stroke
     const ink=p.createLinearGradient(0,0,sign*span*1.25,0)
     const alpha=o.opacity,fade=o.soften*o.convergence
     stops(ink,[[0,rgba(color,alpha*(1-fade*.932))],[.118,rgba(color,alpha*(1-fade*.32))],[1,rgba(color,alpha)]])
     p.strokeStyle=ink
     for(let j=0;j<n;j++){
        const v=levels[offset+j],k=amounts[j]/amounts[n-1]
        const r=span*lerp(o.inner,1,k)
        const shift=(span-r)*(1-o.convergence)
        const squash=o.aspect*(1-.35*o.depth*(1-v))
        const tilt=(v-.5)*o.sweep*o.depth
        // At full convergence every u=0 point maps to this same origin. The
        // off-axis motion is proportional to u so the shared tangent stays upright.
        const transform=new win.DOMMatrix([sign*r,r*tilt,0,r*squash,sign*shift,shift*tilt])
        const path=new win.Path2D()
        path.addPath(drawing.path,transform)
        p.stroke(path)
     }
    }
    function readout(W,H,guide,n){
     if(!guide)return
     const size=clamp(W*.022,12.5,16)
     const y=H-guide*.62,side=W*.047
     for(let i=0;i<channels;i++){
        const value=round(levels[(i+1)*n-1]*100)
        const word=String(i?o.rightLabel:o.leftLabel)+'  '+value+'%'
        txt(word,i?W-side:side,y,size,mix(c(i),c(0),.21),500,i?'right':'left',W*.235,o.font,.004)
     }
     const x=W*.295
     if(!live){
       line(x,y,W-x,y,rgba(c(0),.24),1)
       circle(ctx,x+pos*(W-2*x),y,size*.271,c(0))
     }
    }
    return (w,h,t,dt,ratio)=>{
     const {x,y,R,guide,angle}=fit(w,h)
     const lines=drawing.custom?max(3,min(o.rings,floor(80000/(drawing.points.length*channels)))):o.rings
     const n=clamp(floor(R*(1-o.inner)*(1+o.convergence)/2.12)+1,3,lines)
     playFrame(stamp(),n)
     rect(0,0,w,h,o.paper)
     const s=min(max(1.76,ratio),sqrt(1850000/(w*h)))
     const W=max(1,round(w*s)),H=max(1,round(h*s))
     if(plate.width!==W||plate.height!==H){plate.width=W;plate.height=H}
     p.setTransform(W/w,0,0,H/h,0,0);p.clearRect(0,0,w,h)
     p.translate(x,y);p.rotate(angle)
     for(let i=0;i<channels;i++)family(i,n,R)
     ctx.imageSmoothingQuality='high';ctx.drawImage(plate,0,0,w,h)
     readout(w,h,guide,n)
    }
  }
}
