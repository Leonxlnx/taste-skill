// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "paper": "#fffdf8",
  "label": "Scrub a rhythm exercise on two illustrated beat pads",
  "colors": [
    "#ea6429",
    "#ffb438",
    "#217cda",
    "#6048c9",
    "#ccbaff",
    "#fe6652",
    "#09a893",
    "#a7eece"
  ],
  "ink": "#242147",
  "cream": "#fff6dc",
  "gold": "#ffd034",
  "white": "#ffffff",
  "speed": 0.79,
  "depth": 21,
  "radius": 36,
  "tilt": 0.54,
  "fit": 0.96,
  "gap": 0.019,
  "bounce": 1,
  "items": [
    {
      "model": "drums",
      "name": "Fox",
      "turn": 12,
      "fur": 0,
      "lining": 1,
      "shirt": 2,
      "tile": 5,
      "src": ""
    },
    {
      "model": "piano",
      "name": "Rabbit",
      "turn": -13,
      "fur": 4,
      "lining": 5,
      "shirt": 3,
      "tile": 6,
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
  const limits={"speed":[0,4,0.05],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"depth":[10,32,0.5],"radius":[15,48,1],"tilt":[0.38,0.67,0.01],"fit":[0.68,0.99,0.01],"gap":[0,0.16,0.002],"bounce":[0,1.4,0.01]}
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
  const host=element('div',root,'view-app-tiles-as-miniature-stages-for-illustrated-actions')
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

    const models=values('items',6).map(v=>({...v,image:load(v.src)})),dark=o.ink,milk=o.cream,white=o.white,gold=o.gold
    function local(x,y,a,f){ctx.save();ctx.translate(x,y);ctx.rotate(a);f();ctx.restore()}
    function path(d,fill){ctx.fillStyle=fill;ctx.fill(new Path2D(d))}
    function oval(x,y,w,h,fill,a=0){ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,tau);ctx.fillStyle=fill;ctx.fill()}
    function sparkle(x,y,r,fill){local(x,y,0,()=>{ctx.scale(r,r);path('M0 -1 Q.1 -.12 1 0 Q.1 .1 0 1 Q-.1 .1 -1 0 Q-.1 -.12 0 -1',fill)})}
    function paintModel(v,phase,index){
     const rabbit=v.model==='piano',fur=c(round(num(v.fur))),lining=c(round(num(v.lining))),shirt=c(round(num(v.shirt))),tile=c(round(num(v.tile)))
     const angle=clamp(num(v.turn),-18,18)*rad,A=cos(angle),B=sin(angle),tilt=o.tilt
     const beat=sin(phase),pulse=cos(phase),base=.5-.5*cos(2*phase)
     const bounce=o.bounce,hit=sign=>pow(max(0,sign*beat),4)
     const bodyX=(rabbit?15:6)*pulse*bounce,bodyY=(rabbit?-59:-48)-(rabbit?8:4)*bounce*base
     const floorY=103
     function plane(depth,f){ctx.save();ctx.translate(0,floorY+depth);ctx.transform(A,B*tilt,-B,A*tilt,0,0);f();ctx.restore()}
     function project(u,v,d=0){return [A*u-B*v,floorY+tilt*(B*u+A*v)+d]}
     const baseline=mix(tile,dark,.31)
     for(let z=o.depth;z>0;z-=1.5)plane(z,()=>rect(-154,-128,308,256,baseline,o.radius))
     plane(0,()=>{
       rect(-154,-128,308,256,tile,o.radius)
       rect(-148,-122,296,244,white,o.radius-4)
       rect(-134,-108,268,216,mix(tile,white,.9),o.radius-8)
       oval(2,-39,95,58,rgba(dark,.11))
     })
     let feet=[],pads=[]
     if(!rabbit){
       plane(0,()=>{
        for(let i=0;i<8;i++){
          const n=(sin(phase*.5+i*.86)+1)/2
          rect(-104+27*i,88,21,6,i<4?tile:rgba(tile,.26+.61*n),4)
        }
       })
       for(const sign of [-1,1]){
         const push=hit(sign)*bounce
         const u=sign*65,v=43,level=-17+push*7
         for(let z=0;z>=level;z-=1.1)plane(z,()=>circle(ctx,u,v,48,mix(gold,tile,.53)))
         plane(level,()=>{
            circle(ctx,u,v,48,gold)
            circle(ctx,u,v,38,mix(gold,white,.21+.51*push))
            arc(u,v,42,PI*1.04,PI*1.63,rgba(white,.88),3.7,'round')
         })
         pads.push(project(u,v,level))
         feet.push(project(sign*28,-31,0))
       }
     }else{
       plane(0,()=>rect(-131,-95,262,190,baseline,18))
       for(let i=0;i<5;i++){
          let sign=i===1?-1:i===3?1:0
          const emphasis=sign?hit(sign)*bounce:0
          let level=-11+emphasis*7,x=-123+50*i
          for(let z=0;z>=level;z-=1)plane(z,()=>rect(x,-86,46,168,sign?mix(gold,tile,.48):mix(white,tile,.4),9))
          plane(level,()=>rect(x,-86,46,168,sign?mix(gold,white,.38*(1-emphasis)):white,9))
          if(sign)feet.push(project(sign*50,24,level))
       }
       for(let i of [1,2,4]){
         plane(-12,()=>rect(-141+50*i,-86,29,79,dark,6))
         plane(-18,()=>rect(-141+50*i,-86,29,79,mix(dark,tile,.48),6))
       }
     }
     if(!rabbit){
       local(bodyX-30,bodyY+55,-.14*pulse,()=>{
        path('M17 7 C-9 -29 -41 -35 -68 -53 C-88 -66 -82 -91 -109 -104 C-142 -32 -92 24 -34 26 Q-4 30 17 7',fur)
        path('M-109 -104 C-124 -71 -122 -54 -114 -32 L-103 -49 L-87 -35 L-82 -63 Q-96 -99 -109 -104',milk)
       })
     }else oval(bodyX+53,bodyY+59,26,25,white)
     for(let j=0;j<2;j++){
       const sign=j*2-1,[fx,fy]=feet[j],lift=rabbit?bounce*41*max(0,-sign*beat):0
       const x=fx+sign*lift*.33,y=fy-lift
       oval(fx,fy,23-lift*.16,7,rgba(dark,.18-lift*.002))
       const thigh=bodyX+sign*24
       line(thigh,bodyY+65,thigh+sign*11,y-42,dark,27)
       line(thigh+sign*11,y-42,x,y-13,dark,26)
       local(x,y,sign*lift*.004,()=>{
          rect(-21,-28,43,26,milk,12)
          rect(-23,-17,46,17,tile,8)
          rect(-22,-7,44,7,dark,4)
          line(-5,-19,4,-19,white,3)
       })
     }
     local(bodyX,bodyY,0,()=>{
        path('M-36 8 Q0 -10 36 8 L50 54 Q53 79 30 83 Q0 90 -30 83 Q-53 79 -50 54Z',shirt)
        path('M-34 74 Q0 86 34 74 Q35 83 21 86 L-18 86 Q-35 84 -34 74',mix(shirt,dark,.28))
        if(!show(v.image,-16,46,32,28,'contain')){
          for(let i=-2;i<=2;i++){let R=10-abs(i)*2.5;line(i*6,59-R,i*6,59+R,milk,3.8)}
        }
     })
     for(let j=0;j<2;j++){
        const sign=j*2-1
        let x,y
        if(!rabbit){
          const [px,py]=pads[j],amount=(1-hit(sign))*bounce
          let X=px+sign*14*amount,Y=py-12-47*amount
          x=X+sign*13+13*amount;y=Y-46+8*amount
          line(bodyX+sign*36,bodyY+31,x,y,shirt,29)
          line(x,y,X,Y,dark,8)
          circle(ctx,X,Y,13,dark);circle(ctx,X-2,Y-3,8.5,lining)
          if(hit(sign)>.64)for(let k=-1;k<=1;k++){
             let a=sign>0?-.44:PI+.44
             a+=k*.57
             line(X+19*cos(a),Y+19*sin(a),X+30*cos(a),Y+30*sin(a),tile,4)
          }
        }else{
          x=bodyX+sign*(89+9*base)
          y=bodyY+15+sign*33*beat
          line(bodyX+sign*32,bodyY+32,bodyX+sign*63,bodyY+42+sign*8*beat,shirt,27)
          line(bodyX+sign*63,bodyY+42+sign*8*beat,x,y,shirt,25)
          line(x,y,x+sign*8,y-10,fur,16)
          line(x,y,x-sign*13,y-12,fur,11)
        }
        if(!rabbit)circle(ctx,x,y,18,mix(shirt,dark,.24))
        circle(ctx,x,y,16,fur)
        if(!rabbit)oval(x-sign*6,y+5,9,7,mix(fur,lining,.55))
     }
     local(bodyX,bodyY-12,rabbit?.102*beat:-.061*pulse,()=>{
        if(rabbit){
          for(let sign of [-1,1]){
            local(sign*29,-41,sign*.28+.091*sin(phase-.61),()=>{
              rect(-19,-87,38,103,fur,19);rect(-10,-73,20,78,mix(lining,white,.26),13)
            })
          }
        }else{
          arc(0,-16,68,PI,2*PI,dark,10,'round')
          for(let s of [-1,1]){
            local(0,0,0,()=>{
              ctx.scale(s,1)
              path('M8 -42 Q51 -92 62 -80 Q70 -69 54 -11Z',fur)
              path('M26 -39 L52 -66 Q57 -60 49 -20Z',mix(fur,dark,.51))
            })
          }
        }
        rect(-66,-58,132,108,fur,53)
        if(!rabbit)path('M-63 -8 Q-31 -5 -3 25 Q32 -4 63 -8 Q64 54 0 54 Q-59 54 -63 -8',milk)
        else oval(0,22,32,24,milk)
        if(!rabbit){
          for(let s of [-1,1]){
             rect(61*s-10,-24,20,45,dark,9)
             rect(69*s-6,-17,12,30,shirt,6)
          }
        }
        const blink=1-.94*pow(max(0,cos(phase*.46+index+2)),67)
        for(let sign of [-1,1]){
          const x=sign*25
          if(rabbit){
            arc(x,3,10,PI+.19,2*PI-.19,dark,5.2,'round')
          }else{
            oval(x,-4,12,16*blink,white)
            oval(x+3*pulse,1,7,10*blink,dark)
            if(blink>.5)circle(ctx,x+3*pulse+2,-2,2.4,white)
          }
          oval(sign*44,14,9,5,rabbit?mix(lining,white,.37):mix(lining,white,.21))
        }
        if(!rabbit)path('M-10 15 Q0 10 10 15 Q10 26 0 27 Q-10 26 -10 15',dark)
        else{
          oval(0,11,5,3.5,dark)
          path('M-14 20 Q0 24 14 20 Q12 39 0 39 Q-12 39 -14 20',dark)
          oval(0,34,7,4,lining)
        }
     })
     if(rabbit){
       sparkle(113,-62,9+4*base,gold);sparkle(-105,-128,11-3*base,tile)
     }else{
       sparkle(115,-93,13-3*base,gold);sparkle(138,-66,6+3*base,shirt)
     }
    }
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt),N=models.length,phase=2.7*t+(x-.5)*tau
     rect(0,0,w,h,paper)
     let D=0,cols=1,W=380,H=481,G=W*o.gap
     for(let k=1;k<=N;k++){
       let step=min(w/(k*(W+G)-G),h/(ceil(N/k)*(H+G)-G))
       if(step>D){D=step;cols=k}
     }
     D*=o.fit;const rows=ceil(N/cols)
     for(let [i,v] of models.entries()){
       let row=floor(i/cols),count=min(cols,N-row*cols)
       const cx=w/2+((i%cols)-(count-1)/2)*D*(W+G),cy=h/2+(row-(rows-1)/2)*D*(H+G)
       ctx.save();ctx.translate(cx,cy-7*D);ctx.scale(D,D);paintModel(v,phase+i*1.78,i);ctx.restore()
     }
    }
  }
}
