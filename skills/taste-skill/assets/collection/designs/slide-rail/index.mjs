// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Mountain slides",
  "pointerX": 0.57,
  "fit": "cover",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#c2c7ca",
  "ink": "#282823",
  "colors": [
    "#f7f5eb",
    "#d5421b",
    "#262523"
  ],
  "scale": 0.75,
  "spacing": 1,
  "clearance": 0.13,
  "angle": 45,
  "tilt": 9,
  "amplitude": 0.19,
  "falloff": 1.55,
  "thickness": 0.008,
  "lag": 0.115,
  "grain": 0.19,
  "seed": 53,
  "items": [
    {
      "src": "media/valley/boardwalk.webp",
      "name": "The crossing",
      "credit": "Kimson Doan",
      "alt": "Wooden boardwalk across a dry plain toward snowy mountains",
      "stamp": ""
    },
    {
      "src": "media/valley/field.webp",
      "name": "Rock field",
      "credit": "Cosmic Timetraveler",
      "alt": "Green slopes and boulders below snow-streaked mountains",
      "stamp": ""
    },
    {
      "src": "media/valley/hills.webp",
      "name": "Cloud line",
      "credit": "Thomas Jarrand",
      "alt": "Green alpine slopes with cloud on the peaks",
      "stamp": ""
    },
    {
      "src": "media/valley/larches.webp",
      "name": "Golden larches",
      "credit": "Tommy Rau",
      "alt": "Golden larches on a mountainside under a blue sky",
      "stamp": ""
    },
    {
      "src": "media/valley/house.webp",
      "name": "Lakeside barn",
      "credit": "Cem Sagisman",
      "alt": "Weathered red barn on a lakeshore below snowy peaks",
      "stamp": ""
    },
    {
      "src": "media/valley/frost.webp",
      "name": "First frost",
      "credit": "Gérôme Bruneau",
      "alt": "Frosted pine forest on rolling hills under a blue sky",
      "stamp": ""
    },
    {
      "src": "media/valley/hut.webp",
      "name": "Forest edge",
      "credit": "Paul Gilmore",
      "alt": "Wooden hut and a fence below a dark fir forest in winter",
      "stamp": ""
    },
    {
      "src": "media/valley/trees.webp",
      "name": "Blue ridges",
      "credit": "Roman Schurte",
      "alt": "Alpine meadow with fir trees and a long valley of blue ridges",
      "stamp": ""
    }
  ],
  "unavailable": "Image unavailable",
  "serialPrefix": "",
  "stationary": 0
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
  const limits={"scale":[0.52,0.88,0.01],"seed":[0,9999,1],"angle":[0,56,0.5],"grain":[0,0.65,0.01],"pointerX":[0,1,0.005],"spacing":[0.65,1.35,0.025],"clearance":[0,0.28,0.005],"tilt":[0,16,0.5],"amplitude":[0,0.32,0.01],"falloff":[0.55,3,0.05],"thickness":[0,0.025,0.001],"lag":[0,0.28,0.005],"stationary":[0,1,0.01]}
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
  const host=element('div',root,'view-slide-rail')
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
    const c=colors(o,defaults)
    const {txt,width,rect,line}=lettering(ctx,o)
    const values=(key,n,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const items=values('items',48,1).map((v,i)=>({
     src:typeof v?.src==='string'?v.src:'',
     name:String(v?.name||'').trim()||String(i+1),
     stamp:String(v?.stamp||'').trim(),
     credit:String(v?.credit||'').trim(),
     alt:String(v?.alt||'').trim()
    }))
    const n=items.length,start=round(o.pointerX*(n-1))
    const number=i=>String(i+1).padStart(2,'0')
    const views=new Map()
    function load(src){
     if(!src||views.has(src))return views.get(src)
     const im=element('img')
     if(/^https?:\/\//i.test(src))im.crossOrigin='anonymous'
     im.decoding='async'
     on(im,'load',request);on(im,'error',()=>{if(items[selected].src===src)announce();request()})
     views.set(src,im);im.src=src
     return im
    }
    dispose(()=>{for(const im of views.values())im.removeAttribute('src');views.clear()})
    for(const font of [o.font,o.captionFont]){
     try{doc.fonts?.load('500 16px '+font).then(request,()=>{})}catch{}
    }

    let selected=start,position=selected,target=position,hover=-1,drag=null
    let hitboxes=[],stride=1,compact=false
    host.tabIndex=0
    host.style.color=o.ink
    host.setAttribute('role','slider')
    host.setAttribute('aria-label',o.label||defaults.label)
    host.setAttribute('aria-valuemin','1')
    host.setAttribute('aria-valuemax',String(n))
    host.setAttribute('aria-orientation','horizontal')
    function announce(){
     const item=items[selected]
     host.setAttribute('aria-valuenow',String(selected+1))
     const im=views.get(item.src)
     const alt=!item.src||im?.complete&&!im.naturalWidth?o.unavailable:item.alt
     host.setAttribute('aria-valuetext',[item.name,item.credit,(selected+1)+' / '+n,alt].filter(Boolean).join(', '))
    }
    announce()
    function move(value,snap=true){
     value=clamp(value,0,n-1)
     const i=round(value)
     target=snap?i:value
     request()
     if(i===selected)return
     selected=i;announce()
     host.dispatchEvent(new win.CustomEvent('slidechange',{bubbles:true,detail:{index:selected,item:{...items[selected]}}}))
    }
    function hit(x,y){
     for(let j=hitboxes.length-1;j>=0;j--){
      const f=hitboxes[j]
      if(abs(x-f.x)<=f.width/2&&abs(y-f.y-(x-f.x)*f.shear)<=f.height/2)return f.i
     }
     return -1
    }
    function release(){
     if(!drag)return
     const id=drag.id
     drag=null
     if(host.hasPointerCapture(id))host.releasePointerCapture(id)
     host.style.cursor='grab'
    }
    dispose(release)
    on(root,'selectversion',e=>{
     if(!Number.isInteger(e.detail))return
     release();hover=-1;move(e.detail)
    })
    on(host,'pointerdown',e=>{
     if(!e.isPrimary||e.button!==0||drag||n<2)return
     const [x,y]=point(e)
     hover=-1
     drag={id:e.pointerId,x,hit:hit(x,y),selected,active:false,direction:compact?-1:1,step:stride}
     host.setPointerCapture(e.pointerId)
     host.style.cursor='grabbing'
     host.focus({preventScroll:true})
     request()
    })
    on(host,'pointermove',e=>{
     if(!e.isPrimary)return
     const [x,y]=point(e)
     if(drag){
      if(e.pointerId!==drag.id)return
      const dx=x-drag.x
      if(!drag.active&&abs(dx)<5)return
      drag.active=true
      move(drag.selected+drag.direction*dx/drag.step,reduced)
     }else if(e.pointerType!=='touch'){
      const i=hit(x,y)
      if(hover!==i){hover=i;request()}
      host.style.cursor=n<2?'default':i===selected||i<0?'grab':'pointer'
     }
    })
    on(host,'pointerup',e=>{
     if(drag?.id!==e.pointerId)return
     const i=drag.active?selected:drag.hit
     release()
     move(i<0?selected:i)
    })
    function cancel(e){
     if(drag?.id!==e.pointerId)return
     const from=drag.selected
     release();move(from)
    }
    on(host,'pointercancel',cancel)
    on(host,'lostpointercapture',cancel)
    on(host,'pointerleave',()=>{hover=-1;request()})
    on(host,'keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey)return
     let i=selected
     switch(e.key){
      case 'ArrowLeft':case 'ArrowDown':i--;break
      case 'ArrowRight':case 'ArrowUp':i++;break
      case 'Home':i=0;break
      case 'End':i=n-1;break
      case 'PageUp':i+=5;break
      case 'PageDown':i-=5;break
      case 'Escape':i=drag?drag.selected:start;break
      default:return
     }
     e.preventDefault()
     hover=-1;release();move(i)
    })

    function fitLine(s,available,size,weight,font,spacing){
     if(width(s,size,weight,font,spacing)<=available)return s
     const chars=Array.from(s)
     let low=0,high=chars.length
     while(low<high){
      const k=ceil((low+high)*.5)
      if(width(chars.slice(0,k).join('')+'…',size,weight,font,spacing)<=available)low=k
      else high=k-1
     }
     return chars.slice(0,low).join('').trimEnd()+'…'
    }
    function titleBlock(item,inset,photoW,D){
     const size=max(14,D*.066),small=max(11,D*.038)
     const args=[550,o.font,-.038]
     const single=width(item.name,size,...args)<=photoW
     let scale=single?size:max(12,D*.05)
     const text=fitLine(item.name,photoW,scale,...args)
     const split=text!==item.name
     if(split){
      const first=text.slice(0,-1)
      const cut=first.lastIndexOf(' ')
      const count=cut>first.length*.65?cut:first.length
      const lines=[item.name.slice(0,count).trim(),item.name.slice(count).trim()]
      for(let k=0;k<2;k++){
       const y=(item.credit ? .798 : .839)*D+scale*1.04*k
       txt(fitLine(lines[k],photoW,scale,...args),inset,y,scale,o.ink,550,'left',photoW,o.font,-.038)
      }
     }else{
      txt(text,inset,(item.credit ? .833 : .873)*D,scale,o.ink,550,'left',photoW,o.font,-.038)
     }
     const credit=fitLine(item.credit,photoW,small,450,o.font,-.008)
     txt(credit,inset,(split ? .926 : .915)*D,small,mix(o.ink,c(0),.2),450,'left',photoW,o.font,-.008)
    }
    function mountPhoto(im,x,y,W,H,r){
     ctx.save()
     ctx.beginPath();ctx.roundRect(x,y,W,H,r);ctx.clip()
     rect(x,y,W,H,c(2))
     if(im?.naturalWidth&&im.naturalHeight){
      const scale=(o.fit==='original'?min:max)(W/im.naturalWidth,H/im.naturalHeight)
      const a=im.naturalWidth*scale,b=im.naturalHeight*scale
      ctx.drawImage(im,x+(W-a)*.5,y+(H-b)*.5,a,b)
     }else if(!im||im.complete){
      txt(o.unavailable,x+W*.5,y+H*.5,max(12,W*.047),c(0),500,'center',W*.82)
     }
     // The aperture lip casts a short shadow into the emulsion.
     ctx.shadowColor=rgba('#000000',.68);ctx.shadowBlur=ratio*W*.011;ctx.shadowOffsetY=ratio*W*.005
     rect(x-2,y-2,W+4,H+4,'',r+2,c(2),4)
     ctx.restore()
     rect(x,y,W,H,'',r,rgba('#000000',.28),.8)
    }
    const peaks=items.map(()=>0)
    function slide(f){
     const {x,y,width:W,height:D,shear,i,active,side}=f
     const item=items[i],im=load(item.src),R=D*.029,F=o.thickness*D
     const paper=mix(c(0),c(2),.075*(1-active))
     ctx.save()
     ctx.translate(x,y)
     ctx.transform(W/D,W/D*shear,0,1,0,0)
     ctx.translate(-D/2,-D/2)
     // Two contact shadows describe the changing distance from the table.
     ctx.save()
     ctx.shadowColor=rgba('#171613',.24+active*.09)
     ctx.shadowBlur=ratio*D*(.026+.038*active);ctx.shadowOffsetY=ratio*D*(.018+.03*active)
     rect(0,F,D,D,mix(paper,c(2),.48),R)
     ctx.shadowColor=rgba('#151615',.35);ctx.shadowBlur=ratio*D*.008;ctx.shadowOffsetY=ratio*D*.004
     rect(0,F,D,D,mix(paper,c(2),.32),R)
     ctx.restore()
     rect(0,0,D,D,paper,R,rgba(c(2),.25),.8)
     rect(1.1,1.1,D-2.2,D-2.2,'',R-.6,rgba('#ffffff',.72),1.2)
     const inset=.046*D,top=.139*D,photoH=.609*D,photoW=D-2*inset
     mountPhoto(im,inset,top,photoW,photoH,.01*D)
     const serial=(o.serialPrefix||'')+number(i)
     const text=mix(o.ink,c(1),smooth(.2,.8,active))
     const size=max(D*.048,min(16,D*.062))
     const right=side>0?1-smooth(.015,.315,active):0
     const shift=lerp(inset,D-inset,right)
     ctx.save()
     ctx.translate(shift,D*.072)
     ctx.scale(lerp(D/W,1,.46),1)
     txt(serial,-right*width(serial,size,500,o.captionFont,.01),0,size,text,500,'left',D*.18,o.captionFont,.01)
     ctx.restore()
     if(active>.01){
      ctx.save()
      ctx.globalAlpha=smooth(.32,.54,active)
      const s=max(10.5,D*.033)
      txt(fitLine(item.stamp||o.label,.62*D,s,500,o.captionFont,.025),D-inset,D*.072,s,o.ink,500,'right',.62*D,o.captionFont,.025)
      ctx.globalAlpha=smooth(.1,.3,active)
      titleBlock(item,inset,photoW,D)
      ctx.restore()
     }
     ctx.restore()
    }
    return(w,h,t,dt,ratio)=>{
     const k=reduced||!o.lag?1:1-exp(-max(.012,dt)/(drag?.active?min(.042,o.lag):o.lag))
     position=lerp(position,target,k)
     if(abs(position-target)<.0008)position=target
     else animate()
     const extent=max(.5+.32*o.amplitude,.368*(1+tan(o.tilt*rad)*cos(o.angle*rad))+.68*o.amplitude+o.thickness)
     const A=min(w*(n===1 ? .88 : .685),h*o.scale,h*.477/extent)
     const B=A*.736,C=B*cos(o.angle*rad)
     const room=max(0,w*.925-A),pad=min(A*o.clearance,max(0,room*.5-min(A*.22,44)))
     const step=clamp((room-2*pad)/max(1,n-1)*o.spacing,min(44,A*.22),.34*A)
     compact=n>1&&(n-1)*step+2*pad>room+1
     stride=compact?clamp(.24*A,48,100):max(36,step)
     // Expand the two nearest intervals. When indices cross half a step,
     // each slide has cleared the other before their depth order changes.
     const focus=d=>1-smooth(0,.84,d)
     const cross=lerp(C,A,focus(.5))*.5+1.5
     const offset=max((A-C)*.5+pad,cross-.72*step)
     const shift=(position-(n-1)*.5)*step
     const drift=max(0,(room-2*pad)*.5)
     const center=w*.5+clamp(shift,-drift,drift)*(compact?(smooth(.84,1.45,w/h)*.22*(1-o.stationary)+.04*o.stationary):(1-.58*o.stationary))
     const shear=tan(o.tilt*rad)
     const numberFaces=[]
     for(let i=0;i<n;i++){
      const d=abs(i-position),side=Math.sign(i-position),a=focus(d)
      const bump=sin(PI*min(1,d))**2
      const span=step*d+offset*sin(PI*.5*min(1,d))+bump*(cross-.5*step-offset*sin(PI*.25))
      const x=center+side*span,W=lerp(C,A,a),D=lerp(B,A,a)
      if(x+W*.65<0||x-W*.65>w)continue
      const aim=i===hover&&i!==selected&&!drag?1:0
      peaks[i]=lerp(peaks[i],aim,k)
      if(abs(peaks[i]-aim)>.005)animate()
      const wave=exp(-((d/o.falloff)**2))
      const y=h*.5+o.amplitude*A*(.68-wave)-peaks[i]*.05*A
      numberFaces.push({x,y,width:W,height:D,shear:side*(1-a)*shear,side,i,active:a,d})
     }
     hitboxes=numberFaces.sort((a,b)=>b.d-a.d)
     rect(0,0,w,h,o.paper)
     for(const f of hitboxes)slide(f)
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
