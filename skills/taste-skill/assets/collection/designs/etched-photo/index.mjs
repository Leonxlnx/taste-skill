// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/scenes/brown.webp",
  "label": "Gills under a mushroom cap",
  "polarity": "Auto",
  "fit": "Auto",
  "copySpace": "Auto",
  "reserve": 0.24,
  "feather": 0.27,
  "zoom": 1,
  "focusX": 0.5,
  "focusY": 0.5,
  "rotation": 0,
  "paper": "#190f10",
  "tint": "#a24021",
  "ink": "#ffdd93",
  "exposure": -0.085,
  "contrast": 0.97,
  "relief": 1.16,
  "angle": 112,
  "grain": 0.31,
  "seed": 3047,
  "interactive": true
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
  const limits={"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"reserve":[0.06,0.64,0.005],"feather":[0.015,0.46,0.005],"zoom":[1,3,0.005],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"rotation":[-180,180,1],"exposure":[-0.45,0.45,0.005],"contrast":[0.32,2.4,0.01],"relief":[0,2,0.01]}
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
  const host=element('div',root,'view-etched-photo')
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
    const photo=element('img')
    const message=element('span',host,'message')
    message.setAttribute('role','status')
    host.style.backgroundColor=o.paper
    host.style.color=o.ink
    description(String(o.label||''))
    const control=o.interactive&&o.relief>0?element('div',host,'light'):null
    let view=null,broken=false,drag=null,angle=o.angle,target=o.angle
    function pointLight(value){
     target=clamp(round(value),-180,180)
     control.setAttribute('aria-valuenow',String(target))
     control.setAttribute('aria-valuetext',target+' degrees')
     request()
    }
    function release(){
     if(!drag)return
     const id=drag.id
     drag=null
     if(control.hasPointerCapture(id))control.releasePointerCapture(id)
    }
    if(control){
     control.setAttribute('role','slider')
     control.setAttribute('aria-label','Light direction')
     control.setAttribute('aria-description','Drag horizontally or use the arrow keys to turn the light. Escape restores the original angle.')
     control.setAttribute('aria-valuemin','-180')
     control.setAttribute('aria-valuemax','180')
     control.hidden=true
     pointLight(target)
     on(control,'pointerdown',e=>{
       if(!e.isPrimary||e.button!==0||drag||!view)return
       drag={id:e.pointerId,x:point(e)[0],value:angle}
       control.setPointerCapture(e.pointerId)
     })
     on(control,'pointermove',e=>{
       if(drag?.id!==e.pointerId||!view)return
       const x=point(e)[0]
       drag.value=clamp(drag.value+360*(x-drag.x)/max(1,control.clientWidth),-180,180)
       drag.x=x
       pointLight(drag.value)
     })
     for(const name of ['pointerup','pointercancel','lostpointercapture'])on(control,name,e=>{if(e.pointerId===drag?.id)release()})
     on(control,'blur',release)
     on(control,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const step=e.shiftKey?30:5
       if(e.key==='ArrowLeft'||e.key==='ArrowDown')pointLight(target-step)
       else if(e.key==='ArrowRight'||e.key==='ArrowUp')pointLight(target+step)
       else if(e.key==='Home')pointLight(-180)
       else if(e.key==='End')pointLight(180)
       else if(e.key==='Escape'){release();pointLight(o.angle)}
       else return
       e.preventDefault()
     })
    }
    function fail(){
     if(!alive)return
     view=null;broken=true;release()
     if(control)control.hidden=true
     host.removeAttribute('aria-busy')
     message.textContent='Photo unavailable'
     request()
    }
    photo.crossOrigin='anonymous';photo.decoding='async'
    on(photo,'load',request);on(photo,'error',fail)
    if(typeof o.image==='string'&&o.image.trim()){
     host.setAttribute('aria-busy','true');photo.src=o.image
    }else fail()
    dispose(()=>{view=null;release();photo.removeAttribute('src')})

    // Estimate the paper end of the tone scale from the original corners.
    // Opaque photos and transparent cutouts use different crop rules.
    function meter(){
     const sheet=element('canvas');sheet.width=sheet.height=112
     const g=sheet.getContext('2d',{willReadFrequently:true})
     g.imageSmoothingQuality='high';g.drawImage(photo,0,0,112,112)
     const d=g.getImageData(0,0,112,112).data
     const hist=new Float32Array(256)
     let total=0,rim=0,light=0,empty=0
     for(let y=0;y<112;y++)for(let x=0;x<112;x++){
       const j=4*(112*y+x),a=d[j+3]/255
       const v=round(d[j]*.2126+d[j+1]*.7152+d[j+2]*.0722)
       total+=a;hist[v]+=a
       if(a<.03)empty++
       if(min(x,111-x)<12&&min(y,111-y)<12){light+=v*a;rim+=a}
     }
     sheet.width=sheet.height=1
     if(!total)return
     const quantile=q=>{
       let count=0
       for(let i=0;i<256;i++){count+=hist[i];if(count>=total*q)return i/255}
       return 1
     }
     const cutout=empty>112*112*.02
     const outline=o.polarity==='Mask'&&!cutout
     const low=outline?0:quantile(.024),high=outline?1:quantile(.992)
     const mask=cutout&&(o.polarity==='Mask'||o.polarity==='Auto'&&high-low<.09)
     const inverse=o.polarity==='Shadows'||(o.polarity==='Auto'||outline)&&!cutout&&light/max(rim,1)>128
     const bounds={x:0,y:0,w:1,h:1}
     if(cutout||outline){
       let left=112,right=-1,top=112,bottom=-1
       for(let y=0;y<112;y++)for(let x=0;x<112;x++){
         const j=(x+112*y)*4
         if(d[j+3]<8)continue
         if(outline){
           const value=(d[j]*.2126+d[j+1]*.7152+d[j+2]*.0722)/255
           const tone=clamp((value-low)/max(.15,high-low))
           if((inverse?1-tone:tone)<.37)continue
         }
         left=min(left,x);right=max(right,x)
         top=min(top,y);bottom=max(bottom,y)
       }
       if(right>=left&&bottom>=top){
         bounds.x=max(0,left-2)/112
         bounds.y=max(0,top-2)/112
         bounds.w=min(1,(right+3)/112)-bounds.x
         bounds.h=min(1,(bottom+3)/112)-bounds.y
       }
     }
     return {low,high,cutout:cutout||outline,inverse,mask,outline,bounds}
    }
    function crop(W,H,reading){
     const sheet=element('canvas');sheet.width=W;sheet.height=H
     const g=sheet.getContext('2d',{willReadFrequently:true})
     const side=o.copySpace==='Auto'?(W>1.28*H?'Left':'Top'):o.copySpace
     const left=side==='Left',right=side==='Right',top=side==='Top',bottom=side==='Bottom'
     const x0=left?round(o.reserve*W):0,x1=right?round((1-o.reserve)*W):W
     const y0=top?round(o.reserve*H):0,y1=bottom?round((1-o.reserve)*H):H
     const w=x1-x0,h=y1-y0
     const iw=photo.naturalWidth,ih=photo.naturalHeight
     const a=o.rotation*rad,c=abs(cos(a)),s=abs(sin(a))
     const rw=w*c+h*s,rh=h*c+w*s
     g.translate(x0+w/2,y0+h/2)
     g.rotate(a)
     g.imageSmoothingQuality='high'
     if(o.fit==='Contain'||o.fit!=='Cover'&&reading.cutout){
       const box=reading.bounds,sw=box.w*iw,sh=box.h*ih
       const ratio=min(w/(sw*c+sh*s),h/(sh*c+sw*s))*.92*o.zoom
       g.drawImage(photo,box.x*iw,box.y*ih,sw,sh,-sw*ratio*o.focusX,-sh*ratio*o.focusY,sw*ratio,sh*ratio)
     }else{
       const ratio=max(rw/iw,rh/ih)*o.zoom
       const u=clamp(o.focusX*iw,rw/ratio*.5,iw-rw/ratio*.5)
       const v=clamp(o.focusY*ih,rh/ratio*.5,ih-rh/ratio*.5)
       g.drawImage(photo,-u*ratio,-v*ratio,iw*ratio,ih*ratio)
     }
     if(control)Object.assign(control.style,{left:100*x0/W+'%',right:100*(1-x1/W)+'%',top:100*y0/H+'%',bottom:100*(1-y1/H)+'%'})
     const pixels=g.getImageData(0,0,W,H).data
     sheet.width=sheet.height=1
     return {pixels,left,right,top,bottom,x0,x1,y0,y1}
    }
    // Separate the broad folds from fine etched edges at the output size.
    // Two box filters approximate a smooth surface without scaling the print.
    function blur(src,temp,out,W,H,r){
     const n=1/(2*r+1)
     for(let y=0;y<H;y++){
       const j=W*y
       let sum=src[j]*(r+1)
       for(let i=1;i<=r;i++)sum+=src[j+min(i,W-1)]
       for(let x=0;x<W;x++){
         temp[j+x]=sum*n
         sum+=src[j+min(W-1,x+r+1)]-src[j+max(0,x-r)]
       }
     }
     for(let x=0;x<W;x++){
       let sum=temp[x]*(r+1)
       for(let i=1;i<=r;i++)sum+=temp[x+min(i,H-1)*W]
       for(let y=0;y<H;y++){
         out[x+y*W]=sum*n
         sum+=temp[x+min(H-1,y+r+1)*W]-temp[x+max(0,y-r)*W]
       }
     }
    }
    function build(W,H){
     const reading=meter()
     if(!reading)return null
     const {pixels,left,right,top,bottom,x0,x1,y0,y1}=crop(W,H,reading)
     const small=min(W,H),N=W*H
     const raw=new Float32Array(N),fine=new Float32Array(N),coarse=new Float32Array(N),temp=new Float32Array(N)
     const span=max(.15,reading.high-reading.low)
     const grain=random(o.seed)
     for(let i=0;i<N;i++){
       const j=4*i
       const gray=(.2126*pixels[j]+.7152*pixels[j+1]+.0722*pixels[j+2])/255
       const t=clamp((gray-reading.low)/span)
       const tone=reading.inverse?1-t:t
       if(reading.outline)pixels[j+3]*=smooth(.31,.75,tone)
       raw[i]=(reading.mask||reading.outline ? .78 : tone)*pixels[j+3]/255
     }
     const r=max(1,round(.0028*small)),q=max(2,round(.012*small))
     blur(raw,temp,fine,W,H,r);blur(fine,temp,coarse,W,H,q)
     const frame=ctx.createImageData(W,H)
     const shade=new Float32Array(N),surface=new Int16Array(3*N),mask=new Uint8Array(N)
     const flecks=Float32Array.from({length:65536},()=>grain()-.5)
     const feather=max(1,min(o.feather,1-o.reserve)*(left||right?W:H))
     const size=clamp(small/480,.85,3.8)
     for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
       const i=y*W+x,j=i*3
       const margin=left?x-x0:right?x1-1-x:top?y-y0:bottom?y1-1-y:feather
       const fade=reading.cutout?1:smooth(0,feather,margin)
       const dx=fine[y*W+max(0,x-r)]-fine[y*W+min(W-1,x+r)]
       const dy=fine[x+W*max(0,y-r)]-fine[x+W*min(H-1,y+r)]
       const du=coarse[y*W+max(0,x-q)]-coarse[y*W+min(W-1,x+q)]
       const dv=coarse[x+W*max(0,y-q)]-coarse[x+W*min(H-1,y+q)]
       const nx=dx*1.72+du*.975,ny=dy*1.72+dv*.975
       const d=1/sqrt(1+nx*nx+ny*ny)
       const deposit=smooth(.008,.13,raw[i])
       surface[j]=round(nx*d*deposit*32767)
       surface[j+1]=round(ny*d*deposit*32767)
       surface[j+2]=round(lerp(1,d,deposit)*32767)
       const tone=clamp((raw[i]-.5)*o.contrast+.5+o.exposure+.33*(raw[i]-fine[i])+.22*(fine[i]-coarse[i]))
       // Short fibers follow the tangent of the measured image gradient.
       const inv=size/sqrt(nx*nx+ny*ny+.001)
       const tx=round(ny*inv),ty=round(-nx*inv)
       const pos=(x+y*511)&65535,stride=ty*511+tx
       const fiber=(flecks[(pos+stride)&65535]+flecks[(pos-stride)&65535]+flecks[pos])*.42
       const speckle=(fiber*.68+grain()-.5)*o.grain
       const middle=4*tone*(1-tone)
       const jitter=speckle*(.35+.42*middle)
       // Eat into the lighter deposits first. The remaining lines follow
       // real ridges as the image recedes toward the reserved area.
       const wear=4*fade*(1-fade)
       const transfer=clamp(fade+wear*(.33*(coarse[i]-.53)+.43*speckle))
       shade[i]=tone+jitter*middle-.71*(1-transfer)
       mask[i]=round(smooth(.01,.42,transfer)*pixels[i*4+3])
     }
     return {W,H,frame,shade,surface,mask}
    }
    const paper=rgb(o.paper),tint=rgb(o.tint),ink=rgb(o.ink)
    const ramp=new Uint8ClampedArray(3072)
    for(let i=0;i<1024;i++){
     const t=i/1023,blend=.7*smooth(.018,.54,t)+.3*clamp(t/.54)
     const shine=.71*smooth(.48,.994,t)+.29*clamp((t-.48)/.52)
     for(let c=0;c<3;c++)ramp[i*3+c]=lerp(lerp(paper[c],tint[c],blend),ink[c],shine)
    }
    function print(view){
     const {frame,shade,surface,mask}=view
     const data=frame.data
     const a=angle*rad,lx=cos(a),ly=sin(a)
     const r=1/32767
     for(let i=0;i<shade.length;i++){
       const j=4*i,k=3*i
       data[j+3]=255
       if(!mask[i]){
         data[j]=paper[0];data[j+1]=paper[1];data[j+2]=paper[2]
         continue
       }
       const side=(surface[k]*lx+surface[k+1]*ly)*r
       const z=surface[k+2]*r
       const half=max(0,z*.824+side*.566)
       const p2=half*half,p4=p2*p2,p8=p4*p4
       const light=side*.29+.255*(p8*p8-.045)-.05*(1-z)
       const idx=3*round(1023*clamp(shade[i]+o.relief*light))
       const f=mask[i]/255
       data[j]=lerp(paper[0],ramp[idx],f)
       data[j+1]=lerp(paper[1],ramp[idx+1],f)
       data[j+2]=lerp(paper[2],ramp[idx+2],f)
     }
     ctx.putImageData(frame,0,0)
    }
    return(w,h,t,dt)=>{
     if(broken||!photo.naturalWidth)return
     const W=canvas.width,H=canvas.height
     if(!view||view.W!==W||view.H!==H){
       view=null
       try{view=build(W,H)}catch{fail();return}
       if(!view){fail();return}
       host.removeAttribute('aria-busy')
       if(control){control.hidden=false;control.tabIndex=0}
     }
     if(angle!==target){
       const f=reduced||drag?1:1-exp(-max(.011,dt)/.085)
       angle=lerp(angle,target,f)
       if(abs(target-angle)<.08)angle=target
       else animate()
     }
     print(view)
    }
  }
}
