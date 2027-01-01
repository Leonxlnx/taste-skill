// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Orbit the acoustic structures",
  "paper": "#060d1b",
  "colors": [
    "#532217",
    "#ff542b",
    "#ffac30",
    "#fff586"
  ],
  "items": [
    {
      "form": "Frame",
      "parts": 1,
      "wall": 0.14,
      "depth": 1,
      "height": 1,
      "mesh": ""
    },
    {
      "form": "Louvers",
      "parts": 4,
      "wall": 0.114,
      "depth": 1,
      "height": 0.95,
      "mesh": ""
    },
    {
      "form": "Wells",
      "parts": 3,
      "wall": 0.075,
      "depth": 0.11,
      "height": 1,
      "mesh": ""
    },
    {
      "form": "Steps",
      "parts": 4,
      "wall": 0.17,
      "depth": 1,
      "height": 1,
      "mesh": ""
    }
  ],
  "columns": 4,
  "phoneColumns": 2,
  "angle": 36,
  "elevation": 29,
  "orbit": 39,
  "scale": 0.82,
  "gap": 0.038,
  "resolution": 50,
  "crease": 38,
  "edge": 1.04,
  "fill": 0.77,
  "density": 0.9,
  "particle": 0.89,
  "spread": 0.048,
  "bloom": 0.61,
  "pulse": 0.32,
  "seed": 824,
  "speed": 0.24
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

export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.41,0.968,0.005],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"columns":[1,6,1],"phoneColumns":[1,4,1],"gap":[0,0.27,0.005],"elevation":[-60,72,1],"orbit":[0,115,1],"resolution":[23,88,1],"crease":[4,87,1],"edge":[0,2,0.01],"fill":[0,1.35,0.01],"density":[0.2,1,0.01],"particle":[0.48,1.23,0.005],"spread":[0,0.34,0.002],"bloom":[0,1.5,0.01],"pulse":[0,1,0.01]}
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
  const host=element('div',root,'view-luminous-particles-along-solid-edges')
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

    const meshes=values('items',12).map(build)
    const atlas=element('canvas'),swatches=atlas.getContext('2d')
    const levels=72,cell=36
    atlas.width=levels*cell;atlas.height=cell
    for(let i=0;i<levels;i++){
     const ratio=i/(levels-1),q=ratio*2.997,k=floor(q)
     const col=mix(c(k),c(k+1),q-k)
     const x=(i+.5)*cell,y=cell*.5
     const a=clamp(.27+ratio*1.3)
     const r=cell*(.068+ratio*.087)
     const halo=stops(swatches.createRadialGradient(x,y,0,x,y,cell*.5),[
       rgba(col,.32*o.bloom),rgba(col,.056*o.bloom),rgba(col,0)
     ])
     circle(swatches,x,y,cell*.5,halo)
     swatches.beginPath();swatches.arc(x,y,r,0,tau)
     swatches.lineWidth=cell*.039
     swatches.strokeStyle=rgba(col,a)
     swatches.stroke()
     circle(swatches,x,y,r*.79,rgba(mix(col,'#fffac9',ratio*.13),clamp((ratio-.26)*2)))
    }
    function build(item){
     const vertices=[],faces=[]
     if(typeof item.mesh==='string'&&item.mesh.trim()){
       for(const raw of item.mesh.slice(0,262144).split(/\r?\n/)){
         const [kind,...fields]=raw.trim().split(/\s+/)
         if(kind==='v'&&fields.length>=3&&vertices.length<5000){
           const pos=fields.slice(0,3).map(v=>clamp(num(v),-1e5,1e5))
           vertices.push(pos)
         }
         if(kind==='f'&&fields.length>=3){
           const ids=fields.slice(0,64).map(s=>parseInt(s.split('/')[0],10)-1)
           for(let i=1;i<ids.length-1;i++){
             const tri=[ids[0],ids[i],ids[i+1]]
             if(tri.every(i=>vertices[i])&&faces.length<3000)faces.push(tri)
           }
         }
       }
     }
     const box=(x,y,z,dx,dy,dz)=>{
       const a=vertices.length
       for(let i=0;i<8;i++)vertices.push([x+(i&1?dx:-dx)*.5,y+(i&2?dy:-dy)*.5,z+(i&4?dz:-dz)*.5])
       for(const [b,c,d,e] of [[0,2,3,1],[4,5,7,6],[1,3,7,5],[0,4,6,2],[0,1,5,4],[2,6,7,3]]){
         faces.push([a+b,a+c,a+d],[a+b,a+d,a+e])
       }
     }
     if(!faces.length){
       vertices.length=0
       const D=clamp(num(item.depth,1),.054,2),H=clamp(num(item.height,1),.25,2)
       const n=clamp(round(num(item.parts,3)),1,9)
       const b=clamp(num(item.wall,.12),.036,.32)
       if(item.form==='Louvers'){
         const d=min(H/n*.86,b)
         for(let i=0;i<n;i++)box(0,n>1?lerp(-(H-d)/2,(H-d)/2,i/(n-1)):0,0,1,d,D)
       }else if(item.form==='Wells'){
         const wall=min(.55/n,b)
         for(let i=0;i<=n;i++){
           box((i/n-.5)*(1-wall),0,0,wall,H,D)
           box(0,(i/n-.5)*(H-wall),0,1,wall,D)
         }
       }else if(item.form==='Steps'){
         for(let i=0;i<n;i++){
           const ht=H*(n-i)/n
           box((i+.5)/n-.5,(ht-H)/2,0,1/n,ht,D)
         }
       }else{
         for(let i=0;i<=n;i++){
           const x=i/n-.5
           for(const k of [-.5,.5]){
             box(k*(1-b),x*(H-b),0,b,b,D)
             box(0,k*(H-b),x*(D-b),1,b,b)
             box(x*(1-b),0,k*(D-b),b,H,b)
           }
         }
       }
     }
     const field=Array.from({length:3},(_,j)=>vertices.map(v=>v[j]))
     const center=field.map(a=>(min(...a)+max(...a))/2)
     const size=max(.00001,...field.map(a=>max(...a)-min(...a)))
     return {vertices:vertices.map(v=>v.map((q,j)=>(q-center[j])/size)),faces}
    }
    const raster=o.resolution+4,rows=ceil(o.resolution/.866)+4
    const length=raster*rows
    const depth=new Float32Array(length),owner=new Int32Array(length),glow=new Float32Array(length)
    const hard=cos(o.crease*rad)
    const rng=random(o.seed)
    const dust=new Float64Array(length*meshes.length*5)
    for(let i=0;i<dust.length;i++)dust[i]=rng()
    const slots=new Float32Array(length*meshes.length*4)
    let nSlots=0
    const drawLit=dotLayer({win,host,doc,request,dispose},`
     layout(location=0) in vec4 slot;
     uniform vec2 area;
     uniform float bands;
     out vec2 uv;
     void main(){
       vec2 p=vec2(gl_VertexID & 1,gl_VertexID >> 1);
       uv=vec2((slot.w+p.x)/bands,p.y);
       vec2 xy=(slot.xy+slot.z*(p-.5))/area;
       gl_Position=vec4(xy*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
     }
    `,`
     uniform sampler2D palette;
     in vec2 uv;
     out vec4 result;
     void main(){result=texture(palette,uv);}
    `,(gl,loc,buffer,drop)=>{
     if(atlas.width>gl.getParameter(gl.MAX_TEXTURE_SIZE))throw Error('Use path textures')
     const id=buffer(slots.byteLength,gl.DYNAMIC_DRAW)
     gl.enableVertexAttribArray(0)
     gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)
     gl.vertexAttribDivisor(0,1)
     gl.uniform1f(loc('bands'),levels)
     gl.activeTexture(gl.TEXTURE0)
     const image=gl.createTexture()
     drop(()=>gl.deleteTexture(image))
     gl.bindTexture(gl.TEXTURE_2D,image)
     gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas)
     gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
     return (W,H,w,h,t)=>{
       gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)
       if(!nSlots)return
       gl.uniform2f(loc('area'),w,h)
       gl.bindTexture(gl.TEXTURE_2D,image)
       gl.bindBuffer(gl.ARRAY_BUFFER,id)
       gl.bufferSubData(gl.ARRAY_BUFFER,0,slots,0,nSlots)
       gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nSlots/4)
     }
    })
    const lit=element('canvas'),g=lit.getContext('2d')
    const corners=new Float64Array(max(...meshes.map(v=>v.vertices.length))*3)
    const planes=new Float64Array(max(...meshes.map(v=>v.faces.length))*3)
    const near=[-1,1,-raster,raster]
    function form(m,id,X,Y,d,yaw,tilt,time){
     const sy=sin(yaw),cy=cos(yaw),sx=sin(tilt),cx=cos(tilt)
     let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity
     let n=0
     for(let i=0;i<m.vertices.length;i++){
       const v=m.vertices[i],x=v[0],y=v[1],z=v[2]
       const a=x*cy-z*sy,b=z*cy+x*sy,c=-y*cx+b*sx
       corners[n++]=a;corners[n++]=c;corners[n++]=y*sx+b*cx
       xmin=min(xmin,a);xmax=max(xmax,a);ymin=min(ymin,c);ymax=max(ymax,c)
     }
     const ox=(xmin+xmax)/2,oy=(ymin+ymax)/2
     const factor=(o.resolution-1)/max(.001,xmax-xmin,ymax-ymin)
     for(let i=0;i<n;i+=3){
       corners[i]=(corners[i]-ox)*factor+raster*.5
       corners[i+1]=(corners[i+1]-oy)*factor+rows*.433
       corners[i+2]*=factor
     }
     depth.fill(-1e10);owner.fill(-1)
     for(let jx=0;jx<m.faces.length;jx++){
       const f=m.faces[jx],ai=f[0]*3,bi=f[1]*3,ci=f[2]*3,ax=corners[ai],ay=corners[ai+1],az=corners[ai+2]
       const u=corners[bi]-ax,v=corners[bi+1]-ay,s=corners[bi+2]-az
       const j=corners[ci]-ax,k=corners[ci+1]-ay,l=corners[ci+2]-az
       const det=u*k-v*j
       if(abs(det)<.00001)continue
       const nx=v*l-s*k,ny=s*j-u*l,nz=det
       const unit=(det<0?-1:1)/max(.000001,hypot(nx,ny,nz))
       const index=jx*3
       planes[index]=nx*unit;planes[index+1]=ny*unit;planes[index+2]=nz*unit
       const dir=clamp(.78*planes[index]+.48*planes[index+1]+.28*planes[index+2])
       const brightness=(.103+.76*dir+.035*planes[index+2])*o.fill
       const lox=max(0,floor(min(ax,corners[bi],corners[ci]))-1),hix=min(raster-1,ceil(max(ax,corners[bi],corners[ci])))
       const loy=max(0,floor(min(ay,corners[bi+1],corners[ci+1])/.866)),hiy=min(rows-1,ceil(max(ay,corners[bi+1],corners[ci+1])/.866))
       for(let y=loy;y<=hiy;y++)for(let x=lox;x<=hix;x++){
         const px=x+(y%2)*.5-ax,py=y*.866-ay
         const q=(px*k-py*j)/det,r=(py*u-px*v)/det
         if(q<-.00001||r<-.00001||q+r>1.00001)continue
         const z=az+s*q+l*r,p=y*raster+x
         if(z<depth[p])continue
         depth[p]=z;owner[p]=index;glow[p]=brightness
       }
     }
     const pitch=d/o.resolution
     for(let y=1;y<rows-1;y++)for(let x=1;x<raster-1;x++){
       const p=y*raster+x,face=owner[p]
       if(face<0)continue
       const z=depth[p]
       let seam=0
       for(let j=0;j<4;j++){
         const n=p+near[j],a=owner[n]
         if(a===face)continue
         if(a<0||z-depth[n]>2.5)seam=max(seam,.81)
         else if(z>=depth[n]-.31&&planes[face]*planes[a]+planes[face+1]*planes[a+1]+planes[face+2]*planes[a+2]<hard)seam=1
       }
       const i=(id*length+p)*5,g0=dust[i],g1=dust[i+1],g2=dust[i+2],g3=dust[i+3],g4=dust[i+4]
       const front=smooth(-o.resolution*.45,o.resolution*.45,z)
       const flare=.5+.5*sin(time*2.35-x*.159-y*.061+g3*6.28)
       const value=glow[p]*(.44+.5*front)+o.edge*seam*(.226+.51*front)
       const lum=clamp(value*(.61+g0*.66+o.pulse*(flare-.44))+.08*g2)
       if(g1>o.density*(.66+.86*lum)&&!seam)continue
       const dx=(x+(y%2)*.5-raster*.5+o.spread*(g3-.5))*pitch
       const dy=((y-rows*.5)*.866+o.spread*(g4-.5))*pitch
       const span=pitch*o.particle*3.09*(.91+.14*g4)
       slots[nSlots++]=X+dx;slots[nSlots++]=Y+dy;slots[nSlots++]=span;slots[nSlots++]=round(lum*(levels-1))
     }
    }
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=externalPhase||follow(dt)
     rect(0,0,w,h,paper)
     const cols=min(meshes.length,w<655?o.phoneColumns:o.columns)
     const r=ceil(meshes.length/cols)
     const pitchX=w/cols,pitchY=h/r,D=min(pitchX,pitchY)*o.scale*(1-o.gap)
     const yaw=rad*(o.angle+(x-.5)*o.orbit*2+sin(t*.72)*5.5)
     const tilt=rad*clamp(o.elevation+(y-.5)*45+sin(t*.84)*2,-77,77)
     const sc=min(max(1.35,ratio),sqrt(3900000/(w*h)))
     const W=max(1,round(w*sc)),H=max(1,round(h*sc))
     nSlots=0
     for(let i=0;i<meshes.length;i++){
       const line=floor(i/cols),count=min(cols,meshes.length-line*cols)
       const px=w*.5+(i%cols-(count-1)*.5)*pitchX,py=(line+.5)*pitchY
       form(meshes[i],i,px,py,D,yaw,tilt,t)
     }
     ctx.globalCompositeOperation='lighter'
     if(drawLit?.(ctx,W,H,w,h,t,o.bloom>.01?min(1,.54*o.bloom):0,max(2,D*.037*ratio)))return
     if(lit.width!==W||lit.height!==H){lit.width=W;lit.height=H}
     g.setTransform(W/w,0,0,H/h,0,0)
     g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter'
     for(let i=0;i<nSlots;i+=4){
       const span=slots[i+2]
       g.drawImage(atlas,slots[i+3]*cell,0,cell,cell,slots[i]-span/2,slots[i+1]-span/2,span,span)
     }
     if(o.bloom>.01){
       ctx.save();ctx.globalAlpha=min(1,.54*o.bloom);ctx.filter='blur('+max(2,D*.037*ratio)+'px)'
       ctx.drawImage(lit,0,0,w,h);ctx.restore()
     }
     ctx.drawImage(lit,0,0,w,h)
    }
  }
}
