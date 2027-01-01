// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#15161a",
  "ink": "#f7f7f1",
  "colors": [
    "#ffd596",
    "#a4b7c4",
    "#9aa8b6"
  ],
  "sites": [
    {
      "name": "Low ridge",
      "x": 0.18,
      "y": 0.27,
      "heading": 61,
      "fov": 72,
      "src": "media/valley/hut.webp"
    },
    {
      "name": "Valley turn",
      "x": 0.47,
      "y": 0.56,
      "heading": 318,
      "fov": 65,
      "src": "media/valley/village.webp"
    },
    {
      "name": "Crossing",
      "x": 0.73,
      "y": 0.21,
      "heading": 131,
      "fov": 54,
      "src": "media/valley/field.webp"
    },
    {
      "name": "Cloud bank",
      "x": 0.82,
      "y": 0.77,
      "heading": 251,
      "fov": 79,
      "src": "media/valley/hills.webp"
    },
    {
      "name": "South face",
      "x": 0.22,
      "y": 0.81,
      "heading": 4,
      "fov": 50,
      "src": "media/valley/larches.webp"
    }
  ],
  "first": 2,
  "elevation": "",
  "seed": 247,
  "frequency": 5.7,
  "shading": 0.83,
  "preview": 0.228,
  "reach": 0.24,
  "backgroundPhoto": "",
  "framing": "contain",
  "markerLabel": "Viewpoint",
  "detailOnly": false,
  "clickOnly": false,
  "weight": 620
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
  const limits={"seed":[0,4294967295,1],"first":[1,32,1],"frequency":[1,11,0.05],"shading":[0,1.4,0.01],"preview":[0.13,0.37,0.01],"reach":[0.05,0.8,0.01],"weight":[100,900,5]}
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
  const host=element('div',root,'view-photographic-markers-with-viewing-sectors')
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
    const DEM=load(o.elevation),fb=noise(o.seed)
    let heights=null
    function field(){
     if(DEM?.naturalWidth&&!heights){
      const tile=element('canvas'),p=tile.getContext('2d',{willReadFrequently:true})
      tile.width=tile.height=384
      p.drawImage(DEM,0,0,384,384)
      try{
        const raw=p.getImageData(0,0,384,384).data
        heights=Float32Array.from({length:384*384},(_,i)=>(raw[i*4]*.299+raw[i*4+1]*.587+raw[i*4+2]*.114)/255)
      }catch{}
     }
     if(heights)return (x,y)=>{
       x=clamp(x)*382.999;y=clamp(y)*382.999
       const i=floor(x),j=floor(y),k=i+384*j,u=x-i,v=y-j
       return lerp(lerp(heights[k],heights[k+1],u),lerp(heights[k+384],heights[k+385],u),v)
     }
     return (x,y)=>{
       let a=x*o.frequency,b=y*.74*o.frequency,sum=0,amp=.49
       a+=.86*fb(a*.95,b+80)
       b+=.8*fb(a-40,b)
       for(let j=0;j<6;j++){
         const noise=fb(a,b)
         const ridge=1-abs(noise*2-1)
         sum+=ridge*ridge*amp
         const u=a*1.72-b*1.13+31
         b=a*1.13+b*1.72-3;a=u;amp*=.51
       }
       return sum
     }
    }
    const sites=values('sites',32).map(s=>({...s,art:load(s)}))
    const map=element('canvas'),surface=map.getContext('2d')
    let lastMap='',hot=[],progress=0,old=-1
    function shade(w,h){
     const fn=field(),W=round(min(w*ratio,1300)),H=round(min(h*ratio,1300)),key=[W,H,!!heights].join('/')
     if(key!==lastMap){
       map.width=W;map.height=H
       const img=surface.createImageData(W,H),pix=img.data,a=rgb(paper),b=rgb(c(2)),top=new Float32Array(W)
       for(let j=0,k=0;j<H;j++){
         let prev=0
         for(let i=0;i<W;i++,k+=4){
           const z=fn(i/W,j/H),amount=(i&&j?(z-prev)*12*W/1200+(z-top[i])*9*H/800:0)
           const f=clamp((.108+.15*z+.25*amount/(1+abs(amount)))*o.shading-.06,-.11,.84)
           for(let ch=0;ch<3;ch++)pix[k+ch]=lerp(a[ch],b[ch],f)
           pix[k+3]=255;prev=top[i]=z
         }
       }
       surface.putImageData(img,0,0);lastMap=key
     }
     ctx.drawImage(map,0,0,w,h)
    }
    const photo=load(o.backgroundPhoto)
    const pick=cursor(sites.length,o.first-1,(x,y)=>{
     let best=Infinity,index=-1
     hot.forEach(([a,b,r],i)=>{
        const d=hypot(a-x,b-y)
        if(d<=max(22,r*1.5)&&d<best){best=d;index=i}
     })
     return index
    },i=>sites[i].name,{name:o.markerLabel,click:o.clickOnly,changed:index=>root.dispatchEvent(new win.CustomEvent('marker:change',{detail:{index,name:sites[index].name}}))})
    on(root,'marker:seek',event=>{const i=event.detail?.index;if(Number.isFinite(i))pick.jump(i)})
    description(sites.map((s,i)=>(i+1)+' '+s.name).join('. '))
    return(w,h,t,dt)=>{
     let L=0,T=0,B=w,D=h
     if(photo){
       rect(0,0,w,h,paper)
       if(!photo.naturalWidth||!photo.naturalHeight)return
       const k=(o.framing==='cover'?max:min)(w/photo.naturalWidth,h/photo.naturalHeight)
       B=photo.naturalWidth*k;D=photo.naturalHeight*k;L=(w-B)*.5;T=(h-D)*.5
       ctx.drawImage(photo,L,T,B,D)
     }else shade(w,h)
     const n=pick(),f=clamp(w/75,11,18)
     if(n!==old){progress=old<0?1:0;old=n}
     if(progress<1&&!reduced){progress=min(1,progress+dt*5.2);animate()}else progress=1
     const unit=min(w,h)
     hot=sites.map((s,i)=>{
        const x=clamp(L+B*clamp(num(s.x)),f*1.24,w-f*1.24),y=clamp(T+D*clamp(num(s.y)),f*1.24,h-f*1.24),hi=i===n,d=unit*o.reach*(hi?1.48:.94),a=num(s.heading)*rad-PI*.5,b=clamp(num(s.fov,66),1,360)*rad*.5
        const l=hi?c(0):c(1)
        if(o.detailOnly){
          const size=clamp(f*1.06,13,22)
          circle(ctx,x,y,size,hi?l:paper)
          arc(x,y,size,0,tau,hi?paper:o.ink,1)
          if(hi)arc(x,y,size+4,0,tau,o.ink,1)
          txt(String(i+1),x,y,f*1.04,hi?paper:o.ink,o.weight,'center',size*1.44)
          return [x,y,size]
        }
        ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,d,a-b,a+b);ctx.closePath()
        ctx.fillStyle=stops(ctx.createRadialGradient(x,y,0,x,y,d),[rgba(l,.73),rgba(l,hi?.43:.22),rgba(l,0)])
        ctx.fill()
        const offset=.055
        for(const k of [a-b,a+b])line(x,y,x+d*cos(k),y+d*sin(k),rgba(l,hi?.36:.2),.7)
        const r=f*.71
        circle(ctx,x,y,r,hi?l:paper)
        arc(x,y,r,0,tau,hi?paper:o.ink,.97)
        circle(ctx,x,y,f*.198,hi?paper:o.ink)
        return [x,y,r]
     })
     if(o.detailOnly)return
     const [X,Y]=hot[n],s=sites[n],W=clamp(w*o.preview,88,min(w*.48,h*.57)),H=W*.656
     const x=clamp(X-W*.5,4,w-W-4),y=Y-H>f*4?Y-H-f*3.9:min(Y+f*2.35,h-H-f*1.75)
     line(X,Y+Math.sign(y-Y)*f*.86,X,y>Y?y:y+H+1.68*f,rgba(o.ink,.63))
     ctx.save();ctx.globalAlpha=smooth(0,.8,progress)
     ctx.translate(X,Y);const z=.89+.11*(1-pow(1-progress,3));ctx.scale(z,z);ctx.translate(-X,-Y)
     ctx.shadowBlur=23;ctx.shadowColor='#080a0c'
     rect(x,y,W,H+f*1.68,o.ink);ctx.shadowBlur=0
     show(s.art,x+2,y+2,W-4,H-2)
     txt(s.name,x+f*.43,y+H+f*.83,f,paper,o.weight,'left',W*.71)
     cap(String(n+1).padStart(2,'0'),x+W-f*.48,y+H+f*.85,f*.86,paper,'right')
     ctx.restore()
    }
  }
}
