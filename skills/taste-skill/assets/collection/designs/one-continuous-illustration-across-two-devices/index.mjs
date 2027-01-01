// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Slide the phone across a sunset scene shared by two displays",
  "paper": "#f7f6f1",
  "colors": [
    "#ffd4ae",
    "#fff0bc",
    "#ff7157",
    "#78969b",
    "#257d82",
    "#0c4d63",
    "#0a354d",
    "#72d3ca",
    "#fffef9",
    "#497ba9",
    "#133453"
  ],
  "image": "media/scenes/cloud.webp",
  "frames": [
    {
      "src": "media/frames/pixel-9-pro.webp",
      "aspect": 0.48,
      "x": 0.05667,
      "y": 0.0336,
      "width": 0.88333,
      "height": 0.9328,
      "radius": 0.0464
    }
  ],
  "details": [
    {
      "src": "media/fluent-reef/dolphin.png"
    },
    {
      "src": "media/fluent-reef/tropical-fish.png"
    }
  ],
  "landscape": "Bay",
  "edges": "Whale",
  "overlap": 0.39,
  "travel": 0.39,
  "phoneHeight": 0.478,
  "screenRadius": 0.023,
  "horizon": 0.513,
  "sun": 0.108,
  "sunX": 0.62,
  "waves": 4,
  "mascot": 1,
  "reflection": 0.82,
  "tint": 0.035,
  "grain": 0.013,
  "seed": 1736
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
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"overlap":[0.25,0.78,0.01],"travel":[0.1,0.52,0.01],"phoneHeight":[0.39,0.52,0.001],"screenRadius":[0.012,0.052,0.001],"horizon":[0.41,0.63,0.01],"sun":[0.072,0.166,0.001],"sunX":[0.39,0.76,0.01],"waves":[2,6,1],"mascot":[0.6,1.08,0.01],"reflection":[0.23,1,0.01],"tint":[0,0.145,0.005]}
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
  const host=element('div',root,'view-one-continuous-illustration-across-two-devices')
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

    function mist(x,y,rx,ry,tone,alpha,turn=0){
     if(!(rx>0&&ry>0&&alpha>0))return
     ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale(rx,ry)
     const g=stops(ctx.createRadialGradient(0,0,0,0,0,1),[[0,rgba(tone,alpha)],[.39,rgba(tone,alpha*.55)],[.77,rgba(tone,alpha*.105)],[1,rgba(tone,0)]])
     circle(ctx,0,0,1,g);ctx.restore()
    }
    const linear=(x,y,X,Y,palette)=>stops(ctx.createLinearGradient(x,y,X,Y),palette)

    function grainTexture(amount){
     if(!(amount>0))return ()=>{}
     const tile=element('canvas'),s=tile.width=tile.height=391,g=tile.getContext('2d')
     const r=random(o.seed),data=g.createImageData(s,s),p=data.data
     for(let i=0;i<p.length;i+=4){
       const b=r()>.5?255:0
       p[i]=p[i+1]=p[i+2]=b
       p[i+3]=round((.24+r()*.76)*amount*255)
     }
     g.putImageData(data,0,0)
     const pattern=ctx.createPattern(tile,'repeat')
     return ()=>{ctx.save();ctx.resetTransform();ctx.fillStyle=pattern;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore()}
    }
    const stipple=grainTexture(o.grain)

     const frame=values('frames',1)[0],device=load(frame.src),own=load(o.image)
     const details=values('details',2).map(d=>load(d.src))
     function shape(d,fill,edge='',weight=1){
        const path=new win.Path2D(d)
        if(fill){ctx.fillStyle=fill;ctx.fill(path)}
        if(edge){ctx.strokeStyle=edge;ctx.lineWidth=weight;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(path)}
     }
     function cloud(x,y,size,opacity){
       ctx.save();ctx.translate(x,y);ctx.scale(size,size)
       shape('M-54 4C-62 4-59-2-49-2L-32-3C-31-9-23-14-17-10C-8-30 21-26 24-10C37-15 39-2 48-2C63-2 65 4 57 4Z',rgba(c(8),opacity))
       ctx.restore()
     }
     // Master scene uses a one-thousand-unit width for registration. It is
     // painted at display resolution and sampled in the same space by both masks.
     function seascape(){
       const rand=random(o.seed),sea=510*o.horizon,sx=o.sunX*1000,R=o.sun*730
       rect(-100,-100,1300,760,linear(0,-15,0,sea,[mix(c(0),c(2),.36),c(0),c(1)]))
       mist(sx,sea-R*.82,R*1.98,R*1.56,c(1),.68)
       circle(ctx,sx,sea-R*.795,R,linear(0,sea-R*1.8,0,sea,[c(2),mix(c(2),c(1),.4)]))
       cloud(368,sea*.495,1.286,.63);cloud(173,sea*.749,.719,.69)
       cloud(sx+R*1.069,sea-R*1.07,1.08,.42)
       cloud(900,sea*.417,1.56,.64)
       for(let j=0;j<4;j++){
          ctx.save();ctx.translate(344+j*42,sea-97+sin(j*3.419)*26-j*12);ctx.rotate(-.16+j*.07);ctx.scale(1-j*.118,1-j*.118)
          shape('M-19-4Q-9-7 0 0Q7-6 19-4Q7-2 0 5Q-6-2-19-4Z',c(6));ctx.restore()
       }
       for(let j=0;j<3;j++){
          const path=range(141,i=>{
             const X=-74+i*8.46,a=X/1000,b=abs(a-.583)
             const ridges=sin(a*23+j*41)*14+sin(a*57+.3)*5+(rand()-.5)*5
             const Y=sea-max(-2,(b*132+21-j*23+ridges)*(1.08-j*.105))
             return [X,Y]
          })
          const shade=mix(c(3),c(5),j*.35)
          poly([...path,[1150,600],[-100,600]],mix(c(0),shade,.45+j*.24))
       }
       rect(-90,sea,1250,525,linear(0,sea,0,530,[mix(c(7),c(1),.39),c(7),c(4)]))
       rect(-60,sea,1230,2.1,rgba(c(8),.75))
       for(let i=0;i<111;i++){
          const a=rand()**1.32
          const x=sx+(rand()-.5)*(79+R*2.15*a),l=(rand()*.83+.17)*R*(1.015-.52*a)
          rect(x-l*.5,sea+a*(484-sea),l,.7+rand()*2.9,rgba(c(1),o.reflection*(1-a*.57)*(.4+.56*rand())),2)
       }
       for(let i=0;i<98;i++){
          const x=rand()*1090,y=lerp(sea+1,489,rand())
          rect(x,y,rand()*53+5,rand()*2+.45,rgba(i%3?c(8):c(5),rand()*.395),2)
       }
       // Stepped promontories frame the open water without crossing the sun.
       ctx.save();ctx.translate(0,sea)
       shape('M-10-59C74-74 95-58 154-52Q196-55 232-20L288-12L296 4L351 18L365 29L399 39L413 51L-10 51Z',c(5))
       shape('M1127-54L1036-55Q998-34 962-45L912-12L852-5L829 17L785 24L770 40L1132 40Z',c(4))
       // A narrow lighthouse catches the last warm light.
       ctx.save();ctx.translate(181,-46)
       shape('M-12 0L-8-54L7-54L11 0Z',c(8))
       shape('M-11-8L-10-23L9-39L10-24Z',c(2))
       shape('M-13-56H13V-51H-13ZM-13-70L0-77L13-70Z',c(6))
       rect(-9,-70,18,14,c(6));rect(-6,-68,12,10,c(1));rect(-2,-4,4,6,c(6))
       ctx.restore()
       ctx.restore()
       for(let j=0;j<o.waves;j++){
          const k=j/(o.waves-1)
          const points=range(110,i=>{const x=i*10.86-62;return [x,lerp(sea+77,493,k)+(24-7*k)*sin(x*.01+j*1.83)+9*sin(x*.023-j*.72)]})
          poly([...points,[1200,634],[-100,634]],mix(c(4),c(6),k*.855))
          poly(points,'',rgba(c(8),.13+.08*k),1.25)
          for(let j=0;j<8;j++){
              const a=floor(rand()*91)+5
              poly(points.slice(a,a+floor(rand()*9)+3).map(([x,y])=>[x,y+5+7*k]),'',rgba(c(7),.451),1.65)
          }
       }
     }
     function head(x,y,w,front){
        ctx.save();ctx.translate(x,y);ctx.scale(w/174,w/174)
        if(!front){
           const silhouette='M5 41C3-42 30-80 95-77C139-76 169-45 169 4L138 34Z'
           shape(silhouette,linear(89,-79,101,12,[c(7),c(9),c(10)]))
           ctx.save();ctx.clip(new win.Path2D(silhouette))
           shape('M15-8C45-27 118-23 169-34L171 8L13 16Z',mix(c(8),c(7),.34))
           for(let i=0;i<6;i++)arc(85+i*14,-7,14,2.96,4.35,rgba(c(9),.43),1.86)
           ctx.restore()
           shape('M87-80C86-100 71-104 67-96C61-84 74-93 87-80ZM93-78C92-102 108-110 112-101C115-91 100-100 93-78Z',c(9))
           circle(ctx,120,-91,3,c(9))
           circle(ctx,50,-40,7.6,c(10));circle(ctx,52,-43,2.4,c(8))
           circle(ctx,143,-48,7.6,c(10));circle(ctx,145,-51,2.4,c(8))
           shape('M82-38Q98-25 112-42','',c(10),3.7)
           for(let j=0;j<3;j++)circle(ctx,21+j*6,-31+j%2*4,2.15,c(8))
        }else{
           for(let k=0;k<2;k++){
              ctx.save();ctx.translate(k?133:38,0);ctx.scale(k?-1:1,1)
              shape('M-21-3C-13-26 11-27 17-11C24 7 11 23-8 26C-21 25-26 14-21-3Z',linear(0,-23,0,23,[c(9),c(10)]))
              shape('M-16 0Q-16 14-7 17','',rgba(c(7),.74),2.35)
              ctx.restore()
           }
        }
        ctx.restore()
     }
     function flukes(x,y,s){
        ctx.save();ctx.translate(x,y);ctx.scale(s/148,s/148);ctx.rotate(.31)
        shape('M-18 42C-5 24-12 9-27 6C-60 0-67-26-75-45C-38-50-12-34 0-8C12-33 42-46 72-40C63-19 49 1 32 6C19 10 10 13 3 28C-1 35-10 42-18 42Z',linear(0,-45,15,37,[c(7),c(9),c(10)]))
        shape('M-62-36Q-41-34-25-20M58-33Q42-33 26-19','',rgba(c(8),.71),3.7)
        ctx.restore()
     }
     return(w,h,t,dt,ratio)=>{
        const [u,v]=follow(dt)
        const z=min(w*.872,h*1.434),ph=z*o.phoneHeight,pw=ph*clamp(num(frame.aspect,.48),.385,.64),W=z*.815,H=z*.51
        const gutter=.054*z,ox=(w-z)*.5,oy=(h-H)*.5+.044*z
        const fx=min(w-z*.074-pw,ox+W-pw*clamp(o.overlap+(u-.5)*o.travel,.174,.893)),fy=oy+(H-ph)*.653+(v-.5)*.043*z
        const sx=fx+pw*num(frame.x,.055),sy=fy+ph*num(frame.y,.034),sw=pw*clamp(num(frame.width,.9),.72,.99),sh=ph*clamp(num(frame.height,.93),.83,.99),sr=ph*clamp(num(frame.radius,.049),.002,.13)
        const a=ox+.071*z,b=oy+.002*z,m=.158*z*o.mascot
        rect(0,0,w,h,paper)
        if(o.edges==='Whale')head(a,b,m,false)
        if(o.edges==='Images')show(details[0],a,b-m*.58,m,m,'contain')
        function scene(x,y,A,B,r,tint=0){
           ctx.save();corner(x,y,A,B,r);ctx.clip()
           ctx.translate(ox,oy);ctx.scale(z/1000,z/1000)
           if(o.landscape==='Photo'&&own?.naturalWidth)show(own,-4,-34,1134,593)
           else seascape()
           if(tint)rect(-100,-100,1400,800,rgba(c(6),tint))
           ctx.restore()
        }
        const R=o.screenRadius*z,edge=z*.005
        ctx.save();ctx.shadowBlur=min(68,ratio*z*.023);ctx.shadowOffsetY=ratio*z*.009;ctx.shadowColor=rgba(c(6),.21)
        rect(ox,oy,W,H,c(8),R,rgba(c(6),.083),z*.0014)
        ctx.restore()
        const bar=oy+gutter*.48
        for(let i=0;i<3;i++)circle(ctx,ox+z*(.026+i*.014),bar,z*.00394,mix(c(9),c(8),i*.105+.32))
        rect(ox+W*.318,bar-z*.008,W*.36,z*.016,mix(c(9),c(8),.87),z*.009)
        scene(ox+edge,oy+gutter,W-2*edge,H-gutter-edge,max(0,R-edge))
        if(o.edges==='Whale')head(a,b,m,true)
        ctx.save();ctx.shadowBlur=z*.023*ratio;ctx.shadowOffsetY=z*.009*ratio;ctx.shadowOffsetX=-z*.009*ratio;ctx.shadowColor=rgba(c(6),.3)
        rect(sx-z*.005,sy-z*.005,sw+z*.01,sh+z*.01,c(6),sr+z*.006)
        ctx.restore()
        scene(sx,sy,sw,sh,sr,o.tint)
        show(device,fx,fy,pw,ph,'contain')
        if(o.edges==='Whale')flukes(fx+pw*.954,fy+ph*.718,m*.756)
        if(o.edges==='Images')show(details[1]||details[0],fx+pw*.639,fy+ph*.441,m*.718,m*.718,'contain')
        stipple()
     }
  }
}
