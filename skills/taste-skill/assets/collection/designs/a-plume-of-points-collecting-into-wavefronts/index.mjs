// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#11121d",
  "colors": [
    "#5e6574",
    "#9e9aba",
    "#f8d7a8",
    "#ffffff"
  ],
  "arcs": 4,
  "count": 20300,
  "curvature": 0.68,
  "spacing": 0.124,
  "focusX": 0.69,
  "focusY": 0.489,
  "spread": 0.032,
  "openSide": "left",
  "size": 1.38,
  "fade": 0.91,
  "angle": -11,
  "phase": 0.24,
  "seed": 148,
  "grain": 0.074,
  "speed": 0.61,
  "scale": 1.08,
  "strength": 1.14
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
function particles(doc,ctx,paper,cap=1200000){
 const tile=doc.createElement('canvas'),g=tile.getContext('2d')
 const bg=rgb(paper)
 let pixels,d,nx,ny,z,packed
 return {
  begin(w,h,ratio){
   z=min(ratio,sqrt(cap/(w*h)))
   const sw=max(1,round(w*z)),sh=max(1,round(h*z))
   if(sw!==nx||sh!==ny){
     nx=tile.width=sw;ny=tile.height=sh
     pixels=g.createImageData(nx,ny);d=pixels.data
     packed=new Uint32Array(d.buffer,d.byteOffset,d.length/4)
   }
   d[0]=bg[0];d[1]=bg[1];d[2]=bg[2];d[3]=255
   packed.fill(packed[0])
  },
  dot(x,y,r,ink,alpha){
   if(alpha<.001||r<.028)return
   x*=z;y*=z;r*=z
   let size=max(.55,r)
   if(x<-size||x>=nx+size||y<-size||y>=ny+size)return
   if(r<.55)alpha*=r/.55
   const x0=max(0,floor(x-size)),x1=min(nx-1,floor(x+size))
   const y0=max(0,floor(y-size)),y1=min(ny-1,floor(y+size))
   const dr=ink[0]-bg[0],dg=ink[1]-bg[1],db=ink[2]-bg[2]
   for(let i=y0;i<=y1;i++)for(let j=x0;j<=x1;j++){
     const dx=x-j-.5,dy=y-i-.5
     const w=alpha*clamp(size+.45-sqrt(dx*dx+dy*dy))
     if(!w)continue
     const k=(i*nx+j)*4
     d[k]+=w*dr;d[k+1]+=w*dg;d[k+2]+=w*db
   }
  },
  end(w,h){g.putImageData(pixels,0,0);ctx.drawImage(tile,0,0,w,h)}
 }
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
// A scratch surface shared among self-contained exports. The public canvas
// stays 2D so callers can crop it, include it in a print or composite over it.
function dotLayer(env,vertex,pixel,init){
 const {win,host,doc,request,dispose}=env
 const key=Symbol.for('atelier.point-plate.1')
 let service=win[key]
 if(!service){
   const tile=doc.createElement('canvas')
   const gl=tile.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'})
   if(!gl)return null
   const listeners=new Set()
   const lost=e=>{e.preventDefault();for(const fn of listeners)fn(false)}
   const restored=()=>{for(const fn of listeners)fn(true)}
   tile.addEventListener('webglcontextlost',lost)
   tile.addEventListener('webglcontextrestored',restored)
   service={gl,tile,listeners,lost,restored,timer:0}
   Object.defineProperty(win,key,{value:service,configurable:true})
 }
 const {gl,tile,listeners}=service
 win.clearTimeout(service.timer)
 let vao=null,program=null,uniforms={},disposeList=[],render=null
 function clear(){
   if(!gl.isContextLost()){
     for(const fn of disposeList)fn()
     if(vao)gl.deleteVertexArray(vao)
     if(program)gl.deleteProgram(program)
   }
   disposeList=[];vao=null;program=null;render=null;uniforms={}
   host.dataset.renderer='2d'
 }
 function prepare(){
   if(gl.isContextLost())return
   try{
     program=gl.createProgram()
     for(const [type,body] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,pixel]]){
       const shader=gl.createShader(type)
       gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+body)
       gl.compileShader(shader)
       gl.attachShader(program,shader)
       gl.deleteShader(shader)
     }
     gl.linkProgram(program)
     if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Missing particle program')
     gl.useProgram(program)
     vao=gl.createVertexArray()
     gl.bindVertexArray(vao)
     const loc=k=>uniforms[k]??=gl.getUniformLocation(program,k)
     const buffer=(values,usage=gl.STATIC_DRAW)=>{
        const id=gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER,id)
        gl.bufferData(gl.ARRAY_BUFFER,values,usage)
        disposeList.push(()=>gl.deleteBuffer(id))
        return id
     }
     render=init(gl,loc,buffer,fn=>disposeList.push(fn))
     gl.bindVertexArray(null)
     host.dataset.renderer='webgl2'
   }catch{clear()}
 }
 function change(up){clear();if(up)prepare();request()}
 listeners.add(change)
 dispose(()=>{
   clear();listeners.delete(change)
   if(!listeners.size)service.timer=win.setTimeout(()=>{
     if(listeners.size||win[key]!==service)return
     tile.removeEventListener('webglcontextlost',service.lost)
     tile.removeEventListener('webglcontextrestored',service.restored)
     gl.getExtension('WEBGL_lose_context')?.loseContext()
     delete win[key]
   },1800)
 })
 prepare()
 return (target,W,H,w,h,t,opacity,halo)=>{
   if(!render||gl.isContextLost())return false
   try{
     if(tile.width<W)tile.width=W
     if(tile.height<H)tile.height=H
     gl.viewport(0,0,W,H)
     gl.bindVertexArray(vao);gl.useProgram(program)
     gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
     gl.blendEquation(gl.FUNC_ADD)
     render(W,H,w,h,t)
     gl.bindVertexArray(null)
     const paint=()=>target.drawImage(tile,0,tile.height-H,W,H,0,0,w,h)
     if(opacity>0){
        target.save();target.globalAlpha=opacity;target.filter='blur('+halo+'px)'
        paint()
        target.restore()
     }
     paint()
     return !gl.isContextLost()
   }catch{
     clear()
     return false
   }
 }
}

// Match the canvas plate's signed tint. Mixed inks stay in the software
// compositor to preserve clamping order when accents cross the ground.
function pointCloud(env,paper,inks,source,bind){
 const bg=rgb(paper)
 const sign=inks.every(ink=>ink.every((v,i)=>v>=bg[i]))?1:inks.every(ink=>ink.every((v,i)=>v<=bg[i]))?-1:0
 if(!sign)return null
 const first=`
 layout(location=0) in vec4 geom;
 layout(location=1) in vec4 weight;
 layout(location=2) in vec3 tint;
 uniform vec4 view;
 uniform vec4 phase;
 out vec2 local;
 flat out vec4 signal;
 void place(vec2 center,float size,float opacity){
   vec2 px=center*view.w;
   float r=size*view.w;
   float extent=max(.55,r);
   vec2 v=vec2(gl_VertexID & 1,gl_VertexID >> 1)*2.-1.;
   local=v*(extent+.5);
   vec2 xy=(px+local)/view.xy;
   gl_Position=vec4(xy*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
   signal=vec4(tint*(opacity>=.001&&r>=.028?min(r/.55,1.)*opacity:0.),extent+.45);
 }
 `+source
 return dotLayer(env,first,`
   in vec2 local;
   flat in vec4 signal;
   out vec4 result;
   void main(){
     float weight=clamp(signal.a-length(local),0.,1.);
     result=vec4(signal.rgb*weight,1.);
   }
 `,(gl,loc,buffer)=>{
    const params=bind(gl,loc,buffer,bg)
    const length=params.count
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,i===2?3:4,gl.FLOAT,false,44,16*i)
      gl.vertexAttribDivisor(i,1)
    }
    return (W,H,w,h,t)=>{
      gl.clearColor(bg[0]/255,bg[1]/255,bg[2]/255,1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      if(sign===-1)gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT)
      gl.uniform4f(loc('view'),W,H,t,params.zoom)
      params.draw(w,h,t)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,length)
    }
 })
}
function clouds(env,options,inks,source,count,data,setup){
 let state
 const run=pointCloud(env,options.paper,inks,source,(gl,loc,buffer,bg)=>{
   const values=new Float32Array(count*11)
   data(values,bg)
   buffer(values)
   state={count,zoom:1,draw:setup(gl,loc)}
   return state
 })
 return (ctx,w,h,t,ratio)=>{
   if(!run||!state)return false
   const z=state.zoom=min(ratio,sqrt(1200000/(w*h)))
   return run(ctx,max(1,round(w*z)),max(1,round(h*z)),w,h,t)
 }
}

export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"arcs":[1,9,1],"count":[500,74000,1],"curvature":[0.025,1.6,0.01],"spacing":[0.025,0.28,0.001],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"spread":[0.002,0.175,0.001],"size":[0.5,2.4,0.01],"fade":[0,1,0.01],"phase":[0,1,0.005]}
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
  const host=element('div',root,'view-a-plume-of-points-collecting-into-wavefronts')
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
    const dye=colors(o,defaults),r=random(o.seed),pts=particles(doc,ctx,o.paper)
    const swatches=range(4,i=>rgb(dye(i)))
    const field=new Float64Array(9*o.count)
    const dir=o.openSide==='left'?1:-1,ct=cos(o.angle*rad),st=sin(o.angle*rad)
    for(let i=0;i<o.count;i++){
     const a=(r()-.5)*2.65,k=(i%o.arcs),q=r()**3.8,z=r()
     const v=sqrt(-2*log(.00001+r()))*sin(tau*r())
     const x=cos(a),y=sin(a),reach=pow(r(),4),phase=r()*tau,shine=r()
     const f=k/max(1,o.arcs-1),sp=v*(.18+q*7.1)*o.spread
     const b=i*9
     field[b]=-o.spacing*k-(1-x)*o.curvature*(.39+.29*f)+x*sp-.65*reach*q
     field[b+1]=y*(.398+.071*f)+sp*y
     field[b+2]=a*2.6+f*1.85
     field[b+3]=-a+f*2.3
     field[b+4]=phase;field[b+5]=q*.04;field[b+6]=.44+.26*z
     field[b+7]=clamp((1-.74*q)*(1-o.fade*.97*abs(a/1.35)**2)*(.09+.79*shine*shine))*o.strength
     field[b+8]=shine>.953?3:q>.48?0:k===0?2:1
    }
    const live=clouds({win,host,doc,request,dispose},o,swatches,`
     uniform vec4 front;
     uniform float direction;
     void main(){
       float a=phase.z;
       vec2 d=vec2(direction*(geom.x+.064*sin(a+geom.z)),geom.y+.041*cos(a+geom.w)+weight.y*sin(a+weight.x));
       vec2 p=front.xy+mat2(front.zw,-front.w,front.z)*d;
       place(p,(weight.z+.21*sin(weight.x+view.z*.9))*phase.w,weight.w);
     }
    `,o.count,(points,bg)=>{
     for(let i=0,k=0;i<field.length;i+=9,k+=11){
       for(let j=0;j<8;j++)points[k+j]=field[i+j]
       const ink=swatches[field[i+8]]
       for(let j=0;j<3;j++)points[k+8+j]=abs(ink[j]-bg[j])/255
     }
    },(gl,loc)=>{
     gl.uniform1f(loc('direction'),dir)
     return (w,h,t)=>{
       const u=min(w,h)*o.scale
       gl.uniform4f(loc('front'),w*o.focusX,h*o.focusY,ct*u,st*u)
       gl.uniform4f(loc('phase'),0,0,t*.63+tau*o.phase,o.size)
     }
    })
    return(w,h,t,dt,ratio)=>{
     if(!live(ctx,w,h,t,ratio)){
       const u=min(w,h)*o.scale,z=t*.63+tau*o.phase
       pts.begin(w,h,ratio)
       for(let i=0;i<field.length;i+=9){
         const dx=dir*(field[i]+.064*sin(z+field[i+2]))
         const dy=field[i+1]+.041*cos(z+field[i+3])+field[i+5]*sin(z+field[i+4])
         const b=field[i+6]+.21*sin(field[i+4]+t*.9)
         pts.dot(w*o.focusX+(dx*ct-dy*st)*u,h*o.focusY+(dx*st+dy*ct)*u,b*o.size,swatches[field[i+8]],field[i+7])
       }
       pts.end(w,h)
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
