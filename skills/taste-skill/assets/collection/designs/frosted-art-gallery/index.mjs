// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "From the garden to the fields",
  "first": 2,
  "wrap": true,
  "items": [
    {
      "name": "Irises",
      "sub": "Vincent van Gogh",
      "text": "Blue flower heads tip over the rim of a white vase.",
      "src": "media/museum/m436528.webp",
      "alt": "Irises, 1890, by Vincent van Gogh",
      "focusX": 0.5,
      "focusY": 0.45
    },
    {
      "name": "Primroses",
      "sub": "Paul Cézanne",
      "text": "A pot of flowers sits among apples and folds of white cloth.",
      "src": "media/museum/m435882.webp",
      "alt": "Still Life with Apples and a Pot of Primroses, about 1890, by Paul Cézanne",
      "focusX": 0.55,
      "focusY": 0.184
    },
    {
      "name": "Sunflowers",
      "sub": "Vincent van Gogh",
      "text": "Two cut flower heads rest against a field of deep blue.",
      "src": "media/museum/m436524.webp",
      "alt": "Sunflowers, 1887, by Vincent van Gogh",
      "focusX": 0.56,
      "focusY": 0.55
    },
    {
      "name": "Wheat field",
      "sub": "Vincent van Gogh",
      "text": "The clouds echo the curves of two cypresses at the edge of a field.",
      "src": "media/museum/m436535.webp",
      "alt": "Wheat Field with Cypresses, 1889, by Vincent van Gogh",
      "focusX": 0.58,
      "focusY": 0.52
    },
    {
      "name": "Harvesters",
      "sub": "Pieter Bruegel the Elder",
      "text": "At the foot of a tree, a small group stops for a meal in the shade.",
      "src": "media/museum/m435809.webp",
      "alt": "The Harvesters, 1565, by Pieter Bruegel the Elder",
      "focusX": 0.67,
      "focusY": 0.823
    }
  ],
  "openLabel": "View painting",
  "backLabel": "Back to notes",
  "previousLabel": "Previous work",
  "nextLabel": "Next work",
  "fit": "Cover",
  "word": "",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#e6eceb",
  "ink": "#18211f",
  "tint": "#f9f8ed",
  "wash": 0.38,
  "opacity": 0.61,
  "blur": 17,
  "weight": 580,
  "scale": 1,
  "spread": 1,
  "turn": 8,
  "corner": 0.061,
  "swipe": 0.19,
  "duration": 0.85,
  "magnification": 1.075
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
  const limits={"scale":[0.75,1.2,0.005],"first":[1,12,1],"wash":[0,0.95,0.01],"opacity":[0.22,1,0.01],"blur":[0,42,0.5],"weight":[350,850,1],"spread":[0.58,1.1,0.005],"turn":[-14,14,0.5],"corner":[0,0.18,0.001],"swipe":[0.06,0.54,0.01],"duration":[0,1.8,0.01],"magnification":[1,2.4,0.005]}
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
  const host=element('div',root,'view-frosted-art-gallery')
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
    const values=(key,n,minSize)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const f=n=>Number.isFinite(n)?clamp(n):.5
    const items=values('items',12,2),count=items.length
    const {txt,rect}=lettering(ctx,o)
    const px=n=>round(n*100)/100+'px'
    const set=(key,v)=>host.style.setProperty('--'+key,v)
    host.setAttribute('role','region')
    host.setAttribute('aria-label',o.label)
    host.setAttribute('aria-roledescription','carousel')
    host.style.color=o.ink;host.style.fontFamily=o.font
    set('mono',o.captionFont);set('weight',o.weight)
    set('opaque',o.tint);set('glass',rgba(o.tint,o.opacity))
    set('shade',rgba(o.ink,.25));set('rule',rgba(o.ink,.2))
    set('filter','blur('+px(o.blur)+')')
    set('magnification',o.fit==='Cover'?o.magnification:1)
    set('hover',o.fit==='Cover'?o.magnification*1.045:1)
    const live=element('div',host,'sr')
    live.setAttribute('aria-live','polite');live.setAttribute('aria-atomic','true')
    const panels=range(4,id=>{
     const node=element('div',host,'pane')
     node.dataset.slot=String(id);node.setAttribute('aria-hidden',String(id!==1))
     const credit=element('div',node,'credit')
     const by=element('span',credit),index=element('span',credit)
     const aperture=element('div',node,'crop'),crop=element('img',aperture)
     crop.draggable=false;crop.style.objectFit=o.fit.toLowerCase();crop.alt=''
     const notes=element('div',node,'notes')
     const title=element('div',notes,'title'),body=element('div',notes,'body')
     title.setAttribute('role','heading');title.setAttribute('aria-level','3')
     return {node,by,index,crop,notes,title,body,id,key:-1}
    })
    const whole=element('img',host,'whole')
    whole.draggable=false;whole.hidden=true
    const rail=element('div',host,'rail')
    function control(name,label){
     const el=element('button',rail,name)
     el.type='button';el.setAttribute('aria-label',label)
     return el
    }
    const prev=control('arrow prev',o.previousLabel)
    const toggle=control('toggle',o.openLabel)
    const next=control('arrow next',o.nextLabel)
    let current=clamp(o.first-1,0,count-1),turn=null,open=false,reveal=0,box=null
    let drag=null,dx=0,recoil=0,hover=0,lean=0,blocked=false
    const media=items.map((s,i)=>{
     const img=element('img')
     const record={img,state:s.src?0:-1}
     if(s.src){
       if(/^https?:\/\//i.test(s.src))img.crossOrigin='anonymous'
       img.decoding='async'
       on(img,'load',()=>{record.state=1;request()})
       on(img,'error',()=>{record.state=-1;if(i===current)open=false;request()})
       img.src=s.src
     }
     return record
    })
    dispose(()=>{
     for(const {img} of media)img.removeAttribute('src')
     for(const {crop} of panels)crop.removeAttribute('src')
     whole.removeAttribute('src')
    })
    for(const [weight,font] of [[o.weight,o.font],[500,o.captionFont],[435,o.font]]){
     try{doc.fonts?.load(weight+' 16px '+font).then(request,()=>{})}catch{}
    }
    const normalize=n=>o.wrap?mod(n,count):clamp(n,0,count-1)
    const digits=n=>String(n).padStart(2,'0')
    function announce(){
     const {name,alt}=items[current]
     live.textContent=(current+1)+' / '+count+' · '+(open&&alt?alt:name)
     const focused=doc.activeElement
     prev.disabled=!o.wrap&&current===0
     next.disabled=!o.wrap&&current===count-1
     if(focused===prev&&prev.disabled)next.focus({preventScroll:true})
     if(focused===next&&next.disabled)prev.focus({preventScroll:true})
    }
    announce()
    function select(n,dir=Math.sign(n-current)){
     const to=normalize(n)
     if(to===current)return
     turn=!reduced&&o.duration?{from:current,to,dir,time:0}:null
     current=to;hover=0
     if(media[current].state<0)open=false
     announce();request()
     host.dispatchEvent(new win.CustomEvent('workchange',{bubbles:true,detail:{index:to,name:items[to].name}}))
    }
    function inspect(value){
     if(value&&media[current].state!==1)return
     open=value;hover=0;turn=null
     announce();request()
    }
    on(prev,'click',()=>select(current-1))
    on(next,'click',()=>select(current+1))
    on(toggle,'click',()=>inspect(!open))
    on(host,'keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey)return
     if(e.key==='ArrowRight')select(current+1)
     else if(e.key==='ArrowLeft')select(current-1)
     else if(e.key==='Home')select(0)
     else if(e.key==='End')select(count-1)
     else if(e.key==='Escape'&&open)inspect(false)
     else return
     e.preventDefault()
    })
    on(host,'pointerdown',e=>{
     blocked=false
     if(e.button||!e.isPrimary||e.target.closest('button'))return
     if(e.pointerType==='mouse'&&e.target.closest('.pane[aria-hidden=false] .notes'))return
     const [x,y]=point(e)
     drag={x,y,id:e.pointerId,target:e.target}
    })
    on(host,'pointermove',e=>{
     if(!e.isPrimary)return
     if(e.pointerType==='mouse'){
       const k=e.target.closest('.pane')?.dataset.slot
       const aim=k==='0'?-1:k==='2'?1:0
       if(hover!==aim){hover=aim;request()}
     }
     if(drag?.id!==e.pointerId)return
     const [x,y]=point(e)
     if(abs(x-drag.x)<8||abs(x-drag.x)<abs(y-drag.y))return
     blocked=true
     if(!host.hasPointerCapture(e.pointerId))host.setPointerCapture(e.pointerId)
     dx=x-drag.x;request()
    })
    function stop(){
     drag=null;dx=0;request()
    }
    on(host,'pointerleave',()=>{hover=0;if(!blocked)stop();else request()})
    on(host,'pointerup',e=>{
     if(drag?.id!==e.pointerId)return
     const [x,y]=point(e),delta=drag.x-x
     if(abs(delta)>min(w*.32,box.W*o.swipe)&&abs(delta)>abs(y-drag.y)){
       blocked=true;select(current+Math.sign(delta))
     }else if(!blocked&&e.pointerType==='touch'&&hypot(delta,y-drag.y)<9){
       blocked=true;activate(drag.target)
     }
     stop()
    })
    on(host,'pointercancel',stop)
    on(host,'lostpointercapture',e=>{if(e.target===host)stop()})
    function activate(target){
     if(target===whole){inspect(false);return}
     const el=target.closest('.pane')
     if(!el||turn||open)return
     const side=Number(el.dataset.slot)-1
     if(side===-1||side===1)select(current+side)
     else if(side===0&&!target.closest('.notes'))inspect(true)
    }
    on(host,'click',e=>{if(!blocked&&!e.target.closest('button'))activate(e.target)})
    function assign(panel,key){
     const {node,by,index,crop,notes,title,body}=panel
     if(key<0){node.hidden=true;return}
     node.hidden=false
     const s=items[key]
     if(panel.key!==key){
       panel.key=key
       by.textContent=s.sub||''
       index.textContent=digits(key+1)+' / '+digits(count)
       title.textContent=s.name;body.textContent=s.text
       crop.alt=s.alt||s.name
       crop.style.objectPosition=(100*f(s.focusX))+'% '+(100*f(s.focusY))+'%'
       if(s.src)crop.src=s.src
       else crop.removeAttribute('src')
       notes.scrollTop=0
     }
     crop.parentNode.hidden=media[key].state<0
    }
    function layout(){
     const slim=w<798||h<316||w<h*1.08
     host.classList.toggle('compact',slim)
     const W=round(slim?min(w*clamp(.827*o.scale,.745,.91),526):min(w*.291,h*.56)*min(o.scale,1.055))
     const H=round(slim?min(h*.912,W*1.64):min(h*.78,W*1.49))
     const pad=round(clamp(min(W*.061,H*.046),10,31))
     const gap=round(clamp(H*.034,6,24))
     const nav=round(clamp(H*.126,45,68))
     const title=round(clamp(min(W*.113,H*.083),22,56))
     const body=clamp(min(W*.053,H*.0375),14,23)
     const small=round(clamp(min(W*.036,H*.026),10,15))
     const pic=round(min(H*.53,max(29,H-pad-nav-gap*3.85-title*1.3-small*1.22-body*(slim&&W>385?2.77:4.06)-4)))
     const degree=slim?o.turn*.31:o.turn
     const reach=slim?min(W*.107,(w-W)*.406):min(W*o.spread,(w-W*cos(degree*rad)-H*abs(sin(degree*rad)))*.47)
     const radius=min(W,H)*o.corner
     for(const [k,v] of Object.entries({pw:W,ph:H,pad,space:gap,nav,title,body,small,pic,round:radius,inset:max(0,radius-pad*.44),foot:nav+gap,button:clamp(body,14,18)}))set(k,px(v))
     return {w,h,W,H,pad,nav,reach,degree,slim}
    }
    function ground(key,alpha){
     const {img,state}=media[key]
     if(state!==1)return
     const s=items[key],z=1.085*max(w/img.naturalWidth,h/img.naturalHeight)
     const a=img.naturalWidth*z,b=img.naturalHeight*z
     ctx.globalAlpha=alpha
     ctx.drawImage(img,(w-a)*clamp(f(s.focusX),.065,.935),(h-b)*clamp(f(s.focusY),.065,.935),a,b)
     ctx.globalAlpha=1
    }
    function position(panel,x,y,angle,z,scale,opacity){
     const el=panel.node
     el.style.zIndex=z
     el.style.transform='translate('+px(x-box.W/2)+','+px(y-box.H/2)+') rotate('+angle+'deg) scale('+scale+')'
     el.style.opacity=opacity
    }
    return (w,h,t,dt,ratio)=>{
     if(box?.w!==w||box?.h!==h)box=layout()
     const {W,H,pad,nav,reach,degree,slim}=box
     const direct=reduced||o.duration===0
     if(direct)turn=null
     if(turn){
       turn.time+=dt/o.duration
       if(turn.time>=1)turn=null
       else animate()
     }
     const k=turn?.time??1
     const departing=turn&&!open&&reveal===0
     const gather=departing?1-smooth(0,.353,k)+smooth(.618,1,k):1
     const rising=departing?smooth(.29,.782,k):0
     const source=departing&&k<.32?turn.from:current
     const changing=turn?smooth(.1,.74,k):1
     const amount=direct?1:1-exp(-max(.012,dt)*16)
     recoil=direct?0:lerp(recoil,clamp(dx/W,-.65,.65),amount)
     lean=direct?0:lerp(lean,hover,amount)
     reveal=direct?Number(open):clamp(reveal+(open?1:-1)*dt/max(.2,o.duration*.48))
     const zoom=smooth(0,1,reveal)
     if(!direct&&(reveal!==Number(open)||abs(recoil-clamp(dx/W,-.65,.65))>.0005||abs(lean-hover)>.003))animate()
     rect(0,0,w,h,o.paper)
     if(turn)ground(turn.from,1)
     ground(current,changing)
     rect(0,0,w,h,rgba(o.paper,o.wash))
     if(o.word)txt(o.word,w/2,h/2,min(h*.83,w*.55),o.ink,o.weight,'center',w*1.12,o.font,-.07)
     if(zoom)rect(0,0,w,h,rgba(o.ink,.84*zoom))
     const only=count===2||!o.wrap
     const left=only&&source===0?-1:mod(source-1,count)
     const right=only&&source===count-1?-1:mod(source+1,count)
     const shift=slim?0:(right<0?.45:left<0?-.45:0)*reach*gather
     const keys=[left,source,right]
     for(let j=0;j<3;j++){
       const panel=panels[j],side=j-1,key=keys[j]
       if(key<0||zoom===1){panel.node.hidden=true;continue}
       assign(panel,key)
       const fanned=side?gather:0
       const over=side?max(0,lean*side)*gather:0
       const x=side*lerp(5,reach,gather)+shift+recoil*W*.225
       const y=H*((slim?0:.044)*fanned-(slim?.009:.029)*over+zoom*.128+.028*(1-gather))
       const a=side*lerp(1.05,degree,gather)+recoil*3
       const scale=(side?1-(slim?.082:.022)*fanned+.013*over:1)-.15*zoom
       const alpha=(1-zoom)*(side?1-(slim?.07:.01)*gather:1)
       position(panel,x,y,a,side?2:4,scale,alpha)
     }
     const ghost=panels[3]
     if(departing&&k>=.32&&k<.795){
       assign(ghost,turn.from)
       position(ghost,-turn.dir*rising*W*.088,-rising*(h+H)*.55+.028*H,turn.dir*rising*4,5,1,1-smooth(.57,.775,k))
     }else ghost.node.hidden=true
     const card=panels[1]
     card.node.style.cursor=media[source].state===1?'zoom-in':'default'
     if(!card.node.hidden){
       const scroll=card.notes.scrollHeight>card.notes.clientHeight+1
       card.notes.tabIndex=scroll?0:-1
     }
     if(zoom>0&&media[current].state===1){
       const s=items[current]
       if(whole.dataset.key!==String(current)){
         whole.dataset.key=String(current)
         whole.src=s.src;whole.alt=s.alt||s.name
       }
       whole.hidden=false
       whole.style.width=px(w*.952)
       whole.style.height=px(max(1,h-nav-36))
       whole.style.top=px((h-nav-14)/2)
       whole.style.transform='translate(calc(-50% + '+px(recoil*W*.19)+'),-50%) scale('+(.9+.1*zoom)+')'
       whole.style.opacity=zoom*(turn?1-.3*sin(k*PI):1)
     }else whole.hidden=true
     const width=lerp(W-2*pad,min(w-36,312),zoom)
     rail.classList.toggle('open',zoom>.51)
     rail.style.width=px(width)
     rail.style.transform='translate('+px((shift+recoil*W*.225)*(1-zoom)-width/2)+','+px(lerp(H/2-nav-2,h/2-nav-11,zoom))+')'
     rail.style.opacity=departing?gather:1
     toggle.hidden=media[current].state<0
     toggle.disabled=media[current].state!==1
     const label=open?o.backLabel:o.openLabel
     if(toggle.textContent!==label){toggle.textContent=label;toggle.setAttribute('aria-label',label)}
     toggle.setAttribute('aria-pressed',String(open))
    }
  }
}
