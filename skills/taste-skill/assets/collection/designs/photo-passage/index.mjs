// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Courtyard",
      "src": "media/scenes/gateway.webp",
      "alt": "A stone arch between two sunlit trees in ochre planters.",
      "anchorX": 0.47917,
      "anchorY": 0.51845,
      "opening": 0.29762,
      "height": 0.48929,
      "shape": "outline",
      "outline": "M 0.6 100 L 0 29.93 L 1.4 27.25 Q 5.6 23.24 0 23.36 L 0.4 21.05 L 4.2 21.9 L 5.4 20.8 L 9.4 22.26 L 6.8 24.21 L 8.6 24.57 L 10.2 23.6 L 10.2 25.3 L 11.2 24.82 L 14.2 24.33 L 13.4 23.36 L 11.2 23.36 L 14 22.38 L 13.6 21.78 L 12.2 21.17 L 15.6 20.56 L 14.8 19.59 L 11.4 18.61 L 15.6 18.49 L 17.2 19.59 L 16.4 18.73 L 19.2 19.1 L 20 18.37 L 18.4 17.88 L 19.4 17.52 L 18.6 17.03 L 16.8 16.79 L 17.8 16.06 L 16.6 15.69 L 18.6 15.21 L 17.6 14.6 L 15.6 14.72 L 16.6 12.9 L 15.6 13.02 L 16.4 12.04 L 14.4 11.8 L 16.2 11.44 L 18.8 11.56 L 17.4 10.46 L 21.2 9.61 L 19.6 8.39 L 20.4 7.54 L 18.2 6.93 L 21.2 6.08 L 19.8 4.74 Q 27.8 1.7 39 0.36 L 39 0.12 Q 43.6 -0.12 51.2 0.12 L 60 0.24 Q 67 0.36 76 2.43 Q 84.8 5.6 89.8 8.76 L 91.8 10.46 L 90.8 11.31 L 92.6 11.19 L 94 14.6 L 93.6 15.09 Q 91.4 15.33 92.2 15.82 L 94.4 15.82 L 94.6 16.55 L 93.2 17.15 Q 90.8 17.15 92.4 17.76 Q 94 17.76 95 17.88 L 93.2 18.86 L 96 17.88 L 94.6 18.86 L 95.8 19.1 L 94.4 20.44 L 93.8 20.32 L 93.6 21.29 L 92.8 19.95 Q 92.2 20.68 91 21.29 L 91 19.1 L 90 19.71 Q 88.8 20.19 89.2 19.46 L 90.4 18.37 L 88.2 18.25 L 87.6 19.1 L 86.6 19.46 L 84.4 18.98 L 85 20.07 L 83.2 19.46 Q 82.8 20.19 86.2 20.68 L 85.8 21.65 L 84.2 22.02 L 87.6 22.14 Q 83.2 22.87 87 23.6 L 84.8 24.57 Q 86.4 24.94 88.6 24.09 L 87.2 25.67 L 89.2 25.55 Q 88.2 26.76 91 27.25 L 90.2 28.35 L 91.8 30.54 Q 92 31.75 93.6 31.39 L 92.6 32.85 L 94.4 33.94 L 92.6 35.52 L 95 35.16 L 94 36.74 L 97.4 36.25 Q 96.8 37.1 98.4 37.83 L 99 37.23 L 100 39.66 L 99.2 99.27 Z",
      "cutout": false,
      "zoom": 1
    },
    {
      "name": "Passage",
      "src": "media/scenes/seaarch.webp",
      "alt": "The interior of a shaded stone passage looking out on a sunlit arch.",
      "anchorX": 0.47865,
      "anchorY": 0.54272,
      "opening": 0.55117,
      "height": 0.6115,
      "shape": "outline",
      "outline": "M 1.61 100 L -0.29 27.59 L 1.46 22.76 Q 3.8 16.7 12.43 10.63 Q 26.32 1.05 50 -0.09 Q 69.88 0 84.65 6.77 Q 97.51 15.55 100.15 25.75 L 100.29 27.59 L 98.39 100 Z",
      "cutout": false,
      "zoom": 1
    },
    {
      "name": "Terrace",
      "src": "media/scenes/sparkle.webp",
      "alt": "Sunlit stucco with a painted border frames the blue sea.",
      "anchorX": 0.49032,
      "anchorY": 0.54892,
      "opening": 0.35968,
      "height": 0.58172,
      "shape": "outline",
      "outline": "M 8.52 100 L 5.38 46.95 L 0 46.95 L 2.02 17.74 C 2.91 8.32 24.89 -0.09 49.78 0 C 73.99 -0.09 94.62 7.86 97.76 17.56 L 100 47.78 L 93.5 47.78 L 93.95 99.26 Z",
      "cutout": false,
      "zoom": 1
    },
    {
      "name": "Open water",
      "src": "media/scenes/cat.webp",
      "alt": "A single white catamaran on turquoise water.",
      "anchorX": 0.47321,
      "anchorY": 0.62054,
      "opening": 0.29405,
      "height": 0.64107,
      "shape": "arch",
      "outline": "",
      "cutout": false,
      "zoom": 1
    }
  ],
  "initial": 0,
  "duration": 820,
  "shadow": 0.26,
  "minOpening": 16,
  "paper": "#1b1917",
  "font": "\"Helvetica Neue\", Arial, sans-serif",
  "label": "Coastal views",
  "controls": true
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

export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"initial":[0,6,1],"duration":[0,1600,20],"shadow":[0,0.65,0.01],"minOpening":[8,100,1]}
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
  const host=element('div',root,'view-photo-passage')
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
    const values=(key,n,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const numeric=(n,fallback)=>Number.isFinite(+n)?+n:fallback
    const message=(input,fallback='')=>typeof input==='string'&&input.trim()||fallback
    const views=values('items',7,1).filter(d=>message(d?.src)).map((item,i)=>{
     const name=message(item.name,String(i+1))
     const image=element('img')
     const opening=clamp(numeric(item.opening,.42),.04,1)
     const height=clamp(numeric(item.height,.6),.04,1)
     const ax=clamp(numeric(item.anchorX,.5))
     const ay=clamp(numeric(item.anchorY,.5))
     const x=clamp(ax-opening/2,0,1-opening)
     const y=clamp(ay-height/2,0,1-height)
     let outline=null
     const path=message(item.outline)
     if(item.shape==='outline'&&path&&path.length<=8192){
        try{
          const p=new win.Path2D(path)
          if(ctx.isPointInPath(p,50,50))outline=p
        }catch{}
     }
     return {image,item,name,ax,ay,x,y,opening,height,outline,zoom:clamp(numeric(item.zoom,1),1,3)}
    })
    let list=views.slice(),index=min(o.initial,max(0,list.length-1))
    let cursor=index,origin=index,elapsed=0,span=0,drag=null,entry=null
    const buttons=new Map()
    const strip=element('div',host,'passages')
    strip.setAttribute('role','group')
    strip.setAttribute('aria-label',message(o.label,defaults.label))
    strip.style.fontFamily=message(o.font,defaults.font)
    if(o.controls){
    host.setAttribute('role','region')
    host.setAttribute('aria-roledescription','carousel')
    host.setAttribute('aria-label',message(o.label,defaults.label))
    }
    host.style.backgroundColor=o.paper
    const digits=n=>String(n).padStart(2,'0')
    function announce(){
     const active=list[index]
     if(!active){
       description(message(o.label,defaults.label))
       return
     }
     description(message(active.item.alt,active.name))
     for(const [view,button] of buttons){
       if(view===active)button.setAttribute('aria-current','step')
       else button.removeAttribute('aria-current')
       button.tabIndex=view===active?0:-1
     }
    }
    function select(target,focus=false){
     if(!list.length)return
     const old=index
     index=clamp(round(target),0,list.length-1)
     origin=cursor
     elapsed=0
     span=reduced?0:o.duration/1000*min(1.7,sqrt(abs(index-origin)))
     if(!span)cursor=index
     announce()
     if(focus||strip.contains(doc.activeElement))buttons.get(list[index])?.focus({preventScroll:true})
     request()
     if(old!==index)host.dispatchEvent(new win.CustomEvent('viewchange',{bubbles:true,detail:{index,name:list[index].name}}))
    }
    function sequence(){
     const retained=list[index]
     list=views.filter(v=>!v.failed)
     index=list.includes(retained)?list.indexOf(retained):min(index,max(0,list.length-1))
     cursor=origin=index
     span=0
     entry=drag=null
     strip.hidden=!o.controls||list.length<2
     strip.style.setProperty('--count',list.length)
     host.style.touchAction=o.controls&&list.length>1?'pan-y pinch-zoom':'auto'
     host.style.cursor=o.controls&&list.length>1?(index<list.length-1?'zoom-in':'zoom-out'):'default'
     if(!list.length)canvas.removeAttribute('aria-busy')
     for(const [view,button] of buttons){
       const n=list.indexOf(view)
       if(n<0){button.remove();continue}
       button.firstChild.textContent=digits(n+1)
       button.setAttribute('aria-label',(n+1)+' / '+list.length+'  '+view.name)
     }
     announce()
     request()
    }
    if(o.controls)for(const v of views){
     const button=element('button',strip)
     button.type='button'
     element('span',button,'number')
     const caption=element('span',button,'caption')
     caption.textContent=v.name
     button.title=v.name
     buttons.set(v,button)
     on(button,'click',()=>select(list.indexOf(v),true))
    }
    sequence()
    canvas.setAttribute('aria-busy',String(!!list.length))
    const loaded=()=>{
     if(list.every(v=>v.image.complete))canvas.removeAttribute('aria-busy')
     request()
    }
    for(const v of views){
     const image=v.image
     on(image,'load',loaded)
     on(image,'error',()=>{v.failed=true;sequence();loaded()})
     image.decoding='async'
     if(/^https?:\/\//i.test(v.item.src))image.crossOrigin='anonymous'
     image.src=v.item.src
    }
    dispose(()=>{
     for(const {image} of views)image.removeAttribute('src')
     buttons.clear()
    })
    if(o.controls){
    on(strip,'keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey||!list.length)return
     const step={ArrowLeft:index-1,ArrowRight:index+1,ArrowUp:index-1,ArrowDown:index+1,Home:0,End:list.length-1}
     if(!Object.hasOwn(step,e.key))return
     e.preventDefault()
     select(step[e.key],true)
    })
    function movingForward([x,y]){
     if(index===list.length-1)return false
     if(index===0||!entry)return true
     return ctx.isPointInPath(entry,x*ratio,y*ratio)
    }
    on(canvas,'pointerdown',e=>{
     if(!e.isPrimary||e.button!==0||list.length<2)return
     const [x,y]=point(e)
     drag={id:e.pointerId,x,y,from:index,at:cursor,didMove:false}
     canvas.setPointerCapture(e.pointerId)
    })
    on(canvas,'pointermove',e=>{
     const [x,y]=point(e)
     if(!drag||drag.id!==e.pointerId){
       if(e.pointerType!=='touch'&&list.length>1)host.style.cursor=movingForward([x,y])?'zoom-in':'zoom-out'
       return
     }
     const dx=drag.x-x
     if(!drag.didMove&&abs(dx)>6&&abs(dx)>abs(y-drag.y))drag.didMove=true
     if(!drag.didMove)return
     host.style.cursor='grabbing'
     if(!reduced){
       cursor=clamp(drag.at+clamp(dx/(w*.64),-1,1),0,list.length-1)
       span=0
       request()
     }
    })
    function finish(e,cancel){
     if(!drag||e.pointerId!==drag.id)return
     const g=drag
     drag=null
     if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)
     const [x,y]=point(e),dx=g.x-x
     let target=g.from
     if(!cancel){
       if(g.didMove&&abs(dx)>min(68,w*.14))target+=Math.sign(dx)
       else if(!g.didMove&&hypot(dx,y-g.y)<9)target+=movingForward([x,y])?1:-1
     }
     host.style.cursor=target>=list.length-1?'zoom-out':'zoom-in'
     select(target)
    }
    on(canvas,'pointerup',e=>finish(e,false))
    on(canvas,'pointercancel',e=>finish(e,true))
    on(canvas,'lostpointercapture',e=>finish(e,true))

    }
    let external=null
    on(root,'image:seek',e=>{
     if(e.target!==root)return
     const x=e.detail==null?null:typeof e.detail==='number'?e.detail:e.detail.x
     if(x!==null&&!Number.isFinite(x))return
     external=x===null?null:clamp(x);span=0
     if(external===null){index=min(o.initial,max(0,list.length-1));cursor=index;announce()}
     request()
    })
    // Keep the frame in the source image's coordinates. Change the crop, never the aspect.
    function place(v,box,nested){
     const {naturalWidth:iw,naturalHeight:ih}=v.image
     if(v.item.cutout){
        // Leave room under a foreground object as it reaches the navigation.
        const inset=min(box.w,box.h)*.025
        const room=o.controls&&list.length>1?min(box.h*.18,clamp(h*.106,48,100))*smooth(.55,1,min(box.w/w,box.h/h)):0
        box={x:box.x+inset,y:box.y+inset,w:box.w-2*inset,h:box.h-2*inset-room}
     }
     const s=(v.item.cutout?min:max)(box.w/iw,box.h/ih)*v.zoom
     const W=iw*s,H=ih*s
     const X=W<=box.w?box.x+(box.w-W)/2:clamp(box.x+box.w*.5-W*v.ax,box.x+box.w-W,box.x)
     let Y=box.y+box.h*.5-H*v.ay
     // If a tall opening overflows a landscape viewport, keep the crown in frame.
     if(nested)Y=max(Y,box.y+box.h*.105-v.y*H)
     return {x:X,y:H<=box.h?box.y+(box.h-H)/2:clamp(Y,box.y+box.h-H,box.y),w:W,h:H}
    }
    function opening(v,b){
     return {x:b.x+v.x*b.w,y:b.y+v.y*b.h,w:v.opening*b.w,h:v.height*b.h}
    }
    function contour(v,b){
     const {x,y,w:W,h:H}=b
     const p=new win.Path2D()
     if(v.outline){
        p.addPath(v.outline,new win.DOMMatrix([W/100,0,0,H/100,x,y]))
     }else if(v.item.shape==='ellipse'){
        p.ellipse(x+W/2,y+H/2,W/2,H/2,0,0,tau)
     }else if(v.item.shape==='rectangle'){
        p.rect(x,y,W,H)
     }else{
        const crown=min(H*.5,W*.5)
        p.moveTo(x,y+H)
        p.lineTo(x,y+crown)
        p.ellipse(x+W/2,y+crown,W/2,crown,0,PI,tau)
        p.lineTo(x+W,y+H)
        p.closePath()
     }
     return p
    }
    function approach(b,v,amount){
     const hole=opening(v,b)
     const scale=pow(max(1,w/hole.w,h/hole.h)*1.58,amount)
     const cx=lerp(hole.x+hole.w*.5,w*.5,amount)
     const cy=lerp(hole.y+hole.h*.5,h*.5,amount)
     return {x:cx-(v.x+v.opening/2)*b.w*scale,y:cy-(v.y+v.height/2)*b.h*scale,w:b.w*scale,h:b.h*scale}
    }
    function shade(path,hole,opacity){
     if(!opacity)return
     const inverse=new win.Path2D(path)
     const margin=220
     inverse.rect(-margin,-margin,w+2*margin,h+2*margin)
     ctx.save()
     const size=min(w,h,hole.w,hole.h)
     ctx.shadowColor='rgba(12,9,6,'+opacity+')'
     ctx.shadowOffsetY=ratio*size*.012
     ctx.shadowBlur=min(90,ratio*size*.06)
     ctx.fillStyle='#140e0b'
     ctx.fill(inverse,'evenodd')
     ctx.restore()
    }
    function drawView(n,box,amount=0){
     const v=list[n]
     if(!v?.image.naturalWidth)return
     const child=list[n+1]
     const more=!!child?.image.naturalWidth
     let b=place(v,box,more)
     if(more&&amount)b=approach(b,v,amount)
     const hole=opening(v,b)
     const draw=()=>ctx.drawImage(v.image,b.x,b.y,b.w,b.h)
     const reveal=smooth(o.minOpening*.78,o.minOpening*1.22,min(hole.w,hole.h))
     if(v.item.cutout)ctx.fillRect(box.x,box.y,box.w,box.h)
     if(!more||!reveal){draw();return}
     const path=contour(v,hole)
     if(n===index)entry=path
     // An expanding portal reveals a new crop of the image behind it.
     const x=max(box.x,hole.x),y=max(box.y,hole.y)
     const frame={x,y,w:min(box.x+box.w,hole.x+hole.w)-x,h:min(box.y+box.h,hole.y+hole.h)-y}
     const cutout=v.item.cutout
     if(!cutout)draw()
     if(frame.w>0&&frame.h>0){
       ctx.save()
       ctx.clip(path)
       ctx.globalAlpha*=reveal
       drawView(n+1,frame)
       if(!cutout)shade(path,hole,o.shadow*(1-smooth(.62,.95,amount)))
       ctx.restore()
     }
     if(cutout){
        ctx.save()
        ctx.globalAlpha*=1-smooth(.65,1,amount)
        draw()
        ctx.restore()
     }
    }
    return (W,H,t,dt)=>{
     if(external!==null){cursor=external*max(0,list.length-1);if(index!==round(cursor)){index=round(cursor);announce()}}
     else if(reduced){cursor=index;span=0}
     else if(span>0){
        elapsed+=dt
        const u=clamp(elapsed/span)
        cursor=lerp(origin,index,u*u*(3-2*u))
        if(u<1)animate()
        else{cursor=index;span=0}
     }
     ctx.fillStyle=o.paper
     ctx.fillRect(0,0,W,H)
     ctx.imageSmoothingQuality=external!==null||span>0||drag?'medium':'high'
     entry=null
     const per=W/max(1,list.length)
     const density=per<76?'numbers':per<135?'names':'full'
     if(strip.dataset.density!==density)strip.dataset.density=density
     const n=floor(cursor)
     const screen={x:0,y:0,w:W,h:H}
     drawView(n,screen,cursor-n)
    }
  }
}
