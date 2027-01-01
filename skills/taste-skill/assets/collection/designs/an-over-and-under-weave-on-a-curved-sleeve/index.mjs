// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#b9b7b4",
  "colors": [
    "#391d11",
    "#9c421c",
    "#fa9940",
    "#f8dda0",
    "#321a15"
  ],
  "angle": 31,
  "radius": 0.288,
  "widen": 0.11,
  "curve": 0.213,
  "height": 0.503,
  "carriers": 14,
  "lay": 1.04,
  "strand": 0.86,
  "focusX": 0.569,
  "softness": 0.84,
  "grain": 0.21,
  "scale": 1,
  "seed": 173,
  "speed": 0.26,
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"radius":[0.094,0.41,0.002],"curve":[-0.61,0.61,0.005],"height":[0.03,0.96,0.005],"widen":[-0.36,0.36,0.01],"carriers":[6,31,1],"lay":[0.44,2.1,0.01],"strand":[0.45,0.99,0.01],"focusX":[0,1,0.005],"softness":[0.05,1.8,0.01]}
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
  const host=element('div',root,'view-an-over-and-under-weave-on-a-curved-sleeve')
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
     vec2 v=turn(-u_angle*pi/180.)*(p-vec2(0.,(u_height-.5)/u_scale));
     float shift=1.+v.x*u_widen;
     float size=u_radius*max(.38,shift);
     float h=(v.y-u_curve*(v.x*v.x-.18))/size;
     float blur=sat(pow(2.37*abs(u_focusX-uv.x),2.)*u_softness);
     float a=asin(clamp(h,-.999,.999));
     float core=cos(a);
     float A=(v.x+.36*u_curve*u_curve*v.x*v.x*v.x+.023*time)*u_carriers*u_lay/u_radius/pi;
     float B=a*u_carriers/pi;
     vec2 thread=vec2(A+B,A-B);
     vec2 f=fract(thread)-.5;
     float choice=mod(floor(thread.x)+floor(thread.y),2.);
     float top=mix(f.x,f.y,choice),bot=mix(f.y,f.x,choice);
     float w=u_strand*.5;
     float mask=ease(w+.047,w-.053,abs(top));
     float lower=ease(w+.046,w-.051,abs(bot));
     float s=mix(bot,top,mask)/w;
     float crown=sqrt(max(0.,1.-s*s));
     float line=sin(s*16.+.61*B)*.074;
     float tint=hash(vec2(floor(mix(thread.x,thread.y,choice)),u_seed));
     float light=ease(-.78,.85,core*.53-h*.91-.07*v.x);
     float lum=light*(.28+.51*crown+.18*s+.66*bell((s-.14)/.19)*bell((h+.26)/.41))+line+.09*tint;
     float front=max(mask,lower);
     lum*=mix(.53,1.,mask)*front;
     vec3 threadColor=mix(c0,c1,ease(.016,.44,lum));
     threadColor=mix(threadColor,c2,ease(.41,.89,lum));
     threadColor=mix(threadColor,c3,ease(.94,1.39,lum));
     threadColor=mix(c4,threadColor,front);
     float band=.073*cos(B*pi)+.059*cos(B*tau*.5-A*.52);
     vec3 blurColor=mix(c0,c2,light*.87+band);
     vec3 edge=mix(paper,paper*.71,sat((uv.y-.18)*.58));
     return mix(edge,mix(threadColor,blurColor,blur*.93),ease(1.+.15*blur, .985-.15*blur,abs(h)));
    }`
    const fallback=()=>{
    return sampleImage(speed,o,ctx,(ink,pal,base)=>{
    const c=cos(o.angle*rad),s=sin(o.angle*rad)
    return(x,y,t,u,v)=>{
     y-=(o.height-.5)/o.scale
     const z=c*x+s*y,h=(c*y-s*x-o.curve*(z*z-.18))/(o.radius*max(.38,1+z*o.widen)),b=clamp((2.37*abs(o.focusX-u))**2*o.softness)
     if(abs(h)>1+b*.15)return base
     const a=(z+.023*t)*o.carriers*o.lay/o.radius/PI,d=asin(clamp(h,-1,1))*o.carriers/PI
     const f=(fract(mod(floor(a+d)+floor(a-d),2)?a-d:a+d)-.5)*2/o.strand
     const l=smooth(-.78,.85,cos(d*PI/o.carriers)*.53-h*.91)
     const lum=2.999*clamp(lerp(l*(.23+.6*sqrt(max(0,1-f*f))+.18*f+.43*exp(-(((f-.14)/.19)**2))),l*.64,b))
     const col=ink(floor(lum),ceil(lum),fract(lum))
     return col.map((q,i)=>lerp(base[i],q,smooth(1+.15*b,.971-.15*b,abs(h))))
    }
    })
    }
    return fragment({win,doc,ctx,dispose,on,request,quality:()=>speed()?855000:0},program,o,fallback())
  }
}
