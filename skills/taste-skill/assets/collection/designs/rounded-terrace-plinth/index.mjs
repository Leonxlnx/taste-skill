// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/turntable/camera-view-32.webp",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Move the light across an enamel camera on curved terraces",
  "paper": "#273956",
  "colors": [
    "#a6b0bd",
    "#ffe996",
    "#f18539",
    "#a12e23",
    "#fed5ad",
    "#8de5cc",
    "#30aea5",
    "#187080",
    "#10344d"
  ],
  "terraces": 6,
  "ledge": 0.571,
  "run": 0.115,
  "inset": 0.024,
  "subjectWidth": 0.427,
  "discSize": 0.69,
  "light": 0.21,
  "grain": 0.084,
  "seed": 1367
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
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"terraces":[3,10,1],"ledge":[0.48,0.67,0.005],"run":[0.055,0.16,0.005],"inset":[0.008,0.038,0.001],"subjectWidth":[0.28,0.6,0.005],"discSize":[0.4,0.84,0.005],"light":[0.02,0.98,0.01]}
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
  const host=element('div',root,'view-rounded-terrace-plinth')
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
    const initial=[o.pointerX,o.pointerY],aim=initial.slice(),focus=aim.slice()
    const vertical=0===1
    let engaged=0,pressure=0
    function announce(){
     const index=Number(vertical)
     host.setAttribute('aria-valuenow',String(round(aim[index]*100)))
     host.setAttribute('aria-valuetext',round(aim[index]*100)+'%')
    }
    function follow(dt){
     const m=reduced||o.lag===0?1:1-exp(-max(.01,dt)/o.lag)
     focus[0]=lerp(focus[0],aim[0],m);focus[1]=lerp(focus[1],aim[1],m)
     pressure=lerp(pressure,Number(engaged),m)
     if(abs(engaged-pressure)+abs(focus[0]-aim[0])+abs(focus[1]-aim[1])>.00021)animate()
     return [focus[0],focus[1],pressure]
    }
    function destination(x,y,on){
     aim[0]=clamp(x);aim[1]=clamp(y)
     engaged=Number(on)
     announce();request()
    }
    if(o.follow){
     host.setAttribute('role','slider');host.tabIndex=0
     host.setAttribute('aria-label',o.label)
     host.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
     host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','100')
     host.style.touchAction=vertical?'pan-x pinch-zoom':'pan-y pinch-zoom'
     announce()
     const trace=e=>{const [x,y]=point(e);destination(x/w,y/h,true)}
     const leave=()=>{if(o.returnHome)destination(initial[0],initial[1],false);else destination(aim[0],aim[1],false)}
     on(host,'pointermove',trace)
     on(host,'pointerdown',trace)
     on(host,'pointerleave',leave)
     on(host,'pointercancel',leave)
     on(host,'blur',leave)
     on(host,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const gap=e.shiftKey?.14:.03
       if(e.key==='Home'||e.key==='End'){const k=Number(e.key==='End');destination(vertical?aim[0]:k,vertical?k:aim[1],true)}
       else if(e.key==='Escape')destination(initial[0],initial[1],false)
       else if(e.key==='ArrowRight')destination(aim[0]+gap,aim[1],true)
       else if(e.key==='ArrowLeft')destination(aim[0]-gap,aim[1],true)
       else if(e.key==='ArrowUp')destination(aim[0],aim[1]-gap,true)
       else if(e.key==='ArrowDown')destination(aim[0],aim[1]+gap,true)
       else return
       e.preventDefault()
     })
    }else description(o.label)
    const art=load(o.image)

    const cutouts=new Map(),templates={}
    // Cropping is independent of the display resolution. The optional profile
    // clips a photographic object before the small alpha-bound pass.
    function cut(img,profile=''){
     if(!img?.naturalWidth)return null
     const key=img.src+'#'+profile
     if(cutouts.has(key))return cutouts.get(key)
     let pic=img,sw=img.naturalWidth,sh=img.naturalHeight
     const tpl=templates[profile]
     if(Array.isArray(tpl)&&abs(sw/sh-tpl[0]/tpl[1])<.006){
        const [pw,ph,ox,oy,mw,mh,d]=tpl,z=min(4,sh/ph)
        pic=element('canvas');sw=pic.width=ceil(mw*z);sh=pic.height=ceil(mh*z)
        const p=pic.getContext('2d')
        p.scale(z,z);p.translate(-ox,-oy)
        p.clip(new win.Path2D(d),'evenodd')
        p.drawImage(img,0,0,pw,ph)
     }
     const thumb=element('canvas'),k=min(1,430/max(sw,sh)),A=thumb.width=max(1,round(sw*k)),B=thumb.height=max(1,round(sh*k))
     const g=thumb.getContext('2d',{willReadFrequently:true})
     g.drawImage(pic,0,0,A,B)
     let left=A,right=0,top=B,bottom=0
     try{
        const p=g.getImageData(0,0,A,B).data
        for(let i=0;i<A*B;i++)if(p[i*4+3]>35){
          const x=i%A,y=floor(i/A)
          left=min(left,x);right=max(right,x+1)
          top=min(top,y);bottom=max(bottom,y+1)
        }
     }catch{}
     if(left>=right||top>=bottom){left=top=0;right=A;bottom=B}
     const sx=left*sw/A,sy=top*sh/B,cw=(right-left)*sw/A,ch=(bottom-top)*sh/B
     const box={pic,aspect:cw/ch,paint(x,y,a,b,p=ctx){if(a>0&&b>0)p.drawImage(pic,sx,sy,cw,ch,x,y,a,b)}}
     cutouts.set(key,box)
     return box
    }

    function grainTexture(amount){
     if(!(amount>0))return ()=>{}
     const tile=element('canvas'),s=tile.width=tile.height=391,g=tile.getContext('2d')
     const r=random(o.seed),data=g.createImageData(s,s),p=data.data
     for(let i=0;i<p.length;i+=4){
       const b=r()>.5?255:0
       p[i]=p[i+1]=p[i+2]=b
       p[i+3]=round((.24+r()*.76)*amount*255)
     }
     g.putImageData(data,0,0)
     const pattern=ctx.createPattern(tile,'repeat')
     return ()=>{ctx.save();ctx.resetTransform();ctx.fillStyle=pattern;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore()}
    }
    const stipple=grainTexture(o.grain)

    function mist(x,y,rx,ry,tone,alpha,turn=0){
     if(!(rx>0&&ry>0&&alpha>0))return
     ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale(rx,ry)
     const g=stops(ctx.createRadialGradient(0,0,0,0,0,1),[[0,rgba(tone,alpha)],[.39,rgba(tone,alpha*.55)],[.77,rgba(tone,alpha*.105)],[1,rgba(tone,0)]])
     circle(ctx,0,0,1,g);ctx.restore()
    }
    const linear=(x,y,X,Y,palette)=>stops(ctx.createLinearGradient(x,y,X,Y),palette)

     return(w,h,t,dt)=>{
        const [u,v]=follow(dt),shift=u-.5,L=clamp(o.light+shift*.9),F=min(w,h*1.35)
        const ox=w*.5,ledge=h*o.ledge,k=o.terraces,drop=(h-ledge)/(k+.36)
        const rim=clamp(F*o.run,1,w*.172),sil=cut(art),asp=sil?.aspect||1.46
        const aw=min(F*o.subjectWidth,ledge*.786*asp,w-2.45*rim),ah=aw/asp
        const half=min(w*.482-rim,max(aw*.57,F*.323))
        const dx=min(F*o.inset,half*.44/k),r=min(o.discSize*F*.5,ledge*.68)
        const X=ox+shift*min(w*.138,r*.5),Y=ledge*.112+r+(v-.5)*.084*r
        rect(0,0,w,h,linear(w*.18,0,w*.35,h*.88,[paper,mix(paper,c(0),.55),c(0)]))
        mist(X-r*.2,Y,r*2.35,r*2.3,c(4),.23)
        const glowX=X+(L-.5)*r*1.25,glowY=Y-r*(.43+.16*(.5-v))
        circle(ctx,X,Y,r,stops(ctx.createRadialGradient(glowX,glowY,r*.035,X,Y,r*1.1),[[0,c(1)],[.22,mix(c(1),c(2),.34)],[.59,c(2)],[.94,c(3)],[1,mix(c(3),paper,.15)]]))
        ctx.save();ctx.beginPath();ctx.arc(X,Y,r,0,tau);ctx.clip()
        mist(X+r*(L-.5),Y+r*.99,r*1.4,r*.61,c(4),.75)
        ctx.restore()
        const stepTone=i=>{
          const t=clamp(i/(k-1))*3,s=min(2,floor(t))
          return mix(c(5+s),c(6+s),t-s)
        }
        for(let i=0;i<k+1;i++){
          const y=ledge+i*drop,H=half-i*dx
          const x=ox-H,b=ox+H,T=drop*1.035,fill=stepTone(i)
          ctx.beginPath();ctx.moveTo(-2,h+4);ctx.lineTo(-2,y+T);ctx.lineTo(x-rim,y+T)
          ctx.bezierCurveTo(x-rim*.36,y+T,x-rim*.67,y,x,y)
          ctx.lineTo(b,y);ctx.bezierCurveTo(b+rim*.67,y,b+rim*.36,y+T,b+rim,y+T)
          ctx.lineTo(w+2,y+T);ctx.lineTo(w+2,h+4);ctx.closePath()
          ctx.fillStyle=linear(0,y,0,y+T*1.58,[[0,mix(fill,c(4),.22)],[.06,fill],[.94,mix(fill,c(8),.16)],[1,fill]])
          ctx.fill()
          ctx.save();ctx.clip()
          mist(w*L,y+T*.6,w*.6,T*1.7,c(1),.124)
          ctx.restore()
          for(const sign of [-1,1]){
            const shade=sign>0?1-L:L
            ctx.save();ctx.translate(ox+H*sign,y);ctx.scale(sign,1)
            ctx.beginPath();ctx.moveTo(0,0)
            ctx.bezierCurveTo(rim*.67,0,rim*.36,T,rim,T)
            const len=.36-.28*shade
            ctx.bezierCurveTo(rim*len,T,rim*.49,T*.16,0,0)
            ctx.fillStyle=linear(0,0,rim,T,[rgba(c(4),.23),rgba('#061e32',shade*.84)])
            ctx.fill()
            ctx.restore()
          }
        }
        if(sil){
           mist(ox+(.5-L)*aw*.18,ledge,aw*.72,ah*.072,c(8),.53)
           mist(ox,ledge,aw*.57,ah*.031,'#090d17',.82)
           sil.paint(ox-aw/2,ledge-ah+ah*.007,aw,ah)
        }
        stipple()
     }
  }
}
