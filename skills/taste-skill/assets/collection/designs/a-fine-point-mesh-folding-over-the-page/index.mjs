// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "paper": "#fbfbf9",
  "colors": [
    "#495265",
    "#151d2b"
  ],
  "rows": 136,
  "columns": 216,
  "pitch": 0.439,
  "crest": 0.128,
  "tilt": 0.48,
  "angle": -8,
  "radius": 0.73,
  "fade": 0.35,
  "clearX": 0.318,
  "clearY": 0.58,
  "clearWidth": 0.51,
  "clearHeight": 0.25,
  "seed": 54,
  "scale": 1,
  "speed": 0.42,
  "strength": 1.32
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"rows":[31,250,1],"columns":[64,351,1],"pitch":[0.17,1.3,0.01],"crest":[0.014,0.36,0.001],"tilt":[0.11,0.96,0.01],"radius":[0.32,1.8,0.01],"fade":[0.03,1,0.01],"clearX":[0,1,0.005],"clearY":[0,1,0.005],"clearWidth":[0,0.84,0.005],"clearHeight":[0,0.84,0.005]}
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
  const host=element('div',root,'view-a-fine-point-mesh-folding-over-the-page')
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
    const dye=colors(o,defaults),p=particles(doc,ctx,o.paper),inks=range(o.rows,j=>rgb(mix(dye(0),dye(1),j/o.rows)))
    const c=cos(o.angle*rad),s=sin(o.angle*rad),d=(.11+.007*o.seed)%tau
    const nx=clamp(floor(o.columns/o.scale),22,495),ny=o.rows
    const live=clouds({win,host,doc,request,dispose},o,inks,`
     uniform vec4 turn;
     uniform vec4 clearZone;
     uniform float space;
     void main(){
       float a=geom.x*phase.x;
       float t=view.z;
       float wave=.83*sin(geom.z-t*.81)+.43*sin(geom.w+t*(.54-.81*.69));
       float b=(geom.y-weight.x*wave)*turn.z;
       vec2 xy=mat2(turn.xy,-turn.y,turn.x)*vec2(a,b);
       vec2 uv=xy/phase.xy+.5;
       vec2 edge=abs(uv-clearZone.xy)-clearZone.zw;
       float gap=space>0.?max(edge.x,edge.y):1.;
       float power=weight.y*(.019+.981*smoothstep(-.037,.14,gap));
       if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))power=0.;
       place(uv*phase.xy,phase.w*weight.z,power);
     }
    `,nx*ny,(points,bg)=>{
     for(let j=0;j<ny;j++){
       const v=j/(ny-1),z=v-.5,pr=1/(1-z*(1-o.tilt)*.82)
       const visible=(.14+.24*v)*smooth(0,o.fade,v)*smooth(1,.927,v)
       for(let i=0;i<nx;i++){
         const u=(i/(nx-1)-.5)*1.71
         const phase=(u*.47+z*.87)/o.pitch*tau,k=(j*nx+i)*11
         points[k]=u*pr;points[k+1]=z*1.98*o.tilt*pr
         points[k+2]=phase+d;points[k+3]=phase*.69-u*3.47+2.6*z
         points[k+4]=pr*o.crest;points[k+5]=o.strength*visible;points[k+6]=pr
         for(let q=0;q<3;q++)points[k+8+q]=abs(inks[j][q]-bg[q])/255
       }
     }
    },(gl,loc)=>{
     gl.uniform1f(loc('space'),o.clearWidth*o.clearHeight)
     gl.uniform4f(loc('clearZone'),o.clearX,o.clearY,o.clearWidth*.5,o.clearHeight*.5)
     return (w,h)=>{
       gl.uniform4f(loc('turn'),c,s,min(w,h),0)
       gl.uniform4f(loc('phase'),w,h,0,o.radius*clamp(sqrt(w*h/(998*558)),1,2.4))
     }
    })
    return(w,h,t,dt,ratio)=>{
     if(live(ctx,w,h,t,ratio))return
     p.begin(w,h,ratio)
     const k=min(w,h),diameter=o.radius*clamp(sqrt(w*h/(998*558)),1,2.4)
     for(let j=0;j<ny;j++){
       const v=j/(ny-1),z=v-.5,pr=1/(1-z*(1-o.tilt)*.82)
       const visible=(.14+.24*v)*smooth(0,o.fade,v)*smooth(1,.927,v)
       for(let i=0;i<nx;i++){
         const u=(i/(nx-1)-.5)*1.71
         const phase=(u*.47+z*.87)/o.pitch*tau-t*.81
         const wave=o.crest*(.83*sin(phase+d)+.43*sin(phase*.69-u*3.47+2.6*z+t*.54))
         const a=u*w*pr,b=(z*1.98*o.tilt-wave)*pr*k
         const x=w*.5+a*c-b*s,y=h*.5+a*s+b*c
         if(x<0||y<0||x>w||y>h)continue
         const gap=o.clearWidth*o.clearHeight?max(abs(x/w-o.clearX)-o.clearWidth*.5,abs(y/h-o.clearY)-o.clearHeight*.5):1
         p.dot(x,y,pr*diameter,inks[j],o.strength*visible*(.019+.981*smooth(-.037,.14,gap)))
       }
     }
     p.end(w,h)
    }
  }
}
