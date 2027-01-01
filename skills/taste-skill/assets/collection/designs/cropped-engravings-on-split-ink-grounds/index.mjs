// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "Georgia, serif",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Shift three engraved natural history plates",
  "paper": "#f8f6f0",
  "grain": 0.11,
  "seed": 233,
  "gap": 0.038,
  "radius": 0.015,
  "movement": 0.065,
  "weight": 1,
  "items": [
    {
      "plate": "scallop",
      "src": "",
      "x": 0.51,
      "y": 0.49,
      "size": 1.43,
      "turn": 25,
      "seam": 0.72,
      "left": "#dfdfd1",
      "right": "#a3c4c6",
      "ink": "#152c35",
      "grid": "lines",
      "negative": false
    },
    {
      "plate": "dial",
      "src": "",
      "x": 0.51,
      "y": 0.83,
      "size": 1.65,
      "turn": -8,
      "seam": 0.51,
      "left": "#f9edda",
      "right": "#fab783",
      "ink": "#231b21",
      "grid": "dots",
      "negative": false
    },
    {
      "plate": "radiolarian",
      "src": "",
      "x": 0.69,
      "y": 0.45,
      "size": 0.99,
      "turn": 9,
      "seam": 0.22,
      "left": "#b8b958",
      "right": "#222636",
      "ink": "#fff4d8",
      "grid": "none",
      "negative": true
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
  const limits={"seed":[0,4294967295,1],"grain":[0,0.34,0.005],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"gap":[0,0.13,0.002],"radius":[0,0.14,0.001],"weight":[0.5,2,0.05],"movement":[0,0.2,0.005]}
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
  const host=element('div',root,'view-cropped-engravings-on-split-ink-grounds')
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

    const plates=values('items',9).map((v,i)=>({...defaults.items[i%3],...v,img:load(v.src)}))
    function etch(v,index,side){
     const image=element('canvas'),s=image.width=image.height=side
     const g=image.getContext('2d',{willReadFrequently:true}),rng=random(o.seed+index*221)
     g.translate(s*.5,s*.5);g.scale(s/1000,s/1000)
     g.strokeStyle=g.fillStyle=v.ink
     const dash=(width,alpha=1)=>{g.lineWidth=o.weight*width;g.globalAlpha=clamp(alpha);g.stroke()}
     const path=(n,point,width=1,opacity=1)=>{
       g.beginPath()
       for(let i=0;i<=n;i++){const p=point(i/n,i);g.lineTo(p[0],p[1])}
       dash(width,opacity)
     }
     const spoke=(a,ri,ro,b=1,opacity=1)=>path(1,u=>[cos(a)*lerp(ri,ro,u),sin(a)*lerp(ri,ro,u)],b,opacity)
     const ring=(r,b=1,opacity=1,x=0,y=0)=>{g.beginPath();g.arc(x,y,r,0,tau);dash(b,opacity)}
     if(v.img?.naturalWidth){
       show(v.img,-500,-500,1000,1000,'contain',.5,.5,g)
       g.setTransform(1,0,0,1,0,0)
       const mask=g.getImageData(0,0,s,s),data=mask.data,ink=rgb(v.ink)
       for(let i=0;i<data.length;i+=4){
          let l=(data[i]*.26+data[i+1]*.62+data[i+2]*.12)/255
          data[i+3]*=clamp((v.negative?l:1-l)*1.35-.08)
          for(let j=0;j<3;j++)data[i+j]=ink[j]
       }
       g.putImageData(mask,0,0);return image
     }
     if(v.plate==='dial'){
       for(let [r,l] of [[490,5],[483,1.2],[473,2.4],[438,2],[429,.9],[378,2],[373,1],[351,2],[317,1.2],[313,2.7],[307,1],[275,1],[210,1.2],[204,2],[61,2],[55,1],[28,2],[12,3],[7,1]])ring(r,l)
       for(let i=0;i<720;i++){
          const a=i/720*tau
          spoke(a,473,473-(i%10===0?34:i%2===0?20:11),i%10===0?2.2:1.25)
          if(i%2===0)spoke(a,351,351-(i%10===0?34:14),1.25)
       }
       for(let i=0;i<36;i++){
         let a=tau*i/36
         g.save();g.rotate(a)
         g.font='bold 23px '+o.font;g.textAlign='center';g.textBaseline='middle'
         g.fillText(String(i*10)+'°',0,-401)
         g.restore()
       }
       for(let i=0;i<32;i++){
         let a=tau*i/32
         const r=i%8===0?303:i%4===0?273:i%2===0?195:143,b=i%4===0?.37:.236
         const vertex=(t,R)=>[R*cos(t),R*sin(t)]
         for(let k of [-1,1]){
           let p=vertex(a,55),q=vertex(a+k*b,95),z=vertex(a,r)
           for(let j=0;j<(k===1?17:4);j++){
              const u=j/(k===1?17:4)
              path(1,l=>[lerp(lerp(p[0],q[0],u),z[0],l),lerp(lerp(p[1],q[1],u),z[1],l)],k===1?1.52:1,k===1?.93:.55)
           }
           path(2,(u,i)=>[p,q,z][i],2)
         }
         if(i%4){
           ring(7,1.7,1,cos(a)*288,sin(a)*288)
           spoke(a,217,275,1,.62)
         }
       }
       for(let i=0;i<170;i++){
         const a=tau*i/170
         spoke(a,28,42+rng()*10,1.24,.88)
       }
       for(let i=0;i<6500;i++){let a=tau*rng(),r=202+rng()*109;g.globalAlpha=rng();g.fillRect(r*cos(a),r*sin(a),rng()*2.2,1.3)}
     }else if(v.plate==='radiolarian'){
       const point=(a,r)=>[cos(a)*r,sin(a)*r]
       for(let j=0;j<42;j++){
         let a=tau*j/42,r=305+rng()*179,d=r-295
         for(let sign of [-1,1])path(24,t=>point(a+sign*(1-t)*.026+.004*sin(3*t),295+d*t),1.6,.89)
         path(10,t=>point(a,295+d*t),1,.7)
         for(let k=0;k<8;k++){
           let t=k/8;path(1,l=>point(a+lerp(-1,1,l)*.024*(1-t),297+d*t),1.4)
         }
         if(j%3===0)ring(5,1.6,1,...point(a,r))
       }
       for(let j=0;j<14;j++){
         const lo=j/14,hi=(j+1)/14,R=t=>331*sin(t*PI*.5)
         const n=max(7,round(77*R((lo+hi)/2)/331))
         for(let i=0;i<n;i++){
           let a=tau*(i+.5*(j%2))/n,dr=R(hi)-R(lo),mid=(R(lo)+R(hi))*.5
           g.save();g.rotate(a);g.translate(mid,0)
           const rx=max(1,dr*.48),ry=PI*mid/n
           for(let m=0;m<3;m++){
             g.beginPath();g.ellipse(.5*m,-m*.75,rx*(1-m*.19),ry*(.98-m*.19),.04,0,tau)
             dash(m===0?1.5:1.1,m===0?.93:.68)
           }
           path(12,t=>[rx*.51*cos(PI*t),ry*.52*sin(PI*t)],1.8,.87)
           g.restore()
         }
       }
       for(let j=0;j<18;j++){
         let a=tau*(j+.26)/18,r=80+220*(.5+.45*sin(j*91))
         let A=point(a,r),B=point(a+.12,330+126*(.5+.5*cos(j*32)))
         for(let k=0;k<8;k++)path(10,t=>[lerp(A[0]+sin(a)*(k-4)*3.2,B[0],t),lerp(A[1]-cos(a)*(k-4)*3.2,B[1],t)],1.2,1)
         for(let k=0;k<4;k++)ring(16-k*3,2,1,...A)
       }
       ring(332,2.6)
     }else{
       const edge=u=>1+(.011+.006*cos(u*18))*sin(PI*2*(u*21+.17))+.006*sin(117*u)
       const sample=(u,t)=>{
         const a=(u-.5)*2.82+.028*sin(u*6)*t
         let R=(827-356*pow(abs(u-.5)*2,2.18))*edge(u)
         let r=lerp(10,R,t)
         return [r*sin(a)*.715+(1-t)*27*sin(u*4),393-r*cos(a)]
       }
       for(let i=0;i<=880;i++){
         let u=i/880,f=sin(tau*21*u),base=.13+.87*pow(.5+.5*f,1.72)
         let end=rng()<.8?1:.4+.59*rng()
         path(54,t=>sample(u+.00065*sin(t*19+i*.11),lerp(.013,end,t)),.7+base*1.29,.21+base*.73)
       }
       // All 130 shell ridges use the same angular samples.
       const scan=range(561,i=>{
         const u=i/560
         return {phase:u*32,a:(u-.5)*2.82,b:.028*sin(u*6),R:(827-356*pow(abs(u-.5)*2,2.18))*edge(u),skew:sin(u*4)}
       })
       for(let j=0;j<130;j++){
         const t=.04+.96*pow(j/129,.85),width=j%12===0?1.9:.7+rng()*.52
         g.beginPath()
         for(const p of scan){
           const q=t+.0025*sin(p.phase+t*8)+.0023*(rng()-.5),a=p.a+p.b*q,r=lerp(10,p.R,q)
           g.lineTo(r*sin(a)*.715+(1-q)*27*p.skew,393-r*cos(a))
         }
         dash(width,j%12===0?.85:.46)
       }
       for(let j=0;j<4500;j++){
         let u=rng(),t=rng()
         path(4,m=>sample(u+.0001*m,t-.014*m),1.25,.25+.57*rng())
       }
       path(600,u=>sample(u,1),2.8)
       for(let u of [0,1])path(56,t=>sample(u,t),3.1)
     }
     g.setTransform(1,0,0,1,0,0)
     const raster=g.getImageData(0,0,s,s),px=raster.data
     for(let j=3;j<px.length;j+=4)if(px[j])px[j]*=rng()<.052?.12:.73+.39*rng()
     g.putImageData(raster,0,0)
     return image
    }
    const sheet=element('canvas');sheet.width=sheet.height=315
    const gt=sheet.getContext('2d'),noise=gt.createImageData(315,315),rnd=random(o.seed)
    const bytes=noise.data
    for(let k=0;k<bytes.length;k+=4){
     const v=rnd()>.5?0:255
     bytes[k]=bytes[k+1]=bytes[k+2]=v;bytes[k+3]=round(254*rnd())
    }
    gt.putImageData(noise,0,0)
    const pattern=ctx.createPattern(sheet,'repeat')
    return(w,h,t,dt,ratio)=>{
     const [x,y,a]=follow(dt),N=plates.length
     rect(0,0,w,h,paper)
     let cols=1,size=0
     for(let m=1;m<=N;m++){
       let step=min(w/(m+o.gap*(m-1)+.14),h/(ceil(N/m)*1.25+o.gap*(ceil(N/m)-1)+.14))
       if(step>size){cols=m;size=step}
     }
     const tall=size*1.25,gap=size*o.gap,n=ceil(N/cols)
     for(let [i,v] of plates.entries()){
       const row=floor(i/cols),count=min(N-cols*row,cols)
       const left=(w-(size+gap)*count+gap)*.5+(i%cols)*(size+gap),top=(h-(tall+gap)*n+gap)*.5+row*(tall+gap)
       const seam=size*clamp(num(v.seam,.5)),s=size*clamp(num(v.size,1),.2,3.8)
       let side=round(clamp(s*ratio*1.9,590,1580)),ready=!!v.img?.naturalWidth
       if(!v.cache||v.cache.width!==side||ready!==v.ready){v.cache=etch(v,i,side);v.ready=ready}
       ctx.save();ctx.translate(left,top);corner(0,0,size,tall,size*o.radius);ctx.clip()
       rect(0,0,size,tall,v.left);rect(seam,0,size,tall,v.right)
       if(v.grid==='lines'){
         const d=size/34
         for(let j=0;j<36;j++)line(seam+j*d,0,seam+j*d,tall,rgba(v.ink,j%5===0?.37:.2),.75)
         for(let j=0;j<45;j++)line(seam,j*d,size,j*d,rgba(v.ink,j%5===0?.37:.2),.75)
       }else if(v.grid==='dots'){
         let d=size/20
         for(let X=d/2;X<seam;X+=d)for(let Y=d/2;Y<tall;Y+=d)circle(ctx,X,Y,max(.38,d*.044),rgba(v.ink,.46))
       }
       ctx.save();ctx.translate(size*(num(v.x,.5)+(x-.5)*o.movement),tall*(num(v.y,.5)+(y-.5)*o.movement))
       ctx.rotate(rad*num(v.turn)+(x-.5)*o.movement*1.45)
       ctx.drawImage(v.cache,-s/2,-s/2,s,s);ctx.restore()
       ctx.globalAlpha=o.grain;rect(0,0,size,tall,pattern)
       ctx.restore()
     }
    }
  }
}
