// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "image": "media/outdoor/outdoor-35.webp",
  "pointerX": 0.36,
  "pointerY": 0.416,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Align the cover plates",
  "paper": "#29172b",
  "colors": [
    "#ffd4ea",
    "#ff875b",
    "#fbf7f9"
  ],
  "backImage": "",
  "maskImage": "",
  "title": "Kinetic",
  "weight": 736,
  "aspect": 0.85,
  "separation": 0.432,
  "angle": -46,
  "tilt": 48,
  "twist": 17,
  "light": 0.847,
  "speed": 0.218,
  "scale": 0.82,
  "inset": 0.052,
  "focusX": 0.57,
  "focusY": 0.63,
  "grain": 0.119,
  "seed": 47,
  "composition": "Cover",
  "markImage": "",
  "presenter": "",
  "subject": "",
  "date": "",
  "time": "",
  "venue": "",
  "note": "",
  "tintPhoto": true,
  "texture": 7,
  "contrast": 1.37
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
// Plate recipe shared with the Formtag print master. See sites/formtag/duotone.mjs.
const pressTone=(()=>{
  const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const toSrgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
  function oklab([r, g, b]) {
    r = toLin(r); g = toLin(g); b = toLin(b);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  function fromOklab([L, A, B]) {
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const f = (v) => Math.min(1, Math.max(0, toSrgb(v)));
    return [f(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), f(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), f(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
  }
  const mix = (a, b, t) => { const p = oklab(a), q = oklab(b); return fromOklab([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]); };
  // a ramp of n colours from stops [[t, colour], ...], mixed in OKLab
  function ramp(stops, n = 1024) {
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      let k = 0; while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
      const [t0, a] = stops[k], [t1, b] = stops[k + 1];
      const c = mix(a, b, Math.min(1, Math.max(0, (t - t0) / (t1 - t0 || 1))));
      out[i * 3] = c[0]; out[i * 3 + 1] = c[1]; out[i * 3 + 2] = c[2];
    }
    return out;
  }
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
const color=s=>{
 if(typeof s!=='string'||!/^#[0-9a-f]{6}$/i.test(s))throw Error('Use six-digit hex colors.')
 return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255)
}
const limit=x=>Math.min(1,Math.max(0,x))
function transition(x){const t=limit(x);return t*t*(3-2*t)}
const luminance=([r,g,b])=>.2126*toLin(r)+.7152*toLin(g)+.0722*toLin(b)
// Precompute a second gradient ramp in sRGB including an allowance for the full grain excursion.
// The bound is defined for opaque pixels inside the rectangle before other layers or blending.
function bounded(base,grain,quiet){
 const ink=luminance(color(quiet.text)),ratio=quiet.minContrast??4.5
 if(!Number.isFinite(ratio)||ratio<1||ratio>21)throw Error('Contrast must be between 1 and 21.')
 const high=1.05/(ink+.05),low=(ink+.05)/.05
 const light=quiet.tone?quiet.tone==='light':high>low
 if((light?high:low)<ratio)throw Error('This ink and background cannot reach the requested contrast.')
 const end=light?1:0,safe=new Float32Array(base.length),margin=(grain+1)/255
 for(let i=0;i<base.length;i+=3){
  const at=d=>[0,1,2].map(k=>base[i+k]*(1-d)+end*d)
  const test=d=>{
   const l=luminance(at(d).map(s=>limit(s+(light?-1:1)*margin)))
   return light?(l+.05)/(ink+.05)>=ratio:(ink+.05)/(l+.05)>=ratio
  }
  if(!test(1))throw Error('Reduce grain or adjust the requested text contrast.')
  let a=0,b=test(0)?0:1
  for(let n=0;b&&n<11;n++){const m=(a+b)*.5;if(test(m))b=m;else a=m}
  safe.set(at(b),i)
 }
 return {light,safe}
}
function tonePixels(d,W,H,{darks='#090908',lights='#fff9ea',mid='#7b7b74',tint='#000000',amount=0,grain=1.5,contrast=1,quiet=null,seed=19}={}){
 if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||!ArrayBuffer.isView(d)||d.BYTES_PER_ELEMENT!==1||d.length!==W*H*4)throw Error('Pass the RGBA bytes and correct pixel dimensions.')
 if(![amount,grain,contrast,seed].every(Number.isFinite)||grain<0||grain>255||amount<0||amount>1||contrast<0)throw Error('Check grain, amount, contrast and seed.')
 const ink=color(darks),paper=color(lights),accent=color(tint),b=color(mid),rand=rng(seed)
 const ra=ramp([[0,mix(ink,accent,.2*amount)],[.55,mix(b,accent,.3*amount)],[1,paper]],256)
 const pad=quiet?.feather??.1,power=quiet?.strength??.78
 if(quiet&&(![quiet.left,quiet.top,quiet.right,quiet.bottom,pad,power].every(v=>Number.isFinite(v)&&v>=0&&v<=1)||quiet.left>quiet.right||quiet.top>quiet.bottom||quiet.tone!==undefined&&!['light','dark'].includes(quiet.tone)))throw Error('The reading zone must be an ordered rectangle of fractions from 0 to 1.')
 const bound=quiet?.text?bounded(ra,grain,quiet):null
 const light=bound?bound.light:quiet?.tone==='light'
 const clamp8=n=>Math.min(255,Math.max(0,Math.round(n)))
 for(let y=0,i=0;y<H;y++){
   const vy=quiet?Math.max(0,quiet.top-y/H,y/H-quiet.bottom):0
   for(let x=0;x<W;x++,i+=4){
     let l=(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])/255
     l=limit((l-.5)*contrast/.88+.5)
     let f=0
     if(quiet&&vy<=pad){
       const dx=Math.max(0,quiet.left-x/W,x/W-quiet.right)
       f=pad===0?Number(dx===0):1-transition(Math.sqrt(dx*dx+vy*vy)/pad)
       l=light?l+(1-l)*f*power:l-l*f*power
     }
     const j=Math.round(255*l)*3,dz=(rand()+rand()-1)*grain
     for(let k=0;k<3;k++){
       const v=ra[j+k]
       const corrected=bound&&f?v+f*(bound.safe[j+k]-v):v
       d[i+k]=clamp8(corrected*255+dz)
     }
   }
 }
 return d
}
return tonePixels
})()
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.55,2.6,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-69,69,0.5],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"weight":[200,900,10],"aspect":[0.45,2.4,0.005],"separation":[0,1.05,0.005],"tilt":[-66,68,0.5],"twist":[-48,48,0.5],"light":[0,1,0.005],"inset":[0,0.19,0.001],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"texture":[0,34,0.5],"contrast":[0.4,2,0.01]}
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
  const host=element('div',root,'view-screen-layers-meeting-along-a-tilted-plane')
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
    // The knob is also the resting phase used by a reduced-motion or paused view.

    // Map a normalized texture to a lattice of projected screen coordinates.
    // Each pair of triangles shares an edge. Extend the clip by a fraction of a
    // device pixel so fractional transforms don't reveal seams on the interior.
    function mesh(image,surface,M=1,N=1,fade=1){
     const iw=image?.naturalWidth||image?.width,ih=image?.naturalHeight||image?.height
     if(!(iw&&ih&&fade>.001))return
     const ax=iw/M,ay=ih/N
     const points=range(N+1,j=>range(M+1,i=>surface(i/M,j/N)))
     const draw=(a,b,c,x,y,X,Y)=>{
       if(!a||!b||!c)return
       const x0=a[0],y0=a[1],xx=b[0]-x0,yx=b[1]-y0,xy=c[0]-x0,yy=c[1]-y0
       if(abs(xx*yy-xy*yx)<.13||min(x0,b[0],c[0])>w||max(x0,b[0],c[0])<0||min(y0,b[1],c[1])>h||max(y0,b[1],c[1])<0)return
       const centerX=x0+(xx+xy)/3,centerY=y0+(yx+yy)/3
       ctx.save();ctx.beginPath()
       for(const p of [a,b,c]){
         const dx=p[0]-centerX,dy=p[1]-centerY,L=.89/(ratio*max(.1,hypot(dx,dy)))
         ctx.lineTo(p[0]+dx*L,p[1]+dy*L)
       }
       ctx.closePath();ctx.clip()
       ctx.transform(xx/X,yx/X,xy/Y,yy/Y,x0,y0)
       ctx.drawImage(image,-x,-y)
       ctx.restore()
     }
     ctx.save();ctx.globalAlpha*=fade
     for(let j=0;j<N;j++)for(let i=0;i<M;i++){
        const a=points[j][i],b=points[j][i+1],c=points[j+1][i],d=points[j+1][i+1]
        draw(a,b,c,ax*i,ay*j,ax,ay);draw(d,c,b,ax*(i+1),ay*(j+1),-ax,-ay)
     }
     ctx.restore()
    }
    const negatives=new Map()
    function plate(image,aspect,maxWidth=576,dx=.5,dy=.5){
     if(!image?.naturalWidth)return null
     const key=[aspect,maxWidth,dx,dy].join('|')
     if(!negatives.has(image))negatives.set(image,new Map())
     const group=negatives.get(image)
     if(group.has(key))return group.get(key)
     const p=element('canvas');p.width=min(maxWidth,round(image.naturalWidth*1.1));p.height=round(p.width/max(.22,aspect))
     show(image,0,0,p.width,p.height,'cover',dx,dy,p.getContext('2d'));group.set(key,p)
     return p
    }

    // Coordinates are measured in units of one object's height, with +z toward
    // the eye. Faces are ordered before projection, keeping edges at steep angles.
    function project(cx,cy,size,yaw=0,pitch=0,roll=0,lens=4.8){
     const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll)
     const points=[],planes=[]
     function at(x,y,z){
       const X=x*a+z*b,D=z*a-x*b,Y=c*y-d*D,Z=y*d+c*D
       const scale=size*lens/max(.2,lens-Z)
       return [cx+scale*(X*e-Y*f),cy+scale*(X*f+Y*e),Z]
     }
     function plane(from,du,dv,mat){
       if(!mat)return
       const lookup=(u,v)=>at(from[0]+u*du[0]+v*dv[0],from[1]+u*du[1]+v*dv[1],from[2]+u*du[2]+v*dv[2])
       const A=lookup(0,0),B=lookup(1,0),C=lookup(1,1),D=lookup(0,1)
       const area=(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])
       if(area<.012)return
       const depth=(A[2]+B[2]+C[2]+D[2])*.25
       const corners=[A,B,C,D]
       points.push(...corners);planes.push({corners,depth,mat,lookup})
     }
     function block(x,y,z,X,Y,Z,surface){
        const t=typeof surface==='string'?{all:surface}:surface
        const l=x-X*.5,r=l+X,u=y-Y*.5,v=u+Y,b=z-Z*.5,f=b+Z
        const main=t.all
        plane([l,u,f],[X,0,0],[0,Y,0],t.front||main)
        plane([r,u,b],[-X,0,0],[0,Y,0],t.back||main)
        plane([l,u,b],[0,0,Z],[0,Y,0],t.left||main)
        plane([r,u,f],[0,0,-Z],[0,Y,0],t.right||main)
        plane([l,u,b],[X,0,0],[0,0,Z],t.top||main)
        plane([l,v,f],[X,0,0],[0,0,-Z],t.bottom||main)
     }
     function flush(){
       for(const {mat,corners,lookup} of planes.sort((a,b)=>a.depth-b.depth)){
          const style=typeof mat==='string'?{color:mat}:mat
          const {color,image,tint,edge,steps=4,fade=1}=style
          ctx.save()
          if(color)poly(corners,color,color,.62)
          if(image)mesh(image,lookup,steps,steps,fade)
          if(tint)poly(corners,tint)
          if(edge)poly(corners,'',edge,.76,true)
          ctx.restore()
       }
       planes.length=0
     }
     const bounds=()=>{const xs=points.map(a=>a[0]),ys=points.map(a=>a[1])
        return points.length?[(min(...xs)+max(...xs))*.5,(min(...ys)+max(...ys))*.5,max(...xs)-min(...xs),max(...ys)-min(...ys)]:[cx,cy,0,0]
     }
     return {at,plane,block,flush,bounds}
    }
    function ground(x,y,a,b,color){
     if(!(a>0&&b>0))return
     ctx.save();ctx.translate(x,y);ctx.scale(a,b)
     circle(ctx,0,0,1,stops(ctx.createRadialGradient(0,0,0,0,0,1),[color,'rgba(0,0,0,0)']))
     ctx.restore()
    }

    const stock=load(o.backImage),headline=load(o.maskImage)
    let sheets=null
    // Keep canvas sources by reference. An edit does not produce a new
    // compressed texture or a URL. Low-res assets remain preview fallbacks.
    on(root,'print:layers',ev=>{
     if(ev.target!==root)return
     if(ev.detail===null)sheets=null
     else{
      const {base,picture,ink}=ev.detail||{}
      if(![base,picture,ink].every(p=>p instanceof win.HTMLCanvasElement&&p.width>0&&p.height>0))return
      sheets={base,picture,ink}
     }
     request()
    })
    const A=o.aspect,n=976,labelLayer=element('canvas')
    labelLayer.width=round(n*A);labelLayer.height=n
    const g=labelLayer.getContext('2d')
    const imageLayer=element('canvas'),emblem=load(o.markImage)
    imageLayer.width=labelLayer.width;imageLayer.height=n
    let developed=false
    const posterMode=o.composition==='Poster',typesetPicture=posterMode||o.composition==='Event'
    function eventImage(){
     if(!developed&&art?.naturalWidth){
       const g=imageLayer.getContext('2d',{willReadFrequently:posterMode})
       const top=posterMode?655/1414:.298,height=posterMode?577/1414:.397
       developed=show(art,0,n*top,labelLayer.width,n*height,'cover',o.focusX,o.focusY,g)
       if(developed&&posterMode&&o.tintPhoto){
         const p=g.getImageData(0,0,imageLayer.width,n)
         pressTone(p.data,imageLayer.width,n,{darks:c(2),mid:c(1),lights:c(0),grain:o.texture,contrast:o.contrast,seed:o.seed})
         g.putImageData(p,0,0)
       }
     }
     return imageLayer
    }
    function posterType(){
     const X=labelLayer.width/1000,Y=n/1414
     function set(text,x,y,w,h,track=-.076){
       if(!text)return
       const words=String(text).trim()
       if(!words)return
       g.save()
       const em=130
       g.font=o.weight+' '+em+'px '+face
       g.letterSpacing=em*track+'px'
       g.textAlign='left'
       g.textBaseline='alphabetic'
       const m=g.measureText(words)
       const fit=min(X*w/max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight||m.width),Y*h/max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
       g.translate(X*x,Y*y)
       g.scale(fit,fit)
       g.fillText(words,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)
       g.restore()
     }
     set(o.subject,55,46,890,236)
     set(o.title,46,304,910,335)
     g.fillRect(X*57,Y*1280,X*886,max(1,Y*4))
     set([o.date,o.time].filter(Boolean).join(' / '),59,1311,361,55,-.04)
     set(o.venue,477,1311,466,55,-.04)
    }
    function flyer(){
     const X=labelLayer.width
     const L=X*.043,R=X-L,usable=R-L
     function rule(y){g.fillRect(L,y*n,usable,n*.003)}
     function text(value,x,y,limit,em,side='left',weight=o.weight){
       if(!value)return
       const set=e=>{g.font=weight+' '+e+'px '+face;g.letterSpacing=e*.003+'px'}
       set(n*em)
       const size=n*em*min(1,limit/max(1,g.measureText(value).width))
       set(size)
       g.textAlign=side;g.textBaseline='middle'
       g.fillText(value,x,y*n,limit)
     }
     const mark=min(.092*X,n*.055)
     const left=show(emblem,L,.054*n-mark*.51,mark,mark,'contain',.5,.5,g)?L+mark*1.1:L
     text(o.presenter,left,.054,X*.58-left,.053)
     text(o.subject,R,.054,X*.34,.038,'right',510)
     rule(.099)
     text(o.title,L,.19,usable,.151)
     rule(.72)
     text(o.date,L,.79,X*.59,.086)
     text(o.time,R,.79,X*.294,.086,'right')
     text(o.venue,L,.881,usable,.064)
     rule(.932)
     text(o.note,L,.964,usable,.032,'left',510)
    }
    if(emblem)on(emblem,'load',()=>{if(alive){typeset();request()}})
    function typeset(){
     const X=labelLayer.width
     g.clearRect(0,0,X,n);g.fillStyle=c(2)
     if(posterMode){posterType();return}
     if(o.composition==='Event'){flyer();return}
     g.font=o.weight+' '+n*.307+'px '+face
     g.letterSpacing=-n*.016+'px'
     g.textBaseline='top';g.textAlign='center'
     g.fillText(o.title,X*.49,n*.037,X*(1-2*o.inset)*.93)
    }
    typeset()
    doc.fonts?.ready.then(()=>{if(alive){typeset();request()}})
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=through(t,dt)
     const k=1-smooth(.036,.944,x),u=o.separation*k
     const D=min(h,w/A),V=D*o.scale/(1+u*.955)
     const S=project(w*.5,h*.5,V,k*o.angle*rad,(o.tilt+(y-.5)*a*18)*rad*k,o.twist*rad*k,5.263)
     const rim=rgba(c(2),k*o.light)
     const light=ctx.createRadialGradient(.5*w,.51*h,0,w*.5,.5*h,h*.797)
     rect(0,0,w,h,stops(light,[mix(paper,c(1),k*.592),paper]))
     for(const sign of [-1,0,1]){
        const points=[[-A/2,-.5],[A/2,-.5],[A/2,.5],[-A/2,.5]].map(([x,y])=>S.at(x,y,sign*u).slice(0,2))
        ctx.save();ctx.shadowBlur=D*.101*ratio;ctx.shadowColor=rgba(c(1),k*o.light)
        poly(points,'',rgba(c(0),.481*k),D*.011,true);ctx.restore()
     }
     const p=o.inset
     const W=A-2*p,H=1-2*p
     const edge=mix(c(0),paper,.361)
     S.block(0,0,-u-.018,A,1,.028,{all:edge,front:{image:sheets?.base||plate(stock,A,792),color:c(0),edge:rim,steps:6}})
     S.block(0,0,0,W,H,.004,{all:edge,front:{color:(sheets||typesetPicture||o.composition==='Layers')?'':c(1),image:sheets?.picture||(typesetPicture?eventImage():plate(art,W/H,809,o.focusX,o.focusY)),steps:6,edge:rim}})
     S.plane([-A*.5,-.5,u+.018],[A,0,0],[0,1,0],{image:sheets?.ink||plate(headline,A,971)||labelLayer,tint:rgba(c(0),.105*k),edge:rim,steps:6})
     S.flush()
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
