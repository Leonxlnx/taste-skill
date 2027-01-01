// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.135,
  "follow": true,
  "returnHome": false,
  "label": "Advance the weather emblems",
  "paper": "#102244",
  "colors": [
    "#ffd752"
  ],
  "transparent": false,
  "symbol": "Collection",
  "items": [
    {
      "name": "Wind",
      "form": "Wind",
      "cuts": 11,
      "rotation": -11,
      "phase": 0.06,
      "channel": 0,
      "path": ""
    },
    {
      "name": "Rain",
      "form": "Rain",
      "cuts": 11,
      "rotation": -19,
      "phase": 0.13,
      "channel": 0,
      "path": ""
    },
    {
      "name": "Ice",
      "form": "Ice",
      "cuts": 4,
      "rotation": 12,
      "phase": 0.28,
      "channel": 0,
      "path": ""
    },
    {
      "name": "Sunlight",
      "form": "Sun",
      "cuts": 34,
      "rotation": -57,
      "phase": 0.08,
      "channel": 0,
      "path": ""
    }
  ],
  "cells": [
    {
      "x": -0.74,
      "y": -0.45,
      "link": -1
    },
    {
      "x": -0.21,
      "y": -0.67,
      "link": 2
    },
    {
      "x": 0.33,
      "y": -0.74,
      "link": 3
    },
    {
      "x": 0.75,
      "y": -0.39,
      "link": -1
    },
    {
      "x": -0.71,
      "y": 0.16,
      "link": 1
    },
    {
      "x": -0.15,
      "y": -0.08,
      "link": -1
    },
    {
      "x": 0.28,
      "y": -0.16,
      "link": 7
    },
    {
      "x": 0.69,
      "y": 0.12,
      "link": -1
    },
    {
      "x": -0.48,
      "y": 0.65,
      "link": 9
    },
    {
      "x": 0.014,
      "y": 0.48,
      "link": 7
    },
    {
      "x": 0.43,
      "y": 0.75,
      "link": -1
    }
  ],
  "columns": 2,
  "phoneColumns": 2,
  "diameter": 0.908,
  "gap": 0.196,
  "rim": 0.084,
  "bridge": 0.417,
  "cellRadius": 0.173,
  "fanCore": 0.302,
  "period": 8.7,
  "phase": 0,
  "speed": 0.83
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
  const limits={"speed":[0,4,0.05],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"columns":[1,6,1],"phoneColumns":[1,4,1],"diameter":[0.55,0.989,0.002],"gap":[0.04,0.61,0.001],"rim":[0.038,0.248,0.001],"bridge":[0.24,0.75,0.002],"cellRadius":[0.109,0.25,0.001],"fanCore":[0.21,0.56,0.001],"period":[2,20,0.05],"phase":[0,1,0.005]}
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
  const host=element('div',root,'view-animated-emblems-with-a-common-circular-mask')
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
    const items=values('items',28),cells=values('cells',38)
       const selected=items.find(a=>a.form===o.symbol)||defaults.items.find(a=>a.form===o.symbol)
       const list=(selected?[selected]:items).map((a,i)=>{
         let path=null
         if(a.path?.trim())try{path=new win.Path2D(a.path)}catch{}
         return {...a,path,channel:round(num(a.channel,i))}
       })
       const caption=list.map(s=>s.name).join(', ')
       const speedAtStart=o.speed
       if(o.follow){
         host.setAttribute('aria-description',caption)
         host.style.color=c(0)
         on(host,'keydown',e=>{
           if(e.key===' '&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
             e.preventDefault()
             if(!e.repeat){o.speed=o.speed?0:speedAtStart;request()}
           }
         })
       }else description(caption)

       function wind(n,phase){
         const span=1-o.rim,space=2*span/n,cut=space*(1-o.bridge)
         for(let i=0;i<n;i++){
           const y=(i+.5)*space-span
           const x=sin(y*4.4+phase)*.31
           const half=.251+.175*cos(y*4.1)
           ctx.fillRect(-1.1,y-cut/2,1.1+x-half,cut)
           ctx.fillRect(x+half,y-cut/2,1.1-x-half,cut)
         }
       }
       function rain(n,phase){
         const r=o.cellRadius
         const nodes=cells.slice(0,n).map(s=>[clamp(num(s.x),-1.6,1.6),clamp(num(s.y),-1.6,1.6)])
         ctx.rotate(phase)
         for(let i=0;i<nodes.length;i++){
           const [x,y]=nodes[i],target=nodes[round(num(cells[i].link,-1))]
           if(!target)continue
           const [X,Y]=target,d=hypot(X-x,Y-y)
           if(d<r*1.3)continue
           const a=.66*r,b=d-a,m=(.311-o.bridge*.68)*r,h=.75*r
           const bend=min(d*.5,a+(h-m)*h/a)
           ctx.save();ctx.translate(x,y);ctx.rotate(atan2(Y-y,X-x))
           ctx.beginPath();ctx.moveTo(a,-h)
           ctx.bezierCurveTo(bend,-m,d-bend,-m,b,-h)
           ctx.lineTo(b,h)
           ctx.bezierCurveTo(d-bend,m,bend,m,a,h)
           ctx.closePath();ctx.fill();ctx.restore()
         }
         for(const [x,y] of nodes)circle(ctx,x,y,r,'#000000')
       }
       function ice(n,phase){
         const count=clamp(n,3,8),step=2.24/count
         const k=step*(.534-.292*o.bridge)
         ctx.rotate(.43*sin(phase))
         for(let j=-count;j<=count;j++)for(let i=-count;i<=count;i++){
           const x=(i+.5*mod(j,2))*step,y=j*step*.873
           if(hypot(x,y)>1-o.rim+k*.5)continue
           const kind=mod(i+floor(j*.5),3)
           const sides=kind===1?3:(kind===2?4:6)
           const a=kind===1?(j%2?PI*.5:-PI*.5):kind===2?PI*.25:0
           const r=k*(kind===1?1.13:1)
           ctx.beginPath()
           for(let p=0;p<sides;p++)ctx.lineTo(x+r*cos(a+tau*p/sides),y+r*sin(a+tau*p/sides))
           ctx.closePath();ctx.fill()
         }
       }
       function sun(n,phase){
         const base=o.fanCore,step=tau/n
         const exposed=n*(.627+.333*sin(phase))
         for(let i=0;i<n;i++){
           const fill=smooth(0,1,exposed-i)
           if(!fill)break
           const center=-i*step,half=step*.5*(1-o.bridge)*fill
           const b=base+(1-fill)*(.95-base)
           ctx.beginPath()
           ctx.arc(0,0,1,center-half,center+half)
           ctx.arc(0,0,b,center+half*.81,center-half*.81,true)
           ctx.closePath();ctx.fill()
         }
       }
       return(w,h,t,dt,ratio)=>{
         const [fx,fy]=follow(dt)
         const cols=min(list.length,w<520?o.phoneColumns:o.columns),rows=ceil(list.length/cols)
         const unit=min(w/(cols+o.gap*(cols-1)),h/(rows+o.gap*(rows-1)))*o.diameter
         const radius=unit/2,pitch=unit*(1+o.gap)
         for(let i=0;i<list.length;i++){
           const a=list[i],row=floor(i/cols),n=min(cols,list.length-row*cols)
           const x=w*.5+(i%cols-(n-1)*.5)*pitch
           const y=h*.5+(row-(rows-1)*.5)*pitch
           const phase=tau*(t/o.period+num(a.phase)+o.phase+(fx-.5))
           ctx.save();ctx.translate(x,y);ctx.scale(radius,radius)
           circle(ctx,0,0,1,c(a.channel))
           ctx.globalCompositeOperation='destination-out'
           ctx.fillStyle='#000000'
           ctx.beginPath();ctx.arc(0,0,1-o.rim,0,tau);ctx.clip()
           ctx.rotate(rad*num(a.rotation)+(fy-.5)*.81)
           const cuts=clamp(round(num(a.cuts,10)),2,54)
           if(a.path){
             ctx.rotate(phase);ctx.translate(-1,-1);ctx.scale(.02,.02);ctx.fill(a.path,'evenodd')
           }else if(a.form==='Wind')wind(cuts,phase)
           else if(a.form==='Rain')rain(cuts,phase)
           else if(a.form==='Ice')ice(cuts,phase)
           else sun(cuts,phase)
           ctx.restore()
         }
         if(!o.transparent){ctx.globalCompositeOperation='destination-over';rect(0,0,w,h,paper)}
       }
  }
}
