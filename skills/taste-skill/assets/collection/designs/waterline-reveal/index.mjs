// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "",
  "text": "Flow",
  "mode": "auto",
  "font": "\"Archivo\", Arial, sans-serif",
  "weight": 850,
  "tracking": -0.062,
  "ink": "#072135",
  "threshold": 0.5,
  "tint": false,
  "media": "",
  "backdropX": 0.5,
  "backdropY": 0.5,
  "backdropOpacity": 0.88,
  "fit": 0.76,
  "centerX": 0.5,
  "centerY": 0.44,
  "rotation": 0,
  "progress": 0.74,
  "rise": 0.22,
  "tilt": -0.095,
  "front": 0.102,
  "back": 0.18,
  "refraction": 0.77,
  "absorption": 0.69,
  "shine": 0.836,
  "wake": 0.05,
  "phase": 0.15,
  "paper": "#e0f9f6",
  "colors": [
    "#00255b",
    "#76eee1",
    "#0099bc",
    "#ddfbff"
  ],
  "angle": -120,
  "scale": 1,
  "strength": 1,
  "grain": 0.077,
  "seed": 422,
  "speed": 0,
  "duration": 1.07,
  "interactive": true,
  "label": "",
  "errorLabel": "Choose a subject or enter a word",
  "actionLabel": "Lift out of the liquid",
  "instructions": "Drag horizontally to raise or lower the subject. Tap for a full reveal or use the arrow keys to adjust.",
  "screenPrint": false,
  "openSky": false,
  "hatches": 186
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"weight":[200,900,10],"tracking":[-0.14,0.18,0.001],"threshold":[0.01,0.99,0.005],"fit":[0.25,0.95,0.005],"progress":[0,1,0.005],"rise":[0,0.59,0.005],"tilt":[-0.58,0.58,0.005],"front":[0,0.28,0.001],"back":[0.02,0.475,0.005],"refraction":[0,2,0.005],"absorption":[0,1,0.005],"shine":[0,1.8,0.002],"wake":[0,0.22,0.005],"phase":[0,1,0.005],"backdropX":[0,1,0.005],"backdropY":[0,1,0.005],"backdropOpacity":[0,1,0.01],"duration":[0,3,0.01],"centerX":[0,1,0.005],"centerY":[0,1,0.005],"rotation":[-180,180,0.5],"hatches":[0,800,1]}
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
  const host=element('div',root,'view-waterline-reveal')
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
    const c=colors(o,defaults),artwork=o.mode==='type'?null:load(o.image)
    const word=artwork||o.mode==='image'?'':String(o.text??'').trim(),backdrop=load(o.media)
    const title=[o.label,word].filter(Boolean).join(' · ')||'Waterline'
    function disturb(x,force){
     if(!o.wake||reduced)return
     const now=win.performance.now()*.001
     if(now-lastWake<.09&&force<1)return
     lastWake=now
     if(ripples.length>=4)ripples.shift()
     ripples.push({x:clamp(x),force,now})
     request()
    }
    const button=o.interactive?element('button',host):null
    const playback=o.speed
    const models=new Map()
    let art=null,layout='',revision=0,drag=null,ignore=false,progress=o.progress,target=progress,tween=null
    let ripples=[],lastWake=-1
    const layer=(w,h,read=false)=>{
     const tile=element('canvas');tile.width=max(1,ceil(w));tile.height=max(1,ceil(h))
     return tile.getContext('2d',{willReadFrequently:read})
    }
    function clear(){
     for(const cache of models.values())for(const tile of cache.tiles||[])tile.width=tile.height=1
     if(art)art.width=art.height=1
     art=null;models.clear()
    }
    dispose(()=>{
     if(drag&&button?.hasPointerCapture(drag.id))button.releasePointerCapture(drag.id)
     drag=null;clear()
     for(const image of images.values())image.removeAttribute('src')
     images.clear()
    })
    if(word&&doc.fonts){
     on(doc.fonts,'loadingdone',e=>{
       if(e.fontfaces.some(f=>String(o.font).includes(f.family.replace(/["']/g,'')))){revision++;request()}
     })
     try{doc.fonts.load(o.weight+' 160px '+o.font,word).catch(()=>{})}catch{}
    }
    function label(send=false){
     if(button){
       button.setAttribute('aria-label',title+' · '+o.actionLabel+' · '+round(target*100)+'%')
       button.setAttribute('aria-pressed',String(target>=.999))
     }else description(title)
     if(send)host.dispatchEvent(new win.CustomEvent('waterlinechange',{bubbles:true,detail:{
       progress,open:progress===1
     }}))
    }
    function scrub(value,play=false){
     if(!Number.isFinite(value))return
     target=clamp(value);o.speed=0
     if(reduced||!play||!o.duration||abs(progress-target)<.0001){
       progress=target;tween=null
     }else tween={start:win.performance.now(),value:progress,duration:o.duration*1000*sqrt(abs(progress-target))}
     label(!tween);request()
    }
    on(root,'waterlineset',e=>{
     const detail=e.detail
     if(detail?.preserveCurrent){
       const rate=o.speed
       scrub(detail.progress,detail.animate===true);o.speed=rate
     }else{
       ripples=[];t=0
       scrub(typeof detail==='number'?detail:detail?.progress,detail?.animate===true)
     }
    })
    label()
    if(button){
     const toggle=()=>{disturb(.5,1.1);scrub(target<.995?1:o.progress<.99?o.progress:.36,true)}
     button.type='button';button.style.color=o.ink
     if(o.instructions)button.setAttribute('aria-description',o.instructions)
     button.setAttribute('aria-keyshortcuts','Space Enter ArrowLeft ArrowRight ArrowUp ArrowDown Home End Escape')
     on(button,'click',e=>{if(ignore&&e.detail){ignore=false;return}toggle()})
     on(button,'keydown',e=>{
       if(e.ctrlKey||e.altKey||e.metaKey)return
       const gap=e.shiftKey?.2:.04
       const keys={Home:0,End:1,ArrowRight:progress+gap,ArrowUp:progress+gap,ArrowLeft:progress-gap,ArrowDown:progress-gap,Escape:o.progress}
       if(!Object.hasOwn(keys,e.key))return
       e.preventDefault();ripples=[];scrub(keys[e.key])
       if(e.key==='Escape'){o.speed=playback;t=0}
     })
     on(button,'pointerdown',e=>{
       if(!e.isPrimary||e.button!==0)return
       const [x,y]=point(e)
       ignore=false;drag={id:e.pointerId,x,y,start:progress};disturb(x/w,.84)
       button.setPointerCapture(e.pointerId)
     })
     on(button,'pointermove',e=>{
       if(!e.isPrimary)return
       const [x,y]=point(e)
       if(e.pointerId===drag?.id){
         const delta=x-drag.x
         if(!ignore&&abs(delta)<5)return
         if(!ignore)drag.direction=(drag.start===1&&delta>0||drag.start===0&&delta<0)?-1:1
         ignore=true;disturb(x/w,.71);scrub(drag.start+drag.direction*delta/(w*.67))
       }else if(!drag&&e.pointerType==='mouse'&&!reduced){
         disturb(x/w,.42)
       }
     })
     on(button,'pointerup',e=>{
       if(e.pointerId!==drag?.id)return
       if(e.pointerType==='touch'&&!ignore){
         const [x,y]=point(e);ignore=true
         if(hypot(x-drag.x,y-drag.y)<9)toggle()
       }
       drag=null;request()
     })
     const cancel=e=>{if(e.pointerId===drag?.id){drag=null;request()}}
     on(button,'lostpointercapture',cancel);on(button,'pointercancel',cancel)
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
           const k=min(1,2390/max(pic.naturalWidth,pic.naturalHeight),sqrt(3240000/(pic.naturalWidth*pic.naturalHeight)))
           tile.width=max(1,round(pic.naturalWidth*k));tile.height=max(1,round(pic.naturalHeight*k))
           g.imageSmoothingQuality='high';g.drawImage(pic,0,0,tile.width,tile.height)
        }
        const W=tile.width,H=tile.height
        const snap=g.getImageData(0,0,W,H),pixels=snap.data
        const mode=typeof pic==='string'||!['dark','light'].includes(o.mode)?'alpha':o.mode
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
        const image=cut.canvas
        if(o.tint||typeof pic==='string'||mode!=='alpha'){
           cut.globalCompositeOperation='source-in';cut.fillStyle=o.ink
           cut.fillRect(0,0,image.width,image.height)
        }
        return image
     }catch{return null}
     finally{tile.width=tile.height=1}
    }

    const phases=range(8,random(o.seed))
    const dark=rgb(mix(c(0),'#030713',.27)),water=rgb(c(2)),glass=rgb(c(1)),glint=rgb(mix(c(3),'#ffffff',.72))
     // Four-ink version. Keep the same physical profile and alpha mask, but cache
     // the print at display resolution and leave the drawing surface on the GPU.
     function preparePrint(key,W,H){
      if(!art)return {key}
      const U=min(W,H),a=o.rotation*rad,ca=abs(cos(a)),sa=abs(sin(a))
      const k=o.fit*min(W/(ca*art.width+sa*art.height),H/(ca*art.height+sa*art.width))
      const w=k*art.width,h=k*art.height,bw=w*ca+h*sa,boxH=h*ca+w*sa
      const cx=round(clamp(o.centerX*W,bw/2,W-bw/2)),cy=round(clamp(o.centerY*H,boxH/2,H-boxH/2))
      const size=ceil(boxH)+4,top=round(cy-size*.5)
      const sprite=layer(W,size)
      sprite.translate(cx,size/2);sprite.rotate(a)
      sprite.imageSmoothingQuality='high';sprite.drawImage(art,-w*.5,-h*.5,w,h)
      const floorLine=new Float32Array(W).fill(top+size+.012*U)
      const profile=()=>new Float32Array(W)
      const rnd=random(o.seed+6384)
      // Place the short highlights in rows that get wider in the foreground.
      const strokes=range(o.hatches,(_,i)=>{
        const row=(i+.28+.44*rnd())/max(1,o.hatches)
        return {l:rnd(),row:row*row*.88+.026,size:rnd(),bend:rnd(),offset:rnd()*tau,accent:rnd()}
      })
      return {key,W,H,U,scene:true,sprite:sprite.canvas,top,cx,cy,boxH,
        crest:profile(),far:profile(),bank:profile(),wake:profile(),floorLine,strokes,tiles:[sprite.canvas]}
     }
     function overprint(g,model,shift,phase){
       const {W,H,U,sprite,crest,far,bank,top,strokes}=model
       const gap=max(1,floor(W/538)),last=W-1
       const fill=(profile,color)=>{
         g.beginPath();g.moveTo(-2,H+1);g.lineTo(-2,profile[0])
         for(let i=0;i<W;i+=gap)g.lineTo(i,profile[i])
         g.lineTo(W+2,profile[last]);g.lineTo(W+2,H+1)
         g.closePath()
         if(color){g.fillStyle=color;g.fill()}
       }
       if(backdrop?.naturalWidth){
         g.save();g.globalAlpha=o.backdropOpacity
         show(backdrop,0,0,W,H,'cover',o.backdropX,o.backdropY,g)
         g.restore()
       }
       fill(far,c(1));fill(bank,c(0))
       g.drawImage(sprite,0,top+shift)
       // Cut the reflection along the foreground crest. Shallow strips of the
       // same print shift in opposite directions and disappear with depth.
       g.save();fill(crest,c(2));g.clip()
       const horizon=crest[round(W*.5)]
       if(o.refraction>0){
         const n=19
         for(let i=0;i<n;i++){
           const q=i/n,h=U*(.005+.016*q),y=horizon+U*(-.028+.179*q+.06*q*q)
           const off=(sin(i*1.206+phase*1.2)+sin(i*2.7-phase*1.5))*.014*o.refraction*U
           const src=round(clamp(horizon-top-shift-.007*U-U*q*.29,0,sprite.height-3))
           g.globalAlpha=clamp(.27*(1-q)*(1-o.absorption*.73))
           g.drawImage(sprite,0,src,W,min(sprite.height-src,h*1.6),off,y,W,h)
         }
       }
       for(const s of strokes){
          const f=s.row,x=W*fract(s.l+phase*.005*(.23+f)),i=clamp(round(x),0,last)
          const y=lerp(crest[i],H,f)+sin(phase*.6+s.offset)*U*.004
          const length=(s.size*.076+.01)*U*(.64+f)
          const span=length*(1+.35*sin(s.offset+phase*1.72))
          const weight=max(.8,(.001+s.bend*.0025)*U*(1+.93*f))
          const rise=sin(s.bend*tau-phase*1.01)*weight*1.4
          g.globalAlpha=clamp((s.accent<.27?.51:.32)*o.shine*(.88+.12*sin(phase+s.bend*tau)))
          g.fillStyle=s.accent<.27?c(3):s.accent<.62?c(0):c(1)
          g.beginPath();g.moveTo(x-span,y)
          g.quadraticCurveTo(x,y-2*rise-weight,x+span,y+.25*rise)
          g.quadraticCurveTo(x+.3*span,y-2*rise+weight*1.3,x-span,y)
          g.fill()
       }
       g.restore()
     }

    function prepare(key,W,H){
     if(o.screenPrint)return preparePrint(key,W,H)
     const logo=art
     if(!logo)return {key}
     const U=min(W,H),a=o.rotation*rad,ca=abs(cos(a)),sa=abs(sin(a))
     const scale=o.fit*min(W/(ca*logo.width+sa*logo.height),H/(ca*logo.height+sa*logo.width))
     const w=logo.width*scale,h=logo.height*scale
     const boxW=w*ca+h*sa,boxH=h*ca+w*sa
     const cx=round(clamp(o.centerX*W,boxW/2,W-boxW/2)),cy=round(clamp(o.centerY*H,boxH/2,H-boxH/2))
     const layerH=ceil(boxH)+4,top=round(cy-layerH*.5)
     const sprite=layer(W,layerH,true)
     sprite.translate(cx,layerH/2);sprite.rotate(a)
     sprite.imageSmoothingQuality='high';sprite.drawImage(logo,-w/2,-h/2,w,h)
     const base=layer(W,H,true),scene=layer(W,H,true)
     base.fillStyle=o.paper;base.fillRect(0,0,W,H)
     if(backdrop?.naturalWidth){
       base.globalAlpha=o.backdropOpacity
       show(backdrop,0,0,W,H,'cover',o.backdropX,o.backdropY,base)
       try{base.getImageData(0,0,1,1)}catch{return {key}}
     }
     // Carry the actual lower silhouette out toward the sides. The opening
     // rounds at changes in slope, with a little headroom for thin edges.
     const alpha=sprite.getImageData(0,0,W,layerH).data
     const floorLine=new Float32Array(W).fill(-H)
     for(let x=0;x<W;x++){
       for(let y=layerH-1;y>=0;y--){
         if(alpha[(y*W+x)*4+3]>3){floorLine[x]=top+y+max(3,U*.044);break}
       }
       if(x)floorLine[x]=max(floorLine[x],floorLine[x-1]-.68)
     }
     for(let x=W-2;x>=0;x--)floorLine[x]=max(floorLine[x],floorLine[x+1]-.68)
     const r=max(1,round(.046*U)),blur=new Float32Array(W)
     for(let pass=0;pass<3;pass++){
       let total=floorLine[0]*r
       for(let x=0;x<=r;x++)total+=floorLine[min(x,W-1)]
       for(let x=0;x<W;x++){
         blur[x]=total/(2*r+1)
         total+=floorLine[min(W-1,x+r+1)]-floorLine[max(0,x-r)]
       }
       floorLine.set(blur)
     }
     const crest=new Float32Array(W),far=new Float32Array(W),bank=new Float32Array(W),wake=new Float32Array(W)
     const height=8*(H+2)
     const profiles=range(11,()=>new Float32Array(height))
     for(let i=0;i<height;i++){
       const d=i/(8*U),T=log(1+d*8)
       profiles[0][i]=sin(T*5.7);profiles[1][i]=cos(T*5.7)
       profiles[2][i]=sin(T*9.3);profiles[3][i]=cos(T*9.3)
       profiles[4][i]=sin(T*17.96);profiles[5][i]=cos(T*17.96)
       profiles[6][i]=1-exp(-5.3*d)
       profiles[7][i]=exp(-12*d)
       profiles[8][i]=exp(-(((i/8-max(.72,U*.004))/max(.9,U*.0027))**2))
       profiles[9][i]=exp(-(((i/8-max(2,U*.012))/max(1.7,U*.006))**2))
       profiles[10][i]=exp(-61*d)
     }
     const dst=scene.createImageData(W,H),ink=base.getImageData(0,0,W,H).data
     base.canvas.width=base.canvas.height=1
     return {key,W,H,U,scene,sprite:sprite.canvas,w,h,top,cx,cy,boxH,crest,far,bank,wake,floorLine,profiles,dst,ink,tiles:[sprite.canvas,scene.canvas]}
    }
    function waterline(model,phase,now){
     const {W,H,U,cx,cy,boxH,crest,far,bank,wake,floorLine}=model
     const offset=round((1-progress)*o.rise*U)
     const level=cy+offset+(progress-.5)*(boxH+.116*U)
     const amp=U*o.front*sqrt(o.strength),scale=o.scale
     const p=phase+phases[0]*tau,guard=smooth(word?.51:.72,word?.78:1,progress)
     for(let x=0;x<W;x++){
       const v=(x-cx)/W,k=(x-cx)/(.44*W+.56*U)/scale
       const tide=.59*sin(k*7.26+p)+.25*sin(k*13.8-1.42*p)+.14*sin(k*24+phases[1]*tau+p*.39)
       const arc=U*(o.tilt*v-.156*smooth(.074,.69,abs(v)))
       let impulse=0
       for(const hit of ripples){
         const dt=now-hit.now,dx=abs(x-hit.x*W)/U
         const f=dx-.56*dt
         impulse+=hit.force*exp(-dt*3.1-94*f*f)*cos(f*38)*smooth(1.46,1.05,dt)
       }
       wake[x]=impulse
       const z=level+arc+tide*amp+o.wake*U*impulse
       const guardLine=floorLine[x]-(word?(.041*U+boxH*.254):(.055*U+boxH*.46))*(1-smooth(.6,1,progress))
       const delta=guardLine-z
       const lip=U*.042
       crest[x]=max(-H*.25,z+guard*.5*(delta+sqrt(delta*delta+lip*lip)))
       const recede=U*o.back*(.89+.31*sin(k*8.46-p*.51)+.174*sin(k*15.3+p*1.07))
       far[x]=min(crest[x]-U*.032,level+arc*.47-recede+.19*amp*sin(k*14-p*.6))
       bank[x]=clamp(lerp(crest[x],far[x],.43+.19*sin(k*6.38+p*.45))+.16*amp*cos(k*8.6+p),far[x]+U*.008,crest[x]-U*.008)
     }
     return offset
    }

    // The rear surface has two crests and a narrow, sloping reflection
    // carried along the actual distance between them.
    function background(model,shift,phase,fast){
     const {scene:g,ink,W,H,far,bank,crest,sprite,top,U,dst}=model
     const out=dst.data
     out.set(ink)
     const rim=max(.66,U*.0026),amt=o.strength,light=o.angle*rad
     for(let x=0;x<W;x++){
       const k=x/(.5*W+.5*U)/o.scale
       const F=far[x],B=bank[x],C=crest[x]
       const width=max(1,B-F),z=sin(k*12.7+phase*.79+phases[4]*tau)
       const f=.28+.17*z+.12*cos(16*k-.87*phase)
       const side=.65+.23*sin(k*7.12+phase+light)
       const tone=.23+.17*sin(k*6.71+phase*1.17)+.18*z
       const end=min(H,ceil(C+U*.33))
       for(let y=max(0,ceil(F-.5));y<end;y++){
         const j=(y*W+x)*4,farther=y<B
         const d=farther?y-F:y-B
         const t=clamp(d/(farther?width:max(1,C-B)))
         const m=(t-f)*5.3,band=1/(1+m*m)
         const distance=(t-f-.13)*28
         const glintLine=1/(1+distance*distance)
         const near=d/rim
         const edge=1/(1+near*near*.68)
         const alpha=clamp((farther?.68:.88)*amt*clamp(y-F+.5))*(1-smooth(.019,.33,(y-C)/U))
         const darkness=clamp((farther?.24:.37)+tone*.28+t*.48-.42*band)
         const sparkle=clamp((edge*.84+glintLine*band*.5+.29*band)*side*o.shine)
         for(let i=0;i<3;i++){
           const v=lerp(glass[i],farther?water[i]:dark[i],darkness)
           const value=lerp(ink[j+i],lerp(v,glint[i],sparkle),alpha)
           out[j+i]=!farther&&d<1&&y>0?lerp(out[j+i-W*4],value,d):value
         }
       }
     }
     g.putImageData(dst,0,0)
     // During motion draw the dry part at full resolution. Only the liquid
     // is sampled more coarsely, leaving type and product edges sharp.
     if(fast){
       ctx.drawImage(g.canvas,0,0,w,h)
       ctx.save();ctx.scale(w/W,h/H)
       ctx.translate(model.cx,top+shift+sprite.height/2);ctx.rotate(o.rotation*rad)
       ctx.imageSmoothingQuality='high'
       ctx.drawImage(art,-model.w/2,-model.h/2,model.w,model.h)
       ctx.restore()
     }
     g.drawImage(sprite,0,top+shift)
    }
    // Bend the real composition below the leading edge. Two traveling
    // wave slopes and a shorter capillary wave vary the transmitted image,
    // the reflected strip and the thickness of the colored liquid.
    function refract(model,phase){
     const {scene:g,W,H,U,crest,wake,profiles,dst}=model
     const src=g.getImageData(0,0,W,H).data,pix=dst.data
     pix.set(src)
     const [s1,c1,s2,c2,s3,c3,absorb,decay,rim,foot,edge]=profiles
     const gain=o.strength,light=o.angle*rad,ldx=cos(light),ldy=sin(light)
     const bend=U*o.refraction,step=1/(W*.46+U*.54)/o.scale
     for(let x=0;x<W;x++){
       const k=x*step,p=phase
       const y0=crest[x],start=max(0,ceil(y0))
       if(start>=H)continue
       const lean=clamp((crest[min(W-1,x+1)]-crest[max(0,x-1)])*.5,-1.7,1.7)
       const a=6.4*k-1.6*p+phases[2]*tau+lean*.49+wake[x]
       const b=13.7*k+.69*p+phases[3]*tau+sin(k*5+p)+lean*.23
       const e=19.3*k-1.13*p+phases[4]*tau+cos(k*3-p)*3
       const ax=cos(a),ay=sin(a),bx=cos(b),by=sin(b),ex=cos(e),ey=sin(e)
       const v1=.54+.21*sin(k*8+.61*p),v2=.32+.11*cos(k*17-p)
       const floorY=round(y0*8)
       const beam=clamp(.65+.28*sin(k*16-p+.7*light)+.22*lean*ldx)
       const q=.72+.23*cos(10*k+p)
       for(let y=start,j=4*(start*W+x);y<H;y++,j+=4*W){
          const i=min(H*8,max(0,8*y-floorY)),depth=absorb[i],near=decay[i]
          const u1=s1[i]*ax+c1[i]*ay,u2=s2[i]*bx+c2[i]*by,u3=s3[i]*ex+c3[i]*ey
          const slope=v1*u1+v2*u2+.11*u3
          const shimmer=clamp(.25+.75*(.78*ldx*slope-.64*ldy*u2))
          const shiftY=((-lean*.016+u1*.038+u2*.019+.006*u3)*(.36+.64*near)+.049*edge[i])*bend
          const shiftX=(lean*.044*(.32+.68*near)+.014*(c1[i]*ax-s1[i]*ay)+.011*u2)*bend
          const xx=clamp(x+shiftX,0,W-1),yy=clamp(y+shiftY,0,H-1)
          const ix=floor(xx),iy=floor(yy),fx=xx-ix,fy=yy-iy
          const sample=4*(iy*W+ix),next=sample+4*Number(ix<W-1),dy=4*W*Number(iy<H-1)
          const mirror=4*(clamp(round(y0-.20125*i-shiftY*.4),0,H-1)*W+ix)
          const reflect=clamp((.12+.55*shimmer)*near+edge[i]*.32)
          const fog=clamp(gain*o.absorption*(.29+depth*.85+.18*abs(slope)))
          const deep=clamp(.14+depth*.48-slope*.31+foot[i]*.57)
          const teal=clamp(.31+.39*slope+.29*near)
          const focus=14*(.53*u1-.42*u2+.142*u3-.48)
          const caustic=(.22+.78*beam)/(1+focus*focus)
          const line=19*(.59*u2+.24*u1+.17*u3-.52)
          const spec=clamp(gain*o.shine*(rim[i]*1.04*q+shimmer**6*(.13+.62*near)+beam*edge[i]*.37+.37*caustic+.17*near/(1+line*line)))
          for(let z=0;z<3;z++){
            const hue=lerp(lerp(water[z],glass[z],teal),dark[z],deep)
            const y1=lerp(src[sample+z],src[next+z],fx)
            const y2=lerp(src[sample+dy+z],src[next+dy+z],fx)
            const transmitted=lerp(lerp(y1,y2,fy),src[mirror+z],reflect)
            const value=lerp(lerp(transmitted,hue,fog),glint[z],spec)
            pix[j+z]=y===start?lerp(src[j+z],value,clamp(start+.5-y0)):value
          }
       }
     }
     g.putImageData(dst,0,0)
    }
    return(w,h,t,dt,ratio)=>{
     if(!o.openSky||!o.screenPrint){ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)}
     if([...images.values()].some(image=>!image.complete))return
     const now=win.performance.now()
     if(tween){
       const f=reduced?1:clamp((now-tween.start)/tween.duration)
       progress=lerp(tween.value,target,f*f*(3-2*f))
       if(f<1)animate()
       else{tween=null;progress=target;label(true)}
     }
     ripples=reduced?[]:ripples.filter(hit=>now*.001-hit.now<1.46)
     if(ripples.length)animate()
     const moving=speed()||drag||tween||ripples.length
     const budget=o.screenPrint?3150000:moving?248000:3400000
     const factor=min(ratio,sqrt(budget/(w*h))),fast=!!moving&&factor<ratio
     const W=max(1,round(w*factor)),H=max(1,round(h*factor))
     const state=[w,h,ratio,revision].join('/')
     if(state!==layout){
        clear();layout=state;art=field(artwork||word)
     }
     const key=[W,H].join('/')
     if(!models.has(key))models.set(key,prepare(key,W,H))
     const cache=models.get(key)
     if(!cache.scene){
       const text=String(o.errorLabel||defaults.errorLabel)
       ctx.fillStyle=rgb(o.paper).reduce((a,b)=>a+b)>385?'#232325':'#fdfcf8'
       ctx.font='500 '+clamp(min(w,h)*.049,13,28)+'px system-ui'
       ctx.textAlign='center';ctx.textBaseline='middle'
       ctx.fillText(text,w/2,h/2,w*.87)
       if(button)button.hidden=true
       description(text);return
     }
     if(button?.hidden){button.hidden=false;canvas.setAttribute('aria-hidden','true')}
     const phase=o.phase*tau+t*.88
     const shift=waterline(cache,phase,now*.001)
     if(o.screenPrint){
      ctx.save();ctx.scale(w/W,h/H);overprint(ctx,cache,shift,phase);ctx.restore()
      if(!o.openSky)dither(ctx,w,h,o.grain*.65,o.seed)
      return
     }
     background(cache,shift,phase,fast);refract(cache,phase)
     ctx.imageSmoothingQuality='high'
     if(fast){
        ctx.save();ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(0,(cache.crest[0]-1)*h/H)
        for(let x=0;x<W;x++)ctx.lineTo((x+.5)*w/W,(cache.crest[x]-1)*h/H)
        ctx.lineTo(w,(cache.crest[W-1]-1)*h/H);ctx.lineTo(w,h)
        ctx.closePath();ctx.clip()
     }
     ctx.drawImage(cache.scene.canvas,0,0,w,h)
     if(fast)ctx.restore()
     dither(ctx,w,h,o.grain*.65,o.seed)
    }
  }
}
