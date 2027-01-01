// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "levels": [
    {
      "name": "April",
      "value": 1840,
      "recorded": true
    },
    {
      "name": "May",
      "value": 3180,
      "recorded": true
    },
    {
      "name": "June",
      "value": 4520,
      "recorded": true
    },
    {
      "name": "July",
      "value": 6440,
      "recorded": true
    }
  ],
  "metric": "Subscribers",
  "prefix": "",
  "unit": "",
  "precision": 0,
  "locale": "en-US",
  "flag": 4,
  "measure": "Change",
  "banner": "Launch",
  "image": "",
  "font": "\"Bricolage Grotesque\", Arial, sans-serif",
  "captionFont": "\"Inter Tight\", Arial, sans-serif",
  "paper": "#fcf8ee",
  "ink": "#182226",
  "colors": [
    "#ff5b32",
    "#20201b"
  ],
  "flagWidth": 0.34,
  "inkWidth": 3.5,
  "loop": 0.85,
  "speed": 0.7,
  "since": "since",
  "changePrecision": 0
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
  const limits={"speed":[0,4,0.05],"precision":[0,6,1],"flag":[1,8,1],"flagWidth":[0.21,0.47,0.005],"inkWidth":[0.8,6,0.05],"loop":[0,1,0.005],"changePrecision":[0,3,1]}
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
  const host=element('div',root,'view-milestone-flag')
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
    const c=colors(o,defaults),{txt,cap,width,rect,line,poly,ink}=lettering(ctx,o)
    const paper=o.paper,fg=o.ink
    const values=(key,n,minSize)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:[]).slice(0,n)
    const items=values('levels',8,2).map((item,i)=>{
     const v=item?.value
     const valid=item?.recorded!==false&&v!=null&&v!==''&&Number.isFinite(+v)&&+v>=0
     return {name:String(item?.name||i+1),value:valid?+v:null}
    })
    const n=items.length,highest=max(0,...items.map(x=>x.value??0))
    function format(digits){
     const opts={minimumFractionDigits:digits,maximumFractionDigits:digits}
     try{return new Intl.NumberFormat(o.locale,opts)}catch{return new Intl.NumberFormat('en-US',opts)}
    }
    const number=format(o.precision),percent=format(o.changePrecision)
    const amount=v=>v==null?'—':o.prefix+number.format(v)+o.unit
    const growth=i=>{
     const a=items[0].value,b=items[i].value
     if(!i||!a||b==null)return ''
     const change=(b-a)/a*100
     if(!Number.isFinite(change))return ''
     const rounded=round(abs(change)*10**o.changePrecision)
     return (rounded?(change>0?'+':'−'):'')+percent.format(abs(change))+'%'
    }
    let printRevision=0
    for(const f of new Set([o.font,o.captionFont]))try{doc.fonts?.load('600 18px '+f).then(()=>{printRevision++;request()},()=>{})}catch{}
    if(n<2||!items.some(item=>item.value!=null)){
     const empty='Add at least two periods with recorded amounts'
     description(empty)
     return (w,h)=>{rect(0,0,w,h,paper);txt(empty,w/2,h/2,16,fg,500,'center',w*.85)}
    }
    const image=o.image?element('img'):null
    if(image){
     image.decoding='async'
     on(image,'load',request)
     on(image,'error',request)
     image.src=o.image
     dispose(()=>image.removeAttribute('src'))
    }
    const cloth=element('canvas'),face=cloth.getContext('2d')
    dispose(()=>{cloth.width=cloth.height=1})
    let selected=clamp(o.flag-1,0,n-1),left=0,dx=1
    const read=i=>items[i].name+', '+(items[i].value==null?'no reading':amount(items[i].value)+' '+o.metric)
    function choose(i){
     selected=clamp(i,0,n-1)
     const d=growth(selected)
     host.setAttribute('aria-valuenow',selected+1)
     host.setAttribute('aria-valuetext',read(selected)+(d?', '+d+' '+o.since+' '+items[0].name:''))
     request()
    }
    host.tabIndex=0
    host.style.color=fg
    host.setAttribute('role','slider')
    host.setAttribute('aria-label',o.metric+' by period')
    host.setAttribute('aria-valuemin','1')
    host.setAttribute('aria-valuemax',n)
    host.setAttribute('aria-description',items.map((_,i)=>read(i)).join('. '))
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     const keys={Home:0,End:n-1,ArrowRight:selected+1,ArrowLeft:selected-1,ArrowDown:selected-1,ArrowUp:selected+1}
     if(Object.hasOwn(keys,e.key)){e.preventDefault();choose(keys[e.key])}
    })
    let held=null
    function pick(e){
     const i=clamp(floor((point(e)[0]-left)/dx),0,n-1)
     if(i!==selected)choose(i)
    }
    on(host,'pointerdown',e=>{
     if(e.button!==0||held!=null)return
     held=e.pointerId
     host.setPointerCapture(held)
     pick(e)
    })
    on(host,'pointermove',e=>{if(held===e.pointerId)pick(e)})
    for(const event of ['pointerup','pointercancel','lostpointercapture'])on(host,event,e=>{if(held===e.pointerId)held=null})
    choose(selected)
    // Paint a single high-resolution print. Its type and artwork follow the same fabric as the seams.
    let cached=''
    function print(text,subtitle,W,H){
     const art=image?.naturalWidth&&image?.naturalHeight
     const key=[text,subtitle,W,H,art,printRevision].join('|')
     if(key===cached)return
     cached=key
     cloth.width=ceil(W*2)
     cloth.height=ceil(H*2)
     face.setTransform(2,0,0,2,0,0)
     if(art){
       const ratio=min(W*.94/image.naturalWidth,H*.84/image.naturalHeight)
       const w=image.naturalWidth*ratio,h=image.naturalHeight*ratio
       face.drawImage(image,(W-w)*.5,(H-h)*.5,w,h)
     }else{
       face.textAlign='center'
       face.textBaseline='middle'
       face.fillStyle=c(1)
       const type=(label,y,size,font,weight,tracking)=>{
         const set=s=>{face.font=weight+' '+s+'px '+font;face.letterSpacing=s*tracking+'px'}
         set(size)
         const length=face.measureText(label).width
         if(length>W*.95)set(size*W*.95/length)
         face.fillText(label,W*.5,y)
       }
       type(text,H*(subtitle?.36:.5),H*(subtitle?.59:.77),o.font,730,-.029)
       if(subtitle)type(subtitle,H*.756,H*.21,o.captionFont,580,-.01)
     }
    }
    function banner(x,y,W,H,dir,t,pen){
     const ripple=reduced?0:t
     const edge=u=>H*(1-(1-u)**3)*(.092*sin(u*6.04-.5-ripple*1.63)-.102*u+.018*sin(u*10.4-1.6*ripple))
     const at=(u,v)=>[x+dir*W*u,y+edge(u)+v*H*(1-.038*u)]
     const clothPath=(u0,u1,v0,v1,notch)=>{
       const p=[],m=ceil(W/4)
       for(let j=0;j<=m;j++)p.push(at(lerp(u0,u1,j/m),v0))
       p.push(at(u1-notch,.5))
       for(let j=m;j>=0;j--)p.push(at(lerp(u0,u1,j/m),v1))
       return p
     }
     const shape=clothPath(0,1,0,1,.122)
     poly(shape,c(0),fg,pen*.75)
     ctx.save()
     ctx.setLineDash([max(1.7,pen*.81),max(2.4,pen*1.08)])
     poly(clothPath(.033,.93,.077,.923,.102),'',rgba(c(1),.6),pen*.28,true)
     ctx.restore()
     const change=o.measure==='Change'?growth(selected):''
     const text=o.measure==='Label'&&o.banner?o.banner:change||amount(items[selected].value)
     const subtitle=change?o.since+' '+items[0].name:o.metric
     const a=.063,b=.817
     const space=(b-a)*W
     print(text,subtitle,space,H*.82)
     // Draw one narrow strip at a time so lettering bends with the horizontal hem.
     const count=ceil(space)
     for(let j=0;j<count;j++){
       const k=j/count,u=dir>0?lerp(a,b,k):lerp(b,a,k)
       const [px,py]=at(u,.09)
       ctx.drawImage(cloth,k*cloth.width,0,cloth.width/count,cloth.height,px,py,space/count+.4,H*.82*(1-.038*u))
     }
     for(const v of [.17,.83]){
       const [a,b]=at(.044,v)
       circle(ctx,a,b,pen*.93,fg)
       line(x-dir*pen,b,a,b,paper,pen*.49)
     }
    }
    // Vary the stroke with its tangent. The loop stays above the preceding steps.
    function sweep(x,y,endX,endY,r,pen,roof,clothBottom){
     const span=endX-x,rise=y-endY
     if(span<35||rise<16||o.loop<=0)return
     const mx=x+span*.485,my=y-rise*.53
     const d=min(span*.148,rise*.323,r)*o.loop
     const points=[[x,y]]
     function cubic(u,v,a,b,X,Y){
       const [x0,y0]=points.at(-1)
       for(let j=1;j<=48;j++){
         const t=j/48,s=1-t
         points.push([s*s*s*x0+3*t*s*s*u+3*t*t*s*a+t*t*t*X,s*s*s*y0+3*t*s*s*v+3*t*t*s*b+t*t*t*Y])
       }
     }
     cubic(x+span*.17,y-rise*.64,mx-d*.75,my-.5*d,mx,my)
     cubic(mx+2*d,my+1.39*d,mx-1.42*d,my+2.01*d,mx,my)
     const px=endX-span*.21,py=endY-rise*.032
     cubic(mx+d*.74,my-d*1.14,px,py,endX,endY)
     const lift=max(0,...points.map(([x,y])=>y-roof(x)+pen*3.75))
     if(points.some(([x,y])=>y-lift<clothBottom(x)+pen*2.2))return
     ctx.save();ctx.translate(0,-lift)
     const up=[],down=[]
     for(let i=0;i<points.length;i++){
       const [X,Y]=points[i],a=points[max(0,i-1)],b=points[min(points.length-1,i+1)]
       const angle=atan2(b[1]-a[1],b[0]-a[0])
       const width=pen*(.38+.23*abs(sin(angle-.48)))*(.4+.6*smooth(0,14,i))
       up.push([X+sin(angle)*width,Y-cos(angle)*width])
       down.push([X-sin(angle)*width,Y+cos(angle)*width])
     }
     poly([...up,...down.reverse()],fg)
     const head=min(span*.132,pen*6.9)
     const theta=atan2(endY-py,endX-px)
     for(const side of [-.64,.77]){
       const angle=theta+side
       ctx.beginPath();ctx.moveTo(endX-cos(angle)*head,endY-sin(angle)*head)
       ctx.quadraticCurveTo(endX-head*.34,endY-sin(angle)*head*.68,endX,endY)
       ink(fg,pen*.975)
     }
     ctx.restore()
    }
    return (w,h,t)=>{
     const pad=min(w*.065,h*.095)
     left=pad
     dx=(w-pad*2)/n
     const X=i=>left+dx*i
     const W=min(w*o.flagWidth,h*.63)
     const H=min(W*.467,h*.21)
     const pen=clamp(o.inkWidth*min(w/740,h/570),.78,6)
     const pole=H*1.59
     const top=max(h*.305,pole+H*.27+h*.04)
     const labelSize=clamp(min(dx*.153,h*.038),11,27)
     const relative=i=>highest?(items[i].value??0)/highest:0
     const displaySize=clamp(min(dx*.233,h*.076),min(13,dx*.42),70)
     const separate=items.some((_,i)=>relative(i)*(h*.848-top)<displaySize*1.36)
     const base=separate?h*.766:h*.848
     const valueSize=separate?max(min(12,dx*.36),min(dx*.19,h*.063)):displaySize
     const Y=i=>base-relative(i)*(base-top)
     rect(0,0,w,h,paper)
     // Only one silhouette, with an exact unrounded boundary for each measured plateau.
     const path=[[left,base]]
     for(let i=0;i<n;i++)path.push([X(i),Y(i)],[X(i+1),Y(i)])
     path.push([X(n),base])
     poly(path,fg)
     line(left,base,X(n),base,fg,max(1,pen*.55),'butt')
     const first=Y(0),last=Y(selected)
     const dir=selected<(n-1)*.5?1:-1
     const flagX=X(selected+.5)-dir*.115*dx
     const minX=min(flagX,flagX+dir*W),maxX=max(flagX,flagX+dir*W)
     const neighbor=range(n,i=>i).filter(i=>i!==selected&&X(i)<maxX&&X(i+1)>minX)
     const flagY=min(last-pole,...neighbor.map(i=>Y(i)-H*1.25))
     const free=selected>0&&items.slice(0,selected+1).every((item,i)=>item.value!=null&&(!i||item.value>=items[i-1].value))
     if(free){
       const gap=max(h*.053,valueSize*.8)
       const endX=X(selected)-.115*dx
       const x0=X(.08)
       const low=first-gap,high=min(last+(Y(selected-1)-last)*.19,Y(selected-1)-pen*7)
       const y0=min(low,...range(selected,i=>Y(i)-gap+(low-high)*(i/selected)))
       sweep(x0,y0,endX,high,h*.095,pen,x=>Y(clamp(floor((x-left)/dx),0,n-1)),x=>x>minX&&x<maxX?flagY+H*1.112:0)
     }
     for(let i=0;i<n;i++){
       const row=items[i],v=amount(row.value),x=X(i+.5)
       const y=separate?base+h*.068:Y(i)+valueSize*.86
       const maxText=dx*.88
       txt(v,x,y,valueSize,separate?fg:paper,635,'center',maxText,o.font,-.026)
       const labelY=separate?base+h*.151:base+h*.061
       txt(row.name,x,labelY,labelSize,fg,i===selected?720:520,'center',maxText,o.captionFont,-.012)
       if(i===selected){
         const u=min(width(row.name,labelSize,720,o.captionFont,-.012),maxText)*.52
         line(x-u,labelY+labelSize*.82,x+u,labelY+labelSize*.82,c(0),pen*1.11)
       }
     }
     if(items[selected].value==null)return
     line(flagX,last,flagX,flagY-pen*2,fg,pen*1.13)
     circle(ctx,flagX,flagY-pen*2,pen*1.63,fg)
     circle(ctx,flagX,flagY-pen*2,pen*.78,c(0))
     banner(flagX,flagY,W,H,dir,t,pen)
    }
  }
}
