// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f3f1ea",
  "ink": "#24211d",
  "colors": [
    "#df5016",
    "#dfded7",
    "#4c575c"
  ],
  "weight": 1.55,
  "elbow": 0.55,
  "showNames": true,
  "focus": 2,
  "activeOnly": false,
  "configurations": [
    {
      "name": "Field recording",
      "wires": "1-2,2-3",
      "devices": [
        {
          "shape": "mic",
          "name": "Condenser",
          "src": "",
          "inY": 0,
          "outY": 0
        },
        {
          "shape": "rec",
          "name": "Recorder",
          "src": "",
          "inY": 0,
          "outY": 0
        },
        {
          "shape": "cans",
          "name": "Phones",
          "src": "",
          "inY": 0,
          "outY": 0
        }
      ]
    },
    {
      "name": "Post production",
      "wires": "1-2,2-3,3-4",
      "devices": [
        {
          "shape": "rec",
          "name": "Recorder",
          "src": "",
          "inY": 0,
          "outY": 0
        },
        {
          "shape": "keys",
          "name": "Controller",
          "src": "",
          "inY": 0,
          "outY": 0
        },
        {
          "shape": "laptop",
          "name": "Editor",
          "src": "",
          "inY": 0,
          "outY": 0
        },
        {
          "shape": "box",
          "name": "Monitor",
          "src": "",
          "inY": 0,
          "outY": 0
        }
      ]
    },
    {
      "name": "Live room",
      "wires": "1-2,2-3,2-4",
      "devices": [
        {
          "shape": "keys",
          "name": "Keyboard",
          "src": "",
          "inY": 0,
          "outY": 0
        },
        {
          "shape": "deck",
          "name": "Console",
          "src": "",
          "inY": 0,
          "outY": 0
        },
        {
          "shape": "rec",
          "name": "Capture",
          "src": "",
          "inY": 0,
          "outY": 0
        },
        {
          "shape": "box",
          "name": "Monitor",
          "src": "",
          "inY": 0,
          "outY": 0
        }
      ]
    },
    {
      "name": "Playback",
      "wires": "1-2,2-3",
      "devices": [
        {
          "shape": "laptop",
          "name": "Library",
          "src": "",
          "inY": 0,
          "outY": 0
        },
        {
          "shape": "deck",
          "name": "Console",
          "src": "",
          "inY": 0,
          "outY": 0
        },
        {
          "shape": "cans",
          "name": "Phones",
          "src": "",
          "inY": 0,
          "outY": 0
        }
      ]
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
function wiring(ctx){
 const tip=(x,y,a,lw,len,tone,closed=false)=>{
   const p=[[x+cos(a+2.56)*len,y+sin(a+2.56)*len],[x,y],[x+cos(a-2.56)*len,y+sin(a-2.56)*len]]
   ctx.beginPath();for(const q of p)ctx.lineTo(...q)
   ctx.lineWidth=lw;ctx.lineJoin='round';ctx.lineCap='round'
   if(closed){ctx.fillStyle=tone;ctx.fill()}else{ctx.strokeStyle=tone;ctx.stroke()}
 }
 const trace=(pts,width,color,{elbow=0,arrow=0,dash=null,phase=0,closed=false}={})=>{
   const p=pts.filter((xy,k)=>!k||hypot(xy[0]-pts[k-1][0],xy[1]-pts[k-1][1])>.001)
   if(p.length<2)return
   ctx.save();ctx.beginPath()
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round'
   ctx.moveTo(...p[0])
   const last=p.at(-1),v=p.at(-2)
   for(let j=1;j<p.length-1;j++){
      const [x,y]=p[j],a=p[j-1],b=p[j+1]
      if(elbow>0)ctx.arcTo(x,y,b[0],b[1],min(elbow,hypot(a[0]-x,a[1]-y)/2,hypot(b[0]-x,b[1]-y)/2))
      else ctx.lineTo(x,y)
   }
   ctx.lineTo(...last)
   if(dash){ctx.setLineDash(dash);ctx.lineDashOffset=-phase}
   ctx.stroke();ctx.restore()
   if(arrow>0)tip(...last,atan2(last[1]-v[1],last[0]-v[0]),width,arrow,color,closed)
 }
 const elbowAt=(p,u)=>{
   const lens=p.slice(1).map(([x,y],i)=>hypot(x-p[i][0],y-p[i][1]))
   const d=lens.reduce((s,x)=>s+x,0)
   let r=d*u
   for(let i=0;i<lens.length;i++){
     if(lens[i]>.001&&r<=lens[i])return p[i].map((x,j)=>lerp(x,p[i+1][j],r/lens[i]))
     r-=lens[i]
   }
   return p.at(-1)
 }
 const cubic=(a,b,c,d,k)=>a.map((v,i)=>v*(1-k)**3+3*b[i]*(1-k)**2*k+3*c[i]*k*k*(1-k)+d[i]*k**3)
 const wire=(p,width,color,arrow=0,dash=null,phase=0)=>{
    ctx.beginPath();ctx.moveTo(...p[0]);ctx.bezierCurveTo(...p[1],...p[2],...p[3])
    ctx.lineWidth=width;ctx.strokeStyle=color
    if(dash){ctx.setLineDash(dash);ctx.lineDashOffset=-phase}
    ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0
    if(arrow)tip(...p[3],atan2(p[3][1]-p[2][1],p[3][0]-p[2][0]),width,arrow,color)
 }
 const weave=(a,b,bend=.53,vertical=false)=>{
    if(vertical)return [a,[a[0],lerp(a[1],b[1],bend)],[b[0],lerp(b[1],a[1],bend)],b]
    return [a,[lerp(a[0],b[0],bend),a[1]],[lerp(b[0],a[0],bend),b[1]],b]
 }
 return {trace,tip,wire,cubic,weave,elbowAt}
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"weight":[0.7,3,0.05],"elbow":[0,1.4,0.01],"focus":[1,6,1]}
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
  const host=element('div',root,'view-connection-recipes-drawn-from-shared-parts')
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
    const {trace,tip,wire,cubic,weave,elbowAt}=wiring(ctx)
    const shapes={mic:38,rec:56,keys:128,deck:98,laptop:112,box:54,cans:94}
    const configs=values('configurations',6).map(row=>{
     const items=(row.devices?.length?row.devices:defaults.configurations[0].devices).slice(0,6).map(d=>({...d,image:load(d.src),width:d.src?80:shapes[d.shape]||80}))
     const cables=String(row.wires||'').split(',').map(d=>d.trim().split('-').map(x=>num(x)-1)).filter(([a,b])=>items[a]&&items[b]&&a!==b)
     return {items,cables,name:row.name}
    })
    const pick=cursor(configs.length,o.focus-1,(x,y)=>floor((y/h-.041)/.918*configs.length),i=>configs[i].name+'. '+configs[i].items.map(t=>t.name).join(', '),{name:'Signal chain'})
    function draw(d,x,y,s,stroke,live){
     ctx.save();ctx.translate(x,y);ctx.scale(s,s)
     const a=o.ink,b=c(1),glow=live?c(0):c(2),u=stroke/s
     const r=(x,y,w,h,curve=1,col=paper,weight=1)=>rect(x,y,w,h,col,curve,a,u*weight)
     const l=(x,y,X,Y,z=1)=>line(x,y,X,Y,a,u*z)
     const dot=(x,y,R,t=paper)=>{circle(ctx,x,y,R,t);arc(x,y,R,0,tau,a,u)}
     const jack=(x,y,t)=>{dot(x,y,5,t||b);circle(ctx,x,y,1.8,a)}
     const bars=(x,y,n,pitch,dy)=>{for(let k=0;k<n;k++)l(x+k*pitch,y,x+k*pitch,y+dy,.56)}
     const switcher=(x,y,z=paper)=>{r(x,y,7.3,7.3,1,z,.66)}
     if(d.image)show(d.image,-40,-40,80,80,'contain')
     else if(d.shape==='mic'){
       r(-5,-1,10,39,2,b);r(-12,-38,24,51,12,b)
       for(let j=0;j<7;j++)l(-7,-28+3.868*j,7,-28+3.868*j,.62)
       r(-18,-12,4,10,1,a);r(14,-12,4,10,1,a)
       trace([[-17,-6],[-17,18],[17,18],[17,-6]],u,a,{elbow:8})
       r(-17,34,34,5,1);circle(ctx,0,6,2.4,glow)
     }else if(d.shape==='rec'){
       r(-28,-32,56,70,4);r(-22,-38,13,6,2,b);r(8,-38,13,6,2,b)
       r(-23,-26,46,16,1,b);for(let i=0;i<2;i++)l(-19,-20+5*i,i?10:17,-20+5*i,.69)
       r(-22,-4,45,21,2);dot(0,6.5,8,glow);circle(ctx,0,6.5,3.8,paper)
       for(let j=0;j<4;j++)switcher(-22+12*j,24,j===3?a:b)
     }else if(d.shape==='keys'){
       r(-64,-30,128,60,4);r(-59,-12,118,36,1)
       for(let i=0;i<14;i++){
          const left=-59+i*8.4286
          if(i)l(left,-12,left,24,.698)
          if(![2,6].includes(i%7))rect(left+5.7,-12,5.47,20,a,.4)
       }
       for(let k=0;k<6;k++)dot(-54+11*k,-21,3.5,k===5?glow:b)
       r(22,-26,35,9,1,b,.84);bars(28,-23,10,2.65,3)
     }else if(d.shape==='laptop'){
        r(-50,-32,100,60,4,b);r(-46,-28,92,51,1);r(-56,28,112,6,2,b)
        l(-41,-20,41,-20,.76)
        for(let i=0;i<38;i++){
           let x=-39+2.123*i,dy=2+abs(sin(i)*cos(.147*i))*17
           line(x,2-dy,x,2+dy,i>=21?a:glow,u*.76)
        }
     }else if(d.shape==='box'){
       r(-27,-39,54,78,2,b);r(-23,-35,46,70,1)
       dot(0,-18,11,b);dot(0,-18,6,a);dot(0,13,18,b);dot(0,13,10,paper);circle(ctx,-16,-28,1.68,glow)
     }else if(d.shape==='cans'){
       arc(0,2,41,PI,2*PI,a,u)
       arc(0,2,36,PI,2*PI,a,u)
       for(const k of [-1,1]){
         r(41*k-6,1,12,25,4,b);r(31*k-6,-6,12,40,4,paper)
         r(22*k-3,-4,6,36,2,k<0?glow:a)
       }
     }else{
       r(-49,-34,98,68,4)
       for(let k=0;k<6;k++){
         const x=-38+15*k
         jack(x,-23,k===4?glow:null);l(x,-11,x,22,.86)
         r(x-5,-8+4*k,10,7,1,k===3?glow:b,.83)
         l(x-3,26,x+3,26,.64)
       }
     }
     ctx.restore()
    }
    return (w,h)=>{
     rect(0,0,w,h,paper)
     const compact=w<642,n=configs.length,H=h*.918/n
     const colWidth=compact?w*.92:w*.721,x0=compact?w*.04:w*.226
     const maxWidth=max(...configs.map(r=>r.items.length))
     const k=min(H/(compact?205:157),colWidth/maxWidth/164)
     const stroke=o.weight*clamp(k,.55,2)
     configs.forEach(({name,items,cables},i)=>{
        const y=h*.041+(i+.546)*H+(compact?H*.075:0),active=i===pick()
        const shade=active?c(0):o.ink
        const fs=min(H*.135,w*(compact?.036:.021))
        const cell=colWidth/maxWidth,slots=items.map((d,j)=>({x:x0+(j+.5)*cell,w:d.width*k*.5,y}))
        ctx.globalAlpha=active||!o.activeOnly?1:.397
        const headY=compact?y-H*.487:y
        cap(String(i+1).padStart(2,'0'),w*.047,headY,fs*.787,shade,'left')
        txt(name,w*(compact?.124:.086),headY,fs,shade,active?633:520,'left',w*(compact?.782:.128))
        let bus=0
        for(let [a,b] of cables){
           const dir=b>a?1:-1,start=slots[a],end=slots[b],x=start.x+start.w*dir,X=end.x-end.w*dir
           const v=y+clamp(num(items[a].outY),-.4,.4)*k*80,V=y+clamp(num(items[b].inY),-.4,.4)*k*80
           const U=x+dir*9*k,Z=X-dir*9*k
           const top=y-(56+9*min(2,bus))*k
           const path=abs(a-b)>1?[[x,v],[U,v],[U,top],[Z,top],[Z,V],[X,V]]:[[x,v],[(x+X)*.5,v],[(x+X)*.5,V],[X,V]]
           trace(path,active?stroke*1.52:stroke,shade,{elbow:o.elbow*k*10})
           for(let [x0,y0] of [[x,v],[X,V]])circle(ctx,x0,y0,k*3.5,shade)
           if(abs(a-b)>1)bus++
        }
        for(let j=0;j<items.length;j++){
           draw(items[j],slots[j].x,y,k,stroke,active)
           if(o.showNames)cap(items[j].name,slots[j].x,y+65*k,min(max(9.5,k*17),cell*.139),o.ink,'center',cell*.891)
        }
        ctx.globalAlpha=1
     })
    }
  }
}
