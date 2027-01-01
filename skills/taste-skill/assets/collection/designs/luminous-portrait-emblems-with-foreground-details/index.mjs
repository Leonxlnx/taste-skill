// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Choose a botanical portrait",
  "paper": "#06070b",
  "colors": [
    "#48edc9",
    "#62caff",
    "#ec66c9"
  ],
  "initial": 0,
  "items": [
    {
      "name": "Mint light and poppy",
      "src": "media/outdoor/outdoor-8.webp",
      "motif": "media/fluent-garden/butterfly.png",
      "emblem": "media/fluent-garden/cherry-blossom.png",
      "detail": "media/transit/poppy.webp",
      "mask": "",
      "frameW": 960,
      "frameH": 640,
      "center": 626,
      "top": 31,
      "bottom": 640,
      "face": 0.46,
      "anchor": 0.514,
      "zoom": 1,
      "trace": "M511 640 L519 609 L517 588 L522 554 Q519 544 524 538 L520 531 L524 521 C526 488 516 476 525 426 Q529 400 588 332 C588 307 592 290 606 286 Q586 295 568 276 Q555 263 562 233 Q557 220 560 201 L555 191 L546 202 Q537 214 520 206 Q506 201 508 172 Q501 157 504 133 Q497 115 505 96 Q512 77 529 66 Q552 43 577 39 Q628 25 664 63 Q678 75 688 106 Q704 104 713 122 Q721 134 718 176 Q729 184 726 205 Q724 223 709 236 L716 271 Q722 295 736 312 C754 334 748 374 754 402 C756 432 740 478 731 542 Q735 574 722 603 Q722 622 739 640 Z M565 238 Q558 259 571 275 Q581 287 600 285 L610 280 Q598 284 587 269 L565 238 Z",
      "badgeX": 0.246,
      "badgeY": 0.348,
      "printX": 0.658,
      "printY": 0.717,
      "tilt": 6
    },
    {
      "name": "Blue light and ice",
      "src": "media/company/portrait-face.webp",
      "motif": "media/fluent-garden/sun.png",
      "emblem": "media/pixelart/sun.png",
      "detail": "media/transit/freeze.webp",
      "mask": "",
      "frameW": 629,
      "frameH": 840,
      "center": 302,
      "top": 215,
      "bottom": 609,
      "face": 0.43,
      "anchor": 0.498,
      "zoom": 1.04,
      "trace": "M144 650 C160 561 164 464 166 432 Q169 408 187 397 Q203 385 242 368 Q256 350 273 342 L271 334 L263 314 Q253 315 253 285 Q253 279 261 286 L256 251 Q256 229 277 222 Q286 212 309 218 Q345 220 348 252 L347 288 Q355 281 354 294 Q350 313 342 315 L336 336 Q352 344 367 362 L416 385 Q435 397 441 425 C458 499 457 535 469 650 Z",
      "badgeX": 0.266,
      "badgeY": 0.294,
      "printX": 0.287,
      "printY": 0.739,
      "tilt": -6
    },
    {
      "name": "Fuchsia light and dahlia",
      "src": "media/company/portrait-rim.webp",
      "motif": "media/fluent-garden/cherry-blossom.png",
      "emblem": "media/fluent-garden/honeybee.png",
      "detail": "media/transit/pink.webp",
      "mask": "",
      "frameW": 629,
      "frameH": 840,
      "center": 341,
      "top": 117,
      "bottom": 744,
      "face": 0.51,
      "anchor": 0.479,
      "zoom": 0.976,
      "trace": "M27 840 Q38 567 142 449 Q170 412 277 355 Q273 337 293 334 L291 314 C276 287 253 238 263 191 C264 168 279 145 295 136 C323 117 362 113 400 127 Q448 142 462 166 Q464 173 442 180 Q452 193 464 221 L469 226 L461 238 Q459 244 467 245 Q468 252 455 249 Q481 290 463 293 L453 297 Q470 305 463 317 Q465 323 459 330 C455 344 467 356 461 365 Q454 379 412 377 C450 392 512 405 533 448 Q547 480 557 533 Q575 573 586 616 L616 672 L621 686 L617 720 L629 737 L629 840 Z",
      "badgeX": 0.79,
      "badgeY": 0.356,
      "printX": 0.713,
      "printY": 0.689,
      "tilt": 4
    }
  ],
  "scale": 0.971,
  "outline": 1.32,
  "outlineWeight": 0.0021,
  "light": 0.72,
  "spill": 0.97,
  "edge": 0.76,
  "badge": 0.112,
  "print": 0.291,
  "printAspect": 1.63,
  "fade": 0.195,
  "grain": 0.064,
  "seed": 127,
  "speed": 0.21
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
  const limits={"scale":[0.55,1.17,0.005],"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"initial":[0,14,1],"outline":[0.64,1.68,0.005],"outlineWeight":[0.001,0.014,0.0001],"light":[0.12,1.5,0.01],"spill":[0.25,1.48,0.01],"edge":[0,1.3,0.01],"badge":[0,0.23,0.002],"print":[0,0.48,0.002],"printAspect":[0.7,2.7,0.01],"fade":[0,0.41,0.002]}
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
  const host=element('div',root,'view-luminous-portrait-emblems-with-foreground-details')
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
    function cursor(size,initial,hit,label,options={}){
      let active=clamp(round(initial),0,size-1)
      const announce=()=>{
        host.setAttribute('aria-valuenow',String(active+1))
        host.setAttribute('aria-valuetext',label(active))
        options.changed?.(active)
        request()
      }
      const jump=i=>{
        const v=clamp(round(i),0,size-1)
        if(Number.isFinite(v)&&v!==active){active=v;announce()}
      }
      host.tabIndex=0
      host.style.touchAction=options.touch||'pan-y'
      host.setAttribute('role','slider')
      host.setAttribute('aria-label',options.name||'Choose a value')
      host.setAttribute('aria-valuemin','1')
      host.setAttribute('aria-valuemax',String(size))
      const use=e=>{
        const i=hit(...point(e))
        host.style.cursor=i>=0?'pointer':''
        if(i>=0)jump(i)
      }
      on(host,'pointermove',ev=>{if(!options.click||ev.buttons===1)use(ev)})
      on(host,'pointerdown',ev=>{if(ev.button===0)use(ev)})
      on(host,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        const keys={Home:0,End:size-1,ArrowRight:active+1,ArrowLeft:active-1,ArrowDown:active-1,ArrowUp:active+1}
        if(Object.hasOwn(keys,e.key)){e.preventDefault();jump(keys[e.key])}
      })
      announce()
      return Object.assign(()=>active,{jump})
    }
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

    const models=values('items',15).map((item,i)=>({
     item,image:load(item.src),shape:load(item.motif),emblem:load(item.emblem),detail:load(item.detail),matte:load(item.mask),color:c(i)
    }))
    const first=clamp(o.initial,0,models.length-1)
    let target=first,previous=first,progress=1
    const choose=cursor(models.length,first,x=>clamp(floor(x/w*models.length),0,models.length-1),i=>models[i].item.name||String(i+1),{
     name:o.label,changed:index=>{
       if(index===target)return
       previous=target;target=index;progress=0
       request()
     }
    })
    function tile(n){
     const canvas=element('canvas');canvas.width=canvas.height=n;return canvas
    }
    function lineArt(model){
     const shape=boundaryField(model.shape,{mode:'Image',mask:'Alpha',threshold:.45})
     if(!shape.source())return
     const color=rgb(model.color)
     const n=shape.res
     const m=tile(n),g=m.getContext('2d')
     const field=shape.dist(),p=g.createImageData(n,n)
     const tmp=new Float32Array(n*n)
     for(let i=2;i<n*n-2;i++)tmp[i]=(field[i-2]+4*field[i-1]+6*field[i]+4*field[i+1]+field[i+2])/16
     for(let i=2*n;i<n*n-2*n;i++)field[i]=(tmp[i-n*2]+4*tmp[i-n]+6*tmp[i]+4*tmp[i+n]+tmp[i+n*2])/16
     for(let i=0;i<field.length;i++){
       const d=abs(field[i]),k=4*i
       const core=exp(-((d/o.outlineWeight)**2))
       const glow=.39*exp(-d*95)+.11*exp(-d*18)
       for(let j=0;j<3;j++)p.data[k+j]=lerp(color[j],255,.14*core)
       p.data[k+3]=255*clamp((core*.75+glow)*o.light)
     }
     g.putImageData(p,0,0)
     model.outline=m
    }
    function person(model){
     const a=model.image,row=model.item
     if(!a?.naturalWidth)return
     const n=1100
     const cut=tile(n),g=cut.getContext('2d',{willReadFrequently:true})
     g.imageSmoothingQuality='high'
     const fw=max(1,num(row.frameW,1)),fh=max(1,num(row.frameH,1)),h=max(1,num(row.bottom,fh)-num(row.top,0))
     const ratio=n*.966*clamp(num(row.zoom,1),.47,1.53)/h
     const x=clamp(num(row.anchor,.5),.05,.95)*n
     const swatch=tile(18),s=swatch.getContext('2d',{willReadFrequently:true})
     s.drawImage(a,0,0,18,18)
     let alpha=false
     try{const pix=s.getImageData(0,0,18,18).data;alpha=pix.some((v,i)=>i%4===3&&v<128)}catch{}
     const custom=alpha||model.matte?.naturalWidth
     const path=typeof row.trace==='string'&&row.trace.startsWith('M')&&row.trace.length<60000
     const trace=path&&!custom&&abs(a.naturalWidth/a.naturalHeight-fw/fh)<.02
     if(trace){
       g.save()
       g.translate(x-num(row.center,fw/2)*ratio,n*.024-num(row.top)*ratio)
       g.scale(ratio,ratio)
       g.clip(new win.Path2D(row.trace),'evenodd')
       g.drawImage(a,0,0,fw,fh)
       g.restore()
     }else{
       const r=.961*n*clamp(num(row.zoom,1),.47,1.53)
       const W=min(n*1.4,r*a.naturalWidth/a.naturalHeight)
       g.drawImage(a,x-W/2,n*.023,W,r)
       g.globalCompositeOperation='destination-in'
       if(model.matte?.naturalWidth)g.drawImage(model.matte,x-W/2,n*.023,W,r)
       else if(!alpha){
         const shade=stops(g.createRadialGradient(x,n*.46,n*.13,x,n*.46,n*.48),['#000000','#000000aa','#00000000'])
         g.fillStyle=shade;g.fillRect(0,0,n,n)
       }
       g.globalCompositeOperation='source-over'
     }
     const light=tile(n),p=light.getContext('2d')
     p.drawImage(cut,0,0);p.globalCompositeOperation='source-in';p.fillStyle=model.color;p.fillRect(0,0,n,n)
     p.globalCompositeOperation='destination-out'
     p.filter='blur(8px)';p.drawImage(cut,-4,-1)
     g.globalAlpha=o.edge*.67;g.drawImage(light,0,0);g.globalAlpha=1
     if(o.fade>0){
       const fade=stops(g.createLinearGradient(0,n*(.978-o.fade),0,n*.978),['#000000','#00000090','#00000000'])
       g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,n,n)
     }
     model.person=cut
     model.maskKey=model.matte?.naturalWidth||0
    }
    function pin(model){
     const n=196,b=tile(n),g=b.getContext('2d')
     show(model.emblem,0,0,n,n,'contain',.5,.5,g)
     g.globalCompositeOperation='source-in';g.fillStyle=mix(model.color,'#ffffff',.55);g.fillRect(0,0,n,n)
     model.pin=b
    }
    function paint(model,D,t,alpha){
     if(alpha<.001)return
     if(model.shape?.naturalWidth&&!model.outline)lineArt(model)
     if(!model.person||model.maskKey!==(model.matte?.naturalWidth||0))person(model)
     if(model.emblem?.naturalWidth&&!model.pin)pin(model)
     const row=model.item,light=model.color
     const tilt=.014*sin(t*1.19)
     ctx.save()
     ctx.globalAlpha=alpha
     ctx.translate(w/2,h/2)
     const R=.594*D*o.spill
     const halo=stops(ctx.createRadialGradient(0,0,0,0,0,R),[
      [0,rgba(light,.68*o.light)],[.48,rgba(light,.32*o.light)],[.81,rgba(light,.06*o.light)],[1,rgba(light,0)]
     ])
     circle(ctx,0,0,R,halo)
     if(model.outline){
       const d=o.outline*D
       ctx.save();ctx.translate(-D*.019,D*.008);ctx.rotate(tilt)
       ctx.drawImage(model.outline,-d/2,-d/2,d,d)
       ctx.restore()
     }
     if(model.pin&&o.badge>0){
       const x=D*(num(row.badgeX,.25)-.5),y=D*(num(row.badgeY,.32)-.5),r=D*o.badge*.5
       ctx.save();ctx.shadowBlur=D*.033*ratio;ctx.shadowColor=rgba(light,.6)
       circle(ctx,x,y,r,mix(paper,light,.12));ctx.shadowBlur=0
       ctx.drawImage(model.pin,x-r*.626,y-r*.626,r*1.252,r*1.252)
       ctx.restore()
     }
     if(model.person)ctx.drawImage(model.person,-D*.5,-D*.52,D,D)
     if(model.detail?.naturalWidth&&o.print>0){
       const W=D*o.print,H=W/o.printAspect
       const x=D*(clamp(num(row.printX,.69),o.print*.55,1-o.print*.55)-.5)
       const y=max(D*(num(row.face,.44)-.5)+H*.68,D*(num(row.printY,.72)-.5))
       const edge=D*.005
       ctx.save();ctx.translate(x,y+tilt*D*.28);ctx.rotate(rad*num(row.tilt,4)-tilt*.6)
       ctx.shadowBlur=.045*D*ratio;ctx.shadowOffsetY=.014*D*ratio;ctx.shadowColor=rgba('#000000',.64)
       rect(-W*.5-edge,-H*.5-edge,W+2*edge,H+2*edge,mix(light,'#ffffff',.63),edge*1.8)
       ctx.shadowColor='transparent'
       crop(model.detail,-W*.5,-H*.5,W,H,edge*.92)
       ctx.restore()
     }
     ctx.restore()
    }
    return(w,h,t,dt,ratio)=>{
     rect(0,0,w,h,paper)
     const D=min(w,h)*o.scale
     const active=choose()
     progress=reduced?1:min(1,progress+max(.015,dt)*3.76)
     const f=smooth(0,1,progress)
     if(f<1){paint(models[previous],D,t,1-f);animate()}
     paint(models[active],D,t,f)
     dither(ctx,w,h,o.grain,o.seed)
    }
  }
}
