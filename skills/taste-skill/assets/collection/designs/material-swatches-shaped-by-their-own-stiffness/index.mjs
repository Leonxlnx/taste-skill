// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "label": "Material library",
  "first": 1,
  "wrap": true,
  "swipe": 0.415,
  "duration": 0.52,
  "paper": "#edeee9",
  "ink": "#2b2626",
  "colors": [
    "#40342b"
  ],
  "items": [
    {
      "name": "Gingham",
      "src": "media/textiles/fabric-pattern-07.webp",
      "textureImage": "media/textiles/fabric-pattern-07-normal.webp",
      "height": 0.456,
      "gloss": 0.17,
      "stiffness": 0.412,
      "tone": "#dd7356",
      "strength": 0.15,
      "repeat": 1.94
    },
    {
      "name": "Windowpane",
      "src": "media/textiles/fabric-pattern-05.webp",
      "textureImage": "media/textiles/fabric-pattern-05-normal.webp",
      "height": 0.321,
      "gloss": 0.23,
      "stiffness": 0.231,
      "tone": "#477587",
      "strength": 0.62,
      "repeat": 1.53
    },
    {
      "name": "Herringbone",
      "src": "media/textiles/poly-wool-herringbone.webp",
      "textureImage": "media/textiles/poly-wool-herringbone-normal.webp",
      "height": 0.577,
      "gloss": 0.11,
      "stiffness": 0.806,
      "tone": "#132794",
      "strength": 0.927,
      "repeat": 1.344
    },
    {
      "name": "Bouclé",
      "src": "media/textiles/wool-boucle.webp",
      "textureImage": "media/textiles/wool-boucle-normal.webp",
      "height": 0.478,
      "gloss": 0.08,
      "stiffness": 0.49,
      "tone": "#996133",
      "strength": 0.72,
      "repeat": 0.793
    },
    {
      "name": "Linen",
      "src": "media/textiles/rough-linen.webp",
      "textureImage": "media/textiles/rough-linen-normal.webp",
      "height": 0.264,
      "gloss": 0.23,
      "stiffness": 0.08,
      "tone": "#859a97",
      "strength": 0,
      "repeat": 0.57
    },
    {
      "name": "Leather",
      "src": "media/textiles/leather-red-02.webp",
      "textureImage": "media/textiles/leather-red-02-normal.webp",
      "height": 0.51,
      "gloss": 0.63,
      "stiffness": 0.885,
      "tone": "#dc8a74",
      "strength": 0.2,
      "repeat": 0.956
    }
  ],
  "view": 31,
  "angle": -15,
  "grain": 0.72,
  "scale": 0.912,
  "lift": 1,
  "shadow": 0.39,
  "size": 0.978,
  "showType": true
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
  const limits={"scale":[0.5,1.34,0.005],"angle":[-55,55,1],"grain":[0,1,0.01],"first":[1,9,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"view":[17,72,1],"lift":[0.25,1.29,0.01],"shadow":[0,0.9,0.01]}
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
  const host=element('div',root,'view-material-swatches-shaped-by-their-own-stiffness')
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
    const items=values('items',9).map((s,i)=>({...s,art:load(s),i}))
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
      host.dispatchEvent(new CustomEvent('sample:change',{bubbles:true,detail:{index:now,name:String(items[now].name||'')}}))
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
    // Match a physical sample to another view of the same item.
    on(root,'sample:seek',event=>{
     if(event.target!==root)return
     const d=event.detail
     if(!Number.isInteger(d?.index)||d.index<0||d.index>=N)return
     if(now!==d.index)seek(d.index)
    })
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
    // Z-buffered cloth sampler. Geometry is in material coordinates. The
    // photographed fibers follow the sheet through the raised crest and hem.
    function fabric(image,normals,s){
     if(!image?.naturalWidth)return null
     const media=(art,side)=>{
        if(!art?.naturalWidth)return null
        const cap=element('canvas');cap.width=cap.height=side
        const p=cap.getContext('2d',{willReadFrequently:true})
        p.drawImage(art,0,0,side,side)
        try{return p.getImageData(0,0,side,side).data}catch{return null}
     }
     const res=512,diffuse=media(image,res),bump=media(normals,res)
     const strip=element('canvas'),W=strip.width=736,H=strip.height=619
     if(!diffuse){show(image,0,0,W,H,'contain',.5,.5,strip.getContext('2d'));return strip}
     const p=strip.getContext('2d'),buf=p.createImageData(W,H),pix=buf.data
     const depth=new Float32Array(W*H).fill(-999),N=98
     const stiff=clamp(num(s.stiffness,.48)),hang=clamp(num(s.height,.34),.03,.82)*o.lift
     const a=o.angle*rad,ca=cos(a),sa=sin(a),tilt=o.view*rad,C=cos(tilt),S=sin(tilt)
     function surface(u,v){
       const f=u-.5,g=v-.5
       const D=(v-.35-.205*f-.025*sin(u*6.2))*(7.04-3.32*stiff)
       const K=(u-.593)*2.34
       const ridge=exp(-D*D)*(.34+.68*exp(-K*K))
       const folds=(.02+.063*(1-stiff))*(.56+.38*cos(19*u+4*v)+.126*cos(44*u-11*v))*sin(PI*v)
       const lip=exp(-(((1-v)*9)**2))*(.034+.023*cos(u*18-3)+.011*sin(u*39))*(1-stiff)
       const z=.002+max(0,hang*ridge+folds+lip)
       const x=f*(1-.065*ridge)+.02*sin(6.6*v+f*3)+.02*sin(g*5)*f
       const y=g*(.866-.147*ridge)+f*.051*sin(5*u+v*.63)+.023*sin(11*u+v)
       const X=x*ca-y*sa,Y=y*ca+x*sa
       return [X,Y,z]
     }
     const pts=[]
     let x0=1e3,x1=-1e3,y0=1e3,y1=-1e3
     for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
       const u=i/N,v=j/N,[x,y,z]=surface(u,v)
       const a=surface(u+.002,v),b=surface(u,v+.002)
       const ux=a[0]-x,uy=a[1]-y,uz=a[2]-z,vx=b[0]-x,vy=b[1]-y,vz=b[2]-z
       let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
       const L=max(1e-8,hypot(nx,ny,nz));nx/=L;ny/=L;nz/=L
       const depth=y*C+z*S, q=1/(1-.139*depth),X=x*q,Y=(y*S-z*C)*q
       x0=min(x0,X);x1=max(x1,X);y0=min(y0,Y);y1=max(y1,Y)
       const light=clamp(.515+.616*max(0,-nx*.54-ny*.237+nz*.79),.173,1.22)
       const contact=clamp(.76+z*2.88,.5,1.045)
       pts.push({u,v,X,Y,x0:x,y0:y,z,depth,light:light*contact,shine:pow(max(0,-nx*.26+ny*.38+nz*.876),21)})
     }
     const factor=min((W-62)/(x1-x0),(H-39)/(y1-y0))
     for(const P of pts){P.x=(P.X-(x0+x1)*.5)*factor+W*.5;P.y=H-28+(P.Y-y1)*factor}
     const tile=clamp(num(s.repeat,1),.31,7),grit=o.grain*.67,gloss=clamp(num(s.gloss,.15)),tint=rgb(s.tone),mixColor=clamp(num(s.strength,0))
     function triangle(a,b,c){
       const U=b.x-a.x,V=b.y-a.y,P=c.x-a.x,Q=c.y-a.y,det=U*Q-V*P
       if(abs(det)<.001)return
       const x0=max(0,floor(min(a.x,b.x,c.x))),x1=min(W-1,ceil(max(a.x,b.x,c.x)))
       const y0=max(0,floor(min(a.y,b.y,c.y))),y1=min(H-1,ceil(max(a.y,b.y,c.y)))
       for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
         const g=((x-a.x)*Q-(y-a.y)*P)/det,h=(U*(y-a.y)-V*(x-a.x))/det,f=1-g-h
         if(f<-.00001||g<-.00001||h<-.00001)continue
         const idx=y*W+x,z=f*a.depth+g*b.depth+h*c.depth
         if(z<depth[idx])continue
         depth[idx]=z
         const u=(f*a.u+g*b.u+h*c.u)*tile,v=(f*a.v+g*b.v+h*c.v)*tile
         const I=((floor(u*res)&511)+res*(floor(v*res)&511))*4
         const micro=bump?(bump[I+1]-bump[I])*.0078:0
         const d=(f*a.light+g*b.light+h*c.light)*(1+grit*micro),shine=(f*a.shine+g*b.shine+h*c.shine)
         for(let k=0;k<3;k++){
           const base=lerp(diffuse[I+k],tint[k]*diffuse[I+k]/138,mixColor)
           pix[idx*4+k]=base*d+gloss*(.31+max(0,micro))*shine*215
         }
         pix[idx*4+3]=255
       }
     }
     for(let j=0;j<N;j++)for(let i=0;i<N;i++){
       const a=i+j*(N+1),b=a+1,c=a+N+1,d=c+1
       triangle(pts[a],pts[b],pts[c]);triangle(pts[b],pts[d],pts[c])
     }
     p.putImageData(buf,0,0)
     const perimeter=[...range(N,i=>i),...range(N,i=>i*(N+1)+N),...range(N,i=>N*(N+1)+N-i),...range(N,i=>(N-i)*(N+1))]
     p.save();p.globalCompositeOperation='destination-over'
     for(const [delta,blur,weight]of [[.18,7,.8],[.44,14,.62],[.68,27,.51]]){
       p.beginPath()
       for(const i of perimeter){
         const t=pts[i],Y=t.y0+t.z*delta*.82,q=1/(1-.139*Y*C)
         p.lineTo(((t.x0+t.z*delta)*q-(x0+x1)*.5)*factor+W*.5,H-28+(Y*S*q-y1)*factor)
       }
       p.closePath();p.filter='blur('+blur+'px)';p.fillStyle=rgba(c(0),o.shadow*weight);p.fill()
     }
     p.restore()
     return strip
    }

    const normals=items.map(s=>load(s.textureImage)),samples=new Map()
    function read(i){
     const s=items[i],n=normals[i]
     if(samples.has(i))return samples.get(i)
     if(!s.art?.naturalWidth||n&&!n.complete)return null
     const image=fabric(s.art,n,s)
     if(image){samples.set(i,image);if(samples.size>4)samples.delete(samples.keys().next().value)}
     return image
    }
    return(w,h,t,dt)=>{
     const v=advance(dt),X=w*.5,Y=h*.846,W=min(h*.84,w*.854)*o.scale,H=W*.841
     rect(0,0,w,h,paper)
     const shadow=stops(ctx.createRadialGradient(0,0,0,0,0,W*.562),[rgba(c(0),o.shadow*.26),rgba(c(0),0)])
     ctx.save();ctx.translate(X,Y-H*.048);ctx.scale(1,.065);circle(ctx,0,0,W*.562,shadow);ctx.restore()
     function view(i,a,d){
        const sheet=read(i)
        if(!sheet||a<=0)return
        ctx.save();ctx.globalAlpha=a;ctx.shadowColor=rgba(c(0),o.shadow*.146);ctx.shadowBlur=min(68,W*.056*ratio);ctx.shadowOffsetX=W*.029*ratio;ctx.shadowOffsetY=H*.044*ratio
        ctx.drawImage(sheet,X-W*.5+d*W*.173,Y-H,W,H);ctx.restore()
     }
     const D=Math.sign(within(now-previous))
     if(v<1)view(previous,1-v,-v*D)
     view(now,v,(1-v)*D)
     if(!o.showType)return
     const bottom=h*.92
     txt(items[now].name,w*.058,bottom,clamp(w*.026,16,31),o.ink,560,'left',w*.42)
     cap(String(now+1).padStart(2,'0')+'   /   '+String(N).padStart(2,'0'),w*.943,bottom,clamp(w*.014,11,16),o.ink,'right',w*.24)
    }
  }
}
