// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "label": "Photo sequence",
  "first": 6,
  "wrap": true,
  "swipe": 0.22,
  "duration": 0.64,
  "items": [
    {
      "src": "media/retail/vase-19839.webp",
      "profile": "19839",
      "name": "Study 01",
      "col": 0,
      "row": 0,
      "size": 1.08
    },
    {
      "src": "media/retail/vase-9336.webp",
      "profile": "9336",
      "name": "Study 02",
      "col": 1,
      "row": 0,
      "size": 1.44
    },
    {
      "src": "media/retail/vase-19979.webp",
      "profile": "19979",
      "name": "Study 03",
      "col": 2,
      "row": 0,
      "size": 1.04
    },
    {
      "src": "media/retail/vase-19892.webp",
      "profile": "19892",
      "name": "Study 04",
      "col": 3.12,
      "row": 0.14,
      "size": 1.365
    },
    {
      "src": "media/retail/vase-9336.webp",
      "profile": "9336",
      "name": "Study 05",
      "col": 0,
      "row": 1,
      "size": 1.26
    },
    {
      "src": "media/retail/vase-9335.webp",
      "profile": "9335",
      "name": "Study 06",
      "col": 1,
      "row": 1,
      "size": 0.81
    },
    {
      "src": "media/retail/vase-19892.webp",
      "profile": "19892",
      "name": "Study 07",
      "col": 1.85,
      "row": 1.21,
      "size": 0.98
    },
    {
      "src": "media/retail/vase-9336.webp",
      "profile": "9336",
      "name": "Study 08",
      "col": 3,
      "row": 1,
      "size": 1.09
    },
    {
      "src": "media/retail/vase-19892.webp",
      "profile": "19892",
      "name": "Study 09",
      "col": 0,
      "row": 2,
      "size": 1.03
    },
    {
      "src": "media/retail/vase-19839.webp",
      "profile": "19839",
      "name": "Study 10",
      "col": 1,
      "row": 2,
      "size": 1.09
    },
    {
      "src": "media/retail/vase-19979.webp",
      "profile": "19979",
      "name": "Study 11",
      "col": 2,
      "row": 2,
      "size": 0.82
    }
  ],
  "paper": "#ebebe3",
  "ink": "#34351f",
  "colors": [
    "#ffc527",
    "#ad9771"
  ],
  "level": 0.495,
  "angle": 29,
  "spacing": 1.09,
  "size": 0.931,
  "shadows": 0.22,
  "lift": 0.185,
  "plinth": 0.065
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
  const limits={"angle":[12,79,1],"first":[1,45,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"level":[0.14,0.86,0.01],"spacing":[0.58,1.5,0.005],"size":[0.5,1.5,0.005],"shadows":[0,0.68,0.01],"lift":[0,0.55,0.005],"plinth":[0,0.22,0.005]}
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
  const host=element('div',root,'view-isometric-product-lineup')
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
    const items=values('items',45).map((s,i)=>({...s,art:load(s),i}))
    const N=items.length
    let now=clamp(round(o.first)-1,0,N-1),target=now,position=now,previous=now,down=null,dragged=false,progress=1
    const within=(i,n=N)=>mod(i+n/2,n)-n/2
    const offset=(i,v=position)=>o.wrap?within(i-v):i-v
    let hitAreas=[]
    function hit(i,x,y,W,H,rotation=0){
      if(!(W>0&&H>0))return
      const ca=cos(rotation),sa=sin(rotation)
      hitAreas.push([i,(a,b)=>abs((a-x)*ca+(b-y)*sa)<=W*.5&&abs((b-y)*ca-(a-x)*sa)<=H*.5])
    }
    function under(x,y){
     for(let i=hitAreas.length-1;i>=0;i--)if(hitAreas[i][1](x,y))return hitAreas[i][0]
     return -1
    }
    function announce(){
      host.setAttribute('aria-valuenow',String(now+1))
      host.setAttribute('aria-valuetext',(now+1)+' / '+N+' · '+String(items[now].name||''))
    }
    function seek(k,exact=false){
     const step=round(k)
     const old=now
     now=o.wrap?mod(step,N):clamp(step,0,N-1)
     if(now!==old){previous=old;progress=reduced?1:0;announce()}
     target=o.wrap?(exact?step:position+within(now-position)):now
     if(reduced)position=target
     request()
    }
    function move(delta){seek(round(target)+delta,true)}
    function advance(dt){
     const ease=reduced?1:1-exp(-8*dt/o.duration)
     if(!down||!dragged)position=lerp(position,target,ease)
     progress=reduced?1:clamp(progress+dt/o.duration)
     if((!down&&abs(position-target)>.00025)||progress<1)animate()
     else if(!down){position=now;target=now}
     hitAreas=[]
     return smooth(0,1,progress)
    }
    host.tabIndex=0
    host.style.cursor='pointer'
    host.style.touchAction='pan-y'
    host.setAttribute('role','slider')
    host.setAttribute('aria-label',o.label||'Gallery')
    host.setAttribute('aria-valuemin','1');host.setAttribute('aria-valuemax',String(N))
    announce()
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     if(e.key==='End'||e.key==='Home')seek(e.key==='Home'?0:N-1)
     else if(e.key==='ArrowRight'||e.key==='ArrowUp'||e.key===' ')move(1)
     else if(e.key==='ArrowLeft'||e.key==='ArrowDown')move(-1)
     else return
     e.preventDefault()
    })
    on(host,'pointerdown',e=>{
     if(e.button!==0||down)return
     const [x,y]=point(e)
     down={p:e.pointerId,x,y,pos:position}
     dragged=false
     host.setPointerCapture(e.pointerId)
    })
    on(host,'pointermove',e=>{
     if(!down||down.p!==e.pointerId)return
     const [x,y]=point(e),dx=x-down.x
     if(!dragged&&abs(dx)<6)return
     dragged=true;host.style.cursor='grabbing'
     const v=down.pos-dx/max(54,w*o.swipe)
     position=o.wrap?v:clamp(v,0,N-1)
     seek(round(position),true)
     if(!reduced)position=o.wrap?v:clamp(v,0,N-1)
     request()
    })
    on(host,'pointerup',e=>{
     if(!down||down.p!==e.pointerId)return
     const [x,y]=point(e)
     down=null;host.style.cursor='pointer'
     if(dragged)seek(round(position),true)
     else{
       const i=under(x,y)
       if(i>=0&&i!==now)seek(i)
       else if(!o.wrap&&now===N-1&&x>=w*.5)move(-1)
       else if(!o.wrap&&now===0&&x<w*.5)move(1)
       else move(x<w*.5?-1:1)
     }
    })
    on(host,'lostpointercapture',e=>{if(down&&down.p===e.pointerId){down=null;host.style.cursor='pointer';seek(round(position),true)}})
    const vessels={"9335":[263,350,71,74,122,225,"M73 105 C71 83 71 80 85 77 C96 71 169 73 178 77 Q193 78 191 96 L188 122 C193 185 178 230 166 288 Q133 308 98 289 C84 235 72 177 75 124Z M78 96 L79 109 L84 88Z M182 89 L185 111 L187 95Z"],"9336":[246,350,60,40,128,279,"M77 44 C86 40 158 40 170 44 C167 81 186 94 187 145 C188 212 174 273 161 308 C156 320 94 323 81 308 C67 257 59 195 60 136 C63 94 84 78 77 44Z"],"19839":[257,350,37,57,183,268,"M89 60 Q105 56 128 57 Q159 57 167 60 C156 69 155 79 157 105 C158 132 165 130 188 138 Q202 143 207 157 Q222 158 219 166 L209 174 Q214 198 201 237 Q186 302 162 319 Q133 329 96 320 C67 310 43 218 49 175 L38 164 Q35 159 50 157 Q53 142 72 138 C94 134 99 129 100 104 Q102 66 89 60Z"],"19892":[254,350,66,54,123,274,"M110 57 L119 55 L128 56 L136 55 L140 57 L146 56 Q157 61 156 72 C143 101 139 216 151 244 C159 256 179 252 187 279 C193 305 174 312 162 320 Q153 332 99 324 C84 321 85 316 73 307 C56 286 73 262 96 250 Q105 246 107 235 C112 212 114 99 102 77 Q97 63 110 57Z"],"19979":[296,350,58,83,176,232,"M59 139 Q52 99 94 90 Q104 82 114 85 Q175 78 202 92 C239 96 240 136 229 161 L207 243 L210 266 L201 275 L199 297 Q192 312 148 315 Q107 315 89 298 L86 270 L81 266 L85 253Z M69 146 Q64 111 83 103 L84 121 Q72 130 69 146Z M221 149 Q232 115 207 102 L210 121 Q222 135 221 149Z"]}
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

    const models=items.map(s=>({...s,draw:product(s)}))
    return (w,h,t,dt)=>{
     const v=advance(dt)
     const a=o.angle*rad,ca=cos(a),sa=sin(a)
     const order=models.map(s=>{
       const dx=num(s.col),dy=num(s.row)
       return {...s,u:dx*ca+dy*sa,z:dy*ca-dx*sa}
     }).sort((a,b)=>a.z-b.z)
     const U=order.map(p=>p.u),Z=order.map(p=>p.z),l=min(...U),r=max(...U),b=min(...Z),e=max(...Z)
     const heights=order.map(s=>clamp(num(s.size),.28,2.1)*o.size*.765+o.plinth)
     const t0=min(...order.map((s,i)=>s.z*o.level*o.spacing-heights[i]-o.lift*.38)),t1=e*o.level*o.spacing+o.level*.46
     const S=min(w/((r-l)*o.spacing+1.25),h/(t1-t0+.46))
     rect(0,0,w,h,paper)
     function oval(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);ctx.fillStyle=c;ctx.fill()}
     for(const s of order){
       const E=s.i===now?v:s.i===previous?1-v:0
       const x=w/2+(s.u-.5*(r+l))*S*o.spacing,y=h/2+S*(s.z*o.level*o.spacing-(t0+t1)*.5),D=S*clamp(num(s.size),.28,2.1)*o.size*.765
       const H=S*(o.plinth+E*o.lift),W=S*.349,V=W*o.level
       const g=stops(ctx.createRadialGradient(0,0,0,0,0,W*2.15),[rgba(o.ink,o.shadows),rgba(o.ink,0)])
       ctx.save();ctx.translate(x+W*.33,y+V*.46);ctx.scale(1,o.level);oval(0,0,W*2.15,W*2.15,g);ctx.restore()
       if(o.plinth>0){
         const material=mix(mix(paper,o.ink,.072),c(0),E)
         oval(x,y,W,V,mix(material,o.ink,.23))
         rect(x-W,y-H,W*2,H,stops(ctx.createLinearGradient(x-W,0,x+W,0),[mix(material,o.ink,.22),material,mix(material,o.ink,.34)]))
         oval(x,y-H,W,V,material)
       }
       const img=readObject(s.art,s.profile)
       if(img){
         const hh=min(D,.68*S*img.naturalHeight/img.naturalWidth)
         s.draw(x,y-H-hh/2,.68*S,hh,0,rgba(o.ink,.18),.11,.045,.069)
         hit(s.i,x,y-H-hh/2,max(.46*S,hh*img.naturalWidth/img.naturalHeight),hh+H)
       }
     }
    }
  }
}
