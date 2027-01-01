// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/fluent-garden/sun.png",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Slide the photography tools through the frosted case",
  "paper": "#f4f4f7",
  "colors": [
    "#effaff",
    "#c7defd",
    "#f3d9fc",
    "#fff8dc",
    "#dcfff2"
  ],
  "items": [
    {
      "src": "media/fluent/rocket.png",
      "x": 0.175,
      "y": 0.529,
      "size": 0.167,
      "angle": -5,
      "depth": 0.82,
      "tint": "#e64952",
      "enamel": false
    },
    {
      "src": "media/fluent/ringed-planet.png",
      "x": 0.437,
      "y": 0.339,
      "size": 0.222,
      "angle": 11,
      "depth": 0.75,
      "tint": "#feac29",
      "enamel": false
    },
    {
      "src": "media/pixelart/image.png",
      "x": 0.614,
      "y": 0.476,
      "size": 0.157,
      "angle": 7,
      "depth": 0.55,
      "tint": "#1b75ec",
      "enamel": true
    },
    {
      "src": "media/pixelart/camera.png",
      "x": 0.299,
      "y": 0.728,
      "size": 0.159,
      "angle": -8,
      "depth": 0.76,
      "tint": "#9565ea",
      "enamel": true
    },
    {
      "src": "media/fluent/satellite.png",
      "x": 0.791,
      "y": 0.523,
      "size": 0.215,
      "angle": 9,
      "depth": 0.89,
      "tint": "#22b77f",
      "enamel": false
    },
    {
      "src": "media/fluent/sunrise-over-mountains.png",
      "x": 0.552,
      "y": 0.796,
      "size": 0.169,
      "angle": -7,
      "depth": 0.8,
      "tint": "#087cee",
      "enamel": false
    }
  ],
  "mask": "Alpha",
  "threshold": 0.43,
  "fillHoles": true,
  "transparent": false,
  "scale": 1.16,
  "frost": 0.021,
  "lightAngle": -48,
  "tint": 0.87,
  "refraction": 0.023,
  "glint": 0.73,
  "margin": 0.154,
  "travel": 0.183,
  "grain": 0.054,
  "seed": 966,
  "speed": 0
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
  const limits={"scale":[0.61,1.31,0.005],"speed":[0,1,0.01],"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"threshold":[0.08,0.94,0.01],"frost":[0.004,0.088,0.001],"lightAngle":[-180,180,1],"tint":[0,1,0.005],"refraction":[0,0.067,0.001],"glint":[0.04,1.75,0.01],"margin":[0,0.32,0.005],"travel":[0,0.34,0.005]}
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
  const host=element('div',root,'view-a-frosted-silhouette-holding-small-objects')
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

    const N=704
    const square=(size=N)=>{const a=element('canvas');a.width=a.height=size;return a}
    const targets=values('items',28).map(row=>({data:row,image:load(row.src)}))
    const under=square(),coat=square(),thin=square(),thick=square()
    const output=coat.getContext('2d',{willReadFrequently:true})
    const frame=output.createImageData(N,N)
    const frost=thin.getContext('2d',{willReadFrequently:true})
    const deep=thick.getContext('2d',{willReadFrequently:true})
    const scene=under.getContext('2d')
    let glass
    function silhouette(){
     const mask=square(),g=mask.getContext('2d',{willReadFrequently:true})
     if(art?.naturalWidth){
       show(art,0,0,N,N,'contain',.5,.5,g)
       const source=g.getImageData(0,0,N,N),px=source.data
       const field=new Uint8Array(N*N)
       for(let i=0;i<field.length;i++){
         const l=(px[4*i]*.21+px[4*i+1]*.72+px[4*i+2]*.07)/255
         const a=o.mask==='Dark'?1-l:o.mask==='Light'?l:1
         field[i]=+(px[4*i+3]*a>=o.threshold*255)
       }
       if(o.fillHoles){
         const queue=new Int32Array(N*N)
         let head=0,end=0
         const mark=k=>{if(field[k]===0){field[k]=2;queue[end++]=k}}
         for(let i=0;i<N;i++){mark(i);mark((N-1)*N+i);mark(i*N);mark(i*N+N-1)}
         while(head<end){
           const i=queue[head++]
           if(i%N)mark(i-1)
           if(i%N<N-1)mark(i+1)
           if(i>=N)mark(i-N)
           if(i<N*N-N)mark(i+N)
         }
       }
       for(let i=0;i<field.length;i++)px[4*i+3]=field[i]===1||o.fillHoles&&field[i]===0?255:0
       g.putImageData(source,0,0)
     }else{
       g.beginPath();g.roundRect(0,N*.18,N,N*.64,N*.228);g.fill()
     }
     mask.naturalWidth=mask.naturalHeight=N
     const shape=boundaryField(mask,{mode:'Image',mask:'Alpha',threshold:.5})
     shape.source()
     const d=shape.dist(),tmp=new Float32Array(N*N)
     for(let i=2;i<d.length-2;i++)tmp[i]=(d[i-2]+4*d[i-1]+6*d[i]+4*d[i+1]+d[i+2])/16
     for(let i=N*2;i<d.length-N*2;i++)d[i]=(tmp[i-N*2]+4*tmp[i-N]+6*tmp[i]+4*tmp[i+N]+tmp[i+N*2])/16
     return d
    }
    function badge(entry){
     if(entry.stamp)return true
     if(!entry.image?.naturalWidth)return false
     const a=square(288),s=a.getContext('2d')
     const item=entry.data
     if(item.enamel===false)show(entry.image,0,0,288,288,'contain',.5,.5,s)
     else{
       const dye=item.tint||c(1)
       s.beginPath();s.roundRect(9,8,270,270,63)
       s.fillStyle=stops(s.createLinearGradient(81,8,161,282),[mix(dye,'#ffffff',.24),dye,mix(dye,'#19215a',.19)])
       s.shadowColor=rgba(dye,.24);s.shadowBlur=6;s.shadowOffsetY=6;s.fill();s.shadowColor='transparent'
       s.strokeStyle='#ffffff7a';s.lineWidth=2;s.stroke()
       const letter=square(288),p=letter.getContext('2d')
       const inset=288*(.061+o.margin)
       show(entry.image,inset,inset,288-2*inset,288-2*inset,'contain',.5,.5,p)
       p.globalCompositeOperation='source-in';p.fillStyle='#fffeff';p.fillRect(0,0,288,288)
       s.shadowColor='#172b6630';s.shadowBlur=6;s.shadowOffsetY=4;s.drawImage(letter,0,0)
     }
     entry.stamp=a
     return true
    }
    function cast(){
     const field=silhouette(),listed=[]
     const data=new Float32Array(N*N*6)
     const hue=range(5,i=>rgb(c(i)))
     const nx=cos(o.lightAngle*rad),ny=sin(o.lightAngle*rad)
     const index=(x,y)=>clamp(y,0,N-1)*N+clamp(x,0,N-1)
     for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){
       const k=y*N+x,d=-field[k]
       if(d<-.002)continue
       const X=x/N,Y=y/N
       const h=smooth(-.0015,.0015,d)
       const a=field[index(x+5,y)]-field[index(x-5,y)]
       const b=field[index(x,y+5)]-field[index(x,y-5)]
       const norm=1/max(.00001,hypot(a,b))
       const refract=o.refraction*N*exp(-max(0,d)*41)*.84
       const sample=index(round(x-a*norm*refract),round(y-b*norm*refract))
       const angle=(a*nx+b*ny)*norm
       const bright=.81*exp(-((d-.0023)**2)*136000)+.28*exp(-d*64)
       const shade=.13*exp(-((d-.008)**2)*15831)
       const rim=(bright*(.51+.46*angle)-shade*(1-angle*.61))*o.glint
       const deep=smooth(.008,.162,d),j=k*6
       data[j]=sample*4;data[j+1]=deep
       const x0=smooth(.18,.84,X),y0=smooth(.17,.79,Y)
       for(let i=0;i<3;i++){
         const upper=lerp(hue[3][i],hue[4][i],x0)
         const lower=lerp(hue[1][i],hue[2][i],x0)
         const pigment=lerp(upper,lower,y0)
         data[j+2+i]=lerp(lerp(hue[0][i],pigment,o.tint),255,bright*.21)+min(0,rim)*162
       }
       data[j+5]=rim
       frame.data[k*4+3]=255*h*(o.transparent?.878+.12*bright:1)
       listed.push(k)
     }
     return {data,listed}
    }
    function plot(g,inFront,t,x,y){
     for(let i=0;i<targets.length;i++){
       const v=targets[i],d=v.data,depth=clamp(num(d.depth,.7),-1,1)
       if((depth<0)!==inFront||!badge(v))continue
       const size=clamp(num(d.size,.16),.042,.7)*N
       const q=depth*o.travel
       const u=num(d.x,.5)+q*(x-.5)+.011*sin(t*.71+i*1.72)-.011*sin(i*1.72)
       const z=num(d.y,.5)+q*(y-.5)+.011*sin(t*.82+i*1.14)-.011*sin(i*1.14)
       const safeX=min(.5,size*.59/N+max(0,(1-w/(min(w,h)*o.scale))*.5))
       const safeY=min(.5,size*.59/N+max(0,(1-h/(min(w,h)*o.scale))*.5))
       g.save();g.translate(N*clamp(u,safeX,1-safeX),N*clamp(z,safeY,1-safeY));g.rotate(num(d.angle)*rad+(x-.5)*q*1.26)
       g.drawImage(v.stamp,-size/2,-size/2,size,size);g.restore()
     }
    }
    function diffuse(g,amount){
     g.save();g.clearRect(0,0,N,N)
     if('filter' in g){
       g.filter='blur('+amount+'px)';g.drawImage(under,0,0)
     }else{
       const m=clamp(round(N/amount),14,N)
       const tmp=square(m)
       tmp.getContext('2d').drawImage(under,0,0,m,m);g.drawImage(tmp,0,0,N,N)
     }
     g.restore()
     return g.getImageData(0,0,N,N).data
    }
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt)
     if(!o.transparent)rect(0,0,w,h,paper)
     if(art&&!art.naturalWidth&&!art.complete)return
     const size=min(w,h)*o.scale
     const left=(w-size)/2,top=(h-size)/2
     if(!glass)glass=cast()
     scene.clearRect(0,0,N,N);scene.imageSmoothingQuality='high'
     plot(scene,false,t,x,y)
     const near=diffuse(frost,N*o.frost*.52),far=diffuse(deep,N*o.frost*1.43)
     const {data,listed}=glass,dst=frame.data
     for(let p=0;p<listed.length;p++){
       const k=listed[p],j=k*6,idx=data[j],depth=data[j+1]
       const nearA=near[idx+3]/255*(1-depth),farA=far[idx+3]/255*depth
       const rim=max(0,data[j+5])
       const opacity=(.87-depth*.21)
       for(let c=0;c<3;c++){
         const base=data[j+2+c]
         const color=base+((near[idx+c]-base)*nearA+(far[idx+c]-base)*farA)*opacity
         dst[k*4+c]=lerp(color,255,min(1,rim))
       }
     }
     output.putImageData(frame,0,0)
     ctx.drawImage(under,left,top,size,size)
     ctx.drawImage(coat,left,top,size,size)
     ctx.save();ctx.translate(left,top);ctx.scale(size/N,size/N);plot(ctx,true,t,x,y);ctx.restore()
     if(!o.transparent)dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
