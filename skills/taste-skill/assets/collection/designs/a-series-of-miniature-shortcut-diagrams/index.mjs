// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "fontWeight": 650,
  "paper": "#f6f5f0",
  "label": "Preview shuttle shortcuts",
  "ink": "#24302f",
  "colors": [
    "#eff2ee",
    "#bdc8c6",
    "#929f9f",
    "#ff6b39",
    "#ffbd5a",
    "#df4d22"
  ],
  "angle": -16,
  "slant": 0.26,
  "tilt": 0.82,
  "depth": 0.3,
  "radius": 0.085,
  "zoom": 1,
  "stroke": 0.84,
  "gap": 0.05,
  "initial": 1,
  "speed": 0.48,
  "items": [
    {
      "key": "J",
      "name": "Shuttle backward",
      "symbol": "reverse",
      "src": ""
    },
    {
      "key": "K",
      "name": "Pause",
      "symbol": "pause",
      "src": ""
    },
    {
      "key": "L",
      "name": "Shuttle forward",
      "symbol": "forward",
      "src": ""
    }
  ],
  "rows": [
    {
      "keys": "Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 Print/2"
    },
    {
      "keys": "~ 1 2 3 4 5 6 7 8 9 0 − = Delete/2"
    },
    {
      "keys": "Tab/1.5 Q W E R T Y U I O P [ ] ‖/1.5"
    },
    {
      "keys": "Caps/1.75 A S D F G H J K L ∶ “ Return/2.25"
    },
    {
      "keys": "Shift/2.25 Z X C V B N M , . ? Shift/2.75"
    },
    {
      "keys": "Ctrl/1.25 Alt/1.25 Cmd/1.5 Space/6.25 Cmd/1.5 Alt/1.25 Ctrl/1.25"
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"angle":[-28,10,0.5],"slant":[0.04,0.4,0.01],"tilt":[0.66,0.94,0.01],"depth":[0.13,0.45,0.01],"radius":[0.03,0.22,0.005],"zoom":[0.69,1.26,0.01],"stroke":[0.49,1.45,0.02],"gap":[0.012,0.12,0.002],"initial":[0,8,1],"fontWeight":[100,900,5]}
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
  const host=element('div',root,'view-a-series-of-miniature-shortcut-diagrams')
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

    const boards=values('items',9).map(v=>({...v,image:load(v.src)})),keys=[]
    for(let [row,v] of values('rows',12).entries()){
     let x=0
     for(let word of String(v.keys||'').trim().split(' ').filter(Boolean).slice(0,40)){
       const [key,d]=word.split('/'),width=clamp(num(d,1),.68,6.7)
       keys.push({key,width,x:x+width/2,y:row+.5});x+=width
     }
    }
    let regions=[]
    const label=i=>boards[i].key+' '+boards[i].name
    const chosen=boards.length===1?()=>0:cursor(boards.length,o.initial,(x,y)=>regions.findIndex(v=>x>=v.x&&y>=v.y&&x<v.x+v.w&&y<v.y+v.h),label,{name:o.label})
    if(boards.length===1)description(o.label||label(0))
    let held=null
    on(root,'shortcut:press',ev=>{
     if(ev.target!==root||boards.length!==1)return
     held=typeof ev.detail?.pressed==='boolean'?ev.detail.pressed:null
     request()
    })
    const depth=boards.map((_,i)=>i===chosen()?1:0)
    function drawKey(x,y,key,active,pressure,stroke){
     const W=key.width-.024,H=.978,u=W/2,v=H/2,d=o.depth*(1-pressure*.72),dx=-d*o.slant,dy=d
     const top=active?c(3):c(0),shadow=active?c(5):c(1),edge=active?mix(c(5),o.ink,.28):c(2)
     ctx.save();ctx.translate(x,y)
     ctx.save();ctx.translate(dx,dy)
     rect(-u,-v,W,H,edge,.077,o.ink,stroke)
     ctx.restore()
     const b=u-.094,h=v-.095
     poly([[-b,-h],[-u+dx,-v+dy],[-u+dx,v+dy],[-b,h]],shadow,o.ink,stroke)
     poly([[b,-h],[u+dx,-v+dy],[u+dx,v+dy],[b,h]],edge,o.ink,stroke)
     poly([[-b,h],[b,h],[u+dx,v+dy],[-u+dx,v+dy]],mix(top,shadow,.48),o.ink,stroke)
     rect(-b,-h,2*b,2*h,top,o.radius,o.ink,stroke)
     ctx.beginPath();ctx.moveTo(-b+o.radius,-h+.03);ctx.lineTo(b-o.radius,-h+.03);ink(rgba('#ffffff',.68),stroke*.97)
     if(key.key!=='Space'){
      const long=key.key.length>1
      txt(key.key,long?-b+.094:0,-h+.17,long?.146:.216,o.ink,o.fontWeight,long?'left':'center',2*b-.145,face,.014)
     }
     if(key.key==='J'||key.key==='F')line(-.08,h-.102,.08,h-.102,edge,.027)
     ctx.restore()
    }
    const shapes={
     reverse:['M-.03 -.43 L-.03 .43 L-.68 0 Z','M.64 -.43 L.64 .43 L-.01 0 Z'],
     forward:['M-.64 -.43 L-.64 .43 L.01 0 Z','M.03 -.43 L.03 .43 L.68 0 Z'],
     pause:['M-.47 -.45 H-.11 V.45 H-.47 Z','M.11 -.45 H.47 V.45 H.11 Z'],
     play:['M-.36 -.5 V.5 L.48 0 Z'],stop:['M-.44 -.44 H.44 V.44 H-.44 Z']
    }
    function symbol(v,x,y,b,stroke){
     ctx.save();ctx.translate(x,y);ctx.scale(b,b)
     if(!show(v.image,-.7,-.5,1.4,1,'contain')){
      let shape=v.symbol==='record'?[null]:(shapes[v.symbol]||shapes.play)
      for(let entry of shape){
       let p=new Path2D(entry||'')
       if(!entry)p.arc(0,0,.43,0,tau)
       for(let j=12;j>=0;j--){
        ctx.save();ctx.translate(j*-.009,j*.01)
        ctx.fillStyle=j?c(5):c(4);ctx.fill(p)
        ctx.lineJoin='round';ctx.lineWidth=stroke*1.1;ctx.strokeStyle=(j===12||j===0)?o.ink:c(5);ctx.stroke(p)
        ctx.restore()
       }
      }
     }
     ctx.restore()
    }
    return(w,h,t,dt,ratio)=>{
     const N=boards.length
     let cols=1,D=0
     for(let k=1;k<=N;k++){
       let step=min(w/(k+(k-1)*o.gap+.09),h/(ceil(N/k)*.88+(ceil(N/k)-1)*o.gap+.09))
       if(step>D){cols=k;D=step}
     }
     rect(0,0,w,h,paper);regions=[]
     let rowCount=ceil(N/cols),HE=D*.88,G=D*o.gap
     for(let [i,v] of boards.entries()){
      let row=floor(i/cols),count=min(N-cols*row,cols)
      const X=(w-(D+G)*count+G)*.5+(i%cols)*(D+G),Y=(h-(HE+G)*rowCount+G)*.5+row*(HE+G)
      regions.push({x:X,y:Y,w:D,h:HE})
      const target=Number(held===null?chosen()===i:held),next=lerp(depth[i],target,reduced?1:1-exp(-max(.012,dt)*19)),p=depth[i]=abs(next-target)<.001?target:next
      if(abs(p-target)>.0009)animate()
      const key=keys.find(k=>k.key===v.key)||keys[floor(keys.length/2)]
      if(!key)continue
      const U=D*.244*o.zoom,stroke=o.stroke/max(29,U)
      ctx.save();ctx.beginPath();ctx.roundRect(X,Y,D,HE,D*.058);ctx.clip()
      rect(X,Y,D,HE,mix(c(2),o.ink,.38))
      ctx.translate(X+D*.5,Y+HE*.633);ctx.scale(U,U);ctx.rotate(o.angle*rad)
      ctx.transform(1,0,o.slant*o.tilt,o.tilt,0,0)
      for(let k of keys){
        let x=k.x-key.x,y=k.y-key.y
        if(abs(x)>5+k.width||abs(y)>4)continue
        let press=k===key?p:0
        drawKey(x-press*o.slant*o.depth*.72,y+press*o.depth*.72,k===key?{...k,key:v.key}:k,k===key,press,stroke)
      }
      ctx.transform(1,0,-o.slant,1/o.tilt,0,0)
      const y=max(-HE*.594/U+.69,-1.05+(.07*sin(t*3+i*1.7))-.24*p)
      const X1=-p*o.slant*o.depth*.68+.27
      ctx.save();ctx.globalAlpha=.46
      ctx.setLineDash([.038,.057])
      line(X1,y+.36,-p*o.slant*o.depth*.68,-.29+o.depth*p*.58,o.ink,stroke*1.85)
      ctx.restore()
      symbol(v,X1,y,.94+.15*p,stroke)
      ctx.restore()
     }
    }
  }
}
