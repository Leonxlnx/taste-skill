// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#101a28",
  "ink": "#e9f1fb",
  "colors": [
    "#54abff",
    "#43f4eb",
    "#e9f3ff"
  ],
  "image": "",
  "objectSize": 0.198,
  "shiftX": 0,
  "shiftY": 0,
  "rotation": -18,
  "source": "Simulated",
  "returns": "",
  "range": 120,
  "sensors": [
    {
      "name": "Near",
      "start": -174,
      "end": 128,
      "radius": 66,
      "intensity": 0.74
    },
    {
      "name": "Far",
      "start": -127,
      "end": 189,
      "radius": 104,
      "intensity": 0.85
    }
  ],
  "speed": 0.16,
  "trail": 0.44,
  "density": 1.15,
  "dot": 1,
  "seed": 461,
  "showScale": true,
  "unit": "m",
  "caption": "Simulated"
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"objectSize":[0.065,0.42,0.001],"shiftX":[-0.25,0.25,0.005],"shiftY":[-0.25,0.25,0.005],"rotation":[-180,180,1],"range":[1,950,1],"trail":[0.03,1,0.005],"density":[0.16,2.2,0.01],"dot":[0.48,2.1,0.01]}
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
  const host=element('div',root,'view-sensor-returns-around-a-top-down-object')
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
    const art=load(o.image),channels=values('sensors',8),rng=random(o.seed),dots=[],measured=o.source==='Observed'
    const plot=particles(doc,ctx,paper),pal=channels.map((_,i)=>rgb(c(i)))
    function add(deg,d,k,b){
      if(!(d>=0&&d<=o.range&&isFinite(deg)&&isFinite(b)&&pal[k]))return
      const a=deg*rad,r=d/o.range
      dots.push([cos(a)*r,sin(a)*r,fract(deg/360+1),pal[k],clamp(b)])
    }
    if(measured){
     for(const s of String(o.returns).split(/[;\n]/).slice(0,100000)){
       const a=s.split(',').map(Number)
       if(a.length>=2)add(a[0],a[1],(a[2]||1)-1,a[3]??1)
     }
    }else channels.forEach((v,i)=>{
     const start=num(v.start),gap=num(v.end)-start
     for(let k=0;k<7900*o.density;k++){
       const a=start+gap*rng(),angle=a*rad,S=num(v.radius,1)
       const cluster=.39+.29*sin(angle*8+.4*i)+.1*cos(angle*44)+.26*exp(-5*(angle+.8)**2)
       if(rng()>cluster+.24)continue
       const blur=(rng()+rng()+rng()-1.5)*(.019+.14*pow(rng(),4))
       const r=S*(1+blur+.031*sin(angle*5+i)+.024*cos(angle*7))
       add(a,r,i,num(v.intensity)*(.13+rng()*.86)*(.35+cluster))
     }
    })
    description(channels.map(s=>s.name).join(' · ')+' · '+dots.length+' '+(measured?'observations':o.caption))
    return(w,h,t,dt,ratio)=>{
     const unit=min(w,h),X=w*.5,Y=h*.5,R=unit*.483,L=unit*o.objectSize,f=clamp(unit/50,10,16)
     plot.begin(w,h,ratio)
     for(const [x,y,a,k,b] of dots){
       const u=fract(t-.12-a),p=speed()?(.2+.89*exp(-u/o.trail)):.94
       plot.dot(X+x*R,Y+y*R,o.dot*(.32+b*.77)*clamp(unit/550,.67,1.3),k,p*b)
     }
     plot.end(w,h)
     if(o.showScale){
       const n=round(o.range/4),l=n/o.range*R,x=w*.046,y=h*.91
       line(x,y,x+l,y,rgba(o.ink,.61))
       for(const q of [x,x+l])line(q,y-3,q,y+3,o.ink)
       cap(n+' '+o.unit,x,y+f*1.21,f*.92,o.ink,'left')
     }
     if(!measured)cap(o.caption,w*.95,h*.93,f*.89,rgba(o.ink,.66),'right',w*.35)
     ctx.save();ctx.translate(X,Y);ctx.rotate(rad*o.rotation);ctx.translate(o.shiftX*L,o.shiftY*L)
     ctx.shadowBlur=.12*L;ctx.shadowOffsetY=.055*L;ctx.shadowColor='#080c11'
     if(!show(art,-L/2,-L/2,L,L,'contain')){
       ctx.scale(L,L)
       const body=stops(ctx.createLinearGradient(0,-.224,0,.224),[mix(paper,o.ink,.44),o.ink,o.ink,mix(paper,o.ink,.68)])
       rect(-.5,-.221,1,.442,body,.115)
       ctx.shadowBlur=ctx.shadowOffsetY=0
       rect(-.467,-.211,.022,.422,mix(o.ink,paper,.35),.011)
       for(let side of [-1,1]){
        rect(-.488,side*.124-.048,.019,.096,'#f15634',.006)
        rect(.464,side*.128-.042,.017,.084,o.ink,.006)
        rect(.11,side*.226-.036,.056,.072,body,.016)
        line(-.353,side*.202,.308,side*.202,mix(o.ink,paper,.4),.007)
       }
       rect(-.399,-.187,.68,.374,stops(ctx.createLinearGradient(-.2,-.18,.2,.17),[paper,mix(paper,o.ink,.29),paper]),.092)
       rect(-.302,-.161,.454,.322,body,.064)
       for(let side of [-1,1])line(.3,side*.15,.449,side*.122,rgba(paper,.35),.006)
       circle(ctx,-.055,0,.135,mix(o.ink,paper,.36))
       circle(ctx,-.055,0,.123,o.ink)
       circle(ctx,-.055,0,.085,paper)
       circle(ctx,-.055,0,.042,mix(o.ink,paper,.65))
     }
     ctx.restore()
    }
  }
}
