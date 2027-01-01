// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "image": "media/studies/ringed-planet-high-contrast.png",
  "pointerX": 0.355,
  "pointerY": 0.478,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "text": "R",
  "mode": "Text",
  "mask": "Alpha",
  "weight": 766,
  "threshold": 0.42,
  "label": "Separate the layers of the glyph",
  "paper": "#e6e5df",
  "ink": "#142833",
  "colors": [
    "#266897",
    "#e35f34"
  ],
  "spacing": 0.172,
  "deboss": 0.176,
  "angle": -24,
  "tilt": 0.452,
  "slices": [
    {
      "at": 0.403
    },
    {
      "at": 0.522
    }
  ],
  "stroke": 1.04,
  "stride": 51,
  "speed": 0.28,
  "rules": true,
  "seed": 3,
  "grain": 0.155,
  "scale": 0.927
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-55,45,0.5],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"weight":[200,900,10],"threshold":[0.08,0.96,0.01],"spacing":[0.036,0.351,0.001],"deboss":[0.03,0.333,0.002],"tilt":[0.14,0.79,0.002],"stroke":[0.43,2.52,0.01],"stride":[11,120,1]}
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
  const host=element('div',root,'view-a-mark-pulled-apart-as-a-construction-drawing')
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
    // Separable squared Euclidean distance transform using a lower envelope of parabolas.
    function boundaryField(image,o){
     const M=704
     let texture=null,distances=null
     const site=new Int32Array(M),edge=new Float64Array(M+1),values=new Float64Array(M)
     function encode(list,from,step){
      let k=0
      site[0]=0;edge[0]=-Infinity;edge[1]=Infinity
      for(let i=0;i<M;i++)values[i]=list[from+i*step]
      for(let q=1;q<M;q++){
        let cut
        do{
          const p=site[k]
          cut=((values[q]+q*q)-(values[p]+p*p))/(2*q-2*p)
          if(cut>edge[k])break
          k--
        }while(k>=0)
        site[++k]=q;edge[k]=cut;edge[k+1]=Infinity
      }
      k=0
      for(let q=0;q<M;q++){
        while(edge[k+1]<q)k++
        const p=site[k]
        list[from+q*step]=(q-p)*(q-p)+values[p]
      }
     }
     function pass(a){
       for(let i=0;i<M;i++)encode(a,i*M,1)
       for(let i=0;i<M;i++)encode(a,i,M)
     }
     function source(){
       if(texture)return texture
       if(o.mode==='Image'&&!image?.naturalWidth)return null
       const tile=element('canvas');tile.width=tile.height=M
       const g=tile.getContext('2d',{willReadFrequently:true})
       if(o.mode==='Text'&&o.text){
         const f=o.font||'Arial, sans-serif',size=334
         try{if(doc.fonts&&!doc.fonts.check(o.weight+' '+size+'px '+f,o.text)){
           doc.fonts.load(o.weight+' '+size+'px '+f,o.text).then(()=>{texture=null;request()},()=>{})
         }}catch{}
         g.font=o.weight+' '+size+'px '+f
         g.letterSpacing=(-size*.037)+'px'
         const b=g.measureText(o.text)
         const W=b.actualBoundingBoxLeft+b.actualBoundingBoxRight,H=b.actualBoundingBoxAscent+b.actualBoundingBoxDescent
         const z=.71*M/max(W,H,1)
         g.save();g.translate(M*.5,M*.5);g.scale(z,z);g.fillText(o.text,b.actualBoundingBoxLeft-W*.5,b.actualBoundingBoxAscent-H*.5);g.restore()
       }else if(image?.naturalWidth){
         show(image,M*.137,M*.137,M*.726,M*.726,'contain',.5,.5,g)
       }
       const data=g.getImageData(0,0,M,M),p=data.data
       const inner=new Float32Array(M*M),outer=new Float32Array(M*M),mask=new Uint8Array(M*M)
       for(let i=0;i<inner.length;i++){
        const idx=4*i
        const l=(p[idx]*.23+p[idx+1]*.67+p[idx+2]*.1)/255
        const k=o.mode==='Text'||o.mask==='Alpha'?1:o.mask==='Dark'?1-l:l
        const present=p[idx+3]*k>=o.threshold*255
        mask[i]=Number(present)
        inner[i]=present?1e8:0;outer[i]=present?0:1e8
       }
       pass(inner);pass(outer)
       for(let i=0;i<inner.length;i++){
        const d=(mask[i]?.5-sqrt(inner[i]):sqrt(outer[i])-.5)/M
        inner[i]=d
        const v=round(clamp(.5+d)*65535)
        p[4*i]=v>>8;p[4*i+1]=v&255;p[4*i+2]=0;p[4*i+3]=255
       }
       g.putImageData(data,0,0)
       distances=inner;texture=tile
       return texture
     }
     return {source,dist:()=>distances,res:M}
    }
    const symbol=boundaryField(art,o)
    // The same field supports holes and disconnected shapes. Reclassify the
    // sample at each cut as paper so each separated part has a closed contour.
    function contours(distance,W,from=.001,to=.999,step=2){
     const n=floor(W/step),N=n*2+5
     const a=max(1,round(n*from)),b=min(n-1,round(n*to))
     const index=(x,y)=>(y*step)*W+x*step
     const isInk=(x,y)=>y>=a&&y<b&&distance[index(x,y)]<0
     const edges=new Map()
     const add=(l,r)=>{if(!edges.has(l))edges.set(l,[]);edges.get(l).push(r)}
     const width=1/(n*2)
     for(let y=a-1;y<b;y++)for(let x=0;x<n-1;x++){
        const quadrant=Number(isInk(x,y))+2*isInk(x+1,y)+4*isInk(x+1,y+1)+8*isInk(x,y+1)
        if(!quadrant||quadrant===15)continue
        const l=2*y*N+N+2*x,r=l+2,t=l-N+1,d=l+N+1
        switch(quadrant){
         case 1:add(t,l);break
         case 2:add(r,t);break
         case 3:add(r,l);break
         case 4:add(d,r);break
         case 5:add(t,l);add(d,r);break
         case 6:add(d,t);break
         case 7:add(d,l);break
         case 8:add(l,d);break
         case 9:add(t,d);break
         case 10:add(l,d);add(r,t);break
         case 11:add(r,d);break
         case 12:add(l,r);break
         case 13:add(t,r);break
         case 14:add(l,t);break
        }
     }
     const figures=[]
     while(edges.size){
       let id=edges.keys().next().value
       const raw=[]
       while(edges.has(id)){
         const q=edges.get(id)
         raw.push([(id%N)*width-.5,floor(id/N)*width-.5])
         const last=q.pop();if(!q.length)edges.delete(id)
         id=last
       }
       if(raw.length<6)continue
       const count=raw.length
       // Keep long cut faces straight, soften single-pixel steps along the contour.
       figures.push(raw.map(([x,y],i)=>{
         const [a,b]=raw[(i+count-1)%count],[d,e]=raw[(i+1)%count]
         return [.5*x+.25*(a+d),.5*y+.25*(b+e)]
       }))
     }
     return figures
    }
    function subpaths(parts,fn){
     const path=new Path2D()
     for(const loop of parts){
      for(let i=0;i<loop.length;i++){
        const [x,y]=fn(...loop[i])
        if(i===0)path.moveTo(x,y);else path.lineTo(x,y)
      }
      path.closePath()
     }
     return path
    }
    // The knob is also the resting phase used by a reduced-motion or paused view.


    let data=null,fragments=[]
    function read(){
     const tex=symbol.source();if(!tex)return false
     if(tex===data)return true
     data=tex
     const list=values('slices',7).map(e=>clamp(num(e.at,.5),.03,.97)).sort((a,b)=>a-b)
     const d=symbol.dist(),m=symbol.res
     let start=m,end=0
     for(let j=0;j<m;j++)for(let i=0;i<m;i++)if(d[j*m+i]<0){start=min(start,j);end=max(end,j);break}
     const cuts=[0,...list.map(v=>lerp(start,end,v)/m),1]
     fragments=cuts.slice(1).map((v,i)=>contours(d,m,cuts[i],v))
     return true
    }
    return(w,h,t,dt,ratio)=>{
     const [p,y]=through(t,dt)
     rect(0,0,w,h,paper);if(!read())return
     const v=sin(p*PI),A=(o.angle+(y-.5)*47)*rad*v
     const d=min(w,h),D=d*o.scale/(1+v*o.spacing*(fragments.length-1)*.84)
     const nx=cos(A),ny=sin(A),depth=v*o.deboss,sy=1-o.tilt*v
     const shift=depth*.64
     ctx.save();ctx.translate(w*.5,h*.5)
     if(o.rules&&v>.005){
      const tone=rgba(c(0),.373*v)
      for(const sign of [-1,1]){
        const x=sign*D*.356
        line(x,-h*.5,x,h*.5,tone,.71)
        const b=sign*D*(.356*sy+.5*(fragments.length-1)*o.spacing*v)
        line(-w*.5,b,w*.5,b,tone,.71)
        line(x-4,b,x+4,b,c(1),.98);line(x,b-4,x,b+4,c(1),.98)
      }
     }
     for(let i=0;i<fragments.length;i++){
       const j=i-.5*(fragments.length-1),parts=fragments[i]
       const xy=(x,y,z=0)=>[(x*nx-y*ny+depth*(.5-z))*D,(x*ny*sy+y*nx*sy+j*o.spacing*v+shift*(z-.5))*D]
       const front=subpaths(parts,(x,y)=>xy(x,y,0))
       const back=subpaths(parts,(x,y)=>xy(x,y,1))
       ctx.lineWidth=o.stroke;ctx.strokeStyle=rgba(c(0),v*.64);ctx.stroke(back)
       if(v>.013){
         for(const loop of parts){
           const n=max(1,round(loop.length/o.stride))
           for(let j=0;j<n;j++){
             const [x,y]=loop[floor(j*loop.length/n)]
             const [a,b]=xy(x,y),[p,q]=xy(x,y,1)
             line(a,b,p,q,rgba(o.ink,.409*v),o.stroke*.66)
             if(j%5===0)circle(ctx,p,q,1.411,rgba(c(1),v))
           }
         }
       }
       ctx.lineWidth=o.stroke;ctx.strokeStyle=rgba(o.ink,max(.29,v));ctx.stroke(front)
       ctx.fillStyle=rgba(o.ink,1-smooth(.037,.968,v)*.974);ctx.fill(front,'evenodd')
     }
     ctx.restore();dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
