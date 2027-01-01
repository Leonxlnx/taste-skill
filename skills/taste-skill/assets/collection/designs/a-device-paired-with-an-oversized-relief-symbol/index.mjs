// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Shift the raised enamel waves and blossom behind the screens",
  "paper": "#f4f4f2",
  "colors": [
    "#ffffff",
    "#2dabcf",
    "#f76f61",
    "#23385f"
  ],
  "items": [
    {
      "image": "media/brand/kajikazawa.webp",
      "path": "M14 81 C27 86 43 82 48 69 C54 54 62 47 76 48 C93 49 95 73 79 74 C69 75 66 64 74 61 M6 68 C19 71 29 66 34 54 C42 35 54 30 67 30 C83 30 97 40 101 55 M6 50 C13 52 19 46 23 38 C38 12 70 4 94 18 M16 27 C23 16 28 11 39 5",
      "stroke": 9.6,
      "device": 0,
      "tilt": 0,
      "size": 0.705,
      "focusX": 0.55,
      "focusY": 0.52
    },
    {
      "image": "media/retail/mallows.webp",
      "path": "M66.9 48.5 C80.9 47.6 95.5 43.6 93.3 65.5 C81.1 83.9 72.4 71.5 62.1 61.9 Q59.1 60.7 59.8 63.9 C67.5 75.6 78.3 86.2 58.2 95.3 C36.2 93.9 42.6 80.1 45.7 66.5 Q45.3 63.2 42.9 65.4 C36.6 78 32.8 92.7 14.9 79.8 C5.1 60 20.2 58.7 33.6 54.5 Q36.2 52.5 33.1 51.5 C19.1 52.4 4.5 56.4 6.7 34.5 C18.9 16.1 27.6 28.5 37.9 38.1 Q40.9 39.3 40.2 36.1 C32.5 24.4 21.7 13.8 41.8 4.7 C63.8 6.1 57.4 19.9 54.3 33.5 Q54.7 36.8 57.1 34.6 C63.4 22 67.2 7.3 85.1 20.2 C94.9 40 79.8 41.3 66.4 45.5 Q63.8 47.5 66.9 48.5 Z M43 50 A7 7 0 1 1 57 50 A7 7 0 1 1 43 50 Z",
      "stroke": 0,
      "device": 1,
      "tilt": -8,
      "size": 0.516,
      "focusX": 0.61,
      "focusY": 0.45
    }
  ],
  "frames": [
    {
      "src": "media/frames/pixel-9-pro-fold.webp",
      "aspect": 1.07921,
      "x": 0.03517,
      "y": 0.0297,
      "width": 0.93272,
      "height": 0.93564,
      "radius": 0.06271
    }
  ],
  "relief": 0.014,
  "bevel": 0.018,
  "emboss": 0.905,
  "gloss": 0.82,
  "drift": 0.078,
  "angle": -46,
  "gap": 0.033,
  "shade": 0.159,
  "rounding": 0.067,
  "symbolOnly": false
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
  const limits={"angle":[-180,180,1],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"relief":[0.005,0.036,0.001],"bevel":[0.006,0.032,0.001],"emboss":[0.68,1.18,0.005],"gloss":[0.2,1.16,0.01],"drift":[0,0.16,0.002],"gap":[0.015,0.11,0.005],"shade":[0,0.33,0.001],"rounding":[0,0.145,0.005]}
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
  const host=element('div',root,'view-a-device-paired-with-an-oversized-relief-symbol')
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

    function mist(x,y,rx,ry,tone,alpha,turn=0){
     if(!(rx>0&&ry>0&&alpha>0))return
     ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale(rx,ry)
     const g=stops(ctx.createRadialGradient(0,0,0,0,0,1),[[0,rgba(tone,alpha)],[.39,rgba(tone,alpha*.55)],[.77,rgba(tone,alpha*.105)],[1,rgba(tone,0)]])
     circle(ctx,0,0,1,g);ctx.restore()
    }
    const linear=(x,y,X,Y,palette)=>stops(ctx.createLinearGradient(x,y,X,Y),palette)

    // Geometry is normalized to the outer width including the metal lip.
    function laptop(art,X,Y,W,angle,shine,focusX=.5,focusY=.5){
       const H=W*.608,A=W*.849,B=H*.946,x=-A*.5,y=-H*.5
       ctx.save();ctx.translate(X,Y);ctx.rotate(angle)
       const steel=linear(-W*.5,0,W*.5,0,[[0,'#616970'],[.016,'#b1bdc5'],[.036,'#fafcff'],[.101,'#adb4b7'],[.44,'#dde4e7'],[.71,'#aab0b9'],[.933,'#e1e9ee'],[.978,'#f2f6ff'],[.993,'#889598'],[1,'#515861']])
       ctx.save();ctx.shadowColor='rgba(16,23,40,.16)';ctx.shadowBlur=min(68,W*.036*ratio);ctx.shadowOffsetY=H*.017*ratio
       rect(x,y,A,B,'#292d34',W*.024,steel,W*.0058)
       ctx.restore()
       rect(x,y,A,B,'#080a0c',W*.022)
       const bx=x+.016*W,by=y+.016*W,sw=A-.032*W,sh=B-.044*W
       crop(art,bx,by,sw,sh,W*.011,'cover',focusX,focusY)
       const shinePaint=linear(-W*.37,-W*.28,W*.36,W*.31,[[0,rgba('#ffffff',shine)],[.4,rgba('#ffffff',shine*.11)],[.403,rgba('#ffffff',0)],[1,rgba('#00162a',.1)]])
       rect(bx,by,sw,sh,shinePaint,W*.011)
       rect(-W*.044,by-.008*W,.088*W,.026*W,'#070909',W*.006)
       circle(ctx,0,by+W*.006,W*.0035,'#121e29')
       circle(ctx,0,by+W*.006,W*.0014,'#40525b')
       const foot=y+B-W*.005
       rect(x+W*.011,foot-.009*W,A-W*.022,.012*W,'#30363b')
       for(const side of [-1,1])rect(W*side*.389-W*.022,foot+W*.017,W*.044,W*.012,'#393e40',W*.005)
       ctx.beginPath();ctx.moveTo(-W*.5,foot);ctx.lineTo(W*.5,foot)
       ctx.quadraticCurveTo(W*.5,foot+W*.025,W*.477,foot+W*.025)
       ctx.lineTo(-W*.477,foot+W*.025);ctx.quadraticCurveTo(-W*.5,foot+W*.025,-W*.5,foot)
       ctx.fillStyle=steel;ctx.fill()
       ctx.save();ctx.clip()
       rect(-W*.5,foot,W,W*.028,linear(0,foot,0,foot+W*.026,[[0,'#ffffffaa'],[.46,'#ffffff22'],[.72,'#161f2b66'],[1,'#101822ce']]))
       ctx.restore()
       ctx.beginPath();ctx.moveTo(-W*.081,foot);ctx.quadraticCurveTo(-W*.079,foot+W*.009,-W*.067,foot+W*.009)
       ctx.lineTo(W*.067,foot+W*.009);ctx.quadraticCurveTo(W*.079,foot+W*.009,W*.081,foot)
       ctx.fillStyle=linear(-W*.08,0,W*.08,0,['#747d8b','#c4ccd0','#747982']);ctx.fill()
       ctx.restore()
    }
    // The glass is a second image. Its mask is expressed in frame coordinates.
    function handset(frame){
     const caseArt=load(frame.src)
     const aspect=clamp(num(frame.aspect,.51),.21,3.8)
     return {aspect,paint(art,X,Y,A,B,settings={}){
       const {focusX=.5,focusY=.5,shade=.25,glare=.119,spin=0}=settings
       if(!A||!B)return
       const x=-A*.5,y=-B*.5
       const sw=A*clamp(num(frame.width,.936)),sh=B*clamp(num(frame.height,.964))
       const sx=x+A*clamp(num(frame.x,.032)),sy=y+B*clamp(num(frame.y,.018))
       const r=B*clamp(num(frame.radius,.065),0,.41)
       ctx.save();ctx.translate(X,Y);ctx.rotate(spin)
       ctx.shadowBlur=min(68,ratio*min(A,B)*.079);ctx.shadowOffsetY=min(82,ratio*B*.026);ctx.shadowColor=rgba('#040414',shade)
       rect(sx,sy,sw,sh,'#141516',r)
       ctx.shadowColor='transparent'
       ctx.save();corner(sx,sy,sw,sh,r);ctx.clip()
       show(art,sx,sy,sw,sh,'cover',focusX,focusY)
       if(glare>0){
         const glow=stops(ctx.createLinearGradient(x,y,-x,-y),[[0,rgba('#ffffff',glare)],[.387,rgba('#ffffff',glare*.457)],[.399,rgba('#ffffff',0)],[1,rgba('#101020',glare*.43)]])
         rect(sx,sy,sw,sh,glow)
       }
       ctx.restore()
       show(caseArt,x,y,A,B,'contain')
       ctx.restore()
     }}
    }
    // Separable squared Euclidean distance transform using a lower envelope of parabolas.
    function reliefGrid(){
     const M=788
     
     const site=new Int32Array(M),edge=new Float64Array(M+1),values=new Float64Array(M)
     function encode(list,from,step){
      let k=0
      site[0]=0;edge[0]=-Infinity;edge[1]=Infinity
      for(let i=0;i<M;i++)values[i]=list[from+i*step]
      for(let q=1;q<M;q++){
        let cut
        do{
          const p=site[k]
          cut=((values[q]+q*q)-(values[p]+p*p))/(2*q-2*p)
          if(cut>edge[k])break
          k--
        }while(k>=0)
        site[++k]=q;edge[k]=cut;edge[k+1]=Infinity
      }
      k=0
      for(let q=0;q<M;q++){
        while(edge[k+1]<q)k++
        const p=site[k]
        list[from+q*step]=(q-p)*(q-p)+values[p]
      }
     }
     function pass(a){
       for(let i=0;i<M;i++)encode(a,i*M,1)
       for(let i=0;i<M;i++)encode(a,i,M)
     }
      return {pass,M}
    }

     const cases=values('frames',6).map(handset)
     const items=values('items',2).map((it,i)=>({...it,art:load(it.image),i}))
     const {M,pass}=reliefGrid()
     // Estimate the normal from the interior distance field, then sample a
     // rounded height profile. This keeps the polished rim even on concave joins.
     function enamel(it){
        if(it.cache)return it.cache
        const tile=element('canvas');tile.width=tile.height=M
        const p=tile.getContext('2d',{willReadFrequently:true})
        let path
        try{path=new win.Path2D(it.path)}catch{path=new win.Path2D(defaults.items[it.i].path)}
        p.save();p.translate(M*.0625,M*.0625);p.scale(M*.00875,M*.00875)
        p.lineWidth=clamp(num(it.stroke),.1,24);p.lineJoin='round';p.lineCap='round'
        if(num(it.stroke)>0)p.stroke(path);else p.fill(path,'evenodd')
        p.restore()
        const im=p.getImageData(0,0,M,M),px=im.data,D=new Float32Array(M*M)
        for(let i=0;i<D.length;i++)D[i]=px[i*4+3]>128?1e8:0
        pass(D)
        for(let i=0;i<D.length;i++)D[i]=sqrt(D[i])
        const pigment=rgb(c(1+it.i)),dark=rgb(mix(c(1+it.i),c(3),.55))
        const dx=cos(o.angle*rad),dy=sin(o.angle*rad)
        for(let y=2;y<M-2;y++)for(let x=2;x<M-2;x++){
           const i=y*M+x,q=i*4
           if(!px[q+3])continue
           const d=clamp((D[i]-.4)/(M*o.bevel))
           const nx=(D[i-2]-D[i+2])*.25,ny=(D[i-2*M]-D[i+2*M])*.25
           const edge=(1-d)**1.85
           const slope=clamp((nx*dx+ny*dy)*.76+.18)
           const glint=(exp(-((d-.34)**2)*99)*(.328+.67*slope)+exp(-((d-.08)**2)*184)*.44)*o.gloss
           const bloom=exp(-(((x/M-.65)**2+(y/M-.29)**2)*6))*.411
           for(let j=0;j<3;j++){
              const base=lerp(pigment[j],dark[j],edge*.84+.16*y/M)
              px[q+j]=lerp(lerp(base,255,bloom),255,clamp(glint))
           }
        }
        p.putImageData(im,0,0)
        const underneath=element('canvas');underneath.width=underneath.height=M
        const q=underneath.getContext('2d')
        q.drawImage(tile,0,0);q.globalCompositeOperation='source-in';q.fillStyle=mix(c(it.i+1),c(3),.35);q.fillRect(0,0,M,M)
        it.cache={tile,underneath};return it.cache
     }
     return(w,h,t,dt,ratio)=>{
        const [u,v]=follow(dt),horizontal=w/h>1.17,n=items.length,gap=o.gap*min(w,h)
        rect(0,0,w,h,paper)
        const W=horizontal?(w-gap*(n+1))/n:w-2*gap,H=horizontal?h-gap*2:(h-gap*(n+1))/n
        if(min(W,H)<1)return
        for(const it of items){
           const i=it.i,x=gap+(horizontal?i*(W+gap):0),y=gap+(horizontal?0:i*(H+gap))
           ctx.save();corner(x,y,W,H,min(W,H)*o.rounding);ctx.clip()
           rect(x,y,W,H,linear(x,y+H,x+W,y,[c(0),mix(c(0),c(i+1),.072)]))
           const {tile,underneath}=enamel(it),a=min(W*1.35,H*1.334)*o.emboss
           const X=x+(o.symbolOnly?.5:i?.803:.716)*W-a*.5+(u-.5)*W*o.drift
           const Y=y+(o.symbolOnly?.5:.303)*H-a*.5+(v-.5)*H*o.drift
           const len=min(a,o.symbolOnly?min(W,H)*1.116:a)
           const px=X+(a-len)*.5,py=Y+(a-len)*.5
           ctx.save();ctx.shadowColor=rgba(c(3),o.shade);ctx.shadowBlur=len*.025*ratio;ctx.shadowOffsetY=len*.014*ratio
           ctx.drawImage(underneath,px-len*o.relief*.28,py+len*o.relief,len,len)
           ctx.restore()
           ctx.drawImage(tile,px,py,len,len)
           if(!o.symbolOnly){
              const d=clamp(round(num(it.device)),0,cases.length)
              const b=cases[d-1],spin=clamp(num(it.tilt),-20,20)*rad
              const asp=b?.aspect||1/.608
              const A=min(W*clamp(num(it.size,.6),.25,.78),H*.8/(abs(sin(spin))+abs(cos(spin))/asp))
              const B=A/asp
              const left=x+.055*W+A*.5+abs(sin(spin))*B*.45
              const bottom=y+H*.893-abs(sin(spin))*A*.43
              if(!d){
                 mist(left,bottom,A*.55,A*.034,c(3),.38)
                 laptop(it.art,left,bottom-B*.5,A,spin,.088+.063*v,num(it.focusX,.5),num(it.focusY,.5))
              }else b.paint(it.art,left,bottom-B*.5,A,B,{focusX:num(it.focusX,.5),focusY:num(it.focusY,.5),spin,glare:.081+v*.08,shade:.286})
           }
           ctx.restore()
        }
     }
  }
}
