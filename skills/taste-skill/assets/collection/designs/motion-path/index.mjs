// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Late train",
      "src": "media/scroll/express.webp",
      "facing": "fixed",
      "level": false,
      "pivotX": 0.5,
      "pivotY": 0.5,
      "size": 1,
      "delay": 0.02
    },
    {
      "name": "Crossing",
      "src": "media/scroll/movement.webp",
      "facing": "fixed",
      "level": false,
      "pivotX": 0.5,
      "pivotY": 0.5,
      "size": 0.9,
      "delay": 0.186
    },
    {
      "name": "Afterglow",
      "src": "media/scroll/tracks.webp",
      "facing": "fixed",
      "level": false,
      "pivotX": 0.5,
      "pivotY": 0.5,
      "size": 0.84,
      "delay": 0.354
    },
    {
      "name": "Midnight",
      "src": "media/scroll/avenue.webp",
      "facing": "fixed",
      "level": false,
      "pivotX": 0.5,
      "pivotY": 0.5,
      "size": 0.88,
      "delay": 0.521
    },
    {
      "name": "Late arrivals",
      "src": "media/scroll/station.webp",
      "facing": "fixed",
      "level": false,
      "pivotX": 0.5,
      "pivotY": 0.5,
      "size": 1,
      "delay": 0.69
    },
    {
      "name": "Moonrise",
      "src": "media/scroll/city.webp",
      "facing": "fixed",
      "level": false,
      "pivotX": 0.5,
      "pivotY": 0.5,
      "size": 1,
      "delay": 0.856
    }
  ],
  "route": "0,66 12,24 45,3 81,6 100,34 85,79 58,97 18,94",
  "closed": true,
  "curve": 1.13,
  "progress": 0.641,
  "autoplay": false,
  "duration": 14,
  "reverse": false,
  "repeat": true,
  "backdropImage": "",
  "showBackdrop": false,
  "backdropX": 0.5,
  "backdropY": 0.24,
  "shade": 0.33,
  "centerImage": "media/turntable/camera-detail-04.webp",
  "centerName": "Film camera",
  "showCenter": true,
  "centerX": 0.5,
  "centerY": 0.49,
  "centerScale": 0.83,
  "coverUntil": 0.52,
  "subjectScale": 0.345,
  "depth": 0.19,
  "padding": 0.024,
  "stroke": 1.55,
  "dash": 3,
  "shadow": 0.17,
  "paper": "#f5f2e9",
  "ink": "#171818",
  "accent": "#bf3925",
  "rail": "#403730",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "label": "Photo path",
  "editLabel": "Edit path",
  "doneLabel": "Done",
  "allowEditing": true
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"curve":[0,1.3,0.01],"progress":[0,1,0.001],"duration":[2,120,0.25],"backdropX":[0,1,0.01],"backdropY":[0,1,0.01],"shade":[0,1,0.01],"centerX":[0,1,0.01],"centerY":[0,1,0.01],"centerScale":[0.1,1,0.01],"coverUntil":[0,1,0.001],"subjectScale":[0.04,0.47,0.001],"depth":[0,0.64,0.01],"padding":[0,0.18,0.005],"stroke":[0,8,0.1],"dash":[0,15,0.1],"shadow":[0,1,0.01]}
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
  const host=element('div',root,'view-motion-path')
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
    const values=(key,n,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const word=(s,d='')=>typeof s==='string'&&s.trim()||d
    const num=(n,f=0)=>Number.isFinite(Number(n))?Number(n):f
    const px=v=>v+'px',offset=v=>round(v*1000)/1000
    const name=word(o.label,defaults.label)
    host.setAttribute('role','region');host.setAttribute('aria-label',name)
    host.style.backgroundColor=o.paper;host.style.color=o.ink
    host.style.fontFamily=word(o.font,defaults.font)
    host.style.setProperty('--mono',word(o.captionFont,defaults.captionFont))
    host.style.setProperty('--ink',o.ink);host.style.setProperty('--paper',o.paper);host.style.setProperty('--accent',o.accent)
    const scene=element('div',host,'route-stage')
    const bar=element('div',host,'transport')
    const button=(parent,cls,label)=>{
     const b=element('button',parent,cls)
     b.type='button';b.setAttribute('aria-label',label);b.title=label
     return b
    }
    const play=button(bar,'run','Play')
    const scrub=element('input',bar,'scrub')
    scrub.type='range';scrub.min='0';scrub.max='1000';scrub.step='1'
    scrub.setAttribute('aria-label',name+' progress')
    const percent=element('span',bar,'percent')
    percent.setAttribute('aria-hidden','true')
    const edit=button(bar,'edit',word(o.editLabel,defaults.editLabel))
    edit.hidden=!o.allowEditing;edit.textContent=edit.title
    const active=element('div',scene,'control-points')
    const panel=element('div',host,'path-tools')
    panel.hidden=true;active.hidden=true
    const add=button(panel,'add','Insert point'),remove=button(panel,'remove','Remove point')
    add.textContent='+';remove.textContent='−'
    const reset=button(panel,'reset','Reset path');reset.textContent='Reset'
    const field=element('input',panel,'coordinates')
    field.type='text';field.spellcheck=false;field.setAttribute('aria-label','Route coordinates')
    const copy=button(panel,'copy','Copy route');copy.textContent='Copy'
    const done=button(panel,'done',word(o.doneLabel,defaults.doneLabel));done.textContent=done.title
    const notice=element('span',host,'notice')
    notice.setAttribute('role','status');notice.setAttribute('aria-atomic','true')
    let progress=o.progress,playing=!!(o.autoplay&&!reduced),editing=false,drag=null,changed=true
    let lastW=0,lastH=0,frameH=0,box={},path=[],length=0
    let loaded=0,pending=0,wasReduced=reduced
    function load(src){
     if(!word(src))return null
     const img=new win.Image()
     pending++
     host.setAttribute('aria-busy','true')
     const ready=()=>{
       if(++loaded===pending)host.removeAttribute('aria-busy')
       changed=true;request()
     }
     on(img,'load',ready);on(img,'error',ready)
     dispose(()=>img.removeAttribute('src'))
     img.src=src
     return img
    }
    const background=o.showBackdrop?load(o.backdropImage):null
    const center=o.showCenter?load(o.centerImage):null
    const subjects=values('items',12,1).map((item,i)=>({
     name:word(item?.name,String(i+1)),image:load(item?.src),facing:word(item?.facing,'fixed'),level:!!item?.level,
     px:clamp(num(item?.pivotX,.5)),py:clamp(num(item?.pivotY,.5)),
     scale:clamp(num(item?.size,1),.18,2.4),delay:i?clamp(num(item?.delay,i*.16)):0
    }))
    const usable=img=>img?.complete&&img.naturalWidth>0
    description([name,...subjects.map(s=>s.name),o.showCenter?word(o.centerName):''].filter(Boolean).join(', '))
    const emit=(event,detail)=>host.dispatchEvent(new win.CustomEvent(event,{bubbles:true,detail}))
    function updatePlay(){
     const label=playing?'Pause':'Play'
     play.setAttribute('aria-label',label);play.title=label;play.classList.toggle('running',playing)
    }
    function move(value,signal=true){
     progress=clamp(value)
     const n=round(progress*1000)
     scrub.value=String(n)
     scrub.style.setProperty('--fill',n/10+'%')
     percent.textContent=round(n/10)+'%'
     scrub.setAttribute('aria-valuetext',n/10+'%')
     if(signal)emit('progresschange',{progress,playing})
    }
    function pause(){
     playing=false;updatePlay()
    }
    function toggle(){
     if(playing)pause()
     else{
       if(o.reverse&&progress<=0||!o.reverse&&progress>=1)move(o.reverse?1:0,false)
       playing=true;updatePlay()
     }
     request()
    }
    on(play,'click',toggle)
    on(scrub,'pointerdown',pause)
    on(scrub,'input',()=>{pause();move(scrub.valueAsNumber/1000);request()})
    on(scrub,'keydown',e=>{
     if(e.key===' '){e.preventDefault();toggle();return}
     if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','PageUp','PageDown'].includes(e.key))return
     e.preventDefault();pause()
     const inc=(e.shiftKey||e.key.startsWith('Page')) ? .1 : .01
     move(progress+inc*(['ArrowLeft','ArrowDown','PageDown'].includes(e.key)?-1:1))
     request()
    })
    updatePlay();move(progress,false)
    // Waypoints are percentages of a common safe rectangle. Fit rotated image bounds first.
    const parse=s=>{
     const pairs=word(s).trim().split(/\s+/)
     if(pairs.length<2||pairs.length>48)return null
     const v=[]
     for(const pair of pairs){
       const xy=pair.split(',')
       if(xy.length!==2||xy.some(k=>!k.trim()||!Number.isFinite(+k)||+k<0||+k>100))return null
       v.push({x:+xy[0]/100,y:+xy[1]/100})
     }
     return v
    }
    const serialize=pts=>pts.map(p=>offset(p.x*100)+','+offset(p.y*100)).join(' ')
    const original=parse(o.route)||parse(defaults.route)
    let points=original.map(p=>({...p})),looped=o.closed&&points.length>=3,chosen=0
    function geometry(W,H){
     changed=false;lastW=W;lastH=H
     const footer=clamp(H*.144,48,76)
     host.style.setProperty('--foot',px(footer))
     host.style.setProperty('--unit',px(clamp(min(W/54,H/28),12,19)))
     host.classList.toggle('dense',W<480)
     frameH=H-footer
     const unit=min(W,frameH),safe=unit*o.padding
     const size=unit*o.subjectScale
     let maxRadius=14
     for(const s of subjects){
       const ratio=usable(s.image)?s.image.naturalWidth/s.image.naturalHeight:1
       const span=min(unit*.46,size*s.scale)
       s.w=span*min(1,ratio);s.h=span*min(1,1/ratio)
       s.radius=hypot(s.w*max(s.px,1-s.px),s.h*max(s.py,1-s.py))
       if(s.radius>unit*.34){
         const fit=unit*.34/s.radius
         s.w*=fit;s.h*=fit;s.radius*=fit
       }
       maxRadius=max(maxRadius,s.radius)
     }
     const margin=min(unit*.37,max(maxRadius+safe,19))
     box={x:margin,y:margin,w:max(1,W-margin*2),h:max(1,frameH-margin*2),unit}
     sample()
    }
    function place(p){
     return [box.x+box.w*p.x,box.y+box.h*p.y]
    }
    function normalized(x,y){
     return {x:clamp((x-box.x)/box.w),y:clamp((y-box.y)/box.h)}
    }
    // Smooth the corners, bound the spline and accumulate actual pixel distances once per edit.
    function sample(){
     looped=o.closed&&points.length>=3
     path=[];length=0
     const n=points.length,get=i=>points[looped?mod(i,n):clamp(i,0,n-1)]
     const append=(x,y,j)=>{
       const [u,v]=place({x:clamp(x),y:clamp(y)}),last=path.at(-1)
       if(last)length+=hypot(u-last.x,v-last.y)
       path.push({x:u,y:v,d:length,j})
     }
     for(let j=0;j<n-(looped?0:1);j++){
       const a=get(j-1),b=get(j),c=get(j+1),d=get(j+2)
       const steps=clamp(ceil(hypot((c.x-b.x)*box.w,(c.y-b.y)*box.h)/5),16,120)
       for(let i=0;i<steps;i++){
         const t=i/steps,t2=t*t,t3=t2*t
         const f=k=>lerp(b[k],c[k],3*t2-2*t3)+o.curve*.5*((t3-2*t2+t)*(c[k]-a[k])+(t3-t2)*(d[k]-b[k]))
         append(f('x'),f('y'),j)
       }
     }
     const end=get(looped?0:n-1)
     append(end.x,end.y,n-1)
    }
    function atRoute(t){
     if(!length)return path[0]
     const d=clamp(t)*length
     let lo=0,hi=path.length-1
     while(hi>lo+1){const mid=(lo+hi)>>1;if(path[mid].d>d)hi=mid;else lo=mid}
     const a=path[lo],b=path[hi],u=(d-a.d)/max(.0001,b.d-a.d)
     return {x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u),d,j:a.j}
    }
    function nearest(x,y,bias=false){
     let best=Infinity,match={t:0,j:0,d:0}
     for(let i=1;i<path.length;i++){
       const a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y
       const u=clamp(((x-a.x)*dx+(y-a.y)*dy)/max(.0001,dx*dx+dy*dy))
       const t=lerp(a.d,b.d,u)/max(1,length)
       const d=hypot(lerp(a.x,b.x,u)-x,lerp(a.y,b.y,u)-y)
       const delta=abs(t-progress),jump=looped?min(delta,1-delta):delta
       const score=d+(bias?min(1,jump*4)*10:0)
       if(score<best){best=score;match={t,j:a.j,d}}
     }
     return match
    }
    const tangent=t=>{
     const dt=min(.018,5/max(1,length))
     const a=atRoute(looped?mod(t-dt,1):t-dt),b=atRoute(looped?mod(t+dt,1):t+dt)
     return atan2(b.y-a.y,b.x-a.x)+(o.reverse?PI:0)
    }
    let handles=[]
    function report(){
     const route=serialize(points)
     copy.textContent='Copy';field.value=route
     field.removeAttribute('aria-invalid');field.setCustomValidity('')
     emit('pathchange',{route,points:points.map(p=>({...p}))})
    }
    function mark(i,focus=false){
     chosen=clamp(i,0,points.length-1)
     handles.forEach((b,j)=>{
       b.setAttribute('aria-pressed',String(j===chosen))
       b.hidden=j>=points.length||!editing
       if(!b.hidden){
         const [x,y]=place(points[j])
         b.style.left=px(x);b.style.top=px(y)
         b.setAttribute('aria-label','Point '+(j+1)+', '+serialize([points[j]]))
       }
     })
     add.disabled=points.length>=48
     remove.disabled=points.length<=(o.closed?3:2)
     if(focus)handles[chosen].focus({preventScroll:true})
    }
    function setPoint(i,p){
     points[i]=p;sample();mark(i)
     copy.textContent='Copy';field.value=serialize(points)
     request()
    }
    function restoreField(){
     copy.textContent='Copy';field.value=serialize(points)
     field.removeAttribute('aria-invalid');field.setCustomValidity('')
    }
    function apply(){
     const v=parse(field.value)
     if(!v){
       field.setAttribute('aria-invalid','true')
       field.setCustomValidity('Use 2 to 48 pairs between 0 and 100, such as 0,30 50,80 100,40.')
       field.reportValidity();return false
     }
     points=v;sample();mark(chosen);report();request()
     return true
    }
    function insert(i=chosen,p){
     if(points.length>=48)return
     if(!looped&&i===points.length-1)i--
     const a=points[i],b=points[mod(i+1,points.length)]
     points.splice(i+1,0,p||{x:(a.x+b.x)/2,y:(a.y+b.y)/2})
     sample();mark(i+1,true);report();request()
    }
    function erase(){
     if(remove.disabled)return
     points.splice(chosen,1)
     sample();mark(chosen,true);report();request()
    }
    function showEditor(value){
     if(editing===value)return
     if(!value&&field.value!==serialize(points)&&!apply()){field.focus();return}
     drag=null;pause();editing=value
     active.hidden=panel.hidden=!editing;bar.hidden=editing
     scene.classList.toggle('editing',editing)
     if(editing&&!handles.length){
       handles=range(48,i=>{
         const h=button(active,'knot','Point '+(i+1))
         h.dataset.knot=String(i)
         h.textContent=String(i+1)
         on(h,'click',()=>mark(i))
         return h
       })
     }
     restoreField();mark(chosen,editing)
     if(!editing)edit.focus({preventScroll:true})
     request()
    }
    on(edit,'click',()=>showEditor(true));on(done,'click',()=>showEditor(false))
    on(add,'click',()=>insert());on(remove,'click',erase)
    on(reset,'click',()=>{points=original.map(p=>({...p}));sample();mark(0);report();request()})
    on(field,'change',apply)
    on(field,'input',()=>{field.setCustomValidity('');field.removeAttribute('aria-invalid');copy.textContent='Copy'})
    on(field,'focus',()=>field.select())
    on(copy,'click',async()=>{
     if(field.value!==serialize(points)&&!apply()){field.focus();return}
     const route=field.value
     field.focus();field.select()
     try{
       await win.navigator.clipboard.writeText(route)
       if(alive&&editing&&field.value===route){copy.textContent='Copied';notice.textContent='Route copied'}
     }catch{if(alive&&editing&&field.value===route){notice.textContent='Route selected. Use the copy command.';copy.textContent='Selected'}}
    })
    on(host,'keydown',e=>{
     if(!editing||e.altKey||e.ctrlKey||e.metaKey)return
     if(e.key==='Escape'){
       e.preventDefault();restoreField();showEditor(false);return
     }
     if(e.target===field&&e.key==='Enter'){e.preventDefault();apply();return}
     if(!e.target.matches('.knot'))return
     const i=+e.target.dataset.knot
     const step=e.shiftKey ? .05 : .005,p=points[i]
     const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
     if(dir){
       e.preventDefault()
       setPoint(i,{x:clamp(p.x+dir[0]*step),y:clamp(p.y+dir[1]*step)});report()
     }else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();mark(i);erase()}
     else if(e.key==='Insert'){e.preventDefault();insert(i)}
     else if(['Home','End','PageUp','PageDown'].includes(e.key)){
       e.preventDefault();mark(e.key==='Home'?0:e.key==='End'?points.length-1:e.key==='PageUp'?i-1:i+1,true)
     }
    })
    on(active,'focusin',e=>{if(e.target.matches('.knot'))mark(+e.target.dataset.knot)})
    on(scene,'pointerdown',e=>{
     if(!e.isPrimary||e.button!==0||drag)return
     const [x,y]=point(e)
     if(editing){
       const h=e.target.closest('.knot')
       if(!h)return
       const i=+h.dataset.knot
       mark(i,true)
       const [u,v]=place(points[i])
       drag={id:e.pointerId,i,dx:x-u,dy:y-v,origin:{...points[i]}}
     }else{
       const nearestPt=nearest(x,y)
       const a=atRoute(progress)
       if(nearestPt.d>max(25,subjects[0].radius)&&hypot(x-a.x,y-a.y)>max(25,subjects[0].radius))return
       drag={id:e.pointerId,start:progress}
       pause();move(nearestPt.t);request()
     }
     if(alive)scene.setPointerCapture(e.pointerId)
    })
    on(scene,'pointermove',e=>{
     if(drag?.id!==e.pointerId)return
     const [x,y]=point(e)
     if(editing)setPoint(drag.i,normalized(x-drag.dx,y-drag.dy))
     else{move(nearest(x,y,true).t);request()}
    })
    function release(e){
     if(drag?.id!==e.pointerId)return
     const d=drag;drag=null
     if(e.type==='pointerup'){
       if(editing)report()
       return
     }
     if(editing)setPoint(d.i,d.origin)
     else{move(d.start);request()}
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])on(scene,type,release)
    on(scene,'dblclick',e=>{
     if(!editing||e.target.closest('.knot'))return
     const [x,y]=point(e),pt=nearest(x,y)
     insert(pt.j,normalized(x,y))
    })
    function backdrop(W,H){
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,W,H)
     if(!usable(background))return
     const scale=max(W/background.naturalWidth,H/background.naturalHeight)
     const ww=background.naturalWidth*scale,hh=background.naturalHeight*scale
     ctx.globalAlpha=1-o.shade
     ctx.drawImage(background,(W-ww)*o.backdropX,(H-hh)*o.backdropY,ww,hh)
     ctx.globalAlpha=1
    }
    function centerpiece(){
     if(!usable(center))return
     const size=box.unit*o.centerScale
     const k=size/max(center.naturalWidth,center.naturalHeight)
     const w=center.naturalWidth*k,h=center.naturalHeight*k
     ctx.save();ctx.globalAlpha=editing?.54:1
     ctx.shadowColor=rgba('#020609',o.shadow);ctx.shadowBlur=size*.09;ctx.shadowOffsetY=size*.04
     ctx.drawImage(center,(lastW-w)*o.centerX,(frameH-h)*o.centerY,w,h)
     ctx.restore()
    }
    function track(from,to,back){
     if(!length||from>=to||!o.stroke&&!editing)return
     const thickness=clamp(box.unit*.0026,.63,1.3)*max(o.stroke,editing?2:0)
     const dash=o.dash*thickness
     const segment=(a,b,done)=>{
       if(a>=b)return
       const first=atRoute(a),last=atRoute(b)
       ctx.save();ctx.beginPath()
       ctx.moveTo(first.x,first.y)
       for(const p of path)if(p.d>first.d&&p.d<last.d)ctx.lineTo(p.x,p.y)
       ctx.lineTo(last.x,last.y)
       ctx.lineCap=ctx.lineJoin='round'
       ctx.lineWidth=thickness
       ctx.globalAlpha=(back?.72:1)*(done?1:.87)
       if(!done&&dash>0){ctx.setLineDash([dash*.84,dash]);ctx.lineDashOffset=first.d}
       ctx.strokeStyle=done?o.accent:o.rail
       ctx.shadowBlur=usable(background)?thickness*2:0;ctx.shadowColor=rgba('#000000',.64);ctx.stroke();ctx.restore()
     }
     segment(from,min(progress,to),true);segment(max(progress,from),to,false)
    }
    const angles={right:0,left:180,up:90,down:-90,'up-right':45,'up-left':135,'down-right':-45,'down-left':-135}
    function travelers(behind,split){
     const shown=[]
     for(const s of subjects){
       let u=progress-s.delay*(o.reverse?-1:1)
       if(looped)u=mod(u,1)
       if(u<0||u>1||(u<split)!==behind)continue
       const p=atRoute(u)
       const size=1-(split>0?o.depth*(1+sin(tau*u))/2:0)
       const angle=Number.isFinite(angles[s.facing])?tangent(u)+angles[s.facing]*rad:0
       const r=size*max(s.w,s.h)*.385
       if(shown.some(q=>hypot(q.x-p.x,q.y-p.y)<q.r+r))continue
       shown.push({...p,r})
       ctx.save()
       ctx.translate(p.x,p.y)
       const mirror=s.level&&cos(angle)<0
       ctx.rotate(mirror?angle+PI:angle)
       if(mirror)ctx.scale(-1,1)
       ctx.globalAlpha=editing?.43:1
       ctx.shadowColor=rgba('#01050A',o.shadow);ctx.shadowBlur=r*.33;ctx.shadowOffsetY=r*.16
       if(usable(s.image))ctx.drawImage(s.image,-s.w*size*s.px,-s.h*size*s.py,s.w*size,s.h*size)
       else{
         circle(ctx,0,0,max(8,r*.4),o.ink)
         circle(ctx,0,0,max(5,r*.28),o.paper)
         circle(ctx,0,0,max(3,r*.16),o.accent)
       }
       ctx.restore()
     }
    }
    return (W,H,t,dt)=>{
     if(reduced!==wasReduced){
       wasReduced=reduced
       if(reduced)pause()
     }
     if(changed||lastW!==W||lastH!==H){
       geometry(W,H)
       if(editing)mark(chosen)
     }
     if(playing&&!editing){
       let p=progress+dt*(o.reverse?-1:1)/o.duration
       if(p>1||p<0){
         if(o.repeat)p=mod(p,1)
         else{p=clamp(p);pause()}
       }
       move(p)
       if(!alive)return
       if(playing)animate()
     }
     backdrop(W,frameH)
     ctx.save()
     ctx.beginPath();ctx.rect(0,0,W,frameH);ctx.clip()
     const split=usable(center)&&!editing?o.coverUntil:0
     if(split){track(0,split,true);travelers(true,split)}
     centerpiece()
     track(split,1,false);travelers(false,split)
     ctx.restore()
    }
  }
}
