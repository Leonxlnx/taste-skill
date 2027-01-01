// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/cuts/sunset.webp",
  "shape": "Responsive",
  "aperture": 0.585,
  "zoom": 1.11,
  "focusX": 0.615,
  "focusY": 0.495,
  "paper": "#1b1228",
  "spill": 1.04,
  "softness": 0.27,
  "lean": 0,
  "elevation": 0.5,
  "grain": 0.115,
  "seed": 27,
  "interactive": true,
  "label": "Skater above a bowl at sunset",
  "topLight": 0.94,
  "topFalloff": 1.18,
  "rightLight": 1.12,
  "rightFalloff": 1.04,
  "bottomLight": 1.65,
  "bottomFalloff": 0.98,
  "leftLight": 1.12,
  "leftFalloff": 1.04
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
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.005],"aperture":[0.32,0.86,0.005],"zoom":[1,3,0.005],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"spill":[0,1.8,0.01],"softness":[0.04,1,0.005],"topFalloff":[0.1,3.8,0.01],"rightFalloff":[0.1,3.8,0.01],"bottomFalloff":[0.1,3.8,0.01],"leftFalloff":[0.1,3.8,0.01],"topLight":[0,2,0.01],"rightLight":[0,2,0.01],"bottomLight":[0,2,0.01],"leftLight":[0,2,0.01],"lean":[-1,1,0.005],"elevation":[0,1,0.005]}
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
  const host=element('div',root,'view-photo-light-well')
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
    const paper=rgb(o.paper)
    host.style.backgroundColor=o.paper
    host.style.color=paper[0]*.2+paper[1]*.7+paper[2]*.1>135?'#12121c':'#ffffff'
    description(String(o.label||'Photograph'))
    const control=o.interactive?element('div',host,'shift'):null
    let view=null,broken=false,drag=null,lean=o.lean,goal=o.lean
    function shift(value){
     goal=clamp(value,-1,1)
     control.setAttribute('aria-valuenow',String(round(goal*100)))
     control.setAttribute('aria-valuetext',abs(goal)<.005?'Centered':round(abs(goal)*100)+'% '+(goal<0?'left':'right'))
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
     control.setAttribute('aria-label','Viewpoint')
     control.setAttribute('aria-description','Drag or use the arrow keys to shift the view. Escape restores the original position.')
     control.setAttribute('aria-valuemin','-100')
     control.setAttribute('aria-valuemax','100')
     control.hidden=true
     shift(goal)
     on(control,'pointerdown',e=>{
       if(!e.isPrimary||e.button!==0||drag||!view)return
       const x=point(e)[0]
       drag={id:e.pointerId,x,value:lean}
       control.setPointerCapture(e.pointerId)
       const f=x/w
       if(f<view.x/canvas.width||f>(view.x+view.photo.width)/canvas.width){
         shift(2*f-1)
         drag.value=goal
       }
     })
     on(control,'pointermove',e=>{
       if(drag?.id!==e.pointerId||!view)return
       const span=max(.15,.36*(1-view.photo.width/canvas.width))
       shift(drag.value+(point(e)[0]-drag.x)/(w*span))
     })
     for(const name of ['pointerup','pointercancel','lostpointercapture'])on(control,name,e=>{if(e.pointerId===drag?.id)release()})
     on(control,'blur',release)
     on(control,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const step=e.shiftKey?.25:.05
       if(e.key==='ArrowLeft'||e.key==='ArrowDown')shift(goal-step)
       else if(e.key==='ArrowRight'||e.key==='ArrowUp')shift(goal+step)
       else if(e.key==='Home')shift(-1)
       else if(e.key==='End')shift(1)
       else if(e.key==='Escape'){release();shift(o.lean)}
       else return
       e.preventDefault()
     })
    }
    function clear(){
     if(view)view.photo.width=view.photo.height=1
     view=null
    }
    function fail(){
     if(!alive)return
     clear();broken=true;release()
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
    dispose(()=>{clear();release();photo.removeAttribute('src')})

    // A summed-area table makes progressively wider samples of each edge
    // inexpensive. The table comes from the actual displayed crop.
    const N=224,S=N+1
    function table(plate){
     const sample=element('canvas');sample.width=sample.height=N
     const g=sample.getContext('2d',{willReadFrequently:true})
     g.imageSmoothingQuality='high';g.drawImage(plate,0,0,N,N)
     const src=g.getImageData(0,0,N,N).data
     const data=new Uint32Array(S*S*3)
     for(let y=1;y<S;y++)for(let x=1;x<S;x++){
       const j=(x+S*y)*3,i=((x-1)+N*(y-1))*4
       for(let c=0;c<3;c++)data[j+c]=src[i+c]+data[j+c-3]+data[j+c-3*S]-data[j+c-3*S-3]
     }
     sample.width=sample.height=1
     return data
    }
    const U=320,D=192
    function reflection(table,face,light,falloff){
     const wall=new Float32Array(U*D*3)
     const vertical=face%2===1,far=face===1||face===2
     const px=new Float32Array(3)
     for(let j=0;j<D;j++){
       const d=j/(D-1),z=d/(1.79-.79*d)
       const travel=.028+z*.44
       const center=(far?1-travel:travel)*N
       const radius=N*(.021+o.softness*(.075+.39*d)+.09*z)
       const lateral=N*(.006+o.softness*(.051+.40*d)+.038*d)
       const attenuation=exp(-falloff*d*1.28)
       const shine=min(1,o.spill)*(.13*exp(-d*11)+.046*exp(-d*2))
       const weight=clamp((.88*attenuation+.025)*o.spill)
       for(let i=0;i<U;i++){
         const along=i*N/(U-1)
         const a0=max(0,floor(along-lateral)),a1=min(N,ceil(along+lateral))
         const b0=max(0,floor(center-radius)),b1=min(N,ceil(center+radius))
         const i0=(vertical?b0+S*a0:a0+S*b0)*3
         const i1=(vertical?b1+S*a1:a1+S*b1)*3
         const i2=(vertical?b0+S*a1:a0+S*b1)*3
         const i3=(vertical?b1+S*a0:a1+S*b0)*3
         const count=(b1-b0)*(a1-a0)
         for(let c=0;c<3;c++)px[c]=(table[i0+c]+table[i1+c]-table[i2+c]-table[i3+c])/count
         const gray=px[0]*.21+px[1]*.72+px[2]*.07
         const edge=1-.23*pow(abs(2*i/(U-1)-1),4)
         const gain=(.43+.55*light)*edge
         const offset=(i+U*j)*3
         for(let c=0;c<3;c++){
           const color=lerp(gray,px[c],1.28)
           const reflected=lerp(paper[c],color,weight)+shine*light*min(251,color+56)
           wall[c+offset]=reflected*gain
         }
       }
     }
     return wall
    }
    function build(W,H){
     const iw=photo.naturalWidth,ih=photo.naturalHeight
     const original=o.shape==='Original'
     const aspect={Square:1,Portrait:.8,Wide:16/9,Original:iw/ih}[o.shape]||clamp(W/H,.9,1.87)
     const bh=min(W/aspect,H)*o.aperture
     const a=max(1,round(bh*aspect)),b=max(1,round(bh))
     const plate=element('canvas');plate.width=a;plate.height=b
     const g=plate.getContext('2d')
     g.imageSmoothingQuality='high'
     g.fillStyle=o.paper;g.fillRect(0,0,a,b)
     const k=max(a/iw,b/ih)*(original?1:o.zoom)
     const sw=min(iw,a/k),sh=min(ih,b/k)
     const x=clamp(iw*o.focusX-sw*.5,0,iw-sw)
     const y=clamp(ih*o.focusY-sh*.5,0,ih-sh)
     if(original)g.drawImage(photo,0,0,a,b)
     else g.drawImage(photo,x,y,sw,sh,0,0,a,b)
     const integral=table(plate)
     const walls=['top','right','bottom','left'].map((side,i)=>reflection(integral,i,o[side+'Light'],o[side+'Falloff']))
     const frame=ctx.createImageData(W,H)
     const rand=random(o.seed),grain=Float32Array.from({length:65536},()=>o.grain*(rand()-.5)*50)
     const cols=new Float32Array(W)
     return {W,H,photo:plate,frame,walls,grain,cols,x:0}
    }

    // Project the wall textures from the four sides of the actual opening.
    // Equal depth along the two axes gives the diagonal between adjacent walls.
    function drawWell(view){
     const {W,H,photo,frame,walls,grain,cols}=view
     const A=photo.width,B=photo.height
     const X=view.x=round((W-A)*(.5+lean*.36)),Y=round((H-B)*(.12+.76*o.elevation))
     const R=X+A,F=Y+B,rx=max(1,W-R),fy=max(1,H-F)
     const fade=.006+.17*o.softness
     const midX=X+A/2,midY=Y+B/2
     for(let x=0;x<W;x++)cols[x]=x<midX?(X-x-.5)/max(1,X):(x-R+.5)/rx
     const left=walls[3],right=walls[1],data=frame.data
     for(let y=0;y<H;y++){
       const dy=y<midY?(Y-y-.5)/max(1,Y):(y-F+.5)/fy
       const horizontal=y<midY?walls[0]:walls[2]
       const row=clamp(round(dy*(D-1)),0,D-1)*U
       const start=X*(1-dy),stretch=(U-1)/max(1,A+dy*(W-A))
       for(let x=0;x<W;x++){
         if(x===X&&y>=Y&&y<F){x=R-1;continue}
         const dx=cols[x],side=x<midX?left:right
         const p=4*(x+y*W),dust=grain[(x+733*y)&65535]
         const edge=dx-dy
         const mix=abs(edge)<fade
         let a=0,b=0
         if(edge<=0||mix)a=(row+clamp(round((x+.5-start)*stretch),0,U-1))*3
         if(edge>0||mix){
           const v=clamp(round((U-1)*(y+.5-Y*(1-dx))/max(1,B+dx*(H-B))),0,U-1)
           b=(max(0,round(dx*(D-1)))*U+v)*3
         }
         const t=mix?smooth(-fade,fade,edge):edge>0?1:0
         const tilt=1+lean*.16*(x<midX?-1:1)
         for(let c=0;c<3;c++)data[p+c]=lerp(horizontal[a+c],side[b+c]*tilt,t)+dust
         data[p+3]=255
       }
     }
     ctx.setTransform(1,0,0,1,0,0)
     ctx.putImageData(frame,0,0)
     ctx.drawImage(photo,X,Y)
    }
    return(w,h,t,dt,dpi)=>{
     if(broken||!photo.naturalWidth)return
     const W=canvas.width,H=canvas.height
     if(!view||view.W!==W||view.H!==H){
       clear()
       try{view=build(W,H)}catch{fail();return}
       host.removeAttribute('aria-busy')
       if(control){control.hidden=false;control.tabIndex=0}
     }
     if(lean!==goal){
       const f=reduced||drag?1:1-exp(-max(.011,dt)/.083)
       lean=lerp(lean,goal,f)
       if(abs(goal-lean)<.001)lean=goal
       else animate()
     }
     drawWell(view)
    }
  }
}
