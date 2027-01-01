// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "paper": "#fff1ad",
  "sun": "#ffd3be",
  "ink": "#17162a",
  "light": "#fff8eb",
  "colors": [
    "#836bfc",
    "#fc82be",
    "#ffb772",
    "#fa7843",
    "#ffe773",
    "#fbb9f7",
    "#55abef",
    "#56eac5",
    "#d0f998"
  ],
  "label": "Play three illustrated audio devices",
  "speed": 0.52,
  "depth": 22,
  "outline": 1.04,
  "angle": 29,
  "tilt": 0.72,
  "gap": 0.064,
  "fit": 0.96,
  "items": [
    {
      "model": "cassette",
      "a": 0,
      "b": 1,
      "c": 2,
      "src": ""
    },
    {
      "model": "deck",
      "a": 3,
      "b": 5,
      "c": 4,
      "src": ""
    },
    {
      "model": "keys",
      "a": 6,
      "b": 7,
      "c": 8,
      "src": ""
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
  const limits={"speed":[0,4,0.05],"angle":[14,38,0.5],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"depth":[7,39,0.5],"outline":[0.64,1.9,0.02],"tilt":[0.58,0.87,0.01],"gap":[0,0.21,0.005],"fit":[0.68,0.99,0.005]}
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
  const host=element('div',root,'view-a-family-of-gradient-illustrations-with-inked-side-face')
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

    const models=values('items',9).map(v=>({...v,image:load(v.src)})),black=o.ink,ivory=o.light
    function ramp(x,y,X,Y,...colors){return stops(ctx.createLinearGradient(x,y,X,Y),colors)}
    function box(x,y,w,h,r=0){const p=new Path2D();p.roundRect(x,y,w,h,min(r,w/2,h/2));return p}
    function disk(x,y,r){const p=new Path2D();p.arc(x,y,r,0,tau);return p}
    function paint(p,fill,border=black,weight=1){
     if(fill){ctx.fillStyle=fill;ctx.fill(p)}
     if(border){ctx.lineJoin='round';ctx.lineWidth=o.outline*weight;ctx.strokeStyle=border;ctx.stroke(p)}
    }
    function segment(x,y,X,Y,f=black,wt=1){line(x,y,X,Y,f,wt*o.outline)}
    function screw(x,y,a=0){
     paint(disk(x,y,3.8),ivory)
     segment(x+2.2*cos(a),y+2.2*sin(a),x-2.2*cos(a),y-2.2*sin(a))
    }
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt),N=models.length,phase=t*1.55+(x-.5)*8
     const A=o.angle*rad+.055*(x-.5),u=cos(A),v=sin(A),slant=o.tilt+(y-.5)*.064
     const down=(d,fn)=>{ctx.save();ctx.translate(v*d/slant,u*d/slant);fn();ctx.restore()}
     const extrude=(p,d,face,edge=black)=>{
       const n=max(1,ceil(d/.87))
       for(let j=n;j>0;j--)down(d*j/n,()=>paint(p,edge,black,.7))
       paint(p,face)
     }
     function unit(model,j){
       const f=c(round(num(model.a))),g=c(round(num(model.b))),q=c(round(num(model.c)))
       const shell=ramp(-113,89,116,-82,f,g,q)
       const light=ramp(-82,-54,85,81,mix(q,ivory,.29),g)
       const dark=ramp(-104,-33,81,35,mix(f,black,.45),mix(g,black,.45))
       const accent=ramp(-33,45,24,-20,q,g)
       const mark=(x,y,W,H)=>{
          if(!show(model.image,x-W/2,y-H/2,W,H,'contain')){
            const t=W/7
            for(let i=0;i<5;i++){
              const l=(.29+.66*sin(PI*(i+1)/6))*H
              line(x+t*(i-2),y-l/2,x+t*(i-2),y+l/2,black,t*.64)
            }
          }
       }
       if(model.model==='cassette'){
         const d=o.depth*.77
         const body=box(-133,-86,266,172,13)
         extrude(body,d,shell)
         down(d,()=>{segment(-114,86,117,86,ivory,.86);for(let m of [-76,76])segment(m-13,83,m+13,83,mix(q,black,.19),1.2)})
         paint(body,shell)
         down(-1.7,()=>paint(box(-116,-70,232,121,7),ramp(-20,-72,23,52,ivory,mix(ivory,q,.39))))
         for(let k=0;k<4;k++)rect(-116,13+k*6,232,6.3,[f,g,q,black][k])
         const window=box(-96,-34,192,65,33)
         paint(window,black)
         ctx.save();ctx.clip(window)
         paint(box(-29,-16,58,32,8),light)
         for(let i=-1;i<=1;i+=2){
           const X=61*i
           paint(disk(X,0,45+i*9*sin(phase*.16)),mix(black,f,.21),ivory,.58)
           ctx.save();ctx.translate(X,0);ctx.rotate(i*.42+phase)
           paint(disk(0,0,23),ivory)
           paint(disk(0,0,17),black)
           for(let n=0;n<6;n++){ctx.rotate(tau/6);rect(-2,-18,4,7,ivory,1)}
           paint(disk(0,0,5),q);ctx.restore()
         }
         ctx.restore()
         for(let n=-3;n<=3;n++)segment(n*6,-4,n*6,n===0?6:1,black,.84)
         const tab=new Path2D('M-87 84 L-73 57 L73 57 L87 84 Z')
         extrude(tab,2.2,accent)
         for(let x of [-60,-39,39,60])paint(disk(x,71,abs(x)===60?6:3.5),black)
         for(let X of [-124,124])for(let Y of [-76,76])screw(X,Y,X*.038)
         segment(-104,-52,-37,-52,black,1.6);segment(37,-52,104,-52,black,1.6)
         mark(0,-53,36,16)
       }else if(model.model==='deck'){
         const body=box(-119,-103,238,206,16)
         for(let X of [-91,91])down(o.depth+8,()=>paint(disk(X,77,16),black))
         extrude(body,o.depth,shell)
         paint(box(-111,-95,222,190,10),'',rgba(black,.63),.92)
         const X=-17,Y=-3
         extrude(disk(X,Y,84),5,ivory)
         paint(disk(X,Y,81),black)
         for(let k=0;k<14;k++)paint(disk(X,Y,34+k*3.1),'',mix(black,ivory,k%3===0?.34:.145),.67)
         ctx.save();ctx.translate(X,Y);ctx.rotate(phase)
         for(let n of [0,1]){
           ctx.rotate(PI)
           ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,80,-.5,-.05);ctx.closePath()
           ctx.fillStyle=rgba(ivory,.14);ctx.fill()
         }
         paint(disk(0,0,29),accent)
         paint(disk(0,0,24),'',black,.7)
         mark(0,13,16,7)
         paint(disk(0,0,4.4),ivory)
         ctx.restore()
         const swing=-.2+.22*sin(t*.4)+(x-.5)*.32
         extrude(disk(82,-60,18),6,black)
         down(-5,()=>paint(disk(82,-60,9),ivory))
         ctx.save();ctx.translate(82,-64);ctx.rotate(-swing)
         const arm=new Path2D('M0 0 L0 74 Q0 83 -7 86 L-37 99')
         ctx.lineCap='round';paint(arm,'',black,9);paint(arm,'',ivory,5)
         ctx.translate(-38,99);ctx.rotate(-.43);extrude(box(-13,-6,26,12,2),3.2,q);ctx.restore()
         extrude(disk(85,71,12),6,ivory)
         paint(disk(85,71,7),f)
         extrude(box(-100,73,25,11,2),3,black)
         segment(-95,78,-81,78,q,1.67)
         for(let k=0;k<3;k++)paint(disk(58+k*7,87,1.7),k===floor(mod(phase,3))?ivory:black)
       }else{
         extrude(box(-136,-82,272,164,11),o.depth,shell)
         paint(box(-122,-12,244,86,6),black)
         for(let i=0;i<12;i++){
           let d=i===floor(mod(phase*1.7,12)),X=-120+i*20
           down(d?4:0,()=>extrude(box(X,-10,19.5,77,2.2),d?2:6,d?q:ivory))
         }
         for(let i of [1,2,4,5,6,8,9,11])down(-4,()=>extrude(box(-126+i*20,-11,11.5,43,1.4),5.5,black))
         for(let i=0;i<3;i++){
           let X=-104+i*29
           extrude(disk(X,-43,10),9,dark)
           paint(disk(X,-43,8),q)
           const a=.8*sin(phase+i*.87)-1
           segment(X,-43,X+6*cos(a),-43+6*sin(a),black,1.9)
         }
         for(let i=0;i<3;i++){
           let X=42+i*19
           segment(X,-65,X,-26,black,3.5)
           const y=-45+13*sin(phase*.78+i*2.7)
           extrude(box(X-6,y-3,12,6,1),3.1,q)
         }
         paint(box(-21,-65,48,37,4),black)
         for(let i=0;i<6;i++)rect(-16+i*6.7,-34-(.55+.45*sin(i*1.4+phase*2))*23,4,2+(.55+.45*sin(i*1.4+phase*2))*23,mix(ivory,g,i/6))
         mark(106,-43,24,16)
         for(let k=0;k<4;k++)screw(k%2?-129:129,k<2?-74:74,.4+k*.9)
       }
     }
     rect(0,0,w,h,ramp(0,0,w,h,o.sun,paper,mix(paper,o.light,.35)))
     let cols=1,s=0,W=max(274*u+174*v,240*u+206*v)+15,H=max(274*v+174*u,240*v+206*u)*slant+o.depth+25,G=o.gap*W
     for(let k=1;k<=N;k++){
      const scale=min(w/(k*(W+G)-G),h/(ceil(N/k)*(H+G)-G))
      if(scale>s){s=scale;cols=k}
     }
     s*=o.fit;const rows=ceil(N/cols)
     for(let [i,m] of models.entries()){
      let row=floor(i/cols),l=min(cols,N-row*cols)
      const X=w/2+s*((i%cols)-(l-1)/2)*(W+G),Y=h/2+s*(row-(rows-1)/2)*(H+G)-o.depth*s*.47
      ctx.save();ctx.translate(X,Y);ctx.scale(s,s);ctx.transform(u,v*slant,-v,u*slant,0,0)
      unit(m,i);ctx.restore()
     }
    }
  }
}
