// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/outdoor/outdoor-8.webp",
  "pointerX": 0.206,
  "pointerY": 0.344,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "profile": "8",
  "label": "Send the portrait through a cloud of points",
  "paper": "#f4f3eb",
  "colors": [
    "#173dd9",
    "#fdfbe5",
    "#bdcaff"
  ],
  "size": 1.591,
  "position": 0.497,
  "level": 0.036,
  "count": 15500,
  "dotSize": 1.15,
  "flight": 2.28,
  "turn": -0.255,
  "seed": 52,
  "grain": 0.155,
  "speed": 0.227,
  "exposure": "Cutout",
  "rendering": "Auto",
  "fit": "Fill",
  "centerTrim": 0,
  "tracks": 3,
  "amplitude": 1,
  "frequency": 10,
  "lightWidth": 1.55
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
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"position":[0.25,0.75,0.005],"level":[-0.34,0.38,0.005],"size":[0.62,2.1,0.01],"count":[2100,32000,100],"dotSize":[0.46,2,0.01],"flight":[0.71,4,0.02],"turn":[-1,1,0.005],"centerTrim":[0,0.48,0.01],"tracks":[1,6,1],"amplitude":[0,3,0.01],"frequency":[1,35,0.1],"lightWidth":[0.25,3,0.01]}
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
  const host=element('div',root,'view-a-portrait-opening-into-a-point-tunnel')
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
    // An optional external phase for narrative scroll, timed media and scene cuts.
    // Use follow:false and speed:0 when a parent owns the viewing position.
    let externalPhase=null
    on(root,'image:seek',event=>{
     if(event.target!==root)return
     const d=event.detail
     if(d===null)externalPhase=null
     else{
      const x=typeof d==='number'?d:d?.x
      if(!Number.isFinite(x))return
      const y=Number.isFinite(d?.y)?d.y:initial[1]
      externalPhase=[clamp(x),clamp(y),Number.isFinite(d?.pressure)?clamp(d.pressure):1]
     }
     request()
    })
    function through(t,dt){
     if(externalPhase)return externalPhase
     const [x,y,a]=follow(dt)
     if(!speed())return [x,y,a]
     const k=asin(clamp((initial[0]-.5)/.661,-1,1))
     const phase=clamp(.5+.661*sin(1.47*t+k))
     return [lerp(phase,x,a),y,a]
    }

    const c=colors(o,defaults),paper=o.paper
    const {txt,cap,width,rect,line,poly,ink,arc}=lettering(ctx,o)
    const num=(n,otherwise=0)=>Number.isFinite(Number(n))?Number(n):otherwise
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const format=(v,d=0)=>v.toLocaleString(o.locale||'en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
    const face=o.font,smallFace=o.captionFont||face
    for(const f of new Set([face,smallFace].filter(Boolean))){
      try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    }
    const imageCache=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(imageCache.has(src))return imageCache.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     imageCache.set(src,picture)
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
    const initial=[o.pointerX,o.pointerY],aim=initial.slice(),focus=aim.slice()
    const vertical=0===1
    let engaged=0,pressure=0
    function announce(){
     const index=Number(vertical)
     host.setAttribute('aria-valuenow',String(round(aim[index]*100)))
     host.setAttribute('aria-valuetext',round(aim[index]*100)+'%')
    }
    function follow(dt){
     const m=reduced||o.lag===0?1:1-exp(-max(.01,dt)/o.lag)
     focus[0]=lerp(focus[0],aim[0],m);focus[1]=lerp(focus[1],aim[1],m)
     pressure=lerp(pressure,Number(engaged),m)
     if(abs(engaged-pressure)+abs(focus[0]-aim[0])+abs(focus[1]-aim[1])>.00021)animate()
     return [focus[0],focus[1],pressure]
    }
    function destination(x,y,on){
     aim[0]=clamp(x);aim[1]=clamp(y)
     engaged=Number(on)
     announce();request()
    }
    if(o.follow){
     host.setAttribute('role','slider');host.tabIndex=0
     host.setAttribute('aria-label',o.label)
     host.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
     host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','100')
     host.style.touchAction=vertical?'pan-x pinch-zoom':'pan-y pinch-zoom'
     announce()
     const trace=e=>{const [x,y]=point(e);destination(x/w,y/h,true)}
     const leave=()=>{if(o.returnHome)destination(initial[0],initial[1],false);else destination(aim[0],aim[1],false)}
     on(host,'pointermove',trace)
     on(host,'pointerdown',trace)
     on(host,'pointerleave',leave)
     on(host,'pointercancel',leave)
     on(host,'blur',leave)
     on(host,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const gap=e.shiftKey?.14:.03
       if(e.key==='Home'||e.key==='End'){const k=Number(e.key==='End');destination(vertical?aim[0]:k,vertical?k:aim[1],true)}
       else if(e.key==='Escape')destination(initial[0],initial[1],false)
       else if(e.key==='ArrowRight')destination(aim[0]+gap,aim[1],true)
       else if(e.key==='ArrowLeft')destination(aim[0]-gap,aim[1],true)
       else if(e.key==='ArrowUp')destination(aim[0],aim[1]-gap,true)
       else if(e.key==='ArrowDown')destination(aim[0],aim[1]+gap,true)
       else return
       e.preventDefault()
     })
    }else description(o.label)
    const art=load(o.image)
    // A tonal source can cover the full frame. There is no cut path to draw.
    // Only the still and the glyphs share the public 2D context. GPU particles
    // stay on a private surface so a loss of context has a usable fallback.
    function emulsion(){
     const tones=[c(0),c(1),c(2)],plain=o.exposure==='Highlights'
     const points=[],dye=tones.map(rgb),embedded=element('canvas')
     const density=clamp(o.lightWidth,.25,3)
     const mode=o.fit
     // Recompose two subjects on portrait displays by removing a strip of
     // background from between them. Never stretch a face, even when resizing.
     let plate=art,split=-1
     const crop=element('canvas')
     const prepare=(w,h)=>{
       const x=art.naturalWidth,y=art.naturalHeight
       const gap=x>y?min(o.centerTrim,clamp(1-w*y/(x*h))):0
       const cut=gap>.002?max(1,floor(x*(1-gap)/2)):0
       if(cut===split)return
       if(split>=0){points.length=0;cleanup()}
       split=cut
       if(!cut){plate=art;return}
       const half=min(1280,cut)
       crop.width=2*half;crop.height=max(1,round(y*half/cut))
       const q=crop.getContext('2d')
       q.drawImage(art,0,0,cut,y,0,0,half,crop.height)
       q.drawImage(art,x-cut,0,cut,y,half,0,half,crop.height)
       plate=crop
     }
     dispose(()=>{crop.width=crop.height=1})
     const fallback=(l,p,ground,left,top,fw,fh,w,h,axis,t)=>{
      if(!points.length){
       // Deterministic, lower budget on software renderers.
       const capture=element('canvas'),s=capture.getContext('2d',{willReadFrequently:true})
       const xx=capture.width=512,yy=capture.height=clamp(round(512/(split?plate.width/plate.height:art.naturalWidth/art.naturalHeight)),1,1024)
       s.drawImage(plate,0,0,xx,yy)
       const source=s.getImageData(0,0,xx,yy).data,rand=random(o.seed)
       for(let i=0;i<min(o.count*3,65000);i++){
         const x=rand(),y=rand(),j=4*(floor(y*yy)*xx+floor(x*xx))
         const Y=(.2126*source[j]+.7152*source[j+1]+.0722*source[j+2])/255
         const w=pow(max(0,(plain?Y:1-Y)-.009)*source[j+3]/255,.65)
         if(rand()>w*.98+.0005)continue
         const a=rand(),size=rand(),depth=rand()*2-1
         points.push({x,y,depth,j:tau*rand(),x1:rand()-.5,track:floor(o.tracks*rand())/max(1,o.tracks-1)-.5,
           tone:tones[min(2,floor(w*2.7+rand()*.46))],near:pow(a,6),size})
       }
      }
      const stroke=smooth(.082,.315,p),end=smooth(.69,1,p)
      for(const key of points){
       const {x,y,j,x1,track,depth,near,tone,size}=key
       const delay=depth*.068-near*.079+.13*(abs(y-.44)-.23)
       const u=smooth(.278+delay,.794+delay,p),pulse=4*u*(1-u)
       const scale=1/max(.33,1-(.32*depth+.47*near)*pulse*o.flight*.54)
       const ca=cos(j+t*.24),sa=sin(j*2+t*.42)
       const xa=left+fw*x-w*.5,ya=top+fh*y-axis
       const scatter=.001+stroke*.004+near*near*(.047+stroke*.062)+pulse*.07,tw=o.turn*(near+depth*.72)*pulse
       const sx=(xa*cos(tw)-ya*sin(tw)+l*ca*(scatter+pulse*(.035+.28*near+size*.069)))*scale
       const sy=(xa*sin(tw)+ya*cos(tw)+l*sa*(scatter+pulse*(.035+.28*near+size*.069)))*scale
       const wave=o.amplitude*(.033+abs(track)*.054)*cos(x1*PI)**2*(sin(o.frequency*x1+track*2.7+t*.61)+.44*sin(5.4*x1+track-t*.76))
       const px=w*.5+lerp(sx,(density*x1+near*.08*ca)*l,u)
       const py=axis+lerp(sy,l*(wave+(depth*(.03+.49*near)+.12*sin(t+j)*near)*(.57-end*.32)+track*.025),u)
       const radius=ground*(.56+.83*size+1.02*near)*(1+near*pulse*1.4)
       if(px<-radius||px>w+radius||py<-radius||py>h+radius)continue
       ctx.globalAlpha=clamp((.59+.4*sa)*(.18+.22*near+.72*stroke)*smooth(0,.1,p)*lerp(1,.6,u))
       ctx.fillStyle=tone
       if(radius<2.8)ctx.fillRect(px-radius*.5,py-radius*.5,radius,radius)
       else {ctx.beginPath();ctx.arc(px,py,radius*.5,0,tau);ctx.fill()}
      }
      ctx.globalAlpha=1
     }
     let program=null,texture=null,uniform=null,gpu=null,failed=false,lost=false
     const cleanup=()=>{
       if(!gpu)return
       if(program)gpu.deleteProgram(program)
       if(texture)gpu.deleteTexture(texture)
       program=texture=uniform=null
     }
     on(embedded,'webglcontextlost',e=>{e.preventDefault();lost=true;program=texture=uniform=null;request()})
     on(embedded,'webglcontextrestored',()=>{lost=false;failed=false;request()})
     dispose(()=>{cleanup();points.length=0;embedded.width=embedded.height=1;gpu=null})
     function gpuInit(){
       if(lost||failed||o.rendering==='Canvas')return null
       if(program)return gpu
       const g=gpu=embedded.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'})
       if(!g){failed=true;return null}
       try{
         program=g.createProgram()
         for(const [type,src] of [[g.VERTEX_SHADER,"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform sampler2D studio;\nuniform vec3 c0, c1, c2;\nuniform vec2 size, origin, frame;\nuniform vec4 gesture;   // phase, axis, seconds, seed\nuniform vec4 lens;      // flight, turn, radius, highlights\nuniform vec4 voice;     // waves, frequency, depth, width\nout vec4 ink;\nfloat tap(inout uint x){\n  x+=0x9E3779B9u;\n  uint a=x;\n  a=(a^(a>>16u))*0x7feb352du;\n  a=(a^(a>>15u))*0x846ca68bu;\n  return float(a^(a>>16u))*(1./4294967296.);\n}\nfloat ramp(float l,float r,float x){return smoothstep(l,r,x);}\nvoid main(){\n  uint i=uint(gl_VertexID)+uint(gesture.w);\n  uint state=(i*32171u)^0x93fa217fu;\n  vec2 uv=vec2(tap(state),tap(state));\n  vec4 pixel=textureLod(studio,uv,0.);\n  float Y=dot(pixel.rgb,vec3(.2126,.7152,.0722));\n  float value=mix(1.-Y,Y,lens.w)*pixel.a;\n  float weight=pow(max(0.,value-.009),.65);\n  float limit=tap(state);\n  if(limit>weight*.98+.0005){gl_Position=vec4(3.,3.,1.,1.);gl_PointSize=1.;ink=vec4(0.);return;}\n\n  float p=gesture.x;\n  vec2 start=origin+uv*frame;\n  float depth=tap(state)*2.-1.,dust=tap(state),spd=tap(state);\n  float k=6.2831853*tap(state),t=gesture.z;\n  float l=min(size.x,size.y);\n  float shimmer=t*(.63+spd*.79)+k;\n  float near=pow(dust,6.);\n  float backlight=.67+.33*sin(shimmer*1.71+uv.x*7.);\n  float stroke=ramp(.082,.315,p);\n  float delay=depth*.068-near*.079+.13*(abs(uv.y-.44)-.23)+value*.058;\n  float u=ramp(.278+delay,.794+delay,p);\n  float pulse=4.*u*(1.-u);\n  float end=ramp(.69,1.,p);\n  vec2 center=vec2(.5,gesture.y)*size;\n  vec2 startToCamera=start-center;\n  vec2 dir=normalize(startToCamera+vec2(.0001,.001));\n  vec2 tangent=vec2(-dir.y,dir.x);\n\n  // The lens opens first, then the loosened highlights leave the photograph\n  // on different planes. The same particle ids enter the next exposure.\n  float z=.32*depth+.47*near;\n  float projection=1./max(.22,1.-z*pulse*lens.x*.54);\n  float tw=lens.y*(near+.72*depth)*pulse;\n  mat2 spin=mat2(cos(tw),sin(tw),-sin(tw),cos(tw));\n  vec2 xy=spin*startToCamera;\n  float open=.001+stroke*.004+near*near*(.047+stroke*.062)+pulse*.07;\n  xy+=l*(dir*(cos(k+t*.24)+.16)+tangent*sin(k*2.+t*.42))*open*(.21+spd*.86);\n  xy+=l*(.0001+.006*near)*vec2(cos(shimmer),sin(shimmer))*(1.+pulse*1.25);\n  xy+=l*pulse*vec2(cos(k+depth),sin(k+depth))*(.022+.28*near+spd*.069);\n  xy*=projection;\n\n  float x=tap(state)-.5;\n  float row=floor(voice.x*tap(state));\n  float track=row/max(1.,voice.x-1.)-.5;\n  float envelope=cos(x*3.14159265);\n  float crest=sin(voice.y*x+track*2.7+t*.61)+.44*sin(5.4*x+track-t*.76);\n  float width=(.033+abs(track)*.054)*envelope*envelope;\n  float spread=(depth*(.021+.42*near)+.12*sin(shimmer)*near)*mix(.91,.42,end);\n  vec2 wave=vec2(l*voice.w*x,l*(width*crest*voice.z+spread*.49));\n  wave.x+=l*near*.08*cos(shimmer+depth);\n  wave.y+=l*track*.025;\n  vec2 pos=center+mix(xy,wave,u);\n  gl_Position=vec4((2.*pos/size-1.)*vec2(1.,-1.),0.,1.);\n\n  float rad=lens.z*(.48+spd*.59+near*1.47);\n  rad*=1.+pulse*near*2.15;\n  gl_PointSize=clamp(rad,1.,50.);\n  float tint=mix(.25,.97,backlight*near);\n  vec3 tone=mix(mix(c0,c1,min(1.,value*1.35)),c2,tint);\n  float alpha=mix(.08+.27*near,.77+.28*backlight,stroke);\n  alpha*=ramp(.0,.087,p)*(.48+.52*backlight);\n  alpha*=mix(1., .79+.12*near, u);\n  alpha*=mix(1.,envelope*envelope*.93+.07,end);\n  alpha*=mix(.13,1.22,sqrt(value))*(1.+.19*stroke);\n  alpha*=clamp(rad,.38,1.);\n  ink=vec4(tone,alpha/(1.+near*near*pulse*2.2));\n}"],[g.FRAGMENT_SHADER,"#version 300 es\nprecision mediump float;\nin vec4 ink;\nout vec4 color;\nvoid main(){\n  vec2 q=gl_PointCoord*2.-1.;\n  float d=dot(q,q);\n  float m=1.-smoothstep(.06,1.,d);\n  color=vec4(ink.rgb,ink.a*m);\n}"]]){
           const shader=g.createShader(type)
           g.shaderSource(shader,src);g.compileShader(shader)
           if(!g.getShaderParameter(shader,g.COMPILE_STATUS)){
             const msg=g.getShaderInfoLog(shader);g.deleteShader(shader);throw Error(msg)
           }
           g.attachShader(program,shader);g.deleteShader(shader)
         }
         g.linkProgram(program)
         if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program))
         g.useProgram(program)
         const locations=new Map()
         uniform=key=>{if(!locations.has(key))locations.set(key,g.getUniformLocation(program,key));return locations.get(key)}
         texture=g.createTexture()
         g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,texture)
         for(const k of [g.TEXTURE_MAG_FILTER,g.TEXTURE_MIN_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR)
         for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE)
         g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,plate)
         g.uniform1i(uniform('studio'),0)
         for(let i=0;i<3;i++)g.uniform3fv(uniform('c'+i),dye[i].map(v=>v/255))
         g.uniform4f(uniform('voice'),o.tracks,o.frequency,o.amplitude,density)
         g.enable(g.BLEND)
         g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA)
       }catch(error){cleanup();failed=true;return null}
       return g
     }
     return (w,h,t,dt,ratio)=>{
       ctx.fillStyle=paper;ctx.fillRect(0,0,w,h)
       if(!art?.naturalWidth)return
       const [phase,z]=through(t,dt),l=min(w,h)
       prepare(w,h)
       const aspect=split?plate.width/plate.height:art.naturalWidth/art.naturalHeight
       const fw=o.size*(mode==='Inside'?min(w,h*aspect):mode==='Width'?w:max(w,h*aspect))
       const fh=fw/aspect,left=(w-fw)*o.position,top=(h-fh)*.5+h*o.level
       const src=1-smooth(.036,.325,phase)
       if(src>.0001){
         ctx.globalAlpha=src;ctx.drawImage(plate,left,top,fw,fh);ctx.globalAlpha=1
       }
       if(phase<=.00001){host.dataset.renderer='still';return}
       const r=min(ratio,sqrt(1900000/(w*h))),nx=max(1,round(w*r)),ny=max(1,round(h*r))
       if(embedded.width!==nx||embedded.height!==ny){embedded.width=nx;embedded.height=ny}
       const g=gpuInit(),ground=o.dotSize*clamp(sqrt(l/500),.67,1.58)
       if(g){
         if(host.dataset.renderer!=='points')host.dataset.renderer='points'
         g.viewport(0,0,nx,ny);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)
         g.uniform2f(uniform('origin'),left*r,top*r)
         g.uniform2f(uniform('size'),nx,ny)
         g.uniform2f(uniform('frame'),fw*r,fh*r)
         g.uniform4f(uniform('gesture'),phase,z,t,o.seed%16777213)
         g.uniform4f(uniform('lens'),o.flight,o.turn,ground*r,Number(plain))
         g.drawArrays(g.POINTS,0,round(o.count*clamp((w*h)/(960*580),.57,1.27)*6.7))
         ctx.drawImage(embedded,0,0,w,h)
       }else{
         if(host.dataset.renderer!=='software')host.dataset.renderer='software'
         fallback(l,phase,ground,left,top,fw,fh,w,h,z*h,t)
       }
     }
    }
    if(o.exposure==='Highlights'||o.exposure==='Shadows')return emulsion()

    // The knob is also the resting phase used by a reduced-motion or paused view.

    const vessels={"8":[280,187,145,11,75,176,"M148 187L153 152L152 127Q152 117 168 100L177 83L170 82L166 75L163 65L160 65L161 56L148 53L149 48Q137 21 161 15L172 11L175 14L184 12L196 16L201 23L203 29L209 32L210 49L211 66L207 78L218 97Q225 118 212 165L214 187Z"]}
    const shaped=new Map()
    function readObject(image,profile){
     if(!image?.naturalWidth)return null
     const v=vessels[profile]
     if(!v||abs(image.naturalWidth/image.naturalHeight-v[0]/v[1])>.006)return image
     const key=profile+':'+image.src
     if(shaped.has(key))return shaped.get(key)
     const [W,H,x,y,width,height,path]=v
     const layer=element('canvas'),p=layer.getContext('2d')
     const zoom=min(image.naturalHeight/H,4.7)
     layer.naturalWidth=layer.width=ceil(width*zoom)
     layer.naturalHeight=layer.height=ceil(height*zoom)
     p.scale(zoom,zoom);p.translate(-x,-y)
     p.clip(new win.Path2D(path),'evenodd')
     p.drawImage(image,0,0,W,H)
     shaped.set(key,layer)
     return layer
    }
    function product(o){
     const image=load(o.src)
     return (x,y,w,h,angle=0,shade='',blur=.047,dx=.019,dy=.044)=>{
       const pic=readObject(image,o.profile)
       if(!pic||!w||!h)return false
       ctx.save();ctx.translate(x,y);ctx.rotate(angle*rad)
       if(shade){ctx.shadowColor=shade;ctx.shadowOffsetX=w*dx*ratio;ctx.shadowOffsetY=h*dy*ratio;ctx.shadowBlur=min(w,h)*blur*ratio}
       show(pic,-w/2,-h/2,w,h,'contain')
       ctx.restore()
       return true
     }
    }
    function particles(doc,ctx,paper,cap=1200000){
     const tile=doc.createElement('canvas'),g=tile.getContext('2d')
     const bg=rgb(paper)
     let pixels,d,nx,ny,z
     return {
      begin(w,h,ratio,color=bg){
       z=min(ratio,sqrt(cap/(w*h)))
       const sw=max(1,round(w*z)),sh=max(1,round(h*z))
       if(sw!==nx||sh!==ny){
         nx=tile.width=sw;ny=tile.height=sh
         pixels=g.createImageData(nx,ny);d=pixels.data
       }
       for(let j=0;j<d.length;j+=4){
         d[j]=color[0];d[j+1]=color[1];d[j+2]=color[2];d[j+3]=255
       }
      },
      dot(x,y,r,ink,alpha){
       if(alpha<.001||r<.028)return
       x*=z;y*=z;r*=z
       let size=max(.55,r)
       if(r<.55)alpha*=r/.55
       const x0=max(0,floor(x-size)),x1=min(nx-1,floor(x+size))
       const y0=max(0,floor(y-size)),y1=min(ny-1,floor(y+size))
       for(let i=y0;i<=y1;i++)for(let j=x0;j<=x1;j++){
         const w=alpha*clamp(size+.45-sqrt((x-j-.5)**2+(y-i-.5)**2))
         const k=(i*nx+j)*4
         d[k]+=w*(ink[0]-d[k]);d[k+1]+=w*(ink[1]-d[k+1]);d[k+2]+=w*(ink[2]-d[k+2])
       }
      },
      end(w,h){g.putImageData(pixels,0,0);ctx.drawImage(tile,0,0,w,h)}
     }
    }

    const source=element('canvas'),p=source.getContext('2d',{willReadFrequently:true})
    const dots=particles(doc,ctx,paper,1050000),cloud=[]
    const image=element('canvas'),q=image.getContext('2d')
    let original,stamped,distances,W,H
    function prepare(){
     if(original)return true
     const im=readObject(art,o.profile)
     if(!im)return false
     H=source.height=image.height=602
     W=source.width=image.width=max(1,min(720,round(H*im.naturalWidth/im.naturalHeight)))
     p.drawImage(im,0,0,W,H)
     original=p.getImageData(0,0,W,H);stamped=p.getImageData(0,0,W,H)
     const pixels=original.data,inner=new Float32Array(W*H)
     const left=[],right=[],order=[],rand=random(o.seed)
     for(let y=0;y<H;y++){
       let l=W,r=-1
       for(let x=0;x<W;x++){
         const i=y*W+x
         if(pixels[4*i+3]<126)continue
         l=min(l,x);r=max(r,x)
         order.push(i)
         inner[i]=1+min(x?inner[i-1]:0,y?inner[i-W]:0)
       }
       if(l<r){left.push([l,y]);right.push([r,y])}
     }
     const contour=left.concat(right.reverse())
     let deepest=1
     for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){
       const i=y*W+x
       if(inner[i])inner[i]=min(inner[i],1+min(x<W-1?inner[i+1]:0,y<H-1?inner[i+W]:0))
       deepest=max(deepest,inner[i])
     }
     distances=inner
     for(let i=0;i<inner.length;i++)inner[i]=sqrt(inner[i]/deepest)*.33+rand()*.023
     let arclength=0
     const lengths=contour.map(([x,y],i)=>{
        const [u,v]=contour.at(i-1);arclength+=hypot(x-u,y-v);return arclength
     })
     if(!order.length||!contour.length)return true
     let cursor=0
     for(let k=0;k<o.count;k++){
       const where=k/o.count*arclength
       while(cursor<lengths.length-1&&lengths[cursor]<where)cursor++
       const i=order[floor(rand()*order.length)],j=4*i
       const [x,y]=contour[cursor]
       const b=rand()
       cloud.push({x:i%W,y:floor(i/W),rgb:[pixels[j],pixels[j+1],pixels[j+2]],pass:inner[i],dx:rand()-.5,dy:rand()-.5,spin:rand()-.5,z:rand(),size:rand()*.91+.36,
        X:b<.35?x+(rand()-.5)*8:i%W,Y:b<.35?y+(rand()-.5)*8:floor(i/W)})
     }
     return true
    }
    return(w,h,t,dt,ratio)=>{
     const [v,z]=through(t,dt)
     if(!prepare()){rect(0,0,w,h,paper);return}
     const d=min(w,h),S=min(d*o.size,w*.824*H/W)/H
     const cx=w*o.position,x0=cx-W*S*.5,y0=h*o.level
     const hue=smooth(.41,.69,v),bg=rgb(mix(paper,c(0),hue)),A=rgb(c(1)),B=rgb(c(2)),pale=rgb(paper)
     dots.begin(w,h,ratio,bg)
     const amount=o.dotSize*sqrt(15500/o.count)
     for(const point of cloud){
       const f=smooth(point.pass*.92,.525+point.pass*.393,v)
       const settle=smooth(.55+point.z*.247,1,v)
       if(f<.005)continue
       const x=x0+S*point.x,y=y0+S*point.y
       const dx=x-cx,dy=y-h*z
       const scale=1+o.flight*f*f*(2+point.z*8.15)
       const angle=f*(o.turn+point.spin*.637)
       const X=cx+(dx*cos(angle)-dy*sin(angle)+f*d*point.dx*.365)*scale
       const Y=h*z+(dy*cos(angle)+dx*sin(angle)+f*d*point.dy*.355)*scale
       const radius=amount*point.size*d*(.00344+.016*f*point.z**5)
       if(abs(X-w*.5)<w*.5+radius&&abs(Y-h*.5)<h*.5+radius)dots.dot(X,Y,radius,point.rgb,(1-smooth(.677,1,f))*smooth(0,.086,f))
       if(settle<=.002)continue
       const lift=(1-settle)**2,xx=x0+S*point.X,yy=y0+S*point.Y
       const rim=point.X!==point.x&&point.Y!==point.y
       const fade=clamp(.19+(point.rgb[0]+point.rgb[1])/331)
       dots.dot(xx+(xx-cx+point.dx*d*.766)*lift*8,yy+(yy-.52*h+point.dy*d*.624)*lift*7,d*amount*point.size*(.00131+.007*lift),rim?A:B,(rim?.93:fade)*settle)
     }
     dots.end(w,h)
     if(v<.4){
       const dst=stamped.data,src=original.data
       for(let n=0;n<distances.length;n++)dst[n*4+3]=src[n*4+3]*smooth(v-.027,v,distances[n])
       q.putImageData(stamped,0,0);ctx.drawImage(image,x0,y0,W*S,H*S)
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
