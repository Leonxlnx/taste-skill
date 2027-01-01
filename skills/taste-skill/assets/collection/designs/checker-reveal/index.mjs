// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/cuts/jump.webp",
  "backImage": "",
  "label": "Photo and print comparison",
  "alt": "A skateboarder silhouetted against the setting sun",
  "originalLabel": "Photograph",
  "proofLabel": "Print",
  "unavailable": "Image unavailable",
  "zoom": 1,
  "focusX": 0.5,
  "focusY": 0.52,
  "rearZoom": 1,
  "rearX": 0.5,
  "rearY": 0.5,
  "pointerX": 0.55,
  "vertical": false,
  "reverse": false,
  "showGrip": true,
  "gripAt": 0.845,
  "lag": 0.09,
  "speed": 0,
  "paper": "#fff6e3",
  "ink": "#171818",
  "colors": [
    "#081730",
    "#144ec5",
    "#4aa8f3",
    "#b2e8fa",
    "#fff5dc"
  ],
  "pixelSize": 2,
  "dither": 0.83,
  "contrast": 1.04,
  "exposure": 0.07,
  "tileSize": 0.053,
  "checkers": 3,
  "slant": -0.105,
  "wave": 0.019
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
  const limits={"speed":[0,1,0.01],"zoom":[1,4,0.01],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"rearZoom":[1,4,0.01],"rearX":[0,1,0.005],"rearY":[0,1,0.005],"pointerX":[0,1,0.005],"gripAt":[0.08,0.92,0.005],"lag":[0,0.42,0.005],"pixelSize":[1,9,1],"dither":[0,1,0.01],"contrast":[0.5,2,0.01],"exposure":[-0.45,0.45,0.01],"tileSize":[0.016,0.12,0.001],"checkers":[1,5,1],"slant":[-0.35,0.35,0.005],"wave":[0,0.16,0.001]}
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
  const host=element('div',root,'view-checker-reveal')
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
     if(!src)return null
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
    function corner(x,y,w,h,r=0,context=ctx){
     context.beginPath()
     if(r>0)context.roundRect(x,y,w,h,min(r,w*.5,h*.5))
     else context.rect(x,y,w,h)
    }
    function crop(image,x,y,w,h,r=0,fit='cover',posX=.5,posY=.5){
     if(!(w>0&&h>0))return
     ctx.save();corner(x,y,w,h,r);ctx.clip();show(image,x,y,w,h,fit,posX,posY);ctx.restore()
    }
    // Browsers can expose dimensions before the pixels are available.
    function decodedPixels(img) {
      let available=false
      const mark=()=>{if(alive&&img.complete&&img.naturalWidth&&img.naturalHeight){available=true;request()}}
      if(img) {
        if(typeof img.decode==='function')img.decode().then(mark,()=>{if(img.complete)mark();else if(alive)on(img,'load',mark,{once:true})})
        else if(img.complete)mark()
        else on(img,'load',mark,{once:true})
      }
      return ()=>available
    }

    function frame(art,maxPixels=1700000,dim={}) {
     let key='',tile=null
     const ready=decodedPixels(art)
     return (W=w,H=h,zoom=o.zoom||1,x=o.focusX??.5,y=o.focusY??.5)=>{
       if(!ready())return null
       const r=min(ratio,sqrt(maxPixels/max(1,W*H))),iw=max(1,round(W*r)),ih=max(1,round(H*r))
       const next=[iw,ih,zoom,x,y].join('/')
       if(next===key)return tile
       if(!tile)tile=element('canvas')
       tile.width=iw;tile.height=ih
       const p=tile.getContext('2d',{willReadFrequently:!!dim.read})
       p.imageSmoothingQuality='high'
       if(dim.filter)p.filter=dim.filter
       show(art,(1-zoom)*iw*x,(1-zoom)*ih*y,iw*zoom,ih*zoom,'cover',x,y,p)
       if(dim.filter)p.filter='none'
       if(dim.finish)dim.finish(p,iw,ih)
       key=next
       return tile
     }
    }

    const {txt,rect,poly}=lettering(ctx,o)
    const values=(key,n,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const colorset=values('colors',8,2).map(rgb)
    const photo=load(o.image),other=load(o.backImage)
    const front=frame(photo,3500000),back=frame(other,3500000)
    const sampled=element('canvas')
    let cacheKey=''
    dispose(()=>{
     for(const item of images.values())item.removeAttribute('src')
     images.clear();sampled.width=sampled.height=1
    })
    // Map sampled brightness to an ordered palette. The threshold table changes
    // the choice of ink, while each mark retains the original image position.
    function print(source,W,H){
     const scale=min(1/o.pixelSize,sqrt(2200000/max(1,W*H)))
     const sw=max(1,round(W*scale)),sh=max(1,round(H*scale))
     const key=[sw,sh,W,H,source.width,source.height].join('/')
     if(key===cacheKey)return sampled
     sampled.width=sw;sampled.height=sh
     const g=sampled.getContext('2d',{willReadFrequently:true})
     g.imageSmoothingQuality='high'
     g.drawImage(source,0,0,sw,sh)
     const pixels=g.getImageData(0,0,sw,sh),p=pixels.data
     const threshold=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
     const last=colorset.length-1
     for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
      const i=4*(y*sw+x)
      const luma=(.242*p[i]+.686*p[i+1]+.072*p[i+2])/255
      const bias=(threshold[4*(y%4)+x%4]-7.5)*o.dither/16
      const tone=clamp((luma-.5)*o.contrast+.5+o.exposure)
      const color=colorset[clamp(round(tone*last+bias),0,last)]
      p[i]=color[0];p[i+1]=color[1];p[i+2]=color[2]
     }
     g.putImageData(pixels,0,0)
     cacheKey=key
     return sampled
    }
    const vertical=o.vertical,axis=Number(vertical)
    let target=o.pointerX,current=target,drag=null,auto=o.speed>0,hover=false,grip=[-100,-100]
    host.tabIndex=0
    host.style.cursor=vertical?'ns-resize':'ew-resize'
    host.style.touchAction=vertical?'pan-x pinch-zoom':'pan-y pinch-zoom'
    host.setAttribute('role','slider')
    host.setAttribute('aria-label',[o.label||defaults.label,o.alt].filter(Boolean).join('. '))
    host.setAttribute('aria-valuemin','0')
    host.setAttribute('aria-valuemax','100')
    host.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
    function announce(p){
     const value=round(100*p)
     if(host.getAttribute('aria-valuenow')===String(value))return
     host.setAttribute('aria-valuenow',String(value))
     host.setAttribute('aria-valuetext',o.originalLabel+' '+value+'%, '+o.proofLabel+' '+(100-value)+'%')
    }
    announce(target)
    function stop(){
     if(auto){auto=false;o.speed=0;target=current}
    }
    function move(k){
     stop()
     k=clamp(k)
     if(k===target)return
     target=k
     request();announce(target)
     host.dispatchEvent(new win.CustomEvent('revealchange',{bubbles:true,detail:{position:target}}))
    }
    function release(){
     if(!drag)return
     const id=drag.id
     drag=null
     if(host.hasPointerCapture(id))host.releasePointerCapture(id)
     request()
    }
    dispose(release)
    function along(e){
     const p=point(e)[axis]/(vertical?h:w)
     return o.reverse?1-p:p
    }
    on(host,'pointerdown',e=>{
     if(e.button!==0||drag||!e.isPrimary)return
     stop()
     host.toggleAttribute('data-touch',e.pointerType==='touch')
     const p=along(e),[x,y]=point(e)
     const handle=o.showGrip&&hypot(x-grip[0],y-grip[1])<32
     drag={id:e.pointerId,start:target,offset:handle?current-p:0}
     host.setPointerCapture(e.pointerId)
     host.focus({preventScroll:true})
     move(p+drag.offset);request()
    })
    on(host,'pointermove',e=>{
     if(drag?.id===e.pointerId){
      const p=along(e),edge=5/(vertical?h:w)
      move(p<edge?0:p>1-edge?1:p+drag.offset)
     }
    })
    on(host,'pointerup',e=>{if(drag?.id===e.pointerId)release()})
    for(const type of ['pointercancel','lostpointercapture']){
     on(host,type,e=>{if(drag?.id===e.pointerId){const start=drag.start;release();move(start)}})
    }
    on(host,'pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;request()}})
    on(host,'pointerleave',()=>{hover=false;request()})
    on(host,'focus',()=>{stop();request()})
    on(host,'blur',()=>{host.removeAttribute('data-touch');request()})
    on(host,'keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey)return
     host.removeAttribute('data-touch')
     let v=target
     const step=e.shiftKey ? .1 : .01
     const horizontalStep=!vertical&&o.reverse?-step:step
     const verticalStep=vertical&&!o.reverse?-step:step
     switch(e.key){
      case 'ArrowLeft':v-=horizontalStep;break
      case 'ArrowRight':v+=horizontalStep;break
      case 'ArrowUp':v+=verticalStep;break
      case 'ArrowDown':v-=verticalStep;break
      case 'PageDown':v-=.1;break
      case 'PageUp':v+=.1;break
      case 'Home':v=0;break
      case 'End':v=1;break
      case 'Escape':v=drag?drag.start:o.pointerX;break
      case ' ':v=target>=.5?0:1;break
      default:return
     }
     e.preventDefault();release();move(round(v*1000)/1000)
    })
    return(w,h,t,dt,ratio)=>{
     // The backing store rounds width and height independently at fractional DPR.
     const sx=ctx.canvas.width/w,sy=ctx.canvas.height/h
     ctx.setTransform(sx,0,0,sy,0,0)
     const W=vertical?h:w,H=vertical?w:h,D=min(w,h)
     const a=front(),b=back(w,h,o.rearZoom,o.rearX,o.rearY)
     rect(0,0,w,h,o.paper)
     if(!a&&!b){
      if(!photo||photo.complete&&!photo.naturalWidth)txt(o.unavailable,w*.5,h*.5,clamp(D*.055,13,22),o.ink,500,'center',w*.9)
      return
     }
     const primary=a||b
     const secondary=b||(other?primary:print(primary,w,h))
     if(auto&&!reduced){
      const phase=asin((o.pointerX-.5)/.58)
      current=clamp(.5+.58*sin(phase+t*tau));announce(current)
     }else{
      const k=reduced||!o.lag?1:1-exp(-max(.012,dt)/(drag?min(o.lag,.034):o.lag))
      current=lerp(current,target,k)
      if(abs(target-current)*W<.14)current=target
      else animate()
      announce(target)
     }
     const extent=W*current
     const cell=min(D*o.tileSize,W*.205/o.checkers)
     const rows=clamp(round(H/max(2,cell)),1,256)
     const pitch=H/rows
     const taper=smooth(0,max(cell*(o.checkers+1),.115*W),min(extent,W-extent))
     const run=cell*o.checkers*taper
     const bend=(u)=>D*(o.slant*(u-.5)+o.wave*sin(tau*(u+current*.37)))*taper
     const boundary=u=>clamp(extent+bend(u),0,W)
     const axisScale=vertical?sy:sx,crossScale=vertical?sx:sy
     const edge=x=>round(x*axisScale)/axisScale
     const rowEdge=y=>round(y*crossScale)/crossScale
     // Register each image once. Only a narrow strip at the advancing edge
     // alternates source coordinates, leaving both pictures otherwise intact.
     if(current<1){
      ctx.imageSmoothingEnabled=secondary!==sampled
      ctx.drawImage(secondary,0,0,w,h)
     }
     ctx.imageSmoothingEnabled=true
     if(current>=1)ctx.drawImage(primary,0,0,w,h)
     else if(current>0){
      const mask=new Path2D()
      const span=(x,X,y,Y)=>{
       let lo=clamp(x,0,W),hi=clamp(X,0,W)
       if(hi<=lo)return
       if(o.reverse)[lo,hi]=[W-hi,W-lo]
       lo=edge(lo);hi=edge(hi)
       if(vertical)mask.rect(y,lo,Y-y,hi-lo)
       else mask.rect(lo,y,hi-lo,Y-y)
      }
      if(reduced)span(0,extent,0,H)
      else for(let j=0;j<rows;j++){
       const low=rowEdge(j*pitch),high=rowEdge((j+1)*pitch)
       const start=boundary((j+.5)/rows)-.5*run
       span(0,start,low,high)
       for(let i=j%2;i<o.checkers;i+=2)span(start+run*i/o.checkers,start+run*(i+1)/o.checkers,low,high)
      }
      ctx.save();ctx.clip(mask)
      rect(0,0,w,h,o.paper)
      ctx.drawImage(primary,0,0,w,h)
      ctx.restore()
     }
     if(o.showGrip&&(current>0&&current<1||hover||drag||host.matches(':focus-visible'))){
      const size=clamp(.044*D,17,28)*(drag ? .92 : 1),margin=size+4
      const u=clamp(o.gripAt*H,margin,H-margin)
      const x=reduced?extent:boundary(u/H)
      const v=clamp(o.reverse?W-x:x,margin,W-margin)
      grip=vertical?[u,v]:[v,u]
      ctx.save();ctx.translate(...grip);if(vertical)ctx.rotate(PI*.5)
      ctx.save();ctx.shadowColor=rgba('#000000',.22);ctx.shadowBlur=ratio*5;ctx.shadowOffsetY=ratio*1
      circle(ctx,0,0,size,o.paper)
      ctx.restore()
      for(const s of [-1,1])poly([[size*s*.225,-size*.21],[size*s*.435,0],[size*s*.225,size*.21]],'',o.ink,max(1.7,size*.085))
      ctx.restore()
     }else grip=[-100,-100]
    }
  }
}
