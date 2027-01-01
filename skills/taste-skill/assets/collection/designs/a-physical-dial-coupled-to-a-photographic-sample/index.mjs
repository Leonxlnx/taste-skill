// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "title": "Select a print process",
  "image": "media/outdoor/outdoor-9.webp",
  "dialImage": "media/dial/knob.webp",
  "paper": "#282322",
  "ink": "#070707",
  "colors": [
    "#070707",
    "#f97538",
    "#ece3cd"
  ],
  "items": [
    {
      "name": "Silver",
      "angle": -123,
      "color": "#a9b0a7",
      "saturation": 0,
      "contrast": 1.14,
      "amount": 0.167,
      "src": ""
    },
    {
      "name": "Sunset",
      "angle": -74,
      "color": "#ff6c11",
      "saturation": 1.332,
      "contrast": 1.17,
      "amount": 0.303,
      "src": ""
    },
    {
      "name": "Daylight",
      "angle": 0,
      "color": "#f1e7be",
      "saturation": 1,
      "contrast": 1,
      "amount": 0.047,
      "src": ""
    },
    {
      "name": "Lagoon",
      "angle": 54,
      "color": "#3588a8",
      "saturation": 0.746,
      "contrast": 1.062,
      "amount": 0.492,
      "src": ""
    },
    {
      "name": "Nitrate",
      "angle": 98,
      "color": "#8a4c25",
      "saturation": 0.1,
      "contrast": 1.645,
      "amount": 0.382,
      "src": ""
    },
    {
      "name": "Bloom",
      "angle": 136,
      "color": "#fe76c2",
      "saturation": 0.753,
      "contrast": 0.967,
      "amount": 0.251,
      "src": ""
    }
  ],
  "selected": 1,
  "lag": 0.077,
  "weight": 592,
  "diameter": 0.673,
  "print": 0.763,
  "ticks": 72,
  "focusX": 0.45,
  "focusY": 0.37,
  "grain": 0.187,
  "seed": 81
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
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"weight":[200,900,10],"selected":[0,29,1],"lag":[0.012,0.56,0.001],"diameter":[0.363,0.829,0.002],"print":[0.46,0.931,0.005],"ticks":[6,168,1],"focusX":[0,1,0.005],"focusY":[0,1,0.005]}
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
  const host=element('div',root,'view-a-physical-dial-coupled-to-a-photographic-sample')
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
    const film=load(o.image),base=load(o.dialImage)
    const rows=values('items',28).map((s,i)=>({...s,art:load(s),a:clamp(num(s.angle),-174,174)*rad})).sort((a,b)=>a.a-b.a)
    let X=0,Y=0,R=0,spin=rows[clamp(o.selected,0,rows.length-1)].a,last=0,tracking=false,down=null
    const aim=(x,y)=>atan2(x-X,Y-y)
    const closest=(a,roundtrip=false)=>{
     let d=99,pick=0
     for(let i=0;i<rows.length;i++){
       const k=rows[i].a-a,delta=roundtrip?abs(atan2(sin(k),cos(k))):abs(k)
       if(delta<d){d=delta;pick=i}
     }
     return pick
    }
    const pick=cursor(rows.length,o.selected,()=>-1,i=>rows[i].name,{name:o.title,click:true,touch:'none'})
    on(host,'pointerdown',e=>{
     const [x,y]=point(e)
     if(e.button!==0||hypot(x-X,y-Y)>R*1.117)return
     last=aim(x,y)
     down={x,y,angle:last+spin,travel:0,id:e.pointerId}
     tracking=true
     try{host.setPointerCapture(e.pointerId)}catch{}
    })
    on(host,'pointermove',e=>{
     const [x,y]=point(e)
     host.style.cursor=tracking?'grabbing':hypot(x-X,y-Y)<R?'grab':''
     if(!down||e.pointerId!==down.id||hypot(x-X,y-Y)<R*.12)return
     const p=aim(x,y),u=p-last
     last=p
     down.travel=max(down.travel,hypot(x-down.x,y-down.y))
     if(down.travel<=2)return
     spin=clamp(spin-atan2(sin(u),cos(u)),rows[0].a,rows.at(-1).a)
     pick.jump(closest(spin))
     request()
    })
    on(host,'pointerup',e=>{
     if(down&&down.id===e.pointerId&&down.travel<4)pick.jump(closest(down.angle,true))
     tracking=false;down=null;request()
    })
    on(host,'lostpointercapture',()=>{tracking=false;down=null;request()})
    // Older saves stored an unused cream ink next to the original cream paper.
    const printInk=o.ink==='#fcf4e3'&&c(2)===defaults.colors[2]?c(0):o.ink
    const process=element('canvas'),p=process.getContext('2d')
    let loaded=null,key=''
    function develop(index){
     const s=rows[index],pic=s.art||film
     if(!pic?.naturalWidth)return loaded
     if(key===index)return loaded
     key=index
     process.width=600;process.height=699
     p.filter='saturate('+clamp(num(s.saturation,1),0,3)+') contrast('+clamp(num(s.contrast,1),.3,3)+')'
     show(pic,0,0,600,699,'cover',o.focusX,o.focusY,p)
     p.filter='none'
     p.globalCompositeOperation='soft-light';p.fillStyle=rgba(s.color,clamp(num(s.amount)));p.fillRect(0,0,600,699)
     p.globalCompositeOperation='source-over';p.fillStyle=rgba(s.color,clamp(num(s.amount)*.18));p.fillRect(0,0,600,699)
     loaded=s;return loaded
    }
    return(w,h,t,dt,ratio)=>{
     rect(0,0,w,h,paper)
     const i=pick(),f=rows[i].a
     if(!tracking){spin=lerp(spin,f,reduced?1:1-exp(-max(.012,dt)/o.lag));if(abs(f-spin)>.0005)animate()}
     const D=min(h,w*.562),center=w*.5,shift=w*.239
     X=center-shift;Y=h*.513;R=D*o.diameter*.5
     const P=D*o.print,B=P*.731,x=center+shift-B*.5,y=h*.5-P*.5
     const photo=develop(i)
     ctx.save();ctx.translate(X,Y)
     ctx.shadowColor='#000000b8';ctx.shadowBlur=D*.063*ratio;ctx.shadowOffsetY=R*.109*ratio
     circle(ctx,0,0,R*.958,'#141212');ctx.shadowColor='transparent'
     show(base,-R,-R,R*2,R*2)
     ctx.rotate(-spin)
     const mark=R*.75
     for(let k=0;k<o.ticks;k++){
       const a=tau*k/o.ticks,b=mark-R*(k%6===0?.049:.025)
       line(sin(a)*b,-cos(a)*b,sin(a)*mark,-cos(a)*mark,rgba(c(0),.716),max(.4,R*.0037))
     }
     for(let j=0;j<rows.length;j++){
       const s=rows[j]
       ctx.save();ctx.rotate(s.a)
       circle(ctx,0,-R*.715,R*.019,c(0))
       const text=rows.length>10?String(j+1):s.name
       txt(text,0,-R*.547,max(R*.097,8.5),c(0),o.weight,'center',min(.45,2.1/rows.length)*R,face,-.029)
       ctx.restore()
     }
     ctx.restore()
     poly([[X,Y-1.003*R],[X-R*.041,Y-1.098*R],[X+R*.041,Y-1.098*R]],c(1))
     ctx.save();ctx.shadowBlur=D*.09*ratio;ctx.shadowColor='#050500ab';ctx.shadowOffsetY=.041*D*ratio
     rect(x,y,B,P,c(2));ctx.restore()
     if(photo){
       ctx.drawImage(process,x+B*.048,y+B*.048,B*.904,P*.769)
       txt(photo.name,x+B*.064,y+P*.895,max(14,.074*P),printInk,o.weight,'left',B*.67,face,-.048)
       cap(String(Number(key)+1).padStart(2,'0'),x+B*.926,y+P*.896,max(9,P*.036),printInk,'right',B*.13)
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
