// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.21,
  "follow": true,
  "returnHome": true,
  "paper": "#fffefb",
  "ink": "#282338",
  "colors": [
    "#fffef9",
    "#c9a7ee",
    "#99e1cd",
    "#9681cd",
    "#ffcf69",
    "#ff7968"
  ],
  "speed": 0.63,
  "label": "Move a little octopus between five broadcasting instruments",
  "figureImage": "",
  "headphones": true,
  "floorCables": true,
  "mirror": false,
  "stroke": 0.91,
  "armWidth": 1,
  "bend": 1,
  "wash": 0.64,
  "grain": 0.31,
  "seed": 251,
  "motion": 0.86,
  "items": [
    {
      "device": "Tape",
      "x": 200,
      "y": 299,
      "size": 1,
      "portX": 45,
      "portY": 89,
      "bendX": 389,
      "bendY": 454,
      "src": ""
    },
    {
      "device": "Vinyl",
      "x": 264,
      "y": 565,
      "size": 1,
      "portX": -67,
      "portY": 7,
      "bendX": 225,
      "bendY": 395,
      "src": ""
    },
    {
      "device": "Keys",
      "x": 598,
      "y": 598,
      "size": 1,
      "portX": 1,
      "portY": 43,
      "bendX": 683,
      "bendY": 501,
      "src": ""
    },
    {
      "device": "Monitor",
      "x": 931,
      "y": 510,
      "size": 1,
      "portX": 25,
      "portY": -31,
      "bendX": 967,
      "bendY": 411,
      "src": ""
    },
    {
      "device": "Microphone",
      "x": 978,
      "y": 235,
      "size": 0.92,
      "portX": -7,
      "portY": 32,
      "bendX": 854,
      "bendY": 343,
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
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"stroke":[0.62,1.44,0.02],"armWidth":[0.57,1.56,0.01],"bend":[0.23,1.24,0.01],"wash":[0,1,0.01],"motion":[0,1.12,0.01]}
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
  const host=element('div',root,'view-an-illustrated-operator-with-routed-connections')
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

    const curves=new Map()
    function path(d,fill='',color='',size=1) {
     let p=curves.get(d)
     if(!p){p=new Path2D(d);if(curves.size<460)curves.set(d,p)}
     if(fill){ctx.fillStyle=fill;ctx.fill(p)}
     if(color&&size>0){ctx.strokeStyle=color;ctx.lineWidth=size;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(p)}
    }
    const group=(x,y,r,s,fn,v=s)=>{ctx.save();ctx.translate(x,y);if(r)ctx.rotate(r);ctx.scale(s,v);fn();ctx.restore()}
    function oval(x,y,a,b,fill,color='',size=1,r=0){if(a<=0||b<=0)return;ctx.beginPath();ctx.ellipse(x,y,a,b,r,0,tau);if(fill){ctx.fillStyle=fill;ctx.fill()}if(color)ink(color,size)}
    const bead=(x,y,r,k)=>circle(ctx,x,y,r,k)

    const D=o.ink,s=o.stroke,white=c(0),iris=c(1),sea=c(2),plum=c(3),citrus=c(4),salmon=c(5),ice=mix(white,sea,.33)
    const F=(d,f=white,l=3.45)=>path(d,f,D,l*s)
    const tr=(d,l=2.6,k=D)=>path(d,'',k,l*s)
    const L=(x,y,u,v,size=2.5,k=D)=>line(x,y,u,v,k,size*s)
    const box=(x,y,w,h,fill=white,r=1,k=D,b=2.7)=>rect(x,y,w,h,fill,r,k,b*s)
    const E=(x,y,a,b,f=white,k=D,size=2.9,r=0)=>oval(x,y,a,b,f,k,size*s,r)
    const shade=(x,y,a,b)=>oval(x,y,a,b,mix(paper,plum,.22))
    const button=(x,y,r,k=white)=>{E(x,y+3,r,r*.75,D);E(x,y,r,r*.8,k)}
    const scratch=(x,y,n,angle=.12,ht=11,gap=5,col=D)=>{
     group(x,y,angle,1,()=>{for(let i=0;i<n;i++)L(i*gap,cos(i),i*gap+5,ht+sin(i*4),1.2,col)})
    }
    function reel(t){
     shade(5,135,156,22)
     F('M-122 -97L-82 -117L137 -95L130 99L99 126L-118 107Z',plum)
     F('M-122 -96L-84 -117L139 -94L101 -71Z',white)
     F('M-120 -98L101 -72L99 128L-120 102Z',ice)
     F('M-107 -80L87 -60L86 62L-106 40Z',white,2.4)
     tr('M109 -55L127 -66 M110 -46L128 -57 M109 -37L127 -49 M110 -28L128 -41 M110 -19L127 -31 M-110 54L84 77')
     tr('M-95 -24L-93 17L-81 29L46 42L68 28L68 -8',5)
     for(let j=0;j<2;j++){
       const k=j===0?-60:33,y=j===0?-26:-15
       E(k+4,y-2,44,43,D)
       E(k,y,44,43,j===0?iris:sea)
       E(k,y,39,38,white,D,1.8)
       group(k,y,t*(j===0?1.06:1.55),1,()=>{
         for(let i=0;i<3;i++)group(0,0,i*tau/3,1,()=>F('M-7 -15Q-22 -30 -5 -33Q17 -34 17 -24L9 -15Q2 -9 -7 -15Z',D,1))
       })
       E(k,y,6,6,citrus)
       E(k+1,36+9*j,4.2,4.2,D)
     }
     for(let j=0;j<5;j++)box(-104+24*j,65+j*3,17,14,[salmon,white,white,white,white][j],2)
     E(50,90,17,16,D);E(46,91,16,16,citrus);tr('M44 91L41 79')
     scratch(114,61,4,-.54,34)
    }
    function deck(t){
     shade(0,74,153,29)
     F('M-172 -12L-171 31L-30 118L168 60L171 11L-34 74Z',plum)
     F('M-171 -12L-170 30L-30 118L-30 73Z',iris)
     F('M-172 -12L30 -68L172 11L-30 77Z',white)
     F('M-156 -11L30 -61L151 10L-31 63Z',ice,2)
     E(-10,6,102,47,D)
     E(-10,-2,103,46,D)
     for(const i of [1,2,3])E(-10,-2,96-i*10,43-i*4,'',mix(plum,white,.48),1.25)
     F('M-54 -42Q-74 -39 -96 -23L-24 -8Z',mix(iris,D,.42),0)
     F('M40 36Q69 23 72 22L8 4Z',mix(iris,D,.48),0)
     E(-10,-2,31,14,salmon)
     group(-10,-2,t*2,1,()=>bead(14,0,4,citrus),.46)
     E(-10,-3,4,3,white)
     E(102,-9,16,10,plum)
     tr('M104 -10L84 17L54 24L33 13',8)
     tr('M104 -10L84 17L54 24L33 13',4.2,white)
     F('M39 10L55 19L45 25L27 17Z',citrus)
     button(-123,-8,8,sea)
     F('M-49 47L-27 56L-12 51L-28 41Z',D,2)
     L(-14,97,96,66,2)
     scratch(-145,22,12,.54,20)
    }
    function keys(t){
     shade(0,87,180,28)
     F('M-178 31L-177 60L89 111L177 34L179 1L92 76Z',plum)
     F('M-178 31L-177 60L89 111L92 76Z',sea)
     F('M-178 31L-104 -55L178 1L93 78Z',ice)
     F('M-151 34L-102 -21L137 27L91 79Z',white)
     for(let i=1;i<13;i++)L(-151+i*18.6,34+i*3.47,-102+i*18.45,-21+i*3.71,2)
     for(let i of [1,2,4,5,6,8,9,11,12]){
       const x=-102+i*18.45,y=-21+i*3.71
       group(x,y,.19,1,()=>F('M-5 0L6 0L-14 32L-25 32Z',D,2))
     }
     group(-99,-43,.202,1,()=>{
       for(let j=0;j<4;j++)button(j*21,5,6,j%2===0?salmon:plum)
       box(82,-1,50,16,D,2)
       for(let j=0;j<8;j++)L(87+j*5,10,87+j*5,8-6*abs(sin(t*4+j*.66)),2,sea)
       for(let j=0;j<6;j++){L(152+j*14,2,148+j*14,13,2.8);box(144+j*14,2+(j%3)*3,11,4,citrus,1,D,1.8)}
     })
     scratch(-150,47,19,.189,10)
    }
    function amp(t){
     shade(-3,126,150,29)
     F('M-132 -83L-68 -127L135 -104L135 96L69 147L-134 119Z',iris)
     F('M-132 -83L-68 -127L135 -104L68 -59Z',white)
     F('M-132 -83L68 -59L67 146L-133 121Z',sea)
     group(-123,-71,.125,1,()=>{
       box(1,1,177,49,ice,6)
       for(let i=0;i<2;i++){
          group(8+i*62,9,0,1,()=>{
           box(0,0,54,30,white,2)
           for(let j=0;j<9;j++)L(7+j*5,5,7+j*5,8+j%2*4,1.75)
           L(27,30,29+18*sin(t*4+i),8,2.25,i?D:salmon)
           L(6,23,11,23,2)
          })
       }
       button(150,22,12,salmon)
       box(4,59,169,121,D,5)
       E(79,118,55,53,plum)
       E(79,118,43,42,iris)
       E(79,118,38,37,D)
       E(79,118,16+sin(t*4)*2,15+sin(t*4)*2,citrus)
       for(let u of [16,159])for(let v of [72,165])bead(u,v,2.6,ice)
       for(let j=0;j<6;j++)L(147,92+j*9,162,94+j*9,1.6,iris)
     })
     scratch(77,34,7,-.51,40,4.2)
     tr('M86 -44L118 -68 M86 -34L118 -57 M86 -24L118 -47 M86 -14L118 -37')
    }
    function mic(t){
     shade(1,116,112,19)
     E(0,111,85,16,plum)
     E(0,103,85,18,white)
     E(-4,101,43,9,ice)
     F('M-12 -4L13 -3L13 99Q-2 107 -11 99Z',sea)
     L(6,22,6,96)
     tr('M-52 -71C-56 -19 -59 7 -5 7C48 7 59 -12 54 -63',16)
     tr('M-52 -71C-56 -19 -59 7 -5 7C48 7 59 -12 54 -63',9,iris)
     group(0,-71,-.25,1,()=>{
       box(-42,-73,84,130,plum,40)
       box(-48,-76,78,129,white,38)
       for(let i=0;i<6;i++)box(-42,-53+i*14,66,7,D,4)
       box(-13,-61,10,90,white,4)
       E(40,2,13,12,citrus)
       E(-48,-2,9,12,citrus)
     })
     L(-84,-176,-66,-149,5);L(-117,-143,-83,-126,4);L(-43,-189,-40,-165,3.8)
    }
    const icons={Tape:reel,Keys:keys,Vinyl:deck,Monitor:amp,Microphone:mic}

    const lead=load(o.figureImage),rig=values('items',8).map((obj,i)=>{
     const b=defaults.items[i%defaults.items.length]
     const shot=load(obj.src)
     return {kind:obj.device,shot,x:num(obj.x,b.x),y:num(obj.y,b.y),portX:num(obj.portX,b.portX),portY:num(obj.portY,b.portY),cx:num(obj.bendX,b.bendX),cy:num(obj.bendY,b.bendY),scale:clamp(num(obj.size,1),.3,1.6)}
    })
    const background=element('canvas');background.width=1160;background.height=772
    {
     const g=background.getContext('2d',{willReadFrequently:true}),r=random(o.seed)
     for(const [x,y,a,b,k] of [[333,204,266,124,iris],[549,252,486,154,sea],[407,418,358,201,plum],[724,469,385,176,iris],[853,186,251,119,salmon],[282,484,306,96,sea]]){
      g.save();g.translate(x,y);g.rotate(-.08);g.scale(a,b)
      g.fillStyle=stops(g.createRadialGradient(0,0,0,0,0,1),['#ffffff',rgba(k,.26),rgba(k,0)])
      g.fillRect(-1,-1,2,2);g.restore()
     }
     const pic=g.getImageData(0,0,1160,772),data=pic.data
     for(let i=0;i<data.length;i+=4){
       if(data[i+3])data[i+3]*=clamp(.65+o.grain*(r()*3-1.6),0,1.45)
     }
     g.putImageData(pic,0,0)
    }
    function spark(x,y,z,t){
     group(x,y,.23,z*(1+.07*sin(t)),()=>F('M-3 -19Q3 -3 13 -2Q2 3 2 17Q-1 6 -14 2Q-4 -1 -3 -19Z',citrus,2.4/z))
    }
    function cable(obj,index,root,yRoot,t,lean,delta){
     const n=rig.length,p=(index+.5)/n-.5
     const a=[root+255*p,yRoot+62-16*abs(p)]
     const d=[obj.x+obj.portX*obj.scale,obj.y+obj.portY*obj.scale]
     const sway=sin(t*2.35+index*1.5)*o.motion
     const b=[a[0]+p*470*o.bend+lean, a[1]+(201-abs(p)*526)*o.bend+sway*19+delta]
     const c=[lerp(a[0]*.37+d[0]*.63,obj.cx,o.bend)+sway*10,lerp(a[1]*.4+d[1]*.6,obj.cy,o.bend)+sway*17]
     function sample(u){
      const v=1-u
      const p=a.map((z,i)=>v*v*v*z+3*v*v*u*b[i]+3*v*u*u*c[i]+u*u*u*d[i])
      const vec=a.map((z,i)=>3*(v*v*(b[i]-z)+2*u*v*(c[i]-b[i])+u*u*(d[i]-c[i])))
      const k=hypot(...vec)||1
      const r=(7+20*pow(v,1.6)+2.2*sin(PI*u))*o.armWidth
      return {x:p[0],y:p[1],nx:-vec[1]/k,ny:vec[0]/k,r}
     }
     const points=range(62,i=>sample(i/61))
     const edge=dist=>points.map(z=>[z.x+z.nx*z.r*dist,z.y+z.ny*z.r*dist])
     const l=edge(-1),r=edge(1)
     poly([...l,...r.reverse()],iris,D,3.8*s)
     poly([...edge(.15),...edge(.86).reverse()],plum)
     poly(edge(.98),'',D,2.5*s,false)
     const end=sample(1)
     for(let j=25;j<59;j+=5){
       const z=points[j]
       E(z.x-z.nx*z.r*.57,z.y-z.ny*z.r*.57,z.r*.22,z.r*.27,white,D,1.35)
     }
     group(d[0],d[1],atan2(-end.nx,end.ny),o.armWidth,()=>{
       F('M-4 -7Q9 -8 12 -3C20 5 5 14 -6 7',iris,3.1)
       tr('M4 3Q6 0 11 1',2)
     })
    }
    function operator(t,x,y,b){
     const blink=!reduced&&o.speed?1-smooth(.002,.124,abs(mod(t+1,4.7)-3.4)):0
     if(lead?.naturalWidth){show(lead,-200,-190,400,380,'contain');return}
     if(o.headphones){
       F('M-168 -11C-183 -199 124 -257 163 -69Q174 -33 165 27L148 25C173 -216 -157 -188 -142 6Z',plum)
       tr('M-139 -106C-111 -151 -62 -173 0 -178',3,white)
       group(155,19,-.12,1,()=>{
        E(0,0,44,57,plum);E(12,-5,32,55,D);E(11,-8,24,44,citrus)
        scratch(7,-20,4,-.14,25,4)
       })
     }
     F('M-159 43C-174 -89 -79 -155 9 -144C106 -133 154 -81 158 23Q158 77 176 104C189 140 119 141 103 110Q71 160 23 126Q-31 172 -71 125Q-106 146 -144 122C-177 128 -201 108 -180 84Q-164 63 -159 43Z',iris,4.6)
     path('M76 -117C145 -91 162 25 147 54C138 68 159 84 162 112Q129 139 102 101Q66 145 22 119Q-21 143 -70 117L-100 127C-63 106 88 76 76 -117Z',plum)
     F('M-104 57C-130 -29 -46 -99 33 -88C112 -77 145 -31 133 36Q130 61 91 61C57 64 58 110 16 103Q-5 100 -29 74Q-77 87 -104 57Z',mix(white,iris,.18),0)
     for(let j=0;j<2;j++){
       const X=j?84:-43,Y=j?2:11
       if(blink>.92)tr('M'+(X-12)+' '+Y+'q11 6 24 -4',4)
       else{
         E(X+x*11,Y+y*9,8,17*(1-blink),D,D,1.7,-.02)
         bead(X+x*11-1,Y+y*9-6*(1-blink),2.65*(1-blink),white)
       }
       for(let i=0;i<3;i++){const u=X-12+8*i,v=Y+28;L(u,v,u+4,v-8,3.6,salmon)}
     }
     tr('M12 17Q4 38 16 35 M-8 52Q14 71 42 46',3.6)
     tr('M-66 -30Q-56 -38 -40 -32M74 -40Q88 -44 95 -35',3)
     tr('M-117 -77Q-73 -141 -12 -133',5,white)
     E(-67,-92,9,5,white,white,0,-.52)
     E(-46,-106,4,4,white,white,0)
     if(o.headphones){
       F('M-182 41Q-188 -133 -22 -171C-119 -113 -150 -84 -137 36L-167 52Z',plum)
       tr('M-169 -4Q-171 -86 -94 -132',3,white)
       group(-149,25,.086,1,()=>{
         E(10,0,48,64,D)
         E(-3,-3,44,62,citrus)
         E(-15,-4,33,51,white)
         E(-15,-5,27,42,plum)
         for(let j=-1;j<=1;j++)L(-14+j*9,-16,-15+j*9,12,4,D)
       })
     }
     scratch(136,78,4,-.51,13,5)
    }
    return(w,h,t,dt)=>{
     const [x,y,a]=follow(dt),dx=(x-.5)*a,dy=(y-.5)*a
     rect(0,0,w,h,paper)
     group(w/2,h/2,0,min(w/1160,h/772),()=>{
      if(o.mirror)ctx.scale(-1,1)
      ctx.translate(-580,-386)
      ctx.save();ctx.globalAlpha=o.wash;ctx.drawImage(background,0,0);ctx.restore()
      const swing=sin(t*2.3)*o.motion,lean=dx*61*(o.mirror?-1:1),delta=dy*50
      const X=573+lean+swing*5,Y=245+delta+swing*9
      spark(337,107,1.13,t);spark(776,90,.73,t+1);spark(381,485,.81,t+2)
      const get=kind=>rig.find(p=>p.kind===kind)
      const tape=get('Tape'),lp=get('Vinyl'),keyboard=get('Keys'),speaker=get('Monitor')
      if(tape)group(tape.x,tape.y,0,tape.scale,()=>tr('M-130 -131L-151 -150M-115 -151L-124 -174M-92 -156L-90 -175',3.9))
      if(keyboard)group(keyboard.x,keyboard.y,0,keyboard.scale,()=>tr('M118 -98L126 -116M133 -82L151 -93',3.9))
      if(o.floorCables&&tape&&lp){
        ctx.beginPath();ctx.moveTo(tape.x,tape.y)
        ctx.bezierCurveTo(tape.x+66,tape.y+230,lp.x-338,lp.y-170,lp.x-121,lp.y-16)
        ink(D,4.6*s)
      }
      if(o.floorCables&&keyboard&&speaker){
        const u=(keyboard.x+speaker.x)*.5+70,v=keyboard.y+104
        ctx.beginPath();ctx.moveTo(keyboard.x,keyboard.y)
        ctx.bezierCurveTo(keyboard.x+179,keyboard.y,u-68,v+12,u,v)
        ctx.bezierCurveTo(u+106,v-33,u-65,v-58,u,v)
        ctx.quadraticCurveTo(speaker.x+39,speaker.y+261,speaker.x+54,speaker.y+41)
        ink(D,4.6*s)
      }
      rig.forEach((v,i)=>group(v.x,v.y,0,v.scale,()=>{
        if(v.shot?.naturalWidth)show(v.shot,-159,-133,318,266,'contain')
        else (icons[v.kind]||amp)(t)
      }))
      rig.forEach((v,i)=>cable(v,i,X,Y,t,lean,delta))
      group(X,Y,-.07+.04*swing+dx*.17,1,()=>operator(t,dx,dy,swing))
     })
    }
  }
}
