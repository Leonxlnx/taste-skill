// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.19,
  "follow": true,
  "returnHome": true,
  "paper": "#090a0d",
  "colors": [
    "#eff7f3",
    "#88afaa"
  ],
  "label": "Turn a bitmap sculpture of a crested kingfisher",
  "speed": 0.68,
  "angle": 5,
  "lightAngle": -42,
  "tilt": 9,
  "pitch": 7.45,
  "aspect": 1.015,
  "style": "Type",
  "alphabet": ".:;=+otWM",
  "threshold": 0.058,
  "gain": 1.31,
  "contrast": 0.97,
  "rim": 0.54,
  "zoom": 0.99,
  "turn": 360,
  "frames": [
    {
      "src": ""
    }
  ]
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"angle":[-180,180,1],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"lightAngle":[-135,135,1],"tilt":[-5,24,0.5],"pitch":[3,17,0.1],"aspect":[0.68,1.8,0.01],"threshold":[0,0.48,0.002],"gain":[0.54,2.4,0.01],"contrast":[0.5,2,0.01],"rim":[0,0.9,0.01],"zoom":[0.54,1.08,0.01],"turn":[45,720,1]}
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
  const host=element('div',root,'view-rotating-figure-in-a-coarse-bitmap')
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

    const buildSculpture=()=>{
     const positions=[],faces=[]
     const unit=a=>{const k=hypot(...a)||1;return a.map(x=>x/k)}
     function surface(fn,n,m,metal=.91){
       const start=positions.length,epsilon=.00008
       for(let j=0;j<=m;j++){
         let t=j/m
         for(let i=0;i<n;i++){
           let u=i/n
           const v=fn(u,t),opposite=fn(u+.5,t)
           const a=fn(u+epsilon,t),b=fn(u-epsilon,t)
           const f=fn(u,min(1,t+epsilon)),g=fn(u,max(0,t-epsilon))
           const [p,q,r]=a.map((k,h)=>k-b[h]),[s,l,vz]=f.map((k,h)=>k-g[h])
           let normal=unit([q*vz-r*l,r*s-p*vz,p*l-q*s])
           if(normal.reduce((z,k,h)=>z+k*(v[h]-opposite[h]),0)<0)normal=normal.map(k=>-k)
           positions.push(...v,...normal,metal)
           if(j<m){
             const x=start/7+j*n+i,y=start/7+j*n+(i+1)%n
             faces.push(x,y,y+n,x,y+n,x+n)
           }
         }
       }
     }
     // Cubic sections with nonnegative radii. Angle u runs once around each section.
     function curves(section,t){
       let i=min(section.length-2,floor(t*(section.length-1))),f=t*(section.length-1)-i
       const a=section[max(i-1,0)],b=section[i],c=section[i+1],d=section[min(i+2,section.length-1)]
       return b.map((q,i)=>q+.5*f*((c[i]-a[i])+f*(2*a[i]-5*q+4*c[i]-d[i]+f*(3*q-a[i]-3*c[i]+d[i]))))
     }
     function shape(points,albedo,columns=22,rows=18,axis=1){
      surface((u,t)=>{
        let [p,v,a,b,z=0]=curves(points,t)
        let e=max(.002,a)*cos(u*tau),f=max(.002,b)*sin(u*tau)
        return axis===1?[v+e,p,z+f]:axis===0?[p,v+e,z+f]:[v+e,z+f,p]
      },columns,rows,albedo)
     }
     function ell(x,y,z,a,b,d,shade=1,n=14,m=9){
        surface((u,t)=>[x+a*cos(u*tau)*sin(.001+(PI-.002)*t),y-b*cos(.001+(PI-.002)*t),z+d*sin(u*tau)*sin(.001+(PI-.002)*t)],n,m,shade)
     }
     function ring(y,r,R,tube,metal){
       surface((u,v)=>[(r+tube*cos(u*tau))*cos(v*tau),y+tube*sin(u*tau),(R+tube*cos(u*tau))*sin(v*tau)],10,42,metal)
     }
     // Turned base with a bright edge and a second contact step.
     shape([[.015,0,.002,.002],[.017,0,1.31,1.09],[.074,0,1.36,1.13],[.18,0,1.35,1.12],[.222,0,1.28,1.05],[.23,0,1.09,.88],[.278,0,1.04,.83],[.33,0,1.03,.82],[.352,0,.92,.75],[.355,0,.002,.002]],.76,44,28)
     ring(.095,1.351,1.119,.022,1.55)
     ring(.226,1.15,.94,.015,1.15)
     // A single breast, hood and skull, with changing axis of symmetry.
     shape([[.83,.01,.025,.02],[.91,0,.45,.32],[1.17,-.017,.68,.52],[1.56,-.012,.81,.638],[2,-.035,.906,.705],[2.43,-.035,.84,.68],[2.79,-.025,.728,.56],[3.02,.049,.635,.496],[3.22,.13,.636,.493],[3.55,.18,.7,.53],[3.88,.18,.64,.506],[4.12,.148,.465,.357],[4.24,.11,.21,.172],[4.27,.1,.001,.001]],.93,42,47)
     // Brow line and two distinct halves of the bill.
     shape([[.57,3.555,.14,.245],[.87,3.582,.18,.225],[1.1,3.54,.135,.17],[1.46,3.475,.1,.117],[1.95,3.362,.051,.056],[2.18,3.3,.003,.003]],1.2,20,19,0)
     shape([[.58,3.37,.09,.19],[.94,3.329,.078,.152],[1.3,3.308,.061,.092],[1.94,3.295,.018,.014],[2.14,3.29,.002,.002]],.66,16,14,0)
     for(let s of [-1,1]){
      ell(.486,3.768,s*.449,.16,.152,.073,1.43,18,10)
      ell(.48,3.773,s*.501,.118,.115,.049,.13)
      ell(.52,3.818,s*.555,.035,.038,.024,2.4,8,7)
      // Eye stripe, nape and darkened cheek.
      shape([[-.59,3.52,.012,.03,.245*s],[-.27,3.53,.109,.06,.446*s],[.133,3.566,.139,.04,.529*s],[.391,3.586,.07,.041,.494*s],[.654,3.619,.01,.01,.36*s]],.58,11,14,0)
      shape([[-.49,3.42,.005,.006,.264*s],[-.25,3.39,.068,.047,.43*s],[.19,3.44,.083,.045,.505*s],[.54,3.47,.007,.01,.404*s]],1.43,12,11,0)
      // Downward wing and stepped remiges.
      shape([[.746,-1.21,.015,.013,.26*s],[1.15,-.91,.197,.129,.406*s],[1.7,-.584,.416,.201,.536*s],[2.186,-.197,.548,.181,.557*s],[2.57,-.091,.531,.176,.532*s],[2.834,-.052,.32,.115,.499*s],[2.927,-.02,.022,.015,.491*s]],.85,24,24)
      for(let i=0;i<5;i++){
        const x=-1.24+i*.126,z=(.265+.059*i)*s
        shape([[.6+i*.105,x,.009,.007,z],[1.026+i*.11,x+.17,.101,.048,z+.142*s],[1.73+i*.049,-.918+i*.174,.138,.093,(.572+i*.027)*s],[2.305-i*.05,-.596+i*.186,.072,.062,.681*s]],.8+.085*i,10,12)
      }
      for(let row=0;row<2;row++)for(let j=0;j<4;j++){
        const x=-.543+.228*j+.032*row,y=2.24+.325*row-.095*j
        const z=(.695-.069*row-.044*abs(2-j))*s
        shape([[y-.27,x-.135,.012,.012,z],[y-.046,x-.05,.138,.081,z],[y+.149,x+.047,.116,.066,z],[y+.25,x+.067,.01,.01,z]],.98+.11*((row+j)%2),10,8)
      }
      // Slim shins, folded hind toes and individually modeled talons.
      shape([[.43,.101,.084,.093,.301*s],[.513,.093,.105,.112,.29*s],[.716,-.063,.073,.079,.322*s],[.867,-.061,.12,.143,.323*s],[1.162,.046,.16,.156,.3*s]],1,13,13)
      for(let j=-1;j<2;j++){
        const x=.769-abs(j)*.123
        shape([[.052,.465,.07,.048,.3*s],[.265,.46,.085,.074,.3*s+.063*j],[x-.15,.412,.066,.059,.3*s+.148*j],[x-.033,.393,.05,.056,.3*s+.18*j],[x,.346,.005,.005,.3*s+.202*j]],1.1,9,10,0)
      }
      shape([[-.29,.363,.004,.005,.331*s],[-.21,.428,.06,.056,.32*s],[.01,.463,.074,.07,.305*s],[.155,.467,.068,.076,.301*s]],.86,8,8,0)
     }
     for(let j=-2;j<=2;j++){
       const shift=abs(j)*.048
       shape([[.42+shift,-1.586+shift,.025,.025,.125*j],[.635+shift,-1.472,.088,.122,.127*j],[1.456,-.855,.128,.16,.118*j],[2.164,-.541,.123,.16,.101*j]],.77+j*.052,9,12)
     }
     // The swept crown feathers meet at the back, separate from the bill.
     for(let j=-2;j<=2;j++){
       const a=abs(j)*.034,z=j*.127
       shape([[-.98+a*4,3.84,.01,.009,z*.62],[-.57,3.991-a,.076,.076,z*.94],[-.22,4.118-a,.104,.101,z],[.226,4.133-a,.061,.08,z]],1-.085*abs(j),10,12,0)
     }
     return [new Float32Array(positions),new Uint32Array(faces)]
    }

    const frames=values('frames',120).filter(s=>s?.src)
    const input=element('canvas'),sourceCtx=input.getContext('2d',{willReadFrequently:true})
    const [points,faces]=frames.length?[new Float32Array(),new Uint32Array()]:buildSculpture()
    const projected=new Float32Array(4*points.length/7)
    const atlas=element('canvas'),g=atlas.getContext('2d')
    const marks=Array.from(o.alphabet||defaults.alphabet).slice(0,45)
    const levels=30,step=34
    atlas.width=levels*step;atlas.height=step
    g.textAlign='center';g.textBaseline='middle'
    g.font='700 31px monospace'
    for(let i=0;i<levels;i++){
     const u=(i+1)/levels,x=(i+.5)*step,y=step/2
     g.fillStyle=mix(c(1),c(0),smooth(.05,.73,u))
     g.globalAlpha=.38+.62*sqrt(u)
     if(o.style==='Dots'){circle(g,x,y,1.5+11*sqrt(u),g.fillStyle)}
     else if(o.style==='Dashes'){const ww=6+23*u,hh=3+9*u;g.fillRect(x-ww/2,y-hh/2,ww,hh)}
     else {const symbol=marks[floor((marks.length-1)*u+.5)];g.fillText(symbol,x,y+1);g.strokeStyle=g.fillStyle;g.lineWidth=1.44;g.strokeText(symbol,x,y+1)}
    }
    let zbuf=new Float32Array(1),light=new Float32Array(1)
    function render(nx,ny,rotation,elevation,zoom){
     const samples=nx*ny
     if(samples!==zbuf.length){zbuf=new Float32Array(samples);light=new Float32Array(samples)}
     light.fill(0);zbuf.fill(-99)
     const ca=cos(rotation),sa=sin(rotation),ct=cos(elevation),st=sin(elevation)
     const lx=.91*sin(rad*o.lightAngle),ly=.91*cos(rad*o.lightAngle),lz=.416
     const P=projected
     for(let j=0,i=0;j<points.length;j+=7,i+=4){
       const x=points[j],y=points[j+1]-2.03,z=points[j+2]
       const depth=x*sa+z*ca
       P[i]=(-x*ca+z*sa)*zoom+.5*nx
       P[i+1]=(-y*ct+depth*st)*zoom/o.aspect+.5*ny
       P[i+2]=depth*ct+y*st
       const a=points[j+3],b=points[j+4],d=points[j+5]
       const L=-a*ca+d*sa,Z=a*sa+d*ca,U=b*ct-Z*st,O=Z*ct+b*st
       const diffuse=max(0,L*lx+U*ly+O*lz),edge=pow(1-clamp(abs(O)),2.4)
       const glint=pow(max(0,(L*lx+U*ly+O*(1+lz))*.594),22)
       const fill=max(0,L*.78+U*.42-O*.21)
       P[i+3]=(.058+.61*diffuse+.39*fill+glint*.84+o.rim*edge)*points[j+6]
     }
     for(let f=0;f<faces.length;f+=3){
      const ia=faces[f]*4,ib=faces[f+1]*4,ic=faces[f+2]*4
      const x=P[ia],y=P[ia+1],bx=P[ib],by=P[ib+1],cx=P[ic],cy=P[ic+1]
      const u=bx-x,v=by-y,r=cx-x,s=cy-y,det=u*s-r*v
      if(abs(det)<.00001)continue
      const row=max(0,ceil(min(y,by,cy)-.5)),end=min(ny-1,floor(max(y,by,cy)-.5))
      const left=max(0,ceil(min(x,bx,cx)-.5)),right=min(nx-1,floor(max(x,bx,cx)-.5))
      if(right<left)continue
      const a=s/det,b=-v/det
      for(let j=row;j<=end;j++){
        const q=j+.5-y
        let B=(left+.5-x)*a-q*r/det,C=(left+.5-x)*b+q*u/det
        for(let i=left;i<=right;i++,B+=a,C+=b){
          if(B<0||C<0||B+C>1)continue
          const k=j*nx+i,z=P[ia+2]*(1-B-C)+P[ib+2]*B+P[ic+2]*C
          if(z<=zbuf[k])continue
          zbuf[k]=z;light[k]=P[ia+3]*(1-B-C)+P[ib+3]*B+P[ic+3]*C
        }
      }
     }
    }
    const matrix=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
    let drift=0
    return(w,h,t,dt)=>{
     const [x,y,a]=follow(dt)
     rect(0,0,w,h,paper)
     const px=max(2.15,o.pitch*clamp(min(w,h)/860,.55,1.23),sqrt(w*h/135000))
     const py=px*o.aspect
     const nx=max(2,floor(w/px)*2),ny=max(2,floor(h/py)*2)
     const theta=rad*(o.angle+drift+(x-.5)*o.turn)
     drift=mod(drift+(1-a)*dt*speed()*18,360)
     const tilt=rad*(o.tilt+(y-.5)*24)
     const zoom=o.zoom*min(nx/4.65,ny*o.aspect/4.98)
     let raw
     if(!frames.length)render(nx,ny,theta,tilt,zoom)
     else{
       const i=mod(round(theta/tau*frames.length),frames.length)
       const im=load(frames[i]);load(frames[(i+1)%frames.length])
       if(input.width!==nx||input.height!==ny){input.width=nx;input.height=ny}
       if(im?.naturalWidth){
         sourceCtx.clearRect(0,0,nx,ny)
         show(im,nx*(1-o.zoom)/2,ny*(1-o.zoom)/2,nx*o.zoom,ny*o.zoom,'contain',.5,.5,sourceCtx)
       }
       try{raw=sourceCtx.getImageData(0,0,nx,ny).data}catch{return}
     }
     const x0=(w-px*nx/2)*.5,y0=(h-py*ny/2)*.5
     for(let j=0;j<ny;j+=2){
      for(let i=0;i<nx;i+=2){
       const k=j*nx+i
       let v
       if(raw){
         v=0
         for(let q=0;q<4;q++){
          let m=(k+(q&1)+(q>>1)*nx)*4
          v+=(raw[m]*.23+raw[m+1]*.67+raw[m+2]*.1)*raw[m+3]/(255*255*4)
         }
       }else v=(light[k]+light[k+1]+light[k+nx]+light[k+nx+1])*.25
       if(!v)continue
       const cutoff=(matrix[((i>>1)&3)+4*((j>>1)&3)]-7.5)/126
       const u=clamp(pow(max(0,v*o.gain-o.threshold),o.contrast)+cutoff)
       if(u<.045)continue
       const g=min(levels-1,floor(u*levels))
       ctx.drawImage(atlas,step*g,0,step,step,x0+px*i*.5,y0+py*j*.5,px*1.04,py)
      }
     }
    }
  }
}
