// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/scenes/dahlia.webp",
  "zoom": 1.034,
  "focusX": 0.5,
  "focusY": 0.435,
  "pointerX": 0.383,
  "pointerY": 0.482,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "seed": 391,
  "grain": 0.11,
  "scale": 1,
  "strength": 1,
  "speed": 0.28,
  "label": "Dahlia in two printing processes",
  "paper": "#101816",
  "colors": [
    "#effbda",
    "#1a2a27",
    "#62896a",
    "#bf7398",
    "#ff9e74",
    "#f9ffc7"
  ],
  "splitSway": 0.102,
  "dots": 96,
  "invert": false,
  "weight": 1.13,
  "gamma": 0.81,
  "natural": 0.05,
  "drift": 0.022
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"zoom":[1,3.8,0.01],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"dots":[35,195,1],"splitSway":[0,0.37,0.01],"weight":[0.39,1.87,0.01],"gamma":[0.47,2,0.01],"natural":[0,1,0.005],"drift":[0,0.13,0.001]}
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
  const host=element('div',root,'view-split-halftone-and-false-color')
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
    // Browsers can expose dimensions before the pixels are available.
    function decodedPixels(img) {
      let available=false
      const mark=()=>{if(alive&&img.complete&&img.naturalWidth&&img.naturalHeight){available=true;request()}}
      if(img) {
        if(typeof img.decode==='function')img.decode().then(mark,()=>{if(img.complete)mark();else if(alive)on(img,'load',mark,{once:true})})
        else if(img.complete)mark()
        else on(img,'load',mark,{once:true})
      }
      return ()=>available
    }

    function frame(art,maxPixels=1700000,dim={}) {
     let key='',tile=null
     const ready=decodedPixels(art)
     return (W=w,H=h,zoom=o.zoom||1,x=o.focusX??.5,y=o.focusY??.5)=>{
       if(!ready())return null
       const r=min(ratio,sqrt(maxPixels/max(1,W*H))),iw=max(1,round(W*r)),ih=max(1,round(H*r))
       const next=[iw,ih,zoom,x,y].join('/')
       if(next===key)return tile
       if(!tile)tile=element('canvas')
       tile.width=iw;tile.height=ih
       const p=tile.getContext('2d',{willReadFrequently:!!dim.read})
       p.imageSmoothingQuality='high'
       if(dim.filter)p.filter=dim.filter
       show(art,(1-zoom)*iw*x,(1-zoom)*ih*y,iw*zoom,ih*zoom,'cover',x,y,p)
       if(dim.filter)p.filter='none'
       if(dim.finish)dim.finish(p,iw,ih)
       key=next
       return tile
     }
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
    // Cache a single registered source for each crop. Changing a viewport replaces the crop.

    const sample=frame(art)
    const program=`uniform highp sampler2D plateImage;
    uniform float activeTouch;
    vec4 photo(vec2 uv){return texture(plateImage,uv);}

    float luminance(vec3 ink){
     float g=dot(ink,vec3(.23,.66,.11));
     return pow(max(0.,mix(g,1.-g,u_invert)),u_gamma);
    }
    vec3 mapper(float k){
     float f=clamp(k*4.,0.,4.);
     return f<1.?mix(c1,c2,f):f<2.?mix(c2,c3,f-1.):f<3.?mix(c3,c4,f-2.):mix(c4,c5,f-3.);
    }
    vec3 paint(vec2 uv,vec2 p){
     float line=u_pointerX+u_splitSway*(1.-activeTouch)*sin(time*2.1);
     float columns=u_dots/u_scale;
     vec2 pitch=res/max(res.x,res.y)*columns;
     vec2 q=uv*pitch;
     vec2 motion=u_drift*vec2(sin(time*1.52),cos(time*1.73));
     if(uv.x<line){
       vec3 pixel=photo((floor(q)+.5)/pitch+motion).rgb;
       float shade=luminance(pixel)*u_weight*(1.4-u_pointerY*.8);
       vec2 f=abs(fract(q)-.5);
       float aa=.6*columns/max(res.x,res.y);
       float dash=sat(shade*1.95);
       float thin=.36*pow(max(shade,0.),1.79);
       float horizontal=max(f.y-thin,f.x-dash*.49);
       float vertical=max(f.x-thin,f.y-.5*sat(shade*2.1-.48));
       float crosscut=max(abs(f.x-f.y)-.51*(shade-.76),.76-shade);
       float mark=ease(aa,-aa,min(min(horizontal,vertical),crosscut));
       return mix(paper,c0,mark*sat(shade*6.));
     }
     vec3 ink=photo(uv+motion).rgb;
     return mix(mapper(luminance(ink)),ink,u_natural);
    }`
    const fallback=()=>{

    let stamp='',inked,data
    return(w,h,t)=>{
     const image=sample(w,h)
     rect(0,0,w,h,paper);if(!image)return
     const mark=image.width+'x'+image.height
     const n=max(1,floor(o.dots/o.scale)),step=max(w,h)/n
     const W=ceil(w/step),H=ceil(h/step)
     const brightness=(p,i)=>{const a=(p[i]*.23+p[i+1]*.66+p[i+2]*.11)/255;return pow(o.invert?1-a:a,o.gamma)}
     if(mark!==stamp){
      stamp=mark
      const p=element('canvas');p.width=W;p.height=H
      const s=p.getContext('2d',{willReadFrequently:true})
      s.drawImage(image,0,0,W,H);data=s.getImageData(0,0,W,H).data
      inked=element('canvas');inked.width=min(image.width,950);inked.height=round(inked.width*image.height/image.width)
      const g=inked.getContext('2d',{willReadFrequently:true})
      g.drawImage(image,0,0,inked.width,inked.height)
      let frame=g.getImageData(0,0,inked.width,inked.height),d=frame.data
      const palette=range(5,i=>rgb(c(i+1)))
      for(let i=0;i<d.length;i+=4){
        const val=brightness(d,i)*4,a=min(3,floor(val))
        for(let k=0;k<3;k++)d[i+k]=lerp(lerp(palette[a][k],palette[a+1][k],val-a),d[i+k],o.natural)
      }
      g.putImageData(frame,0,0)
     }
     ctx.drawImage(inked,0,0,w,h)
     const x=w*(o.pointerX+o.splitSway*(1-pressure)*sin(t*2.1))
     rect(0,0,x,h,paper)
     if(x<.5)return
     ctx.save();corner(0,0,x,h);ctx.clip();ctx.beginPath()
     for(let j=0;j<H;j++)for(let i=0;i<W&&i*step<x;i++){
       const k=brightness(data,(j*W+i)*4)*o.weight*(1.4-o.pointerY*.8)
       const m=(i+.5)*step,n=(j+.5)*step,z=step*clamp(k*1.92),b=step*clamp(.65*pow(k,1.63))
       if(b>.035)ctx.rect(m-z*.5,n-b*.5,z,b)
       if(k>.25)ctx.rect(m-b*.5,n-z*.5,b,z)
     }
     ctx.fillStyle=c(0);ctx.fill();ctx.restore()
    }
    }
    const drawImage=fragment({win,doc,ctx,dispose,on,request,plate:sample,engaged:()=>pressure,quality:()=>speed()?1290000:0},program,o,fallback())
    return(w,h,t,dt,ratio)=>{
     const [x,y]=follow(dt)
     o.pointerX=x;o.pointerY=y
     drawImage(w,h,t,dt,ratio)
    }
  }
}
