// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#efece3",
  "ink": "#282c21",
  "colors": [
    "#a4b77a",
    "#ffce44",
    "#a5dabb",
    "#fffdf8"
  ],
  "title": "Studio orders",
  "period": "12 weeks",
  "prefix": "",
  "suffix": " pieces",
  "cardWidth": 0.417,
  "radius": 0.042,
  "elevation": 1,
  "items": [
    {
      "src": "media/retail/vase-19839.webp",
      "profile": "19839",
      "name": "Moss",
      "status": "In stock",
      "track": "21 28 45 38 55 42 46 61 48 78 54 74",
      "x": 0.165,
      "y": 0.361,
      "zoom": 0.45,
      "tilt": -12,
      "anchorX": 0.697,
      "anchorY": 0.42
    },
    {
      "src": "media/retail/vase-9335.webp",
      "profile": "9335",
      "name": "Saffron",
      "status": "Last 4",
      "track": "14 12 23 25 36 42 30 25 22 25 39 48",
      "x": 0.833,
      "y": 0.626,
      "zoom": 0.502,
      "tilt": 13,
      "anchorX": 0.826,
      "anchorY": 0.644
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
function readSamples(data,signed=false,otherwise='0,1,0'){
  const parse=v=>Array.isArray(v)?v.slice(0,100000):String(v??'').trim().slice(0,2000000).split(/[\s,;]+/)
  const samples=parse(data).map(Number).filter(x=>Number.isFinite(x)).map(x=>signed?x:abs(x))
  if(samples.length<2)return parse(otherwise).map(Number)
  return samples
}
function sampleAt(arr,u,wrap=false){
  const n=arr.length,a=wrap?mod(u,n):clamp(u,0,n-1),i=floor(a)
  return lerp(arr[i],arr[(i+1)%n],a-i)
}
function reduceSamples(arr,n,mode='peak'){
  return range(n,i=>{
    if(n>=arr.length)return sampleAt(arr,i*(arr.length-1)/max(1,n-1))
    const a=floor(i*arr.length/n),b=floor((i+1)*arr.length/n)
    let sum=0,peak=0
    for(let j=a;j<b;j++){
      sum+=arr[j]*arr[j]
      if(abs(arr[j])>abs(peak))peak=arr[j]
    }
    return mode==='rms'?sqrt(sum/(b-a)):peak
  })
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"cardWidth":[0.292,0.56,0.001],"radius":[0,0.12,0.001],"elevation":[0,1.8,0.01]}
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
  const host=element('div',root,'view-product-cutouts-with-attached-readings')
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
    const vessels={"9335":[263,350,71,74,122,225,"M73 105 C71 83 71 80 85 77 C96 71 169 73 178 77 Q193 78 191 96 L188 122 C193 185 178 230 166 288 Q133 308 98 289 C84 235 72 177 75 124Z M78 96 L79 109 L84 88Z M182 89 L185 111 L187 95Z"],"19839":[257,350,37,57,183,268,"M89 60 Q105 56 128 57 Q159 57 167 60 C156 69 155 79 157 105 C158 132 165 130 188 138 Q202 143 207 157 Q222 158 219 166 L209 174 Q214 198 201 237 Q186 302 162 319 Q133 329 96 320 C67 310 43 218 49 175 L38 164 Q35 159 50 157 Q53 142 72 138 C94 134 99 129 100 104 Q102 66 89 60Z"]}
    const shaped=new Map()
    function readObject(image,profile){
     if(!image?.naturalWidth)return null
     const v=vessels[profile]
     if(!v||abs(image.naturalWidth/image.naturalHeight-v[0]/v[1])>.006)return image
     const key=profile+':'+image.src
     if(shaped.has(key))return shaped.get(key)
     const [W,H,x,y,width,height,path]=v
     const layer=element('canvas'),p=layer.getContext('2d')
     const zoom=min(image.naturalHeight/H,4.7)
     layer.naturalWidth=layer.width=ceil(width*zoom)
     layer.naturalHeight=layer.height=ceil(height*zoom)
     p.scale(zoom,zoom);p.translate(-x,-y)
     p.clip(new win.Path2D(path),'evenodd')
     p.drawImage(image,0,0,W,H)
     shaped.set(key,layer)
     return layer
    }
    function product(o){
     const image=load(o.src)
     return (x,y,w,h,angle=0,shade='',blur=.047,dx=.019,dy=.044)=>{
       const pic=readObject(image,o.profile)
       if(!pic||!w||!h)return false
       ctx.save();ctx.translate(x,y);ctx.rotate(angle*rad)
       if(shade){ctx.shadowColor=shade;ctx.shadowOffsetX=w*dx*ratio;ctx.shadowOffsetY=h*dy*ratio;ctx.shadowBlur=min(w,h)*blur*ratio}
       show(pic,-w/2,-h/2,w,h,'contain')
       ctx.restore()
       return true
     }
    }

    const items=values('items',4).map(v=>({...v,draw:product(v),samples:reduceSamples(readSamples(v.track),min(36,readSamples(v.track).length))}))
    const count=max(...items.map(d=>d.samples.length))
    const total=range(count,j=>items.reduce((s,d)=>s+(d.samples[j]||0),0))
    const peak=max(1,...total),value=o.prefix+format(total.reduce((x,v)=>x+v,0))+o.suffix
    description(o.title+' '+o.period+'. '+value+'. '+items.map(d=>d.name+', '+d.status).join('. '))
    return (w,h)=>{
     const phone=w<567||w/h<1.17,s=min(w,h),W=min(w*o.cardWidth*(phone?1.286:1),h*1.25),H=min(h*.718,W*(phone?1.208:.716))
     const x=w*.5-W*.5,y=h*.5-H*.5,fs=min(W,H)*.047,stackHeader=w<360&&H>144
     rect(0,0,w,h,paper)
     const white=c(3),depth=o.elevation
     const shadow=rgba(o.ink,.134*depth)
     ctx.save();ctx.shadowColor=shadow;ctx.shadowOffsetY=H*.07*ratio;ctx.shadowBlur=H*.16*ratio
     rect(x,y,W,H,white,H*o.radius);ctx.restore()
     const off=W*.083,chartW=W-off*2,chartX=x+off
     if(stackHeader){
       txt(o.title,chartX,y+H*.115,max(11.5,fs*1.11),o.ink,554,'left',chartW)
       cap(o.period,chartX,y+H*.192,max(9.5,fs*.84),o.ink,'left',chartW)
     }else{
       txt(o.title,chartX,y+H*.145,fs*1.11,o.ink,554,'left',W*.502)
       cap(o.period,x+W-off,y+H*.145,fs*.84,o.ink,'right',W*.284)
     }
     txt(value,chartX,y+H*(stackHeader?.325:.304),fs*2.35,o.ink,543,'left',chartW)
     const cw=chartW/count,base=y+H*.798
     for(let k=0;k<3;k++)line(chartX,base-k*H*.169,chartX+chartW,base-k*H*.169,rgba(o.ink,.098))
     for(let i=0;i<count;i++){
        let z=base
        for(let j=0;j<items.length;j++){
           const q=H*.341*(items[j].samples[i]||0)/peak
           z-=q
           rect(chartX+(i+.085)*cw,z,cw*.83,max(0,q-.96),j===3?o.ink:c(j),min(2,cw*.058))
        }
     }
     const ln=chartW/items.length
     for(let i=0;i<items.length;i++){
        const a=chartX+i*ln,b=y+H*.893
        circle(ctx,a+fs*.35,b,fs*.328,i===3?o.ink:c(i))
        txt(items[i].name,a+fs,b,stackHeader?max(10,fs*.975):fs*.975,o.ink,524,'left',ln-fs*1.31)
     }
     const areas=[[x,y,W,H]]
     const intersection=([x,y,w,h],[a,b,c,d])=>max(0,min(x+w,a+c)-max(x,a))*max(0,min(y+h,b+d)-max(y,b))
     items.forEach((v,i)=>{
       const aspect=phone?.622:.754,zoom=clamp(num(v.zoom,.4),.15,1),B=s*zoom*(phone?.817:1),A=B*aspect
       const centreX=w*clamp(num(v.x,.1),.01,.99),centreY=h*clamp(num(v.y,.316)+(phone?(v.y>.5?.14:-.169):0),.09,.92)
       const theta=num(v.tilt),ux=(clamp(num(v.anchorX,.5))-.5)*A,uy=(clamp(num(v.anchorY,.5))-.5)*B
       v.draw(centreX,centreY,A,B,theta,rgba(o.ink,.24*depth),.101,.051,.08)
       const x0=centreX+ux*cos(theta*rad)-uy*sin(theta*rad),y0=centreY+ux*sin(theta*rad)+uy*cos(theta*rad)
       const font=min(s*.034,w*.032),sw=min(w*.24,width(v.status,font,539)+font*2.9),sh=font*2.04
       const opts=[[.17,.73],[.78,.27],[.27,.23],[.68,.78]].map(([mx,my])=>[x0-sw*mx,y0-sh*my,sw,sh])
       const cost=p=>p[2]*p[3]-intersection(p,[w*.02,h*.02,w*.96,h*.96])+areas.reduce((s,r)=>s+intersection(p,r),0)
       const [a,b]=opts.sort((l,r)=>cost(l)-cost(r))[0]
       const left=clamp(a,s*.024,w-sw-s*.024),top=clamp(b,s*.024,h-sh-s*.024)
       const tone=i===3?c(0):c(i)
       const bg=i%2?tone:white
       ctx.save();ctx.shadowColor=shadow;ctx.shadowBlur=fs*1.2*ratio;ctx.shadowOffsetY=fs*.38*ratio
       rect(left,top,sw,sh,bg,sh*.5);ctx.restore()
       circle(ctx,left+font,top+sh*.495,font*.286,i%2?o.ink:tone)
       txt(v.status,left+font*1.665,top+sh*.486,font,o.ink,539,'left',sw-font*2.38)
       areas.push([left,top,sw,sh])
     })
    }
  }
}
