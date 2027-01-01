// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 1,
  "pointerY": 0.5,
  "lag": 0.11,
  "follow": true,
  "returnHome": true,
  "label": "Trace the country house elevation",
  "paper": "#f5f4eb",
  "colors": [
    "#172e38",
    "#617c81",
    "#ba4f35"
  ],
  "first": 1,
  "scale": 1,
  "pressure": 1.04,
  "wash": 0.96,
  "hatching": 0.42,
  "showTrees": true,
  "treeScale": 0.94,
  "guideCount": 9,
  "extension": 0.82,
  "construction": 0.62,
  "grain": 0.25,
  "seed": 624,
  "drawings": [
    {
      "name": "Entrance elevation",
      "src": "media/plans/met-390324.webp",
      "left": 0.15,
      "top": 0.32,
      "right": 0.848,
      "bottom": 0.866,
      "ground": 0.805,
      "wallLeft": 0.255,
      "wallRight": 0.788
    },
    {
      "name": "Side elevation",
      "src": "media/plans/met-390326.webp",
      "left": 0.173,
      "top": 0.3,
      "right": 0.869,
      "bottom": 0.843,
      "ground": 0.778,
      "wallLeft": 0.253,
      "wallRight": 0.77
    }
  ]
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
  const limits={"scale":[0.65,1.3,0.005],"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"first":[1,12,1],"pressure":[0.24,2.4,0.01],"wash":[0,1.75,0.01],"hatching":[0,1,0.005],"treeScale":[0.3,1.36,0.01],"guideCount":[2,20,1],"extension":[0,1,0.01],"construction":[0,1.45,0.01]}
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
  const host=element('div',root,'view-construction-drawing-resolving-into-an-elevation')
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
    const sheets=values('drawings',12).map(row=>({...row,image:load(row.src)}))
    let index=clamp(o.first-1,0,sheets.length-1)
    const fine=c(0),shadow=c(1),red=c(2)
    const balance=()=>host.setAttribute('aria-description',sheets[index].name+'. Use Space to switch drawings.')
    const next=()=>{index=mod(index+1,sheets.length);balance();destination(1,.5,false)}
    balance()
    if(o.follow){
     let down=null
     on(host,'pointerdown',e=>{if(e.isPrimary&&e.button===0)down=point(e)})
     on(host,'pointerup',e=>{if(down&&hypot(...point(e).map((v,i)=>v-down[i]))<4)next();down=null})
     on(host,'pointercancel',()=>{down=null})
     on(host,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();next()}})
    }
    function peaks(values,count,spacing){
     const order=range(values.length,i=>i).sort((a,b)=>values[b]-values[a])
     const marks=[]
     for(const k of order){
      if(k<3||k>=values.length-3||values[k]<.1||marks.some(n=>abs(k-n)<spacing)) continue
      marks.push(k)
      if(marks.length>=count)break
     }
     return marks.map(n=>n/values.length).sort((a,b)=>a-b)
    }
    function separate(sheet){
     if(sheet.channels)return sheet.channels
     const img=sheet.image
     if(!img?.complete||!img.naturalWidth||!img.naturalHeight)return null
     const L=clamp(num(sheet.left),0,.92),T=clamp(num(sheet.top),0,.92)
     const W=clamp(num(sheet.right,1),L+.06,1)-L,H=clamp(num(sheet.bottom,1),T+.06,1)-T
     const scale=min(1.35,1620/max(1,W*img.naturalWidth,H*img.naturalHeight))
     const nx=max(16,round(W*img.naturalWidth*scale)),ny=max(16,round(H*img.naturalHeight*scale))
     const channels=range(3,()=>{const p=element('canvas');p.width=nx;p.height=ny;return p})
     const brush=channels[0].getContext('2d',{willReadFrequently:true})
     brush.drawImage(img,L*img.naturalWidth,T*img.naturalHeight,W*img.naturalWidth,H*img.naturalHeight,0,0,nx,ny)
     let photo
     try{photo=brush.getImageData(0,0,nx,ny).data}catch{return null}
     const lum=new Float32Array(nx*ny),cols=new Float32Array(nx),rows=new Float32Array(ny)
     const layers=channels.map(p=>p.getContext('2d').createImageData(nx,ny))
     const [graphite,paint,hatch]=layers.map(p=>p.data)
     const edge=rgb(fine),tint=rgb(shadow)
     const seed=random(o.seed)
     for(let i=0;i<lum.length;i++){
       const k=i*4
       lum[i]=lerp(1,(photo[k]*.29+photo[k+1]*.58+photo[k+2]*.13)/255,photo[k+3]/255)
     }
     const ground=clamp((num(sheet.ground,.9)-T)/H)
     const wallLeft=clamp((num(sheet.wallLeft,.13)-L)/W),wallRight=clamp((num(sheet.wallRight,.87)-L)/W)
     for(let j=3;j<ny-3;j++)for(let i=3;i<nx-3;i++){
       const u=i/nx,v=j/ny,k=j*nx+i,p=k*4,l=lum[k]
       const dx=abs(lum[k+2]-lum[k-2]),dy=abs(lum[k+2*nx]-lum[k-2*nx])
       const recess=max(0,(lum[k-3]+lum[k+3]+lum[k-3*nx]+lum[k+3*nx])*.25-l)
       const mask=smooth(.008,.066,u)*smooth(.007,.062,1-u)*smooth(.004,.064,v)*smooth(.009,.1,1-v)
       const contour=clamp((hypot(dx,dy)*1.12+recess*4.4-.023)*o.pressure)
       const tone=clamp((.88-l)*2.35)
       const diffuse=clamp(.65*tone+tone*tone*.38)*o.wash
       const dry=(.78+.22*seed())*mask
       const lineInk=clamp(contour*.95+tone*.09)*dry
       const washInk=diffuse*dry
       const dash=(i+j)%6<1.6||((i-j)%8===0&&tone>.52)
       const hatching=dash?clamp((tone-.136)*1.9)*o.hatching*dry:0
       for(let q=0;q<3;q++){
         graphite[p+q]=hatch[p+q]=edge[q]
         paint[p+q]=lerp(tint[q],edge[q],tone*.85)
       }
       graphite[p+3]=255*lineInk;paint[p+3]=255*washInk;hatch[p+3]=255*hatching
       if(v<=ground+.014&&v>=.04&&u>.05&&u<.95){cols[i]+=max(0,dx-.056);rows[j]+=max(0,dy-.052)}
     }
     channels.forEach((v,i)=>v.getContext('2d').putImageData(layers[i],0,0))
     return sheet.channels={graphite:channels[0],paint:channels[1],hatch:channels[2],ground,wallLeft,wallRight,aspect:nx/ny,
        x:peaks(cols,o.guideCount,nx*.043),y:peaks(rows,round(.7*o.guideCount),ny*.069)}
    }
    function winterTree(x,y,height,seed,side){
     const rand=random(seed)
     const branch=(px,py,len,direction,gauge,depth)=>{
       const a=direction+(.5-rand())*.24
       const X=px+cos(a)*len,Y=py+sin(a)*len
       const midpoint=[(X+px)*.5+(rand()-.5)*len*.29,(Y+py)*.5]
       limbs[depth].push([px,py,...midpoint,X,Y])
       if(depth<=0)return
       const twist=rand()>.5?1:-1
       branch(X,Y,len*(.68+rand()*.21),lerp(a,-PI*.5,.13)+twist*.18,gauge*.65,depth-1)
       branch(...midpoint,len*(.54+rand()*.34),lerp(a,-PI*.5,.17)-twist*(.31+rand()*.54),gauge*.51,depth-1)
       if(depth>3)branch(X,Y,len*(.5+rand()*.24),a-twist*.54,gauge*.6,depth-2)
     }
     const limbs=range(9,()=>[])
     ctx.beginPath()
     branch(x,y,height*.263,-PI*.5+side*.12,height*.023,8)
     for(let d=0;d<limbs.length;d++){
       ctx.beginPath()
       for(const [a,b,m,n,u,v] of limbs[d]){ctx.moveTo(a,b);ctx.lineTo(m,n);ctx.lineTo(u,v)}
       ink(rgba(fine,.51+.048*d),max(.36,height*.0016*pow(1.42,d)))
     }
    }
    return (w,h,t,dt,ratio)=>{
     const [x,y,active]=follow(dt)
     rect(0,0,w,h,paper)
     const plan=separate(sheets[index]);if(!plan)return
     const W=min(w*.82,h*.887*plan.aspect)*o.scale,H=W/plan.aspect
     const left=(w-W)*.5,top=(h-H)*.476
     const X=u=>left+W*u,Y=v=>top+H*v,ground=Y(plan.ground)
     const step=clamp(x),outlines=smooth(.015,.55,step),shades=smooth(.46,.933,step),canopy=smooth(.66,1,step)
     const fade=(.14+.24*(1-shades))*o.construction
     const x0=lerp(X(.088),w*.018,o.extension),x1=lerp(X(.91),w*.982,o.extension)
     const y0=lerp(Y(.1),h*.025,o.extension),y1=lerp(ground,h*.975,o.extension)
     const rule=rgba(fine,fade)
     for(let i=0;i<plan.x.length;i++){
       const q=X(plan.x[i])
       line(q,y0,q,y1,rule,max(.44,W*.00069))
     }
     for(const v of plan.y)line(x0,Y(v),x1,Y(v),rule,max(.44,W*.00069))
     line(x0,ground,x1,ground,rgba(fine,.65),max(.66,W*.001))
     if(o.showTrees&&canopy>.001){
       ctx.save();ctx.globalAlpha=canopy
       const a=X(plan.wallLeft),b=X(plan.wallRight)
       ctx.beginPath();ctx.rect(0,0,max(0,a-.5),ground);ctx.rect(b+.5,0,max(0,w-b),ground);ctx.clip()
       winterTree(a-W*.054,ground,H*.49*o.treeScale,o.seed,-1)
       winterTree(a-W*.112,ground,H*.315*o.treeScale,o.seed+1,-1)
       winterTree(b+W*.062,ground,H*.456*o.treeScale,o.seed+70,1)
       ctx.restore()
     }
     ctx.save()
     ctx.beginPath();ctx.rect(left,top,W*(.032+outlines),H);ctx.clip()
     ctx.globalAlpha=.72+.27*shades
     ctx.drawImage(plan.graphite,left,top,W,H)
     ctx.restore()
     const mid=Y(.476),above=mid-H*.546*shades,below=mid+H*.55*shades
     if(shades>0){
       ctx.save();ctx.beginPath();ctx.rect(left,above,W,below-above);ctx.clip()
       ctx.drawImage(plan.paint,left,top,W,H);ctx.drawImage(plan.hatch,left,top,W,H)
       ctx.globalAlpha=.48;ctx.drawImage(plan.graphite,left,top,W,H)
       ctx.restore()
     }
     const q=max(2.4,min(5.3,W*.0062))
     const accent=(x,y)=>{rect(x-q/2,y-q/2,q,q,red)}
     if(outlines<1&&active>.04){
       const q=X(outlines+.032)
       line(q,y0,q,y1,rgba(red,.46),.83);accent(q,ground)
     }else if(shades>0&&shades<1){
       for(const yy of [above,below]){
         line(x0,yy,x1,yy,rgba(red,.47),.76)
         accent(X(plan.wallLeft),yy);accent(X(plan.wallRight),yy)
       }
     }else{
       for(const edge of [plan.wallLeft,plan.wallRight]){
          line(X(edge),y0,X(edge),ground,rgba(red,.23),.56)
          accent(X(edge),ground)
       }
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
