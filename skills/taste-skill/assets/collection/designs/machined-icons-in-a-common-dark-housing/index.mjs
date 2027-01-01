// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "paper": "#050506",
  "caseColor": "#222327",
  "metal": "#afb2ba",
  "label": "Sweep light over a dial, a camera lens and a rocker switch",
  "colors": [
    "#a457ff",
    "#2f99fc",
    "#12ffba"
  ],
  "grain": 0.23,
  "seed": 375,
  "bloom": 0.85,
  "radius": 0.207,
  "size": 0.605,
  "margin": 0.086,
  "spacing": 0.146,
  "columns": 3,
  "blades": 9,
  "items": [
    {
      "name": "Level",
      "shape": 0,
      "src": "media/dial/knob.webp",
      "scale": 1,
      "light": 0
    },
    {
      "name": "Aperture",
      "shape": 1,
      "src": "",
      "scale": 1,
      "light": 1
    },
    {
      "name": "Switch",
      "shape": 2,
      "src": "",
      "scale": 1,
      "light": 2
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
  const limits={"seed":[0,4294967295,1],"grain":[0,0.52,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"blades":[5,13,1],"radius":[0.085,0.36,0.001],"bloom":[0.08,1.3,0.01],"size":[0.43,0.77,0.005],"margin":[0.01,0.22,0.005],"spacing":[0.025,0.32,0.005],"columns":[1,6,1]}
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
  const host=element('div',root,'view-machined-icons-in-a-common-dark-housing')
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
    function dust(seed,res=176){
     const noise=element('canvas');noise.width=noise.height=res
     const g=noise.getContext('2d'),img=g.createImageData(res,res),rnd=random(seed)
     for(let i=0;i<img.data.length;i+=4){
       const f=clamp(128+72*(rnd()+rnd()+rnd()-1.5),0,255)
       img.data[i]=img.data[i+1]=img.data[i+2]=f;img.data[i+3]=255
     }
     g.putImageData(img,0,0)
     return ctx.createPattern(noise,'repeat')
    }
    const grain=dust(o.seed)
    function surface(grit,x,y,w,h,style='overlay'){
     ctx.save()
     ctx.globalCompositeOperation=style
     ctx.globalAlpha*=grit
     ctx.fillStyle=grain
     ctx.fillRect(x,y,w,h)
     ctx.restore()
    }
    const linear=(x,y,u,v,list)=>stops(ctx.createLinearGradient(x,y,u,v),list)
    const polar=(x,y,r,list)=>stops(ctx.createRadialGradient(x,y,0,x,y,r),list)
    const spun=(angle,x,y,list)=>stops(ctx.createConicGradient(angle,x,y),list)
    function wash(x,y,rx,ry,color,opacity=1,angle=0){
     if(rx<=0||ry<=0)return
     ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(rx,ry)
     circle(ctx,0,0,1,polar(0,0,1,[rgba(color,opacity),rgba(color,opacity*.48),rgba(color,0)]))
     ctx.restore()
    }

    const items=values('items',9).map(d=>({...d,pic:load(d.src)}))
    const white='#ffffff',black='#000000',silver=o.metal
    function shine(bright=.96){
     return mix(black,silver,bright)
    }
    const dim=shine(.12)
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt)
     rect(0,0,w,h,paper)
     const N=items.length,columns=min(N,o.columns),rows=ceil(N/columns)
     const d=max(1,min(w/(columns+o.spacing*(columns-1)+2*o.margin),h/(rows+o.spacing*(rows-1)+2*o.margin)))
     const offset=(d+d*o.spacing)
     for(let i=0;i<N;i++){
      const item=items[i],kind=clamp(round(num(item.shape)),0,3)
      const light=c(round(num(item.light,i)))
      const col=i%columns,row=floor(i/columns),span=min(columns,N-row*columns)
      const cx=w/2+(col-(span-1)*.5)*offset,cy=h/2+(row-(rows-1)*.5)*offset
      const mx=x-.5,my=y-.5
      const active=a*exp(-2.3*((x*w-cx)/d)**2)
      const glow=o.bloom*(.91+active*.26),R=o.radius*400
      const bezel=o.caseColor
      const specular=spun(-1.5+mx*.52,0,0,[shine(.35),shine(.09),white,shine(.28),shine(.1),light,shine(.19),shine(.38),shine(.08),shine(.26),shine(.83),shine(.35)])
      ctx.save()
      ctx.translate(cx,cy);ctx.scale(d/400,d/400)
      const hw=199
      // Outer bevel and a shallow concave inner surface.
      rect(-hw,-hw,2*hw,2*hw,linear(-166,-199,65,194,[shine(.34),shine(.08),'#050507','#0c0d0e',rgba(light,.25*glow)]),R)
      rect(-197,-197,394,394,polar(91+mx*50,-217,477,[mix(bezel,silver,.24),bezel,mix(bezel,black,.55),'#050508']),R-1)
      ctx.save();corner(-197,-197,394,394,R-1);ctx.clip()
      wash(-75,-206,289,54,silver,.105)
      wash(16+mx*45,-147+my*34,77,153,black,.24,mx*.44)
      wash(0,24,205,172,black,.95)
      // Two reflections: a broad floor spill and a narrow emitter on the lip.
      ctx.globalCompositeOperation='screen'
      wash(0,204,182,154,light,.17*glow)
      wash(5,173,85,87,light,.24*glow)
      wash(mx*45,198,134,6,light,.42*glow)
      wash(mx*36,199,89,2,light,.85*glow)
      ctx.restore()
      ctx.save();corner(-197,-197,394,394,R-1);ctx.clip();surface(o.grain*1.25,-200,-200,400,400,'soft-light');ctx.restore()
      ctx.translate(0,-2);ctx.scale(o.size/.605,o.size/.605)
      const fit=clamp(num(item.scale,1),.6,min(1.3,.8/o.size))
      ctx.scale(fit,fit)
      const radialEdge=(r,col,lw=1)=>arc(0,0,r,0,tau,col,lw)
      const band=(yy,r,hue,br,lw=1)=>{
        ctx.save();ctx.translate(0,yy)
        arc(0,0,r,.217*PI,.783*PI,linear(0,-r,0,r,[rgba(hue,0),[.78,rgba(hue,0)],rgba(hue,br)]),lw)
        ctx.restore()
      }
      wash(-4,49,174,128,black,1)
      if(kind===0||kind===1){
        circle(ctx,0,5,129,polar(0,0,132,['#000000','#040407',shine(.065),black]))
        radialEdge(129,linear(-60,-107,62,136,[shine(.35),'#07080b',rgba(light,.86*glow)]),1.85)
        ctx.save();ctx.globalCompositeOperation='screen'
        wash(0,111,125,43,light,.38*glow)
        wash(0,122,67,13,light,.76*glow)
        ctx.restore()
        circle(ctx,0,2,123,linear(0,-121,0,123,[shine(.26),'#020305','#07070a',mix(black,light,glow*.52),light]))
        circle(ctx,0,0,120,black)
      }
      if(kind===0){
        // Separate the moving metal body from its stationary studio reflection.
        ctx.save()
        ctx.rotate((x-.5)*4.37)
        ctx.globalAlpha=.76
        show(item.pic,-126,-126,252,252,'contain')
        ctx.restore()
        circle(ctx,0,0,119,linear(0,-119,0,119,[rgba(black,.11),rgba(black,.72),rgba(black,.82)]))
        circle(ctx,0,0,101,spun(PI*.18+mx*.4,0,0,[shine(.07),shine(.33),shine(.1),shine(.21),shine(.08),shine(.34),shine(.086),shine(.55),shine(.12),shine(.07)]))
        radialEdge(101,specular,2.4)
        for(let n=0;n<40;n++)radialEdge(17+n*2.08,rgba(black,.38),.86)
        ctx.save();ctx.rotate((x-.58)*4.24)
        rect(-4,-93,8,26,'#080810',4,shine(.16),1)
        rect(-2,-92,4,22,light,2)
        wash(0,-80,10,26,light,.55)
        ctx.restore()
        circle(ctx,0,0,54,polar(12,-43,99,[shine(.22),shine(.12),shine(.045)]))
        radialEdge(54,shine(.07),4);radialEdge(53,specular,1)
        ctx.save();ctx.beginPath();ctx.arc(0,0,45,0,tau);ctx.clip()
        show(item.pic,-127,-127,254,254,'contain')
        circle(ctx,0,0,47,rgba(black,.32));ctx.restore()
        radialEdge(46,specular,1.3)
        wash(53+mx*22,-89+my*42,79,22,white,.28,.59)
        band(0,116,light,glow*.9,2.3);band(-2,102,light,glow*.68,2.6)
      }else if(kind===1){
        // Concentric glass elements with overlapping iris blades.
        circle(ctx,0,0,118,spun(-.7+mx*.5,0,0,[shine(.64),shine(.095),shine(.28),shine(.09),shine(.55),shine(.12),shine(.26),shine(.64)]))
        radialEdge(116,specular,2.3)
        for(let k=0;k<88;k++){
          const a=k*tau/88,r=k%4===0?103:108
          line(113*cos(a),113*sin(a),r*cos(a),r*sin(a),rgba(black,.76),1.6)
        }
        circle(ctx,0,0,100,shine(.048))
        radialEdge(96,shine(.35),1.4)
        circle(ctx,0,0,92,polar(-8,-30,142,['#283547','#131927','#080b13',light]))
        radialEdge(87,specular,2.1);radialEdge(83,'#050811',3.3)
        const aperture=19+46*(1-x)
        circle(ctx,0,0,77,black)
        ctx.save();ctx.beginPath();ctx.arc(0,0,77,0,tau);ctx.clip()
        for(let j=0;j<o.blades;j++){
          ctx.save();ctx.rotate(j*tau/o.blades+x*1.6)
          const blade=(r,k)=>[r*cos(k),r*sin(k)]
          const b=tau/o.blades
          poly([blade(aperture,0),blade(aperture,b),blade(111,b+.38),blade(111,.38)],linear(0,10,91,45,[shine(.09),shine(.4)]),'#0a0c12',1.25)
          ctx.restore()
        }
        ctx.restore()
        circle(ctx,0,0,82,polar(12+mx*44,6,82,[rgba(light,.077),rgba('#243471',.27),rgba(light,.43),rgba('#040714',.73)]))
        ctx.save();ctx.globalCompositeOperation='screen'
        wash(22+mx*44,-30+my*64,34,11,white,.51,.28)
        wash(50+mx*32,-51+my*19,28,8,white,.82,.59)
        wash(-24+mx*27,39+my*48,20,7,'#45ebea',.37,.28)
        wash(45+mx*22,-51,58,50,white,.21)
        for(let i=0;i<4;i++)band(0,82-i*1.9,light,.65-i*.12,1.7)
        band(1,116,light,.87,3.8)
        ctx.restore()
      }else if(kind===2){
        // A broad mechanical rocker with visible wall thickness and a brushed hinge.
        rect(-81,-128,162,256,'#060608',43,specular,2.9)
        rect(-76,-123,152,246,linear(0,-126,0,126,[black,shine(.2),'#090b0e',rgba(light,glow*.89)]),39)
        const tilt=(.5-y)*21
        rect(-68,-112,136,224,linear(-69,0,69,0,[shine(.07),shine(.23),shine(.2),shine(.1),shine(.35),shine(.12)]),33,black,2.4)
        const top=-112+max(0,tilt),height=212-abs(tilt)
        rect(-66,top,132,height,linear(0,top,0,top+height,[[0,shine(.28)],[.035,shine(.62)],[.13,shine(.33)],[.41,shine(.11)],[.71,shine(.17)],[.98,shine(.095)],[1,rgba(light,.53)]]),32,specular,1.8)
        ctx.save();corner(-66,top,132,height,32);ctx.clip();surface(o.grain,-69,-116,138,238)
        wash(36+mx*45,top+9,60,8,white,.35)
        ctx.restore()
        rect(-19,top+42,38,7,black,3.5,shine(.4))
        rect(-16,top+43.5,32,4,light,2)
        ctx.save();ctx.globalCompositeOperation='screen'
        wash(0,top+46,46,15,light,.54)
        wash(0,113,83,27,light,.31*glow)
        wash(0,117,55,7,light,.83*glow)
        ctx.restore()
        for(let j=0;j<4;j++)rect(-39,top+height-54+j*8,78,3,shine(.046),1.5,shine(.27),.63)
      }else{
        wash(0,89,109,68,light,glow*.67)
        show(item.pic,-123,-123,246,246,'contain')
      }
      ctx.restore()
     }
    }
  }
}
