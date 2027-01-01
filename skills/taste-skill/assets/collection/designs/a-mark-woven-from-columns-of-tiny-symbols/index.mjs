// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "image": "media/studies/ringed-planet-high-contrast.png",
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.16,
  "follow": true,
  "returnHome": false,
  "text": "S",
  "mode": "Image",
  "mask": "Alpha",
  "weight": 820,
  "threshold": 0.42,
  "label": "Advance the orbital seal",
  "paper": "#0d1016",
  "colors": [
    "#fffef3",
    "#ff9c4c"
  ],
  "oneInk": false,
  "transparent": false,
  "alphabet": [
    {
      "name": "Stem",
      "path": "M-34 -50H34V50H-34Z",
      "turn": 0
    },
    {
      "name": "Express",
      "path": "M0 -50L50 0H19V48H-19V0H-50Z",
      "turn": 0
    },
    {
      "name": "Turn",
      "path": "M-50 13L0 -47L50 13V49L0 -9L-50 49Z",
      "turn": 0
    },
    {
      "name": "Fork",
      "path": "M-49 -50H-20V-11H20V-50H49V15H15V50H-15V15H-49Z",
      "turn": 0
    },
    {
      "name": "Pole star",
      "path": "M0 -50L14 -15L50 0L14 15L0 50L-14 15L-50 0L-14 -15Z",
      "turn": 0
    },
    {
      "name": "Port",
      "path": "M-49 -49H49V49H-49Z M-24 -24H24V24H-24Z",
      "turn": 0
    },
    {
      "name": "Rail",
      "path": "M-43 -50H-10V50H-43Z M10 -50H43V50H10Z",
      "turn": 0
    },
    {
      "name": "Rise",
      "path": "M-47 -50H-21V17H49V46H-47Z",
      "turn": 0
    }
  ],
  "guides": [
    {
      "fromX": 0.193,
      "fromY": 0.807,
      "toX": 0.807,
      "toY": 0.193,
      "reach": 0.082
    }
  ],
  "orientation": "Guided",
  "direction": "Forward",
  "border": true,
  "frameWidth": 0.102,
  "cornerRadius": 0.071,
  "columns": 37,
  "rows": 61,
  "margin": 0.054,
  "coverage": 0.365,
  "size": 0.894,
  "extent": 0.661,
  "offsetX": 0,
  "offsetY": 0,
  "turn": 0,
  "detailCutoff": 206,
  "seed": 137,
  "phase": 0.118,
  "speed": 0.38,
  "period": 9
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
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"weight":[200,900,10],"threshold":[0.08,0.96,0.01],"frameWidth":[0.049,0.165,0.001],"cornerRadius":[0,0.48,0.001],"columns":[13,71,1],"rows":[17,98,1],"margin":[0.012,0.194,0.001],"coverage":[0.18,0.79,0.005],"size":[0.54,0.97,0.002],"extent":[0.3,0.974,0.001],"offsetX":[-0.45,0.45,0.005],"offsetY":[-0.45,0.45,0.005],"turn":[-180,180,1],"detailCutoff":[70,380,1],"phase":[0,1,0.001],"period":[3,36,0.25]}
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
  const host=element('div',root,'view-a-mark-woven-from-columns-of-tiny-symbols')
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
    const art=load(o.image)
    // Separable squared Euclidean distance transform using a lower envelope of parabolas.
    function boundaryField(image,o){
     const M=704
     let texture=null,distances=null
     const site=new Int32Array(M),edge=new Float64Array(M+1),values=new Float64Array(M)
     function encode(list,from,step){
      let k=0
      site[0]=0;edge[0]=-Infinity;edge[1]=Infinity
      for(let i=0;i<M;i++)values[i]=list[from+i*step]
      for(let q=1;q<M;q++){
        let cut
        do{
          const p=site[k]
          cut=((values[q]+q*q)-(values[p]+p*p))/(2*q-2*p)
          if(cut>edge[k])break
          k--
        }while(k>=0)
        site[++k]=q;edge[k]=cut;edge[k+1]=Infinity
      }
      k=0
      for(let q=0;q<M;q++){
        while(edge[k+1]<q)k++
        const p=site[k]
        list[from+q*step]=(q-p)*(q-p)+values[p]
      }
     }
     function pass(a){
       for(let i=0;i<M;i++)encode(a,i*M,1)
       for(let i=0;i<M;i++)encode(a,i,M)
     }
     function source(){
       if(texture)return texture
       if(o.mode==='Image'&&!image?.naturalWidth)return null
       const tile=element('canvas');tile.width=tile.height=M
       const g=tile.getContext('2d',{willReadFrequently:true})
       if(o.mode==='Text'&&o.text){
         const f=o.font||'Arial, sans-serif',size=334
         try{if(doc.fonts&&!doc.fonts.check(o.weight+' '+size+'px '+f,o.text)){
           doc.fonts.load(o.weight+' '+size+'px '+f,o.text).then(()=>{texture=null;request()},()=>{})
         }}catch{}
         g.font=o.weight+' '+size+'px '+f
         g.letterSpacing=(-size*.037)+'px'
         const b=g.measureText(o.text)
         const W=b.actualBoundingBoxLeft+b.actualBoundingBoxRight,H=b.actualBoundingBoxAscent+b.actualBoundingBoxDescent
         const z=.71*M/max(W,H,1)
         g.save();g.translate(M*.5,M*.5);g.scale(z,z);g.fillText(o.text,b.actualBoundingBoxLeft-W*.5,b.actualBoundingBoxAscent-H*.5);g.restore()
       }else if(image?.naturalWidth){
         show(image,M*.137,M*.137,M*.726,M*.726,'contain',.5,.5,g)
       }
       const data=g.getImageData(0,0,M,M),p=data.data
       const inner=new Float32Array(M*M),outer=new Float32Array(M*M),mask=new Uint8Array(M*M)
       for(let i=0;i<inner.length;i++){
        const idx=4*i
        const l=(p[idx]*.23+p[idx+1]*.67+p[idx+2]*.1)/255
        const k=o.mode==='Text'||o.mask==='Alpha'?1:o.mask==='Dark'?1-l:l
        const present=p[idx+3]*k>=o.threshold*255
        mask[i]=Number(present)
        inner[i]=present?1e8:0;outer[i]=present?0:1e8
       }
       pass(inner);pass(outer)
       for(let i=0;i<inner.length;i++){
        const d=(mask[i]?.5-sqrt(inner[i]):sqrt(outer[i])-.5)/M
        inner[i]=d
        const v=round(clamp(.5+d)*65535)
        p[4*i]=v>>8;p[4*i+1]=v&255;p[4*i+2]=0;p[4*i+3]=255
       }
       g.putImageData(data,0,0)
       distances=inner;texture=tile
       return texture
     }
     return {source,dist:()=>distances,res:M}
    }
    const symbol=boundaryField(art,o)
    const originalSpeed=o.speed
       const words=o.mode==='Text'?o.text:o.label
       if(o.follow){
         host.style.color=c(0)
         if(o.mode==='Text'&&words)host.setAttribute('aria-description',words)
         on(host,'keydown',e=>{
           if(e.key===' '&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
             e.preventDefault()
             if(!e.repeat){o.speed=o.speed?0:originalSpeed;request()}
           }
         })
       }else description(words)
       const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg')
       svg.setAttribute('aria-hidden','true')
       svg.style.cssText='position:absolute;width:0;height:0;visibility:hidden'
       host.append(svg)
       const stamps=values('alphabet',28).map((a,i)=>{
         let pathBox,d=a.path
         try{
           const p=doc.createElementNS(svg.namespaceURI,'path')
           p.setAttribute('d',d||'')
           svg.append(p)
           pathBox=p.getBBox()
         }catch{}
         if(!(pathBox?.width>0&&pathBox.height>0)){
           d=defaults.alphabet[mod(i,defaults.alphabet.length)].path
           pathBox={x:-50,y:-50,width:100,height:100}
         }
         const {x,y,width,height}=pathBox
         const z=1/max(.0001,width,height)
         const path=new win.Path2D()
         path.addPath(new win.Path2D(d),new win.DOMMatrix([z,0,0,z,-z*(x+width/2),-z*(y+height/2)]))
         return {path,turn:rad*num(a.turn),w:width*z,h:height*z}
       })
       svg.remove()

       const cols=o.columns,rows=o.rows,markers=[],directions=values('guides',24)
       const cornerLoss=(1-sqrt(.5))*max(0,o.cornerRadius-o.frameWidth)
       const extent=min(o.extent,o.border?1-2*(o.frameWidth+cornerLoss)-.042:.998)
       const M=symbol.res
       let data,texture=null,originX=0,originY=0,units=1,simple=null
       function distance(u,v){
         const x=round(originX+(u-.5)*units),y=round(originY+(v-.5)*units)
         return x<0||x>=M||y<0||y>=M?1:data[x+y*M]*M/units
       }
       function borderDistance(x,y){
         const p=abs(x-.5)-.5+o.cornerRadius,q=abs(y-.5)-.5+o.cornerRadius
         return hypot(max(p,0),max(q,0))+min(max(p,q),0)-o.cornerRadius
       }
       function region(x,y,fatten=0){
         const d=borderDistance(x,y)
         if(o.border&&d<=0&&d>=-o.frameWidth)return 1
         if(distance(x,y)<fatten)return 2
         return 0
       }
       function direction(x,y,column,edge){
         if(edge){
           const d=.007
           return atan2(borderDistance(x,y+d)-borderDistance(x,y-d),borderDistance(x+d,y)-borderDistance(x-d,y))+PI
         }
         if(o.orientation==='Columns')return column%2?PI:0
         if(o.orientation==='Radial')return atan2(y-.5,x-.5)+PI*.5
         if(o.orientation==='Guided')for(const s of directions){
           const a=num(s.fromX),b=num(s.fromY),u=num(s.toX)-a,v=num(s.toY)-b
           const t=clamp(((x-a)*u+(y-b)*v)/max(.00001,u*u+v*v))
           if(hypot(a+u*t-x,b+v*t-y)<num(s.reach,.05))return atan2(v,u)+PI*.5
         }
         const d=min(.018,1/cols)
         const dx=distance(x+d,y)-distance(x-d,y),dy=distance(x,y+d)-distance(x,y-d)
         return abs(dx)+abs(dy)>.0005?atan2(dy,dx)+PI:0
       }
       function rebuild(source){
         texture=source;data=symbol.dist();markers.length=0;simple=null
         let left=M,right=0,top=M,bottom=0
         for(let i=0;i<data.length;i++)if(data[i]<0){
           const x=i%M,y=floor(i/M)
           left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y)
         }
         if(right<=left||bottom<=top){
           if(!o.border)return
           left=top=0;right=bottom=M
         }
         originX=(left+right)*.5;originY=(top+bottom)*.5
         units=max(right-left+1,bottom-top+1)/extent
         const grid=new Uint8Array(cols*rows),fill=new Float32Array(cols*rows)
         const step=(i,j)=>i<0||j<0||i>=cols||j>=rows?0:grid[j*cols+i]
         const px=i=>(i+.5+o.offsetX)/cols,py=j=>(j+.5+o.offsetY)/rows
         for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
           let frame=0,mark=0
           for(let m=-2;m<=2;m++)for(let n=-2;n<=2;n++){
             const part=region(px(i+m*.2),py(j+n*.2),.098/max(cols,rows))
             if(part===1)frame++
             else if(part===2)mark++
           }
           const index=j*cols+i
           fill[index]=max(frame,mark)/25
           if(fill[index]>=o.coverage)grid[index]=frame>mark?1:2
         }
         const rng=random(o.seed)
         for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
           const kind=step(i,j)
           if(!kind)continue
           const before=step(i,j-1)===kind,after=step(i,j+1)===kind
           if(!before&&!after&&!step(i-1,j)&&!step(i+1,j))continue
           const x=px(i),y=py(j),side=kind===1,coverage=fill[i+j*cols]
           const bearing=direction(x,y,i,side)
           const end=!before||!after
           const rail=side&&(i===0||i===cols-1)
           const track=side&&(i===2||i===cols-3)
           const accent=rail||track||end||rng()<.076
           const primary=rail?2:track?6:1+floor(pow(rng(),1.51)*max(1,stamps.length-1))
           const shape=(accent?primary:0)%stamps.length
           const isArrow=shape===1||shape===2
           const angle=stamps[shape].turn+(isArrow?bearing:shape===6?0:shape?round(bearing/(PI/2))*PI/2:0)
           const run=side?fract(atan2(y-.5,x-.5)/tau+.5):fract((x-y)*.724+.486)
           markers.push({x,y,shape,angle,accent,run,gain:lerp(.714,1,smooth(o.coverage,.82,coverage)),size:(shape===0?.97:1)})
         }
       }
       function solid(){
         if(simple)return simple
         simple=element('canvas');simple.width=simple.height=M
         const g=simple.getContext('2d')
         const pixels=g.createImageData(M,M),color=rgb(c(0))
         for(let i=0;i<M*M;i++){
           const n=region((i%M+.5)/M,(floor(i/M)+.5)/M)
           if(n){
             pixels.data[4*i]=color[0];pixels.data[4*i+1]=color[1]
             pixels.data[4*i+2]=color[2];pixels.data[4*i+3]=255
           }
         }
         g.putImageData(pixels,0,0);return simple
       }
       return(w,h,t,dt,ratio)=>{
         const [fx,fy]=follow(dt)
         if(!o.transparent)rect(0,0,w,h,paper)
         if(o.mode==='Image'&&(!art||(art.complete&&!art.naturalWidth)))o.mode='Text'
         const source=symbol.source()
         if(!source)return
         if(source!==texture)rebuild(source)
         const s=min(w,h)*(1-2*o.margin),L=(w-s)/2,T=(h-s)/2
         if(min(w,h)<o.detailCutoff||!markers.length){
           ctx.imageSmoothingQuality='high';ctx.drawImage(solid(),L,T,s,s);return
         }
         const dot=s*o.size/max(cols,rows)
         const u=o.phase+(o.direction==='Reverse'?-1:1)*t/o.period+fx-.5
         const angle=rad*o.turn+(fy-.5)*PI
         const primary=c(0),accent=c(1)
         for(const m of markers){
           const wave=1-smooth(.012,.107,abs(fract(m.run-u+.5)-.5))
           const stamp=stamps[m.shape]
           const a=m.angle+angle+(m.accent?wave*.374:0)
           const r=cos(a),v=sin(a)
           const bound=max(cols*(abs(r)*stamp.w+abs(v)*stamp.h),rows*(abs(v)*stamp.w+abs(r)*stamp.h))
           const k=min(dot*m.gain*m.size*(1+wave*.041),.94*s/bound)
           const X=r*k*ratio,Y=v*k*ratio
           ctx.setTransform(X,Y,-Y,X,ratio*(L+s*m.x),ratio*(T+s*m.y))
           ctx.fillStyle=o.oneInk||!wave?primary:mix(primary,accent,wave)
           ctx.fill(stamp.path,'evenodd')
         }
       }
  }
}
