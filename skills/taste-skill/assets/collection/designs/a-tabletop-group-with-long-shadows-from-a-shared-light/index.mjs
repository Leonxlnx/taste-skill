// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "pointerX": 0.5,
  "pointerY": 0.5,
  "lag": 0.14,
  "follow": true,
  "returnHome": true,
  "label": "Move the overhead lamp around a collection of sound equipment",
  "paper": "#241d21",
  "colors": [
    "#ffd4a5",
    "#aa7f69",
    "#0f0b13",
    "#c0dffe"
  ],
  "items": [
    {
      "src": "media/racks/console-3.webp",
      "size": 0.323,
      "tilt": -1,
      "elevation": 1.08
    },
    {
      "src": "media/racks/console-9.webp",
      "size": 0.205,
      "tilt": -28,
      "elevation": 0.91
    },
    {
      "src": "media/dial/knob.webp",
      "size": 0.161,
      "tilt": -10,
      "elevation": 0.64
    },
    {
      "src": "media/dial/knob.webp",
      "size": 0.161,
      "tilt": 16,
      "elevation": 0.68
    },
    {
      "src": "media/racks/console-9.webp",
      "size": 0.205,
      "tilt": 38,
      "elevation": 0.85
    }
  ],
  "span": 191,
  "radius": 0.309,
  "clearance": 0.305,
  "distance": 0.418,
  "softness": 0.71,
  "contrast": 0.94,
  "lightX": 0.466,
  "lightY": -0.098,
  "cords": 2,
  "seed": 4563,
  "grain": 0.038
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
  const limits={"seed":[0,4294967295,1],"grain":[0,1,0.01],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.9,0.01],"span":[152,208,1],"radius":[0.226,0.355,0.001],"clearance":[0.24,0.354,0.001],"distance":[0.123,0.54,0.005],"softness":[0.1,1,0.01],"contrast":[0.45,1,0.01],"lightX":[0.3,0.7,0.01],"lightY":[-0.42,-0.038,0.001],"cords":[0,3,1]}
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
  const host=element('div',root,'view-a-tabletop-group-with-long-shadows-from-a-shared-light')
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

    const cutouts=new Map(),templates={}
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

     const items=values('items',7).map(it=>({it,img:load(it.src)}))
     // Precompute penumbra levels from the actual alpha contour at reduced size.
     const shadows=new Map()
     function shadowSet(shape){
        if(shadows.has(shape))return shadows.get(shape)
        const B=160/max(1,shape.aspect),A=B*shape.aspect
        const base=element('canvas');base.width=round(A+122);base.height=round(B+122)
        const g=base.getContext('2d')
        shape.paint(61,61,A,B,g)
        g.globalCompositeOperation='source-in';g.fillStyle=c(2);g.fillRect(0,0,base.width,base.height)
        const layers=[0,3,7,13,22,32].map(blur=>{
           if(!blur)return base
           const card=element('canvas');card.width=base.width;card.height=base.height
           const k=card.getContext('2d');k.filter='blur('+blur*o.softness+'px)';k.drawImage(base,0,0)
           return card
        })
        const record={layers,scaleX:base.width/A,scaleY:base.height/B}
        shadows.set(shape,record)
        return record
     }
     function stamp(image,x,y,a,b,rot,alpha=1){
        ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=clamp(alpha)
        ctx.drawImage(image,-a*.5,-b*.5,a,b)
        ctx.restore()
     }
     const lamp=element('canvas'),lit=lamp.getContext('2d')
     function faceplate(r,u,v,lightness){
        const W=max(2,round(min(940,r.A*ratio))),H=max(2,round(min(940,r.B*ratio)))
        lamp.width=W;lamp.height=H
        r.shape.paint(0,0,W,H,lit)
        lit.globalCompositeOperation='source-atop'
        const l=lit.createLinearGradient(W*(.5+u*.58),H*(.5+v*.58),W*(.5-u*.58),H*(.5-v*.58))
        stops(l,[[0,rgba(c(0),.36)],[.25,rgba(c(1),.093)],[.48,rgba(c(2),.09+.25*lightness)],[1,rgba(c(2),.55)]])
        lit.fillStyle=l;lit.fillRect(0,0,W,H)
        return lamp
     }
     function leads(x,y,scale){
       for(let j=0;j<o.cords;j++){
         const px=x+scale*(.29-j*.101),py=y-scale*.4-j*scale*.04
         ctx.beginPath();ctx.moveTo(px,y)
         ctx.bezierCurveTo(px,py,px,py,px+scale*.16,py)
         ctx.bezierCurveTo(px+scale*.55,py,w*.82,py+h*.006,w+23,py+h*.017)
         ctx.save();ctx.shadowBlur=scale*.026*ratio;ctx.shadowOffsetY=scale*.017*ratio;ctx.shadowColor='#080509'
         ink('#120e12',scale*.012)
         ctx.restore()
         ink(rgba(c(0),.36),scale*.0034)
       }
     }
     return(w,h,t,dt,ratio)=>{
        const [u,v]=follow(dt),factor=min(w,h*1.35),cx=w*.5,cy=h*.517,unit=min(h,w*1.08)
        const lampX=w*(o.lightX+(u-.5)*.57),lampY=h*(o.lightY+(v-.5)*.168)
        rect(0,0,w,h,linear(0,0,0,h,[mix(paper,c(1),.53),paper,mix(paper,c(2),.62)]))
        mist(lampX,h*.07,w*.69,h*1.04,c(0),.59)
        mist(w*.886,h*.155,w*.56,h*.575,c(3),.084)
        const stage=[]
        const n=items.length-1,span=o.span*rad
        for(const [i,{img,it}] of items.entries()){
           const shape=cut(img)
           if(!shape)continue
           const ang=n<2?0:((i-1)/(n-1)-.5)*span+.04
           const angle=clamp(num(it.tilt),-180,180)*rad
           const X=i?cx+sin(ang)*factor*o.radius:cx
           const Y=i?cy+cos(ang)*unit*o.clearance:cy-h*.3
           const base=clamp(num(it.size,.2),.084,.395)*factor*clamp(h/w*1.22,1,1.135)
           const diameter=min(base,i?(n>1?min(factor*o.radius,unit*o.clearance)*sin(span/(n-1)*.5)*1.62:factor*.31):h*.424)
           const B=min(diameter,diameter/shape.aspect),A=B*shape.aspect
           const ex=abs(cos(angle))*A+abs(sin(angle))*B,ey=abs(cos(angle))*B+abs(sin(angle))*A
           const z=clamp(min(1,(2*min(X,w-X)-.04*w)/max(.001,ex),(2*min(Y,h-Y)-.058*h)/max(.001,ey)))
           if(z<=0)continue
           const m=clamp(num(it.elevation,.78),.1,1.42)*o.distance/.67
           stage.push({i,shape,X,Y,A:A*z,B:B*z,angle,dx:(X-lampX)*m,dy:(Y-lampY)*m})
        }
        for(const r of stage){
           const {X,Y,angle,A,B,dx,dy}=r,{layers,scaleX,scaleY}=shadowSet(r.shape)
           for(let j=11;j>=1;j--){
              const k=j/11,e=1+k*.132
              stamp(layers[1+floor(k*4)],X+dx*k,Y+dy*k,A*e*scaleX,B*e*scaleY,angle,o.contrast*(.28-.157*k))
           }
           stamp(layers[2],X+dx*.022,Y+dy*.026,A*scaleX,B*scaleY,angle,.82*o.contrast)
           stamp(layers[1],X,Y+.013*B,A*scaleX,B*scaleY,angle,.96)
        }
        const top=stage.find(r=>!r.i)
        if(top)leads(top.X,top.Y,top.A)
        for(const r of stage){
           const {X,Y,A,B,angle}=r,{layers,scaleX,scaleY}=shadowSet(r.shape)
           stamp(layers[0],X,Y+B*.022,A*scaleX,B*scaleY,angle)
           const from=atan2(lampY-Y,lampX-X)-angle
           stamp(faceplate(r,cos(from),sin(from),Y/h),X,Y,A,B,angle)
        }
        stipple()
     }
  }
}
