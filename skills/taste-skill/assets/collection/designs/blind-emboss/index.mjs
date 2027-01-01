// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "",
  "mode": "auto",
  "text": "Folio",
  "font": "\"Archivo\", Arial, sans-serif",
  "weight": 870,
  "tracking": -0.05,
  "threshold": 0.5,
  "relief": "deboss",
  "bevel": 0.008,
  "depth": 0.014,
  "compression": 0.7,
  "scale": 1,
  "centerX": 0.5,
  "centerY": 0.5,
  "rotation": -8,
  "paper": "#9c4426",
  "colors": [
    "#39130a",
    "#ffce97",
    "#b85621"
  ],
  "media": "media/textiles/leather-red-02.webp",
  "texture": 0.78,
  "textureScale": 1.55,
  "grain": 0.11,
  "seed": 329,
  "angle": -128,
  "elevation": 34,
  "gloss": 0.56,
  "highlight": 0.93,
  "strength": 1,
  "speed": 0,
  "lag": 0.075,
  "follow": true,
  "label": "Blind impression",
  "errorLabel": "Choose a mark or enter lettering"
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"weight":[200,900,10],"tracking":[-0.14,0.18,0.001],"threshold":[0.01,0.99,0.005],"bevel":[0.002,0.048,0.001],"depth":[0.001,0.053,0.001],"compression":[0,1,0.01],"texture":[0,1.8,0.01],"textureScale":[0.2,2.6,0.01],"elevation":[8,80,1],"gloss":[0,1,0.01],"highlight":[0,2,0.01],"lag":[0,0.4,0.005],"centerX":[0,1,0.005],"centerY":[0,1,0.005],"rotation":[-180,180,0.5]}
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
  const host=element('div',root,'view-blind-emboss')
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
     cache=null
    }
    dispose(release)
    const material=load(o.media),logo=o.mode==='type'?null:load(o.image)
    const word=logo?'':String(o.text??'').trim(),title=[o.label,word].filter(Boolean).join(' · ')
    const spin=o.speed
    const button=o.follow?element('button',host):null
    let drag=null,cache=null,revision=0,skip=false
    let angle=o.angle,elevation=o.elevation,raised=o.relief==='emboss'
    let theta=angle,altitude=elevation
    const wrap=value=>mod(value+180,360)-180
    function publish(send=true){
     const detail={angle:round(angle),elevation:round(elevation),relief:raised?'emboss':'deboss'}
     if(button){
       button.setAttribute('aria-label',title+' · Raised · Light '+detail.angle+'°, elevation '+detail.elevation+'°')
       button.setAttribute('aria-pressed',String(raised))
     }else description(title+' · '+detail.relief)
     if(send)host.dispatchEvent(new win.CustomEvent('embosschange',{bubbles:true,detail}))
    }
    function set(data,immediate=false){
     if(!data||typeof data!=='object')return
     if(Number.isFinite(data.angle))angle=wrap(round(data.angle))
     if(Number.isFinite(data.elevation))elevation=clamp(round(data.elevation),8,80)
     if(data.relief==='emboss'||data.relief==='deboss')raised=data.relief==='emboss'
     o.speed=0
     if(immediate){theta=angle;altitude=elevation}
     publish();request()
    }
    on(root,'embossset',e=>set(e.detail,e.detail?.animate!==true))
    if(word&&doc.fonts){
     const refresh=()=>{if(alive){revision++;request()}}
     on(doc.fonts,'loadingdone',e=>{
       if(e.fontfaces.some(f=>String(o.font).includes(f.family.replace(/["']/g,''))))refresh()
     })
     try{doc.fonts.load(o.weight+' 160px '+o.font,word).catch(()=>{})}catch{}
    }
    publish(false)
    if(button){
     const toggle=()=>set({relief:raised?'deboss':'emboss'})
     button.type='button';button.style.color=c(0)
     button.setAttribute('aria-keyshortcuts','Enter Space ArrowLeft ArrowRight ArrowUp ArrowDown Escape')
     on(button,'click',e=>{if(skip&&e.detail){skip=false;return}toggle()})
     on(button,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const step=e.shiftKey?15:4
       if(e.key==='ArrowRight')set({angle:angle+step})
       else if(e.key==='ArrowLeft')set({angle:angle-step})
       else if(e.key==='ArrowUp')set({elevation:elevation+step})
       else if(e.key==='ArrowDown')set({elevation:elevation-step})
       else if(e.key==='Escape'){set(o);o.speed=spin;t=0}
       else return
       e.preventDefault()
     })
     on(button,'pointerdown',e=>{
       if(!e.isPrimary||e.button!==0)return
       const [x,y]=point(e);skip=false
       drag={x,y,id:e.pointerId}
       button.setPointerCapture(e.pointerId)
     })
     on(button,'pointermove',e=>{
       if(!e.isPrimary||e.pointerType!=='mouse'&&!drag)return
       const [x,y]=point(e)
       if(drag){
         if(e.pointerId!==drag.id||!skip&&hypot(x-drag.x,y-drag.y)<6)return
         skip=true
       }
       const dx=x/w-.5,dy=y/h-.5,r=hypot(dx,dy)
       set({angle:r<.04?angle:atan2(dy,dx)/rad,elevation:74-clamp(1.72*r)*61})
     })
     on(button,'pointerup',e=>{
       if(drag?.id!==e.pointerId)return
       if(e.pointerType==='touch'&&!skip){
         const [x,y]=point(e);skip=true
         if(hypot(x-drag.x,y-drag.y)<9)toggle()
       }
       drag=null
     })
     on(button,'lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null})
    }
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
        const snap=g.getImageData(0,0,W,H),pixels=snap.data
        let mode=typeof pic==='string'?'alpha':o.mode
        if(mode==='auto'){
           let clear=0,pale=0,deep=0
           for(let i=0;i<32;i++){
              const x=i%8,y=floor(i/8),u=round((x+.5)*(W-1)/8),v=round((x+.5)*(H-1)/8)
              const j=4*(y===0?u:y===1?(H-1)*W+u:y===2?v*W:(v+1)*W-1)
              if(pixels[j+3]<25)clear++
              if(min(pixels[j],pixels[j+1],pixels[j+2])>=235)pale++
              if(max(pixels[j],pixels[j+1],pixels[j+2])<=20)deep++
           }
           mode=clear>=6?'alpha':deep>pale?'light':'dark'
        }
        let X=W,Y=H,U=-1,V=-1
        for(let y=0,j=0;y<H;y++)for(let x=0;x<W;x++,j+=4){
          const lum=(pixels[j]*.2126+pixels[j+1]*.7152+pixels[j+2]*.0722)/255
          const a=pixels[j+3]
          const coverage=mode==='alpha'?a:a*smooth(o.threshold-.155,o.threshold+.155,mode==='dark'?1-lum:lum)
          pixels[j+3]=coverage
          if(coverage<16)continue
          X=min(X,x);U=max(U,x);Y=min(Y,y);V=max(V,y)
        }
        if(U<X||V<Y)return null
        const cut=layer(U-X+1,V-Y+1)
        cut.putImageData(snap,-X,-Y)
        return cut.canvas
     }catch{return null}
     finally{tile.width=tile.height=1}
    }
    // Read the weave once. Fine changes in albedo perturb the normal and stay
    // attached to the same coordinates when the light or the die moves.
    function leather(W,H,unit){
     const rand=random(o.seed),n=W*H
     const height=new Float32Array(n)
     if(material?.naturalWidth&&o.texture){
       const tile=layer(W,H,true),k=unit*o.textureScale/min(material.naturalWidth,material.naturalHeight)
       tile.scale(k,k)
       tile.fillStyle=tile.createPattern(material,'repeat')
       tile.fillRect(0,0,W/k,H/k)
       try{
         const data=tile.getImageData(0,0,W,H).data
         let sum=0,sq=0
         for(let i=0,j=0;i<n;i++,j+=4){
           const v=(data[j]*.25+data[j+1]*.62+data[j+2]*.13)*data[j+3]/255
           sum+=v;sq+=v*v;height[i]=v
         }
         const mean=sum/n,std=sqrt(max(4,sq/n-mean*mean))
         for(let i=0;i<n;i++)height[i]=clamp((height[i]-mean)/std,-3,3)*o.texture
       }catch{}
       tile.canvas.height=tile.canvas.width=1
     }
     for(let i=0;i<n;i++)height[i]+=o.grain*(rand()+rand()-1)*2.8
     return height
    }
    function surface(W,H,key){
     const die=field(logo||word)
     if(!die)return {key}
     const g=layer(W,H,true),n=W*H,unit=min(W,H)
     const a=o.rotation*rad,ca=abs(cos(a)),sa=abs(sin(a))
     const span=.672*pow(o.scale,.43),fit=span*min(W/(die.width*ca+die.height*sa),H/(die.height*ca+die.width*sa))
     const w=die.width*fit,h=die.height*fit
     g.save();g.translate(W*o.centerX,H*o.centerY);g.rotate(a)
     g.imageSmoothingQuality='high';g.drawImage(die,-w/2,-h/2,w,h);g.restore()
     die.width=die.height=1
     // Reduce the effective shoulder on very small lettering. A short counter
     // should stay open even when a long name is fitted to a narrow strip.
     const scale=min(unit,3*min(w,h)),r=max(.48,o.bevel*scale)
     const depth=max(.35,o.depth*scale),mask=new Float32Array(n)
     const pixels=g.getImageData(0,0,W,H)
     for(let i=0;i<n;i++)mask[i]=pixels.data[i*4+3]/255
     const edge=blur(mask,W,H,r*.39,3),shoulder=blur(edge,W,H,r*1.04,2)
     const micro=leather(W,H,unit)
     const relief=new Float32Array(n),flat=new Uint8Array(n),broad=new Uint8Array(n),tone=new Int8Array(n)
     const up=new Uint16Array(n),down=new Uint16Array(n)
     for(let i=0;i<n;i++){
       const height=.59*edge[i]+.41*shoulder[i]
       relief[i]=height*depth*.5
       flat[i]=round(height*255);broad[i]=round(shoulder[i]*255)
       tone[i]=clamp(round(128*(micro[i]*.05*(1-height*o.compression)-o.compression*height*.37)),-128,127)
     }
     function pack(x,y){
       const d=126.98/sqrt(1+x*x+y*y)
       return round(128+d*x)+(round(128+d*y)<<8)
     }
     const detail=.063*clamp(unit/540,.81,1.36)*(1-.19*(dark+lightStock))
     for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
       const l=x?i-1:i,r=x+1<W?i+1:i,u=y?i-W:i,v=y+1<H?i+W:i
       const dx=relief[l]-relief[r],dy=relief[u]-relief[v]
       const fine=detail*(1-o.compression*flat[i]/255)
       const sx=(micro[l]-micro[r])*fine,sy=(micro[u]-micro[v])*fine
       up[i]=pack(dx+sx,dy+sy);down[i]=pack(sx-dx,sy-dy)
     }
     return {key,canvas:g.canvas,g,pixels,out:new Uint32Array(pixels.data.buffer),depth,W,H,up,down,tone,flat,broad}
    }
    // Normal direction indexes the response to a distant soft key light.
    // The half vector assumes a straight-on view of the impression.
    const diffuse=new Float32Array(65536),specular=new Float32Array(65536)
    const palette=new Uint32Array(2048),raw=rgb(mix(o.paper,c(2),.2))
    const luma=(raw[0]*.21+raw[1]*.72+raw[2]*.07)/255
    const dark=1-smooth(.025,.31,luma),lightStock=smooth(.68,.92,luma)
    const base=raw.map(x=>min(255,x+dark*28))
    const shadow=rgb(mix('#000000',c(0),.32*(1-dark)))
    const shine=rgb(mix(c(1),'#ffffff',.54+lightStock*.445))
    for(let i=0;i<palette.length;i++){
     const linear=(i-1024)/1024
     const v=linear*(1-(linear<0?lightStock*.32:dark*.51)*(1-abs(linear)))
     const channel=k=>round(lerp(base[k],(v<0?shadow:shine)[k],abs(v)))
     palette[i]=0xff000000|(channel(2)<<16)|(channel(1)<<8)|channel(0)
    }
    function light(model){
     const {g,pixels,out,depth,W,H,up,down,tone,flat,broad}=model
     const p=theta*rad,q=altitude*rad,dx=cos(p),dy=sin(p)
     const xLight=dx*cos(q),yLight=dy*cos(q),zLight=sin(q)
     const hScale=1/sqrt(2+2*zLight),power=9+o.gloss**2*170
     const baseGlint=pow((1+zLight)*hScale,power)
     for(let i=0;i<65536;i++){
       const x=((i&255)-128)/127,y=((i>>8)-128)/127
       const z=sqrt(max(0,1-x*x-y*y))
       const k=x*xLight+y*yLight+z*zLight
       diffuse[i]=(max(0,k)-zLight)*.79
       specular[i]=(pow(clamp((k+z)*hScale),power)-baseGlint)*o.highlight
     }
     const normal=raised?up:down,sign=raised?1:-1
     const offset=min(depth/tan(q),depth*2.6)
     const rx=round(dx*offset),ry=round(dy*offset)
     const strength=o.strength*1024,glow=.36*(zLight-.55)
     const sx=new Float32Array(W)
     for(let x=0;x<W;x++)sx[x]=(x/W-.5-dx*.42)**2
     for(let y=0,i=0;y<H;y++){
       const sy=(y/H-.5-dy*.42)**2,row=clamp(y+ry,0,H-1)*W
       for(let x=0;x<W;x++,i++){
         const n=normal[i],j=row+clamp(x+rx,0,W-1)
         const cast=max(0,(broad[j]-flat[i])*sign)/255
         const cavity=max(0,(broad[i]-flat[i])*sign)/255
         const lighting=.125+glow-.32*(sx[x]+sy)
         const response=diffuse[n]+specular[n]*(.62+flat[i]*.0022)
         const v=lighting+response+tone[i]/128-cast*.35-cavity*.81
         out[i]=palette[clamp(1024+strength*v,0,2047)|0]
       }
     }
     g.putImageData(pixels,0,0)
    }
    return(w,h,t,dt,ratio)=>{
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
     if(logo&&!logo.complete||material&&!material.complete)return
     const factor=min(ratio,sqrt(3500000/(w*h))),W=max(1,round(w*factor)),H=max(1,round(h*factor))
     const key=W+'x'+H+':'+revision
     if(cache?.key!==key){
        if(cache?.canvas)cache.canvas.width=cache.canvas.height=1
        cache=surface(W,H,key)
     }
     if(!cache.canvas){error(w,h);return}
     if(button&&button.hidden){button.hidden=false;canvas.setAttribute('aria-hidden','true')}
     if(speed())angle=wrap(o.angle+t*18)
     const step=reduced||!o.lag?1:1-exp(-max(dt,.008)/o.lag)
     theta=wrap(theta+wrap(angle-theta)*step);altitude=lerp(altitude,elevation,step)
     const moving=abs(wrap(theta-angle))+abs(altitude-elevation)>.08
     if(!moving){theta=angle;altitude=elevation}
     const state=(moving?'drift':'fixed')+round(theta*10)+'/'+round(altitude*10)+'/'+raised
     if(cache.state!==state){light(cache);cache.state=state}
     ctx.imageSmoothingQuality='high';ctx.drawImage(cache.canvas,0,0,w,h)
     if(moving&&!reduced)animate()
    }
  }
}
