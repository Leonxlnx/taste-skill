// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f3f4f2",
  "ink": "#1c2021",
  "colors": [
    "#313130",
    "#eff8ff",
    "#ad815c"
  ],
  "label": "Outer diameter",
  "value": "38.0",
  "unit": "mm",
  "size": 0.098,
  "safety": 0.716,
  "tilt": 42,
  "pose": -27,
  "speed": 0.375,
  "grain": 0.042,
  "seed": 702,
  "polish": 0.813,
  "radius": 0.406,
  "band": 0.076,
  "depth": 0.17,
  "customImage": "",
  "holeX": 0.5,
  "holeY": 0.5,
  "holeWidth": 0.44,
  "holeHeight": 0.24,
  "weight": 543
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
// No DOM calls here. The optional worker and the shared scratch canvas use the same shader.
function shaderPainter(gl, recipe){
  const {fs, values, swatches}=recipe
  let program=null,uniforms
  function compile(type,code){
    const sh=gl.createShader(type)
    gl.shaderSource(sh,code);gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){
      const message=gl.getShaderInfoLog(sh);gl.deleteShader(sh);throw Error(message)
    }
    gl.attachShader(program,sh);gl.deleteShader(sh)
  }
  function prepare(){
    program=gl.createProgram()
    compile(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);gl_Position=vec4(v*2.-1.,0.,1.);}')
    compile(gl.FRAGMENT_SHADER,fs)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const loc=k=>gl.getUniformLocation(program,k)
    for(const [key,value] of values)gl.uniform1f(loc('u_'+key),value)
    gl.uniform3fv(loc('paper'),swatches[0])
    for(let i=0;i<6;i++)gl.uniform3fv(loc('c'+i),swatches[i+1])
    uniforms={pointerX:loc("u_pointerX"),pointerY:loc("u_pointerY"),size:loc('res'),time:loc('time')}
  }
  return {
    destroy(){ if(program)gl.deleteProgram(program);program=null },
    render({width,height,t,x,y}){
      if(!program)prepare()
      gl.viewport(0,0,width,height);gl.useProgram(program)
      gl.uniform2f(uniforms.size,width,height);gl.uniform1f(uniforms.time,t)
      if(uniforms.pointerX!==null)gl.uniform1f(uniforms.pointerX,x)
      if(uniforms.pointerY!==null)gl.uniform1f(uniforms.pointerY,y)
      gl.drawArrays(gl.TRIANGLES,0,3)
    }
  }
}

// Share one scratch context between simultaneous instances. The host retains its own 2D result.
function fragment(env,source,options,drawFallback){
  const {win,doc,ctx,dispose,on,request,quality}=env
  const color=colors(options,defaults)
  const light=c=>{const [r,g,b]=rgb(c);return .22*r+.68*g+.1*b>=151}
  const invert=light(options.paper)!==light(defaults.paper)
  const rgb3=c=>rgb(c).map(n=>invert?1-n/255:n/255)
  const numeric=Object.keys(options).filter(k=>k!=='threaded'&&/^[a-zA-Z_]\w*$/.test(k)&&(typeof options[k]==='number'||typeof options[k]==='boolean'))
  const fs=['#version 300 es','precision highp float;','uniform vec2 res;','uniform float time;','uniform vec3 paper, c0, c1, c2, c3, c4, c5;',
    ...numeric.map(k=>'uniform float u_'+k+';'),
    'out vec4 outPixel;',`
const float pi=3.14159265359, tau=6.28318530718;
float sat(float x){return clamp(x,0.,1.);}
float ease(float a,float b,float x){float q=sat((x-a)/(b-a));return q*q*(3.-2.*q);}
float bell(float x){return exp(-x*x);}
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise2(vec2 p){
  vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
}
mat2 turn(float a){float x=cos(a),y=sin(a);return mat2(x,y,-y,x);}
float fbm(vec2 p){
  float n=0.,amp=.54;
  for(int i=0;i<5;i++){
    n+=amp*noise2(p);p=mat2(1.59,1.26,-1.26,1.59)*p+13.04;amp*=.482;
  }
  return n;
}
`,source,`
void main(){
  vec2 uv=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res;
  vec3 ink=paint(uv,(uv-.5)*res/min(res.x,res.y)/u_scale);
  float dust=hash(gl_FragCoord.xy+mod(u_seed,731.))-.5;
  vec3 composite=paper+(ink-paper)*u_strength+u_grain*dust*.176;
  outPixel=vec4(clamp(${invert?'1.-composite':'composite'},0.,1.),1.);
}
`].join('\n')
  const recipe={
    fs,
    context:{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'},
    values:numeric.map(k=>[k,k==='seed'?Number(options[k])%16123:Number(options[k])]),
    swatches:[rgb3(options.paper),...range(6,i=>rgb3(color(i)))]
  }
  function size(w,h,t,ratio){
    const r=min(ratio,sqrt((quality()||4000000)/(w*h)))
    return {width:max(1,round(w*r)),height:max(1,round(h*r)),t,x:options.pointerX,y:options.pointerY}
  }
  if(options.threaded===true && env.thread)return env.thread(env,recipe,size,drawFallback)
  const key=Symbol.for('atelier.offscreen.shader.1')
  let buffer=win[key]
  if(!buffer){
    const sheet=doc.createElement('canvas')
    const gl=sheet.getContext('webgl2',recipe.context)
    if(!gl)return drawFallback
    buffer={sheet,gl,uses:0,cleanup:0}
    Object.defineProperty(win,key,{configurable:true,value:buffer})
  }
  win.clearTimeout(buffer.cleanup)
  buffer.uses++
  const {sheet,gl}=buffer
  const painter=shaderPainter(gl,recipe)
  on(sheet,'webglcontextlost',event=>{event.preventDefault();painter.destroy();request()})
  on(sheet,'webglcontextrestored',request)
  dispose(()=>{
    painter.destroy()
    if(--buffer.uses===0)buffer.cleanup=win.setTimeout(()=>{
      if(buffer.uses===0&&win[key]===buffer){
        sheet.width=sheet.height=1
        gl.getExtension('WEBGL_lose_context')?.loseContext()
        delete win[key]
      }
    },850)
  })
  return (w,h,t,dt,ratio)=>{
    if(gl.isContextLost())return drawFallback(w,h,t,dt,ratio)
    const view=size(w,h,t,ratio)
    if(sheet.width!==view.width||sheet.height!==view.height){
      sheet.width=view.width;sheet.height=view.height
    }
    painter.render(view)
    ctx.drawImage(sheet,0,0,w,h)
  }
}

export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"size":[0.06,0.165,0.001],"safety":[0.5,0.94,0.01],"tilt":[0,78,1],"pose":[-78,78,1],"radius":[0.275,0.45,0.001],"band":[0.028,0.116,0.001],"depth":[0.055,0.287,0.001],"polish":[0,1,0.001],"holeX":[0,1,0.01],"holeY":[0,1,0.01],"holeWidth":[0.09,0.92,0.01],"holeHeight":[0.06,0.62,0.01],"weight":[350,820,5]}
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
  const host=element('div',root,'view-a-metric-held-inside-a-product-opening')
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
    const image=load(o.customImage)
    const reading=element('div',host,'ring-label'),row=element('div',reading),unit=element('span',null,'ring-unit'),caption=element('div',reading,'ring-help')
    row.textContent=String(o.value)
    unit.textContent=' '+o.unit;row.append(unit)
    caption.textContent=o.label
    caption.style.fontFamily=smallFace
    reading.style.color=o.ink;reading.style.fontFamily=o.font;reading.style.fontWeight=o.weight
    const fallback=(w,h,angle)=>{
     const W=min(w,h),rx=abs(cos(angle)),dz=sin(angle)*o.depth*W*.5,r=o.radius*W,b=o.band*W
     rect(0,0,w,h,paper);ctx.save();ctx.translate(w*.5,h*.5)
     const g=ctx.createLinearGradient(-r,0,r,0)
     stops(g,[c(0),c(1),c(0),mix(c(0),c(2),.37),c(0),c(1),c(0)])
     const n=max(1,ceil(abs(dz)*2))
     for(let i=0;i<=n;i++){
       ctx.beginPath()
       ctx.ellipse(lerp(dz,-dz,i/n),0,max(.1,(r-b*.5)*rx),r-b*.5,0,0,tau)
       ink(i===n?c(0):g,b*(i/n>.95?.97:.91))
     }
     ctx.beginPath();ctx.ellipse(-dz,0,max(.1,(r-b*.6)*rx),r-b*.6,0,0,tau);ink(c(2),max(1,r*.014))
     ctx.restore()
    }
    const drawBand=image?fallback:fragment({win,doc,ctx,dispose,on,request,quality:()=>speed()?672000:2240000},"vec3 studio(vec3 ray,vec3 base,vec3 light,float polish){\n float d=mix(.135,.021,polish);\n vec3 k=normalize(ray);\n vec2 p=vec2(atan(k.z,k.x),asin(k.y));\n float a=p.x+.27*p.y;\n float b=p.y+.33*sin(p.x*2.7+.3);\n float wall=pow(1.-abs(k.y),2.7)*.164;\n float top=ease(.17+d,.16-d,k.y)*.413+.044;\n float soft=bell((b+1.01)/(.159+2.*d))*.78;\n float strip=bell((b-.014)/(.026+d))*.437;\n float panel=ease(.58+d,.58-d,abs(a+.527))*ease(.82,.58,abs(p.y))*.972;\n float edge=bell((a+.881)/(.012+.49*d))*1.41;\n float wide=bell((a-2.067)/(.347+2.*d))*.741;\n float dark=bell((a-1.09)/(.18+d))*.93;\n float panel2=bell((abs(a)-2.804)/(.153+d))*1.04;\n float sheen=bell((a+.146)/(.049+d))*1.422;\n vec3 inner=base*(.74+top+wall);\n vec3 result=inner+light*(strip+soft+panel+edge+wide+panel2+sheen)*.668;\n return mix(result,base*.22,dark);\n}\nfloat yaw;\nvec3 local(vec3 p){\n p.xz=turn(yaw)*p.xz;\n return p;\n}\nfloat shape(vec3 p){\n vec3 v=local(p);\n float rho=length(v.xy),d=u_radius,w=u_band;\n vec2 q=abs(vec2(rho-(d-w*.5),v.z))-vec2(w*.5,u_depth*.5);\n float bevel=min(.008,.249*min(w,u_depth));\n float f=min(max(q.x,q.y),0.)+length(max(q+bevel,vec2(0)))-bevel;\n if(max(q.x,q.y)<-bevel) f=max(q.x,q.y);\n float groove=abs(abs(v.z)-u_depth*.318)-.0037;\n f=max(f,min(.003,d-rho-.006)-max(0.,groove)*1.03-abs(d-rho-.0021)*.52);\n return f;\n}\nvec3 normalOf(vec3 p){\n float h=.0005;\n vec2 k=vec2(1.,-1.);\n return normalize(k.xyy*shape(p+k.xyy*h)+k.yyx*shape(p+k.yyx*h)+k.yxy*shape(p+k.yxy*h)+k.xxx*shape(p+k.xxx*h));\n}\nvec3 paint(vec2 uv,vec2 p){\n yaw=time;\n float r=length(p);\n vec3 bg=paper-.069*c1*bell((p.y-u_radius*.97)/.028)*bell(p.x/.222);\n if(r>u_radius+u_depth*.69)return bg;\n vec3 eye=vec3(p,.91),v=vec3(0.,0.,-1.),hit;\n float dist=.01;\n bool reached=false;\n for(int k=0;k<65;k++){\n   hit=eye+dist*v;\n   float f=shape(hit);\n   dist+=max(f,.00017);\n   if(f<.00028){reached=true;break;}\n   if(dist>1.91)break;\n }\n if(!reached)return bg;\n vec3 N=normalOf(hit),q=local(hit);\n float a=atan(q.y,q.x),rad=length(q.xy),front=abs(local(N).z);\n float f=pow(1.-abs(N.z),3.);\n float finish=u_polish;\n vec3 reflection=reflect(v,N);\n reflection.xy=turn(.77)*reflection.xy;\n float inside=1.-ease(u_radius-u_band*.87,u_radius-u_band*.35,rad);\n float roll=1.-ease(.001,.0026,abs(rad-u_radius+u_band*.43))*front*.774;\n vec3 base=mix(c0,c2,.259*inside);\n float grain=hash(vec2(floor(a*174.),q.z*30.));\n vec3 m=studio(reflection,base,c1,finish)*(.81+.24*grain*(1.-finish));\n m=mix(m,base*.733,.512*inside)*mix(.639,1.,ease(-1.,1.,sin(a-.2)));\n m+=c1*f*.527;\n float band=abs(q.z)-u_depth*.319;\n float ledge=bell(band/.0031)*ease(.135,.775,1.-front)*(1.-inside);\n m=mix(m,c2,.782*ledge);\n float stripe=bell((rad-u_radius+u_band*.71)/.0017)*front*.394;\n m+=c1*stripe;\n m*=.55+.45*roll;\n return m;\n}",{...o,scale:1,strength:1},fallback)
    return (w,h,t,dt,ratio)=>{
     const W=min(w,h),angle=clamp(o.pose+o.tilt*sin(t*2.16),-82,82)*rad
     const outer=o.radius,inner=o.radius-o.band
     const fs=o.size*W
     const A=width(o.value,fs,o.weight,face,-.043)+width(' '+o.unit,fs*.52,o.weight,face,-.01)
     const B=width(o.label,fs*.379,460,smallFace,0)
     let available=sqrt(max(0,inner**2-(.821*o.size)**2))*abs(cos(angle))*2-o.depth*abs(sin(angle))
     let area=inner*1.082,x=w*.5,y=h*.5,footerHeight=h*.5-W*outer
     if(image?.naturalWidth){
       rect(0,0,w,h,paper)
       const holeW=min(o.holeWidth,2*o.holeX,2-2*o.holeX),holeH=min(o.holeHeight,2*o.holeY,2-2*o.holeY)
       let fit=min(w/image.naturalWidth,h/image.naturalHeight)*.915
       const inside=min(image.naturalWidth*fit*holeW*o.safety/max(1,A,B),image.naturalHeight*fit*holeH/(fs*1.68))
       if(inside<.489){
          const room=min(h*.15,max(30,fs*.94))
          fit=min(fit,(h-2*room)/image.naturalHeight)
       }
       const iw=image.naturalWidth*fit,ih=image.naturalHeight*fit
       show(image,x-iw*.5,y-ih*.5,iw,ih,'contain')
       available=iw/W*holeW;area=ih/W*holeH;footerHeight=(h-ih)*.5
       x+=(o.holeX-.5)*iw;y+=(o.holeY-.5)*ih
     }else drawBand(w,h,angle,dt,ratio)
     let q=min(1,W*max(0,available)*o.safety/max(1,A,B),W*area/(fs*1.68))
     const fade=min(1,abs(q-.489)*18)
     if(q<.489){
        x=w*.5;y=h-footerHeight*.482
        reading.style.flexDirection='row'
        reading.style.gap='.394em'
        caption.style.fontSize='.526em'
        q=min(.672,footerHeight*.673/fs,w*.75/max(1,A+B*(.526/.379)+fs*.47))
     }else{
        reading.style.flexDirection='column'
        reading.style.gap='0'
        caption.style.fontSize='.379em'
     }
     reading.style.opacity=String(reduced||!speed()||image?1:fade)
     reading.style.left=x+'px';reading.style.top=y+'px'
     reading.style.fontSize=max(fs*q,1)+'px'
    }
  }
}
