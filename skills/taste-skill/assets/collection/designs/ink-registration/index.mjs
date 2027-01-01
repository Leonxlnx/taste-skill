// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/scroll/silhouette.webp",
  "mode": "auto",
  "text": "Echo",
  "font": "\"Archivo\", Arial, sans-serif",
  "weight": 900,
  "tracking": -0.05,
  "inks": [
    {
      "name": "Cyan",
      "color": "#16b9df",
      "x": -0.234,
      "y": 0.016,
      "angle": -20,
      "density": 1,
      "src": ""
    },
    {
      "name": "Rose",
      "color": "#ff3368",
      "x": 0.018,
      "y": -0.069,
      "angle": -11,
      "density": 1,
      "src": ""
    },
    {
      "name": "Sunflower",
      "color": "#ffbc0a",
      "x": 0.246,
      "y": 0.007,
      "angle": 2,
      "density": 1,
      "src": ""
    }
  ],
  "spread": 0.84,
  "scale": 1.023,
  "centerX": 0.5,
  "centerY": 0.5,
  "rotation": 0,
  "threshold": 0.49,
  "contrast": 1.04,
  "trim": true,
  "paper": "#f7eedc",
  "paperImage": "",
  "paperOpacity": 0.38,
  "grain": 0.314,
  "seed": 982,
  "grid": "#191720",
  "gridOpacity": 0.58,
  "pitch": 0.034,
  "stroke": 0.91,
  "interactive": true,
  "duration": 0.53,
  "label": "Bird in flight",
  "errorLabel": "Choose an image or a word",
  "adaptive": true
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
  const limits={"scale":[0.3,1.9,0.005],"seed":[0,4294967295,1],"grain":[0,1,0.005],"weight":[200,900,10],"tracking":[-0.14,0.18,0.001],"spread":[0,1,0.005],"centerX":[0,1,0.005],"centerY":[0,1,0.005],"rotation":[-180,180,0.5],"threshold":[0.01,0.99,0.005],"contrast":[0.2,3,0.01],"paperOpacity":[0,1,0.005],"gridOpacity":[0,1,0.005],"pitch":[0.008,0.15,0.001],"stroke":[0.2,4,0.01],"duration":[0,2,0.005]}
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
  const host=element('div',root,'view-ink-registration')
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
    const number=(n,v,lo,hi)=>Number.isFinite(n)?clamp(n,lo,hi):v
    const inks=values('inks',5,2).map((v,i)=>{
     const alt=defaults.inks[i%defaults.inks.length]
     return {name:String(v?.name||alt.name),color:/^#[\da-f]{6}$/i.test(v?.color)?v.color:alt.color,
       x:number(v?.x,0,-2,2),y:number(v?.y,0,-2,2),angle:number(v?.angle,0,-180,180),
       density:number(v?.density,1,0,1),custom:load(v?.src)}
    })
    const photo=o.mode==='type'?null:load(o.image),stock=load(o.paperImage)
    const sheet=element('canvas'),p=sheet.getContext('2d')
    const {rect,txt}=lettering(ctx,o)
    let cache=null,revision=0
    if(doc.fonts&&o.mode==='type')on(doc.fonts,'loadingdone',()=>{revision++;request()})
    const button=o.interactive?element('button',host):null
    const title=String(o.label||o.text||defaults.label)
    let spread=o.spread,target=spread,solo=0,tween=null,drag=null,ignore=false
    const detail=()=>({spread:target,plate:solo,name:inks[solo-1]?.name||''})
    const announce=(change=true)=>{
      if(button){
        const value=(solo?inks[solo-1].name:'All inks')+' · '+round(target*100)+'% offset'
        button.setAttribute('aria-label',title+' · '+value)
      }
      if(change)host.dispatchEvent(new win.CustomEvent('registrationchange',{detail:detail(),bubbles:true}))
    }
    function set(n,plate=solo,animateIt=false){
      if(Number.isFinite(plate))solo=clamp(round(plate),0,inks.length)
      if(Number.isFinite(n))target=clamp(n)
      if(!animateIt||reduced||!o.duration||abs(spread-target)<.0001){
        spread=target;tween=null
      }else tween={v:spread,start:win.performance.now(),duration:o.duration*1000*sqrt(abs(spread-target))}
      announce();request()
    }
    on(root,'registrationset',e=>{
      const data=e.detail
      if(typeof data==='number')set(data)
      else if(data&&typeof data==='object')set(data.spread,data.plate,data.animate===true)
    })
    const toggle=()=>set(target>.001?0:o.spread||1,solo,true)
    if(button){
      button.type='button';button.style.color=o.grid
      button.setAttribute('aria-keyshortcuts','Space Enter ArrowLeft ArrowRight Home End Escape 0 '+inks.map((_,i)=>i+1).join(' '))
      announce(false)
      on(button,'click',e=>{if(ignore&&e.detail){ignore=false;return}toggle()})
      on(button,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        if(/^[0-5]$/.test(e.key)&&Number(e.key)<=inks.length){set(target,Number(e.key));e.preventDefault();return}
        const step=e.shiftKey?.1:.01
        const keys={Home:0,End:1,ArrowRight:target+step,ArrowLeft:target-step,ArrowUp:target+step,ArrowDown:target-step,Escape:o.spread}
        if(!Object.hasOwn(keys,e.key))return
        e.preventDefault();set(keys[e.key],e.key==='Escape'?0:solo,e.key==='Home'||e.key==='End'||e.key==='Escape')
      })
      on(button,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return
        const [x,y]=point(e)
        ignore=false;drag={id:e.pointerId,x,y}
        button.setPointerCapture(e.pointerId)
      })
      on(button,'pointermove',e=>{
        if(e.pointerId!==drag?.id)return
        const [x]=point(e)
        if(!ignore&&abs(drag.x-x)<5)return
        ignore=true;set((x/max(1,w)-.05)/.9)
      })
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
    }else description(title)
    function field(pic){
     const tile=element('canvas'),g=tile.getContext('2d',{willReadFrequently:true})
     try{
        if(typeof pic==='string'){
           if(!pic)return null
           const setFace=()=>{g.font=o.weight+' 160px '+o.font;g.letterSpacing=(160*o.tracking)+'px'}
           setFace()
           const m=g.measureText(pic)
           const a=m.actualBoundingBoxLeft,b=m.actualBoundingBoxRight,u=m.actualBoundingBoxAscent,d=m.actualBoundingBoxDescent
           const scale=min(1760/max(1,a+b),1140/max(1,u+d))
           tile.width=max(1,ceil((a+b)*scale)+8);tile.height=max(1,ceil((u+d)*scale)+8)
           g.translate(4,4);g.scale(scale,scale);setFace();g.fillStyle='#fff'
           g.fillText(pic,a,u)
        }else{
           if(!pic?.naturalWidth)return null
           const k=min(1,1980/max(pic.naturalWidth,pic.naturalHeight),sqrt(1640000/(pic.naturalWidth*pic.naturalHeight)))
           tile.width=max(1,round(pic.naturalWidth*k));tile.height=max(1,round(pic.naturalHeight*k))
           g.imageSmoothingQuality='high';g.drawImage(pic,0,0,tile.width,tile.height)
        }
        const W=tile.width,H=tile.height
        const pixels=g.getImageData(0,0,W,H).data
        let mode=typeof pic==='string'?'alpha':o.mode==='type'?'auto':o.mode
        if(mode==='auto'){
           let clear=0,pale=0,deep=0
           for(let i=0;i<32;i++){
              const x=i%8,y=floor(i/8),u=round((x+.5)*(W-1)/8),v=round((x+.5)*(H-1)/8)
              const j=4*(y===0?u:y===1?(H-1)*W+u:y===2?v*W:(v+1)*W-1)
              if(pixels[j+3]<25)clear++
              if(min(pixels[j],pixels[j+1],pixels[j+2])>=235)pale++
              if(max(pixels[j],pixels[j+1],pixels[j+2])<=20)deep++
           }
           mode=clear>=6?'alpha':pale>=28?'dark':deep>=28?'light':'photo'
        }
        let X=W,Y=H,U=-1,V=-1
        const tones=mode==='photo'
        if(!tones){
           for(let y=0,j=0;y<H;y++)for(let x=0;x<W;x++,j+=4){
             const lum=(pixels[j]*.2126+pixels[j+1]*.7152+pixels[j+2]*.0722)/255
             const a=pixels[j+3]
             const coverage=mode==='alpha'?a:a*smooth(o.threshold-.155,o.threshold+.155,mode==='dark'?1-lum:lum)
             pixels[j+3]=coverage
             if(coverage<16)continue
             X=min(X,x);U=max(U,x);Y=min(Y,y);V=max(V,y)
           }
           if(U<X||V<Y)return null
        }
        if(tones||!o.trim){X=Y=0;U=W-1;V=H-1}
        return {pixels,W,H,X,Y,w:U-X+1,h:V-Y+1,tones,word:typeof pic==='string'}
     }catch{return null}
     finally{tile.width=tile.height=1}
    }
    // A solid mark uses the same coverage on each plate. For a photograph,
    // estimate each ink's coverage by its absorption in the three RGB channels.
    function expose(info,ink){
     if(!info)return null
     const {pixels,W,X,Y,w,h,tones}=info
     const plate=element('canvas')
     plate.width=w;plate.height=h
     const g=plate.getContext('2d')
     const pic=g.createImageData(w,h),out=pic.data
     const [red,green,blue]=rgb(ink.color)
     const R=pow(1-red/255,2.4),G=pow(1-green/255,2.4),B=pow(1-blue/255,2.4),total=max(.00001,R+G+B)
     for(let y=0,j=0;y<h;y++)for(let x=0,k=4*((Y+y)*W+X);x<w;x++,k+=4,j+=4){
        let a=pixels[k+3]
        if(tones)a*=clamp(.5+(.5-(R*pixels[k]+G*pixels[k+1]+B*pixels[k+2])/(255*total))*o.contrast)
        out[j]=red;out[j+1]=green;out[j+2]=blue;out[j+3]=a*ink.density
     }
     g.putImageData(pic,0,0)
     const side=max(w,h)
     const k=!o.adaptive?1:tones?.108:info.word?.213:1
     return {plate,a:w/side,b:h/side,ink:{...ink,x:ink.x*k,y:ink.y*k,angle:ink.angle*k}}
    }
    function clear(){
     for(const layer of cache?.layers||[])if(layer)layer.plate.width=layer.plate.height=1
     cache=null
    }
    dispose(()=>{
      if(drag&&button?.hasPointerCapture(drag.id))button.releasePointerCapture(drag.id)
      for(const image of images.values())image.removeAttribute('src')
      images.clear();delete canvas.__paper;clear();sheet.width=sheet.height=1
      drag=null;tween=null
    })
    function prepare(){
     const key=[revision,photo?.naturalWidth,...inks.map(v=>v.custom?.naturalWidth)].join('/')
     if(key===cache?.key)return cache
     clear()
     const base=field(o.mode==='type'?String(o.text||'').trim():photo)
     const layers=inks.map(ink=>expose(ink.custom?field(ink.custom)||base:base,ink))
     let X=Infinity,Y=Infinity,U=-Infinity,V=-Infinity
     for(const layer of layers){
       if(!layer)continue
       const {a,b,ink}=layer
       for(let i=0;i<=12;i++){
          const delta=i/12,angle=rad*(o.rotation+delta*ink.angle)
          const sx=(a*abs(cos(angle))+b*abs(sin(angle)))/2
          const sy=(b*abs(cos(angle))+a*abs(sin(angle)))/2
          const x=ink.x*a*delta,y=ink.y*b*delta
          X=min(X,x-sx);U=max(U,x+sx);Y=min(Y,y-sy);V=max(V,y+sy)
       }
     }
     cache={key,layers,X,Y,U,V}
     return cache
    }
    function grid(w,h){
     if(!o.gridOpacity)return
     // One upright key plate. Clip it only after the wet colors have mixed.
     const k=min(w,h),pitch=max(7,k*o.pitch),rng=random(o.seed)
     p.globalCompositeOperation='source-atop'
     p.strokeStyle=rgba(o.grid,o.gridOpacity)
     p.lineWidth=max(.51,o.stroke*clamp(k*.0017,.58,1.35))
     p.beginPath()
     for(let dir=0;dir<2;dir++){
        const L=dir?w:h,S=dir?h:w
        for(let i=-ceil(S/(2*pitch));i<=ceil(S/(2*pitch));i++){
          const q=S/2+i*pitch+(rng()-.5)*pitch*.026
          for(let j=0;j<=L+pitch;j+=pitch){
             const z=q+(rng()-.5)*pitch*.024,x=dir?j:z,y=dir?z:j
             if(!j)p.moveTo(x,y);else p.lineTo(x,y)
          }
        }
     }
     p.stroke()
    }
    return(w,h,t,dt,ratio)=>{
     if(tween){
        const f=reduced?1:clamp((win.performance.now()-tween.start)/tween.duration)
        spread=lerp(tween.v,target,smooth(0,1,f))
        if(f>=1){spread=target;tween=null}else animate()
     }
     rect(0,0,w,h,o.paper)
     if(stock?.naturalWidth){
       ctx.save();ctx.globalAlpha=o.paperOpacity;ctx.globalCompositeOperation='multiply'
       show(stock,0,0,w,h);ctx.restore()
     }
     if(photo&&!photo.complete&&o.mode!=='type')return
     const {layers,X,Y,U,V}=prepare()
     if(!Number.isFinite(X)){
       if(button)button.disabled=true
       if(!inks.some(v=>v.custom&&!v.custom.complete)){
          description(o.errorLabel)
          txt(o.errorLabel,w*.5,h*.5,16,o.grid,500,'center',w*.83)
       }
       return
     }
     if(button?.disabled)button.disabled=false
     const s=o.scale*min(w*.921/(U-X),h*.921/(V-Y))
     const x=w*o.centerX-s*(X+U)/2,y=h*o.centerY-s*(Y+V)/2
     const factor=min(max(ratio,1.58),sqrt(1950000/(w*h)))
     const W=max(1,round(w*factor)),H=max(1,round(h*factor))
     if(sheet.width!==W||sheet.height!==H){sheet.width=W;sheet.height=H}
     p.setTransform(W/w,0,0,H/h,0,0);p.clearRect(0,0,w,h)
     p.globalCompositeOperation='multiply';p.imageSmoothingQuality='high'
     for(const [i,layer] of layers.entries()){
       if(!layer||solo&&solo!==i+1)continue
       const {plate,a,b,ink}=layer
       p.save()
       p.translate(x+spread*s*a*ink.x,y+spread*s*b*ink.y)
       p.rotate(rad*(o.rotation+spread*ink.angle))
       p.drawImage(plate,-s*a/2,-s*b/2,s*a,s*b)
       p.restore()
     }
     grid(w,h)
     ctx.save();ctx.globalCompositeOperation='multiply';ctx.imageSmoothingQuality='high'
     ctx.drawImage(sheet,0,0,w,h);ctx.restore()
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
