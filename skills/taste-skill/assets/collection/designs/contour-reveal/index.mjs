// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "maskImage": "media/blossoms/cherry-blossom.png",
  "image": "media/transit/pink.webp",
  "mask": "alpha",
  "word": "OPAL",
  "font": "\"Archivo\", Arial, sans-serif",
  "weight": 900,
  "threshold": 0.5,
  "focusX": 0.5,
  "focusY": 0.5,
  "centerX": 0.5,
  "centerY": 0.49,
  "aperture": 0.625,
  "ratio": 0.754,
  "petals": 8,
  "ripple": 0.062,
  "step": 16,
  "colors": [
    "#301326",
    "#a33956",
    "#ef8390",
    "#ffdbb0",
    "#fff7ef"
  ],
  "paper": "#301326",
  "light": -54,
  "polish": 0.81,
  "grain": 0.11,
  "seed": 2103,
  "progress": 0,
  "duration": 1.04,
  "transparent": false,
  "interactive": true,
  "showControl": true,
  "openLabel": "Reveal",
  "closeLabel": "Close",
  "captionFont": "\"Inter Tight\", Arial, sans-serif",
  "alt": "Pink dahlia petals",
  "paperLayers": false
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
  const limits={"seed":[0,999999,1],"grain":[0,1,0.005],"threshold":[0.01,0.99,0.005],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"centerX":[0.05,0.95,0.005],"centerY":[0.05,0.95,0.005],"aperture":[0.12,1.18,0.005],"ratio":[0.48,0.906,0.001],"petals":[2,32,1],"ripple":[0,0.255,0.005],"step":[-55,55,0.5],"light":[-180,180,1],"polish":[0,1,0.01],"progress":[0,1,0.001],"duration":[0,3,0.01],"weight":[200,900,10]}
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
  const host=element('div',root,'view-contour-reveal')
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
    const word=o.mask==='text'?String(o.word||'').trim():''
    const roundWindow=o.mask==='circle'
    const logo=roundWindow||o.mask==='text'?null:load(o.maskImage),photo=o.transparent?null:load(o.image)
    const sheet=element('canvas'),p=sheet.getContext('2d',{willReadFrequently:true})
    const {rect,txt,width,line,poly}=lettering(ctx,o)
    let stencil=null,progress=o.progress,target=progress,tween=null,drag=null,settled=progress,over=false
    const atOpen=()=>target>=.5
    const text=k=>String(o[k]||defaults[k])
    const button=o.interactive?element('button',host):null
    if(!button&&!o.transparent)description(o.alt)
    if(doc.fonts)on(doc.fonts,'loadingdone',()=>{if(word)stencil=null;request()})
    function label(){
      if(!button)return
      button.setAttribute('aria-label',[text(atOpen()?'closeLabel':'openLabel'),o.alt].filter(Boolean).join(' · '))
      button.setAttribute('aria-pressed',String(atOpen()))
      button.hidden=!!(o.transparent&&progress===1&&target===1)
    }
    function emit(){
      if(progress===settled)return
      settled=progress
      host.dispatchEvent(new win.CustomEvent('contourchange',{bubbles:true,detail:{progress,open:progress===1}}))
    }
    function move(value,play=true){
      if(!Number.isFinite(value))return
      target=clamp(value)
      if(!play||reduced||!o.duration||abs(progress-target)<.0001){
        progress=target;tween=null
      }else tween={start:progress,startTime:win.performance.now(),duration:1000*o.duration*sqrt(abs(progress-target))}
      label();request()
    }
    on(root,'contourset',e=>{
      const v=e.detail
      move(typeof v==='number'?v:v?.progress,v?.animate===true)
    })
    if(button){
      button.type='button';button.setAttribute('aria-keyshortcuts','Enter Space ArrowLeft ArrowRight Home End Escape');label()
      let skipPointer=false
      on(button,'click',e=>{
        if(skipPointer&&e.detail){skipPointer=false;return}
        move(atOpen()?0:1)
      })
      on(button,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        const step=e.shiftKey?.2:.05
        const keys={Home:0,End:1,ArrowLeft:target-step,ArrowRight:target+step,Escape:0}
        if(!Object.hasOwn(keys,e.key))return
        e.preventDefault();move(keys[e.key],e.key==='Home'||e.key==='End'||e.key==='Escape')
      })
      on(button,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return
        skipPointer=false
        const [x,y]=point(e)
        drag={id:e.pointerId,x,y,start:progress}
        button.setPointerCapture(e.pointerId)
      })
      on(button,'pointermove',e=>{
        if(e.pointerId!==drag?.id)return
        const dx=point(e)[0]-drag.x
        if(abs(dx)<5&&!skipPointer)return
        skipPointer=true
        move(drag.start+dx/max(1,w*.675),false)
      })
      const end=e=>{
        if(drag?.id!==e.pointerId)return
        // A native click may be suppressed by a recent swipe. Only count the
        // touch once if the browser also dispatches a compatibility click.
        if(e.type==='pointerup'&&e.pointerType==='touch'&&!skipPointer){
          skipPointer=true
          const [x,y]=point(e)
          if(hypot(x-drag.x,y-drag.y)<9)move(atOpen()?0:1)
        }
        drag=null;request()
      }
      on(button,'pointerup',end);on(button,'lostpointercapture',end)
      on(button,'pointerenter',e=>{over=e.pointerType!=='touch';request()})
      on(button,'pointerleave',()=>{over=false;request()})
    }
    dispose(()=>{
      if(drag&&button?.hasPointerCapture(drag.id))button.releasePointerCapture(drag.id)
      for(const image of images.values())image.removeAttribute('src')
      images.clear();stencil=null;tween=null;drag=null
      sheet.width=sheet.height=1
    })
    // A one-dimensional lower envelope on each column completes the exact
    // Euclidean transform after the two horizontal nearest-pixel passes.
    function distances(mask,W,H){
      const n=W*H,d=new Float32Array(n)
      const missing=W+H+1
      for(let y=0;y<H;y++){
        let i=y*W,j=missing
        for(let x=0;x<W;x++,i++){j=mask[i]?0:j+1;d[i]=j*j}
        j=missing
        for(let x=W-1;x>=0;x--){--i;j=mask[i]?0:j+1;d[i]=min(d[i],j*j)}
      }
      const lines=new Int32Array(H),cuts=new Float64Array(H+1),f=new Float64Array(H)
      for(let x=0;x<W;x++){
         let k=0
         cuts[0]=-Infinity;cuts[1]=Infinity;lines[0]=0
         f[0]=d[x]
         for(let q=1;q<H;q++){
           f[q]=d[x+q*W]
           let s
           do{
             const r=lines[k]
             s=(f[q]+q*q-f[r]-r*r)/(2*(q-r))
             if(s>cuts[k])break
             k--
           }while(k>=0)
           lines[++k]=q;cuts[k]=s;cuts[k+1]=Infinity
         }
         k=0
         for(let q=0;q<H;q++){
            while(cuts[k+1]<q)k++
            const dy=q-lines[k]
            d[x+W*q]=sqrt(dy*dy+f[lines[k]])
         }
      }
      return d
    }
    function raster(W,H,side,cx,cy){
      const mask=new Uint8Array(W*H)
      if(word||logo?.complete&&logo.naturalWidth){
        try{
           if(word){
             p.save()
             p.font=o.weight+' 140px '+o.font
             p.letterSpacing='-5px'
             const m=p.measureText(word)
             const a=m.actualBoundingBoxLeft,b=m.actualBoundingBoxRight
             const u=m.actualBoundingBoxAscent,v=m.actualBoundingBoxDescent
             const scale=min(W*o.aperture/max(1,a+b),side/max(1,u+v))
             p.translate(cx,cy);p.scale(scale,scale);p.fillStyle='#fff'
             p.fillText(word,(a-b)/2,(u-v)/2)
             p.restore()
           }else show(logo,cx-side/2,cy-side/2,side,side,'contain',.5,.5,p)
           const pixels=p.getImageData(0,0,W,H).data
           let area=0
           for(let i=0;i<mask.length;i++){
              const k=i*4,a=pixels[k+3]/255
              if(a<.003)continue
              const v=(pixels[k]*.2126+pixels[k+1]*.7152+pixels[k+2]*.0722)/255
              const q=o.mask==='dark'?a*(1-v):o.mask==='light'?a*v:a
              if(q>=o.threshold){mask[i]=1;area++}
           }
           if(area>1)return mask
        }catch{sheet.width=W}
      }
      // An empty or unusable image gives the host a closed, scalloped fallback.
      const extent=side*.45
      for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
         const a=atan2(y-cy,x-cx)
         mask[i]=((x-cx)**2+(y-cy)**2)<(extent*(1+.128*cos(a*o.petals)))**2?1:0
      }
      return mask
    }
    function build(W,H,key){
      sheet.width=W;sheet.height=H
      const s=min(W,H),cx=round(W*o.centerX),cy=round(H*o.centerY)
      const hole=s*o.aperture/2
      const mask=roundWindow?null:raster(W,H,s*o.aperture,cx,cy)
      const d=mask?distances(mask,W,H):null
      const phase=new Int32Array(W*H),normal=new Uint16Array(W*H)
      const lightX=cos(o.light*rad),lightY=sin(o.light*rad)
      const bias=s*.138,expansion=1/log(1/o.ratio),radius=max(2,round(s*.01))
      const rnd=random(o.seed)
      let far=0
      for(let y=0,i=0;y<H;y++){
        const up=max(0,y-radius)*W,down=min(H-1,y+radius)*W
        for(let x=0;x<W;x++,i++){
          let face,dist
          if(roundWindow){
            // The contour and the light normal are analytic for a circular aperture.
            const dx=x+.5-cx,dy=y+.5-cy
            const squared=dx*dx+dy*dy
            if(squared<=hole*hole){phase[i]=-1;continue}
            const len=sqrt(squared)
            face=(dx*lightX+dy*lightY)/len
            dist=len-hole
          }else{
            if(mask[i]){phase[i]=-1;continue}
            const left=max(0,x-radius),right=min(W-1,x+radius)
            const dx=(d[y*W+right]-d[y*W+left])/(right-left||1)
            const dy=(d[down+x]-d[up+x])/max(1,(down-up)/W)
            const len=max(.01,sqrt(dx*dx+dy*dy))
            face=(dx*lightX+dy*lightY)/len
            dist=d[i]-.5
          }
          const grit=o.grain*(rnd()-.5)*.454
          normal[i]=round(clamp(.5+.498*face+grit)*127)<<9
          const v=log(1+max(.1,dist)/bias)*expansion
          const ripple=o.ripple?o.ripple*smooth(0,2.4,v)*sin(o.petals*atan2(y-cy,x-cx)+v*o.step*rad):0
          const lobe=round((v+ripple)*512)
          phase[i]=max(1,lobe);far=max(far,lobe)
        }
      }
      const frame=p.createImageData(W,H)
      return {key,phase,normal,far,frame,out:new Uint32Array(frame.data.buffer),cut:-1}
    }
    // Precompute the reflected light across a rounded metal rib in 128 directions.
    function material(){
     const c=colors(o,defaults),stops=range(5,i=>rgb(c(i)))
     const table=new Uint32Array(128*512)
     for(let row=0;row<128;row++){
       const direction=row/63.5-1
       for(let j=0;j<512;j++){
          const v=j/512,theta=tau*v
          const slope=sin(theta-.46)+.285*sin(2*theta+.41)
          const lit=direction*slope
          const edge=pow(.5+.5*cos(theta),9)
          const shine=exp(-92*(lit-.57)**2)
          const second=exp(-125*(lit+.462)**2)
          const core=.438+.201*lit-.328*edge+.09*cos(theta-2.23)
          const reflect=core+o.polish*(.549*shine+.226*second+.085*direction)
          const a=clamp(reflect)*3.99999,b=floor(a),t=a-b
          const u=stops[b],q=stops[b+1]
          table[(row<<9)+j]=0xff000000|(round(lerp(u[2],q[2],t))<<16)|(round(lerp(u[1],q[1],t))<<8)|round(lerp(u[0],q[0],t))
       }
     }
     return table
    }
    // A stack of matte papers uses a separate ink per sheet. Keep the tones flat.
    // The narrow cut and its shadow turn with the local normal, like a die-cut edge.
    function stock(){
     const c=colors(o,defaults),chips=range(5,i=>rgb(c(i)))
     const table=new Uint32Array(5*128*512)
     for(let j=0;j<512;j++){
        const u=j/512
        const contact=exp(-19*(1-u))*.152+exp(-75*(1-u))*.098
        for(let row=0;row<128;row++){
           const direction=row/63.5-1
           const cast=exp(-(1-u)*(6+4*direction))*.135*(1-direction)
           const bevel=u<.036?.135*(1-u/.036)*(.85+direction):0
           const shade=clamp(1-(contact+cast)*(.65+.44*o.polish))
           for(let n=0;n<5;n++){
              const chip=chips[n]
              const r=round(lerp(chip[0]*shade,255,bevel))
              const g=round(lerp(chip[1]*shade,255,bevel))
              const b=round(lerp(chip[2]*shade,255,bevel))
              table[n*65536+(row<<9)+j]=0xff000000|(b<<16)|(g<<8)|r
           }
        }
     }
     return table
    }
    // Concentric, untextured paper has an inverse radial form. A single gradient
    // can draw the five edges, including how the widths change as the hole opens.
    // Keep the distance map for lettering, ripples, grain and reflective finishes.
    const flatCircle=roundWindow&&o.paperLayers&&!o.ripple&&!o.grain
    const light=flatCircle?null:o.paperLayers?stock():material()
    const inkAt=colors(o,defaults)
    const papers=flatCircle?range(5,n=>rgb(inkAt(n))):null
    function rings(w,h,W,H){
      const side=min(W,H),cx=round(W*o.centerX),cy=round(H*o.centerY)
      const hole=side*o.aperture*.5,bias=side*.138
      const toLog=log(1/o.ratio)/512
      const reach=hypot(max(cx,W-cx)-.5,max(cy,H-cy)-.5)
      if(reach<=hole)return
      const far=round(log(1+(reach-hole)/bias)/toLog),cut=round(progress*far)
      if(cut>=far)return
      const ratio=min(4,2560/(far-cut)),span=512/ratio
      const radius=v=>hole+bias*Math.expm1(toLog*v)
      const inner=radius(cut+min(4,(far-cut)*.5))
      if(inner>=reach)return
      ctx.save()
      ctx.scale(w/W,h/H)
      const paint=ctx.createRadialGradient(cx,cy,inner,cx,cy,reach)
      // Contact shade and a narrow bevel for each die-cut. The aperture and all
      // five sheets share the same center, even off-axis on a tall screen.
      const sides=[]
      for(let n=0;n<5;n++){
        const start=cut+n*span
        if(start>far)break
        for(const t of [0,.036,.24,.45,.68,.81,.9,.95,.98,1]){
          const r=radius(start+span*t)
          const contact=.152*exp(-19*(1-t))+.098*exp(-75*(1-t))
          const reflect=.135*exp(-(1-t)*6)
          const shade=clamp(1-(contact+reflect)*(.65+.44*o.polish))
          const bevel=.112*clamp(1-t/.036)
          paint.addColorStop(clamp((r-inner)/(reach-inner)),hex(papers[n].map(v=>lerp(v*shade,255,bevel))))
          if(r>=reach)break
        }
        const a=radius(start),b=radius(start+span)
        if(a<reach&&b-a>5)sides.push([a,b])
      }
      ctx.beginPath();ctx.rect(0,0,W,H);ctx.moveTo(cx+inner,cy);ctx.arc(cx,cy,inner,0,tau)
      ctx.clip('evenodd')
      ctx.fillStyle=paint;ctx.fillRect(0,0,W,H)
      // A cut catches the light on one side and casts a shadow on the other.
      const ca=cos(o.light*rad),sa=sin(o.light*rad)
      for(const [a,b] of sides){
        const sw=min((b-a)*.15,a*.1),mid=a+sw*.5
        const casts=ctx.createLinearGradient(cx-ca*mid,cy-sa*mid,cx+ca*mid,cy+sa*mid)
        casts.addColorStop(0,'rgba(0,0,0,.063)');casts.addColorStop(.5,'rgba(0,0,0,0)')
        casts.addColorStop(1,'rgba(255,255,255,.045)')
        ctx.beginPath();ctx.arc(cx,cy,mid,0,tau);ctx.strokeStyle=casts;ctx.lineWidth=sw;ctx.stroke()
      }
      ctx.restore()
    }
    function finish(m,cut){
      if(m.cut===cut)return
      const {phase,normal,out}=m
      if(o.paperLayers){
       // Lift all sheets together, with the largest outermost. Each ink keeps its
       // order through the exit. Do not shift the inks under the viewer.
       const delta=m.far-cut
       // In a continuous spread the last sheet is the page itself. Its width
       // comes from the die, not from the distance to the viewport corners.
       const ratio=o.flushEdge ? max(1,min(4,4*512/max(1,delta))) : delta>0?min(4,5*512/delta):1
       const stock=o.flushEdge?rgb(o.paper):null
       const edge=stock?0xff000000|(stock[2]<<16)|(stock[1]<<8)|stock[0]:0
       for(let i=0;i<out.length;i++){
        const d=phase[i]-cut
        if(d<=0){out[i]=0;continue}
        const k=min(2559,floor(d*ratio))
        if(stock&&k>=2048){out[i]=edge;continue}
        const packed=light[(k>>9)*65536+normal[i]+(k&511)]
        out[i]=d<8?((packed&0xffffff)|(d*32<<24)):packed
       }
      }else{
       for(let i=0;i<out.length;i++){
         const d=phase[i]-cut
         if(d<=0){out[i]=0;continue}
         const packed=light[normal[i]+(d&511)]
         out[i]=d<8?((packed&0xffffff)|(d*32<<24)):packed
       }
      }
      p.putImageData(m.frame,0,0);m.cut=cut
    }
    function control(w,h){
      if(!button||button.hidden||!o.showControl)return
      const label=text(atOpen()?'closeLabel':'openLabel')
      const H=clamp(min(w,h)*.093,38,53),size=H*.363
      const pad=H*.42,L=min(width(label,size,565,o.captionFont)+.2,w*.56),W=L+H*1.52
      const x=w-W-pad,y=h-H-pad
      const ink=over?'#181215':'#fff9f6'
      rect(x,y,W,H,over?'#fff9f6':'#231b20',H*.5,rgba('#ffffff',.42),1)
      txt(label,x+H*.47,y+H*.505,size,ink,565,'left',L,o.captionFont)
      const X=x+W-H*.585,Y=y+H*.5,s=H*.121
      ctx.save();ctx.translate(X,Y)
      if(atOpen())ctx.rotate(PI)
      line(-s,s,s,-s,ink,max(1.3,size*.096))
      poly([[-s*.81,-s],[s,-s],[s,s*.81]],'',ink,max(1.3,size*.096),false)
      ctx.restore()
    }
    return(w,h,t,dt,ratio)=>{
     if(tween){
       const f=reduced?1:clamp((win.performance.now()-tween.startTime)/tween.duration)
       progress=lerp(tween.start,target,smooth(0,1,f))
       if(f>=1){progress=target;tween=null;label()}else animate()
     }
     if(!o.transparent){
       rect(0,0,w,h,o.paper)
       show(photo,0,0,w,h,'cover',o.focusX,o.focusY)
     }
     if(progress<1){
       const k=min(max(ratio,1.35),sqrt((o.paperLayers?980000:1460000)/(w*h)))
       const W=max(1,round(w*k)),H=max(1,round(h*k)),key=[W,H,logo?.naturalWidth||0].join()
       if(flatCircle)rings(w,h,W,H)
       else if(!logo||logo.complete){
          if(stencil?.key!==key)stencil=build(W,H,key)
          finish(stencil,round(stencil.far*progress))
          ctx.imageSmoothingQuality='high';ctx.drawImage(sheet,0,0,w,h)
       }else rect(0,0,w,h,o.paper)
     }
     control(w,h)
     if(!tween&&!drag)emit()
    }
  }
}
