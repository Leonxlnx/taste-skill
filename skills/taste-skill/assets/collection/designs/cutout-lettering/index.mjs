// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "",
  "text": "&",
  "mode": "auto",
  "font": "\"Archivo\", Arial, sans-serif",
  "weight": 900,
  "tracking": -0.02,
  "threshold": 0.5,
  "media": "",
  "items": [
    {
      "name": "Cherry blossom",
      "src": "media/blossoms/cherry-blossom.png",
      "frequency": 3
    },
    {
      "name": "Blossom",
      "src": "media/blossoms/blossom.png",
      "frequency": 2
    },
    {
      "name": "Leaves",
      "src": "media/blossoms/herb.png",
      "frequency": 2
    },
    {
      "name": "Sunflower",
      "src": "media/blossoms/sunflower.png",
      "frequency": 1.75
    },
    {
      "name": "Tulip",
      "src": "media/blossoms/tulip.png",
      "frequency": 1.1
    }
  ],
  "fit": 0.811,
  "centerX": 0.5,
  "centerY": 0.49,
  "rotation": -5,
  "scale": 1,
  "count": 105,
  "gap": 0.004,
  "scatter": 145,
  "seed": 401,
  "paper": "#f6eddb",
  "colors": [
    "#234237",
    "#16372d",
    "#1c2419",
    "#fff6d8"
  ],
  "originalColor": true,
  "depth": 0.016,
  "shadow": 0.79,
  "angle": -128,
  "strength": 1,
  "grain": 0.155,
  "speed": 0,
  "progress": 0,
  "duration": 1.2,
  "interactive": true,
  "label": "",
  "errorLabel": "Choose a mark and at least one cutout",
  "bevel": 0.013,
  "minimum": 0.032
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"weight":[200,900,10],"tracking":[-0.14,0.18,0.001],"threshold":[0.01,0.99,0.005],"fit":[0.25,0.98,0.002],"count":[1,220,1],"gap":[0,0.036,0.001],"scatter":[0,180,1],"depth":[0,0.05,0.001],"shadow":[0,1.8,0.01],"progress":[0,1,0.005],"duration":[0,3,0.01],"centerX":[0,1,0.005],"centerY":[0,1,0.005],"rotation":[-180,180,0.5],"bevel":[0,0.035,0.001],"minimum":[0.006,0.25,0.002]}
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
  const host=element('div',root,'view-cutout-lettering')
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

    const values=(key,n,m)=>Array.isArray(o[key])&&o[key].length>=m?o[key].slice(0,n):defaults[key]
    const c=colors(o,defaults),artwork=o.mode==='type'?null:load(o.image)
    const word=artwork?'':String(o.text??'').trim(),override=load(o.media)
    const pieces=override?[{item:override,frequency:1}]:values('items',24,1).map(row=>({
     item:load(row?.src),name:String(row?.name||'').trim(),frequency:Number.isFinite(row?.frequency)?clamp(row.frequency,.05,12):1
    })).filter(row=>row.item)
    const title=[o.label,word].filter(Boolean).join(' · ')||'Cutout mark'
    const subjects=pieces.map(row=>row.name).filter(Boolean).join(', ')
    const button=o.interactive?element('button',host):null
    const playback=o.speed,startAt=o.progress===0?0:.19+.23*(.5-sin(asin(1-2*o.progress)/3))
    let cache=null,revision=0,drag=null,ignore=false,progress=o.progress,target=progress,tween=null
    let focusX=.5,focusY=.5,aimX=.5,aimY=.5
    const layer=(w,h,read=false)=>{
     const tile=element('canvas');tile.width=max(1,ceil(w));tile.height=max(1,ceil(h))
     return tile.getContext('2d',{willReadFrequently:read})
    }
    function clear(){
     if(!cache)return
     for(const tile of cache.tiles||[])tile.width=tile.height=1
     cache=null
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
       button.setAttribute('aria-label',title+' · Reveal the mark · '+round(target*100)+'%')
       button.setAttribute('aria-pressed',String(target>=.5))
     }else description(title)
     if(send)host.dispatchEvent(new win.CustomEvent('cutoutchange',{bubbles:true,detail:{
       progress,open:progress===1,count:cache?.stamps?.length||0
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
    on(root,'cutoutset',e=>{
     const detail=e.detail
     scrub(typeof detail==='number'?detail:detail?.progress,detail?.animate===true)
    })
    label()
    if(subjects)(button||canvas).setAttribute('aria-description',subjects)
    if(button){
     const toggle=()=>scrub(target<.5?1:0,true)
     button.type='button';button.style.color=c(1)
     button.setAttribute('aria-keyshortcuts','Space Enter ArrowLeft ArrowRight ArrowUp ArrowDown Home End Escape')
     on(button,'click',e=>{if(ignore&&e.detail){ignore=false;return}toggle()})
     on(button,'keydown',e=>{
       if(e.ctrlKey||e.altKey||e.metaKey)return
       const gap=e.shiftKey?.2:.04
       const keys={Home:0,End:1,ArrowRight:progress+gap,ArrowUp:progress+gap,ArrowLeft:progress-gap,ArrowDown:progress-gap,Escape:o.progress}
       if(!Object.hasOwn(keys,e.key))return
       e.preventDefault();aimX=aimY=.5;scrub(keys[e.key])
       if(e.key==='Escape'){o.speed=playback;t=0}
     })
     on(button,'pointerdown',e=>{
       if(!e.isPrimary||e.button!==0)return
       const [x,y]=point(e)
       ignore=false;drag={id:e.pointerId,x,y,start:progress}
       button.setPointerCapture(e.pointerId)
     })
     on(button,'pointermove',e=>{
       if(!e.isPrimary)return
       const [x,y]=point(e)
       if(e.pointerId===drag?.id){
         const delta=x-drag.x
         if(!ignore&&abs(delta)<5)return
         if(!ignore)drag.direction=(drag.start===1&&delta>0||drag.start===0&&delta<0)?-1:1
         ignore=true;scrub(drag.start+drag.direction*delta/(w*.67))
       }else if(!drag&&e.pointerType==='mouse'&&!reduced){
         aimX=clamp(x/w);aimY=clamp(y/h);request()
       }
     })
     on(button,'pointerup',e=>{
       if(e.pointerId!==drag?.id)return
       if(e.pointerType==='touch'&&!ignore){
         const [x,y]=point(e);ignore=true
         if(hypot(x-drag.x,y-drag.y)<9)toggle()
       }
       drag=null
       aimX=aimY=.5;request()
     })
     on(button,'lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null})
     const home=()=>{aimX=aimY=.5;request()}
     on(button,'pointerleave',home);on(button,'blur',home)
    }

    function field(pic,isShape){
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
           const k=min(1,(isShape?2490:930)/max(pic.naturalWidth,pic.naturalHeight),sqrt((isShape?3560000:720000)/(pic.naturalWidth*pic.naturalHeight)))
           tile.width=max(1,round(pic.naturalWidth*k));tile.height=max(1,round(pic.naturalHeight*k))
           g.imageSmoothingQuality='high';g.drawImage(pic,0,0,tile.width,tile.height)
        }
        const W=tile.width,H=tile.height
        const snap=g.getImageData(0,0,W,H),pixels=snap.data
        let mode=!isShape||typeof pic==='string'?'alpha':o.mode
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
        const image=cut.canvas
        let rr=1
        if(!isShape){
          const cx=(X+U)*.5,cy=(Y+V)*.5
          for(let y=Y;y<=V;y++)for(let x=X;x<=U;x++){
             if(pixels[(y*W+x)*4+3]<8)continue
             rr=max(rr,(x-cx)**2+(y-cy)**2)
          }
        }
        return {image,w:image.width,h:image.height,r:sqrt(rr)+.71,original:typeof pic!=='string'&&mode==='alpha'}
     }catch{return null}
     finally{tile.width=tile.height=1}
    }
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

    // Fit each cutout in a disk measured from its visible alpha, then place
    // the largest remaining disk first. The same distances protect counters.
    function pack(shape,assets,display){
     const N=672,size=N/max(shape.w,shape.h),pad=3
     const W=round(size*shape.w)+2*pad,H=round(size*shape.h)+2*pad
     const sample=layer(W,H,true),n=W*H
     sample.drawImage(shape.image,pad,pad,W-pad*2,H-pad*2)
     const a=sample.getImageData(0,0,W,H).data,empty=new Uint8Array(n)
     for(let i=0;i<n;i++)empty[i]=Number(a[4*i+3]<122)
     sample.canvas.width=sample.canvas.height=1
     const d=distances(empty,W,H),rand=random(o.seed)
     const span=min(W,H),space=N*o.gap
     const dots=[],stamps=[]
     let peak=0
     const stride=max(1,round(span/134))
     for(let y=pad;y<H-pad;y+=stride)for(let x=pad;x<W-pad;x+=stride){
       const r=d[y*W+x]-.7
       if(r<.2)continue
       peak=max(peak,r)
       dots.push({x:x+.5-W*.5,y:y+.5-H*.5,r,bias:.85+.15*rand()})
     }
     const least=min(peak*.84,max(N*o.minimum*.5,N*7/max(1,display))*sqrt(o.scale))
     const largest=max(2.1*least,min(N*.113,peak*.88)*o.scale)
     const pool=assets.map(asset=>({asset,count:0,order:rand()}))
     for(let i=0;i<o.count&&dots.length;i++){
       let best=0,center=null
       for(const v of dots){
         const score=min(v.r,largest*1.17)*v.bias
         if(score>best&&v.r>=least){best=score;center=v}
       }
       if(!center)break
       const r=min(center.r,largest*(.76+.38*rand()))
       const angle=(2*rand()-1)*o.scatter*rad
       pool.sort((a,b)=>(a.count+a.order*.5)/a.asset.frequency-(b.count+b.order*.5)/b.asset.frequency)
       const row=pool[0];row.count++
       const x=center.x,y=center.y
       stamps.push({x:x/N,y:y/N,r:r/N,angle,art:row.asset,z:.25+.42*(r/peak)+.33*rand()})
       let m=0
       for(const v of dots){
         const dx=v.x-x,dy=v.y-y
         v.r=min(v.r,sqrt(dx*dx+dy*dy)-r-space)
         if(v.r>=least)dots[m++]=v
       }
       dots.length=m
     }
     return stamps
    }
    function cast(art,shadow){
     // Keep the drop shadow in its own bitmap. Project all shadows before any
     // object so even a lifted piece cannot cover a neighboring logo.
     const k=min(1,252/max(art.w,art.h)),pad=32
     const g=layer(art.w*k+2*pad,art.h*k+2*pad)
     const {width:w,height:h}=g.canvas
     g.shadowColor=shadow;g.shadowBlur=k*art.r*.133
     g.shadowOffsetX=2*w
     g.drawImage(art.image,-2*w+pad,pad,art.w*k,art.h*k)
     return {image:g.canvas,w:w/k,h:h/k}
    }
    // Shape a quarter-round lip from the boundary normals. Only shade a
    // painted face, leaving a supplied full-color mark unaltered.
    function finish(face,angle){
     const W=face.width,H=face.height,r=min(max(W,H)*o.bevel,min(W,H)*.22)
     if(r<=0)return
     const g=face.getContext('2d'),image=g.getImageData(0,0,W,H),buf=image.data
     const w=W+2,h=H+2,paper=new Uint8Array(w*h).fill(1)
     for(let y=0;y<H;y++)for(let x=0;x<W;x++)paper[(y+1)*w+x+1]=Number(buf[4*(y*W+x)+3]<128)
     const d=distances(paper,w,h),ux=-cos(angle),uy=-sin(angle)
     const shadow=rgb(mix(c(1),'#000000',.67)),key=rgb(mix(c(3),'#ffffff',.73))
     const rng=random(o.seed^13517)
     for(let y=0,j=0;y<H;y++)for(let x=0;x<W;x++,j+=4){
       if(!buf[j+3])continue
       const i=(y+1)*w+x+1
       const t=clamp(1-(d[i]-.43)/r)
       const light=((d[i+1]-d[i-1])*ux+(d[i+w]-d[i-w])*uy)*.5
       const v=(.22*light*t+.24*exp(-((t-.58)**2)*42)*max(0,light)-.14*t*t)*sqrt(o.strength)
       const tint=v<0?shadow:key,grain=o.grain*47*(rng()+rng()-1)
       for(let c=0;c<3;c++)buf[j+c]=lerp(buf[j+c],tint[c],abs(v))+grain
     }
     g.putImageData(image,0,0)
    }
    function prepare(key,w,h,ratio){
     const tiles=[],shape=field(artwork||word,true)
     if(!shape)return {tiles,key}
     tiles.push(shape.image)
     const assets=[],prepared=new Map()
     const floorColor=rgb(o.paper)
     const brightness=(floorColor[0]*.21+floorColor[1]*.72+floorColor[2]*.07)/255
     const shade=mix(c(2),'#000000',1-.56*smooth(.06,.45,brightness))
     for(const row of pieces){
       if(!prepared.has(row.item)){
          const art=field(row.item,false)
          prepared.set(row.item,art)
          if(!art)continue
          art.cast=cast(art,shade);tiles.push(art.image,art.cast.image)
       }
       const art=prepared.get(row.item)
       if(art)assets.push({...art,frequency:row.frequency})
     }
     if(!assets.length)return {tiles,key}
     const angle=o.rotation*rad,ca=abs(cos(angle)),sa=abs(sin(angle))
     const scale=o.fit*min(w/(ca*shape.w+sa*shape.h),h/(ca*shape.h+sa*shape.w))
     const length=scale*max(shape.w,shape.h)
     const stamps=pack(shape,assets,length)
     const sx=shape.w*scale,sy=shape.h*scale
     const limit=min(ratio,sqrt(2400000/max(1,sx*sy)))
     const W=max(1,round(sx*limit)),H=max(1,round(sy*limit))
     function tint(color){
       const g=layer(W,H)
       g.imageSmoothingQuality='high';g.drawImage(shape.image,0,0,W,H)
       if(color){
          g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,W,H)
       }
       tiles.push(g.canvas)
       return g.canvas
     }
     const front=shape.original&&o.originalColor?null:mix(o.paper,c(0),clamp(.19+.81*o.strength))
     const face=tint(front),side=tint(mix(c(1),'#000000',.34)),light=tint(mix(c(3),'#ffffff',.42))
     if(front)finish(face,o.angle*rad-angle)
     const wall=tint(shade)
     return {key,tiles,length,sx,sy,face,side,light,wall,shade,stamps}
    }

    function drawAssembly(model,w,h,ratio){
     const {length:L,sx,sy,face,side,light,wall,shade,stamps}=model
     const p=progress,mx=focusX-.5,my=focusY-.5
     const a=o.rotation*rad,lightAngle=o.angle*rad-a
     const ux=-cos(lightAngle)+mx*.65,uy=-sin(lightAngle)+my*.65
     const thickness=o.depth*L,dx=ux*thickness,dy=uy*thickness
     const shadeAlpha=clamp(o.shadow*sqrt(o.strength),0,1.55)
     const plate=(img,x=0,y=0)=>ctx.drawImage(img,x-sx*.5,y-sy*.5,sx,sy)
     ctx.save()
     ctx.translate(w*o.centerX+L*mx*.019,h*o.centerY+L*my*.019)
     ctx.rotate(a+mx*.06)
     // A shallow side wall, fine highlight and a wider cast shadow.
     if(thickness>0){
       ctx.save()
       ctx.shadowColor=rgba(shade,.55*shadeAlpha)
       ctx.shadowBlur=thickness*1.67*ratio
       ctx.shadowOffsetX=dx*ratio;ctx.shadowOffsetY=dy*ratio
       plate(wall,dx,dy);ctx.restore()
       const passes=clamp(ceil(thickness*1.4*ratio),1,32)
       for(let j=passes;j>0;j--)plate(side,dx*j/passes,dy*j/passes)
       ctx.globalAlpha=clamp(.65*o.strength)
       plate(light,-dx*.069,-dy*.069);ctx.globalAlpha=1
     }
     plate(face)
     if(p<1){
       const zoom=1/(1-.905*p),size=1+.56*p,lift=p**1.5
       const x0=mx*.42,y0=my*.42
       const alpha=1-smooth(.73,1,p)
       // Centers separate faster than the sprites grow. A common rotation
       // about the pointer leaves every pair of clearance disks disjoint.
       ctx.save();ctx.translate(L*x0,L*y0)
       ctx.rotate(.26*p)
       for(let pass=0;pass<2;pass++)for(const q of stamps){
          const k=L*q.r*size/q.art.r,art=pass?q.art:q.art.cast
          const x=L*(q.x-x0)*zoom,y=L*(q.y-y0)*zoom
          const height=(.113+q.z*.19+lift)*L*q.r
          const width=k*art.w,heightPix=k*art.h
          ctx.globalAlpha=pass?alpha:alpha*clamp(.76*shadeAlpha)*(1-.9*p)
          ctx.save()
          ctx.translate(pass?x:x+ux*height,pass?y:y+uy*height)
          ctx.rotate(q.angle+p*(q.z-.52)*2.5)
          ctx.drawImage(art.image,-width/2,-heightPix/2,width,heightPix)
          ctx.restore()
       }
       ctx.restore()
     }
     ctx.restore()
    }
    return(w,h,t,dt,ratio)=>{
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)
     dither(ctx,w,h,o.grain*.65,o.seed)
     if([...images.values()].some(image=>!image.complete))return
     const key=[w,h,ratio,revision].join('/')
     if(key!==cache?.key){clear();cache=prepare(key,w,h,ratio)}
     if(!cache.stamps?.length){
       const text=String(o.errorLabel||defaults.errorLabel)
       ctx.fillStyle=rgb(o.paper).reduce((a,b)=>a+b)>385?'#232325':'#fdfcf8'
       ctx.font='500 '+clamp(min(w,h)*.049,13,28)+'px system-ui'
       ctx.textAlign='center';ctx.textBaseline='middle'
       ctx.fillText(text,w/2,h/2,w*.87)
       if(button)button.hidden=true
       description(text);return
     }
     if(button?.hidden){button.hidden=false;canvas.setAttribute('aria-hidden','true')}
     if(tween){
       const f=reduced?1:clamp((win.performance.now()-tween.start)/tween.duration)
       progress=lerp(tween.value,target,f*f*(3-2*f))
       if(f<1)animate()
       else{tween=null;progress=target;label(true)}
     }else if(speed()){
       const f=fract(startAt+t/5.6)
       progress=target=smooth(.19,.42,f)-smooth(.6,.9,f)
     }
     const lag=reduced?1:1-exp(-max(.01,dt)/.123)
     focusX=lerp(focusX,aimX,lag);focusY=lerp(focusY,aimY,lag)
     if(abs(aimX-focusX)+abs(aimY-focusY)>.002&&!reduced)animate()
     else{focusX=aimX;focusY=aimY}
     drawAssembly(cache,w,h,ratio)
    }
  }
}
