// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "label": "Photo sequence",
  "first": 6,
  "wrap": true,
  "swipe": 0.22,
  "duration": 0.64,
  "paper": "#f8f6f1",
  "ink": "#22231f",
  "colors": [
    "#e4522c",
    "#919691"
  ],
  "items": [
    {
      "name": "Reading chair",
      "src": "media/form/seat.webp",
      "year": "2023"
    },
    {
      "name": "Brutalist façade",
      "src": "media/form/sky.webp",
      "year": "2023"
    },
    {
      "name": "Open passage",
      "src": "media/form/shadow.webp",
      "year": "2023"
    },
    {
      "name": "Long shadows",
      "src": "media/form/diagonal.webp",
      "year": "2024"
    },
    {
      "name": "Night hall",
      "src": "media/form/passage.webp",
      "year": "2024"
    },
    {
      "name": "Apertures",
      "src": "media/form/facade.webp",
      "year": "2024"
    },
    {
      "name": "Four pillars",
      "src": "media/form/flight-two.webp",
      "year": "2025"
    },
    {
      "name": "Gallery",
      "src": "media/form/structure.webp",
      "year": "2025"
    },
    {
      "name": "On the stairs",
      "src": "media/form/flight.webp",
      "year": "2025"
    },
    {
      "name": "The landing",
      "src": "media/form/coat.webp",
      "year": "2026"
    },
    {
      "name": "Overcoat",
      "src": "media/form/wall.webp",
      "year": "2026"
    }
  ],
  "pitch": 0.115,
  "ratio": 1.425,
  "bend": 0.223,
  "rise": 0.69,
  "speed": 0.119,
  "flyout": 0.49,
  "labels": true,
  "fixedIndex": false,
  "labelWeight": 0,
  "labelSize": 1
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
// Resample Catmull–Rom knots at equal distances in the destination rectangle.
function spline(points,w,h,step=3,tension=1){
 const xy=points.filter(v=>Number.isFinite(v?.x)&&Number.isFinite(v?.y)).map(({x,y})=>[clamp(x,-3,4)*w,clamp(y,-3,4)*h])
 if(xy.length<2)return []
 const curve=[],smooth=(p,q,r,s,t)=>{
   const m=.5*tension*(r-p),n=.5*tension*(s-q)
   return q+t*(m+t*(3*(r-q)-2*m-n+t*(m+n-2*(r-q))))
 }
 let x=0,y=0,d=0
 for(let i=0;i<xy.length-1;i++){
   const a=xy[max(0,i-1)],b=xy[i],c=xy[i+1],e=xy[min(i+2,xy.length-1)]
   for(let j=0;j<=96;j++){
     if(i&&j===0)continue
     const u=smooth(a[0],b[0],c[0],e[0],j/96),v=smooth(a[1],b[1],c[1],e[1],j/96)
     if(curve.length)d+=hypot(x-u,y-v)
     curve.push({x:u,y:v,d});x=u;y=v
   }
 }
 const count=clamp(ceil(d/step),2,2000)
 let cursor=0
 const samples=range(count+1,i=>{
   const dist=i*d/count
   while(cursor<curve.length-2&&curve[cursor+1].d<dist)cursor++
   const a=curve[cursor],b=curve[cursor+1],t=(dist-a.d)/max(.0001,b.d-a.d)
   return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),d:dist,t:i/count}
 })
 for(let i=0;i<samples.length;i++){
   const a=samples[max(0,i-1)],b=samples[min(count,i+1)]
   const dx=b.x-a.x,dy=b.y-a.y,len=max(.001,hypot(dx,dy))
   Object.assign(samples[i],{nx:-dy/len,ny:dx/len,heading:atan2(dy,dx)})
 }
 return samples
}
function lineAt(samples,k){
 const t=clamp(k)*(samples.length-1),a=samples[floor(t)],b=samples[ceil(t)],f=fract(t)
 const nx=lerp(a.nx,b.nx,f),ny=lerp(a.ny,b.ny,f)
 return {x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),nx,ny,heading:atan2(-nx,ny)}
}
function strokeBand(g,points,amount=1){
 g.beginPath()
 for(let k=0;k<points.length;k++){
   const p=points[k],f=p.radius*amount
   g.lineTo(p.x+p.nx*f,p.y+p.ny*f)
 }
 for(let k=points.length-1;k>=0;k--){
   const p=points[k],f=points[k].radius*amount
   g.lineTo(p.x-p.nx*f,p.y-p.ny*f)
 }
 g.closePath()
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"first":[1,45,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"pitch":[0.071,0.27,0.005],"ratio":[0.64,1.9,0.005],"bend":[0,0.39,0.001],"rise":[0.2,1.45,0.005],"flyout":[0,1,0.005],"labelWeight":[0,1000,1],"labelSize":[0.74,2.2,0.01]}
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
  const host=element('div',root,'view-a-photo-column-bends-out-of-an-index')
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
      root.dispatchEvent(new win.CustomEvent('index:change',{detail:{index:now,name:items[now].name,year:items[now].year}}))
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
    on(root,'index:select',event=>{
     const id=event.detail?.index
     if(Number.isInteger(id)&&id>=0&&id<N)seek(id)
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
     if(o.fixedIndex&&(e.key==='ArrowDown'||e.key==='ArrowUp'))move(e.key==='ArrowDown'?1:-1)
     else if(e.key==='End'||e.key==='Home')seek(e.key==='Home'?0:N-1)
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
       if(i>=0&&(o.fixedIndex||i!==now))seek(i)
       else if(o.fixedIndex)return
       else if(!o.wrap&&now===N-1&&x>=w*.5)move(-1)
       else if(!o.wrap&&now===0&&x<w*.5)move(1)
       else move(x<w*.5?-1:1)
     }
    })
    on(host,'lostpointercapture',e=>{if(down&&down.p===e.pointerId){down=null;host.style.cursor='pointer';seek(round(position),true)}})
    let want=null,bend=0
    on(host,'pointermove',ev=>{want=clamp(2*point(ev)[0]/w-1,-1,1);request()})
    on(host,'pointerleave',()=>{want=null;request()})
    return(w,h,t,dt)=>{
     advance(dt)
     const goal=want??.81*sin(t*tau+.83)
     if(!dt||reduced)bend=goal
     else bend=lerp(bend,goal,1-exp(-6*dt))
     if(abs(bend-goal)>.002)animate()
     rect(0,0,w,h,paper)
     if(o.fixedIndex){
       const P=h/N,side=w*.047
       const f=min(P*.44,clamp(w/34,14,24)*o.labelSize)
       const W=min(P*.809*o.ratio,w*.226),H=W/o.ratio
       const x0=w*.5,edge=min(w*.146,w*o.bend*.725)
       const size=min(w*.26,w*.5-edge-W*.65-side),wr=o.labelWeight||570
       for(const s of items){
         const y=(s.i+.5)*P,u=(s.i+.5)/N
         const offset=sin(u*tau)*edge*bend*min(1.13,.6+o.rise*.61)
         const x=x0+offset
         const active=exp(-Math.pow((o.wrap?within(s.i-position):s.i-position),2)*2.65)
         const zoom=.81+.32*active
         const tint=mix(c(1),o.ink,.34+.66*active)
         if(o.labels){
           txt(s.name,side,y,f,tint,wr,'left',size,face,-.014)
           txt(s.year,w-side,y,f,tint,wr,'right',size,smallFace,-.014)
           if(s.i===now)circle(ctx,side*.44,y,min(side*.22,f*.185),c(0))
         }
         ctx.save();ctx.translate(x,y)
         ctx.rotate(cos(u*tau)*edge*bend*tau/max(h,1)*.059)
         show(s.art,-W*zoom/2,-H*zoom/2,W*zoom,H*zoom)
         ctx.restore()
         hit(s.i,x0,y,w,P)
       }
       return
     }
     const B=bend*o.bend,P=h*o.pitch,F=clamp(w/71,10,19)*o.labelSize
     const knots=range(9,i=>{const y=i/8*1.52-.26;return {x:.5+B*(sin((y-.5)*PI*2)*o.rise+(y-.5)*.51),y}})
     const path=spline(knots,w,h,4.2),L=path.at(-1).d
     const n=min(N,1/o.pitch+.65),U=min(P*.797*o.ratio,w*.209)
     const edge=min(.343*w,abs(bend)*o.flyout*.47*w+w*.07)
     const rows=items.map(s=>({...s,k:offset(s.i)})).sort((a,b)=>abs(b.k)-abs(a.k))
     for(const s of rows){
       const active=exp(-s.k*s.k*2.7),Y=h/2+P*s.k,q=lineAt(path,.5+s.k*P/L),W=U*(.86+.44*active),H=W/o.ratio
       if(o.labels&&Y>=-F&&Y<h+F){
          const x=w*.5,limit=max(10,x-edge-U*.77),f=F*(w>640?.92:1),tint=mix(c(1),o.ink,.54+.46*active)
          const side=max(.052*w,x-edge-U*.69-limit)
          txt(s.name,side,Y,f,tint,o.labelWeight||(active>.62?660:525),'left',limit)
          if(o.labelWeight)txt(s.year,w-side,Y,F*.86,tint,o.labelWeight,'right',limit,smallFace,.012)
          else cap(s.year,w-side,Y,F*.86,tint,'right',limit)
          if(active>.5)circle(ctx,side*.57,Y,F*.205,c(0))
          hit(s.i,side+limit*.5,Y,limit,P*.95)
          hit(s.i,w-side-limit*.5,Y,limit,P*.95)
       }
       if(q.y>=-H&&q.y<=h+H){
         hit(s.i,q.x,q.y,W,H)
         ctx.save();ctx.translate(q.x,q.y)
         ctx.rotate((q.heading-PI/2)*.099)
         show(s.art,-W/2,-H/2,W,H)
         ctx.restore()
       }
     }
    }
  }
}
