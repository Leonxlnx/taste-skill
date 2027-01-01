// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/scroll/ballet.webp",
  "backdrop": "image",
  "fit": "cover",
  "zoom": 1,
  "focusX": 0.475,
  "focusY": 0.755,
  "paper": "#161521",
  "colors": [
    "#19181f",
    "#84828a",
    "#fffdf7",
    "#87dbfa",
    "#ec98e4",
    "#ffe389"
  ],
  "opening": 0.613,
  "split": 0.5,
  "gather": 0.63,
  "drape": 0.59,
  "width": 8.5,
  "density": 2.5,
  "twist": 3.75,
  "curl": 1.41,
  "length": 0.175,
  "spectrum": 0.94,
  "breeze": 0.36,
  "grain": 0.142,
  "speed": 0.25,
  "scale": 1,
  "strength": 1,
  "seed": 353,
  "interactive": true,
  "label": "Open the curtain",
  "alt": "Two performers on a dark stage"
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"zoom":[1,3,0.005],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"opening":[0,1,0.005],"split":[0.08,0.92,0.005],"gather":[0.05,0.95,0.005],"drape":[0,1,0.005],"width":[3,42,0.5],"density":[0.66,3,0.01],"twist":[0.04,9,0.01],"curl":[0,2,0.01],"length":[0,0.95,0.005],"spectrum":[0,1.3,0.01],"breeze":[0,1,0.01]}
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
  const host=element('div',root,'view-foil-curtain')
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
    const image=o.backdrop==='image'?load(o.image):null
    const paint=colors(o,defaults),stops=range(6,i=>rgb(paint(i)))
    const base=element('canvas'),g=base.getContext('2d')
    let lastBase=''
    function background(w,h){
     if(o.backdrop==='transparent')return
     const stamp=[canvas.width,canvas.height,image?.naturalWidth].join('/')
     if(stamp!==lastBase){
       base.width=canvas.width;base.height=canvas.height
       const x=base.width,y=base.height
       g.fillStyle=o.paper;g.fillRect(0,0,x,y)
       if(image?.naturalWidth){
         const iw=image.naturalWidth,ih=image.naturalHeight
         const z=o.zoom*(o.fit==='contain'?min:max)(x/iw,y/ih)
         g.imageSmoothingQuality='high'
         g.drawImage(image,(x-iw*z)*o.focusX,(y-ih*z)*o.focusY,iw*z,ih*z)
       }
       lastBase=stamp
     }
     ctx.drawImage(base,0,0,w,h)
    }
    if(image&&o.alt)description(o.alt)
    dispose(()=>{base.width=base.height=1})
    let opening=o.opening,target=opening,pressed=null,slider=null
    function change(value,immediate=false,notify=true){
     target=clamp(value)
     if(immediate||reduced)opening=target
     if(slider){
       slider.setAttribute('aria-valuenow',String(round(target*100)))
       slider.setAttribute('aria-valuetext',round(target*100)+'% open')
     }
     if(notify)host.dispatchEvent(new win.CustomEvent('curtainchange',{bubbles:true,detail:{opening:round(target*1000)/1000}}))
     request()
    }
    if(o.interactive){
     slider=element('div',host,'curtain')
     slider.tabIndex=0
     slider.setAttribute('role','slider')
     slider.setAttribute('aria-label',o.label||'Curtain')
     slider.setAttribute('aria-valuemin','0')
     slider.setAttribute('aria-valuemax','100')
     const flip=()=>change(target>=.5?0:1)
     on(slider,'keydown',e=>{
       const step=e.shiftKey ? .1 : .02
       const next={ArrowLeft:target-step,ArrowDown:target-step,ArrowUp:target+step,ArrowRight:target+step,PageUp:target+.1,PageDown:target-.1,Home:0,End:1,Escape:o.opening}[e.key]
       if(next!==undefined){e.preventDefault();change(next)}
       if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)flip()}
     })
     on(slider,'pointerdown',e=>{
       if(pressed||e.button!==0||!e.isPrimary)return
       const [x]=point(e)
       pressed={id:e.pointerId,x,start:opening,sign:x<w*o.split?-1:1,drag:false}
       slider.setPointerCapture(e.pointerId)
     })
     on(slider,'pointermove',e=>{
       if(e.pointerId!==pressed?.id)return
       const dx=point(e)[0]-pressed.x
       if(abs(dx)>4)pressed.drag=true
       if(pressed.drag)change(pressed.start+dx*pressed.sign/(w*.46),true)
     })
     on(slider,'pointerup',e=>{
       if(e.pointerId!==pressed?.id)return
       if(!pressed.drag)flip()
       pressed=null
     })
     on(slider,'lostpointercapture',e=>{if(pressed?.id===e.pointerId)pressed=null})
     on(slider,'pointercancel',e=>{if(pressed?.id===e.pointerId){change(pressed.start,true);pressed=null}})
     on(slider,'click',e=>{if(e.detail===0)flip()})
     change(target,true,false)
    }
    // One set of strip parameters drives the hardware and CPU paths.
    let strips=[],lastWidth='',unit=1,revision=0
    function arrange(w,h){
     const key=w+'x'+h
     if(key===lastWidth)return
     lastWidth=key;revision++
     unit=clamp(o.width*o.scale*pow(min(w,h)/600,.68),w/415,max(3,w/14))
     const r=random(o.seed),count=clamp(round(w*o.density/unit),24,530)
     strips=[]
     for(let i=0;i<count;i++){
       const x=(i+r())/count
       const side=x<o.split?-1:1
       const size=(.49+.88*r())*unit
       const z=r(),phase=r()*tau,turns=(r()*.79+.48)*o.twist*PI*(r()<.5?-1:1)
       const start=r()*tau,accent=r(),span=1.095-o.length*pow(r(),4)
       strips.push({x,side,z,size,phase,turns,start,accent,span})
     }
     strips.sort((a,b)=>a.z-b.z)
    }

    const vertex="#version 300 es\nprecision highp float;\nlayout(location=0) in vec4 strand;\nlayout(location=1) in vec4 spin;\nlayout(location=2) in vec2 body;\nuniform vec2 res;\nuniform vec4 wave;\nuniform vec4 hang;\nuniform vec3 props;\nout float face;\nout float phase;\nout float height;\nflat out vec3 detail;\nvoid main(){\n float u=strand.x, bank=strand.y, z=strand.z, width=strand.w;\n float offset=spin.x, twist=spin.y, a=spin.z;\n float time=wave.w, stepId=float(gl_VertexID/2);\n float edge=2.*float(gl_VertexID%2)-1.;\n float y=stepId*body.x/props.x;\n float air=time*(.73+.43*z)+offset;\n float flutter=sin(9.4*y+a+air)+.48*sin(15.8*y+offset-.52*air);\n float hook=sin(4.7*y+offset+.47*air)+.31*sin(9.71*y+a-air);\n float folded=.48*sin(y*13.8+a)+.19*sin(y*34.7+a*2.7)+.095*sin(y*53.1+offset);\n float angle=offset+twist*y+wave.y*(folded+.23*flutter)+wave.z*.57*sin(y*4.3+air);\n float w=.5*width*max(.025,abs(cos(angle)));\n float pull=mix(hang.x,sqrt(hang.x),1.-smoothstep(.72,1.53,res.x/res.y)), gather=hang.z;\n float top=1.-smoothstep(.0,1.22*gather+.02,y);\n float bottom=smoothstep(gather,1.37,y);\n float curve=.73*top+.39*bottom;\n float distance=bank<0.?hang.y:1.-hang.y;\n float sweep=pull*(1.-hang.w*curve*(1.-smoothstep(.72,1.,pull)))*distance;\n float slide=(.56+.44*sin(27.*u+offset))*(.5-z);\n float drag=.17*wave.y*flutter+.65*wave.y*hook+wave.z*(.6*flutter+.84*sin(4.9*y+time*1.3))*y;\n float drift=width*(drag+slide);\n float opening=sweep*(.912+.116*z+.054*sin(offset*6.+a+y*7.))+pull*pull*pull*pull*props.y*7.;\n float x=res.x*(u+bank*opening)+drift;\n gl_Position=vec4((x+edge*w)/res.x*2.-1.,1.-y*2.,0.,1.);\n face=edge;phase=angle;height=y;detail=vec3(z,a,spin.w);\n}"
    const surface="#version 300 es\nprecision highp float;\nuniform vec3 dye[6];\nuniform vec4 finish;\nin float face;\nin float phase;\nin float height;\nflat in vec3 detail;\nout vec4 outColor;\nvoid main(){\n float z=detail.x,a=detail.y,accent=detail.z;\n float y=height;\n float facet=phase+face*(.048+.036*sin(39.*y+a))+.023*sin(y*96.+a)*sin(y*36.+phase)+.013*sin(y*143.+a);\n float dir=fract(facet*.31831+.37);\n float edgeSize=clamp(fwidth(dir),.001,.041);\n float hot=1.-smoothstep(.077-edgeSize,.077+edgeSize*1.4,abs(dir-.3));\n float stroke=1.-smoothstep(.014-edgeSize,.015+edgeSize,abs(dir-.453));\n float wash=smoothstep(.04,.18,dir)*(1.-smoothstep(.66,.93,dir));\n float joint=1.-smoothstep(.06,.138,abs(dir-.699));\n float fill=.5+.5*cos(dir*6.28318+1.12);\n float soft=.12+.34*fill+.24*wash+.49*hot+.32*stroke-.27*joint+.12*smoothstep(.71,.78,dir);\n float l=(.49+.51*z)*soft+.038*z+.074*sin(y*6.2+detail.y*.18);\n float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;\n float rim=pow(abs(face),9.);\n l=clamp(.42+(l-.42)*finish.z+rim*(face<0.?.17:-.16)+finish.y*grain*.37,0.,1.);\n vec3 col=mix(mix(dye[0],dye[1],l*2.),mix(dye[1],dye[2],l*2.-1.),step(.5,l));\n float path=fract(facet*1.674+height*4.3+.33*a);\n float shines=smoothstep(.57,.74,accent)*smoothstep(.69,.98,sin(facet*5.25+height*12.+a));\n vec3 diffract=mix(mix(dye[3],dye[4],smoothstep(.02,.42,path)),dye[5],smoothstep(.43,.88,path));\n col=mix(col,diffract,min(.93,shines*finish.x)*(.41+.58*z));\n outColor=vec4(col,1.);\n}"
    function makePainter(){
     const sheet=element('canvas')
     const gl=sheet.getContext('webgl2',{alpha:true,antialias:true,depth:false,stencil:false,powerPreference:'low-power'})
     if(!gl)return null
     let program=null,buffer=null,where={},version=-1
     const uniform=name=>where[name]??(where[name]=gl.getUniformLocation(program,name))
     function init(){
       program=gl.createProgram();where={};version=-1
       for(const [kind,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,surface]]){
         const shader=gl.createShader(kind)
         gl.shaderSource(shader,text);gl.compileShader(shader)
         gl.attachShader(program,shader);gl.deleteShader(shader)
       }
       gl.linkProgram(program)
       if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);program=null;return false}
       gl.useProgram(program)
       buffer=gl.createBuffer()
       gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
       for(let i=0;i<3;i++){
         gl.enableVertexAttribArray(i)
         gl.vertexAttribPointer(i,i===2?2:4,gl.FLOAT,false,40,16*i)
         gl.vertexAttribDivisor(i,1)
       }
       gl.uniform3fv(uniform('dye[0]'),stops.flat().map(n=>n/255))
       gl.uniform4f(uniform('finish'),o.spectrum,o.grain,o.strength,0)
       return true
     }
     if(!init())return null
     on(sheet,'webglcontextlost',e=>{e.preventDefault();program=null;request()})
     on(sheet,'webglcontextrestored',()=>{init();request()})
     dispose(()=>{if(program){gl.deleteBuffer(buffer);gl.deleteProgram(program)}sheet.width=sheet.height=1})
     return (w,h,time,ratio)=>{
       if(!program||gl.isContextLost())return false
       if(version!==revision){
         version=revision
         const s=min(ratio,sqrt(3000000/(w*h)))
         sheet.width=max(1,round(w*s));sheet.height=max(1,round(h*s))
         gl.viewport(0,0,sheet.width,sheet.height)
         gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(strips.flatMap(v=>[v.x,v.side,v.z,v.size,v.phase,v.turns,v.start,v.accent,v.span,0])),gl.STATIC_DRAW)
         gl.uniform2f(uniform('res'),w,h)
         gl.uniform3f(uniform('props'),steps,unit/w,0)
       }
       gl.clear(gl.COLOR_BUFFER_BIT)
       gl.uniform4f(uniform('wave'),0,o.curl,o.breeze,time)
       gl.uniform4f(uniform('hang'),opening,o.split,o.gather,o.drape)
       gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,2*(steps+1),strips.length)
       ctx.drawImage(sheet,0,0,w,h)
       return true
     }
    }
    const steps=170,gpu=makePainter()
    // A 2D scan converter uses the same bank displacement, twists and transmission
    // when WebGL is unavailable. The intermediate stays clear over a live backdrop.
    let raster,scratch,buffer
    function software(w,h,time,ratio){
     const s=min(ratio,sqrt((speed()?340000:2400000)/(w*h)))
     const W=max(1,round(w*s)),H=max(1,round(h*s))
     if(!raster){
       raster=element('canvas');scratch=raster.getContext('2d')
       dispose(()=>{raster.width=raster.height=1})
     }
     if(raster.width!==W||raster.height!==H||!buffer){
       raster.width=W;raster.height=H
       buffer=scratch.createImageData(W,H)
     }
     const dst=buffer.data
     dst.fill(0)
     const spread=lerp(opening,sqrt(opening),1-smooth(.72,1.53,w/h))
     const N=speed()?64:144
     for(const {x:u,side,z,size:width,phase:offset,turns,start:a,accent,span} of strips){
       const distance=side<0?o.split:1-o.split
       const air=time*(.73+.43*z)+offset
       let mid=0,half=0,y0=0,R=0,G=0,B=0
       for(let j=0;j<=N;j++){
         const y=j*span/N
         const flutter=sin(9.4*y+a+air)+.48*sin(15.8*y+offset-.52*air)
         const hook=sin(4.7*y+offset+.47*air)+.31*sin(9.71*y+a-air)
         const folded=.48*sin(y*13.8+a)+.19*sin(y*34.7+a*2.7)+.095*sin(y*53.1+offset)
         const angle=offset+turns*y+o.curl*(folded+.23*flutter)+o.breeze*.57*sin(y*4.3+air)
         const half1=s*.5*width*max(.025,abs(cos(angle)))
         const curve=.73*(1-smooth(0,1.22*o.gather+.02,y))+.39*smooth(o.gather,1.37,y)
         const sweep=spread*(1-o.drape*curve*(1-smooth(.72,1,spread)))*distance
         const slide=(.56+.44*sin(27*u+offset))*(.5-z)
         const drag=.17*o.curl*flutter+.65*o.curl*hook+o.breeze*(.6*flutter+.84*sin(4.9*y+time*1.3))*y
         const pull=sweep*(.912+.116*z+.054*sin(6*offset+a+y*7))+spread**4*unit/w*7
         const mid1=W*(u+side*pull)+s*width*(slide+drag)
         const dir=fract(angle/PI+.37),gloss=abs(dir-.3)
         const hot=1-smooth(.06,.1,gloss),wash=smooth(.04,.18,dir)*(1-smooth(.66,.93,dir))
         const diff=.5+.5*cos(dir*tau+1.12)
         const soft=.12+.34*diff+.24*wash+.49*hot+.32*(1-smooth(.009,.027,abs(dir-.453)))-.27*(1-smooth(.06,.138,abs(dir-.699)))+.12*smooth(.71,.78,dir)
         const lit=(.49+.51*z)*soft+.038*z+.074*sin(y*6.2+a*.18)
         const l=2*clamp(.42+(lit-.42)*o.strength)
         const shine=min(.93,o.spectrum*smooth(.57,.74,accent)*smooth(.69,.98,sin(angle*5.25+y*12+a)))*(.41+.58*z)
         const path=fract(angle*1.674+y*4.3+.33*a)*2
         const f=l<1?0:1,d=path<1?3:4
         const channel=k=>lerp(lerp(stops[f][k],stops[f+1][k],l-f),lerp(stops[d][k],stops[d+1][k],path+3-d),shine)
         const r=channel(0),g=channel(1),b=channel(2)
         const y1=round(y*H)
         for(let v=y0;j&&v<min(H,y1);v++){
           const t=(v+.5-y0)/(y1-y0)
           const x=lerp(mid,mid1,t),dx=lerp(half,half1,t)
           const lo=x-dx,hi=x+dx,stop=min(W,ceil(hi))
           const red=lerp(R,r,t),green=lerp(G,g,t),blue=lerp(B,b,t)
           for(let p=max(0,floor(lo));p<stop;p++){
             const k=(v*W+p)*4
             const cover=min(1,p+1-lo,hi-p,2*dx)
             const a=cover+(1-cover)*dst[k+3]/255
             const f=cover/a
             const edge=(p-lo<.15?22:hi-p<1.46?-23:0)+o.grain*((v*73+p*47)%87-43)
             dst[k]=lerp(dst[k],red+edge,f)
             dst[k+1]=lerp(dst[k+1],green+edge,f)
             dst[k+2]=lerp(dst[k+2],blue+edge,f)
             dst[k+3]=255*a
           }
         }
         mid=mid1;half=half1;R=r;G=g;B=b;y0=y1
         if(y1>=H)break
       }
     }
     scratch.putImageData(buffer,0,0)
     ctx.drawImage(raster,0,0,w,h)
    }
    return (w,h,t,dt,ratio)=>{
     background(w,h)
     if(target!==opening){
       const d=target-opening
       opening=abs(d)<.00015||reduced?target:opening+d*(1-exp(-max(.004,dt)*9.1))
       if(opening!==target)animate()
     }
     if(opening>=1)return
     arrange(w,h)
     ctx.globalAlpha=1-smooth(.955,1,opening)
     if(!gpu?.(w,h,t,ratio))software(w,h,t,ratio)
    }
  }
}
