// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#0d0d13",
  "ink": "#fff5cc",
  "colors": [
    "#6dbfb3",
    "#add880",
    "#ffaa53"
  ],
  "layers": [
    {
      "src": "media/retail/vase-19892.webp",
      "profile": "19892",
      "name": "Water",
      "weight": 28,
      "x": 0.843,
      "y": 0.754,
      "height": 0.719,
      "lift": 1.011
    },
    {
      "src": "media/retail/vase-19979.webp",
      "profile": "19979",
      "name": "Herbs",
      "weight": 13,
      "x": 0.146,
      "y": 0.75,
      "height": 0.379,
      "lift": 1.268
    },
    {
      "name": "Orchard",
      "src": "media/cuts/lemon.webp",
      "profile": "bowl",
      "weight": 62,
      "x": 0.506,
      "y": 0.941,
      "height": 0.879,
      "lift": 1.038
    }
  ],
  "unit": "shares",
  "dotsPerUnit": 679,
  "radius": 1.242,
  "shadow": 0.28,
  "saturation": 1.418,
  "focus": -1,
  "seed": 594,
  "position": true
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
 let pixels,d,nx,ny,z
 return {
  begin(w,h,ratio){
   z=min(ratio,sqrt(cap/(w*h)))
   const sw=max(1,round(w*z)),sh=max(1,round(h*z))
   if(sw!==nx||sh!==ny){
     nx=tile.width=sw;ny=tile.height=sh
     pixels=g.createImageData(nx,ny);d=pixels.data
   }
   for(let j=0;j<d.length;j+=4){
     d[j]=bg[0];d[j+1]=bg[1];d[j+2]=bg[2];d[j+3]=255
   }
  },
  dot(x,y,r,ink,alpha){
   if(alpha<.001||r<.028)return
   x*=z;y*=z;r*=z
   let size=max(.55,r)
   if(r<.55)alpha*=r/.55
   const x0=max(0,floor(x-size)),x1=min(nx-1,floor(x+size))
   const y0=max(0,floor(y-size)),y1=min(ny-1,floor(y+size))
   for(let i=y0;i<=y1;i++)for(let j=x0;j<=x1;j++){
     const w=alpha*clamp(size+.45-sqrt((x-j-.5)**2+(y-i-.5)**2))
     const k=(i*nx+j)*4
     d[k]+=w*(ink[0]-d[k]);d[k+1]+=w*(ink[1]-d[k+1]);d[k+2]+=w*(ink[2]-d[k+2])
   }
  },
  end(w,h){g.putImageData(pixels,0,0);ctx.drawImage(tile,0,0,w,h)}
 }
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"seed":[0,4294967295,1],"focus":[-1,8,1],"dotsPerUnit":[120,1550,1],"radius":[0.5,2.4,0.001],"shadow":[0.04,0.91,0.01],"saturation":[0,2.7,0.01]}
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
  const host=element('div',root,'view-pointillist-still-life')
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
    const vessels={"19892":[254,350,66,54,123,274,"M110 57 L119 55 L128 56 L136 55 L140 57 L146 56 Q157 61 156 72 C143 101 139 216 151 244 C159 256 179 252 187 279 C193 305 174 312 162 320 Q153 332 99 324 C84 321 85 316 73 307 C56 286 73 262 96 250 Q105 246 107 235 C112 212 114 99 102 77 Q97 63 110 57Z"],"19979":[296,350,58,83,176,232,"M59 139 Q52 99 94 90 Q104 82 114 85 Q175 78 202 92 C239 96 240 136 229 161 L207 243 L210 266 L201 275 L199 297 Q192 312 148 315 Q107 315 89 298 L86 270 L81 266 L85 253Z M69 146 Q64 111 83 103 L84 121 Q72 130 69 146Z M221 149 Q232 115 207 102 L210 121 Q222 135 221 149Z"]}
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

    const objects=values('layers',8).map((d,i)=>({...d,img:load(d.src),weight:max(0,num(d.weight)),i,plate:element('canvas')}))
    const unit=min(240000/max(1,objects.reduce((s,d)=>s+d.weight,0)),o.dotsPerUnit)
    const field=particles(doc,ctx,paper,1520000)
    let active=clamp(o.focus,-1,objects.length-1)
    const focus=i=>{
     active=i
     host.setAttribute('aria-valuenow',String(active+1))
     host.setAttribute('aria-valuetext',active<0?objects.map(d=>d.name+' '+d.weight+' '+o.unit).join(', '):objects[active].name+' '+objects[active].weight+' '+o.unit)
     request()
    }
    host.tabIndex=0;host.setAttribute('role','slider');host.setAttribute('aria-label','Still life study')
    host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax',String(objects.length))
    on(host,'pointermove',ev=>{
     const [x,y]=point(ev)
     const q=objects.findLast(d=>d.points&&abs(x-d.ox)<d.w*.42&&y>d.top&&y<d.top+d.h)
     const i=q?.i??-1
     if(i!==active)focus(i)
    })
    on(host,'pointerleave',()=>focus(-1))
    on(host,'keydown',ev=>{
      const k={ArrowRight:mod(active+2,objects.length+1)-1,ArrowLeft:mod(active,objects.length+1)-1,Home:-1,End:objects.length-1}
      if(ev.key in k){ev.preventDefault();focus(k[ev.key])}
    })
    focus(active)
    function sample(d){
     const pic=readObject(d.img,d.profile)
     if(!pic||d.points)return
     const W=d.plate.width=round(490*pic.naturalWidth/pic.naturalHeight),H=d.plate.height=490
     const t=d.plate.getContext('2d',{willReadFrequently:true})
     if(d.profile==='bowl'){
       t.save();t.scale(W/487,H/325)
       t.clip(new win.Path2D('M123 109 Q121 100 143 97 Q126 72 165 49 L190 42 L189 28 L199 34 Q256 21 245 68 C272 42 310 64 301 94 Q346 113 285 123 L294 159 Q282 181 237 186 Q237 217 253 223 L274 218 Q286 199 310 207 Q359 201 360 236 L347 244 L414 253 L471 281 L444 293 L24 301 L0 261 L37 245 Q44 192 88 211 L116 200 Q134 186 147 208 Q174 193 181 218 L208 214 L217 184 Q144 183 149 155 L157 119 Z'))
       t.drawImage(pic,0,0,487,325)
       t.restore()
     }else t.drawImage(pic,0,0,W,H)
     let pixels
     try{pixels=t.getImageData(0,0,W,H).data}catch{return}
     const rand=random((o.seed+13*d.i)|0),count=round(d.weight*unit),colorset=rgb(c(d.i))
     const points=new Float32Array(count*7)
     let N=0
     for(let j=0;j<count*32&&N<count;j++){
        const u=rand(),v=rand(),x=floor(u*W),y=floor(v*H),k=4*(x+y*W)
        if(pixels[k+3]<38)continue
        const l=(pixels[k]*.29+pixels[k+1]*.6+pixels[k+2]*.11)/255
        const edge=abs(pixels[k+1]-(pixels[k+5]??pixels[k+1]))/255
        if(rand()>.116+.815*smooth(o.shadow*.62,.991,l)+edge*.94)continue
        const light=clamp(num(d.lift,1),.3,2)*(.89+.41*rand()+edge*.42)
        const pos=N*7
        points[pos]=u;points[pos+1]=v;points[pos+2]=.471+.758*rand()
        points[pos+3]=clamp(.417+l*1.04+edge)
        for(let i=0;i<3;i++)points[pos+4+i]=lerp(lerp(l*255,pixels[k+i],o.saturation),colorset[i],.14)*light
        N++
     }
     d.points=points.subarray(0,N*7)
     d.aspect=W/H
     d.plate.width=d.plate.height=1
    }
    return (w,h,t,dt,ratio)=>{
     const W=min(w,h*1.682),H=min(h,w*.781),length=min(H/600,W/877)
     field.begin(w,h,ratio)
     for(let d of objects){
        sample(d);if(!d.points)continue
        const full=active<0||active===d.i
        d.h=H*clamp(num(d.height,.61),.051,1.22);d.w=d.h*d.aspect
        d.ox=w*.5+W*(num(d.x,.5)-.5)
        d.top=h*.5+H*(num(d.y,.83)-.5)-d.h
        const temp=[0,0,0],p=d.points
        for(let j=0;j<p.length;j+=7){
           temp[0]=p[j+4];temp[1]=p[j+5];temp[2]=p[j+6]
           field.dot(d.ox+(p[j]-.5)*d.w,d.top+p[j+1]*d.h,p[j+2]*o.radius*length,temp,p[j+3]*(full?1:.17))
        }
     }
     field.end(w,h)
     if(active>=0&&o.position){
       const d=objects[active]
       cap(d.name+'   '+format(d.weight)+' '+o.unit,w*.5,h*.922,min(w*.038,h*.043),o.ink,'center',w*.743)
     }
    }
  }
}
