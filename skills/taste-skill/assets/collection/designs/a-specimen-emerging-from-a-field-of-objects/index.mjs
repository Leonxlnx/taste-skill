// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Photo sequence",
  "first": 6,
  "wrap": true,
  "swipe": 0.22,
  "duration": 0.64,
  "items": [
    {
      "name": "Squid",
      "src": "media/fluent-reef/squid.png"
    },
    {
      "name": "Spiral shell",
      "src": "media/fluent-reef/spiral-shell.png"
    },
    {
      "name": "Lobster",
      "src": "media/fluent-reef/lobster.png"
    },
    {
      "name": "Octopus",
      "src": "media/fluent-reef/octopus.png"
    },
    {
      "name": "Shark",
      "src": "media/fluent-reef/shark.png"
    },
    {
      "name": "Jellyfish",
      "src": "media/fluent-reef/jellyfish.png"
    },
    {
      "name": "Turtle",
      "src": "media/fluent-reef/turtle.png"
    },
    {
      "name": "Crab",
      "src": "media/fluent-reef/crab.png"
    },
    {
      "name": "Tropical fish",
      "src": "media/fluent-reef/tropical-fish.png"
    },
    {
      "name": "Coral",
      "src": "media/fluent-reef/coral.png"
    },
    {
      "name": "Fish",
      "src": "media/fluent-reef/fish.png"
    },
    {
      "name": "Blowfish",
      "src": "media/fluent-reef/blowfish.png"
    },
    {
      "name": "Seal",
      "src": "media/fluent-reef/seal.png"
    },
    {
      "name": "Shrimp",
      "src": "media/fluent-reef/shrimp.png"
    },
    {
      "name": "Dolphin",
      "src": "media/fluent-reef/dolphin.png"
    }
  ],
  "paper": "#04050c",
  "colors": [
    "#171544",
    "#133362"
  ],
  "scale": 0.89,
  "seed": 884,
  "depth": 0.81,
  "arc": 0.29,
  "swirl": 0.2,
  "speed": 0.073,
  "glow": 0.4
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
  const limits={"scale":[0.49,1.24,0.005],"speed":[0,4,0.05],"seed":[0,4294967295,1],"first":[1,45,1],"swipe":[0.06,0.54,0.01],"duration":[0.2,1.8,0.01],"depth":[0,1,0.005],"arc":[-0.6,0.6,0.005],"swirl":[0,0.77,0.005],"glow":[0,1,0.005]}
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
  const host=element('div',root,'view-a-specimen-emerging-from-a-field-of-objects')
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
    const tints=items.map((_,i)=>rgb(c(i)))
    let now=clamp(round(o.first)-1,0,N-1),down=null
    const index=i=>o.wrap?mod(i,N):clamp(i,0,N-1)
    const single=i=>items.map((_,k)=>Number(k===i))
    let focus=single(now),pulse=0,flight=null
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
    function choose(i){
      if(now===i)return
      now=i
      announce()
      root.dispatchEvent(new win.CustomEvent('specimen:change',{detail:{index:now}}))
    }
    function rest(){
      focus=single(now)
      pulse=0
      flight=null
    }
    function seek(i){
      choose(index(i))
      // Keep the entire last painting as the start of the next arc. The
      // previous destination may not have reached the centre or even moved.
      const distance=1-focus[now]
      if(reduced||distance<.0001)rest()
      else flight={from:focus,pulse,distance,elapsed:0,duration:o.duration*sqrt(distance)}
      request()
    }
    function advance(dt){
      if(reduced){
        if(flight||pulse||focus[now]!==1)rest()
      }else if(flight){
        flight.elapsed+=dt
        const part=clamp(flight.elapsed/flight.duration)
        const p=smooth(0,1,part)
        pulse=min(1,flight.pulse*(1-p)+sin(PI*p)*flight.distance)
        focus=flight.from.map((v,i)=>lerp(v,i===now?1:0,p))
        if(part<1)animate()
        else rest()
      }
      hitAreas=[]
    }
    // A neighbouring button can pick any item in one action. No synthetic
    // key events and no announcements for items between here and there.
    on(root,'specimen:select',e=>{
      const i=e.detail?.index
      if(!Number.isInteger(i)||i<0||i>=N||i===now)return
      seek(i)
    })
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
     else if(e.key==='ArrowRight'||e.key==='ArrowUp'||e.key===' ')seek(now+1)
     else if(e.key==='ArrowLeft'||e.key==='ArrowDown')seek(now-1)
     else return
     e.preventDefault()
    })
    on(host,'pointerdown',e=>{
     if(e.button!==0||down||e.isPrimary===false)return
     const [x,y]=point(e)
     down={p:e.pointerId,x,y,start:now,dragged:false}
     host.setPointerCapture(e.pointerId)
    })
    on(host,'pointermove',e=>{
     if(!down||down.p!==e.pointerId)return
     const [x,y]=point(e),dx=x-down.x
     if(!down.dragged){
       if(abs(dx)<6||abs(y-down.y)>abs(dx))return
       down.dragged=true
       down.from=focus
       down.pulse=pulse
       host.style.cursor='grabbing'
     }
     flight=null
     // Follow the finger before it reaches the next centre. Keep the two
     // adjacent weights continuous through a wrap or a change of direction.
     const raw=down.start-dx/max(54,w*o.swipe)
     const position=o.wrap?raw:clamp(raw,0,N-1)
     const distance=abs(position-down.start)
     choose(index(round(position)))
     if(reduced||N===1)rest()
     else{
       const step=position<down.start?-1:1,whole=Math.floor(distance)
       const fraction=distance-whole,a=index(down.start+step*whole),b=index(down.start+step*(whole+1))
       const from=whole?single(a):down.from
       focus=from.map((v,i)=>lerp(v,i===b?1:0,fraction))
       pulse=min(1,(whole?0:down.pulse*(1-fraction))+sin(PI*fraction))
     }
     request()
    })
    on(host,'pointerup',e=>{
     if(!down||down.p!==e.pointerId)return
     const [x,y]=point(e),drag=down
     down=null;host.style.cursor='pointer'
     if(drag.dragged)seek(now)
     else if(abs(y-drag.y)<9){
       const i=under(x,y)
       if(i>=0&&i!==now)seek(i)
       else if(!o.wrap&&now===N-1&&x>=w*.5)seek(now-1)
       else if(!o.wrap&&now===0&&x<w*.5)seek(now+1)
       else seek(now+(x<w*.5?-1:1))
     }
    })
    const cancel=e=>{
      if(!down||down.p!==e.pointerId)return
      down=null
      host.style.cursor='pointer'
      seek(now)
    }
    on(host,'pointercancel',cancel)
    on(host,'lostpointercapture',cancel)
    const rng=random(o.seed)
    const layout=items.map((s,i)=>({a:tau*i/N+.039*rng(),r:.71+rng()*.31,z:(i%3)*.33+.36*rng(),spin:rng()*1.7-.85}))
    return(w,h,t,dt)=>{
     advance(dt)
     const X=w*.5,Y=h*.5,S=min(w,h)
     rect(0,0,w,h,paper)
     if(o.glow){
        const tint=hex([0,1,2].map(k=>focus.reduce((sum,u,i)=>sum+tints[i][k]*u,0)))
        const bg=stops(ctx.createRadialGradient(X,Y,0,X,Y,S*.69),[rgba(tint,o.glow),rgba(tint,0)])
        rect(0,0,w,h,bg)
     }
     const motions=items.map((s,i)=>{
        const g=layout[i],u=focus[i]
        const a=g.a+o.swirl*sin(t+g.z*4)+.44*pulse*g.r
        const factor=g.r+pulse*.21
        const ax=X*factor*cos(a),ay=Y*factor*sin(a)
        const x=X+ax*(1-u)+o.arc*ay*sin(PI*u)
        const y=Y+ay*(1-u)-o.arc*ax*sin(PI*u)
        const A=S*o.scale*lerp(.162+.11*(g.z-.5)*o.depth,.598,u)
        const rot=(1-u)*g.spin+.12*sin(t*4+g.a)
        return {...s,u,z:g.z+u*5,x,y,A,rot}
     }).sort((a,b)=>a.z-b.z)
     for(const s of motions){
       hit(s.i,s.x,s.y,s.A,s.A,s.rot)
       ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.rot);ctx.globalAlpha=clamp(.63+.36*s.z)
       show(s.art,-s.A/2,-s.A/2,s.A,s.A,'contain');ctx.restore()
     }
    }
  }
}
