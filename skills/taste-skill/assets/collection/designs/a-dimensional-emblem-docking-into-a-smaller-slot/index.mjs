// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "image": "media/studies/ringed-planet-high-contrast.png",
  "pointerX": 0.071,
  "pointerY": 0.421,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "seed": 391,
  "grain": 0.155,
  "scale": 0.947,
  "strength": 1,
  "speed": 0.174,
  "text": "B",
  "mode": "Text",
  "mask": "Alpha",
  "threshold": 0.46,
  "weight": 804,
  "label": "Turn and dock the metal glyph",
  "paper": "#a6c1d9",
  "colors": [
    "#171832",
    "#fff6df",
    "#a9c5e1",
    "#d8dfeb"
  ],
  "angle": -11,
  "depth": 0.213,
  "bevel": 0.018,
  "polish": 0.792,
  "endX": 0.5,
  "endY": 0.12,
  "slot": 0.17,
  "loops": 1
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"weight":[200,900,10],"threshold":[0.08,0.96,0.01],"depth":[0.036,0.39,0.001],"bevel":[0.001,0.036,0.0005],"endX":[0.05,0.95,0.01],"endY":[0.05,0.95,0.01],"slot":[0.08,0.41,0.01],"loops":[1,3,1],"polish":[0,1,0.005]}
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
  const host=element('div',root,'view-a-dimensional-emblem-docking-into-a-smaller-slot')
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
    // Separable squared Euclidean distance transform using a lower envelope of parabolas.
    function boundaryField(image,o){
     const M=704
     let texture=null,distances=null
     const site=new Int32Array(M),edge=new Float64Array(M+1),values=new Float64Array(M)
     function encode(list,from,step){
      let k=0
      site[0]=0;edge[0]=-Infinity;edge[1]=Infinity
      for(let i=0;i<M;i++)values[i]=list[from+i*step]
      for(let q=1;q<M;q++){
        let cut
        do{
          const p=site[k]
          cut=((values[q]+q*q)-(values[p]+p*p))/(2*q-2*p)
          if(cut>edge[k])break
          k--
        }while(k>=0)
        site[++k]=q;edge[k]=cut;edge[k+1]=Infinity
      }
      k=0
      for(let q=0;q<M;q++){
        while(edge[k+1]<q)k++
        const p=site[k]
        list[from+q*step]=(q-p)*(q-p)+values[p]
      }
     }
     function pass(a){
       for(let i=0;i<M;i++)encode(a,i*M,1)
       for(let i=0;i<M;i++)encode(a,i,M)
     }
     function source(){
       if(texture)return texture
       if(o.mode==='Image'&&!image?.naturalWidth)return null
       const tile=element('canvas');tile.width=tile.height=M
       const g=tile.getContext('2d',{willReadFrequently:true})
       if(o.mode==='Text'&&o.text){
         const f=o.font||'Arial, sans-serif',size=334
         try{if(doc.fonts&&!doc.fonts.check(o.weight+' '+size+'px '+f,o.text)){
           doc.fonts.load(o.weight+' '+size+'px '+f,o.text).then(()=>{texture=null;request()},()=>{})
         }}catch{}
         g.font=o.weight+' '+size+'px '+f
         g.letterSpacing=(-size*.037)+'px'
         const b=g.measureText(o.text)
         const W=b.actualBoundingBoxLeft+b.actualBoundingBoxRight,H=b.actualBoundingBoxAscent+b.actualBoundingBoxDescent
         const z=.71*M/max(W,H,1)
         g.save();g.translate(M*.5,M*.5);g.scale(z,z);g.fillText(o.text,b.actualBoundingBoxLeft-W*.5,b.actualBoundingBoxAscent-H*.5);g.restore()
       }else if(image?.naturalWidth){
         show(image,M*.137,M*.137,M*.726,M*.726,'contain',.5,.5,g)
       }
       const data=g.getImageData(0,0,M,M),p=data.data
       const inner=new Float32Array(M*M),outer=new Float32Array(M*M),mask=new Uint8Array(M*M)
       for(let i=0;i<inner.length;i++){
        const idx=4*i
        const l=(p[idx]*.23+p[idx+1]*.67+p[idx+2]*.1)/255
        const k=o.mode==='Text'||o.mask==='Alpha'?1:o.mask==='Dark'?1-l:l
        const present=p[idx+3]*k>=o.threshold*255
        mask[i]=Number(present)
        inner[i]=present?1e8:0;outer[i]=present?0:1e8
       }
       pass(inner);pass(outer)
       for(let i=0;i<inner.length;i++){
        const d=(mask[i]?.5-sqrt(inner[i]):sqrt(outer[i])-.5)/M
        inner[i]=d
        const v=round(clamp(.5+d)*65535)
        p[4*i]=v>>8;p[4*i+1]=v&255;p[4*i+2]=0;p[4*i+3]=255
       }
       g.putImageData(data,0,0)
       distances=inner;texture=tile
       return texture
     }
     return {source,dist:()=>distances,res:M}
    }
    const symbol=boundaryField(art,o)

    const sample=symbol.source
    const program=`uniform highp sampler2D plateImage;
    uniform float activeTouch;
    vec4 photo(vec2 uv){return texture(plateImage,uv);}
    float dist(vec2 uv){
     vec2 p=photo(uv).rg;
     return dot(p,vec2(65280.,255.))/65535.-.5;
    }
    vec2 slope(vec2 p,float d){
     return vec2(dist(p+vec2(d,0))-dist(p-vec2(d,0)),dist(p+vec2(0,d))-dist(p-vec2(0,d)))*.5/d;
    }
    vec3 studio(vec3 ray,vec3 base,vec3 light,float polish){
     float d=mix(.135,.021,polish);
     vec3 k=normalize(ray);
     vec2 p=vec2(atan(k.z,k.x),asin(k.y));
     float a=p.x+.27*p.y;
     float b=p.y+.33*sin(p.x*2.7+.3);
     float wall=pow(1.-abs(k.y),2.7)*.164;
     float top=ease(.17+d,.16-d,k.y)*.413+.044;
     float soft=bell((b+1.01)/(.159+2.*d))*.78;
     float strip=bell((b-.014)/(.026+d))*.437;
     float panel=ease(.58+d,.58-d,abs(a+.527))*ease(.82,.58,abs(p.y))*.972;
     float edge=bell((a+.881)/(.012+.49*d))*1.41;
     float wide=bell((a-2.067)/(.347+2.*d))*.741;
     float dark=bell((a-1.09)/(.18+d))*.93;
     float panel2=bell((abs(a)-2.804)/(.153+d))*1.04;
     float sheen=bell((a+.146)/(.049+d))*1.422;
     vec3 inner=base*(.74+top+wall);
     vec3 result=inner+light*(strip+soft+panel+edge+wide+panel2+sheen)*.668;
     return mix(result,base*.22,dark);
    }
    mat2 spinAxis,leanAxis,rollAxis;
    vec3 local(vec3 p){
     p.xy=rollAxis*p.xy;p.yz=leanAxis*p.yz;p.xz=spinAxis*p.xz;return p;
    }
    float body(vec3 p){
     vec3 v=local(p);vec2 uv=v.xy+.5;
     float h=max(dist(clamp(uv,.0,1.)),max(abs(v.x),abs(v.y))-.485);
     vec2 f=vec2(h,abs(v.z)-u_depth*.5)+u_bevel;
     return min(max(f.x,f.y),0.)+length(max(f,0.))-u_bevel;
    }
    vec3 normalOf(vec3 p){
     float h=.0037;vec2 e=vec2(h,0.);
     return normalize(vec3(body(p+e.xyy)-body(p-e.xyy),body(p+e.yxy)-body(p-e.yxy),body(p+e.yyx)-body(p-e.yyx)));
    }
    vec3 paint(vec2 uv,vec2 p){
     float phase=asin((u_pointerX-.5)/.572);
     float v=mix(sat(.5+.572*sin(time*1.41+phase)),u_pointerX,activeTouch);
     float dock=ease(.266,.98,v),depth=mix(1.,u_slot,dock);
     vec2 delta=(vec2(u_endX,u_endY)-.5)*res/min(res.x,res.y)/u_scale;
     vec2 pos=(p-delta*dock)/depth;
     float cloud=fbm((uv*vec2(4.,7.)+vec2(time*.22,mod(u_seed,521.)))*1.21);
     vec3 background=mix(paper,c3,ease(.28,.65,cloud)*.572+.344*uv.y);
     if(dot(pos,pos)>.414)return background;
     float t=ease(.04,.954,v);
     float a=mix(.682,tau*u_loops,t);
     spinAxis=turn(a);leanAxis=turn((.304+u_pointerY*.37)*(1.-dock));rollAxis=turn(-u_angle*pi/180.*(1.-dock));
     vec3 hit=vec3(pos,.652);
     bool found=false;
     for(int i=0;i<56;i++){
        float s=body(hit);
        if(s<.00076){found=true;break;}
        hit.z-=max(s*.81,.0004);
        if(hit.z<-.656)break;
     }
     if(!found)return background;
     vec3 N=normalOf(hit),q=local(hit);
     vec3 ray=reflect(vec3(0.,0.,-1.),N);
     ray.xy=turn(.46)*ray.xy;
     ray.yz=turn(.27*sin(a-.109)+q.y*1.94+q.x*.64)*ray.yz;
     vec3 col=studio(ray,c0,c1,u_polish);
     float face=ease(.6,.991,abs(local(N).z));
     float line=bell((q.y+.22*q.x+.048-.076*sin(a))/.137);
     col=mix(col,mix(c2*.64,c1,line)*(.86+.19*cos(q.y*13.+a)),face*.69);
     col+=.149*c1*bell((q.y*.67+q.x*.36+.142)/.026);
     col+=c2*.43*pow(1.-sat(N.z),2.6);
     col+=c1*bell((abs(q.z)-u_depth*.396)/.004)*.427*(1.-face);
     return col;
    }`
    const fallback=()=>{

    let mask,last
    return(w,h,t,dt,ratio)=>{
     rect(0,0,w,h,stops(ctx.createLinearGradient(0,0,0,h),[paper,c(3)]))
     const tex=symbol.source(),S=symbol.res
     if(!tex)return
     if(tex!==last){
       last=tex;mask=element('canvas');mask.width=mask.height=S
       const g=mask.getContext('2d'),d=symbol.dist(),m=g.createImageData(S,S)
       for(let i=0;i<d.length;i++)m.data[i*4+3]=255*smooth(.001,-.001,d[i])
       g.putImageData(m,0,0);g.globalCompositeOperation="source-in"
     }
     const phase=asin((o.pointerX-.5)/.572)
     const x=lerp(clamp(.5+.572*sin(t*1.41+phase)),o.pointerX,pressure),v=smooth(.266,.98,x)
     const size=min(w,h)*o.scale*lerp(1,o.slot,v),a=lerp(.682,tau*o.loops,smooth(.04,.954,x)),pitch=(.304+.37*o.pointerY)*(1-v)
     const g=mask.getContext('2d')
     const fill=list=>{g.fillStyle=stops(g.createLinearGradient(0,0,S*.34,S),list);g.fillRect(0,0,S,S)}
     ctx.save();ctx.translate(w*lerp(.5,o.endX,v),h*lerp(.5,o.endY,v));ctx.rotate(o.angle*rad*(1-v))
     const n=clamp(ceil(size*o.depth),6,94)
     for(let i=0;i<=n;i++){
       const k=i/n,z=(k-.5)*size*o.depth*Math.sign(cos(a))
       if(i===0)fill([c(2),c(0),c(1),c(0),c(3)])
       if(i===n)fill([c(2),c(0),c(1),c(2),c(1)])
       ctx.save();ctx.translate(z*sin(a),z*sin(pitch)*cos(a))
       ctx.transform(cos(a),-sin(pitch)*sin(a),0,cos(pitch),0,0)
       ctx.drawImage(mask,-size*.5,-size*.5,size,size);ctx.restore()
     }
     ctx.restore();dither(ctx,w,h,o.grain,o.seed)
    }
    }
    const drawImage=fragment({win,doc,ctx,dispose,on,request,plate:sample,engaged:()=>pressure,quality:()=>speed()?948000:0},program,o,fallback())
    return(w,h,t,dt,ratio)=>{
     const [x,y]=follow(dt)
     o.pointerX=x;o.pointerY=y
     drawImage(w,h,t,dt,ratio)
    }
  }
}
