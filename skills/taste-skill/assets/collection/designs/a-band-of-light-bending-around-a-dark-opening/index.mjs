// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#07090c",
  "colors": [
    "#776454",
    "#376ec5",
    "#d89c71",
    "#e5eff6",
    "#fffdfa"
  ],
  "count": 27,
  "centerX": 0.54,
  "plane": 0.586,
  "opening": 0.29,
  "reach": 0.21,
  "aspect": 1.26,
  "bend": 0.39,
  "reflection": 0.52,
  "flare": 0.83,
  "grain": 0.11,
  "seed": 135,
  "scale": 1,
  "speed": 0.59,
  "image": "",
  "imageScale": 1,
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"count":[5,55,1],"centerX":[0,1,0.005],"plane":[0.14,0.91,0.005],"opening":[0.06,0.59,0.005],"reach":[0.05,0.47,0.005],"aspect":[0.37,2.1,0.005],"bend":[0.06,0.8,0.005],"reflection":[0,1,0.01],"flare":[0.23,1.7,0.01],"imageScale":[0.29,1.98,0.01]}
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
  const host=element('div',root,'view-a-band-of-light-bending-around-a-dark-opening')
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
     if(!src)return null
     if(images.has(src))return images.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     images.set(src,picture)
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
    const photo=load(o.image)
    let bounds
    // Read transparency once when the image has decoded. Keep the original pixels for drawing.
    function productBounds(img){
     const W=img.naturalWidth,H=img.naturalHeight,k=min(1,1024/max(W,H))
     const layer=element('canvas'),sw=layer.width=max(1,round(W*k)),sh=layer.height=max(1,round(H*k))
     try{
       const p=layer.getContext('2d',{willReadFrequently:true})
       p.drawImage(img,0,0,sw,sh)
       const data=p.getImageData(0,0,sw,sh).data
       let left=sw,right=0,top=sh,bottom=0
       for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
         if(data[(y*sw+x)*4+3]<12)continue
         left=min(left,x);right=max(right,x+1);top=min(top,y);bottom=max(bottom,y+1)
       }
       if(right>left&&bottom>top)return [left*W/sw,top*H/sh,(right-left)*W/sw,(bottom-top)*H/sh]
     }catch{}finally{layer.width=layer.height=1}
     return [0,0,W,H]
    }

    const program=`vec3 paint(vec2 uv,vec2 p){
     vec2 v=(uv-vec2(u_centerX,u_plane))*res/min(res.x,res.y)/u_scale;
     v.x/=u_aspect;
     float y=abs(v.y);
     float r=length(vec2(v.x,y+.023));
     float h=ease(u_opening-u_bend*.38,u_opening+u_reach+.62*u_bend,abs(v.x));
     float d=mix(r,(u_opening+y*2.95),h)-u_opening;
     float pos=d/u_reach;
     float i=floor(pos*u_count);
     float x=(fract(pos*u_count)-.49);
     float freq=hash(vec2(i,u_seed));
     float shake=sin(4.63*v.x+2.7*pos+time*.89);
     float width=(.049+.23*freq)*u_flare;
     float e=bell(pos*1.57)*.57+.29*bell((pos-.61)*5.);
     float core=bell(x/width);
     float guard=ease(-.16,.037,pos)*ease(1.155,.73,pos);
     float bright=.38+.38*freq+.31*shake;
     float fade=v.y>0.?u_reflection*exp(-y*2.1):1.;
     vec3 tint=mix(c0,c3,.5+.28*shake);
     vec3 lines=c2*bell((x+.16)/width)+c1*bell((x-.17)/width);
     vec3 color=(tint*e*.84+lines*.43+c4*core*bright)*guard*fade;
     color+=c3*(.24*bell((pos-.09)/.17)+.18*e)*fade;
     color*=ease(u_opening*.93,u_opening+u_reach*.15,r);
     return paper+color;
    }`
    const fallback=()=>{
    return sampleImage(speed,o,ctx,(ink,pal,base)=>{
    const n=noise(o.seed)
    return(x,y,t,u,v)=>{
     const a=(u-o.centerX)*w/min(w,h)/o.aspect/o.scale,b=(v-o.plane)*h/min(w,h)/o.scale,r=hypot(a,abs(b)+.023)
     const s=smooth(o.opening-o.bend*.38,o.opening+o.reach+.62*o.bend,abs(a)),pos=(lerp(r,o.opening+abs(b)*2.95,s)-o.opening)/o.reach
     const z=pos*o.count,light=(.15+.12*sin(4.63*a+2.7*pos+t*.89)+.6*exp(-(((fract(z)-.49)/(.16*o.flare))**2)))*smooth(-.16,.037,pos)*smooth(1.155,.73,pos)
     const f=clamp(light*(b>0?o.reflection*exp(-b*2.1):1))
     return ink(-1,n(floor(z),1)>.56?3:2,f)
    }
    })
    }
    const render=fragment({win,doc,ctx,dispose,on,request,quality:()=>speed()?917000:0},program,o,fallback())
    return(w,h,t,dt,scale)=>{
     render(w,h,t,dt,scale)
     if(photo?.naturalWidth){
       const b=min(w*.79,min(w,h)*o.opening*o.aspect*2.85*o.scale)*o.imageScale
       const [sx,sy,sw,sh]=bounds??=productBounds(photo)
       const x=w*o.centerX,y=h*o.plane,k=min(b/sw,h*.62/sh,y*.94/sh)
       const W=sw*k,H=sh*k
       ctx.save();ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=min(w,h)*scale*.04
       ctx.drawImage(photo,sx,sy,sw,sh,x-W*.5,y-H,W,H)
       ctx.restore()
     }
    }
  }
}
