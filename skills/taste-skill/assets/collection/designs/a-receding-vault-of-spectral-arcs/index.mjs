// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#130d28",
  "colors": [
    "#261f77",
    "#557bec",
    "#6ad6b8",
    "#fff38a",
    "#e4975b",
    "#daebf9"
  ],
  "arches": 8,
  "drift": 0.79,
  "aspect": 1.55,
  "centerX": 0.51,
  "centerY": 0.836,
  "thickness": 0.31,
  "power": 2.31,
  "scatter": 0.61,
  "phase": 0.24,
  "angle": 0,
  "seed": 615,
  "grain": 0.21,
  "scale": 1.15,
  "speed": 0.43,
  "strength": 1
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
// CPU path for browsers without WebGL2. Use fewer samples while in motion.
function sampleImage(source,opts,ctx,pixel){
  const tile=ctx.canvas.ownerDocument.createElement('canvas'),s=tile.getContext('2d')
  const col=colors(opts,defaults),swatches=range(6,i=>rgb(col(i))),base=rgb(opts.paper)
  const ink=(i,j,t)=>{const a=i<0?base:swatches[i],b=j<0?base:swatches[j];return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]}
  const sample=pixel(ink,swatches,base)
  return(w,h,t)=>{
    const mul=min(1.5,sqrt((source()?62500:320000)/(w*h))),nx=round(w*mul)||1,ny=round(h*mul)||1
    if(tile.width!==nx||tile.height!==ny){tile.width=nx;tile.height=ny}
    const pic=s.createImageData(nx,ny),d=pic.data,z=min(nx,ny)*opts.scale
    let at=0
    for(let i=0;i<ny;i++)for(let j=0;j<nx;j++){
      const c=sample((j+.5-nx/2)/z,(i+.5-ny/2)/z,t,(j+.5)/nx,(i+.5)/ny)
      for(let k=0;k<3;k++)d[at++]=lerp(base[k],c[k],opts.strength)
      d[at++]=255
    }
    s.putImageData(pic,0,0)
    ctx.drawImage(tile,0,0,w,h)
    dither(ctx,w,h,opts.grain,opts.seed)
  }
}
function noise(seed){
  const samples=new Float32Array(65536),pick=random(seed)
  for(let i=0;i<samples.length;i++)samples[i]=pick()
  const at=(x,y)=>samples[((y&255)<<8)+(x&255)]
  return (x,y)=>{
    const i=floor(x),j=floor(y),u=x-i,v=y-j
    const a=u*u*(3-2*u),b=v*v*(3-2*v)
    return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b)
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

// atelier worker begins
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

function installShaderWorker(){
  // Created only when explicitly requested. Jobs carry numbers, colours and shader source.
  let surface, painter, gl
  self.onmessage = ({data:{recipe,view}}) => {
    try {
      if(recipe){
        surface=new OffscreenCanvas(view.width,view.height)
        gl=surface.getContext('webgl2',recipe.context)
        if(!gl)throw Error('WebGL2 unavailable')
        painter=shaderPainter(gl,recipe)
      }
      if(surface.width!==view.width)surface.width=view.width
      if(surface.height!==view.height)surface.height=view.height
      painter.render(view)
      if(gl.isContextLost())throw Error('Context lost')
      const frame=surface.transferToImageBitmap()
      self.postMessage(frame,[frame])
    }catch(error){
      self.postMessage({error:String(error)})
      self.close()
    }
  }
}
// atelier worker ends
// A module worker loads this same standalone file, also under script-src 'self'.
if(typeof DedicatedWorkerGlobalScope!=='undefined'&&globalThis instanceof DedicatedWorkerGlobalScope&&
   globalThis.name==='Atelier graphics')installShaderWorker()
// Optional, for a single expensive background. The active job never queues stale frames.
function threadedFragment(env,recipe,size,drawFallback){
  const {win,doc,ctx,dispose,request}=env
  let worker,frame,submitted,still,ended=false,failed=false
  const stop=()=>{
    worker?.terminate()
    worker=null
    frame?.close()
    frame=null
    still=null
  }
  dispose(()=>{ended=true;stop()})
  function fallBack(){
    if(ended||failed)return
    failed=true
    env.freeze?.()
    stop()
    request()
  }
  function launch(){
    if(!win.Worker||!win.OffscreenCanvas||!win.ImageBitmap)return false
    try{
      worker=new win.Worker(import.meta.url,{type:'module',name:'Atelier graphics'})
      worker.onerror=error=>{error.preventDefault();fallBack()}
      worker.onmessageerror=fallBack
      worker.onmessage=({data})=>{
        if(!data||data.error)return fallBack()
        if(ended||failed){data.close();return}
        frame?.close()
        frame=data
        busy=false
        request()
      }
      return true
    }catch{stop();return false}
  }
  let busy=false
  failed=!launch()
  if(failed)env.freeze?.()
  return (w,h,t,dt,ratio)=>{
    if(failed){
      // Never repeatedly sample a shader on the UI thread during playback.
      const canvas=ctx.canvas
      if(!still||still.width!==canvas.width||still.height!==canvas.height){
        drawFallback(w,h,0,0,ratio)
        still=doc.createElement('canvas')
        still.width=canvas.width;still.height=canvas.height
        still.getContext('2d').drawImage(canvas,0,0)
      }else ctx.drawImage(still,0,0,w,h)
      return
    }
    if(frame)ctx.drawImage(frame,0,0,w,h)
    if(busy)return
    const view=size(w,h,t,ratio)
    if(submitted&&view.width===submitted.width&&view.height===submitted.height&&
      view.t===submitted.t&&view.x===submitted.x&&view.y===submitted.y)return
    try{
      busy=true
      worker.postMessage({view,recipe:submitted?null:recipe})
      submitted=view
    }catch{fallBack()}
  }
}

export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"arches":[3,17,1],"drift":[0.48,0.91,0.01],"aspect":[0.71,2.4,0.01],"centerX":[0,1,0.005],"centerY":[0,1.3,0.005],"thickness":[0.06,0.65,0.005],"power":[1.4,4,0.01],"scatter":[0,1.54,0.01],"phase":[0,1,0.005]}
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
  const host=element('div',root,'view-a-receding-vault-of-spectral-arcs')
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
    const program=`vec3 paint(vec2 uv,vec2 p){
     vec2 v=turn(-u_angle*pi/180.)*((uv-vec2(u_centerX,u_centerY))*res/min(res.x,res.y)/u_scale);
     float phi=fract(time*.67+u_phase);
     v.x/=u_aspect;
     float rho=pow(pow(abs(v.x),u_power)+pow(abs(v.y),u_power),1./u_power);
     float brightness=sat(-v.y/(rho+.001));
     vec3 tint=paper;
     for(int k=17;k>=0;k--){
       if(float(k)>u_arches)continue;
       float i=float(k)+1.-phi;
       float z=1.28*pow(u_drift,i-1.);
       if(z*min(res.y,res.x)<2.||rho>z*1.72||rho<z*.43)continue;
       float ramp=(rho-z)/(z*u_thickness);
       float lum=bell(ramp*1.53)*.54;
       float strength=ease(.03,.94,brightness)*ease(0.,1.4,i)*ease(u_arches+1.,u_arches-.8,i);
       float warp=.041*sin(i*.88+time*.67*pi*.5+u_seed+v.x*3.1);
       float a=ramp+warp;
       vec3 tint0=mix(c0,c1,ease(-.77,-.32,a));
       tint0=mix(tint0,c2,ease(-.42,-.19,a));
       tint0=mix(tint0,c3,ease(-.19,-.068,a));
       tint0=mix(tint0,c4,ease(-.04,.088,a));
       tint0=mix(tint0,c5,ease(.083,.29,a));
       tint0=mix(tint0,c0,ease(.32,.68,a));
       float shadow=bell((a-.08)*16.);
       vec3 outc=tint0*(1.-shadow*.94)+c1*u_scatter*lum;
       tint=mix(tint,outc,sat((.14*lum+.976*bell(a*2.15))*strength));
     }
     return tint;
    }`
    const fallback=()=>{
    return sampleImage(()=>o.threaded||speed(),o,ctx,(ink,pal,base)=>{
    const c=cos(o.angle*rad),s=sin(o.angle*rad)
    return(x,y,t,u,v)=>{
     const a=(u-o.centerX)*w/min(w,h)/o.scale,b=(v-o.centerY)*h/min(w,h)/o.scale
     const p=(a*c+b*s)/o.aspect,q=b*c-a*s,r=(abs(p)**o.power+abs(q)**o.power)**(1/o.power)
     const brightness=smooth(.03,.94,-q/(r+.001))
     const color=base.slice(),phi=fract(t*.67+o.phase)
     for(let k=o.arches;k>=0;k--){
      const i=k+1-phi,z=1.28*o.drift**(i-1),d=(r-z)/(z*o.thickness)+.041*sin(i*.88+t*.67*PI*.5+o.seed+p*3.1)
      if(abs(d)>1.24)continue
      const p1=clamp(.65+d)*4.999,h=ink(floor(p1),floor(p1)+1,fract(p1))
      const f=brightness*exp(-((d*2.15)**2))*smooth(0,1.4,i)*smooth(o.arches+1,o.arches-.8,i)
      for(let j=0;j<3;j++)color[j]=lerp(color[j],h[j]*(1-.93*exp(-(((d-.08)*16)**2)))+.18*pal[1][j]*o.scatter,f)
     }
     return color
    }
    })
    }
    let bars=null,frozen=false
    on(root,'arches:seek',({detail})=>{
     const next=detail?.bars
     if(!Number.isFinite(next)||next===bars||reduced||frozen)return
     bars=next
     request()
    })
    const render=fragment({win,doc,ctx,dispose,on,request,thread:threadedFragment,freeze:()=>{frozen=true},quality:()=>speed()||o.threaded||bars!==null?856000:0},program,o,fallback())
    return (w,h,t,dt,ratio)=>{
     const phase=reduced?0:bars===null?t:((bars%4)+4)%4/.67
     render(w,h,phase,dt,ratio)
    }
  }
}
