// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "label": "Photo sequence",
  "first": 3,
  "wrap": true,
  "swipe": 0.22,
  "duration": 0.64,
  "paper": "#eee9dc",
  "ink": "#28241a",
  "colors": [
    "#faf2df"
  ],
  "items": [
    {
      "name": "Celadon",
      "src": "media/epochs/glacier0.webp",
      "textureImage": "media/cuts/tentacles.webp",
      "color": "#badbde",
      "piece": {
        "src": "media/retail/vase-19892.webp",
        "profile": "19892"
      }
    },
    {
      "name": "Fern",
      "src": "media/valley/hills.webp",
      "textureImage": "media/valley/hut.webp",
      "color": "#71812f",
      "piece": {
        "src": "media/retail/vase-19839.webp",
        "profile": "19839"
      }
    },
    {
      "name": "Honey",
      "src": "media/valley/larches.webp",
      "textureImage": "media/cuts/orange.webp",
      "color": "#f6af18",
      "piece": {
        "src": "media/retail/vase-9335.webp",
        "profile": "9335"
      }
    },
    {
      "name": "Pine",
      "src": "media/scenes/dawn.webp",
      "textureImage": "media/scenes/mist.webp",
      "color": "#385546",
      "piece": {
        "src": "media/retail/vase-9336.webp",
        "profile": "9336"
      }
    },
    {
      "name": "Juniper",
      "src": "media/showrooms/pic-perfume.webp",
      "textureImage": "media/form/structure.webp",
      "color": "#385d48",
      "piece": {
        "src": "media/retail/vase-19979.webp",
        "profile": "19979"
      }
    }
  ],
  "opened": true,
  "split": 0.55,
  "edge": 0.054,
  "rail": 0.239,
  "seed": 512,
  "grain": 0.25,
  "fontWeight": 550,
  "indexMarks": true,
  "inkByItem": false,
  "shadow": 0.27,
  "textureOpacity": 0.68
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"first":[1,45,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"split":[0.29,0.74,0.005],"edge":[0,0.16,0.002],"rail":[0.12,0.41,0.005],"fontWeight":[100,900,5],"shadow":[0,0.85,0.01],"textureOpacity":[0,1,0.01]}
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
  const host=element('div',root,'view-split-texture-swatches-opening-into-a-product')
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
      try{doc.fonts?.load(o.fontWeight+' 16px '+f).then(request,()=>{})}catch{}
    }
    const imageCache=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(imageCache.has(src))return imageCache.get(src)
     if(typeof o.resolveImage==='function'){
       const shot=o.resolveImage(src)
       if(shot?.naturalWidth&&shot.naturalHeight&&(shot.nodeName==='CANVAS'||shot.nodeName==='IMG')){
         imageCache.set(src,shot)
         return shot
       }
     }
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
      host.dispatchEvent(new CustomEvent('finish:change',{bubbles:true,detail:{index:now,name:String(items[now].name||'')}}))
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
       if(i===now){open=!open;request()}
       else if(i>=0){open=true;seek(i)}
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

    const products=items.map(s=>product(s.piece)),dyes=items.map(s=>load(s.textureImage)),rip=noise(o.seed)
    let open=o.opened,view=Number(open)
    // Allow other views of the same product to share the selected finish.
    on(root,'finish:seek',event=>{
     if(event.target!==root)return
     const d=event.detail
     if(!Number.isInteger(d?.index)||d.index<0||d.index>=N)return
     if(typeof d.open==='boolean')open=d.open
     seek(d.index)
    })
    on(host,'keydown',e=>{if(e.key==='Enter'){open=!open;request();e.preventDefault()}})
    return(w,h,t,dt)=>{
     advance(dt)
     const q=reduced?1:1-exp(-8*dt/o.duration)
     view=lerp(view,Number(open),q)
     if(abs(view-Number(open))>.001)animate()
     const stacked=w<h*1.11
     const P=w*(stacked?.042:.032),T=h*(stacked?.047:.065),H=(h-2*T)*(stacked?1-view*.645:1)
     const G=w*(stacked?.013:.011),gap=min(G,w/N*.16),sw=w-P*2-(N-1)*gap,slot=stacked?1:.575
     const weights=items.map(s=>max(0,1-abs(offset(s.i))))
     const sum=max(.00001,weights.reduce((a,b)=>a+b,0))

     let X=P
     rect(0,0,w,h,paper)
     for(const s of items){
       const k=weights[s.i]/sum,u=s.i,A=lerp(sw/N,sw*(N===1?slot:o.rail/N+(slot-o.rail)*k),view),f=min(A*.158,h*.07,H*.157),B=stacked?w-P*2:sw*.425
       ctx.save();corner(X,T,A,H);ctx.clip()
       const W=max(A,sw*.34)
       show(s.art,X+(A-W)*.5,T,W,H*o.split+H*.23)
       ctx.beginPath();ctx.moveTo(X,T+H)
       const n=max(35,ceil(A*.9))
       for(let j=0;j<=n;j++){
         const a=j/n
         const edge=.55*rip(a*5,9+u)+.35*rip(a*32,85)+.32*rip(a*89,12)
         ctx.lineTo(X+a*A,T+(o.split+(edge-.6)*o.edge)*H)
       }
       ctx.lineTo(X+A,T+H);ctx.closePath();ctx.save();ctx.clip()
       rect(X,T,A,H,s.color)
       ctx.globalAlpha=o.textureOpacity;ctx.globalCompositeOperation='multiply'
       show(dyes[u],X+(A-W)*.5,T+H*o.split-H*.22,W,H)
       ctx.restore()
       const vis=clamp(1-view+k)
       if(f>7&&vis>.05){
          if(o.indexMarks&&f>18)txt(String(u+1).padStart(2,'0'),X+A*.5,T+H*.112,f*.55,rgba(o.ink,vis),o.fontWeight,'center',A*.86,smallFace,.012)
          txt(s.name,X+A*.5,T+H*(o.split+.74*(1-o.split)),f,rgba(c(o.inkByItem?u:0),vis),o.fontWeight,'center',A*.86)
       }
       ctx.restore()
       hit(u,X+A/2,T+H/2,A,H)
       if(k>.001&&view>.001){
         const R=readObject(load(s.piece),s.piece?.profile)
         const maxH=stacked?h*.518:H*.93, W=stacked?B*.82:B*.96, L=R?min(maxH,W*R.naturalHeight/R.naturalWidth):maxH, cx=stacked?w/2:w-P-B*.49,cy=stacked?h*.685:T+H*.51
         ctx.save();ctx.globalAlpha=k*view
         products[u](cx,cy,W,L,0,o.shadow>0?rgba(o.ink,o.shadow):'',.085,.024,.044)
         ctx.restore()
       }
       X+=A+gap
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
