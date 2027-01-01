// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#28475a",
  "ink": "#282419",
  "colors": [
    "#ede1c5",
    "#cb4724",
    "#a58555"
  ],
  "items": [
    {
      "name": "January",
      "src": "media/calendar/month-01.webp",
      "backImage": "media/valley/frost.webp",
      "caption": "Snow line"
    },
    {
      "name": "February",
      "src": "media/calendar/month-02.webp",
      "backImage": "media/valley/hut.webp",
      "caption": "The cabin"
    },
    {
      "name": "March",
      "src": "media/calendar/month-03.webp",
      "backImage": "media/valley/hills.webp",
      "caption": "Thaw"
    },
    {
      "name": "April",
      "src": "media/calendar/month-04.webp",
      "backImage": "media/scenes/cereus.webp",
      "caption": "In bloom"
    },
    {
      "name": "May",
      "src": "media/calendar/month-05.webp",
      "backImage": "media/valley/field.webp",
      "caption": "Upper field"
    },
    {
      "name": "June",
      "src": "media/calendar/month-06.webp",
      "backImage": "media/scenes/mist.webp",
      "caption": "Daybreak"
    },
    {
      "name": "July",
      "src": "media/calendar/month-07.webp",
      "backImage": "media/valley/house.webp",
      "caption": "At the shore"
    },
    {
      "name": "August",
      "src": "media/calendar/month-08.webp",
      "backImage": "media/valley/village.webp",
      "caption": "The valley"
    },
    {
      "name": "September",
      "src": "media/calendar/month-09.webp",
      "backImage": "media/valley/trees.webp",
      "caption": "Blue peaks"
    },
    {
      "name": "October",
      "src": "media/calendar/month-10.webp",
      "backImage": "media/valley/larches.webp",
      "caption": "Larch grove"
    },
    {
      "name": "November",
      "src": "media/calendar/month-11.webp",
      "backImage": "media/valley/boardwalk.webp",
      "caption": "The walk"
    },
    {
      "name": "December",
      "src": "media/calendar/month-12.webp",
      "backImage": "media/valley/frost.webp",
      "caption": "First light"
    }
  ],
  "columns": 6,
  "phoneColumns": 3,
  "tilt": 6,
  "margin": 0.059,
  "gutter": 0.138,
  "zoom": 0.83,
  "duration": 0.65,
  "seed": 87,
  "grain": 0.48,
  "fontWeight": 620,
  "cardLabel": "Card index",
  "frontZoom": 1,
  "showCodes": false,
  "orbit": false,
  "rotation": 0,
  "orbitScale": 1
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
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"columns":[1,10,1],"phoneColumns":[1,5,1],"tilt":[0,14,0.2],"margin":[0.01,0.14,0.001],"gutter":[0.02,0.37,0.001],"zoom":[0.49,0.94,0.01],"duration":[0.2,1.8,0.01],"fontWeight":[100,900,5],"frontZoom":[1,3.8,0.01],"rotation":[-180,180,1],"orbitScale":[0.61,1.32,0.01]}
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
  const host=element('div',root,'view-illustrated-matching-cards-with-photo-backs')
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
    const draw=random(o.seed),items=values('items',50).map((s,i)=>({...s,i,front:load(s),back:load(s.backImage),angle:rad*(draw()*2-1)*o.tilt}))
    let targets=[],picked=-1,phase=0,expanded=false,buttons=[]
    let rotation=o.rotation
    on(root,'cards:orbit',e=>{
     const v=e.detail?.rotation
     if(o.orbit&&Number.isFinite(v)&&rotation!==v){rotation=v;request()}
    })
    const menu=element('div',host)
    menu.setAttribute('role','group');menu.setAttribute('aria-label',o.cardLabel)
    function toggle(i,emit=true){
      if(expanded&&i===picked)expanded=false
      else {picked=i;expanded=true;phase=0}
      buttons.forEach((v,j)=>{
        v.tabIndex=expanded&&j!==picked?-1:0
        v.setAttribute('aria-pressed',String(expanded&&j===picked))
      })
      request()
      if(emit)root.dispatchEvent(new win.CustomEvent('cards:change',{detail:{index:i,open:expanded}}))
    }
    on(root,'cards:seek',e=>{
     const i=e.detail?.index
     if(!Number.isInteger(i)||i<0||i>=buttons.length)return
     const up=e.detail?.open!==false
     if(up&&(!expanded||i!==picked))toggle(i,false)
     if(!up&&expanded)toggle(picked,false)
    })
    for(const s of items){
     const btn=element('button',menu)
     btn.type='button';btn.setAttribute('aria-label',s.name+' · '+s.caption);btn.setAttribute('aria-pressed','false')
     btn.style.cssText='position:absolute;appearance:none;background:transparent;border:0;padding:0;cursor:pointer;'
     on(btn,'click',()=>toggle(s.i));buttons.push(btn)
    }
    on(host,'click',e=>{if(e.target===canvas&&expanded)toggle(picked)})
    on(host,'keydown',e=>{
     const i=buttons.indexOf(doc.activeElement)
     if(e.key==='Escape'&&expanded){toggle(picked);buttons[picked].focus();e.preventDefault()}
     if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
       e.preventDefault()
       if(items.length===1)return
       const j=mod(i+(e.key==='ArrowRight'?1:-1),items.length)
       buttons[j].focus({preventScroll:true});if(expanded)toggle(j)
     }
    })
    return(w,h,t,dt,ratio)=>{
     rect(0,0,w,h,paper)
     const count=min(items.length,w<590?o.phoneColumns:o.columns),rows=ceil(items.length/count)
     const slot=min(w*(1-o.margin*2)/count,h*(1-o.margin*2)/rows/1.39)
     const orbit=o.orbit&&items.length>=3
     const d=min(w,h),N=items.length
     // The limiting chord is vertical on a wide frame. Allow for portrait
     // proportions and for the rotation of the outer corners.
     const span=min(w*.767,h/1.47)*(1-o.margin*2)
     const size=min(span*.32,span*2*sin(PI/max(4,N))*.391*(1-o.gutter)*o.orbitScale)
     const W=orbit?size:slot*(1-o.gutter),H=W*1.396
     const swing=min(.28,rad*o.tilt)
     const rx=w*.5-d*o.margin-(W+H*swing)*.5
     const ry=h*.5-d*o.margin-(H+W*swing)*.5
     phase=reduced?+expanded:clamp(phase+(expanded?1:-1)*dt/o.duration)
     if(abs(phase-Number(expanded))>.0001)animate()
     const tween=smooth(0,1,phase),roll=cos(PI*smooth(.28,.91,phase))
     function card(s,x,y,W,H,rotation,fold){
       const f=W*.074,b=W*.042,isBack=fold<0
       ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(max(abs(fold),.021),1);ctx.translate(-W*.5,-H*.5)
       ctx.shadowBlur=W*.072*ratio;ctx.shadowOffsetX=W*.024*ratio;ctx.shadowOffsetY=H*.055*ratio;ctx.shadowColor='rgba(20,12,8,.35)'
       rect(0,0,W,H,c(0),b*1.14,c(2),.82)
       ctx.shadowBlur=ctx.shadowOffsetX=ctx.shadowOffsetY=0
       const zoom=isBack?1:o.frontZoom
       const iw=W-2*b,ih=H-(isBack?3.5*f:2*b)
       ctx.save();corner(b,b,iw,ih,b*.61);ctx.clip()
       show(isBack?s.back:s.front,b-iw*(zoom-1)/2,b-ih*(zoom-1)/2,iw*zoom,ih*zoom)
       ctx.restore()
       if(isBack){
         txt(s.caption,W*.078,H-f*1.59,f*1.29,o.ink,o.fontWeight,'left',W*.6)
         if(o.showCodes)txt(s.name,W*.925,H-f*1.61,f*.97,c(1),o.fontWeight,'right',W*.188)
         else cap(s.name,W*.93,H-f*1.62,f*.775,c(1),'right',W*.274)
       }else{
         circle(ctx,W-.155*W,.139*W,.079*W,c(0))
         if(o.showCodes)txt(String(s.name).slice(0,3),W-.155*W,.139*W,f*1.17,o.ink,o.fontWeight,'center',W*.121)
         else cap(String(s.i+1).padStart(2,'0'),W-.155*W,.139*W,f*1.08,o.ink)
       }
       const grain=random(s.i*137+o.seed)
       for(let j=0;j<175;j++){
        const u=grain(),horizontal=j%2===0,edge=grain()**3*.04,t=j%4<2?edge:1-edge
        circle(ctx,(horizontal?u:t)*W,(horizontal?t:u)*H,W*.005,rgba(c(2),grain()*o.grain))
       }
       ctx.restore()
     }
     targets=items.map((s,i)=>{
       const n=floor(i/count),columns=min(count,items.length-n*count)
       const az=rotation*rad+i*2*PI/N
       const x=w*.5+(orbit?sin(az)*rx:(i%count+.5-columns*.5)*slot)
       const y=h*.5+(orbit?-cos(az)*ry:(n+.5-rows*.5)*slot*1.39)
       const turn=orbit?s.angle*.26+swing*.74*sin(2*az):s.angle
       const lifted=i===picked&&phase>0
       if(!lifted)card(s,x,y,W,H,turn,1)
       const Z=min(h*o.zoom,w*1.202),u=lifted?tween:0
       const X=lerp(x,w/2,u),Y=lerp(y,h/2,u),A=lerp(W,Z/1.396,u),B=lerp(H,Z,u)
       Object.assign(buttons[i].style,{left:X-A*.5+'px',top:Y-B*.5+'px',width:A+'px',height:B+'px',transform:'rotate('+turn*(1-u)+'rad)',zIndex:lifted?'2':'1',pointerEvents:expanded&&i!==picked?'none':'auto'})
       return [s,X,Y,A,B,turn*(1-u)]
     })
     if(phase>0&&targets[picked]){
      rect(0,0,w,h,rgba(o.ink,tween*.6));card(...targets[picked],roll)
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
