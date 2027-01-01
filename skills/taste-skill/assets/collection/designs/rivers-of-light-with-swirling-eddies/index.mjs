// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#100f0f",
  "colors": [
    "#7e5741",
    "#febb69",
    "#ffefbf",
    "#fffef4"
  ],
  "angle": -19,
  "strands": 86,
  "width": 0.48,
  "current": 0.84,
  "eddyX": 0.3,
  "eddyY": 0.41,
  "pointerX": 0.69,
  "pointerY": 0.51,
  "radius": 0.35,
  "rotation": 4.7,
  "flare": 0.64,
  "grain": 0.25,
  "speed": 0.67,
  "seed": 109,
  "scale": 1,
  "follow": true,
  "lag": 0.18,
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"strands":[18,146,1],"width":[0.08,0.88,0.01],"current":[0,1.8,0.01],"eddyX":[0,1,0.005],"eddyY":[0,1,0.005],"radius":[0.12,0.8,0.005],"rotation":[-7,7,0.01],"flare":[0.09,1.68,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01]}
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
  const host=element('div',root,'view-rivers-of-light-with-swirling-eddies')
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
    const program=`vec2 twist(vec2 p,vec2 c,float r,float a){
     vec2 v=p-c;
     return c+turn(a*bell(length(v)/r))*v;
    }
    vec3 paint(vec2 uv,vec2 p){
     vec2 aspect=res/min(res.x,res.y)/u_scale;
     vec2 a=(vec2(u_eddyX,u_eddyY)-.5)*aspect;
     vec2 b=(vec2(u_pointerX,u_pointerY)-.5)*aspect;
     float walk=time*u_current;
     float seed=mod(u_seed,279.)*.212;
     vec2 v=twist(p,b,u_radius,u_rotation*(1.+.147*sin(.79*walk+.41)));
     v=twist(v,a,u_radius*.83,-u_rotation*(.72+.21*cos(.86*walk+1.)));
     v=turn(-u_angle*pi/180.)*v;
     v.y-=.088*sin(4.7*v.x+walk*.84+seed)+.072*sin(5.5*v.x-walk*.29);
     float x=v.x;
     float z=v.y/u_width+.027*sin(13.*x-1.6*walk+seed+8.1*v.y);
     float j=z*u_strands;
     float idx=floor(j);
     float rv=hash(vec2(idx,u_seed));
     float y=fract(j)-.17-.66*rv;
     float deriv=max(.02,fwidth(j));
     float hot=bell(y/(.08+.38*deriv))*min(1.,.34/deriv);
     float light=hot*(.06+.94*pow(hash(vec2(idx+1.,u_seed)),3.));
     float l=bell((z-.16)*3.3)+.46*bell((z+.23)*7.3);
     float ripple=.5+.5*cos(30.*z+5.*sin(4.2*x+2.*z-walk)+seed);
     float track=x+.85*z+.21*sin(x*2.7-walk+z*2.8);
     float pulse=bell((track-.57*sin(.86*walk+.6))/(u_flare*.43));
     float bank=bell((length(p-b)-u_radius*.47)/(u_radius*.41));
     float bank2=bell((length(p-a)-u_radius*.46)/(u_radius*.36));
     float broad=bell(z*1.72)*(.14+.86*pulse)+.29*bank+.25*bank2;
     float halo=l*(.33+.67*ripple)*(.11+.74*bank+.89*bank2+1.3*pulse);
     vec3 base=paper+c0*.114*broad+c2*.09*(bank+bank2);
     vec3 color=mix(c1,c3,ease(.08,.51,halo));
     base+=color*(halo*.39+light*l*(.41+4.4*halo));
     base+=c0*bell((z-.57)*5.)*(.06+.28*light)*broad;
     return base;
    }`
    const fallback=()=>{
    return sampleImage(speed,o,ctx,(ink,pal,base)=>{
    const n=noise(o.seed),c=cos(o.angle*rad),s=sin(o.angle*rad)
    return (x,y,t)=>{
     const walk=t*o.current,k=min(w,h)*o.scale,seed=o.seed%279*.212
     let bank=0
     for(let i=0;i<2;i++){
       const x0=((i?o.eddyX:o.pointerX)-.5)*w/k,y0=((i?o.eddyY:o.pointerY)-.5)*h/k
       const u=x-x0,v=y-y0,d=hypot(u,v)/o.radius/(i?.83:1)
       const z=o.rotation*(i?-.72-.21*cos(.86*walk+1):1+.147*sin(.79*walk+.41))*exp(-d*d)
       x=x0+u*cos(z)-v*sin(z);y=y0+u*sin(z)+v*cos(z)
       bank+=exp(-(((d-.47)/.41)**2))
     }
     const a=x*c+y*s,b=(y*c-x*s-.088*sin(4.7*a+walk*.84+seed)-.072*sin(5.5*a-walk*.29))/o.width
     const hot=exp(-(((a+.85*b+.21*sin(a*2.7-walk+b*2.8)-.57*sin(.86*walk+.6))/(o.flare*.43))**2))
     const lines=b*o.strands
     const f=exp(-(((b-.16)*3.3)**2))+.46*exp(-(((b+.23)*7.3)**2))
     const l=clamp(bank*.14+f*(.1+.75*bank+1.3*hot)*(.24+.62*n(1,lines)+.14*cos(tau*lines)))*3.99
     return ink(floor(l)-1,floor(l),fract(l))
    }
    })
    }
    const render=fragment({win,doc,ctx,dispose,on,request,quality:()=>speed()?1190000:0},program,o,fallback())
    const startX=o.pointerX,startY=o.pointerY
    let tx=startX,ty=startY
    if(o.follow){
     on(host,'pointermove',ev=>{const [x,y]=point(ev);tx=clamp(x/w);ty=clamp(y/h);request()})
     on(host,'pointerleave',()=>{tx=startX;ty=startY;request()})
    }
    return (w,h,t,dt,scale)=>{
     const k=reduced||o.lag<.001?1:1-exp(-max(.01,dt)/o.lag)
     o.pointerX=lerp(o.pointerX,tx,k);o.pointerY=lerp(o.pointerY,ty,k)
     if(abs(tx-o.pointerX)+abs(ty-o.pointerY)>.0005)animate()
     render(w,h,t,dt,scale)
    }
  }
}
