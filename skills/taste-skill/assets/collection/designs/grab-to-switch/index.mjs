// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "first": 1,
  "items": [
    {
      "name": "STREET",
      "src": "media/grab/street.webp",
      "paper": "#f44534",
      "ink": "#ffedce"
    },
    {
      "name": "BEACH",
      "src": "media/grab/beach.webp",
      "paper": "#e8b3bf",
      "ink": "#962542"
    },
    {
      "name": "MIDNIGHT",
      "src": "media/grab/midnight.webp",
      "paper": "#082f67",
      "ink": "#90dcff"
    }
  ],
  "transition": "Wipe",
  "label": "Shoe finish",
  "help": "Drag left or right to try another finish. Use the arrow keys or tap to change.",
  "media": "",
  "backOpacity": 0.87,
  "focusX": 0.5,
  "focusY": 0.5,
  "word": true,
  "font": "\"Anton\", Arial, sans-serif",
  "weight": 400,
  "tracking": -0.034,
  "wordWidth": 0.89,
  "wordHeight": 0.71,
  "baseline": 0.49,
  "transparent": false,
  "fit": 0.76,
  "height": 0.9,
  "centerX": 0.51,
  "centerY": 0.51,
  "rotation": -14,
  "tilt": 6,
  "shadowInk": "#19142e",
  "shadow": 0.29,
  "shadowHeight": 0.47,
  "gesture": true,
  "gestureImage": "media/grab/hand-pointing.png",
  "gripImage": "media/grab/hand-grabbing.png",
  "originalHand": false,
  "handAngle": -21,
  "handSize": 0.128,
  "handInk": "#151515",
  "handFill": "#ffffff",
  "tipX": 0.38,
  "tipY": 0.07,
  "contactX": 0.6,
  "contactY": 0.532,
  "hint": true,
  "interactive": true,
  "travel": 0.54,
  "lift": 0.065,
  "throw": 0.042,
  "slope": 0.28,
  "duration": 0.53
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"first":[1,32,1],"backOpacity":[0,1,0.005],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"weight":[100,1000,10],"tracking":[-0.12,0.2,0.001],"wordWidth":[0.1,1.8,0.005],"wordHeight":[0.08,1.5,0.005],"baseline":[0,1,0.005],"fit":[0.1,2,0.005],"height":[0.1,2,0.005],"centerX":[0,1,0.005],"centerY":[0,1,0.005],"rotation":[-180,180,0.5],"tilt":[-45,45,0.5],"shadow":[0,1,0.005],"shadowHeight":[0,2,0.01],"handAngle":[-180,180,1],"handSize":[0.05,0.46,0.001],"tipX":[0,1,0.005],"tipY":[0,1,0.005],"contactX":[0,1,0.005],"contactY":[0,1,0.005],"travel":[0.15,1,0.005],"lift":[0,0.4,0.005],"throw":[0,0.3,0.005],"slope":[-1,1,0.01],"duration":[0,1.4,0.01]}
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
  const host=element('div',root,'view-grab-to-switch')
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
     if(!src)return null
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
    // Browsers can expose dimensions before the pixels are available.
    function decodedPixels(img) {
      let available=false
      const mark=()=>{if(alive&&img.complete&&img.naturalWidth&&img.naturalHeight){available=true;request()}}
      if(img) {
        if(typeof img.decode==='function')img.decode().then(mark,()=>{if(img.complete)mark();else if(alive)on(img,'load',mark,{once:true})})
        else if(img.complete)mark()
        else on(img,'load',mark,{once:true})
      }
      return ()=>available
    }

    const get=src=>{const img=load(src);return {img,ready:decodedPixels(img)}}
    const list=(Array.isArray(o.items)&&o.items.length?o.items:defaults.items).slice(0,32)
    const items=list.map((t,i)=>({...t,name:String(t?.name??(i+1)),art:get(t?.src)})),N=items.length
    const art=get(o.media),idle=get(o.gestureImage),grab=get(o.gripImage)
    const active=o.interactive&&N>1,handle=active?element('div',host,'touch'):null
    let chosen=clamp(o.first-1,0,N-1),position=chosen,goal=chosen,drag,attention=false,hand=null,lift=0
    let from=position,born=0,period=0,firstFrame=0,stopped=false
    const item=v=>items[mod(v,N)]
    const bring=()=>{
      if(!handle)return
      handle.setAttribute('aria-valuenow',String(chosen+1))
      handle.setAttribute('aria-valuetext',item(chosen).name)
    }
    const choose=(nearest,send=true)=>{
      const old=chosen
      goal=nearest
      chosen=mod(goal,N);bring()
      from=position;born=win.performance.now()
      period=reduced?0:o.duration*1000*min(1,.48+abs(goal-from)*.55)
      if(!period||abs(from-goal)<.00001){position=goal=chosen;period=0}
      if(send&&chosen!==old)host.dispatchEvent(new win.CustomEvent('finishchange',{bubbles:true,detail:{index:chosen,name:item(chosen).name}}))
      request()
    }
    function cancel(){
      if(!drag)return
      const p=drag
      drag=null
      if(handle.hasPointerCapture(p.id))handle.releasePointerCapture(p.id)
      hand=null
      choose(goal,false)
    }
    function updateGrip(e){
      const [x,y]=point(e)
      hand={x:x/max(w,1),y:y/max(h,1)}
    }
    if(handle){
      handle.tabIndex=0;handle.setAttribute('role','slider')
      handle.setAttribute('aria-label',o.label)
      handle.setAttribute('aria-description',o.help)
      handle.setAttribute('aria-valuemin','1');handle.setAttribute('aria-valuemax',String(N))
      bring()
      on(handle,'pointerenter',e=>{
        if(e.pointerType!=='touch'){attention=true;updateGrip(e);request()}
      })
      on(handle,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0||drag)return
        updateGrip(e);stopped=true
        handle.setPointerCapture(e.pointerId)
        const x=point(e)[0]
        drag={id:e.pointerId,x,start:position,at:e.timeStamp,last:x,velocity:0,moved:false}
        period=0
        request()
      })
      on(handle,'pointermove',e=>{
        if(!e.isPrimary)return
        updateGrip(e)
        if(drag?.id===e.pointerId){
          const x=point(e)[0],dx=drag.x-x
          if(abs(dx)>4)drag.moved=true
          if(drag.moved){
            const distance=max(w*o.travel,72)
            position=drag.start+dx/distance
            const elapsed=e.timeStamp-drag.at
            if(elapsed>0){
              drag.velocity=lerp(drag.velocity,(drag.last-x)/elapsed,.82)
              drag.last=x;drag.at=e.timeStamp
            }
          }
        }
        request()
      })
      on(handle,'pointerup',e=>{
        if(drag?.id!==e.pointerId)return
        const action=drag;drag=null
        if(handle.hasPointerCapture(e.pointerId))handle.releasePointerCapture(e.pointerId)
        if(e.pointerType==='touch'||!attention)hand=null
        const flick=e.timeStamp-action.at<110?clamp(action.velocity*112/max(68,w*o.travel),-.36,.36):0
        choose(action.moved?round(position+flick):goal+1)
      })
      on(handle,'click',e=>{if(e.detail===0&&!drag){stopped=true;choose(goal+1)}})
      for(const name of ['pointercancel','lostpointercapture'])on(handle,name,e=>{if(drag?.id===e.pointerId)cancel()})
      on(handle,'pointerleave',()=>{attention=false;if(!drag){hand=null;request()}})
      on(handle,'blur',cancel)
      on(handle,'keydown',e=>{
        if(e.altKey||e.ctrlKey||e.metaKey)return
        const k=e.key
        if(k==='Escape'&&drag){e.preventDefault();e.stopPropagation();cancel();return}
        const actions={Home:0,End:N-1,ArrowRight:goal+1,ArrowLeft:goal-1,ArrowUp:goal+1,ArrowDown:goal-1,' ':goal+1,Enter:goal+1}
        if(!Object.hasOwn(actions,k))return
        e.preventDefault()
        cancel();stopped=true
        let dest=actions[k]
        if(k==='Home'||k==='End')dest+=round((position-dest)/N)*N
        choose(dest)
      })
    }else description([o.label,item(chosen).name].filter(Boolean).join(' '))
    on(root,'setfinish',e=>{
      const i=e.detail?.index
      if(!Number.isInteger(i)||i<0||i>=N)return
      cancel();stopped=true
      choose(i+round((position-i)/N)*N,false)
      if(!active)description([o.label,item(chosen).name].filter(Boolean).join(' '))
    })
    if(doc.fonts){
      try{doc.fonts.load(o.weight+' 96px '+o.font).then(()=>{if(alive)request()},()=>{})}catch{}
    }
    // The licensed cursor assets use one opaque contour and a second 20%
    // fill. A custom pointer can instead keep all its own colors.
    function printed(p) {
      if(!p?.ready())return null
      if(o.originalHand)return p.img
      if(p.print)return p.print
      const square=element('canvas'),s=360
      square.width=square.height=s
      const g=square.getContext('2d')
      show(p.img,0,0,s,s,'contain',.5,.5,g)
      try{
        const data=g.getImageData(0,0,s,s),d=data.data,edge=rgb(o.handInk),fill=rgb(o.handFill)
        for(let i=0;i<d.length;i+=4){
          const f=clamp((d[i+3]-51)/204)
          if(!d[i+3])continue
          d[i]=lerp(fill[0],edge[0],f);d[i+1]=lerp(fill[1],edge[1],f);d[i+2]=lerp(fill[2],edge[2],f)
          d[i+3]=min(255,d[i+3]*5)
        }
        g.putImageData(data,0,0)
      }catch{return p.img}
      p.print=square
      dispose(()=>{square.width=square.height=1})
      return square
    }
    function name(label,color,outgoing,mix){
      if(!o.word||!label)return
      const alpha=outgoing?1-mix:mix
      if(alpha<.001)return
      ctx.save()
      ctx.font=o.weight+' 160px '+o.font
      ctx.textAlign='center'
      ctx.textBaseline='alphabetic'
      if('letterSpacing' in ctx)ctx.letterSpacing=o.tracking*160+'px'
      const metrics=ctx.measureText(label)
      const W=metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight,H=metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent
      if(W>0&&H>0){
        const scale=min(w*o.wordWidth/W,h*o.wordHeight/H)
        ctx.globalAlpha=clamp(alpha*1.6)
        const travel=max(H*scale*1.08,H*scale*.5+h*(outgoing?o.baseline:1-o.baseline))
        ctx.translate(w*.5,h*o.baseline+(outgoing?-1:1)*travel*(1-alpha))
        ctx.scale(scale,scale)
        ctx.fillStyle=color
        ctx.fillText(label,(metrics.actualBoundingBoxLeft-metrics.actualBoundingBoxRight)*.5,(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)*.5)
      }
      ctx.restore()
    }
    const project=(source,yaw)=>{
      const ar=source?.img?.naturalWidth&&source.img.naturalHeight?source.img.naturalWidth/source.img.naturalHeight:1
      const c=abs(cos(yaw)),s=abs(sin(yaw))
      const height=min(w*o.fit/(ar*c+s),h*o.height/(ar*s+c))
      return {W:ar*height,H:height}
    }
    function display(asset,alpha,part,cut,yaw,offset,raise,shadeOnly){
      if(!asset.ready()||alpha<=0)return false
      const {W,H}=project(asset,yaw)
      const dl=min(w,h)
      ctx.save()
      if(cut){
        // Wipe through the object. Full background and type stay uncut.
        const lean=o.slope*h,X=(w+abs(lean))*part-abs(lean)/2
        ctx.beginPath();ctx.moveTo(-2,-2);ctx.lineTo(X-lean/2,-2);ctx.lineTo(X+lean/2,h+2);ctx.lineTo(-2,h+2);ctx.closePath()
        ctx.clip()
      }
      ctx.translate(w*o.centerX+offset,h*o.centerY-raise)
      ctx.rotate(yaw)
      ctx.globalAlpha=alpha
      if(shadeOnly){
        // Move the original outside the clip. This keeps the shadow alone on
        // this pass so both material layers share the same contact patch.
        const push=w*2
        ctx.shadowColor=rgba(o.shadowInk,o.shadow)
        ctx.shadowBlur=dl*(.019+.05*o.shadowHeight+lift*.056)*ratio
        ctx.shadowOffsetX=push*ratio
        ctx.shadowOffsetY=dl*(.014+.058*o.shadowHeight+lift*.063)*ratio
        const base=ctx.getTransform()
        ctx.setTransform(base.a,base.b,base.c,base.d,base.e-push*ratio,base.f)
      }
      ctx.drawImage(asset.img,-W*.5,-H*.5,W,H)
      ctx.restore()
      return true
    }
    return (W,H,t,dt)=>{
      const now=win.performance.now(),rest=reduced||!o.duration
      if(!firstFrame)firstFrame=now
      if(period){
        const p=rest?1:clamp((now-born)/period)
        position=lerp(from,goal,1-(1-p)**3)
        if(p===1){position=goal=chosen;period=0}
        else animate()
      }
      const up=drag?1:0
      if(lift!==up){
        lift=rest?up:lerp(lift,up,1-exp(-max(.01,dt)*21))
        if(abs(lift-up)<.001)lift=up
        else animate()
      }
      const intro=active&&!stopped&&!reduced&&!hand&&o.hint&&o.gesture
      const q=(now-firstFrame)/1650
      const sweep=intro&&q<1?sin(smooth(.13,.98,q)*PI)**2:0
      if(intro&&q<1)animate()
      const pos=position+(N>1?.145*sweep:0),a=floor(pos),v=pos-a
      const A=item(a),B=item(a+1),fade=smooth(.2,.8,v)
      if(!o.transparent){ctx.fillStyle=mix(A.paper||'#ffffff',B.paper||'#ffffff',v);ctx.fillRect(0,0,w,h)}
      if(art.ready()){
        ctx.save();ctx.globalAlpha=o.backOpacity
        show(art.img,0,0,w,h,'cover',o.focusX,o.focusY);ctx.restore()
      }
      name(A.name,A.ink||'#111111',true,fade)
      if(fade>0)name(B.name,B.ink||'#111111',false,fade)
      const shift=rest?0:sin(tau*pos),yaw=(o.rotation+o.tilt*shift)*rad
      const offset=-shift*o.throw*w,raise=lift*o.lift*min(w,h)
      const pair=A.art.ready()&&B.art.ready()
      const wipe=o.transition==='Wipe'&&pair
      const available=A.art.ready()?A.art:B.art.ready()?B.art:items.find(t=>t.art.ready())?.art
      if(available){
        if(o.shadow>0)display(!pair||v<.5?available:B.art,1,1,false,yaw,offset,raise,true)
        display(available,!pair||wipe?1:1-fade,v,false,yaw,offset,raise)
        if(pair&&v>0)display(B.art,wipe?1:fade,v,wipe,yaw,offset,raise)
      }
      if(active&&o.gesture){
        const sprite=printed(drag?grab:idle)
        if(sprite){
          const p=hand||{x:o.contactX,y:o.contactY}
          const span=clamp(min(w,h)*o.handSize,27,186)
          const x=hand?w*p.x:w*p.x+offset
          const y=hand?h*p.y:h*p.y-raise
          ctx.save()
          ctx.translate(x,y)
          ctx.rotate((o.handAngle+shift*7)*rad)
          const tip=drag?[.5,.56]:[o.tipX,o.tipY]
          ctx.shadowColor=rgba(o.shadowInk,.18)
          ctx.shadowBlur=.055*span*ratio;ctx.shadowOffsetY=.05*span*ratio
          if(sprite.naturalWidth)show(sprite,-span*tip[0],-span*tip[1],span,span,'contain')
          else ctx.drawImage(sprite,-span*tip[0],-span*tip[1],span,span)
          ctx.restore()
        }
        handle.style.cursor=sprite&&attention?'none':drag?'grabbing':'grab'
      }
    }
  }
}
