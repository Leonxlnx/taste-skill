// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/turntable/camera-detail-04.webp",
  "media": "",
  "backdropOpacity": 0.86,
  "backdropX": 0.5,
  "backdropY": 0.5,
  "imageScale": 1,
  "centerX": 0.5,
  "centerY": 0.49,
  "rotation": -5,
  "threshold": 0.32,
  "paper": "#afd9c7",
  "colors": [
    "#1a534c",
    "#f5fff0",
    "#102f2f"
  ],
  "count": 4,
  "step": 0.122,
  "scale": 1,
  "depth": 0.88,
  "softness": 0.84,
  "fade": 0.37,
  "phase": 0.16,
  "angle": -128,
  "strength": 1,
  "contact": 0.68,
  "grain": 0.077,
  "seed": 376,
  "speed": 0,
  "duration": 1.55,
  "interactive": true,
  "label": "Film camera",
  "errorLabel": "Choose a product cutout"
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"backdropOpacity":[0,1,0.005],"backdropX":[0,1,0.005],"backdropY":[0,1,0.005],"imageScale":[0.29,1.98,0.01],"threshold":[0.02,0.98,0.01],"count":[1,14,1],"step":[0.029,0.255,0.001],"depth":[0.13,1.52,0.01],"softness":[0.1,1.45,0.01],"fade":[0,0.84,0.005],"phase":[0,1,0.005],"contact":[0,1.5,0.01],"duration":[0.2,5,0.01],"centerX":[0,1,0.005],"centerY":[0,1,0.005],"rotation":[-180,180,0.5]}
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
  const host=element('div',root,'view-product-ripple')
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
    const c=colors(o,defaults)
    const layer=(W,H,read=false)=>{
     const sheet=element('canvas');sheet.width=W;sheet.height=H
     return sheet.getContext('2d',{willReadFrequently:read})
    }
    // A separable kernel with a fractional rim keeps the slope continuous at phone sizes.
    function blur(src,W,H,r,passes=1){
     const len=floor(r),edge=r-len,weight=1/(1+2*r)
     const tmp=new Float32Array(src.length),dst=new Float32Array(src.length)
     function spread(a,b,n,m){
       for(let j=0;j<m;j++){
         let sum=0,start=n*j
         for(let k=-len;k<=len;k++)sum+=a[start+clamp(k,0,n-1)]
         for(let i=0;i<n;i++){
           const next=a[start+min(n-1,i+len+1)]
           b[i*m+j]=(sum+edge*(a[start+max(0,i-len-1)]+next))*weight
           sum+=next-a[start+max(0,i-len)]
         }
       }
     }
     for(let pass=0;pass<passes;pass++){
       spread(pass?dst:src,tmp,W,H);spread(tmp,dst,H,W)
     }
     return dst
    }
    function error(W,H){
     const label=String(o.errorLabel||defaults.errorLabel)
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,W,H)
     ctx.fillStyle=rgb(o.paper).reduce((a,b)=>a+b)>385?'#232325':'#fdfcf8'
     ctx.font='500 '+clamp(min(W,H)*.057,13,28)+'px system-ui'
     ctx.textAlign='center';ctx.textBaseline='middle'
     ctx.fillText(label,W/2,H/2,W*.86)
     if(button)button.hidden=true
     description(label)
    }
    function release(){
     if(drag&&button?.hasPointerCapture(drag.id))button.releasePointerCapture(drag.id)
     drag=null
     for(const image of images.values())image.removeAttribute('src')
     images.clear()
     if(cache?.canvas)cache.canvas.width=cache.canvas.height=1
     if(cache?.cast)cache.cast.width=cache.cast.height=1
     cache=null
    }
    dispose(release)
    const product=load(o.image),backdrop=load(o.media)
    const playback=o.speed
    const button=o.interactive?element('button',host):null
    let cache=null,drag=null,ignore=false,phase=o.phase,pulse=null
    const caption=String(o.label||defaults.label)
    const notify=(playing=false)=>{
     if(button)button.setAttribute('aria-label',caption+' · Ripple · '+round(phase*100)+'%')
     host.dispatchEvent(new win.CustomEvent('ripplechange',{bubbles:true,detail:{phase,playing}}))
    }
    function scrub(value){
     if(!Number.isFinite(value))return
     phase=clamp(value);pulse=null;o.speed=0;notify();request()
    }
    function play(){
     if(reduced){scrub(fract(phase+.5));return}
     pulse={start:win.performance.now(),value:phase}
     o.speed=0;notify(true);request()
    }
    on(root,'rippleset',e=>{
     const action=e.detail
     if(Number.isFinite(action?.phase))scrub(action.phase)
     if(action?.play===true)play()
    })
    if(button){
     button.type='button';button.style.color=c(0)
     button.setAttribute('aria-keyshortcuts','Enter Space ArrowLeft ArrowRight Home End Escape')
     button.setAttribute('aria-label',caption+' · Send a ripple')
     on(button,'click',e=>{if(ignore&&e.detail){ignore=false;return}play()})
     on(button,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const gap=e.shiftKey?.2:.04
       const actions={Home:0,End:1,ArrowRight:phase+gap,ArrowLeft:phase-gap,Escape:o.phase}
       if(!Object.hasOwn(actions,e.key))return
       e.preventDefault();scrub(actions[e.key])
       if(e.key==='Escape'){o.speed=playback;t=0}
     })
     on(button,'pointerdown',e=>{
       if(!e.isPrimary||e.button!==0)return
       const [x,y]=point(e)
       ignore=false;drag={id:e.pointerId,x,y}
       button.setPointerCapture(e.pointerId)
     })
     on(button,'pointermove',e=>{
       if(e.pointerId!==drag?.id)return
       const x=point(e)[0]
       if(!ignore&&abs(drag.x-x)<5)return
       ignore=true;scrub((x/w-.04)/.92)
     })
     on(button,'pointerup',e=>{
       if(e.pointerId!==drag?.id)return
       if(e.pointerType==='touch'&&!ignore){
         const [x,y]=point(e);ignore=true
         if(hypot(x-drag.x,y-drag.y)<9)play()
       }
       drag=null
     })
     on(button,'lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null})
    }else description(caption)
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
    // Read only the alpha of the final projected object. Sampling once into
    // a scratch bitmap finds padding without downsampling the visible photo.
    function place(g,W,H){
     if(!product?.naturalWidth)return false
     const w=product.naturalWidth,h=product.naturalHeight
     const s=min(1,1080/max(w,h)),nx=max(1,round(w*s)),ny=max(1,round(h*s))
     const sample=layer(nx,ny,true),minimum=o.threshold*255
     sample.drawImage(product,0,0,nx,ny)
     let a
     try{a=sample.getImageData(0,0,nx,ny).data}
     catch{return false}
     finally{sample.canvas.width=sample.canvas.height=1}
     let l=nx,r=-1,t=ny,b=-1
     for(let y=0,i=3;y<ny;y++)for(let x=0;x<nx;x++,i+=4){
        if(a[i]<minimum)continue
        l=min(x,l);r=max(x,r);t=min(y,t);b=max(y,b)
     }
     if(l>r||t>b)return false
     const sw=(r-l+1)*w/nx,sh=(b-t+1)*h/ny
     const angle=o.rotation*rad,ca=abs(cos(angle)),sa=abs(sin(angle))
     const scale=.628*o.imageScale*min(W/(ca*sw+sa*sh),H/(ca*sh+sa*sw))
     g.save();g.translate(W*o.centerX,H*o.centerY);g.rotate(angle);g.scale(scale,scale)
     g.imageSmoothingQuality='high'
     g.drawImage(product,-(l+r+1)*w/(2*nx),-(t+b+1)*h/(2*ny),w,h)
     g.restore()
     return true
    }
    function scene(W,H,key){
     const obj=layer(W,H,true),n=W*H,unit=min(W,H)
     if(!place(obj,W,H))return {key}
     const alpha=obj.getImageData(0,0,W,H).data,mask=new Uint8Array(n)
     for(let i=0;i<n;i++)mask[i]=Number(alpha[i*4+3]>=255*o.threshold)
     const d=distances(mask,W,H),pitch=unit*o.step*o.scale
     const ramp=blur(d,W,H,max(.55,min(unit*.006,pitch*.061)),2)
     const xLight=cos(o.angle*rad),yLight=sin(o.angle*rad)
     const facing=new Int8Array(n),distance=new Uint16Array(n)
     const count=ceil(4*hypot(W,H))+1
     for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
       const l=x?i-1:i,r=x+1<W?i+1:i,u=y?i-W:i,v=y+1<H?i+W:i
       const slope=(ramp[r]-ramp[l])*xLight+(ramp[v]-ramp[u])*yLight
       facing[i]=clamp(round(slope*63.5),-127,127)
       distance[i]=round(4*max(0,ramp[i]-.5))
     }
     const base=layer(W,H,true)
     base.fillStyle=mix(o.paper,c(0),dark*.105);base.fillRect(0,0,W,H)
     base.save();base.globalAlpha=o.backdropOpacity
     show(backdrop,0,0,W,H,'cover',o.backdropX,o.backdropY,base)
     base.restore()
     let bg
     try{bg=base.getImageData(0,0,W,H)}
     catch{return {key}}
     const fleck=random(o.seed),buf=bg.data
     for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){
       const f=(fleck()+fleck()-1)*o.grain*84
       const keyLight=.084*((x/W-.5)*xLight+(y/H-.5)*yLight)
       const z=f+keyLight*196
       buf[i]+=z;buf[i+1]+=z;buf[i+2]+=z
     }
     // Cast the product once, preserving its ungraded pixels and transparent gaps.
     const cast=layer(W,H)
     cast.shadowColor=rgba(mix(c(2),'#000000',.52),o.contact*.57)
     cast.shadowOffsetX=-unit*.026*xLight;cast.shadowOffsetY=-unit*.026*yLight
     cast.shadowBlur=unit*.042
     cast.drawImage(obj.canvas,0,0)
     obj.canvas.width=obj.canvas.height=1
     return {key,W,H,canvas:base.canvas,base,cast:cast.canvas,source:buf,pixels:base.createImageData(W,H),unit,pitch,facing,distance,
       slope:new Float32Array(count),body:new Float32Array(count)}
    }
    const paper=rgb(o.paper),luma=(paper[0]*.21+paper[1]*.72+paper[2]*.07)/255
    const dark=1-smooth(.035,.31,luma),lightStock=smooth(.68,.92,luma)
    const shade=rgb(mix(c(0),'#000000',.44+dark*.56))
    const crest=rgb(mix(c(1),'#ffffff',.72+lightStock*.28))
    function light(data){
     const {unit,pitch,base,cast,source,pixels,slope,body,facing,distance}=data
     const size=slope.length
     // The pulse is periodic in distance, not time at a fixed screen point.
     // The support envelope is fixed to the product so wraparound is seamless.
     for(let i=0;i<size;i++){
        const d=i*.25,q=d/pitch
        const radius=.058+o.softness*.109
        const u=(fract(q+.1-phase)-.5)/radius
        const bell=exp(-.5*u*u)*smooth(.5,.375,abs(u*radius))
        const envelope=smooth(0,.27,q)*(1-smooth(max(.4,o.count-.75),o.count+.06,q))*exp(-o.fade*q)
        const power=o.strength*o.depth*envelope
        const contact=exp(-d/(unit*.016))
        const lip=exp(-19*u*u)
        const rim=exp(-.5*((d-unit*.013)/(unit*.004))**2)
        slope[i]=(power*(.79*u*bell+1.57*u*lip)-o.contact*.34*rim)/127
        body[i]=power*(.16*bell+.19*lip-.045)+o.contact*(.14*rim-.83*contact)
     }
     const dst=pixels.data
     for(let i=0,j=0;i<distance.length;i++,j+=4){
       const k=distance[i],amount=body[k]+slope[k]*facing[i]
       const tone=amount<0?shade:crest,f=min(1,abs(amount)*(1+dark*.34))
       dst[j]=lerp(source[j],tone[0],f)
       dst[j+1]=lerp(source[j+1],tone[1],f)
       dst[j+2]=lerp(source[j+2],tone[2],f)
       dst[j+3]=255
     }
     base.putImageData(pixels,0,0)
     base.drawImage(cast,0,0)
    }
    return(w,h,t,dt,ratio)=>{
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
     if(product&&!product.complete||backdrop&&!backdrop.complete)return
     const factor=min(ratio,sqrt(3500000/(w*h))),W=max(1,round(w*factor)),H=max(1,round(h*factor))
     const key=W+'x'+H
     if(cache?.key!==key){
        if(cache?.canvas)cache.canvas.width=cache.canvas.height=cache.cast.width=cache.cast.height=1
        cache=scene(W,H,key)
     }
     if(!cache.canvas){error(w,h);return}
     if(pulse){
       const f=reduced?1:clamp((win.performance.now()-pulse.start)/(1000*o.duration))
       phase=fract(pulse.value+1.5*(1-(1-f)**2))
       if(f<1)animate()
       else{pulse=null;notify()}
     }else if(speed())phase=fract(o.phase+t*.53)
     if(cache.phase!==phase){light(cache);cache.phase=phase}
     ctx.imageSmoothingQuality='high';ctx.drawImage(cache.canvas,0,0,w,h)
    }
  }
}
