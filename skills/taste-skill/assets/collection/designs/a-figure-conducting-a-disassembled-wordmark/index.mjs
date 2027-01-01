// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.11,
  "follow": true,
  "returnHome": true,
  "paper": "#562065",
  "ink": "#160e26",
  "colors": [
    "#fff9e8",
    "#ffbd25",
    "#f8734e",
    "#59d9c3",
    "#f66ca5",
    "#834093"
  ],
  "name": "SAMBA",
  "label": "Conduct the dancing wordmark",
  "figureImage": "",
  "tileImage": "",
  "accent": "Rhythm",
  "figureScale": 0.965,
  "figureX": 0.388,
  "clearance": 0.196,
  "tracking": 0.046,
  "weight": 900,
  "repeat": 5,
  "contrast": 0.62,
  "tiles": true,
  "stripes": true,
  "speed": 1,
  "kick": 0.86,
  "leap": 0.82,
  "cycle": 6.9,
  "stagger": 0.26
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
  const limits={"speed":[0,4,0.05],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"clearance":[0,0.34,0.005],"figureScale":[0.61,1.05,0.01],"figureX":[0.24,0.76,0.01],"tracking":[0,0.16,0.002],"weight":[450,950,10],"repeat":[2,12,1],"contrast":[0,1,0.01],"kick":[0,1,0.01],"leap":[0.1,1,0.01],"cycle":[3,16,0.1],"stagger":[0,0.62,0.01]}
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
  const host=element('div',root,'view-a-figure-conducting-a-disassembled-wordmark')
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

    const curves=new Map()
    function path(d,fill='',color='',size=1) {
     let p=curves.get(d)
     if(!p){p=new Path2D(d);if(curves.size<460)curves.set(d,p)}
     if(fill){ctx.fillStyle=fill;ctx.fill(p)}
     if(color&&size>0){ctx.strokeStyle=color;ctx.lineWidth=size;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(p)}
    }
    const group=(x,y,r,s,fn,v=s)=>{ctx.save();ctx.translate(x,y);if(r)ctx.rotate(r);ctx.scale(s,v);fn();ctx.restore()}
    function oval(x,y,a,b,fill,color='',size=1,r=0){if(a<=0||b<=0)return;ctx.beginPath();ctx.ellipse(x,y,a,b,r,0,tau);if(fill){ctx.fillStyle=fill;ctx.fill()}if(color)ink(color,size)}
    const bead=(x,y,r,k)=>circle(ctx,x,y,r,k)

    const lead=load(o.figureImage),repeat=load(o.tileImage)
    const text=String(o.name||defaults.name).trim()||defaults.name
    const lines=text.split('|').filter(Boolean).slice(0,2).map(s=>Array.from(s.trim()))
    if(!lines.length)lines.push(Array.from(defaults.name))
    const inkColor=o.ink,cream=c(0),gold=c(1),clay=c(2),ice=c(3),rose=c(4)
    const label=o.label+' '+text.replaceAll('|',' ')
    if(o.follow)host.setAttribute('aria-label',label);else description(label)
    doc.fonts?.load(o.weight+' 64px '+o.font).then(request,()=>{})
    function petal(x,y,size,a,b,spin=0){
     group(x,y,spin,size,()=>{
       for(let j=0;j<6;j++){
         const v=j*tau/6
         oval(cos(v)*.48,sin(v)*.48,.54,.31,a,'',0,v)
       }
       bead(0,0,.32,b)
     })
    }
    function textile(d){
     const p=new Path2D(d)
     ctx.fillStyle=ice;ctx.fill(p)
     ctx.save();ctx.clip(p)
     for(let row=0;row<8;row++){
      for(let col=0;col<13;col++){
       const x=-236+col*44+(row%2)*22,y=91+row*40
       petal(x,y,18,inkColor,(row+col)%2===0?cream:gold,row*.51)
      }
     }
     ctx.restore()
    }
    function hand(){
     path('M-16 21C-19 6 -29 1 -31 -10Q-30 -17 -23 -12L-16 -5L-22 -34Q-22 -42 -17 -39L-10 -17L-11 -46Q-9 -52 -5 -48L-3 -18L2 -52Q6 -56 8 -49L5 -15L13 -42Q18 -45 19 -38L13 -7Q19 -19 25 -17C31 -15 20 -4 18 2L8 24Z',clay)
     path('M-16 -5Q-4 -1 -4 8Q-4 0 -16 -5',inkColor)
    }
    function dancer(t,u,k){
     const b=sin(t*3.1),f=sin(t*3.1+.7)
     if(lead?.naturalWidth){show(lead,-234,20,468,594,'contain');return}
     // Extended leg, heel and pointed shoe.
     group(7,318,(.029*b+.055*(1-u))*k,1,()=>{
       ctx.translate(-7,-318)
       path('M-110 538L-76 555L-84 584L-57 610C-50 619 -57 620 -77 614L-147 594L-142 576Z',clay)
       path('M-152 595L-143 573Q-125 583 -99 589Q-88 581 -79 585Q-81 596 -63 599Q-36 608 -42 621L-57 624Z',ice)
       path('M-58 625L-154 598L-151 592L-46 618Z',inkColor)
       path('M-19 283Q-31 325 -36 356Q-82 429 -118 475L-171 535L-65 576Q-47 487 9 439Q71 384 68 309Z',gold)
       path('M-80 472C-56 417 -26 412 0 361C-11 409 -47 416 -80 472',inkColor)
       path('M-164 527L-63 565L-66 575L-172 535Z',rose)
     })
     // Rear arm on the far side of the shirt.
     group(57,207,-.047*f*k,1,()=>{
       ctx.translate(-57,-207)
       path('M182 272L143 230C166 197 141 170 82 182L61 196L52 160C129 116 238 152 225 220Z',rose)
       path('M184 261C168 289 147 310 116 316L87 313L99 306C69 309 54 305 58 300L90 292L60 292Q54 290 58 286L95 280Q73 275 74 271L100 272C138 274 138 240 158 225Z',clay)
       path('M150 245L189 271L214 241L169 214Z',gold)
       path('M155 236L197 263L203 257L163 230Z',inkColor)
     })
     // Bent front knee and dress shoe.
     group(36,308,-.12*k*(b+.2),1,()=>{
       ctx.translate(-36,-308)
       path('M101 435L144 454L117 495L81 490Z',clay)
       path('M100 462Q106 484 131 477L138 502L61 546Q47 535 65 515Q87 492 75 481Z',ice)
       path('M134 495L140 503L54 554L50 545Z',inkColor)
       path('M82 504L91 516M95 491L104 504', '',inkColor,4.2)
       path('M-11 285C-17 338 -29 383 19 392C58 400 90 386 134 385L78 449L153 492L215 371C226 314 143 303 88 293Z',inkColor)
       path('M111 410Q142 385 154 380L120 379Q135 373 162 374L159 378Z',rose)
       path('M85 440L156 482L153 490L78 449Z',gold)
     })
     group(36,301,k*(.045*b+.035*(1-u)),1,()=>{
      ctx.translate(-36,-301)
      // Printed blouse with a big balloon sleeve.
      textile('M-14 297Q-32 273 -66 250L-111 252L-123 179Q-77 196 -59 178Q-11 155 17 161L78 144Q112 162 115 189Q69 223 97 297L39 316Z')
      path('M-18 280Q40 307 96 272L103 303Q55 326 -14 305Z',rose)
      path('M-12 291Q46 314 99 282','',inkColor,4)
      group(-62,206,k*(.095*b-.13*(1-u)),1,()=>{
       ctx.translate(62,-206)
       group(-182,93,.38+.13*f*k,1,hand)
       path('M-190 100L-165 93L-136 175L-178 186Z',clay)
       textile('M-201 132L-155 108Q-146 158 -114 172L-61 185Q-41 216 -71 246C-158 279 -198 217 -201 132Z')
       path('M-204 136L-152 114L-156 98L-209 117Z',gold)
       path('M-207 123L-156 104','',inkColor,4)
       path('M-107 247Q-68 244 -72 202Q-57 242 -107 247',inkColor)
      })
      // Separate head and scarf pivot at the collar.
      group(-20,172,-.10*k*f,1,()=>{
       ctx.translate(20,-172)
       path('M-54 161L-41 180L-29 198Q-12 211 22 188L-8 154L-9 125Z',clay)
       path('M-45 162Q-39 178 -17 173L-15 144Z',inkColor)
       path('M-70 102C-114 80 -74 41 -52 63Q-45 39 -22 55Q-1 35 14 60C52 58 64 84 42 100Q63 115 46 132Q54 158 20 154C-4 175 -25 155 -30 139Z',inkColor)
       path('M-8 84Q20 87 28 103L33 114L64 105Q81 106 88 86Q63 75 23 91Z',gold)
       path('M18 106Q49 92 87 123C72 130 40 127 18 106Z',gold)
       path('M-65 87Q-84 96 -86 116L-98 123L-85 130Q-82 142 -71 154Q-64 170 -49 167C-11 157 -7 135 0 106Q-8 74 -65 87Z',clay)
       path('M-86 132Q-79 127 -72 135L-59 132Q-66 147 -82 139Z',inkColor)
       path('M-77 107Q-68 100 -61 108 M-77 112Q-71 122 -60 113','',inkColor,3.8)
       path('M-82 97Q-64 67 -8 91L8 125Q-24 154 -32 126L-52 90Z',inkColor)
       path('M-11 76Q10 90 0 137L17 132Q29 88 4 71Z',rose)
       oval(-22,138,10,12,clay)
       oval(-17,159,14,16,'',gold,5)
      })
     })
    }
    const offscreen=element('canvas'),p=offscreen.getContext('2d')
    let saved=''
    function letters(){
     const str=lines.map(a=>a.join('')).join('|')
     const key=[str,o.font,o.weight,doc.fonts?.status].join(',')
     if(saved===key)return
     saved=key
     const ts=280
     lines.forEach(chars=>{
        p.font=o.weight+' '+ts+'px '+o.font
        chars.metrics=chars.map(z=>{
         const x=p.measureText(z),pad=5
         return {w:x.width,top:x.actualBoundingBoxAscent||ts*.72,bottom:x.actualBoundingBoxDescent||0,left:x.actualBoundingBoxLeft??0,right:x.actualBoundingBoxRight||x.width}
        })
     })
    }
    return(w,h,t,dt)=>{
     const [x,y,a]=follow(dt)
     const phase=mod(t,max(2.9,o.cycle))
     const full=!o.speed||reduced?1:smooth(0,1.24,phase)*(1-smooth(o.cycle-1.11,o.cycle,phase))
     const u=lerp(full,x,a),k=reduced?0:o.kick
     rect(0,0,w,h,paper)
     if(o.tiles){
      const pitch=max(w,h*.95)/o.repeat
      ctx.save();ctx.globalAlpha=o.contrast
      for(let row=-1;row<=ceil(h/pitch)+1;row++)for(let col=-1;col<=ceil(w/pitch)+1;col++){
        const xx=pitch*(col+.5*(row%2)),yy=pitch*(row+.2)
        if(repeat?.naturalWidth)show(repeat,xx-pitch*.46,yy-pitch*.46,pitch*.92,pitch*.92,'contain')
        else petal(xx,yy,pitch*.42,c(5),paper,PI/6+.08*(row%2))
      }
      ctx.restore()
     }
     letters()
     const rowCount=lines.length
     lines.forEach((chars,row)=>{
      const em=chars.metrics,top=max(...em.map(m=>m.top)),bottom=max(...em.map(m=>m.bottom)),H=max(50,top+bottom)
      const dist=280*o.tracking,advance=em.reduce((s,m)=>s+m.w+dist,0)-dist
      const split=clamp(round(chars.length*o.figureX),1,max(1,chars.length-1))
      const gap=chars.length>1?w*o.clearance*(.73+.27*u):0
      const sx=min((w*.944-gap)/max(1,advance),h*.65/H)
      const sy=min(h*(rowCount===1?.44:.31)/H,sx*1.72)
      const mid=(rowCount===1?.55:.31+row*.36)*h
      let cx=(w-sx*advance-gap)/2
      chars.forEach((letter,j)=>{
        if(j===split)cx+=gap
        const m=em[j],seq=(j+row*.45)/max(1,chars.length-1)
        const delay=o.stagger*seq
        const l=smooth(delay,.94-.008*seq,u)
        const delta=sin(j*3.31+1.23)*o.leap*h*(1-l)*(rowCount===1?.247:.12)
        const offset=sin(l*PI)*sin(j*2.7)*.025*h
        group(cx+m.w*sx*.5,mid+delta+offset,(1-l)*.12*cos(j*1.48),sx,()=>{
          ctx.font=o.weight+' 280px '+o.font;ctx.textBaseline='alphabetic';ctx.textAlign='center'
          ctx.fillStyle=cream
          if(o.stripes&&(j+row)%3===1){
            const y0=-H*.5-6,width=m.w+40
            ctx.save();ctx.beginPath()
            ctx.rect(-width*.5,y0,width,H*.39)
            ctx.rect(-width*.5,y0+.416*H,width,H*.091)
            ctx.rect(-width*.5,y0+.535*H,width,H*.55+6)
            ctx.clip();ctx.fillText(letter,0,(top-bottom)*.5);ctx.restore()
          }else ctx.fillText(letter,0,(top-bottom)*.5)
          const close=smooth(.74,1,u)
          if(j===chars.length-1&&row===0&&close>.001&&o.accent!=='Blank'){
            group(0,-H*.68-.10*H*(1-close),0,close,()=>{
             if(o.accent==='Dot')bead(0,0,H*.077,gold)
             else for(let h of [-1,0,1])line(h*H*.105,0,h*H*.141,-H*(h===0?.12:.082),gold,H*.048)
            })
          }
        },sy)
        cx+=sx*(m.w+dist)
      })
     })
     const S=min(w/815,h/666)*o.figureScale
     const center=clamp(w*o.figureX,S*245,w-S*245)
     group(center+(x-.5)*a*.052*w,h*.5-(1-u)*.014*h,.012*k*sin(t*3.1),S,()=>{ctx.translate(0,-332);dancer(t,u,k)})
    }
  }
}
