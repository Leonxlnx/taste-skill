// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#15161a",
  "ink": "#ece6d8",
  "label": "Swing a luggage tag",
  "image": "media/clasp/climbing-clip.webp",
  "items": [
    {
      "name": "Treks",
      "note": "TRAIL 06",
      "color": "#f67e47",
      "ink": "#241813",
      "src": "",
      "length": 0.329,
      "breadth": 0.135,
      "face": "Point",
      "hole": 0.096
    },
    {
      "name": "North",
      "note": "LATE START",
      "color": "#e4e6d9",
      "ink": "#0b1919",
      "src": "media/valley/boardwalk.webp",
      "length": 0.419,
      "breadth": 0.122,
      "face": "Pass",
      "hole": 0.09
    },
    {
      "name": "Ridge",
      "note": "FIELD CLUB",
      "color": "#cddd97",
      "ink": "#182311",
      "src": "",
      "length": 0.458,
      "breadth": 0.152,
      "face": "Rounded",
      "hole": 0.089
    },
    {
      "name": "003",
      "note": "CABIN KEY",
      "color": "#6f79bf",
      "ink": "#f3f5ff",
      "src": "",
      "length": 0.386,
      "breadth": 0.127,
      "face": "Pass",
      "hole": 0.091
    },
    {
      "name": "Alps",
      "note": "ALPINE CLUB",
      "color": "#fffacb",
      "ink": "#101818",
      "src": "media/valley/hills.webp",
      "length": 0.292,
      "breadth": 0.213,
      "face": "Medal",
      "hole": 0.156
    }
  ],
  "spread": 54,
  "scale": 0.98,
  "ringSize": 0.332,
  "kick": 22,
  "friction": 1.757,
  "gravity": 24,
  "running": true,
  "weight": 703,
  "seed": 75,
  "grain": 0.25,
  "interactive": true,
  "transparent": false,
  "inscribed": false,
  "hookY": 0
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.61,1.42,0.01],"seed":[0,4294967295,1],"grain":[0,1,0.01],"spread":[14,72,1],"ringSize":[0.14,0.42,0.001],"kick":[2,72,1],"friction":[0.77,6,0.05],"gravity":[5,65,0.2],"weight":[250,900,10],"hookY":[-0.35,0.35,0.001]}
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
  const host=element('div',root,'view-a-bunch-of-swinging-key-tags')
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

    const fixture=load(o.image),randomAt=random(o.seed)
    const tags=values('items',11).map((tag,i,list)=>{
     const pos=list.length>1?i/(list.length-1)*2-1:0
     const rest=rad*pos*o.spread
     return {...tag,i,art:load(tag),pos,length:clamp(num(tag.length,.36),.16,.54),breadth:clamp(num(tag.breadth,.134),.065,.271),
     hole:clamp(num(tag.hole,.093),.048,.218),rest,a:rest,vel:0,phase:randomAt()*tau}
    })
    let selected=2%tags.length,grab=null,order=tags.slice().sort((a,b)=>abs(b.pos)-abs(a.pos)),elapsed=0
    function announce(){
      host.setAttribute('aria-valuenow',String(selected+1));host.setAttribute('aria-valuetext',tags[selected].name)
    }
    if(o.interactive){
    host.setAttribute('role','slider');host.tabIndex=0;host.setAttribute('aria-label',o.label);host.setAttribute('aria-valuemin','1');host.setAttribute('aria-valuemax',String(tags.length));announce()
    function raise(tag){
     selected=tag.i
     order=order.filter(t=>t!==tag);order.push(tag);announce();request()
    }
    on(host,'pointerdown',e=>{
     const [x,y]=point(e)
     for(const b of order.slice().reverse()){
       if(!b.box)continue
       const [u,v,l,r,D]=b.box,dx=(x-u)/D,dy=(y-v)/D
       const A=dx*cos(b.a)-dy*sin(b.a),B=dx*sin(b.a)+dy*cos(b.a)
       if(abs(A)>r*.53||B<0||B>l+b.hole)continue
       grab=b;raise(b);host.setPointerCapture?.(e.pointerId)
       b.vel=0;break
     }
    })
    on(host,'pointermove',e=>{
     if(!grab)return
     const [x,y]=point(e),[u,v]=grab.box
     const goal=clamp(atan2(x-u,max(-.001,y-v)),-1.34,1.34)
     grab.vel=clamp((goal-grab.a)*22,-3.3,3.3);grab.a=goal
     request()
    })
    for(const type of ['pointerup','pointercancel','lostpointercapture'])on(host,type,()=>{if(grab){if(reduced)grab.a=grab.rest;grab=null;request()}})
    on(host,'keydown',e=>{
     const keys=['ArrowRight','ArrowLeft','Enter',' ','Home','End']
     if(!keys.includes(e.key))return
     e.preventDefault()
     const i=e.key==='Home'?0:e.key==='End'?tags.length-1:mod(selected+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0),tags.length)
     const b=tags[i];raise(b);b.vel=reduced?0:(b.pos<=0?1:-1)*o.kick*.119;request()
    })
    }else description(o.label)
    on(root,'tags:push',e=>{
     const force=Number(e.detail?.velocity)
     if(reduced||!Number.isFinite(force)||grab)return
     for(const tag of order)tag.vel=clamp(tag.vel+force*(1+.17*tag.pos),-6,6)
     request()
    })
    function stamp(b,X,Y,D){
     const L=D*b.length,A=D*b.breadth,H=D*b.hole
     const ink=b.ink||o.ink,bg=b.color||paper
     b.box=[X,Y,b.length,b.breadth,D]
     ctx.save();ctx.translate(X,Y);ctx.rotate(-b.a)
     const slot=min(A*.159,L*.118)
     ctx.translate(0,H-slot)
     const shape=new Path2D()
     if(b.face==='Medal')shape.ellipse(0,L*.5,A*.5,L*.5,0,0,tau)
     else if(b.face==='Point'){
       const B=A*.321
       shape.moveTo(-B,0);shape.lineTo(B,0);shape.lineTo(A*.5,B);shape.lineTo(A*.5,L-A*.147)
       shape.lineTo(0,L);shape.lineTo(-A*.5,L-A*.147);shape.lineTo(-A*.5,B);shape.closePath()
     }else shape.roundRect(-A*.5,0,A,L,b.face==='Rounded'?A*.5:.042*A)
     const hole=new Path2D(shape)
     hole.moveTo(slot*.47,slot);hole.arc(0,slot,slot*.47,0,tau)
     ctx.save();ctx.shadowBlur=D*.018*ratio;ctx.shadowOffsetY=D*.01*ratio;ctx.shadowColor='#03020580'
     ctx.fillStyle=bg;ctx.fill(hole,'evenodd');ctx.restore()
     ctx.strokeStyle=rgba(o.ink,.32);ctx.lineWidth=D*.0018;ctx.stroke(shape)
     ctx.save();ctx.clip(hole,'evenodd')
     if(b.face==='Medal'&&o.inscribed){
       ctx.save()
       const left=ctx.createLinearGradient(-A*.45,0,A*.45,L*.66)
       ctx.strokeStyle=stops(left,['#fffefce1','#995d16','#faebbd','#805321','#ffe7ba'])
       ctx.lineWidth=A*.025
       ctx.beginPath();ctx.ellipse(0,L*.5,A*.486,L*.486,0,0,tau);ctx.stroke()
       const picture=b.art?.naturalWidth
       if(picture){
         const q=A*.334
         show(b.art,-q*.5,L*.233,q,q,'contain')
       }
       txt(b.name,0,L*(picture?.681:.484),A*.237,ink,o.weight,'center',A*.771,face,-.029)
       if(b.note)txt(b.note,0,L*(picture?.822:.672),A*.079,ink,o.weight,'center',A*.53,smallFace,.015)
       ctx.restore()
     }else if(b.face==='Medal'){
       if(b.art?.naturalWidth){
         ctx.save();ctx.beginPath();ctx.ellipse(0,L*.5,A*.455,L*.463,0,0,tau);ctx.clip()
         show(b.art,-A*.5,0,A,L);ctx.restore()
       }
       txt(b.name,0,L*.48,A*.316,b.art?.naturalWidth?bg:ink,712,'center',A*.839)
       cap(b.note,0,L*.641,A*.078,b.art?.naturalWidth?bg:ink,'center',A*.813)
     }else{
       if(b.art?.naturalWidth)show(b.art,-A*.442,L*.44,A*.884,L*.537)
       const z=b.art?.naturalWidth?.314:.528
       ctx.save();ctx.translate(0,L*z);ctx.rotate(b.pos<0?-PI*.5:PI*.5)
       txt(b.name,0,-A*.086,A*.707,ink,o.weight,'center',L*(b.art?.naturalWidth?.236:.644),face,-.061)
       cap(b.note,0,A*.272,A*.112,ink,'center',L*(b.art?.naturalWidth?.229:.55))
       ctx.restore()
       if(!b.src&&b.face==='Pass')for(let k=0;k<8;k++)line(-A*.44,L*(.872+k*.013),A*.44,L*(.872+k*.013),ink,A*.011,'butt')
     }
     const g=ctx.createLinearGradient(-A*.52,0,A*.52,L*.71)
     rect(-A*.51,0,A*1.02,L,stops(g,["#ffffff54","#ffffff02","#ffffff0c","#00000022","#fff8ed20"]))
     ctx.restore()
     arc(0,slot,.557*slot,0,tau,'#706e68',slot*.304)
     arc(0,slot,.557*slot,PI,PI*1.77,'#fff',slot*.177)
     const link=ctx.createLinearGradient(-D*.009,0,D*.009,0)
     ctx.beginPath();ctx.ellipse(0,slot-H*.485,D*.011,H*.527,.052,0,tau)
     inkMetal(stops(link,['#6d6a64','#fffefa','#747879','#ededed']),max(1.33,D*.0059))
     ctx.restore()
    }
    const inkMetal=ink
    return(w,h,t,dt,ratio)=>{
     const D=min(h,w*1.017)*o.scale,clip=o.ringSize*D,top=h*(.475+o.hookY)-D*.437
     if(!o.transparent)rect(0,0,w,h,paper)
     show(fixture,w*.5-clip*.3,top,clip*.6,clip,'contain')
     let moving=false
     elapsed+=dt
     for(const tag of order){
      const u=tag.pos*.907,R=.172*clip
      const x=w*.5+sin(u)*R,y=top+clip*.776+cos(u)*R
      if(reduced){tag.a=tag.rest;tag.vel=0}
      if(tag!==grab&&!reduced){
        const moment=o.gravity*(.43/(tag.hole+tag.length*.61))
        for(let i=0;i<4;i++){
         tag.vel+=(moment*sin(tag.rest-tag.a)-tag.vel*o.friction)*dt*.25
         tag.a+=tag.vel*dt*.25
         tag.a=clamp(tag.a,-1.424,1.424)
        }
        moving||=abs(tag.rest-tag.a)+abs(tag.vel)>.001
      }
      const drift=o.running&&!reduced&&tag!==grab?rad*o.kick*(.138+.33*exp(-elapsed*.97))*sin(tag.phase+elapsed*(2.88-tag.length*2.7)):0
      tag.a+=drift;stamp(tag,x,y,D);tag.a-=drift
     }
     if(fixture?.naturalWidth){
       const H=clip*.119
       ctx.save();corner(w*.5-clip*.27,top+.827*clip,clip*.54,H);ctx.clip()
       show(fixture,w*.5-clip*.3,top,clip*.6,clip,'contain');ctx.restore()
     }
     if(!o.transparent)dither(ctx,w,h,o.grain,o.seed)
     if(!reduced&&(o.running||moving))animate()
    }
  }
}
