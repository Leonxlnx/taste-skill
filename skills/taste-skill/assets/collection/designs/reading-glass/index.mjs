// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "mode": "Type",
  "image": "media/transit/ocean.webp",
  "photoFit": "cover",
  "focusX": 0.5,
  "focusY": 0.48,
  "text": "Optical",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "weight": 770,
  "tracking": -0.043,
  "typeScale": 0.8,
  "lineSpan": 0.72,
  "ink": "#182134",
  "paper": "#f3f1e9",
  "overlayInk": "#fff3ac",
  "scale": 0.76,
  "aspect": 1.82,
  "roundness": 0.65,
  "angle": -15,
  "curvature": 0.78,
  "refraction": 1.51,
  "dispersion": 0.83,
  "bevel": 0.225,
  "flutes": 2,
  "fluteDepth": 0.14,
  "sheen": 1.04,
  "shadow": 0.76,
  "tint": "#b3ded8",
  "interactive": true,
  "returnHome": false,
  "pointerX": 0.49,
  "pointerY": 0.505,
  "lag": 0.082,
  "speed": 0,
  "label": "Reading glass"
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
  const limits={"scale":[0.21,1,0.005],"speed":[0,1.4,0.01],"angle":[-180,180,1],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"weight":[100,1000,1],"tracking":[-0.12,0.2,0.001],"typeScale":[0.12,1,0.005],"lineSpan":[0.36,1,0.005],"aspect":[1,3.8,0.01],"roundness":[0.09,1,0.005],"curvature":[0,1.3,0.01],"refraction":[1.05,1.92,0.005],"dispersion":[0,2.4,0.01],"bevel":[0.06,0.48,0.005],"flutes":[0,5,1],"fluteDepth":[0,0.9,0.01],"sheen":[0,1.5,0.01],"shadow":[0,1,0.01],"pointerX":[0,1,0.001],"pointerY":[0,1,0.001],"lag":[0,0.48,0.001]}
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
  const host=element('div',root,'view-reading-glass')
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
    const grip=element('div',host,'grip')
    grip.setAttribute('aria-hidden','true')
    grip.hidden=true
    const message=element('span',host,'message')
    message.setAttribute('role','status')
    host.style.backgroundColor=o.paper
    host.style.color=o.ink
    const caption=String(o.text||'').trim(),lines=caption.split(/\r?\n/)
    const label=o.label+(o.mode!=='Photo'&&caption?' · '+caption:'')
    const font=o.weight+' 220px '+o.font
    const art=o.mode==='Type'?null:element('img')
    let cached='',sheet=null,drag=null,compare=false,moving=false,engaged=false
    const initial=[o.pointerX,o.pointerY],aim=initial.slice(),focus=initial.slice()
    // Leave the ends of a single line legible when the available width sets the lens size.
    const span=o.mode!=='Photo'&&caption&&lines.length===1?o.lineSpan:1
    const view={...o,span,colors:[o.tint],seed:0,grain:0,strength:1}
    const a=o.angle*rad,ca=cos(a),sa=sin(a)
    const extent=(width,height)=>.5*o.scale*min(width*span/(o.aspect*abs(ca)+abs(sa)),height/(o.aspect*abs(sa)+abs(ca)))
    const refresh=()=>{if(alive){cached='';request()}}
    if(art){
     art.crossOrigin='anonymous';art.decoding='async'
     on(art,'load',refresh);on(art,'error',refresh)
     if(typeof o.image==='string'&&o.image.trim())art.src=o.image
    }
    if(o.mode!=='Photo'&&caption&&doc.fonts){
     try{if(!doc.fonts.check(font,caption))doc.fonts.load(font,caption).then(refresh,()=>{})}catch{}
    }
    function setPoint(x,y,active=true){
     aim[0]=clamp(x);aim[1]=clamp(y)
     engaged=active
     host.setAttribute('aria-valuenow',String(round(aim[0]*1000)/10))
     host.setAttribute('aria-valuetext','Across '+round(aim[0]*1000)/10+'%, down '+round(aim[1]*1000)/10+'%')
     request()
    }
    function finish(){
     const id=drag?.id
     drag=null
     host.classList.remove('moving')
     if(id!=null&&host.hasPointerCapture(id))host.releasePointerCapture(id)
    }
    function release(){
     finish()
     compare=false
     if(o.returnHome)setPoint(...initial,false)
     else request()
    }
    if(o.interactive){
     host.tabIndex=0;host.setAttribute('role','slider');host.setAttribute('aria-label',label)
     host.setAttribute('aria-description','Move the glass with the arrow keys. Hold Space to see the original. Press Escape to reset.')
     host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','100')
     host.setAttribute('aria-orientation','horizontal')
     host.style.touchAction='pan-y pinch-zoom';host.style.cursor='crosshair'
     setPoint(...initial,false)
     on(host,'pointerdown',e=>{
       if(!e.isPrimary||e.button!==0||!sheet)return
       const [x,y]=point(e),held=e.target===grip&&e.pointerType!=='mouse'
       drag={id:e.pointerId,x,y,tap:held,dx:held?view.pointerX-x/w:0,dy:held?view.pointerY-y/h:0}
       host.setPointerCapture(e.pointerId)
       host.classList.add('moving')
       setPoint(x/w+drag.dx,y/h+drag.dy)
     })
     on(host,'pointermove',e=>{
       if(!e.isPrimary||!sheet||(!drag&&e.pointerType==='touch'))return
       if(drag&&e.pointerId!==drag.id)return
       const [x,y]=point(e)
       if(drag?.tap&&hypot(x-drag.x,y-drag.y)>4)drag.tap=false
       setPoint(x/w+(drag?.dx||0),y/h+(drag?.dy||0))
     })
     on(host,'pointerup',e=>{
       if(drag?.id!==e.pointerId)return
       if(drag.tap){const [x,y]=point(e);setPoint(x/w,y/h)}
       finish()
     })
     on(host,'lostpointercapture',e=>{if(e.target===host)finish()})
     on(host,'pointerleave',()=>{if(!drag){if(o.returnHome)setPoint(...initial,false);else engaged=false}})
     on(host,'pointercancel',release)
     on(host,'blur',release)
     on(host,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey||!sheet)return
       const step=e.shiftKey?.14:.025
       const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
       const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
       if(dx||dy)setPoint(aim[0]+step*dx,aim[1]+step*dy)
       else if(e.key==='Home'||e.key==='End')setPoint(Number(e.key==='End'),aim[1])
       else if(e.key==='Escape'){finish();compare=false;setPoint(...initial,false)}
       else if(e.key===' '){compare=true;request()}
       else return
       e.preventDefault()
     })
     on(host,'keyup',e=>{if(e.key===' '){compare=false;request();e.preventDefault()}})
    }else description(label)
    dispose(()=>{
     finish()
     if(art)art.removeAttribute('src')
     if(sheet)sheet.width=sheet.height=1
     sheet=null
    })
    function substrate(W,H){
     if(sheet)sheet.width=sheet.height=1
     sheet=null
     message.textContent=''
     host.removeAttribute('aria-busy')
     if(art&&!art.naturalWidth){
       if(art.complete||!art.getAttribute('src'))message.textContent='Photo unavailable'
       else host.setAttribute('aria-busy','true')
       return
     }
     if(!art&&!caption){message.textContent='Add text to inspect';return}
     sheet=element('canvas');sheet.width=W;sheet.height=H
     const g=sheet.getContext('2d',{willReadFrequently:true})
     g.fillStyle=o.paper;g.fillRect(0,0,W,H)
     if(art){
       const iw=art.naturalWidth,ih=art.naturalHeight
       const factor=(o.photoFit==='contain'?min:max)(W/iw,H/ih)
       const u=min(W/factor,iw),v=min(H/factor,ih)
       g.imageSmoothingQuality='high'
       g.drawImage(art,(iw-u)*o.focusX,(ih-v)*o.focusY,u,v,(W-u*factor)*o.focusX,(H-v*factor)*o.focusY,u*factor,v*factor)
     }
     if(o.mode!=='Photo'&&caption){
       g.font=font;g.letterSpacing=o.tracking*220+'px';g.textBaseline='alphabetic'
       const metrics=lines.map(t=>g.measureText(t))
       const lineHeight=220
       let top=Infinity,bottom=-Infinity,widest=1
       const widths=metrics.map((m,i)=>{
         top=min(top,i*lineHeight-m.actualBoundingBoxAscent)
         bottom=max(bottom,i*lineHeight+m.actualBoundingBoxDescent)
         const width=m.actualBoundingBoxLeft+m.actualBoundingBoxRight
         widest=max(widest,width)
         return width
       })
       const factor=o.typeScale*min(W/widest,H/max(1,bottom-top))
       g.translate(W/2,H/2);g.scale(factor,factor)
       g.fillStyle=o.mode==='Both'?o.overlayInk:o.ink
       lines.forEach((text,i)=>g.fillText(text,metrics[i].actualBoundingBoxLeft-widths[i]/2,i*lineHeight-(bottom+top)/2))
     }
    }
    const material=`uniform highp sampler2D plateImage;
    uniform float activeTouch;
    vec3 plate(vec2 uv) {
      vec2 mirror=1.-abs(1.-mod(uv,2.));
      return texture(plateImage,mirror).rgb;
    }
    float distanceToGlass(vec2 p) {
      vec2 q=abs(p)-vec2(u_aspect,1.)+u_roundness;
      return length(max(q,0.))+min(max(q.x,q.y),0.)-u_roundness;
    }
    vec2 edgeNormal(vec2 p) {
      vec2 q=abs(p)-vec2(u_aspect,1.)+u_roundness;
      vec2 g=max(q,0.);
      if(dot(g,g)<.000001)g=q.x>q.y?vec2(1.,0.):vec2(0.,1.);
      return normalize(g)*sign(p);
    }
    // A normal incident ray enters the curved face and exits through a flat underside.
    // Near grazing angles a second reflection turns back into the bevel.
    vec2 travel(vec3 normal,float index,float thickness,float lift) {
      vec3 ray=refract(vec3(0.,0.,-1.),normal,1./index);
      vec2 through=ray.xy/max(-ray.z,.01);
      vec2 exitRay=ray.xy*index;
      float square=dot(exitRay,exitRay);
      vec2 offset=through*thickness+lift*exitRay*inversesqrt(max(.18,1.-square));
      return mix(offset,through*(thickness*2.7),ease(.84,1.02,square));
    }
    vec3 paint(vec2 uv,vec2 unused) {
      float a=radians(u_angle);
      vec2 halfExtent=abs(vec2(cos(a),sin(a)));
      vec2 fit=vec2(dot(halfExtent,vec2(u_aspect,1.)),dot(halfExtent,vec2(1.,u_aspect)));
      float radius=max(1.,u_scale*.5*min(res.x*u_span/fit.x,res.y/fit.y));
      vec2 center=vec2(u_pointerX,u_pointerY);
      vec2 p=turn(-a)*((uv-center)*res)/radius;
      float d=distanceToGlass(p);
      vec3 plain=plate(uv);
      if(d>.32)return plain;
      vec2 axis=edgeNormal(p);
      vec2 worldAxis=turn(a)*axis;
      vec2 light=normalize(vec2(-.61,-.87));
      float lit=dot(worldAxis,light);
      float aa=1./radius;
      float mask=ease(.63*aa,-.63*aa,d);
      // A contact shadow and the narrow caustic cast by the far side of the glass.
      float ground=distanceToGlass(p+turn(-a)*light*.071);
      float shadow=(.21*exp(-max(ground,0.)*15.)+.29*exp(-max(d,0.)*54.))*u_shadow;
      float caustic=bell((d-.028+.032*lit)/(.021+aa))*pow(sat(-lit+.045),1.8);
      vec3 under=plain*(1.-shadow*ease(.32,.19,d))+.145*caustic*u_sheen*mix(c0,vec3(1.),.86);
      if(mask<=0.)return under;
      vec2 domed=p/vec2(u_aspect,1.);
      float b=sat(1.+d/u_bevel);
      float shoulder=sqrt(max(.003,1.-b*b));
      float groove=sin(b*pi)*sin(b*tau*u_flutes)*u_fluteDepth;
      float slope=b/shoulder+.58*groove;
      vec2 grad=.73*u_curvature*domed/vec2(u_aspect,1.)+slope*axis;
      vec3 N=normalize(vec3(turn(a)*grad,1.));
      float thickness=max(.035,.255+.365*u_curvature*(1.-dot(domed,domed))-u_bevel*(1.-shoulder)*.47);
      float lift=.375*(1.-.52*ease(.55,.98,b));
      float n=u_refraction;
      float split=.018*u_dispersion;
      vec2 scale=radius/res;
      vec2 green=travel(N,n,thickness,lift);
      vec2 red=travel(N,n-split,thickness,lift);
      vec2 blue=travel(N,n+split,thickness,lift);
      vec3 glass=vec3(plate(uv+red*scale).r,plate(uv+green*scale).g,plate(uv+blue*scale).b);
      // The cut lip reflects its immediate surroundings at grazing incidence.
      float mirrorWeight=ease(.78,1.,b)*.91;
      vec3 local=plate(uv-.072*worldAxis*scale);
      glass=mix(glass,local,mirrorWeight);
      // Edge density, reflected softboxes and a pair of very narrow polished lips.
      float fresnel=pow(1.-N.z,4.);
      vec3 ref=reflect(vec3(0.,0.,-1.),N);
      float key=bell((dot(ref.xy,light)-.69)*7.4)*ease(-.22,.47,lit);
      float bounce=bell((dot(ref.xy,light)+.81)*13.)*ease(-.2,.9,-lit);
      float silhouette=bell((d+1.24*aa)/max(.0058,aa));
      float rim=bell((b-.87)*19.)*.265+silhouette*.77;
      float shade=.068*b+.35*fresnel+.13*bell((b-.94)*28.);
      glass*=mix(vec3(1.),c0,.021+.42*b*b);
      glass*=1.-shade;
      float glint=(.29*key+.18*bounce)*(.19+.86*b)+rim*(.29+.71*pow(abs(lit),1.2));
      glint+=.19*groove*lit+.39*fresnel*sat(lit+.36);
      float strip=bell((b-.54)*12.)*pow(sat(lit),3.)*.28;
      glint+=strip+.071*bell((dot(p,vec2(.46,.79))+.68)*4.);
      glass=mix(glass,vec3(1.),sat(glint*u_sheen));
      return mix(under,glass,mask);
    }`
    // Cache a ray map in lens coordinates on browsers without WebGL2.
    // Translating the lens then requires only a source lookup and the cached lighting.
    let atlas=null
    function discard(){
     if(atlas)atlas.tile.width=atlas.tile.height=1
     atlas=null
    }
    dispose(discard)
    function footprint(W,H){
     const r=max(1,extent(W,H))
     const hw=ceil(r*(o.aspect*abs(ca)+abs(sa)+.325))
     const hh=ceil(r*(o.aspect*abs(sa)+abs(ca)+.325))
     const k=min(1,sqrt(340000/(4*hw*hh)))
     const tile=element('canvas'),nx=tile.width=max(1,round(2*hw*k)),ny=tile.height=max(1,round(2*hh*k))
     const g=tile.getContext('2d')
     const RGBA=g.createImageData(nx,ny)
     const data=sheet.getContext('2d').getImageData(0,0,W,H).data
     const map=new Float32Array(nx*ny*13)
     const tint=rgb(o.tint).map(v=>v/255),lx=-.5741,ly=-.8188
     const bell=x=>exp(-x*x)
     const aa=1/(r*k)
     const dist=(x,y)=>{
       const u=abs(x)-o.aspect+o.roundness,v=abs(y)-1+o.roundness
       return hypot(max(0,u),max(0,v))+min(max(u,v),0)-o.roundness
     }
     for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
      const i=13*(x+y*nx)
      const X=((x+.5)/nx*2-1)*hw/r,Y=((y+.5)/ny*2-1)*hh/r
      const p=ca*X+sa*Y,q=-sa*X+ca*Y,d=dist(p,q)
      if(d>.32)continue
      const ax=abs(p)-o.aspect+o.roundness,ay=abs(q)-1+o.roundness
      let gx=max(0,ax),gy=max(0,ay)
      if(gx+gy<1e-6){gx=Number(ax>ay);gy=1-gx}
      const inv=1/hypot(gx,gy)
      gx*=inv*Math.sign(p);gy*=inv*Math.sign(q)
      const lit=(ca*gx-sa*gy)*lx+(sa*gx+ca*gy)*ly
      const cast=dist(p+.071*(ca*lx+sa*ly),q+.071*(-sa*lx+ca*ly))
      const shade=(.21*exp(-max(0,cast)*15)+.29*exp(-max(0,d)*54))*o.shadow*smooth(.32,.19,d)
      const caustic=.145*o.sheen*bell((d-.028+.032*lit)/(.021+aa))*clamp(-lit+.045)**1.8
      const mask=smooth(.63*aa,-.63*aa,d)
      if(mask===0){
       if(shade+caustic>.002){
        map[i+9]=1
        map[i+5]=map[i+6]=map[i+7]=1-shade
        map[i+8]=caustic
       }
       continue
      }
      const b=clamp(1+d/o.bevel),shoulder=sqrt(max(.003,1-b*b))
      const groove=sin(b*PI)*sin(b*tau*o.flutes)*o.fluteDepth
      const slope=b/shoulder+.58*groove
      const U=.73*o.curvature*p/(o.aspect**2)+slope*gx,V=.73*o.curvature*q+slope*gy
      const nz=1/sqrt(1+U*U+V*V),ux=(ca*U-sa*V)*nz,uy=(sa*U+ca*V)*nz
      const thick=max(.035,.255+.365*o.curvature*(1-(p/o.aspect)**2-q*q)-o.bevel*(1-shoulder)*.47)
      const fresnel=(1-nz)**4,lighting=(ux*lx+uy*ly)*2*nz
      const key=bell((lighting-.69)*7.4)*smooth(-.22,.47,lit),bounce=bell((lighting+.81)*13)*smooth(-.2,.9,-lit)
      const lip=bell((d+1.24*aa)/max(.0058,aa))*.77+.265*bell((b-.87)*19)
      const dim=.068*b+.35*fresnel+.13*bell((b-.94)*28)
      let shine=(.29*key+.18*bounce)*(.19+.86*b)+lip*(.29+.71*abs(lit)**1.2)
      shine+=.19*groove*lit+.39*fresnel*clamp(lit+.36)+.071*bell((p*.46+q*.79+.68)*4)
      shine+=bell((b-.54)*12)*clamp(lit)**3*.28
      const glint=clamp(shine*o.sheen)
      const opacity=mask+shade*(1-mask),coverage=mask/opacity
      map[i]=ux;map[i+1]=uy
      map[i+10]=-.072*r*(ca*gx-sa*gy)
      map[i+11]=-.072*r*(sa*gx+ca*gy)
      map[i+12]=.91*smooth(.78,1,b)
      for(let c=0;c<3;c++){
       const index=o.refraction+.018*o.dispersion*(c-1)
       const f=nz/index-sqrt(1-(1-nz*nz)/(index*index))
       const t=f/max(.01,1/index-nz*f)
       const m=(1-nz*nz)*(f*index)**2
       const lift=.375*(1-.52*smooth(.55,.98,b))
       const through=lerp(t*thick+lift*f*index/sqrt(max(.18,1-m)),t*thick*2.7,smooth(.84,1.02,m))
       map[i+2+c]=through*r
       map[i+5+c]=coverage*(1-dim)*(1-glint)*lerp(1,tint[c],.021+.42*b*b)
      }
      map[i+8]=glint*coverage+caustic*(1-mask)/opacity;map[i+9]=opacity
     }
     return {source:sheet,tile,g,data,RGBA,map,hw,hh,nx,ny}
    }
    function software(){
     const W=sheet.width,H=sheet.height
     if(atlas?.source!==sheet){discard();atlas=footprint(W,H)}
     const {tile,g,data,RGBA,map,hw,hh,nx,ny}=atlas
     const left=round(W*view.pointerX)-hw,top=round(H*view.pointerY)-hh
     const out=RGBA.data
     const mirror=(p,n)=>p>=0&&p<n?p:n-1-abs(n-mod(p+.5,2*n))+.5
     const sampleChannel=(x,y,c)=>{
       const px=clamp(mirror(x,W),0,W-1),py=clamp(mirror(y,H),0,H-1)
       const ax=floor(px),ay=floor(py),i=(ax+ay*W)*4+c,dx=ax===W-1?0:4,dy=ay===H-1?0:4*W
       const mx=px-ax,my=py-ay
       return lerp(lerp(data[i],data[i+dx],mx),lerp(data[i+dy],data[i+dy+dx],mx),my)
     }
     for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
       const pix=y*nx+x,m=pix*13
       if(map[m+9]===0)continue
       const u=left+(x+.5)/nx*2*hw-.5,v=top+(y+.5)/ny*2*hh-.5
       if(u<-.5||u>=W||v<-.5||v>=H){out[4*pix+3]=0;continue}
       for(let c=0;c<3;c++){
         const dist=map[m+2+c]
         let sample=sampleChannel(u+map[m]*dist,v+map[m+1]*dist,c)
         if(map[m+12])sample=lerp(sample,sampleChannel(u+map[m+10],v+map[m+11],c),map[m+12])
         out[4*pix+c]=sample*map[m+5+c]+255*map[m+8]
       }
       out[4*pix+3]=255*map[m+9]
     }
     g.putImageData(RGBA,0,0)
     ctx.setTransform(1,0,0,1,0,0)
     ctx.drawImage(sheet,0,0)
     ctx.drawImage(tile,left,top,hw*2,hh*2)
    }
    const render=fragment({win,doc,ctx,dispose,on,request,plate:()=>sheet,engaged:()=>Number(engaged),quality:()=>4800000},material,view,software)
    return(w,h,t,dt,ratio)=>{
     const W=canvas.width,H=canvas.height,key=W+'/'+H
     if(cached!==key){
       cached=key;substrate(W,H)
       if(o.interactive){host.tabIndex=sheet?0:-1;host.setAttribute('aria-disabled',String(!sheet))}
     }
     if(!sheet){grip.hidden=true;return}
     const ease=reduced||o.lag===0||drag?1:1-exp(-max(.012,dt)/o.lag)
     for(let i=0;i<2;i++)focus[i]=lerp(focus[i],aim[i],ease)
     moving=abs(aim[0]-focus[0])+abs(aim[1]-focus[1])>.00015
     if(moving)animate()
     else {focus[0]=aim[0];focus[1]=aim[1]}
     const orbit=(!engaged&&speed())?1:0
     view.pointerX=clamp(focus[0]+orbit*.079*sin(t))
     view.pointerY=clamp(focus[1]+orbit*.044*sin(t*1.6))
     grip.hidden=!o.interactive||compare
     if(compare){
       ctx.setTransform(1,0,0,1,0,0)
       ctx.drawImage(sheet,0,0)
       return
     }
     const half=extent(w,h)
     if(o.interactive)Object.assign(grip.style,{
       left:(view.pointerX*w-half*o.aspect)+'px',top:(view.pointerY*h-half)+'px',
       width:(2*half*o.aspect)+'px',height:(2*half)+'px',
       borderRadius:half*o.roundness+'px',transform:'rotate('+o.angle+'deg)'
     })
     render(w,h,t,dt,ratio)
    }
  }
}
