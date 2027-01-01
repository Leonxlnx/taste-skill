// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/scroll/ballet.webp",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Turn a kaleidoscope of dancers",
  "paper": "#cdc4d6",
  "profile": "ballet",
  "detailImage": "media/scroll/ballet.webp",
  "detailProfile": "slipper",
  "count": 14,
  "contactAX": 0.22,
  "contactAY": 0.091,
  "contactBX": 0.725,
  "contactBY": 0.062,
  "mirror": false,
  "order": "Interleave",
  "scale": 0.966,
  "angle": -11,
  "speed": 0.445,
  "spin": 0.337,
  "innerCount": 11,
  "innerSize": 0.17,
  "innerRadius": 0.136,
  "twist": 41,
  "innerSpeed": -1.35,
  "opening": 0.071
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
  const limits={"scale":[0.43,1.015,0.005],"speed":[0,4,0.05],"angle":[-180,180,1],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"count":[4,22,1],"contactAX":[0,1,0.001],"contactAY":[0,1,0.001],"contactBX":[0,1,0.001],"contactBY":[0,1,0.001],"spin":[0.03,1.1,0.005],"innerCount":[3,22,1],"innerSize":[0.032,0.3,0.001],"innerRadius":[0.04,0.34,0.001],"twist":[-180,180,1],"innerSpeed":[-3,3,0.01],"opening":[0,0.19,0.002]}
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
  const host=element('div',root,'view-kaleidoscope-made-from-photographic-cutouts')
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
    const vessels={"ballet":[1680,1120,486,260,611,775,"M489 1029L502 1012L514 995L527 965C542 890 555 876 567 849Q584 826 585 795L597 749L614 699L627 665L613 659L633 619L640 607L636 565L629 527C601 488 595 436 601 383L608 338L615 330L617 324L640 303L654 294L671 285Q675 288 665 295L658 302L682 296Q689 298 676 305L684 303L680 309L661 315L682 317Q685 320 675 321L649 323L634 336L639 341C630 399 634 434 648 463L661 464L665 474L670 477L665 466Q658 429 671 411Q684 392 724 397L733 404L741 420L745 435L754 442L754 446L747 450L750 457L746 460L748 469L744 477L732 478L740 494L787 489L805 486L820 494L835 489L835 472L815 465L810 459L814 449L811 436L821 430L827 413Q835 401 858 398L862 386L878 393Q908 405 894 454L880 488Q892 476 901 450L914 392L917 329L924 302L907 285L873 280L875 276L892 276L881 265L885 264L902 277L912 280L932 300Q943 371 936 396L928 444L914 505L909 519L926 515L930 522L951 499L973 465L986 471L986 478L1002 477L1015 488L1010 492L1030 509L1029 515L1039 530L1036 539L1057 527L1075 496L1083 494L1090 501L1087 527L1080 548L1086 580L1092 591L1090 603L1073 618L1039 633L1029 633L1024 643L1013 643L1017 649L1002 656L999 665L992 668L992 684L984 680L988 700L980 708L975 720L968 720L964 733L956 742L957 790C954 824 972 846 962 884L948 948L952 954L963 960L961 971L945 983L941 1030L926 1031L918 994L916 969L922 946L921 842L913 777L894 779L881 785L867 789L836 783L815 781L794 772L773 757L757 739L742 715Q738 777 714 821L707 846L703 913L692 975L693 993L712 1007L736 1021L740 1026L698 1024L659 1020L658 1006L663 975L658 910L666 818L666 758L640 797L612 846L594 892L573 936L554 983L557 996L534 1009L519 1029Z M742 698Q751 681 775 670L798 665L845 642L807 580L772 563L761 576L755 604L747 649Z"],"slipper":[1680,1120,1031,493,64,143,"M1033 537L1050 532L1059 524L1075 496L1082 494Q1096 495 1088 516L1080 549L1086 580L1092 591L1090 604L1071 619L1032 635L1041 605L1037 590L1043 571L1041 558Z"]}
    const shaped=new Map()
    function readObject(image,profile){
     if(!image?.naturalWidth||image.complete===false)return null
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

    const detail=load(o.detailImage)
    let bounds=null
    // Only the two extremities of a row can be its most distant point from the hub.
    function silhouette(pic){
     if(bounds)return bounds
     const surface=element('canvas'),s=surface.getContext('2d')
     const W=surface.width=136,H=surface.height=136,out=[]
     s.drawImage(pic,0,0,W,H)
     try{
      const rgba=s.getImageData(0,0,W,H).data
      for(let y=0;y<H;y++){
       let x1=W,x2=-1
       for(let x=0;x<W;x++)if(rgba[(y*W+x)*4+3]>16){x1=min(x,x1);x2=x}
       if(x1>x2)continue
       for(const x of [x1,x2+1])out.push([x*pic.naturalWidth/W,(y+.5)*pic.naturalHeight/H])
      }
     }catch{}
     if(!out.length)for(const x of [0,pic.naturalWidth])for(const y of [0,pic.naturalHeight])out.push([x,y])
     bounds=out
     return out
    }
    return(w,h,t,dt)=>{
     const [x,y,a]=follow(dt)
     rect(0,0,w,h,paper)
     const group=readObject(art,o.profile),fragment=readObject(detail,o.detailProfile)
     if(!group)return
     const short=min(w,h),D=short*o.scale
     const copies=min(o.count,short<450?16:22)
     const n=o.mirror?max(4,copies-copies%2):copies
     const turn=o.angle*rad+t*o.spin+(x-.5)*PI
     const W=group.naturalWidth,H=group.naturalHeight
     const ax=W*o.contactAX,ay=H*o.contactAY,bx=W*o.contactBX,by=H*o.contactBY
     const cx=(ax+bx)/2,cy=(ay+by)/2,theta=atan2(by-ay,bx-ax)
     const chord=max(.08*W,hypot(bx-ax,by-ay))
     const apothem=chord/(2*tan(PI/n))
     const radius=silhouette(group).reduce((r,[px,py])=>{
      const u=(px-cx)*cos(theta)+(py-cy)*sin(theta)
      const v=(py-cy)*cos(theta)-(px-cx)*sin(theta)-apothem
      return max(r,hypot(u,v))
     },1)
     const zoom=D*.488/radius
     ctx.save();ctx.translate(w/2,h/2)
     if(o.opening>0){
      ctx.beginPath();ctx.rect(-w/2,-h/2,w,h);ctx.moveTo(D*o.opening,0);ctx.arc(0,0,D*o.opening,0,tau)
      ctx.clip('evenodd')
     }
     const layers=range(n,i=>i)
     if(o.order==='Interleave')layers.sort((a,b)=>a%2-b%2)
     if(o.order==='Counterclockwise')layers.reverse()
     for(const i of layers){
      ctx.save()
      ctx.rotate(turn+tau*i/n)
      ctx.scale(zoom*(o.mirror&&i%2?-1:1),zoom)
      ctx.translate(0,-apothem)
      ctx.rotate(-theta)
      ctx.drawImage(group,-cx,-cy)
      ctx.restore()
     }
     if(fragment){
      const size=D*o.innerSize,petals=min(o.innerCount,short<450?16:22)
      for(let i=0;i<petals;i++){
       ctx.save()
       ctx.rotate(turn*o.innerSpeed+tau*i/petals)
       ctx.translate(0,-D*o.innerRadius)
       ctx.rotate(rad*o.twist+(y-.5)*1.13)
       show(fragment,-size/2,-size/2,size,size,'contain')
       ctx.restore()
      }
     }
     ctx.restore()
    }
  }
}
