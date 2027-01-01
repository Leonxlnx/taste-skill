// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/cuts/hand.webp",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Climbing in four colors",
  "paper": "#17161b",
  "colors": [
    "#ff6a2c",
    "#f75693",
    "#13b58d",
    "#f4e334",
    "#fff8e6",
    "#17131c",
    "#eeb2ca",
    "#37328e"
  ],
  "profile": "climber",
  "gearImage": "media/clasp/climbing-clip.webp",
  "finish": "Climbing",
  "showGrid": true,
  "showAccents": true,
  "showRope": true,
  "gridAngle": -31,
  "gridSpacing": 56,
  "perspective": 0.32,
  "gridWeight": 2.1,
  "gridColor": "#f6f2eb",
  "gridOpacity": 0.72,
  "scale": 0.978,
  "positionX": 0.482,
  "positionY": 0.515,
  "gearX": 0.175,
  "gearY": 0.226,
  "gearSize": 363,
  "gearAngle": 32,
  "ropeX": 0.547,
  "ropeY": 0.437,
  "outline": 6.4,
  "texture": 0.67,
  "drift": 0.95,
  "accents": [
    {
      "shape": "Hold",
      "x": 0.598,
      "y": 0.135,
      "size": 144,
      "tilt": -11,
      "ink": 3,
      "pattern": "Bolt"
    },
    {
      "shape": "Hold",
      "x": 0.149,
      "y": 0.442,
      "size": 131,
      "tilt": 12,
      "ink": 1,
      "pattern": "Bolt"
    },
    {
      "shape": "Hold",
      "x": 0.174,
      "y": 0.871,
      "size": 154,
      "tilt": 18,
      "ink": 3,
      "pattern": "Bolt"
    },
    {
      "shape": "Hold",
      "x": 0.825,
      "y": 0.913,
      "size": 161,
      "tilt": 9,
      "ink": 2,
      "pattern": "Bolt"
    },
    {
      "shape": "Circle",
      "x": 0.85,
      "y": 0.405,
      "size": 136,
      "tilt": 35,
      "ink": 0,
      "pattern": "Dash"
    },
    {
      "shape": "Lightning",
      "x": 0.861,
      "y": 0.177,
      "size": 209,
      "tilt": -40,
      "ink": 1,
      "pattern": "Plain"
    },
    {
      "shape": "Pair",
      "x": 0.744,
      "y": 0.291,
      "size": 109,
      "tilt": -50,
      "ink": 0,
      "pattern": "Plain"
    },
    {
      "shape": "Circle",
      "x": 0.126,
      "y": 0.62,
      "size": 161,
      "tilt": 28,
      "ink": 2,
      "pattern": "Dash"
    },
    {
      "shape": "Pair",
      "x": 0.494,
      "y": 0.868,
      "size": 206,
      "tilt": -37,
      "ink": 1,
      "pattern": "Plain"
    },
    {
      "shape": "Lightning",
      "x": 0.48,
      "y": 0.76,
      "size": 134,
      "tilt": 41,
      "ink": 3,
      "pattern": "Plain"
    },
    {
      "shape": "Burst",
      "x": 0.851,
      "y": 0.554,
      "size": 94,
      "tilt": 5,
      "ink": 4,
      "pattern": "Plain"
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
  const limits={"scale":[0.63,1.176,0.002],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"gridAngle":[-65,65,1],"gridSpacing":[32,108,1],"perspective":[0,0.67,0.01],"gridWeight":[1,6,0.1],"gridOpacity":[0,1,0.01],"positionX":[0.322,0.66,0.002],"positionY":[0.366,0.64,0.002],"gearX":[0.04,0.96,0.002],"gearY":[0.073,0.92,0.002],"gearSize":[138,496,1],"gearAngle":[-73,75,1],"ropeX":[0,1,0.001],"ropeY":[0,1,0.001],"outline":[0,11,0.2],"texture":[0,1,0.01],"drift":[0,2,0.02]}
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
  const host=element('div',root,'view-an-action-portrait-with-cut-paper-accents')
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
    const vessels={"climber":[1240,1860,320,166,784,1192,"M335 1214Q349 1200 370 1217L374 1199L382 1200L395 1210L410 1198L424 1205L428 1223L434 1194L449 1175L472 1077Q484 1025 510 991Q527 965 530 946L549 909L560 871L584 826L582 809L609 791L622 776L618 768L619 759L609 757L625 698L636 673L634 665L611 630L607 619L596 608L584 577L570 590L546 600L508 639Q488 665 442 660L402 653L387 654L374 647Q362 649 359 638L359 620L356 615Q357 608 367 614L365 600Q368 593 375 600L384 595L396 594L409 603Q411 590 423 591L419 620L455 613Q474 610 492 582L513 558L546 507Q556 482 601 464Q573 461 569 448L565 430Q543 421 562 406Q560 398 578 386Q573 378 582 377Q566 287 644 279Q693 276 708 334L714 341L716 344Q734 350 714 356Q723 354 729 361Q744 354 740 373L743 388L749 377L776 344L783 342Q836 267 811 248L792 229L779 209Q777 198 788 197Q790 183 801 188Q811 179 816 184Q816 168 828 177Q845 170 840 197L839 223Q884 235 878 275L816 394L824 428L811 438Q799 452 815 584L814 622L828 674L865 716L852 727L854 767L865 795L871 795L887 811L882 820Q910 884 903 965L914 1008Q955 1077 968 1136L1007 1237L1022 1268L1043 1289L1072 1314Q1106 1343 1090 1351Q1060 1357 1025 1345L987 1335Q955 1327 964 1294L969 1260L960 1265L952 1235L908 1147L864 1077L855 1051L828 1030L814 993Q796 923 756 883L735 923L723 956L717 979L726 982L723 997L702 992L686 984L668 978L664 968L675 917L646 940L621 949L594 1007L570 1034Q499 1199 474 1240Q488 1236 476 1269L477 1291Q456 1307 432 1297L374 1276Q329 1262 327 1235Q324 1215 335 1214Z"]}
    const shaped=new Map()
    function readObject(image,profile){
     if(!image?.naturalWidth||image.complete===false)return null
     const v=vessels[profile]
     if(!v||abs(image.naturalWidth/image.naturalHeight-v[0]/v[1])>.006)return image
     const key=profile+':'+image.src
     if(shaped.has(key))return shaped.get(key)
     const [W,H,x,y,width,height,path]=v
     const layer=element('canvas'),p=layer.getContext('2d')
     const zoom=min(image.naturalHeight/H,4.7)
     layer.naturalWidth=layer.width=ceil(width*zoom)
     layer.naturalHeight=layer.height=ceil(height*zoom)
     p.scale(zoom,zoom);p.translate(-x,-y)
     p.clip(new win.Path2D(path),'evenodd')
     p.drawImage(image,0,0,W,H)
     shaped.set(key,layer)
     return layer
    }

    const gear=load(o.gearImage),prints=new Map(),swatches=range(8,i=>rgb(c(i)))
    const paperMarks=values('accents',36)
    const active=o.finish==='Climbing'&&o.profile==='climber'
    // Print separations are cached at source resolution. The custom poster uses
    // value bands alone, so it works with a different photograph and transparent edge.
    function sticker(pic,isGear=false){
     if(!pic?.naturalWidth||pic.complete===false)return null
     if(prints.has(pic))return prints.get(pic)
     const k=min(1,1590/max(pic.naturalWidth,pic.naturalHeight))
     const W=round(pic.naturalWidth*k)||1,H=round(pic.naturalHeight*k)||1
     const spread=o.outline*H/(isGear?o.gearSize:1192)
     const pad=ceil(spread)+1
     const image=element('canvas'),p=image.getContext('2d',{willReadFrequently:true})
     image.width=W;image.height=H;p.drawImage(pic,0,0,W,H)
     if(o.finish!=='Photograph'){
      try{
       const data=p.getImageData(0,0,W,H),a=data.data
       const weave=range(24,i=>cos(i*PI/6))
       for(let j=0;j<H;j++)for(let i=0;i<W;i++){
        const u=(j*W+i)*4
        if(!a[u+3])continue
        const r=a[u],g=a[u+1],b=a[u+2],x=90+i,y=166+j
        const l=.25*r+.65*g+.10*b
        const print=weave[(i+j)%24]+weave[(i-j+H*24)%24]
        const dot=o.texture*print
        let color
        if(isGear){
         color=l<92?5:l<128?2:l<182?3:4
        }else if(!active){
         const shade=l+dot*9
         color=shade<36?5:shade<67?7:shade<111?2:shade<153?1:shade<195?0:shade<222?3:4
        }else if(y<383&&x<504){
         // Ridged helmet
         color=l<78?5:g<75?1:g<141?0:g<211?3:4
        }else if(y<477&&x<535&&r>b+2){
         color=l+dot*4<38?5:7
        }else if(y<681&&r>b+14&&r>g+19&&(x>535||x<316)){
         const v=l+16*dot
         color=v<53?5:v<100?1:v<192?6:4
        }else if(y<786-(x-386)*.23){
         const v=l+dot*3
         color=r>g+28?0:v<16?5:v<51?2:v<98?7:v<164?3:4
        }else if(y>1205+(x-250)*.065){
         color=l<69?5:l<119?7:l<168?2:l<205?0:4
        }else{
         const v=l+dot*12
         color=r>g+27?(r>114?3:0):v<23?5:v<48?7:v<108?1:v<134?6:v<153?1:6
        }
        const ink=swatches[color]
        a[u]=ink[0];a[u+1]=ink[1];a[u+2]=ink[2]
       }
       p.putImageData(data,0,0)
      }catch{}
     }
     const result=element('canvas'),q=result.getContext('2d')
     result.width=W+pad*2;result.height=H+pad*2
     if(spread>0){
      for(let i=0;i<16;i++){
       const angle=i*tau/16
       q.drawImage(image,pad+spread*cos(angle),pad+spread*sin(angle))
      }
      q.globalCompositeOperation='source-in';q.fillStyle=c(5);q.fillRect(0,0,result.width,result.height)
      q.globalCompositeOperation='source-over'
     }
     q.drawImage(image,pad,pad)
     const draw=(X,Y,width,height)=>{
       const scale=min(width/W,height/H)
       ctx.drawImage(result,X-scale*result.width/2,Y-scale*result.height/2,scale*result.width,scale*result.height)
     }
     prints.set(pic,draw)
     return draw
    }
    function grid(dx,dy){
     ctx.save()
     ctx.translate(dx*.85,dy*.85)
     poly([[48,350],[897,48],[747,1443],[51,797]],'','',0,true)
     ctx.clip()
     ctx.translate(474,722);ctx.rotate(rad*o.gridAngle)
     const limit=1640,count=ceil(limit/o.gridSpacing)
     const point=(x,y)=>[x*(1+o.perspective*y/limit),y]
     ctx.globalAlpha=o.gridOpacity
     ctx.beginPath()
     for(let n=-count;n<=count;n++){
      const p=n*o.gridSpacing
      const q=p+o.perspective*p*p/(2*limit)
      ctx.moveTo(...point(p,-limit));ctx.lineTo(...point(p,limit))
      ctx.moveTo(...point(-limit,q));ctx.lineTo(...point(limit,q))
     }
     ink(o.gridColor,o.gridWeight)
     ctx.restore()
    }
    function marks(dx,dy){
     const black=c(5)
     for(const mark of paperMarks){
      const anchored=mark.shape==='Hold',m=anchored?0:1
      const x=num(mark.x)*1000,y=num(mark.y)*1480,u=clamp(num(mark.size,128),18,622)
      const colorIndex=floor(num(mark.ink)),paint=c(colorIndex)
      ctx.save()
      ctx.translate(x+dx*m,y+dy*m);ctx.rotate(rad*(num(mark.tilt)+m*dx*.32))
      if(mark.shape==='Pair'){
        rect(-u/2,-u*.145,u,u*.097,paint,0,black,o.outline*.74)
        rect(-u*.47,u*.01,u,u*.097,c(colorIndex+1),0,black,o.outline*.74)
      }else if(mark.shape==='Lightning'){
        ctx.beginPath()
        for(let i=0;i<8;i++)ctx.lineTo((i/7-.5)*u,(i%2?.075:-.075)*u)
        ctx.lineJoin='miter';ctx.lineCap='butt'
        ctx.lineWidth=u*.102+o.outline*1.6;ctx.strokeStyle=black;ctx.stroke()
        ctx.lineWidth=u*.102;ctx.strokeStyle=paint;ctx.stroke()
      }else if(mark.shape==='Burst'){
        ctx.beginPath()
        for(let i=0;i<4;i++){
         if(!i)ctx.moveTo(-u*.5,0)
         ctx.quadraticCurveTo(-u*.05,-u*.05,0,-u*.5)
         ctx.rotate(PI/2)
        }
        ctx.fillStyle=paint;ctx.fill();ink(black,o.outline*.62)
      }else{
        ctx.scale(u,u)
        ctx.beginPath()
        if(anchored){
         ctx.moveTo(-.5,.04)
         ctx.bezierCurveTo(-.49,-.13,-.31,-.27,.16,-.26)
         ctx.bezierCurveTo(.47,-.28,.6,-.06,.47,.12)
         ctx.bezierCurveTo(.3,.34,-.16,.41,-.35,.27)
         ctx.quadraticCurveTo(-.51,.19,-.5,.04)
        }else ctx.arc(0,0,.5,0,tau)
        ctx.closePath();ctx.fillStyle=paint;ctx.fill();ink(black,o.outline/u)
        ctx.clip()
        if(mark.pattern==='Bolt'){
          ctx.beginPath();ctx.moveTo(-.49,.18);ctx.quadraticCurveTo(.22,.28,.53,-.01);ctx.lineTo(.5,.4);ctx.lineTo(-.5,.4)
          ctx.fillStyle=c(colorIndex+2);ctx.fill()
          ink(black,.022)
          circle(ctx,.276,.005,.075,black);circle(ctx,.291,-.01,.026,c(4))
        }else if(mark.pattern==='Dash'){
          for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
           const x=i*.164,y=j*.143,s=(i+j)%2?1:-1
           line(x-.052,y-.032*s,x+.052,y+.032*s,black,.038)
          }
        }
      }
      ctx.restore()
     }
    }

    function braid(path,lineWidth,primary,second){
     ctx.save()
     ctx.beginPath();path()
     ink(c(5),lineWidth+o.outline*1.14)
     ink(primary,lineWidth)
     ctx.setLineDash([lineWidth*.48,lineWidth*.69])
     ink(second,lineWidth,'butt')
     ctx.restore()
    }
    return(w,h,t,dt)=>{
     const [x,y,a]=through(0,dt),dx=(x-.5)*53*o.drift,dy=(y-.5)*47*o.drift
     const scale=min(w/1000,h/1480)
     rect(0,0,w,h,paper)
     ctx.save();ctx.translate(w*.5,h*.5);ctx.scale(scale,scale);ctx.translate(-500,-740)
     const figure=sticker(readObject(art,o.profile)),clip=sticker(gear,true)
     const X=1000*o.gearX+dx*.7,Y=1480*o.gearY+dy*.57
     const tilt=rad*(o.gearAngle+dx*.43),length=o.gearSize
     const bottom=X-sin(tilt)*length*.442,edge=Y+cos(tilt)*length*.442
     const A=o.ropeX*1000,B=o.ropeY*1480
     if(o.showGrid)grid(dx,dy)
     if(o.showAccents)marks(dx,dy)
     if(o.showRope){
      braid(()=>{
       ctx.moveTo(A,B)
       ctx.bezierCurveTo(219,745,209,729,120,681)
       ctx.bezierCurveTo(18,636,bottom-25,edge+27,bottom,edge-3)
      },19,c(3),c(0))
     }
     if(clip){
      ctx.save();ctx.translate(X,Y);ctx.rotate(tilt)
      clip(0,0,length,length)
      ctx.restore()
     }
     if(o.showRope){
      braid(()=>{
       ctx.moveTo(bottom-5,edge-11)
       ctx.bezierCurveTo(bottom+26,edge+37,bottom-24,edge+63,bottom-22,edge+13)
      },18,c(3),c(0))
      braid(()=>{
       ctx.moveTo(A,B)
       ctx.bezierCurveTo(509,441,690+dx*.71,126,581,102)
       ctx.bezierCurveTo(466,75,436,166,X+sin(tilt)*length*.433,Y-cos(tilt)*length*.433)
      },17,c(0),c(1))
     }
     if(figure)figure(1000*o.positionX,1480*o.positionY,784*o.scale,1192*o.scale)
     ctx.restore()
    }
  }
}
