// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "inputs": [
    {
      "name": "Facade",
      "src": "media/form/facade.webp",
      "x": 0.5,
      "y": 0.88
    },
    {
      "name": "Poppy",
      "src": "media/transit/poppy.webp",
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Camera",
      "src": "media/analog/analog-21.webp",
      "x": 0.5,
      "y": 0.5
    }
  ],
  "items": [
    {
      "name": "Cobalt",
      "ink": "#1425bd",
      "stock": "#e2effd",
      "contrast": 1.16,
      "exposure": 0.045
    },
    {
      "name": "Ember",
      "ink": "#261036",
      "stock": "#ff7549",
      "contrast": 1.36,
      "exposure": 0.11
    },
    {
      "name": "Fern",
      "ink": "#003f31",
      "stock": "#d8eb87",
      "contrast": 1.16,
      "exposure": 0.04
    }
  ],
  "input": 0,
  "selected": 1,
  "aspect": 1.27,
  "sourceLabel": "Source image",
  "label": "Duotone proof",
  "errorLabel": "Image unavailable",
  "paper": "#f4f3ef",
  "colors": [
    "#191917",
    "#fffefa",
    "#98978f"
  ],
  "font": "Inter Tight, sans-serif",
  "speed": 0.56,
  "tilt": 31,
  "depth": 1,
  "grain": 0.075,
  "seed": 83,
  "resultLabel": "Finished print"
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
// A tile of stationary dither keeps fine tints smooth without temporal noise.
function dither(ctx,w,h,opacity,seed=1){
  if(!(opacity>0))return
  const doc=ctx.canvas.ownerDocument
  const cache=ctx.canvas.__paper
  let pattern=cache?.seed===seed?cache.pattern:null
  if(!pattern){
    const tile=doc.createElement('canvas'),s=173
    tile.width=tile.height=s
    const d=tile.getContext('2d'),pic=d.createImageData(s,s),r=random(seed)
    for(let i=0;i<pic.data.length;i+=4){
      const v=r()>.5?255:0
      pic.data[i]=pic.data[i+1]=pic.data[i+2]=v
      pic.data[i+3]=floor(255*r())
    }
    d.putImageData(pic,0,0);pattern=ctx.createPattern(tile,'repeat')
    ctx.canvas.__paper={seed,pattern}
  }
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.globalAlpha=clamp(opacity)*.155
  ctx.fillStyle=pattern
  ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)
  ctx.restore()
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,1.2,0.01],"seed":[0,65535,1],"grain":[0,0.5,0.005],"input":[0,4,1],"selected":[0,6,1],"aspect":[0.8,1.8,0.01],"tilt":[18,42,1],"depth":[0,1.35,0.01]}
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
  const host=element('div',root,'view-duotone-print-flow')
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
    const images=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(typeof src!=='string'||!src.trim())return null
     if(images.has(src))return images.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     images.set(src,picture)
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
    const c=colors(o,defaults),paper=o.paper
    const {txt,width,rect,ink,arc}=lettering(ctx,o)
    const num=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const color=(s,b)=>/^#[0-9a-f]{6}$/i.test(s)?s:b
    const text=(s,b)=>String(s??'').trim()||b
    for(const f of [o.font]){
     try{doc.fonts?.load('600 16px '+f).then(request,()=>{})}catch{}
    }
    const inputs=values('inputs',5,1).map((v,i)=>({
     name:text(v?.name,o.sourceLabel+' '+(i+1)),photo:load(v?.src),x:clamp(num(v?.x,.5)),y:clamp(num(v?.y,.5))
    }))
    const items=values('items',7,1).map((v,i)=>({
     name:text(v?.name,o.label+' '+(i+1)),ink:color(v?.ink,c(0)),stock:color(v?.stock,c(1)),
     contrast:clamp(num(v?.contrast,1),.2,3),exposure:clamp(num(v?.exposure),-.8,.8)
    }))
    let input=min(o.input,inputs.length-1),active=min(o.selected,items.length-1)
    const lift=items.map((_,i)=>Number(i===active)),rise=inputs.map((_,i)=>Number(i===input))
    host.style.setProperty('--focus',c(0))
    const groups=[]
    function selector(records,label,read,write){
     const group=element('div',host)
     group.setAttribute('role','radiogroup')
     group.setAttribute('aria-label',label)
     const options=records.map((r,i)=>{
      const node=element('button',group)
      node.type='button'
      node.setAttribute('role','radio')
      node.setAttribute('aria-label',r.name)
      if(r.name.length>14)node.title=r.name
      node.setAttribute('aria-posinset',String(i+1))
      node.setAttribute('aria-setsize',String(records.length))
      const choose=index=>{
       if(index===read())return
       write(index)
       announce()
       // Reposition first so keyboard focus can follow a newly revealed proof.
       paint(0)
       options[index].focus({preventScroll:true})
       const {name:treatment,ink,stock}=items[active]
       host.dispatchEvent(new win.CustomEvent('duotonechange',{bubbles:true,detail:{
        input,selected:active,source:inputs[input].name,treatment,ink,stock
       }}))
      }
      on(node,'click',()=>choose(i))
      on(node,'keydown',e=>{
       if(e.altKey||e.ctrlKey||e.metaKey)return
       const dest={Home:0,End:records.length-1,ArrowRight:i+1,ArrowDown:i+1,ArrowUp:i-1,ArrowLeft:i-1}
       if(!Object.hasOwn(dest,e.key))return
       e.preventDefault()
       choose(mod(dest[e.key],records.length))
      })
      on(node,'pointerenter',e=>{if(e.pointerType==='mouse'){hot=node;request()}})
      on(node,'pointerleave',()=>{if(hot===node){hot=null;request()}})
      return node
     })
     groups.push(()=>options.forEach((b,i)=>{
      b.tabIndex=i===read()?0:-1
      b.setAttribute('aria-checked',String(i===read()))
     }))
     return options
    }
    let hot=null
    const originals=selector(inputs,o.sourceLabel,()=>input,i=>{input=i})
    const proofs=selector(items,o.label,()=>active,i=>{active=i})
    const status=element('span',host,'assist')
    status.setAttribute('role','status')
    function announce(){
     groups.forEach(update=>update())
    }
    announce()
    function place(b,x,y,w,h){
     const area=[x-w/2,y-h/2,w,h].map(v=>round(v*10)/10+'px')
     if(b.dataset.box!==area.join(' ')){
      b.dataset.box=area.join(' ')
      Object.assign(b.style,{left:area[0],top:area[1],width:area[2],height:area[3]})
     }
    }
    // Keep a single source and at most seven proofs in memory. All ink maps
    // use the same normalized source, so changing the selection is inexpensive.
    let lastInput=-1,lastWidth=0,prints=[],failed=false,lastStatus=''
    const surface=()=>element('canvas')
    const empty=()=>{for(const t of prints)t.width=t.height=1;prints=[]}
    dispose(()=>{empty();for(const img of images.values())img.removeAttribute('src');images.clear();delete canvas.__paper})
    function prepare(){
     const {photo,x,y}=inputs[input]
     const iw=photo?.naturalWidth||0,ih=photo?.naturalHeight||0
     if(input===lastInput&&iw===lastWidth&&(!photo||!photo.complete||iw||failed))return
     empty()
     lastInput=input;lastWidth=iw;failed=false
     if(!(iw&&ih)){
      if(!photo||photo.complete)failed=true
      return
     }
     const W=round(min(660,iw,ih*o.aspect))||1,H=max(1,round(W/o.aspect))
     const source=surface()
     source.width=W;source.height=H
     try{
      const ctx=source.getContext('2d',{willReadFrequently:true})
      ctx.fillStyle=c(1);ctx.fillRect(0,0,W,H)
      show(photo,0,0,W,H,'cover',x,y,ctx)
      const data=ctx.getImageData(0,0,W,H).data
      const luminance=new Uint8Array(W*H),histogram=new Uint32Array(256)
      for(let i=0,k=0;i<data.length;i+=4,k++){
       const l=(data[i]*54+data[i+1]*183+data[i+2]*19)>>8
       histogram[l]++;luminance[k]=l
      }
      const percentile=p=>{
       let count=0
       for(let j=0;j<256;j++)if((count+=histogram[j])>=p*W*H)return j
       return 255
      }
      const low=percentile(.012),high=percentile(.99)
      const span=max(high-low,70),mid=clamp((high+low)*.5,span*.5,255-span*.5)
      for(const item of items){
       const tile=surface();tile.width=W;tile.height=H
       const pen=tile.getContext('2d'),out=pen.createImageData(W,H)
       const a=rgb(item.ink),b=rgb(item.stock)
       const lut=new Uint8ClampedArray(256*4)
       for(let k=0;k<256;k++){
        const t=clamp(.5+(k-mid)/span*item.contrast+item.exposure)
        for(let j=0;j<3;j++)lut[k*4+j]=lerp(a[j],b[j],t)
        lut[k*4+3]=255
       }
       const table=new Uint32Array(lut.buffer),pixels=new Uint32Array(out.data.buffer)
       for(let p=0;p<pixels.length;p++)pixels[p]=table[luminance[p]]
       pen.putImageData(out,0,0)
       prints.push(tile)
      }
     }catch{empty();failed=true}
     finally{source.width=source.height=1}
    }
    function fit(str,limit,size,weight=600,font=o.font){
     if(width(str,size,weight,font)<=limit)return str
     const letters=Array.from(str)
     let a=0,b=letters.length
     while(a<b){
      const n=ceil((a+b)*.5)
      if(width(letters.slice(0,n).join('')+'…',size,weight,font)>limit)b=n-1
      else a=n
     }
     return letters.slice(0,a).join('')+'…'
    }
    return(w,h,t,dt,ratio)=>{
     prepare()
     const output=[o.resultLabel,inputs[input].name,failed?o.errorLabel:items[active].name].join(' · ')
     if(output!==lastStatus){status.textContent=lastStatus=output}
     rect(0,0,w,h,paper)
     const H=min(h,w*1.25),W=min(w,H*2.08),S=min(W/920,H/630)
     const margin=min(48*S,max(9,H*.055))
     const top=(h-H)*.5+margin,base=h-top
     const inputH=min(H*.145,W/(inputs.length*1.77+.2)*.94)
     const outputH=min(H*.212,W*.246)
     const capHeight=clamp(S*40,21,min(H*.12,51))
     const pad=max(1.7,min(S*8,10)),edge=max(.8,1.3*S)
     const count=min(items.length,W<610?3:W<930?5:7)
     const start=clamp(active-floor(count*.5),0,items.length-count)
     const gap=min(W*.025,(count<4?30:16)*S)
     const room=base-outputH-(top+inputH)
     const proofW=max(2*pad+.1,min((W*.921-(count-1)*gap)/(count+.125),(room*.698-capHeight-2*pad)*o.aspect+2*pad))
     const proofH=(proofW-2*pad)/o.aspect+capHeight+2*pad
     const centerY=top+inputH+room*.5
     const response=reduced?1:1-exp(-max(.012,dt)*13)
     function ease(arr,i,to){
      const q=arr[i]=lerp(arr[i],Number(to),response)
      if(abs(q-Number(to))>.0005)animate()
      return q
     }
     const step=max(1.72*inputH,min(48,W*.94/inputs.length))
     const slides=inputs.map((v,i)=>{
      const a=ease(rise,i,input===i),b=originals[i]
      const x=w*.5+(i-(inputs.length-1)*.5)*step
      const y=top+inputH*(.51-.045*a)
      place(b,x,y,step*.94,max(44,inputH))
      return {x,y,a,v,i,scale:.82+.16*a+(hot===b?.028:0)}
     })
     const nodes=[]
     let spread=0
     items.forEach((r,i)=>{
      const a=ease(lift,i,active===i),b=proofs[i]
      const visible=i>=start&&i<start+count
      if(b.hidden !== !visible)b.hidden=!visible
      if(!visible)return
      const sc=1+.1*a+(hot===b?.018:0)
      const pw=proofW*sc,ph=proofH*sc
      nodes.push({i,r,a,pw,ph,cx:spread+pw*.5,cy:centerY-pow(a,2)*S*3})
      spread+=pw+gap
     })
     const batch=slides[input]
     const shadow=(x,y,b,d,k=1)=>{
      ctx.save()
      ctx.shadowColor=rgba(c(0),.21);ctx.shadowBlur=max(1,k*9*S*ratio)
      ctx.shadowOffsetY=k*5*S*ratio;ctx.shadowOffsetX=1.5*k*S*ratio
      rect(x,y,b,d,c(1),max(.5,2*S))
      ctx.restore()
     }
     // Every branch terminates at the current slide, proof or output plate.
     function route(x0,y0,x1,y1,color,active,phase){
      if(y1<=y0)return
      const r=max(.8,1.38*S),dy=y1-y0,p=.46
      const bez=q=>{
       const u=1-q
       return [lerp(x0,x1,q*q*(3-2*q)),y0+dy*(3*u*u*q*p+3*u*q*q*(1-p)+q*q*q)]
      }
      ctx.save()
      ctx.beginPath();ctx.moveTo(x0,y0)
      ctx.bezierCurveTo(x0,y0+dy*p,x1,y1-dy*p,x1,y1)
      ctx.setLineDash([.02,r*4.52])
      ink(active?color:mix(c(2),c(0),.21),r*(active?2.16:1.75))
      ctx.restore()
      if(active){
       const f=fract(t+phase)
       for(let j=0;j<2;j++){
        const q=fract(f+j*.5)
        circle(ctx,...bez(q),r*(2.25+.32*sin(q*PI)),color)
       }
      }
      for(const [x,y] of [[x0,y0],[x1,y1]])circle(ctx,x,y,r*1.95,active?color:c(2))
     }
     const slideDepth=5*S*o.depth
     const destCX=w*.5,angle=tan(rad*o.tilt)
     const liftY=outputH*.080*o.depth
     const tw=min((outputH-2*liftY)/angle,outputH*1.75)
     const stackY=base-2*liftY-tw*angle*.5
     const slideSize=s=>inputH*min(1.54,.91/angle)*s.scale
     const span=slideSize(batch),ports=[]
     const inkColor=mix(items[active].ink,items[active].stock,.32)
     nodes.forEach(({i,r,a,pw,ph,cx,cy},j)=>{
      const x=cx+(w-spread+gap)*.5
      const f=count===1?0:j/(count-1)-.5
      const target=i===active
      const hue=mix(r.ink,r.stock,.3)
      const fromX=batch.x+span*(.05+f*.47),fromY=batch.y+slideDepth+span*angle*(.5-abs(f*.47))
      const toX=destCX+tw*(-.05+f*.51),toY=stackY-tw*angle*(.5-abs(f*.51))
      route(fromX,fromY,x,cy-ph*.5,hue,true,.12*j)
      route(x,cy+ph*.5,toX,toY,inkColor,target,.6)
      ports.push([x,cy-ph*.5,hue],[x,cy+ph*.5,target?inkColor:c(2)])
      place(proofs[i],x,cy,pw,max(ph,44))
     })
     // Axonometric film carriers use the same projection as the destination.
     function project(x,y,span){
      ctx.translate(x,y)
      ctx.transform(span*.55,span*.55*angle,-span*.45,span*.45*angle,0,0)
     }
     function slide({x,y,v,i,a,scale}){
      const size=slideSize({scale})
      const d=slideDepth*(.52+.48*a)
      const tone=i===input?c(0):mix(c(2),c(1),.65)
      const q=edge/max(.001,size)
      ctx.save();project(x,y+d,size)
      ctx.shadowColor=rgba(c(0),.26);ctx.shadowBlur=max(2,7*S*ratio)
      ctx.shadowOffsetY=3*ratio*S
      rect(-.5,-.5,1,1,mix(tone,c(0),.34),.043)
      ctx.restore()
      ctx.save();project(x,y,size)
      rect(-.5,-.5,1,1,tone,.043,mix(c(0),tone,.64),q)
      rect(-.429,-.415,.858,.83,c(1),.014)
      crop(v.photo,-.417,-.4,.834,.8,.008,'cover',v.x,v.y)
      ctx.restore()
     }
     for(const v of slides)slide(v)
     function proof({i,a,r,pw,ph,cx,cy}){
      const x=cx+(w-spread+gap)*.5,y=cy
      const border=i===active?c(0):mix(c(0),paper,.63)
      const l=x-pw*.5,u=y-ph*.5
      const frame=pad*(1+.1*a),iw=pw-frame*2,ih=iw/o.aspect
      shadow(l,u,pw,ph,.64+a*.64)
      rect(l,u,pw,ph,c(1),max(1.4,S*3.6),border,edge*(.86+.47*a))
      if(prints[i])ctx.drawImage(prints[i],l+frame,u+frame,iw,ih)
      else{
       rect(l+frame,u+frame,iw,ih,r.stock)
       if(failed)txt(o.errorLabel,x,u+frame+ih*.5,clamp(16*S,10,19),r.ink,600,'center',iw*.92)
      }
      const v=u+frame+ih+(ph-frame-ih)*.5
      const cap=clamp(S*18.3,11,min(23,ph*.21))
      const dots=proofW>136&&proofW>cap*9.1
      const size=cap*.48
      let left=l+frame+max(2,S*4)
      if(dots){
       circle(ctx,left+size,v,size,r.stock)
       arc(left+size,v,size,0,tau,rgba(c(0),.25),max(.6,S*.7))
       circle(ctx,left+size*2.33,v,size,r.ink)
       left+=size*4.58
      }
      const radius=max(3.75,cap*.399),right=x+pw*.5-frame-radius-max(2,S*4)
      arc(right,v,radius,0,tau,border,max(.85,1.18*S))
      if(i===active)circle(ctx,right,v,radius*.61,c(0))
      const limit=right-left-radius-cap*.54
      const full=width(r.name,cap,600)
      const small=min(max(9.8,cap*.74),(ph-frame-ih)*.43)
      if(full>limit*1.14&&small>=9&&r.name.includes(' ')){
       const words=r.name.split(/\s+/)
       let first=words.shift()
       while(words.length&&width(first+' '+words[0],small,600)<=limit)first+=' '+words.shift()
       txt(fit(first,limit,small),left,v-(words.length?.55:0)*small,small,c(0),600,'left',limit)
       if(words.length)txt(fit(words.join(' '),limit,small),left,v+.57*small,small,c(0),600,'left',limit)
      }else{
       const size=full>limit?max(min(10.3,cap),cap*.821,min(cap,cap*limit/full)):cap
       txt(fit(r.name,limit,size),left,v,size,c(0),600,'left',limit)
      }
     }
     for(const info of nodes)proof(info)
     const art=prints[active],tone=items[active]
     for(const [x,y,hue] of ports){
      const k=clamp(S, .61,1.35)
      circle(ctx,x,y,k*4,c(1))
      circle(ctx,x,y,k*2.85,hue)
     }
     for(let j=2;j>=0;j--){
      ctx.save();project(destCX,stackY+j*liftY,tw)
      const paperColor=j===2?tone.ink:j===1?tone.stock:c(1)
      ctx.shadowColor=rgba(c(0),.3);ctx.shadowBlur=(j===2?12:5)*S*ratio
      ctx.shadowOffsetY=(j===2?7:2)*S*ratio
      rect(-.5,-.5,1,1,paperColor,.01,mix(c(0),paperColor,.61),edge/tw)
      ctx.shadowColor='transparent'
      if(j===0&&art)ctx.drawImage(art,-.445,-.437,.89,.874)
      ctx.restore()
     }
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
