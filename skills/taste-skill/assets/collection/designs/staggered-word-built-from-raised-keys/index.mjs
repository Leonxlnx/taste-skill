// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Space Grotesk\", Arial, sans-serif",
  "label": "Choose a raised letter",
  "rows": [
    {
      "text": "PLAY",
      "shift": 0.14,
      "rise": 0.213
    },
    {
      "text": "TIME",
      "shift": -0.195,
      "rise": -0.053
    }
  ],
  "paper": "#fffaf3",
  "ink": "#11121e",
  "grid": "#96bbcd",
  "colors": [
    "#ff622a",
    "#b89aff",
    "#ffdf36",
    "#67e3a8",
    "#669cff",
    "#ffaccf"
  ],
  "keys": [
    {
      "angle": 13,
      "lift": 0.01,
      "channel": 0,
      "image": ""
    },
    {
      "angle": 19,
      "lift": 0.185,
      "channel": 5,
      "image": ""
    },
    {
      "angle": 10,
      "lift": 0.051,
      "channel": 1,
      "image": ""
    },
    {
      "angle": 19,
      "lift": -0.376,
      "channel": 3,
      "image": ""
    },
    {
      "angle": 17,
      "lift": 0.025,
      "channel": 4,
      "image": ""
    },
    {
      "angle": 11,
      "lift": 0.104,
      "channel": 2,
      "image": ""
    },
    {
      "angle": 19,
      "lift": -0.059,
      "channel": 0,
      "image": ""
    },
    {
      "angle": 13,
      "lift": 0.21,
      "channel": 5,
      "image": ""
    }
  ],
  "sequence": [
    7,
    3,
    4,
    8,
    6,
    5,
    1,
    2
  ],
  "start": 7,
  "weight": 580,
  "letterSize": 0.445,
  "pitch": 1.31,
  "rowPitch": 1.73,
  "shear": 13,
  "foreshorten": 0.933,
  "depth": 0.303,
  "cast": 0.255,
  "cornerRadius": 0.172,
  "stroke": 0.0165,
  "margin": 0.032,
  "gridPitch": 0.421,
  "gridOpacity": 0.615,
  "pointerImage": "",
  "pointerInk": "#fffdf2",
  "pointerScale": 1.06,
  "press": 0.72,
  "interval": 1.21,
  "speed": 0.83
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
  const limits={"speed":[0,4,0.05],"start":[1,36,1],"weight":[350,850,10],"letterSize":[0.235,0.71,0.005],"pitch":[0.91,1.66,0.005],"rowPitch":[1.02,2.4,0.01],"shear":[-8,29,1],"foreshorten":[0.71,1,0.005],"depth":[0.055,0.52,0.002],"cast":[-0.35,0.73,0.005],"cornerRadius":[0.041,0.366,0.001],"stroke":[0.006,0.032,0.0005],"margin":[0.02,0.198,0.001],"gridPitch":[0.22,0.93,0.002],"gridOpacity":[0,1,0.002],"pointerScale":[0,1.68,0.005],"press":[0.12,0.91,0.005],"interval":[0.5,3.8,0.01]}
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
  const host=element('div',root,'view-staggered-word-built-from-raised-keys')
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
    function cursor(size,initial,hit,label,options={}){
      let active=clamp(round(initial),0,size-1)
      const announce=()=>{
        host.setAttribute('aria-valuenow',String(active+1))
        host.setAttribute('aria-valuetext',label(active))
        options.changed?.(active)
        request()
      }
      const jump=i=>{
        const v=clamp(round(i),0,size-1)
        if(Number.isFinite(v)&&v!==active){active=v;announce()}
      }
      host.tabIndex=0
      host.style.touchAction=options.touch||'pan-y'
      host.setAttribute('role','slider')
      host.setAttribute('aria-label',options.name||'Choose a value')
      host.setAttribute('aria-valuemin','1')
      host.setAttribute('aria-valuemax',String(size))
      const use=e=>{
        const i=hit(...point(e))
        host.style.cursor=i>=0?'pointer':''
        if(i>=0)jump(i)
      }
      on(host,'pointermove',ev=>{if(!options.click||ev.buttons===1)use(ev)})
      on(host,'pointerdown',ev=>{if(ev.button===0)use(ev)})
      on(host,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        const keys={Home:0,End:size-1,ArrowRight:active+1,ArrowLeft:active-1,ArrowDown:active-1,ArrowUp:active+1}
        if(Object.hasOwn(keys,e.key)){e.preventDefault();jump(keys[e.key])}
      })
      announce()
      return Object.assign(()=>active,{jump})
    }
    const segmenter=win.Intl?.Segmenter?new win.Intl.Segmenter(undefined,{granularity:'grapheme'}):null
     const clusters=value=>segmenter?Array.from(segmenter.segment(String(value)),v=>v.segment):Array.from(String(value))
    const rows=values('rows',7),settings=values('keys',64),caps=[]
       const arrow=load(o.pointerImage)
       const D=[o.depth*o.cast,o.depth],quarter=12
       for(let j=0;j<rows.length;j++){
         const row=rows[j],letters=clusters(row.text||' ').slice(0,20)
         for(let i=0;i<letters.length;i++){
           const index=caps.length,info=settings[index%settings.length]
           const phi=rad*clamp(num(info.angle,12),-28,42)
           const ax=cos(phi),ay=sin(phi),bx=-sin(phi+o.shear*rad)*o.foreshorten,by=cos(phi+o.shear*rad)*o.foreshorten
           const x=(i-(letters.length-1)/2)*o.pitch+clamp(num(row.shift),-3,3)
           const y=j*o.rowPitch+clamp(num(info.lift),-.76,.76)+(i-(letters.length-1)/2)*clamp(num(row.rise),-.5,.5)
           const to=(u,v)=>[x+ax*u+bx*v,y+ay*u+by*v]
           const shape=[]
           const r=o.cornerRadius
           for(let corner=0;corner<4;corner++){
             const u=(corner===0||corner===1?1:-1)*(.5-r),v=(corner===0||corner===3?-1:1)*(.5-r)
             for(let k=0;k<=quarter;k++){
               const p=(corner-1+k/quarter)*PI/2
               shape.push(to(u+r*cos(p),v+r*sin(p)))
             }
           }
           caps.push({index,x,y,ax,ay,bx,by,shape,letter:letters[i],channel:round(num(info.channel,index)),art:load(info.image),press:0})
         }
       }
       const order=values('sequence',96).map(i=>mod(round(num(i,1))-1,caps.length))
       const sorted=[...caps].sort((a,b)=>a.y-b.y)
       const start=mod(o.start-1,caps.length)
       const offset=max(0,order.indexOf(start))
       let manual=false,held=false,k=1,tx=0,ty=0
       function hit(x,y){
         const u=(x-tx)/k,v=(y-ty)/k
         for(let i=sorted.length-1;i>=0;i--){
           const key=sorted[i],dx=u-key.x,dy=v-key.y
           const det=key.ax*key.by-key.ay*key.bx
           const X=(dx*key.by-dy*key.bx)/det,Y=(dy*key.ax-dx*key.ay)/det
           if(abs(X)<.5&&Y>-.5&&Y<.5+o.depth)return key.index
         }
         return -1
       }
       const current=cursor(caps.length,start,hit,i=>caps[i].letter.trim()||'Space',{name:o.label})
       host.style.color=o.ink
       host.setAttribute('aria-description',rows.map(r=>r.text).join(' '))
       const hover=e=>{
         if(hit(...point(e))>=0){manual=true;request()}
       }
       on(host,'pointermove',hover)
       on(host,'pointerdown',e=>{hover(e);held=true;request()})
       on(host,'pointerup',()=>{held=false;request()})
       on(host,'pointerleave',e=>{if(e.pointerType!=='touch')manual=false;held=false;request()})
       on(host,'pointercancel',()=>{manual=held=false;request()})
       on(host,'keydown',e=>{
         if(e.altKey||e.metaKey||e.ctrlKey)return
         if(e.key==='Escape'){manual=held=false;request();return}
         if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End',' ','Enter'].includes(e.key)){
           manual=true
           if(e.key===' '||e.key==='Enter'){held=true;e.preventDefault()}
           request()
         }
       })
       on(host,'keyup',e=>{if(e.key===' '||e.key==='Enter'){held=false;request()}})
       on(host,'blur',()=>{manual=held=false;request()})

       function drawKey(key){
         const {x,y,shape,letter,channel,ax,ay,bx,by}=key
         const f=key.press*o.press
         const top=shape.map(p=>[p[0]+D[0]*f,p[1]+D[1]*f])
         const bottom=shape.map(p=>[p[0]+D[0],p[1]+D[1]])
         const outer=top.map((p,i)=>{
           const q=top[(i+1)%top.length]
           return (q[0]-p[0])*D[1]-(q[1]-p[1])*D[0]<0
         })
         const first=outer.findIndex((v,i)=>v&&!outer[mod(i-1,outer.length)])
         const visible=[]
         if(first>=0){
           for(let j=first;j<first+outer.length;j++){
             const i=j%outer.length
             visible.push(i)
             if(!outer[i])break
           }
         }
         const wall=indices=>[...indices.map(i=>top[i]),...indices.slice().reverse().map(i=>bottom[i])]
         poly(bottom,o.ink,o.ink,o.stroke)
         if(visible.length>1){
           poly(wall(visible),o.ink,o.ink,o.stroke)
           const split=quarter+1+round(quarter*.45)
           const side=visible.filter(i=>i<=split)
           if(side.length>1){
             const shade=stops(ctx.createLinearGradient(x+.56,y-.24,x+.23,y+.65),
               [mix(c(channel+2),c(channel),.28),c(channel+3),mix(c(channel+4),o.ink,.08)])
             poly(wall(side),shade,o.ink,o.stroke*.9)
           }
         }
         poly(top,c(channel),o.ink,o.stroke)
         ctx.save();ctx.translate(x+D[0]*f,y+D[1]*f)
         ctx.transform(ax,ay,bx,by,0,0)
         if(key.art?.naturalWidth){
           const a=o.letterSize*1.33
           show(key.art,-a/2,-a/2,a,a,'contain')
         }else{
           ctx.font=o.weight+' 220px '+face
           ctx.textAlign='left';ctx.textBaseline='alphabetic'
           const m=ctx.measureText(letter)
           const a=min(o.letterSize/max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent),.729/max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight))
           ctx.scale(a,a);ctx.fillStyle=o.ink
           ctx.fillText(letter,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
         }
         ctx.restore()
       }
       function cursorArt(x,y){
         ctx.save();ctx.translate(x,y);ctx.rotate(-.27)
         ctx.scale(o.pointerScale,o.pointerScale)
         if(arrow?.naturalWidth)show(arrow,0,0,.62,.62,'contain')
         else {
           const path=[[0,0],[.056,.554],[.195,.422],[.302,.615],[.433,.545],[.332,.356],[.528,.329]]
           const far=path.map(([x,y])=>[x+.011,y+.039])
           poly(far,o.ink,o.ink,.028)
           for(let i=0;i<path.length;i++){
             const j=(i+1)%path.length
             poly([path[i],path[j],far[j],far[i]],o.ink,o.ink,.028)
           }
           poly(path,o.pointerInk,o.ink,.029)
         }
         ctx.restore()
       }
       const marks=caps.flatMap(q=>q.shape)
       const minX=min(...marks.map(p=>p[0]))+min(0,D[0]),minY=min(...marks.map(p=>p[1]))
       const right=max(...marks.map(p=>p[0]))+max(0,D[0]),lower=max(...marks.map(p=>p[1]))+D[1]
       const maxX=max(right,...caps.map(q=>q.x+.248+o.pointerScale*.668+max(0,D[0])))
       const maxY=max(lower,...caps.map(q=>q.y+.184+o.pointerScale*.598+D[1]))
       let px=caps[start].x,py=caps[start].y
       return(w,h,t,dt,ratio)=>{
         k=min(w/(maxX-minX),h/(maxY-minY))*(1-2*o.margin)
         tx=min(w/2-k*(right+minX)*.5,w-k*maxX-o.stroke*k)
         ty=min(h/2-k*(lower+minY)*.5,h-k*maxY-o.stroke*k)
         rect(0,0,w,h,paper)
         const space=max(4,k*o.gridPitch)
         const grid=rgba(o.grid,o.gridOpacity),lw=clamp(k*.006,.55,1.32)
         for(let x=mod(tx,space);x<w;x+=space)line(x,0,x,h,grid,lw,'butt')
         for(let y=mod(ty,space);y<h;y+=space)line(0,y,w,y,grid,lw,'butt')

         ctx.save();ctx.translate(tx,ty);ctx.scale(k,k)
         const time=t/o.interval,part=fract(time),index=floor(time)+offset
         const choose=manual||reduced||!o.speed
         const a=choose?current():order[mod(index,order.length)]
         const b=choose?a:order[mod(index+1,order.length)]
         const between=smooth(.623,.976,part)
         const strength=choose?(held?1:.38):smooth(.11,.256,part)*(1-smooth(.407,.58,part))
         const ease=reduced?1:1-exp(-max(.012,dt)*26)
         for(const key of sorted){
           const change=(a===key.index?strength:0)-key.press
           key.press+=change*ease
           if(abs(change)>.001)animate()
           drawKey(key)
         }
         const goalX=lerp(caps[a].x,caps[b].x,between)+D[0]*caps[a].press*o.press
         const goalY=lerp(caps[a].y,caps[b].y,between)+D[1]*caps[a].press*o.press
         px+=ease*(goalX-px);py+=ease*(goalY-py)
         if(abs(goalX-px)+abs(goalY-py)>.001)animate()
         cursorArt(px+.248,py+.184)
         ctx.restore()
       }
  }
}
