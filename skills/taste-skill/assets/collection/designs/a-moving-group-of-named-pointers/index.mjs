// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "image": "media/cuts/jump.webp",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Guide a pointer through an illustrative photo review",
  "paper": "#faf9f5",
  "colors": [
    "#245aff",
    "#f8c934",
    "#d73368",
    "#0b825f",
    "#793ddd",
    "#f57128"
  ],
  "people": [
    {
      "name": "Art director",
      "x": 0.23,
      "y": 0.49,
      "endX": 0.39,
      "endY": 0.39,
      "swatch": 0,
      "delay": 0
    },
    {
      "name": "Editor",
      "x": 0.55,
      "y": 0.14,
      "endX": 0.64,
      "endY": 0.19,
      "swatch": 1,
      "delay": 0.49
    },
    {
      "name": "Colorist",
      "x": 0.67,
      "y": 0.62,
      "endX": 0.7,
      "endY": 0.51,
      "swatch": 2,
      "delay": 0.98
    },
    {
      "name": "Retoucher",
      "x": 0.315,
      "y": 0.73,
      "endX": 0.38,
      "endY": 0.77,
      "swatch": 3,
      "delay": 1.47
    },
    {
      "name": "Producer",
      "x": 0.07,
      "y": 0.67,
      "endX": 0.15,
      "endY": 0.57,
      "swatch": 4,
      "delay": 1.96
    },
    {
      "name": "Photographer",
      "x": 0.72,
      "y": 0.29,
      "endX": 0.66,
      "endY": 0.34,
      "swatch": 5,
      "delay": 2.45
    },
    {
      "name": "Stylist",
      "x": 0.33,
      "y": 0.16,
      "endX": 0.29,
      "endY": 0.24,
      "swatch": 2,
      "delay": 2.94
    },
    {
      "name": "Writer",
      "x": 0.54,
      "y": 0.82,
      "endX": 0.59,
      "endY": 0.79,
      "swatch": 4,
      "delay": 3.4299999999999997
    },
    {
      "name": "Designer",
      "x": 0.075,
      "y": 0.29,
      "endX": 0.14,
      "endY": 0.21,
      "swatch": 5,
      "delay": 3.92
    },
    {
      "name": "Skater",
      "x": 0.846,
      "y": 0.77,
      "endX": 0.784,
      "endY": 0.85,
      "swatch": 0,
      "delay": 4.41
    },
    {
      "name": "Researcher",
      "x": 0.84,
      "y": 0.49,
      "endX": 0.86,
      "endY": 0.42,
      "swatch": 3,
      "delay": 4.9
    },
    {
      "name": "Guest",
      "x": 0.16,
      "y": 0.85,
      "endX": 0.19,
      "endY": 0.77,
      "swatch": 1,
      "delay": 5.39
    }
  ],
  "speed": 0.78,
  "travel": 1,
  "compact": 7,
  "pointSize": 23,
  "tagSize": 23,
  "radius": 2,
  "proof": true,
  "registration": true,
  "proofWidth": 0.335,
  "aspect": 1.39,
  "focusX": 0.46,
  "focusY": 0.52,
  "margin": 0.043,
  "guide": "#305cfa",
  "shape": "arrow",
  "dots": 0.14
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
  const limits={"speed":[0,4,0.05],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"travel":[0,1.3,0.01],"compact":[2,12,1],"pointSize":[14,34,0.5],"tagSize":[16,35,0.5],"radius":[0,16,0.5],"proofWidth":[0.16,0.53,0.005],"aspect":[0.68,1.83,0.01],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"margin":[0.02,0.08,0.001],"dots":[0,0.4,0.01]}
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
  const host=element('div',root,'view-a-moving-group-of-named-pointers')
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

    const people=values('people',24).map((v,i)=>({
     name:String(v.name||'Guest').trim().slice(0,90)||'Guest',
     x:clamp(num(v.x,.5)),y:clamp(num(v.y,.5)),
     u:clamp(num(v.endX,num(v.x,.5))),v:clamp(num(v.endY,num(v.y,.5))),
     delay:num(v.delay,i*.47),color:c(round(num(v.swatch,i)))
    }))
    const sign=[[1,1],[-1,1],[1,-1],[-1,-1]]
    function contrast(color){
     const [r,g,b]=rgb(color).map(x=>x/255).map(v=>v<=.04045?v/12.92:pow((v+.055)/1.055,2.4))
     return .213*r+.715*g+.072*b>.179?'#08080a':'#ffffff'
    }
    function pointMark(x,y,d,C,flip){
     ctx.save();ctx.translate(x,y);ctx.scale(d*flip[0],d*flip[1])
     if(o.shape==='pin'){
      circle(ctx,.43,.43,.43,C);arc(.43,.43,.43,0,tau,paper,.09)
     }else if(o.shape==='pen'){
      poly([[0,0],[.44,.09],[1,.68],[.7,.98],[.08,.42]],C,paper,.073)
      line(.16,.42,.44,.17,paper,.074)
     }else poly([[0,0],[.96,.565],[.53,.633],[.295,1.05]],C,paper,.084)
     ctx.restore()
    }
    const previous=[]
    function overlap(A,B,gap){
     return max(0,min(A.r,B.r)-max(A.l,B.l)+gap)*max(0,min(A.b,B.b)-max(A.t,B.t)+gap)
    }
    function arrange(P,tagW,tagH,S,x,y,bounds,obstacles,idx){
     let best=Infinity,item
     const U=S*.87
     const candidates=range(5,j=>j===0?[0,0]:[cos(j*1.57)*tagW*.6,sin(j*1.57)*tagH*1.65])
     for(let d=0;d<candidates.length;d++){
      const [ox,oy]=candidates[d]
      for(let f=0;f<4;f++){
       const [sx,sy]=sign[f],dw=tagW+U,dh=tagH+U
       const X=clamp(x+ox,bounds.l+(sx<0?dw:0),bounds.r-(sx>0?dw:0))
       const Y=clamp(y+oy,bounds.t+(sy<0?dh:0),bounds.b-(sy>0?dh:0))
       const l=X+(sx<0?-dw:U),top=Y+(sy<0?-dh:U)
       const label={l,t:top,r:l+tagW,b:top+tagH}
       const tip={l:X-S*.10,t:Y-S*.1,r:X+S*.1,b:Y+S*.1}
       const b={l:min(l,X),r:max(label.r,X),t:min(top,Y),b:max(label.b,Y)}
       let score=hypot(X-x,Y-y)/max(S,1)+f*.21+d*.055
       if(previous[idx]!==undefined&&previous[idx]!==f)score+=.41
       for(const area of obstacles){
        const overlapCost=area.proof?overlap(label,area,S*.37):overlap(b,area,S*.51)
        score+=overlapCost/(S*S)*(area.proof?2.36:7)
        if(!area.proof)score+=overlap(tip,area,S*.54)/(S*S)*65
       }
       if(score<best){best=score;item={X,Y,l,top,f,b}}
      }
      if(best<1)break
     }
     previous[idx]=item.f
     return item
    }
    return(w,h,t,dt)=>{
     const [mx,my,active]=follow(dt)
     rect(0,0,w,h,paper)
     const compact=w<620||h<420
     const zoom=clamp(min(w/1240,h/730),.56,1.3)
     const fs=min(w*.048,h*.048,max(11,o.tagSize*zoom))
     const S=min(o.pointSize*zoom,fs*1.55)
     const count=min(people.length,compact?o.compact:24)
     const borders=min(w,h)*o.margin
     const field={l:borders,r:w-borders,t:borders,b:h-borders}
     const occupied=[]
     if(o.dots>0){
      const pitch=max(16,30*zoom)
      for(let i=0;i<w/pitch;i++)for(let j=0;j<h/pitch;j++)circle(ctx,(i+.5)*pitch,(j+.5)*pitch,max(.72,zoom*.85),rgba('#34323b',o.dots))
     }
     if(o.proof&&art?.naturalWidth){
      const W=min(w*o.proofWidth*(compact?1.31:1),h*o.aspect*.48)
      const H=W/o.aspect,x=(w-W)*.5,y=(h-H)*.5
      show(art,x,y,W,H,'cover',o.focusX,o.focusY)
      occupied.push({l:x,t:y,r:x+W,b:y+H,proof:true})
      if(o.registration){
       const stroke=max(.85,1.4*zoom),r=stroke*3.1
       rect(x,y,W,H,'',0,o.guide,stroke)
       for(const X of [x,x+W])for(const Y of [y,y+H])rect(X-r,Y-r,r*2,r*2,paper,0,o.guide,stroke)
      }
     }
     const labels=[]
     for(let i=0;i<count;i++){
      const p=people[i]
      const u=(t+p.delay)*.34
      const p1=smooth(.03,.85,1-abs(mod(u,2)-1))*o.travel
      let tx=lerp(p.x,p.u,p1),ty=lerp(p.y,p.v,p1)
      if(i===0){tx=lerp(tx,mx,active);ty=lerp(ty,my,active)}
      let name=p.name
      const pad=fs*.53,textMax=min(fs*8.15,w*.30)
      if(width(name,fs,550)>textMax){
       while(name.length>2&&width(name+'…',fs,550)>textMax)name=name.slice(0,-1)
       name+='…'
      }
      const W=min(textMax,width(name,fs,550))+pad*2,H=fs*1.58
      const item=arrange(p,W,H,S,tx*w,ty*h,field,occupied,i)
      occupied.push(item.b)
      labels.push({...item,name,W,H,C:p.color,i})
     }
     for(const v of labels.reverse()){
      const {C,W,H,l,top,X,Y,f}=v
      pointMark(X,Y,S,C,sign[f])
      rect(l,top,W,H,C,o.radius*zoom)
      txt(v.name,l+W*.5,top+H*.5,fs,contrast(C),550,'center',W-fs*.8)
     }
    }
  }
}
