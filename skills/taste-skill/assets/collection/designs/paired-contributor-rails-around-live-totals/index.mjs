// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Archivo\",Arial,sans-serif",
  "paper": "#f8f6f0",
  "ink": "#141411",
  "colors": [
    "#e55d2e",
    "#0f6f79",
    "#47533a",
    "#711b1a"
  ],
  "metrics": [
    {
      "name": "Negatives",
      "value": "7,926"
    },
    {
      "name": "Contributors",
      "value": "128"
    },
    {
      "name": "Collections",
      "value": "40"
    },
    {
      "name": "Exhibitions",
      "value": "16"
    }
  ],
  "members": [
    {
      "name": "Prevent forest fire",
      "src": "media/prints/fire.webp",
      "group": 1,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Silhouettes of dancers on a",
      "src": "media/scroll/blue.webp",
      "group": 2,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Protect birds",
      "src": "media/prints/birds.webp",
      "group": 3,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Red doors along an empty",
      "src": "media/form/passage.webp",
      "group": 4,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "A beautiful white night-blooming cereus",
      "src": "media/scenes/cereus.webp",
      "group": 1,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "New York City municipal airports",
      "src": "media/prints/airport.webp",
      "group": 3,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Moon jellyfish glowing in blue",
      "src": "media/cuts/moon.webp",
      "group": 4,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Plains farms need trees",
      "src": "media/prints/plains.webp",
      "group": 1,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Dancers in dimly lit stage",
      "src": "media/scroll/spot.webp",
      "group": 2,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "A reflective silver bottle and",
      "src": "media/showrooms/pic-glass.webp",
      "group": 3,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Halved orange on white background",
      "src": "media/scroll/round.webp",
      "group": 1,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Jacket on a sunlit wall",
      "src": "media/form/wall.webp",
      "group": 2,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Dancers in motion blur on",
      "src": "media/scroll/movement.webp",
      "group": 3,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Buckingham Fountain",
      "src": "media/prints/fountain.webp",
      "group": 4,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Ballerina in white tutu illuminated",
      "src": "media/scroll/white.webp",
      "group": 1,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Skateboarder jumping at concrete skatepark",
      "src": "media/cuts/sunset.webp",
      "group": 3,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Pile of colorful spools of",
      "src": "media/scenes/spools.webp",
      "group": 4,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "A figure in a courtyard",
      "src": "media/form/facade.webp",
      "group": 1,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Silhouette of a bird of",
      "src": "media/scroll/silhouette.webp",
      "group": 2,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Two black camera lenses on",
      "src": "media/company/lens-pair.webp",
      "group": 3,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Friends laughing around a campfire",
      "src": "media/community/embers.webp",
      "group": 1,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Concrete terraces against a blue",
      "src": "media/form/sky.webp",
      "group": 2,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Spare our trees",
      "src": "media/prints/trees.webp",
      "group": 3,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Bioluminescent comb jellies glowing in",
      "src": "media/cuts/comb.webp",
      "group": 4,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "A hot air balloon flies",
      "src": "media/scroll/solo.webp",
      "group": 1,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "a group of people walking",
      "src": "media/community/sunset.webp",
      "group": 3,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Dark coat beside a door",
      "src": "media/form/coat.webp",
      "group": 4,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "A white magnolia flower blooming",
      "src": "media/scenes/magnolia.webp",
      "group": 1,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Protect your parks",
      "src": "media/prints/parks.webp",
      "group": 2,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Child in red tutu on",
      "src": "media/scroll/red.webp",
      "group": 3,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Pueblos of the Southwest",
      "src": "media/prints/pueblos.webp",
      "group": 1,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "A translucent jellyfish with long",
      "src": "media/scroll/drifter.webp",
      "group": 2,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Sliced lemons arranged on a",
      "src": "media/scroll/yellow.webp",
      "group": 3,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Two ballet dancers perform on",
      "src": "media/scroll/ballet.webp",
      "group": 4,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "A thin red light in",
      "src": "media/form/ray.webp",
      "group": 1,
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "They like winter in New",
      "src": "media/prints/winter.webp",
      "group": 3,
      "x": 0.5,
      "y": 0.5
    }
  ],
  "tileGap": 0.086,
  "cornerRadius": 0.018,
  "railSpacing": 0.14,
  "density": 19,
  "columns": 4,
  "emphasis": 0.805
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
  const limits={"tileGap":[0,0.48,0.001],"cornerRadius":[0,0.5,0.005],"railSpacing":[0,0.38,0.01],"density":[3,42,1],"columns":[1,7,1],"emphasis":[0,1,0.005]}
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
  const host=element('div',root,'view-paired-contributor-rails-around-live-totals')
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
    const images=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(images.has(src))return images.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     images.set(src,picture)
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
    const members=values('members',110),metrics=values('metrics',12),pictures=members.map(load)
    let chosen=-1,locked=-1
    const seek=i=>{chosen=i;request()}
    const btns=metrics.map((m,i)=>{
     const b=element('button',host)
     b.type='button';b.setAttribute('aria-label',m.name+' '+m.value);b.setAttribute('aria-pressed','false')
     on(b,'pointerenter',ev=>{if(ev.pointerType!=='touch')seek(i)})
     on(b,'focus',()=>seek(i));on(b,'blur',()=>seek(locked))
     on(b,'pointerleave',()=>seek(locked))
     on(b,'click',()=>{locked=locked===i?-1:i;btns.forEach((v,j)=>v.setAttribute('aria-pressed',String(j===locked)));seek(locked)})
     return b
    })
    return (w,h)=>{
     rect(0,0,w,h,paper)
     const cols=min(max(1,floor(w/150)),o.columns,metrics.length),rows=ceil(metrics.length/cols)
     const W=w*.933/cols,H=h*.476/rows
     const n=min(o.density,max(1,floor(members.length/2)),max(3,floor(w/24)))
     const step=w*.928/n,side=min(h*.165,step*(1-o.tileGap)),start=w*.036
     const images=min(n,ceil(members.length*.5)),yEdge=h*(.238-o.railSpacing*.38)
     for(let k=0;k<2;k++){
       const y=k?h-yEdge:yEdge
       for(let j=0;j<images;j++){
         const idx=min(members.length-1,2*floor(j*members.length*.5/images)+k),p=members[idx]
         const x=start+(j+.5)*step,active=chosen===-1||chosen===num(p.group)-1
         ctx.globalAlpha=active?1:1-o.emphasis
         if(pictures[idx]?.naturalWidth)crop(pictures[idx],x-side*.5,y-side*.5,side,side,o.cornerRadius*side,'cover',clamp(num(p.x,.5)),clamp(num(p.y,.5)))
         else{
           rect(x-side*.5,y-side*.5,side,side,c(j),o.cornerRadius*side)
           txt(p.name[0],x,y,side*.56,paper)
         }
       }
     }
     ctx.globalAlpha=1
     for(let i=0;i<metrics.length;i++){
        const j=floor(i/cols),numRow=min(cols,metrics.length-j*cols)
        const X=w*.5+(i%cols+.5-numRow/2)*W,Y=h*.5+(j+.5-rows*.5)*H
        const size=min(W*.252,H*.445),tone=i===chosen?c(i):o.ink
        txt(metrics[i].value,X,Y-size*.14,size,tone,490,'center',W*.87,face,-.051)
        txt(metrics[i].name,X,Y+size*.625,min(H*.288,max(10.5,size*.343)),tone,475,'center',W*.869)
        Object.assign(btns[i].style,{left:X-W*.5+'px',top:Y-H*.45+'px',width:W+'px',height:H*.9+'px'})
     }
    }
  }
}
