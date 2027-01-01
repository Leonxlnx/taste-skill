// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "label": "Opposite ends",
  "first": 1,
  "wrap": true,
  "swipe": 0.43,
  "duration": 0.95,
  "items": [
    {
      "name": "Magnolia",
      "src": "media/scenes/magnolia.webp",
      "backImage": "media/scenes/fan.webp",
      "x": 0.41,
      "y": 0.53,
      "backX": 0.48,
      "backY": 0.5
    },
    {
      "name": "Dahlia",
      "src": "media/scenes/dahlia.webp",
      "backImage": "media/scenes/brown.webp",
      "x": 0.51,
      "y": 0.53,
      "backX": 0.48,
      "backY": 0.5
    },
    {
      "name": "Gills",
      "src": "media/scenes/brown.webp",
      "backImage": "media/scenes/magnolia.webp",
      "x": 0.47,
      "y": 0.53,
      "backX": 0.48,
      "backY": 0.5
    },
    {
      "name": "Caps",
      "src": "media/scenes/cap.webp",
      "backImage": "media/scenes/gills.webp",
      "x": 0.21,
      "y": 0.53,
      "backX": 0.48,
      "backY": 0.5
    },
    {
      "name": "Cereus",
      "src": "media/scenes/cereus.webp",
      "backImage": "media/scenes/petal.webp",
      "x": 0.56,
      "y": 0.53,
      "backX": 0.48,
      "backY": 0.5
    },
    {
      "name": "Spokes",
      "src": "media/scenes/fan.webp",
      "backImage": "media/scenes/petal.webp",
      "x": 0.52,
      "y": 0.53,
      "backX": 0.48,
      "backY": 0.5
    }
  ],
  "paper": "#0a0909",
  "ink": "#f7f5ea",
  "colors": [
    "#391915",
    "#481504"
  ],
  "divider": 0.476,
  "aperture": 0.777,
  "gutter": 1,
  "zoom": 1.04,
  "parallax": 0.35,
  "showType": true,
  "speed": 0.28,
  "sway": 0.038,
  "wash": 0.06,
  "fullBleed": false,
  "turnPortrait": false,
  "stitch": false,
  "fastener": false,
  "zipOpen": 0.53,
  "teethScale": 1,
  "tapeColor": "#2337A9",
  "pullColor": "#FCBD41"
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
  const limits={"speed":[0,4,0.05],"first":[1,25,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"divider":[0.21,0.79,0.002],"aperture":[0.52,0.94,0.001],"gutter":[0,28,1],"zoom":[1,2.1,0.01],"parallax":[0,1,0.01],"sway":[0,0.24,0.001],"wash":[0,0.82,0.01],"zipOpen":[0,1,0.005],"teethScale":[0.72,1.5,0.01]}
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
  const host=element('div',root,'view-paired-photographic-seams-moving-in-opposite-directions')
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
    // Optional binding for the two moving cuts in R411. The photographs, keyboard
    // handling and motion clock belong to the same gallery. No extra event loop.
    function seamBinding(){
     const accent=o.tapeColor,secondary=o.pullColor
     const paint=(g,x1,y1,x2,y2,stops)=>{
      const grad=g.createLinearGradient(x1,y1,x2,y2)
      stops.forEach(([pos,color])=>grad.addColorStop(pos,color))
      return grad
    }
    function cast(g,color,dx=0,dy=0,blur=0){
      const m=g.getTransform(),d=hypot(m.a,m.b)
      g.shadowColor=color;g.shadowBlur=blur*d;g.shadowOffsetX=dx*d;g.shadowOffsetY=dy*d
    }
    function drawPiece(g,path,fill,rim='',width=1) {
      g.fillStyle=fill;g.fill(path)
      if(rim){g.strokeStyle=rim;g.lineWidth=width;g.stroke(path)}
    }

    // A single die-cast tooth, cached once. The opposing row lags half a pitch.
    function tooth(){
      const c=doc.createElement('canvas'),g=c.getContext('2d')
      c.width=100;c.height=64
      g.scale(4,4);g.translate(3,8)
      const castShape=new Path2D('M0 -4.55 L8.6 -4.55 Q9.6 -4.55 9.6 -3.4 V-2.7 Q10 -1.7 11.6 -1.9 L14.7 -2.95 Q17.9 -3.2 17.9 -1.3 V1.3 Q17.9 3.2 14.7 2.95 L11.6 1.9 Q10 1.7 9.6 2.7 V3.4 Q9.6 4.55 8.6 4.55 H0 Q-1 4.55 -1 3.4 V-3.4 Q-1 -4.55 0 -4.55Z')
      cast(g,'#010b20ce',.25,1.2,.9)
      drawPiece(g,castShape,paint(g,0,-4.55,0,4.55,[[0,'#67798d'],[.11,'#fcfeff'],[.34,'#c9d6e5'],[.48,'#ecf4fe'],[.77,'#8e9ba8'],[.95,'#4c5769'],[1,'#b3cde3']]),'#1a2a3d',.48)
      cast(g,'transparent')
      drawPiece(g,new Path2D('M0 -3.7H1.5V3H0ZM8 -3H9V2.8H8Z'),'#2f455644')
      drawPiece(g,new Path2D('M10.5 -1L15 -2.45Q17.8 -2.8 17.4 .3Q16.5 -1.5 14.2 -1L11 -.3Z'),'#fbffffbc')
      return c
    }

    const plate=new Path2D('M-28 -29 C-38 -23 -32 -6 -24 7 Q-18 17 -18 33 Q-18 40 -10 40 H10 Q18 40 18 33 Q18 17 24 7 C32 -6 38 -23 28 -29 Q17 -35 0 -27 Q-17 -35 -28 -29Z')
    const pullTab=new Path2D('M-11 -7 H11 Q15 -7 15 -2 L21 85 Q22 94 13 96 H-13 Q-22 94 -21 85 L-15 -2 Q-15 -7 -11 -7Z M-9 24 L-12 77 Q-12 80 -8 80 H8 Q12 80 12 77 L9 24 Q9 21 5 21 H-5 Q-9 21 -9 24Z M-7 0 V10 Q-7 12 -5 12 H5 Q7 12 7 10 V0Z')
    const bridge=new Path2D('M-7 -20 Q-7 -25 0 -25 Q7 -25 7 -20 L9 -3 Q9 3 5 9 Q0 12 -5 9 Q-9 3 -9 -3Z')
    function slider(g,rotation,scale){
      g.save()
      g.scale(scale,scale)
      const chrome=paint(g,-30,-8,30,8,[[0,'#536782'],[.05,'#fbfeff'],[.13,'#c9d5de'],[.28,'#637a88'],[.52,'#f8fafc'],[.7,'#8895aa'],[.92,'#e2eefb'],[1,'#384767']])
      const enamel=paint(g,-29,-3,27,6,[[0,mix(secondary,'#19101b',0.46)],[.07,mix(secondary,'#19101b',0.1)],[.16,mix(secondary,'#ffffff',0.54)],[.3,secondary],[.73,secondary],[.94,mix(secondary,'#19101b',0.27)],[1,mix(secondary,'#19101b',0.55)]])
      cast(g,'#040a20af',3,6,6)
      drawPiece(g,plate,chrome,'#162649',2)
      cast(g,'transparent')
      g.save();g.scale(.94,.94);drawPiece(g,plate,enamel,mix(secondary,'#ffffff',0.65),1.25);g.restore()
      g.save();g.translate(0,6);g.rotate(rotation)
      const edge=paint(g,-18,0,18,0,[[0,mix(secondary,'#19101b',0.4)],[.08,mix(secondary,'#ffffff',0.28)],[.36,mix(secondary,'#ffffff',0.05)],[.86,mix(secondary,'#19101b',0.09)],[1,mix(secondary,'#19101b',0.29)]])
      cast(g,'#050b20b3',3,7,5)
      g.save();g.translate(1,2.1);drawPiece(g,pullTab,mix(secondary,'#19101b',0.5),mix(secondary,'#19101b',0.69),1.5);g.restore()
      cast(g,'transparent')
      drawPiece(g,pullTab,edge,mix(secondary,'#ffffff',0.2),1.9)
      g.save();g.scale(.96,.982);drawPiece(g,pullTab,edge,mix(secondary,'#ffffff',0.6),.85);g.restore()
      g.lineWidth=1.5;g.strokeStyle=mix(secondary,'#ffffff',0.71);g.beginPath();g.moveTo(-14,-1);g.lineTo(-19,84);g.stroke()

      g.restore()
      cast(g,'#190a0b88',1,3,2)
      drawPiece(g,bridge,chrome,'#273347',1)
      g.restore()
    }


     const die=tooth()
     let override
     on(root,'seam:open',event=>{
       if(event.target!==root)return
       if(event.detail==null)override=undefined
       else if(Number.isFinite(event.detail.opening))override=clamp(event.detail.opening)
       else return
       request()
     })
     return (w,h,divide,across,phase)=>{
        const g=ctx
        if(reduced)phase=0
        const width=across?h:w,length=across?w:h
        if(width<32||length<32)return
        const half=max(divide,width-divide)
        const scale=clamp(min(width/940,length/705),.40,1.66)*o.teethScale
        const motion=pow(sin(phase*PI),2)
        const opening=override??clamp(o.zipOpen+motion*.32)
        const seam=lerp(min(scale*38,length*.08),length*.86,opening)
        const edge=-max(24*scale,.07*length)
        const pitch=scale*14.3,spread=half+scale*62
        const delta=seam-edge
        const aperture=smooth(0,.64,opening)
        g.save()
        if(across){g.translate(w,divide);g.rotate(PI*.5)}
        else g.translate(divide,0)
        const routes=[]
        for(const dir of [-1,1]){
          const points=[]
          let lineLength=0,old=null
          // The short straight throat underneath the pull becomes two tapes.
          for(let j=0;j<=96;j++){
            const t=j/96
            const flare=t**1.49
            const x=dir*(scale*11+(t*scale*7+spread*flare)*aperture)
            const y=seam-delta*(t+.052*sin(t*PI)*(1-motion))
            if(old)lineLength+=hypot(x-old.x,y-old.y)
            old={x,y,s:lineLength};points.push(old)
          }
          routes.push(points)
        }

        const inside=new Path2D()
        {
          inside.moveTo(-spread-100,-5)
          for(let i=96;i>=0;i--)inside.lineTo(routes[0][i].x,routes[0][i].y)
          for(const {x,y} of routes[1])inside.lineTo(x,y)
          inside.lineTo(spread+100,-5);inside.closePath()
        }
        drawPiece(g,inside,accent)
        const strip=(p,stroke,width,dash=[])=>{
          g.strokeStyle=stroke;g.lineWidth=width*scale
          g.setLineDash(dash);g.stroke(p);g.setLineDash([])
        }
        const tail=new Path2D()
        tail.moveTo(0,seam);tail.lineTo(0,length+15)
        cast(g,'#040c26ac',1,3.8*scale,8*scale)
        strip(tail,mix(accent,"#040617",.72),52)
        cast(g,'transparent')
        strip(tail,accent,49)
        strip(tail,mix(accent,"#030817",.48),39)
        strip(tail,mix(accent,"#080b28",.74),25)
        for(const dir of [-1,1]){
          const pts=routes[dir===-1?0:1],path=new Path2D()
          path.moveTo(dir*11*scale,length+15)
          for(const p of pts)path.lineTo(p.x,p.y)
          cast(g,'#05103395',0,2.5*scale,6*scale)
          strip(path,mix(accent,"#030817",.48),24)
          cast(g,'transparent')
          strip(path,accent,21)
          strip(path,mix(accent,"#030817",.58),11.4)
          strip(path,mix(accent,"#050312",.36),9.4)
          strip(path,mix(accent,"#ffffff",.65),1.14,[4.3*scale,2.2*scale])
          // A subtle running stitch follows the continuous cut, inside the rail.
          const stitches=new Path2D()
          stitches.moveTo(dir*20*scale,length+15)
          for(let i=0;i<pts.length;i++){
            const p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(96,i+1)]
            const dx=b.x-a.x,dy=b.y-a.y,r=hypot(dx,dy)||1
            stitches.lineTo(p.x-dir*dy/r*8.6*scale,p.y+dir*dx/r*8.6*scale)
          }
          strip(stitches,mix(accent,"#ffffff",.6),1.15,[4*scale,3*scale])
          const place=(x,y,nx,ny)=>{
            g.save()
            g.translate(x,y)
            g.transform(-ny*dir*scale,nx*dir*scale,nx*scale,ny*scale,0,0)
            g.drawImage(die,-3,-8,25,16)
            g.restore()
          }
          // Distance is measured from the fixed end so the teeth stay registered
          // as the moving slider changes the length of the branching section.
          const phase=(length-seam+pitch*(dir===1?.5:0))%pitch
          for(let k=phase-pitch;k<length-seam+pitch;k+=pitch)place(dir*12.7*scale,seam+k,0,1)
          let j=0
          for(let s=pitch-phase;s<pts.at(-1).s;s+=pitch){
            while(j<95&&pts[j+1].s<s)j++
            const a=pts[j],b=pts[j+1],ds=b.s-a.s||1,k=(s-a.s)/ds
            const nx=(a.x-b.x)/ds,ny=(a.y-b.y)/ds
            place(a.x+(b.x-a.x)*k+dir*ny*2*scale,a.y+(b.y-a.y)*k-dir*nx*2*scale,nx,ny)
          }
        }
        g.save()
        g.translate(0,seam)
        slider(g,-.1+.19*sin(phase*tau),scale*1.14)
        g.restore()

        g.restore()
     }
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
    const items=values('items',25).map((s,i)=>({...s,art:load(s),i}))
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
    function announce(){
      host.dispatchEvent(new CustomEvent('sample:change',{bubbles:true,detail:{index:now,name:String(items[now].name||'')}}))
      host.setAttribute('aria-valuenow',String(now+1))
      host.setAttribute('aria-valuetext',(now+1)+' / '+N+' · '+String(items[now].name||''))
    }
    function seek(k,exact=false){
     const step=round(k)
     const old=now
     now=o.wrap?mod(step,N):clamp(step,0,N-1)
     if(now!==old){previous=old;progress=reduced?1:0;announce()}
     target=o.wrap?(exact?step:position+within(now-position)):now
     if(reduced)position=target
     request()
    }
    // Match a physical sample to another view of the same item.
    on(root,'sample:seek',event=>{
     if(event.target!==root)return
     const d=event.detail
     if(!Number.isInteger(d?.index)||d.index<0||d.index>=N)return
     if(now!==d.index)seek(d.index)
    })
    function move(delta){seek(round(target)+delta,true)}
    let held=false
    // Match the two seams to an external scroll or video position.
    on(root,'seam:seek',event=>{
     if(event.target!==root)return
     const d=event.detail
     if(d==null){held=false;seek(now);return}
     if(!Number.isFinite(d.frame))return
     held=true;position=clamp(d.frame,0,N-1);target=position
     const index=round(position)
     if(index!==now){previous=now;now=index;announce()}
     progress=1;request()
    })
    on(host,'pointerdown',()=>{held=false})
    on(host,'keydown',()=>{held=false})
    function advance(dt){
     if(held){hitAreas=[];return 1}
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
       if(i>=0&&i!==now)seek(i)
       else if(!o.wrap&&now===N-1&&x>=w*.5)move(-1)
       else if(!o.wrap&&now===0&&x<w*.5)move(1)
       else move(x<w*.5?-1:1)
     }
    })
    on(host,'lostpointercapture',e=>{if(down&&down.p===e.pointerId){down=null;host.style.cursor='pointer';seek(round(position),true)}})

    const binding=o.fastener?seamBinding():null
    const backs=o.stitch?[]:items.map(s=>load(s.backImage))
    return(w,h,t,dt)=>{
     advance(dt)
     rect(0,0,w,h,paper)
     const stacked=o.turnPortrait&&h>w*1.14
     const edge=stacked?h*o.divider:w*o.divider,D=min(w,h),g=min(D*.062,o.gutter)
     const aperture=o.stitch||o.fullBleed?1:clamp(o.aperture+o.sway*sin(t*2.35),.505,.967)
     const L=floor(position),p=position-L
     function draw(i,right,top,bottom){
      if(bottom<=0||top>=1||bottom-top<.001)return
      const k=mod(i,N),s=items[k],art=right?backs[k]||s.art:s.art
      if(o.stitch){
        // Crop against the entire field before clipping to a pane. The stationary
        // pair then samples exactly the same image on each side of the join.
        const delta=(i-position)*(right?-1:1)
        const begin=max(0,top),end=min(1,bottom),D=stacked?w:h
        const front=begin*D+(top>0?g*.5:0),tail=end*D-(bottom<1?g*.5:0)
        const start=right?edge+g*.5:0,finish=right?(stacked?h:w):edge-g*.5
        if(tail<=front||finish<=start)return
        const x=stacked?front:start,y=stacked?start:front
        const W=stacked?tail-front:finish-start,H=stacked?finish-start:tail-front
        ctx.save();corner(x,y,W,H);ctx.clip()
        const X=w*((1-o.zoom)*.5+(stacked?delta:0))
        const Y=h*((1-o.zoom)*.5+(stacked?0:delta))
        show(s.art,X,Y,w*o.zoom,h*o.zoom,'cover',clamp(num(s.x,.5)),clamp(num(s.y,.5)))
        if(o.wash)rect(x,y,W,H,rgba(c(right?1:0),o.wash))
        ctx.restore();hit(k,x+W*.5,y+H*.5,W,H)
        return
      }
      if(stacked){
        const y=right?edge+g*.5:0,H=(right?h-edge:edge)-g*.5
        const x=top*w+(top>0?g*.5:0),W=bottom*w-x-(bottom<1?g*.5:0)
        if(W<.5||H<.5)return
        const X=(top+bottom)*.5*w+(right?1:-1)*o.parallax*(i-position)*.35*w
        const width=(w*aperture+2*abs(X-x-W*.5))*o.zoom,height=H*o.zoom
        ctx.save();corner(x,y,W,H);ctx.clip()
        show(art,X-width*.5,y+(H-height)*.5,width,height,'cover',clamp(num(right?s.backX:s.x,.5)),clamp(num(right?s.backY:s.y,.5)))
        rect(x,y,W,H,rgba(c(right?1:0),o.wash));ctx.restore()
        hit(k,x+W*.5,y+H*.5,W,H)
        return
      }
      const x=right?edge+g*.5:0,W=(right?w-edge:edge)-g*.5
      const y=top*h+(top>0?g*.5:0),H=bottom*h-y-(bottom<1?g*.5:0),dir=right?1:-1
      const a=right?s.backX:s.x,b=right?s.backY:s.y
      if(H<.5)return
      ctx.save();corner(x,y,W,H);ctx.clip()
      const Y=(top+bottom)*.5*h+dir*o.parallax*(i-position)*.35*h
      const width=W*o.zoom,height=(h*aperture+2*abs(Y-y-H*.5))*o.zoom
      show(art,x+(W-width)*.5,Y-height*.5,width,height,'cover',clamp(num(a,.5)),clamp(num(b,.5)))
      rect(x,y,W,H,rgba(c(right?1:0),o.wash))
      ctx.restore()
      hit(k,x+W*.5,y+H*.5,W,H)
     }
     for(let i=L-2;i<=L+3;i++){
       const start=(i-position)*aperture,end=start+aperture
       draw(i,false,start,end);draw(i,true,1-end,1-start)
     }
     if(binding)binding(w,h,edge,stacked,p)
     if(o.showType){
      ctx.save();ctx.globalCompositeOperation='difference'
      txt(items[now].name,stacked?w*.5:edge,stacked?edge:h*.5,D*.069,o.ink,510,'center',stacked?w*.85:min(w-edge,edge)*1.46);ctx.restore()
     }
    }
  }
}
