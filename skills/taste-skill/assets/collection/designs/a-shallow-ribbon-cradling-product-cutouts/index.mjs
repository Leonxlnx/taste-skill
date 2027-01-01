// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Roll a satin band beneath two glass vessels",
  "paper": "#fcf9f4",
  "colors": [
    "#ebe2d7",
    "#b08a5e",
    "#f6e5c4",
    "#fffdf3",
    "#6b4c30"
  ],
  "items": [
    {
      "src": "media/ceramics/met-239764.webp",
      "profile": "239764",
      "height": 0.81,
      "contact": 0.993,
      "foot": 0.65
    },
    {
      "src": "media/ceramics/met-249998.webp",
      "profile": "249998",
      "height": 1,
      "contact": 0.993,
      "foot": 0.23
    }
  ],
  "baseline": 0.734,
  "height": 0.539,
  "gap": 0.038,
  "band": 0.176,
  "leftLift": 0.442,
  "rightLift": 0.327,
  "roll": 0.6,
  "threads": 62,
  "sheen": 0.78,
  "shadow": 0.68,
  "grain": 0.018,
  "seed": 9810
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
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"baseline":[0.6,0.79,0.01],"height":[0.32,0.68,0.01],"gap":[0,0.16,0.005],"band":[0.12,0.29,0.005],"leftLift":[0.15,0.66,0.01],"rightLift":[0.12,0.59,0.01],"roll":[0.1,0.95,0.01],"threads":[5,110,1],"sheen":[0.18,0.99,0.01],"shadow":[0,1,0.01]}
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
  const host=element('div',root,'view-a-shallow-ribbon-cradling-product-cutouts')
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
     if(typeof o.resolveImage==='function'){
       const shot=o.resolveImage(src)
       if(shot?.naturalWidth&&shot.naturalHeight&&(shot.nodeName==='CANVAS'||shot.nodeName==='IMG')){
         imageCache.set(src,shot)
         return shot
       }
     }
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

    const cutouts=new Map(),templates={"239764":[360,360,76,36,190,290,"M136 63Q107 57 125 43C139 36 208 33 220 43Q235 58 203 61C203 74 217 128 208 135C221 144 261 189 264 224C272 292 223 326 171 326C89 325 53 246 94 189C111 164 112 146 136 135C128 123 139 82 136 63Z"],"249998":[360,360,93,35,173,280,"M148 55Q129 38 151 37Q224 32 226 42Q226 48 215 53L216 57Q230 59 234 75L235.5 110Q294 151 238 239L197 289L196 296Q208 315 182 315Q151 312 165 294L167 289C105 236 55 161 131 108Q129 63 148 55ZM148 101Q162 103 159 75L152 68Q140 67 148 101ZM205 78Q208 109 223 97Q228 63 213 65Q208 67 205 78Z"]}
    // Cropping is independent of the display resolution. The optional profile
    // clips a photographic object before the small alpha-bound pass.
    function cut(img,profile=''){
     if(!img?.naturalWidth)return null
     const key=img.src+'#'+profile
     if(cutouts.has(key))return cutouts.get(key)
     let pic=img,sw=img.naturalWidth,sh=img.naturalHeight
     const tpl=templates[profile]
     if(Array.isArray(tpl)&&abs(sw/sh-tpl[0]/tpl[1])<.006){
        const [pw,ph,ox,oy,mw,mh,d]=tpl,z=min(4,sh/ph)
        pic=element('canvas');sw=pic.width=ceil(mw*z);sh=pic.height=ceil(mh*z)
        const p=pic.getContext('2d')
        p.scale(z,z);p.translate(-ox,-oy)
        p.clip(new win.Path2D(d),'evenodd')
        p.drawImage(img,0,0,pw,ph)
     }
     const thumb=element('canvas'),k=min(1,430/max(sw,sh)),A=thumb.width=max(1,round(sw*k)),B=thumb.height=max(1,round(sh*k))
     const g=thumb.getContext('2d',{willReadFrequently:true})
     g.drawImage(pic,0,0,A,B)
     let left=A,right=0,top=B,bottom=0
     try{
        const p=g.getImageData(0,0,A,B).data
        for(let i=0;i<A*B;i++)if(p[i*4+3]>35){
          const x=i%A,y=floor(i/A)
          left=min(left,x);right=max(right,x+1)
          top=min(top,y);bottom=max(bottom,y+1)
        }
     }catch{}
     if(left>=right||top>=bottom){left=top=0;right=A;bottom=B}
     const sx=left*sw/A,sy=top*sh/B,cw=(right-left)*sw/A,ch=(bottom-top)*sh/B
     const box={pic,aspect:cw/ch,paint(x,y,a,b,p=ctx){if(a>0&&b>0)p.drawImage(pic,sx,sy,cw,ch,x,y,a,b)}}
     cutouts.set(key,box)
     return box
    }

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

    function mist(x,y,rx,ry,tone,alpha,turn=0){
     if(!(rx>0&&ry>0&&alpha>0))return
     ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale(rx,ry)
     const g=stops(ctx.createRadialGradient(0,0,0,0,0,1),[[0,rgba(tone,alpha)],[.39,rgba(tone,alpha*.55)],[.77,rgba(tone,alpha*.105)],[1,rgba(tone,0)]])
     circle(ctx,0,0,1,g);ctx.restore()
    }
    const linear=(x,y,X,Y,palette)=>stops(ctx.createLinearGradient(x,y,X,Y),palette)

     const pieces=values('items',6).map(v=>({v,img:load(v.src)}))
     return(w,h,t,dt)=>{
        const [u,v]=follow(dt),mid=w*.5,cy=h*o.baseline,e=min(w,h*1.78)
        rect(0,0,w,h,linear(0,h,w*.66,-h*.36,[c(0),paper,mix(paper,c(2),.2)]))
        const row=pieces.map(({v,img})=>{
          const shape=cut(img,v.profile),B=clamp(num(v.height,1),.3,1.3)
          return {shape,A:B*(shape?.aspect||.62),B,contact:clamp(num(v.contact,1),.8,1),foot:clamp(num(v.foot,.6),.15,1)}
        })
        const units=row.reduce((n,r)=>n+r.A,0)+o.gap*(row.length-1)
        const z=min(h*o.height,(cy-.089*h)/max(...row.map(r=>r.B)),min(w*.68,.95*e)/units)
        const bodyWidth=units*z,clear=min(w*.405,bodyWidth*(row.length===1?.26:.355)),liftLeft=o.leftLift*h,liftRight=o.rightLift*h
        const band=min(h*.31,w*.32,h*o.band*(1+.1*(v-.5)))
        // The width at the flat tangent follows the feet while the outer selvages narrow.
        const count=140,profile=range(count+1,i=>{
           const a=i/count,x=w*a,side=x>mid?1:-1,q=max(0,(abs(x-mid)-clear)/max(1,mid-clear))
           const arch=.5-.5*cos(q*PI)
           const bend=side<0?liftLeft:liftRight
           const y=cy-bend*arch+sin(q*PI*1.23)*(u-.5)*band*side*.68+max(q-.74,0)**2*h*.84
           const twist=(1-o.roll*arch*.76)*(.85+.15*cos(q*7+(u-.5)*1.8*smooth(0,.27,q)))
           return [x,y,band*twist]
        })
        const edge=(entry,r)=>[entry[0],entry[1]+entry[2]*r]
        const metallic=linear(0,0,w,0,[[0,c(2)],[.12+.05*(u-.5),c(3)],[.258,c(2)],[.353,mix(c(1),c(2),.63)],[.534,c(2)],[.68,c(3)],[.81+.08*(u-.5),mix(c(1),c(2),.45)],[.925,c(3)],[1,c(2)]])
        const outline=(a,b)=>[...profile.map(p=>edge(p,a)),...profile.slice().reverse().map(p=>edge(p,b))]
        mist(mid,cy+.43*band,bodyWidth*.89+band,band*.91,c(4),o.shadow*.32)
        poly(outline(-.56,.54),metallic)
        const rand=random(o.seed)
        for(let i=0;i<o.threads;i++){
           let d=(i+rand())/o.threads
           let shade=(.5+.5*cos(d*8+u))*.21+rand()*.16
           poly(profile.map(p=>edge(p,d*1.077-.55)),'',rgba(rand()>.36?c(3):c(1),shade*o.sheen),max(.4,band/o.threads*.7))
        }
        for(const n of [-.54,-.518,.499,.52])poly(profile.map(p=>edge(p,n)),'',rgba(n<0?c(3):c(1),.35),max(.42,band*.009))
        let xx=mid-bodyWidth*.5
        for(const r of row){
          const A=r.A*z,B=r.B*z,X=xx+A*.5,Y=cy+band*.033
          const foot=A*r.foot
          mist(X+A*.075,Y,A*.88,min(.178*B,band*.51),c(4),o.shadow*.42)
          mist(X+foot*.1,Y,foot*.85,min(B*.045,band*.29),c(4),o.shadow*.76)
          mist(X,Y,foot*.68,B*.016,'#140c0a',o.shadow)
          r.shape?.paint(xx,Y-B*r.contact,A,B)
          xx+=A+o.gap*z
        }
        stipple()
     }
  }
}
