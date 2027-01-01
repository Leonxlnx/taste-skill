// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "mode": "Image",
  "image": "media/fluent-garden/cherry-blossom.png",
  "mask": "Auto",
  "threshold": 0.5,
  "text": "Aura",
  "font": "\"Unbounded\", Arial, sans-serif",
  "weight": 820,
  "tracking": -0.035,
  "label": "Tilt the light on the metal mark",
  "paper": "#f3f1ea",
  "transparent": false,
  "colors": [
    "#162343",
    "#467eaf",
    "#f6ffff",
    "#491e25",
    "#e4793d",
    "#fff3bf"
  ],
  "scale": 0.8,
  "angle": 33,
  "crease": 0.66,
  "bend": 0.66,
  "offset": 0.255,
  "brushing": 0.29,
  "bevel": 0.01,
  "grain": 0.06,
  "strength": 1,
  "shadow": 0.33,
  "seed": 391,
  "follow": true,
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.13,
  "returnHome": true,
  "speed": 0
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.12,1,0.005],"strength":[0.5,1.3,0.01],"speed":[0,2,0.01],"seed":[0,4294967295,1],"angle":[-180,180,1],"grain":[0,1,0.01],"threshold":[0.02,0.98,0.01],"weight":[100,1000,1],"tracking":[-0.12,0.2,0.005],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"bend":[-1.6,2.1,0.01],"crease":[0,1,0.005],"brushing":[0,1,0.005],"bevel":[0,0.065,0.001],"offset":[0,0.44,0.005],"shadow":[0,1,0.01]}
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
  const host=element('div',root,'view-spun-metal-logo')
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
    const initial=[o.pointerX,o.pointerY],aim=initial.slice(),focus=aim.slice()
    const background=rgb(o.paper)
    host.style.color=background[0]*.23+background[1]*.67+background[2]*.1>137?'#151515':'#f8f8f8'
    const status=element('span',host,'status')
    status.setAttribute('role','status')
    function setAim(x,y){
     aim[0]=clamp(x);aim[1]=clamp(y)
     host.setAttribute('aria-valuenow',String(round(aim[0]*100)))
     host.setAttribute('aria-valuetext','Horizontal '+round(aim[0]*100)+'%, vertical '+round(aim[1]*100)+'%')
     request()
    }
    if(o.follow){
     host.tabIndex=0
     host.setAttribute('role','slider')
     host.setAttribute('aria-label',o.label)
     host.setAttribute('aria-valuemin','0')
     host.setAttribute('aria-valuemax','100')
     host.style.touchAction='pan-y pinch-zoom'
     setAim(...initial)
     const pointAt=e=>{
       if(!e.isPrimary)return
       const [x,y]=point(e)
       setAim(x/w,y/h)
     }
     const leave=()=>{if(o.returnHome)setAim(...initial)}
     on(host,'pointermove',pointAt)
     on(host,'pointerdown',pointAt)
     on(host,'pointerleave',leave)
     on(host,'pointercancel',leave)
     on(host,'blur',leave)
     on(host,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const step=e.shiftKey?.14:.03
       if(e.key==='Home'||e.key==='End')setAim(Number(e.key==='End'),aim[1])
       else if(e.key==='Escape')setAim(...initial)
       else if(e.key==='ArrowRight')setAim(aim[0]+step,aim[1])
       else if(e.key==='ArrowLeft')setAim(aim[0]-step,aim[1])
       else if(e.key==='ArrowUp')setAim(aim[0],aim[1]-step)
       else if(e.key==='ArrowDown')setAim(aim[0],aim[1]+step)
       else return
       e.preventDefault()
     })
    }else description(o.label)
    function follow(dt){
     const m=reduced||o.lag===0?1:1-exp(-max(.01,dt)/o.lag)
     for(let i=0;i<2;i++)focus[i]=lerp(focus[i],aim[i],m)
     if(abs(focus[0]-aim[0])+abs(focus[1]-aim[1])>.00021)animate()
     o.pointerX=focus[0];o.pointerY=focus[1]
    }
    const image=element('img')
    const fromImage=o.mode!=='Text'&&typeof o.image==='string'&&o.image.trim()
    const text=String(o.text||'').trim().replace(/\s+/g,' ')
    const font=o.weight+' 250px '+o.font
    let dirtyMask=true,mask=null,plate=null,field=null
    function renew(){if(alive){dirtyMask=true;request()}}
    if(fromImage){
     image.decoding='async'
     image.crossOrigin='anonymous'
     on(image,'load',renew);on(image,'error',renew)
     image.src=o.image
    }else if(doc.fonts&&text){
     try{doc.fonts.load(font,text).then(renew,()=>{})}catch{}
    }
    dispose(()=>{
     image.removeAttribute('src')
     for(const tile of [mask,plate])if(tile)tile.width=tile.height=1
     mask=plate=field=null
    })
    function layer(width,height){
     const tile=element('canvas')
     tile.width=max(1,round(width));tile.height=max(1,round(height))
     return tile
    }
    // Approximate a Gaussian by three separable box passes. Edges remain smooth at different sizes.
    function soften(src,width,height,radius){
     const a=src.slice(),b=new Float32Array(src.length)
     const radiusPx=max(1,round(radius)),m=1/(2*radiusPx+1)
     function blur(input,out,n,rows,step,stride){
      for(let line=0;line<rows;line++){
       let start=line*stride,sum=0
       for(let j=0;j<=min(n-1,radiusPx);j++)sum+=input[start+j*step]
       for(let j=0;j<n;j++){
        out[start+j*step]=sum*m
        if(j>=radiusPx)sum-=input[start+(j-radiusPx)*step]
        if(j+radiusPx+1<n)sum+=input[start+(j+radiusPx+1)*step]
       }
      }
     }
     for(let pass=0;pass<3;pass++){
      blur(a,b,width,height,1,width)
      blur(b,a,height,width,width,1)
     }
     return a
    }
    // Encode height derivatives for the broad face and its much narrower polished rim.
    function normalMap(alpha,width,height){
     const edge=soften(alpha,width,height,1)
     const radius=max(1,round(o.bevel*min(width,height)))
     const face=soften(alpha,width,height,radius)
     const plate=layer(width,height),g=plate.getContext('2d')
     const pic=g.createImageData(width,height),d=pic.data
     const power=min(1,o.bevel*260)
     for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=x+y*width,l=i-1,r=i+1,t=i-width,b=i+width
      const dx=(x?face[l]:0)-(x<width-1?face[r]:0)
      const dy=(y?face[t]:0)-(y<height-1?face[b]:0)
      const ex=(x?edge[l]:0)-(x<width-1?edge[r]:0)
      const ey=(y?edge[t]:0)-(y<height-1?edge[b]:0)
      d[4*i]=128+127*power*radius*dx*1.43
      d[4*i+1]=128+127*power*radius*dy*1.43
      d[4*i+2]=255*power*hypot(ex,ey)*1.95
      d[4*i+3]=255
     }
     g.putImageData(pic,0,0)
     field=d
     return plate
    }
    function build(){
     dirtyMask=false
     if(fromImage&&!image.naturalWidth){
      if(image.complete)status.textContent='Image unavailable'
      return
     }
     if(!fromImage&&!text){status.textContent='Add a mark or text';return}
     const limit=1240
     const art=layer(1,1),g=art.getContext('2d',{willReadFrequently:true})
     if(fromImage){
      const k=limit/max(image.naturalWidth,image.naturalHeight)
      art.width=max(1,round(k*image.naturalWidth))
      art.height=max(1,round(k*image.naturalHeight))
      g.imageSmoothingQuality='high'
      g.drawImage(image,0,0,art.width,art.height)
     }else{
      const face=()=>{g.font=font;g.letterSpacing=o.tracking*250+'px';g.textBaseline='alphabetic'}
      face()
      const b=g.measureText(text)
      const W=b.actualBoundingBoxLeft+b.actualBoundingBoxRight,H=b.actualBoundingBoxAscent+b.actualBoundingBoxDescent
      const k=(limit-8)/max(W,H,1)
      art.width=ceil(W*k)+8;art.height=ceil(H*k)+8
      face();g.scale(k,k);g.fillText(text,b.actualBoundingBoxLeft+4/k,b.actualBoundingBoxAscent+4/k)
     }
     const width=art.width,height=art.height
     let pic
     try{pic=g.getImageData(0,0,width,height)}
     catch{status.textContent='Unable to read this image';return}
     const d=pic.data
     let mode=fromImage?o.mask:'Alpha'
     if(mode==='Auto'){
      let sum=0,n=0,clear=0
      for(let y=0;y<height;y++)for(let x=0;x<width;x++){
       if(x&&y&&x!==width-1&&y!==height-1)continue
       const i=(x+y*width)*4
       n++;if(d[i+3]<120)clear++
       sum+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]
      }
      mode=clear>n*.08?'Alpha':sum/n>128?'Dark':'Light'
     }
     // Preserve coverage on antialiased edges and drop blank margins before fitting the mark.
     let left=width,top=height,right=-1,bottom=-1
     for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=(x+y*width)*4
      const l=(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])/255
      const v=mode==='Dark'?1-l:mode==='Light'?l:1
      const f=d[i+3]/255*v
      const a=f<=o.threshold?.5*f/o.threshold:.5+.5*(f-o.threshold)/(1-o.threshold)
      const coverage=fromImage?smooth(.14,.86,a):f
      d[i]=d[i+1]=d[i+2]=0
      d[i+3]=round(coverage*255)
      if(d[i+3]>1){left=min(left,x);top=min(top,y);right=max(right,x);bottom=max(bottom,y)}
     }
     if(left>right){status.textContent='No visible shape. Check the mask.';return}
     status.textContent=''
     const W=right-left+1,H=bottom-top+1
     mask=layer(W,H)
     mask.getContext('2d').putImageData(pic,-left,-top)
     const a=new Float32Array(W*H)
     for(let j=0;j<H;j++)for(let i=0;i<W;i++)a[i+j*W]=d[4*(i+left+(top+j)*width)+3]/255
     plate=normalMap(a,W,H)
     art.width=art.height=1
    }
    function size(w,h){
     const k=min(w/mask.width,h/mask.height)*o.scale
     return [k*mask.width,k*mask.height]
    }
    const program=`uniform highp sampler2D plateImage;
    uniform float activeTouch;
    float shine(float x,float k){
     return exp(-k*(1.-cos(x)));
    }
    vec3 paint(vec2 uv,vec2 p) {
     vec2 plate=vec2(textureSize(plateImage,0));
     vec2 axes=plate*min(res.x/plate.x,res.y/plate.y)*u_scale;
     vec2 v=(uv-.5)*res/axes+.5;
     if(any(lessThan(v,vec2(0.)))||any(greaterThan(v,vec2(1.))))return paper;
     vec3 edge=texture(plateImage,v).rgb;
     vec2 slope=(edge.rg*255.-128.)/127.;
     float rim=edge.b;
     float bevel=sat(length(slope));
     vec2 q=(v-.5)*axes/max(axes.x,axes.y);
     float spin=radians(u_angle)+time+4.1*(u_pointerX-.5);
     float tilt=(u_pointerY-.5)*1.8;
     vec2 axis=vec2(cos(spin),sin(spin));
     vec2 center=vec2(u_offset*.8*cos(spin*.76),u_offset*.55*sin(spin*.83)+tilt*.23);
     vec2 z=q-center;
     float r=length(z),angle=atan(z.y,z.x);
     float roll=dot(slope,vec2(-axis.y,axis.x));
     float face=dot(slope,axis);
     float a=angle+spin+u_bend*(1.81*r+.19*sin(7.*r+tilt)+q.x*q.y*1.7)
       +tilt*.48+roll*1.68+face*.63;
     // The broad reflected panels meet a sharper dark fold.
     float facet=.495+.185*cos(2.*a-1.42)+.085*cos(a+.79)-.17*sin(4.*a);
     facet+=.449*shine(a-.62,mix(9.,42.,u_crease))-.481*shine(a-1.13,mix(8.,53.,u_crease));
     facet+=.272*shine(a+1.79,11.)-.284*shine(a+2.18,19.);
     facet+=.118*sin(3.*a+1.7+3.*r)+.133*face;
     float cold=.5+.38*cos(a-.34*sin(a)+r*2.7)+.27*sin(a*2.+tilt+1.7*r)+.21*roll;
     float tint=ease(.03,.94,cold);
     // Fine stationary grooves and a smaller cut at the lip of the bevel.
     float seed=mod(u_seed,313.);
     float width=max(axes.x,axes.y);
     float anchor=radians(u_angle);
     vec2 machine=q-u_offset*vec2(.8*cos(anchor*.76),.55*sin(anchor*.83));
     float arc=length(machine)*width;
     float lines=noise2(vec2(arc*.93+seed,machine.y*2.))-0.5;
     float hair=noise2(vec2(arc*.347+13.,machine.x*3.+seed))-.5;
     facet+=u_brushing*(lines*.286+hair*.081);
     facet=mix(.56,facet,ease(0.,max(.004,1.4/width),r));
     vec3 base=mix(c3,c0,tint);
     vec3 body=mix(c4,c1,tint);
     vec3 light=mix(c5,c2,tint);
     float tone=(facet-.5)*1.087+.5-.17*bevel;
     vec3 color=mix(base,body,ease(-.115,.55,tone));
     color=mix(color,light,ease(.421,1.005,tone));
     float strip=shine(a-.52,145.)+shine(a+2.48,170.);
     color=mix(color,light,sat(.27*strip+.36*pow(bevel,3.)*shine(6.*roll,1.7)));
     float glint=ease(-.47,.36,face*.8-roll*.61+sin(7.*a)*.22);
     vec3 edgeLight=mix(base,light,glint);
     color=mix(color,edgeLight,sat(.86*rim));
     return color;
    }`
    const fallback=()=>{
     const brush=noise(o.seed)
     let W=1,H=1,mw=1,mh=1
     const raster=sampleImage(speed,o,ctx,(ink,pal,base)=>(x,y,t,u,v)=>{
      const X=(u-.5)*W/mw+.5,Y=(v-.5)*H/mh+.5
      if(X<0||Y<0||X>=1||Y>=1)return base
      const index=(floor(X*mask.width)+floor(Y*mask.height)*mask.width)*4
      const sx=(field[index]-128)/127,sy=(field[index+1]-128)/127,rim=field[index+2]/255
      const spin=o.angle*rad+t+(o.pointerX-.5)*4.1,tilt=(o.pointerY-.5)*1.8
      const width=max(mw,mh),qx=(X-.5)*mw/width,qy=(Y-.5)*mh/width
      const dx=qx-o.offset*.8*cos(spin*.76),dy=qy-o.offset*.55*sin(spin*.83)-tilt*.23
      const r=hypot(dx,dy),angle=atan2(dy,dx)
      const roll=-sx*sin(spin)+sy*cos(spin),face=sx*cos(spin)+sy*sin(spin)
      const a=angle+spin+o.bend*(1.81*r+.19*sin(7*r+tilt)+qx*qy*1.7)+tilt*.48+roll*1.68+face*.63
      const shine=(k,s)=>exp(-s*(1-cos(k)))
      let f=.495+.185*cos(2*a-1.42)+.085*cos(a+.79)-.17*sin(4*a)
      f+=.449*shine(a-.62,lerp(9,42,o.crease))-.481*shine(a-1.13,lerp(8,53,o.crease))
      f+=.272*shine(a+1.79,11)-.284*shine(a+2.18,19)
      f+=.118*sin(3*a+1.7+3*r)+.133*face-.17*hypot(sx,sy)
      const anchor=o.angle*rad,mark=hypot(qx-o.offset*.8*cos(anchor*.76),qy-o.offset*.55*sin(anchor*.83))
      f+=o.brushing*.275*(brush(mark*width*.9,sin(angle)*.12)-.5)
      f=lerp(f,smooth(-.47,.36,face*.8-roll*.61+sin(7*a)*.22),rim*.86)
      const tint=smooth(.03,.94,.5+.38*cos(a-.34*sin(a)+r*2.7)+.27*sin(a*2+tilt+1.7*r)+.21*roll)
      const low=smooth(-.115,.55,f),high=smooth(.421,1.005,f)
      const color=[]
      for(let k=0;k<3;k++){
       const tone=i=>lerp(lerp(pal[i][k],pal[i+1][k],low),pal[i+2][k],high)
       color[k]=lerp(tone(3),tone(0),tint)
      }
      return color
     })
     return(w,h,t)=>{
      W=w;H=h;[mw,mh]=size(w,h)
      raster(w,h,t)
     }
    }
    const shade=fragment({win,doc,ctx,dispose,on,request,plate:()=>plate,engaged:()=>0,quality:()=>speed()?1600000:0},program,o,fallback())
    return(w,h,t,dt,ratio)=>{
     follow(dt)
     if(dirtyMask)build()
     if(mask&&plate){
       const [mw,mh]=size(w,h)
       const x=(w-mw)/2,y=(h-mh)/2
       shade(w,h,t,dt,ratio)
       ctx.imageSmoothingQuality='high'
       ctx.globalCompositeOperation='destination-in'
       ctx.drawImage(mask,x,y,mw,mh)
       ctx.globalCompositeOperation='destination-over'
       if(o.shadow>0&&!o.transparent){
        ctx.save()
        ctx.globalAlpha=o.shadow
        const unit=min(mw,mh)*ratio
        ctx.shadowColor='rgba(0,0,0,.62)'
        ctx.shadowOffsetY=unit*.022;ctx.shadowBlur=unit*.038
        ctx.drawImage(mask,x,y,mw,mh)
        ctx.shadowColor='rgba(0,0,0,.82)'
        ctx.shadowOffsetY=unit*.003;ctx.shadowBlur=unit*.005
        ctx.drawImage(mask,x,y,mw,mh)
        ctx.restore()
       }
     }
     if(!o.transparent){ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)}
    }
  }
}
