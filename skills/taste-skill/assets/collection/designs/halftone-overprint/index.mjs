// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/scroll/trio.webp",
  "photoFit": "cover",
  "focusX": 0.88,
  "focusY": 0.145,
  "photoChannel": "Luminance",
  "layer": "Text",
  "text": "Tempo",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "weight": 880,
  "italic": true,
  "tracking": -0.031,
  "markImage": "media/studies/ringed-planet-high-contrast.png",
  "mask": "Auto",
  "paper": "#f8f2dd",
  "ink": "#182f97",
  "accent": "#ff3914",
  "pitch": 5.9,
  "angle": 24,
  "contrast": 1.28,
  "exposure": -0.045,
  "pressure": 0.95,
  "scale": 0.845,
  "rotation": -10,
  "overprint": 0.73,
  "grain": 0.54,
  "seed": 180,
  "border": 0.034,
  "pointerX": 0.5,
  "pointerY": 0.675,
  "interactive": true,
  "label": "Halftone print"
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
  const limits={"scale":[0.08,1.38,0.001],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"weight":[100,1000,1],"tracking":[-0.12,0.2,0.001],"pitch":[3.5,26,0.1],"contrast":[0.45,2.4,0.01],"exposure":[-0.48,0.48,0.005],"pressure":[0.18,1.35,0.01],"rotation":[-180,180,1],"overprint":[0,1,0.01],"border":[0,0.2,0.002],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005]}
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
  const host=element('div',root,'view-halftone-overprint')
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
    const stock=rgb(o.paper),ink=rgb(o.ink),accent=rgb(o.accent)
    const text=String(o.text||'').trim().replace(/\s+/g,' ')
    const hasSpot=o.layer!=='Off'&&(o.layer!=='Text'||text.length>0),interactive=hasSpot&&o.interactive
    const face=(o.italic?'italic ':'')+o.weight+' 240px '+o.font
    const angle=o.rotation*rad,ca=cos(angle),sa=sin(angle)
    const at=[o.pointerX,o.pointerY]
    let cached='',sheet=null,plate=null,bounds=null,pointer=null
    const message=element('span',host,'message')
    message.setAttribute('role','status')
    host.style.backgroundColor=o.paper
    host.style.color=stock[0]*.2+stock[1]*.7+stock[2]*.1>135?'#161616':'#fff'
    const grip=element('div',host,'grip')
    grip.setAttribute('aria-hidden','true')
    grip.hidden=true
    const fresh=()=>{if(alive){cached='';request()}}
    function image(src){
     const img=element('img')
     img.crossOrigin='anonymous'
     img.decoding='async'
     on(img,'load',fresh);on(img,'error',fresh)
     dispose(()=>img.removeAttribute('src'))
     if(typeof src==='string'&&src.trim())img.src=src
     return img
    }
    const original=image(o.image)
    const mark=o.layer==='Mark'?image(o.markImage):null
    let trimmed=null
    if(o.layer==='Text'&&doc.fonts&&text){
     try{if(!doc.fonts.check(face,text))doc.fonts.load(face,text).then(fresh,()=>{})}catch{}
    }
    function layer(width,height){
     const c=element('canvas')
     c.width=max(1,round(width));c.height=max(1,round(height))
     return c
    }
    function release(c){if(c)c.width=c.height=1}
    function clear(){
     release(sheet);release(plate)
     sheet=plate=bounds=null
     grip.hidden=true
    }
    function setPoint(x,y){
     at[0]=clamp(x);at[1]=clamp(y)
     host.setAttribute('aria-valuenow',String(round(at[0]*10000)/100))
     host.setAttribute('aria-valuetext','Across '+round(at[0]*10000)/100+'%, down '+round(at[1]*10000)/100+'%')
     request()
    }
    function finish(){
     const id=pointer?.id
     pointer=null
     host.classList.remove('moving')
     if(id!=null&&host.hasPointerCapture(id))host.releasePointerCapture(id)
    }
    dispose(()=>{finish();clear();release(trimmed);trimmed=null})
    if(interactive){
     host.tabIndex=0
     host.setAttribute('role','slider')
     host.setAttribute('aria-orientation','horizontal')
     host.setAttribute('aria-label',o.label+(o.layer==='Text'&&text?' · '+text:''))
     host.setAttribute('aria-description','Move the spot ink with the arrow keys. Hold Shift for larger steps. Press Escape to reset.')
     host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','100')
     host.style.touchAction='pan-y pinch-zoom'
     host.style.cursor='crosshair'
     setPoint(...at)
     on(host,'pointerdown',e=>{
       if(!plate||!e.isPrimary||e.button!==0)return
       const [x,y]=point(e),held=e.target===grip
       pointer={id:e.pointerId,x,y,dx:held?at[0]-x/w:0,dy:held?at[1]-y/h:0,drag:false}
       host.setPointerCapture(e.pointerId)
       host.classList.add('moving')
     })
     on(host,'pointermove',e=>{
       if(!pointer||e.pointerId!==pointer.id)return
       const [x,y]=point(e)
       if(!pointer.drag&&hypot(x-pointer.x,y-pointer.y)<3)return
       pointer.drag=true
       setPoint(x/w+pointer.dx,y/h+pointer.dy)
     })
     on(host,'pointerup',e=>{
       if(!pointer||e.pointerId!==pointer.id)return
       const [x,y]=point(e)
       setPoint(x/w+(pointer.drag?pointer.dx:0),y/h+(pointer.drag?pointer.dy:0))
       finish()
     })
     on(host,'pointercancel',finish)
     on(host,'lostpointercapture',e=>{if(e.target===host)finish()})
     on(host,'blur',finish)
     on(host,'keydown',e=>{
       if(!plate||e.altKey||e.ctrlKey||e.metaKey)return
       const step=e.shiftKey?12:1
       const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
       const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
       if(dx||dy)setPoint(at[0]+dx*step/w,at[1]+dy*step/h)
       else if(e.key==='Home'||e.key==='End')setPoint(Number(e.key==='End'),at[1])
       else if(e.key==='Escape'){finish();setPoint(o.pointerX,o.pointerY)}
       else return
       e.preventDefault()
     })
    }else description(o.label+(o.layer==='Text'&&text?' · '+text:''))

    // Convert the area of a clustered-dot screen into a coverage threshold.
    // The two cosine waves meet at a saddle in midtones and leave round holes in deep ink.
    const N=512,wave=Float32Array.from(range(N,i=>cos((i+.5)*tau/N)))
    const threshold=new Float32Array(4096)
    for(let i=0;i<N;i+=2)for(let j=0;j<N;j+=2){
     const bucket=round((2-wave[i]-wave[j])*1023.75)
     threshold[bucket]++
    }
    let tally=0
    for(let i=0;i<threshold.length;i++){
     const count=threshold[i];threshold[i]=(tally+count*.5)/(N*N*.25);tally+=count
    }
    function sample(u,v){
     return threshold[round((2-wave[floor(u)&511]-wave[floor(v)&511])*1023.75)]
    }
    function print(data,W,H,dpi){
     const n=random(o.seed),image=data.data
     const pitch=max(3.75,o.pitch*clamp(min(W,H)/dpi/620,.66,1.65))*dpi
     const ax=N*cos(rad*o.angle)/pitch,ay=N*sin(rad*o.angle)/pitch
     const du=.25*(ax+ay),dv=.25*(ax-ay),spread=.21/pitch
     const film=o.layer==='Photo'?new Uint8ClampedArray(W*H):null
     for(let y=0;y<H;y++){
      let u=(y-H*.5)*ay-W*.5*ax,v=(y-H*.5)*ax+W*.5*ay
      for(let x=0;x<W;x++,u+=ax,v-=ay){
       const i=(x+y*W)*4
       const opaque=image[i+3]/255
       const lum=(image[i]*.2126+image[i+1]*.7152+image[i+2]*.0722)/255
       const channel=o.photoChannel==='Alpha'?.68:o.photoChannel==='Negative'?lum:1-lum
       const coverage=opaque*clamp(((channel-.5)*o.contrast+.5+o.exposure)*o.pressure)
       if(film)film[x+y*W]=round(coverage*255)
       const fiber=n()+n()-1
       const tooth=n()
       let amount=0
       if(coverage>=.998)amount=1
       else if(coverage>.002){
        const value=coverage+o.grain*fiber*.048
        const a=sample(u+du,v+dv),b=sample(u-du,v-dv),c=sample(u+dv,v-du),d=sample(u-dv,v+du)
        amount=.25*(smooth(a-spread,a+spread,value)+smooth(b-spread,b+spread,value)+smooth(c-spread,c+spread,value)+smooth(d-spread,d+spread,value))
       }
       const dry=tooth<o.grain*.035?.55:.096*abs(fiber)
       amount*=1-o.grain*dry
       const grit=fiber*o.grain*(amount*19+15)
       for(let k=0;k<3;k++)image[i+k]=lerp(stock[k],ink[k],amount)+grit
       image[i+3]=255
      }
     }
     return film
    }
    function proof(W,H,dpi){
     const p=sheet.getContext('2d',{willReadFrequently:true})
     const margin=round(min(W,H)*o.border)
     const aw=max(1,W-margin*2),ah=max(1,H-margin*2)
     const iw=original.naturalWidth,ih=original.naturalHeight
     const k=(o.photoFit==='contain'?min:max)(aw/iw,ah/ih)
     const a=min(aw/k,iw),b=min(ah/k,ih)
     p.imageSmoothingQuality='high'
     p.drawImage(original,(iw-a)*o.focusX,(ih-b)*o.focusY,a,b,margin+(aw-a*k)*o.focusX,margin+(ah-b*k)*o.focusY,a*k,b*k)
     const pixels=p.getImageData(0,0,W,H)
     const film=print(pixels,W,H,dpi)
     p.putImageData(pixels,0,0)
     return film
    }
    // Turn an uploaded mark into coverage and fit its visible bounds, preserving holes in the artwork.
    function markMask(){
     if(trimmed)return trimmed
     const k=min(1,1800/max(mark.naturalWidth,mark.naturalHeight))
     const source=layer(mark.naturalWidth*k,mark.naturalHeight*k)
     const w=source.width,h=source.height,g=source.getContext('2d',{willReadFrequently:true})
     g.drawImage(mark,0,0,w,h)
     const img=g.getImageData(0,0,w,h),d=img.data
     let mode=o.mask
     if(mode==='Auto'){
       let light=0,count=0,clear=0
       for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        if(x&&y&&x!==w-1&&y!==h-1)continue
        const i=4*(x+y*w)
        light+=d[i]*.21+d[i+1]*.72+d[i+2]*.07
        if(d[i+3]<120)clear++
        count++
       }
       mode=clear>count*.08?'Alpha':light/count>128?'Dark':'Light'
     }
     let x0=w,x1=-1,y0=h,y1=-1
     for(let y=0;y<h;y++)for(let x=0;x<w;x++){
       const i=(x+y*w)*4,l=(d[i]*.2126+d[i+1]*.7152+d[i+2]*.0722)/255
       if(mode!=='Alpha')d[i+3]*=clamp(((mode==='Dark'?1-l:l)-.035)/.93)
       if(d[i+3]>8){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}
     }
     release(source)
     if(x0>x1)return null
     trimmed=layer(x1-x0+1,y1-y0+1)
     trimmed.getContext('2d').putImageData(img,-x0,-y0)
     return trimmed
    }
    function stamp(W,H,film){
     let sourceW,sourceH,metrics
     const setFont=g=>{g.font=face;g.letterSpacing=o.tracking*240+'px';g.textBaseline='alphabetic'}
     if(film){sourceW=W;sourceH=H}
     else if(mark){
       const asset=markMask()
       if(!asset){message.textContent='No visible mark. Check the mask.';return}
       sourceW=asset.width;sourceH=asset.height
     }
     else{
      const c=layer(1,1),g=c.getContext('2d')
      setFont(g);metrics=g.measureText(text)
      sourceW=metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight
      sourceH=metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent
      if(!(sourceW>0&&sourceH>0))return
     }
     const factor=o.scale*min(W/(abs(ca)*sourceW+abs(sa)*sourceH),H/(abs(sa)*sourceW+abs(ca)*sourceH))
     const width=max(1,round(sourceW*factor)),height=max(1,round(sourceH*factor))
     const cap=min(1,sqrt(4800000/(width*height)))
     const pw=max(1,round(width*cap)),ph=max(1,round(height*cap))
     plate=layer(pw,ph)
     bounds={width,height}
     const g=plate.getContext('2d',{willReadFrequently:true})
     if(mark){
      g.imageSmoothingQuality='high';g.drawImage(trimmed,0,0,pw,ph)
     }else if(!film){
      setFont(g)
      g.setTransform(pw/sourceW,0,0,ph/sourceH,0,0)
      g.fillText(text,metrics.actualBoundingBoxLeft,metrics.actualBoundingBoxAscent)
     }
     const pixels=g.getImageData(0,0,pw,ph),d=pixels.data
     const rng=random(o.seed^0xb78519)
     for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){
       const i=(x+y*pw)*4
       const value=film?film[floor((x+.5)/pw*W)+W*floor((y+.5)/ph*H)]/255:d[i+3]/255
       const fine=rng()+rng()-1
       const miss=rng()<o.grain*.097
       const density=clamp(value*(1-o.grain*(miss?.87:.27*abs(fine)))+value*(1-value)*fine*o.grain*2.7)
       for(let k=0;k<3;k++)d[i+k]=accent[k]+fine*o.grain*47
       d[i+3]=density*255
     }
     g.putImageData(pixels,0,0)
    }
    function build(W,H,dpi){
     clear()
     host.removeAttribute('aria-busy')
     message.textContent=''
     const missing=[original,mark].find(img=>img&&!img.naturalWidth)
     if(missing){
       if(missing.complete||!missing.getAttribute('src'))message.textContent=missing===mark?'Mark unavailable':'Photo unavailable'
       else host.setAttribute('aria-busy','true')
       return
     }
     sheet=layer(W,H)
     try{
       const film=proof(W,H,dpi)
       if(hasSpot)stamp(W,H,film)
     }catch{
       clear();message.textContent='The image cannot be sampled'
     }
    }
    return(w,h,t,dt,ratio)=>{
     const W=canvas.width,H=canvas.height,key=W+'/'+H+'/'+ratio
     if(key!==cached){
       cached=key;build(W,H,ratio)
       if(interactive){host.tabIndex=plate?0:-1;host.setAttribute('aria-disabled',String(!plate))}
     }
     if(!sheet)return
     ctx.setTransform(1,0,0,1,0,0)
     ctx.drawImage(sheet,0,0)
     if(!plate||!bounds)return
     const {width,height}=bounds
     const x=round(at[0]*W),y=round(at[1]*H)
     const left=-round(width/2),top=-round(height/2)
     if(interactive){
       grip.hidden=false
       Object.assign(grip.style,{width:width/ratio+'px',height:height/ratio+'px',left:(x+left)/ratio+'px',top:(y+top)/ratio+'px',transform:'rotate('+o.rotation+'deg)'})
     }
     ctx.translate(x,y)
     ctx.rotate(angle)
     if(o.overprint<1){
       // Lift a fraction of the printed photo beneath the second ink.
       ctx.globalAlpha=1-o.overprint
       ctx.globalCompositeOperation='destination-out'
       ctx.drawImage(plate,left,top,width,height)
       ctx.globalCompositeOperation='destination-over';ctx.globalAlpha=1
       ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=o.paper;ctx.fillRect(0,0,W,H);ctx.restore()
     }
     ctx.globalCompositeOperation='multiply'
     ctx.drawImage(plate,left,top,width,height)
    }
  }
}
