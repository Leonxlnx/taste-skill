// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "seed": 170,
  "grain": 0.047,
  "scale": 1.079,
  "strength": 1,
  "speed": 0,
  "label": "Twist a chain of glass and graphite links",
  "paper": "#8796a7",
  "colors": [
    "#fff1c8",
    "#0a0d11",
    "#fcfdff",
    "#05070e"
  ],
  "links": 5,
  "angle": 5,
  "bend": 41,
  "rotation": 32,
  "opening": 0.137,
  "straight": 0.154,
  "thickness": 0.216,
  "bevel": 0.59,
  "absorption": 0.39,
  "index": 1.518,
  "reflection": 0.96,
  "softbox": -18,
  "tension": 0.97,
  "focusX": 0.54,
  "focusY": 0.412,
  "glassCenter": true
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
// Share one scratch context between simultaneous instances. The host retains its own 2D result.
function fragment(env,source,options,drawFallback){
  const {win,doc,ctx,dispose,on,request,quality,plate}=env
  const color=colors(options,defaults)
  const light=c=>{const [r,g,b]=rgb(c);return .22*r+.68*g+.1*b>=151}
  const invert=false
  const rgb3=c=>rgb(c).map(n=>invert?1-n/255:n/255)
  const numeric=Object.keys(options).filter(k=>typeof options[k]==='number'||typeof options[k]==='boolean')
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
  const vertex='#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);gl_Position=vec4(v*2.-1.,0.,1.);}'
  if(env.progressive){
    const floats=Object.fromEntries(numeric.map(k=>['u_'+k,k==='seed'?Number(options[k])%16123:Number(options[k])]))
    const vectors={paper:rgb3(options.paper)}
    for(let i=0;i<6;i++)vectors['c'+i]=rgb3(color(i))
    const direct=()=>fragment({...env,progressive:null},source,options,drawFallback)
    return env.progressive(env,options,drawFallback,{vertex,fs,floats,vectors},direct)
  }
  const key=Symbol.for('atelier.offscreen.shader.1')
  let buffer=win[key]
  if(!buffer){
    const sheet=doc.createElement('canvas')
    const gl=sheet.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'})
    if(!gl)return drawFallback
    buffer={sheet,gl,uses:0,cleanup:0}
    Object.defineProperty(win,key,{configurable:true,value:buffer})
  }
  win.clearTimeout(buffer.cleanup)
  buffer.uses++
  const {sheet,gl}=buffer
  let program=null,uniforms,texture=null,last=null,dim=""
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
    compile(gl.VERTEX_SHADER,vertex)
    compile(gl.FRAGMENT_SHADER,fs)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const loc=k=>gl.getUniformLocation(program,k)
    for(const k of numeric)gl.uniform1f(loc('u_'+k),k==='seed'?Number(options[k])%16123:Number(options[k]))
    gl.uniform3fv(loc('paper'),rgb3(options.paper))
    for(let i=0;i<6;i++)gl.uniform3fv(loc('c'+i),rgb3(color(i)))
    texture=gl.createTexture();last=null;dim=''
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.uniform1i(loc('plateImage'),0)
    uniforms={pressure:loc('activeTouch'),pointerX:loc("u_pointerX"),pointerY:loc("u_pointerY"),size:loc('res'),time:loc('time')}
  }
  on(sheet,'webglcontextlost',event=>{event.preventDefault();program=null;request()})
  on(sheet,'webglcontextrestored',()=>{program=null;request()})
  dispose(()=>{
    if(program)gl.deleteProgram(program)
    if(texture)gl.deleteTexture(texture)
    if(--buffer.uses===0)buffer.cleanup=win.setTimeout(()=>{
      if(buffer.uses===0&&win[key]===buffer){
        sheet.width=sheet.height=1
        gl.getExtension('WEBGL_lose_context')?.loseContext()
        delete win[key]
      }
    },850)
  })
  return (w,h,t,dt,ratio)=>{
    const image=plate(w,h)
    if(!image||gl.isContextLost())return drawFallback(w,h,t,dt,ratio)
    const r=min(ratio,sqrt((quality()||4000000)/(w*h)))
    const width=max(1,round(w*r)),height=max(1,round(h*r))
    if(sheet.width!==width||sheet.height!==height){
      sheet.width=width;sheet.height=height
    }
    if(!program)prepare()
    gl.viewport(0,0,width,height);gl.useProgram(program)
    gl.uniform2f(uniforms.size,width,height);gl.uniform1f(uniforms.time,t)
    if(uniforms.pointerX!==null)gl.uniform1f(uniforms.pointerX,options.pointerX)
    if(uniforms.pointerY!==null)gl.uniform1f(uniforms.pointerY,options.pointerY)
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture)
    const mark=image.width+'x'+image.height
    if(image!==last||dim!==mark){
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
      last=image;dim=mark
    }
    gl.uniform1f(uniforms.pressure,env.engaged())
    gl.drawArrays(gl.TRIANGLES,0,3)
    ctx.drawImage(sheet,0,0,w,h)
  }
}
// Opt in only for procedural shaders without an image plate. The worker
// receives the exact prism sources and uniforms, never the public options.
function progressivePrism(env,options,mesh,shader,direct){
  const {win,ctx,dispose,quality,request}=env
  const host=ctx.canvas.parentNode
  host.setAttribute('aria-busy','true')
  let worker,latest,sent,shown,sync,slot=0,watchdog=0,stopped=false,free=false
  function stop(){
    free=false
    win.clearTimeout(watchdog)
    if(slot)win.cancelAnimationFrame(slot)
    if(worker){worker.onmessage=worker.onerror=worker.onmessageerror=null;worker.terminate();worker=null}
    if(shown){shown.close();shown=null}
  }
  dispose(()=>{stopped=true;stop();host.removeAttribute('aria-busy')})
  function recover(){
    if(stopped)return
    stop()
    // Worker construction can fail under a restrictive worker-src policy.
    // Wait until the mesh has painted before falling back to regular prism.
    slot=win.requestAnimationFrame(()=>{
      slot=0
      if(stopped)return
      sync=direct()
      request()
    })
  }
  // Backpressure keeps at most one frame in flight and one current input.
  function send(){
    if(!free||!latest)return
    free=false;sent=latest
    worker.postMessage(sent.frame)
  }
  function start(){
    slot=0
    if(!win.Worker||!win.OffscreenCanvas)return recover()
    try{
      // The one-file HTML preview embeds the module as a data URL.
      // A raw module can start a second instance of itself. An application
      // bundle may not include a separate worker asset (e.g. bare esbuild).
      // Do not request a guessed index.mjs from the application's root.
      const here=import.meta.url
      const workerURL=here.startsWith('data:') ? here : new URL('./index.mjs',import.meta.url).href
      if(!here.startsWith('data:') && !here.split(/[?#]/)[0].endsWith('/index.mjs')
          && workerURL===new URL('.',here).href+'index.mjs')return recover()
      worker=new win.Worker(workerURL,{type:'module',name:'atelier-procedural-prism'})
      worker.onerror=event=>{event.preventDefault();recover()}
      worker.onmessageerror=recover
      // A module loader can succeed without actually running the worker.
      watchdog=win.setTimeout(recover,30000)
      worker.onmessage=({data})=>{
        if(!data)return recover()
        free=true
        if(data!==true){
          if(sent.frame[0]===latest.frame[0]&&sent.frame[1]===latest.frame[1]){
            win.clearTimeout(watchdog)
            shown?.close();shown=data
            ctx.drawImage(shown,0,0,latest.w,latest.h)
            host.removeAttribute('aria-busy')
          }else data.close()
          if(sent===latest)return
        }
        send()
      }
      worker.postMessage(shader)
    }catch{recover()}
  }
  slot=win.requestAnimationFrame(start)
  return (w,h,t,dt,ratio)=>{
    if(sync){
      try{return sync(w,h,t,dt,ratio)}
      finally{host.removeAttribute('aria-busy')}
    }
    const r=min(ratio,sqrt((quality()||4000000)/(w*h)))
    latest={w,h,frame:[max(1,round(w*r)),max(1,round(h*r)),t,options.pointerX,options.pointerY,env.engaged()]}
    send()
    if(shown&&shown.width===latest.frame[0]&&shown.height===latest.frame[1])ctx.drawImage(shown,0,0,w,h)
    else mesh(w,h,t,dt,ratio)
  }
}

function renderPrismThread(){
  let gl,program,canvas
  const location=name=>gl.getUniformLocation(program,name)
  async function init({vertex,fs,floats,vectors}){
    canvas=new OffscreenCanvas(1,1)
    gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'})
    if(!gl)throw Error('WebGL2 unavailable in worker')
    canvas.addEventListener('webglcontextlost',()=>self.postMessage(false))
    program=gl.createProgram()
    for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fs]]){
      const sh=gl.createShader(type)
      gl.shaderSource(sh,code);gl.compileShader(sh)
      gl.attachShader(program,sh);gl.deleteShader(sh)
    }
    const parallel=gl.getExtension('KHR_parallel_shader_compile')
    gl.linkProgram(program)
    if(parallel){
      while(!gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR)){
        if(gl.isContextLost())throw Error('WebGL context lost')
        await new Promise(resolve=>setTimeout(resolve,30))
      }
    }
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    for(const [name,value] of Object.entries(floats))gl.uniform1f(location(name),value)
    for(const [name,value] of Object.entries(vectors))gl.uniform3fv(location(name),value)
  }
  self.onmessage=async({data})=>{
    try{
      if(!gl){await init(data);self.postMessage(true);return}
      const [width,height,t,x,y,pressure]=data
      if(canvas.width!==width||canvas.height!==height){
        canvas.width=width;canvas.height=height
      }
      gl.viewport(0,0,width,height)
      gl.uniform2f(location('res'),width,height)
      gl.uniform1f(location('time'),t)
      gl.uniform1f(location('u_pointerX'),x)
      gl.uniform1f(location('u_pointerY'),y)
      gl.uniform1f(location('activeTouch'),pressure)
      gl.drawArrays(gl.TRIANGLES,0,3)
      const image=canvas.transferToImageBitmap()
      self.postMessage(image,[image])
    }catch{self.postMessage(false)}
  }
}
if(typeof DedicatedWorkerGlobalScope!=='undefined'&&self instanceof DedicatedWorkerGlobalScope&&self.name==='atelier-procedural-prism')renderPrismThread()

export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.39,1.76,0.005],"strength":[0.08,1.7,0.01],"speed":[0,1,0.01],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"links":[1,7,1],"bend":[-41,41,1],"rotation":[-15,95,1],"opening":[0.095,0.21,0.001],"straight":[0.069,0.36,0.001],"thickness":[0.134,0.25,0.001],"bevel":[0.4,0.78,0.01],"absorption":[0,1.8,0.01],"index":[1.08,1.92,0.005],"reflection":[0.15,1.5,0.01],"softbox":[-120,120,1],"tension":[0.52,1,0.005],"focusX":[0.12,0.88,0.001],"focusY":[0.12,0.88,0.001]}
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
  const host=element('div',root,'view-alternating-solid-and-clear-links-under-tension')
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

    const sample=(()=>{const unit=element("canvas");unit.width=unit.height=1;return ()=>unit})()
    const program=`uniform highp sampler2D plateImage;
    uniform float activeTouch;
    vec4 photo(vec2 uv){return texture(plateImage,uv);}

    struct Loop{vec3 center;mat3 basis;};
    Loop links[7];
    int lowID,highID;
    float tube;
    float roundness;
    mat2 panel;
    vec3 rail(float a){return vec3(sin(a),cos(a),0.);}
    mat3 axes(float a,float b){
     vec3 U=vec3(cos(a)*cos(b),-sin(a)*cos(b),sin(b));
     vec3 V=rail(a);
     return mat3(U,V,cross(U,V));
    }
    void assemble(){
     int count=int(u_links+.5);
     lowID=3-(count-1)/2;
     highID=lowID+count;
     float bend=clamp(u_bend+(u_pointerY-.5)*53.+sin(time*.61)*1.8,-42.,42.);
     float yaw=(u_rotation+(u_pointerX-.5)*76.+sin(time*.7)*8.)*pi/180.;
     float a=(u_angle+.5*bend)*pi/180.;
     float b=(u_angle-.5*bend)*pi/180.;
     tube=u_opening*u_thickness;
     roundness=tube*u_bevel;
     float joint=u_straight+u_opening-tube*(1.212+.00019*bend*bend+(1.-u_tension)*.73);
     panel=turn(u_softbox*pi/180.);
     for(int i=0;i<7;i++){
       float k=float(i-3);
       bool odd=(i%2)==0;
       float t=i<3?a-.14*(a-b):(i>3?b:a);
       vec3 base=vec3(0);
       if(i<3)base=-joint*(rail(a)+(2.*abs(k)-1.)*rail(t));
       if(i>3)base=joint*(rail(a)+(2.*k-1.)*rail(t));
       links[i].center=base;
       links[i].basis=axes(t,yaw-(odd?.5*pi:0.));
     }
    }
    bool transparentLink(int i){return (i%2==1)==(u_glassCenter>.5);}
    float sdf(vec3 p,int i){
     vec3 v=(p-links[i].center)*links[i].basis;
     float ring=length(vec2(v.x,v.y-clamp(v.y,-u_straight,u_straight)))-u_opening;
     vec2 d=abs(vec2(ring,v.z))-tube*vec2(1.,.79)+roundness;
     return length(max(d,0.))+min(0.,max(d.x,d.y))-roundness;
    }
    vec3 normalOf(vec3 p,int i){
     vec3 v=(p-links[i].center)*links[i].basis;
     vec2 q=vec2(v.x,v.y-clamp(v.y,-u_straight,u_straight));
     vec2 s=vec2(length(q)-u_opening,v.z);
     vec2 d=abs(s)-tube*vec2(1.,.79)+roundness;
     vec2 n=(max(d.x,d.y)>0.?normalize(max(d,0.)):(d.x>d.y?vec2(1,0):vec2(0,1)))*sign(s);
     return normalize(links[i].basis*vec3(q/max(.00001,length(q))*n.x,n.y));
    }
    float scene(vec3 p,int skip,out int index){
     float nearD=4.;
     index=-1;
     for(int i=lowID;i<highID;i++){
       if(i==skip)continue;
       float d=sdf(p,i);
       if(d<nearD){nearD=d;index=i;}
     }
     return nearD;
    }
    float card(float u,float a,float b,float blur){
     return ease(a-blur,a+blur,u)*(1.-ease(b-blur,b+blur,u));
    }
    vec3 room(vec3 p,vec3 r){
     r.xy=panel*r.xy;
     float X=r.x+.38*p.x+.10*p.y;
     float Y=r.y+.14*p.x-.21*p.y;
     float top=card(Y-.19*X,-1.15,-.68,.083);
     float broad=card(X-.21*Y,-1.16,-.71,.045);
     float kicker=card(X+.23*Y,.51,.6,.019)*ease(-.84,-.23,Y);
     float strip=card(X+.075*Y,-.39,-.32,.014);
     float edge=card(Y-.28*X,.72,.81,.024);
     float glint=card(Y+.47*X,-.48,-.435,.016)*ease(-.86,-.07,X);
     vec3 ceiling=mix(c3,paper,.093+.124*r.z-.109*r.y);
     vec3 env=mix(ceiling,paper*.71+.28*vec3(.39,.45,.5),broad);
     env=mix(env,c2,top*.78);
     env=mix(env,c3,card(X+.22*Y,.095,.406,.036)*ease(.16,.84,r.z));
     env+=u_reflection*(c2*(1.31*kicker+.78*strip+.77*edge+glint)+.14*vec3(.79,.88,1.)*bell((Y+.44)/.19));
     return env;
    }
    vec3 ground(vec2 p){
     float light=.048*p.y-.066*p.x+.071*bell(length(p+vec2(.31,-.57))*1.36);
     return paper+vec3(light-.036,light-.018,light+.007);
    }
    float ao(vec3 p,int id){
     int hit;
     float d=scene(p,id,hit);
     return .48+.52*ease(0.,tube*3.1,d);
    }
    vec3 metal(vec3 p,vec3 N,vec3 D,int id){
     vec3 refl=room(p,reflect(D,N));
     float f=pow(1.-sat(dot(-D,N)),3.);
     float exposure=.41+.51*ease(.09,.69,dot(refl,vec3(.299,.587,.114)));
     vec3 surface=c1*(.17+.65*max(N.z,0.))+refl*exposure;
     surface=mix(surface,refl+.027,f*.89);
     return surface*ao(p,id);
    }
    vec3 through(vec3 p,vec3 D,int skip){
     if(D.z>-.24)return room(p,D);
     float reach=0.;
     int id=-1;vec3 q=p;bool hit=false;
     for(int step=0;step<21;step++){
       q=p+D*reach;
       float d=scene(q,skip,id);
       if(d<.00044&&id>=0){hit=true;break;}
       reach+=d;
       if(q.z<-.29||reach>.67)break;
     }
     if(hit)return metal(q,normalOf(q,id),D,id);
     return ground(p.xy+D.xy*.165)*(.76+.26*abs(D.z))+.037*bell((D.x-.36)*5.);
    }
    vec3 crystal(vec3 p,vec3 N,vec3 D,int id){
     vec3 ref=room(p,reflect(D,N));
     float F=.034+.966*pow(1.-sat(dot(-D,N)),4.45);
     vec3 V=refract(D,N,1./u_index);
     vec3 q=p+.00053*V;
     float lengthIn=0.;
     vec3 exitDir=V;
     float tir=0.;
     for(int pass=0;pass<3;pass++){
       for(int step=0;step<22;step++){
         float d=-sdf(q,id);
         if(d<.00011)break;
         lengthIn+=d;
         q+=V*max(.00012,d);
       }
       vec3 n=normalOf(q,id);
       exitDir=refract(V,-n,u_index);
       if(dot(exitDir,exitDir)>.1)break;
       V=reflect(V,n);
       q+=V*.00095;
       tir+=1.;
     }
     vec3 transmitted=dot(exitDir,exitDir)<.1?room(q,V):through(q+exitDir*.001,exitDir,id);
     vec3 filterColor=exp(-(1.-c0)*u_absorption*(lengthIn/max(.001,tube)+.13));
     vec3 edge=mix(transmitted,c3,sat(tir*.314))*filterColor;
     edge+=filterColor*c2*.041*bell((dot(-D,N)-.63)/.18);
     return (mix(edge,ref,F)+.102*ref*ref*u_reflection)*ao(p,id);
    }
    vec3 traceLink(vec2 xy){
     vec2 p=xy-(vec2(u_focusX,u_focusY)-.5)*res/min(res.x,res.y)/u_scale;
     vec3 dir=normalize(vec3(p,-4.42));
     vec3 org=vec3(0.,0.,4.42);
     float k=3.98/(-dir.z);
     // Keep material shading outside the march so it is evaluated only at the final hit.
     int id=-1;vec3 q=org;bool hit=false;
     for(int j=0;j<68;j++){
       q=org+dir*k;
       float d=scene(q,-1,id);
       if(d<.00021&&id>=0){hit=true;break;}
       k+=d;
       if(q.z<-.32)break;
     }
     if(!hit)return ground(p);
     vec3 N=normalOf(q,id);
     return transparentLink(id)?crystal(q,N,dir,id):metal(q,N,dir,id);
    }
    vec3 paint(vec2 uv,vec2 xy){
     assemble();
     int samples=res.x*res.y>1500000.?1:4;
     vec2 s=vec2(.352,.126)/(min(res.x,res.y)*u_scale);
     vec3 sum=vec3(0);
     for(int i=0;i<samples;i++){
       sum+=traceLink(xy+(samples==1?vec2(0):s));
       s=vec2(-s.y,s.x);
     }
     return sum/float(samples);
    }
    `
    const fallback=()=>{

    // A bevelled swept mesh with a software depth buffer keeps the loops joined
    // in browsers without WebGL2. The glass uses screen-space transmission.
    const soft=element('canvas'),out=soft.getContext('2d')
    const sphere=o.opening,stem=o.straight
    const thick=sphere*o.thickness,facet=thick*o.bevel
    const corners=[]
    for(let quadrant=0;quadrant<4;quadrant++){
     const sx=quadrant===0||quadrant===3?1:-1,sy=quadrant<2?1:-1
     for(let i=0;i<=6;i++){
       const a=(quadrant+i/6)*PI*.5
       corners.push([sx*(thick-facet)+cos(a)*facet,sy*(thick*.79-facet)+sin(a)*facet,cos(a),sin(a)])
     }
    }
    const loop=[]
    for(let sign of [-1,1]){
     for(let i=0;i<=52;i++){
       const a=((sign<0?-1:0)+i/52)*PI
       loop.push([cos(a),sin(a),stem*sign])
     }
    }
    const tones=range(4,i=>rgb(c(i))),base=rgb(paper)
    let width=0,height=0,depth,normal,material,paint,metal
    function allocate(W,H){
     if(width===W&&height===H)return
     width=soft.width=W;height=soft.height=H
     depth=new Float32Array(W*H)
     normal=new Float32Array(W*H*3)
     material=new Uint8Array(W*H)
     metal=new Uint8Array(W*H)
     paint=out.createImageData(W,H)
    }
    function triangle(a,b,c,kind){
     const xa=a[0],ya=a[1],xb=b[0]-xa,yb=b[1]-ya,xc=c[0]-xa,yc=c[1]-ya
     const denom=xb*yc-yb*xc
     if(abs(denom)<.000001)return
     const l=max(0,floor(min(xa,b[0],c[0]))),r=min(width-1,ceil(max(xa,b[0],c[0])))
     const lo=max(0,floor(min(ya,b[1],c[1]))),hi=min(height-1,ceil(max(ya,b[1],c[1])))
     for(let y=lo;y<=hi;y++)for(let x=l;x<=r;x++){
       const X=x+.5-xa,Y=y+.5-ya
       const beta=(X*yc-Y*xc)/denom,gamma=(Y*xb-X*yb)/denom
       if(beta<-.00001||gamma<-.00001||beta+gamma>1.00001)continue
       const p=y*width+x,alpha=1-beta-gamma
       const z=a[2]*alpha+b[2]*beta+c[2]*gamma
       if(kind===1)metal[p]=1
       if(z<=depth[p])continue
       depth[p]=z;material[p]=kind
       const i=p*3
       normal[i]=a[3]*alpha+b[3]*beta+c[3]*gamma
       normal[i+1]=a[4]*alpha+b[4]*beta+c[4]*gamma
       normal[i+2]=a[5]*alpha+b[5]*beta+c[5]*gamma
     }
    }
    function project(index,unit,t){
     const bend=clamp(o.bend+(o.pointerY-.5)*53+sin(t*.61)*1.8,-42,42)
     const a=(o.angle+bend*.5)*rad,b=(o.angle-bend*.5)*rad
     const joint=stem+sphere-thick*(1.212+.00019*bend*bend+(1-o.tension)*.73)
     const k=index-floor((o.links-1)/2),odd=abs(k%2)===1
     const angle=k<0?a-(a-b)*.14:k>0?b:a
     const phi=(o.rotation+(o.pointerX-.5)*76+sin(t*.7)*8)*rad-(odd?PI*.5:0)
     const shift=joint*Math.sign(k),d=2*abs(k)-1
     const X=(sin(a)+d*sin(angle))*shift,Y=(cos(a)+d*cos(angle))*shift
     const ca=cos(angle),sa=sin(angle),ct=cos(phi),st=sin(phi)
     const kind=odd!==o.glassCenter?2:1
     let last,first
     for(let i=0;i<=loop.length;i++){
       let row
       if(i===loop.length)row=first
       else{
         const [u,v,offset]=loop[i]
         row=corners.map(([s,z,r,h])=>{
           const x=u*(sphere+s),y=v*(sphere+s)+offset
           const side=x*ct-z*st,Z=x*st+z*ct
           const perspective=unit*4.42/(4.42-Z)
           const rx=u*r*ct-h*st,ry=v*r
           return [width*o.focusX+(X+ca*side+sa*y)*perspective,
             height*o.focusY+(Y-sa*side+ca*y)*perspective,Z,
             ca*rx+sa*ry,-sa*rx+ca*ry,u*r*st+h*ct]
         })
       }
       if(!last)first=row
       else for(let j=0;j<row.length;j++){
         const next=(j+1)%row.length
         triangle(last[j],row[j],row[next],kind)
         triangle(last[j],row[next],last[next],kind)
       }
       last=row
     }
    }
    function shade(unit){
     const C=cos(o.softbox*rad),S=sin(o.softbox*rad)
     const card=(x,a,b,d)=>smooth(a-d,a+d,x)*(1-smooth(b-d,b+d,x))
     const p=paint.data
     for(let y=0;y<height;y++)for(let x=0;x<width;x++){
       const i=y*width+x,kind=material[i],pos=i*4
       const X=(x+.5-width*o.focusX)/unit,Y=(y+.5-height*o.focusY)/unit
       const ground=.048*Y-.066*X+.071*exp(-1.85*((X+.31)**2+(Y+.57)**2))
       p[pos+3]=255
       p[pos]=base[0]+255*(ground-.036)
       p[pos+1]=base[1]+255*(ground-.018)
       p[pos+2]=base[2]+255*(ground+.007)
       if(!kind)continue
       const a=i*3, nx=normal[a],ny=normal[a+1],nz=normal[a+2]
       const q=1/sqrt(max(.0000001,nx*nx+ny*ny+nz*nz))
       const view=1/sqrt(X*X+Y*Y+4.42**2)
       const f=clamp((4.42*nz-X*nx-Y*ny)*q*view)
       const rx=X*view+2*f*q*nx,ry=Y*view+2*f*q*ny,rz=-4.42*view+2*f*q*nz
       const u=rx*C-ry*S+.38*X+.1*Y,v=rx*S+ry*C+.14*X-.21*Y
       const top=card(v-.19*u,-1.15,-.68,.083)
       const broad=card(u-.21*v,-1.16,-.71,.045)
       const glint=card(u+.23*v,.51,.6,.019)*smooth(-.84,-.23,v)
       const strip=card(u+.075*v,-.39,-.32,.014)
       const edge=card(v-.28*u,.72,.81,.024)
       const glint2=card(v+.47*u,-.48,-.435,.016)*smooth(-.86,-.07,u)
       const k=o.reflection*(1.31*glint+.78*strip+.77*edge+glint2)
       const blocker=card(u+.22*v,.095,.406,.036)*smooth(.16,.84,rz)
       const fresnel=pow(1-f,3)
       const contour=smooth(.74,.08,f)
       const vx=clamp(x+round(nx*unit*thick*.64),0,width-1)
       const vy=clamp(y+round(ny*unit*thick*.64),0,height-1)
       const transmitted=metal[vy*width+vx]
       for(let c=0;c<3;c++){
         const sky=p[pos+c]
         let env=lerp(tones[3][c],base[c],.093+.124*rz-.109*ry)
         env=lerp(env,base[c]*.83,broad)
         env=lerp(env,tones[2][c],top*.78)
         env=lerp(env,tones[3][c],blocker)
         env+=k*tones[2][c]+34*exp(-((v+.44)**2)/.036)
         let color
         if(kind===1){
           const metal=tones[1][c]*(.17+.65*max(nz,0))+env*(.41+.51*smooth(22,176,env))
           color=lerp(metal,env+6,fresnel*.89)
         }else{
           const tint=exp(-(1-tones[0][c]/255)*o.absorption*(1.63+contour*o.index))
           const optical=lerp(transmitted?tones[1][c]:sky*1.04,tones[3][c],contour*.8)
           color=lerp(tint*optical,env,.043+fresnel*.947)+env*env*.000398*o.reflection
         }
         p[pos+c]=lerp(base[c],color,o.strength)
       }
     }
     out.putImageData(paint,0,0)
    }
    return(w,h,t,dt,ratio)=>{
     const resolution=min(1.7*max(1,ratio),sqrt((speed()?238000:715000)/(w*h)))
     allocate(max(1,round(w*resolution)),max(1,round(h*resolution)))
     const unit=min(width,height)*o.scale
     depth.fill(-1e8);material.fill(0);metal.fill(0)
     for(let i=0;i<o.links;i++)project(i,unit,t)
     shade(unit)
     ctx.imageSmoothingQuality='high';ctx.drawImage(soft,0,0,w,h)
     dither(ctx,w,h,o.grain,o.seed)
    }

    }
    const drawImage=fragment({progressive:progressivePrism,win,doc,ctx,dispose,on,request,plate:sample,engaged:()=>pressure,quality:()=>speed()?825000:0},program,o,fallback())
    return(w,h,t,dt,ratio)=>{
     const [x,y]=follow(dt)
     o.pointerX=x;o.pointerY=y
     drawImage(w,h,t,dt,ratio)
    }
  }
}
