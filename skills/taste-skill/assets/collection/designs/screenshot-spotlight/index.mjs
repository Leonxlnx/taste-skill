// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "src": "media/interface/river-measure.webp",
  "alt": "City map with a five-point route along the Charles River and a measurement panel.",
  "items": [
    {
      "name": "Route total",
      "note": "Distance mode shows a total of 2,405.2 meters along the route.",
      "x": 0.0052632,
      "y": 0.0059084,
      "width": 0.3087719,
      "height": 0.2791728
    },
    {
      "name": "Waypoints",
      "note": "The highlighted row identifies Longfellow Bridge as point C, 1,174 meters from the start.",
      "x": 0.0087719,
      "y": 0.3825702,
      "width": 0.3017544,
      "height": 0.2186115
    },
    {
      "name": "First leg",
      "note": "The segment from point A to point B measures 474.4 meters.",
      "x": 0.3666667,
      "y": 0.1063516,
      "width": 0.2763158,
      "height": 0.2791728
    }
  ],
  "selected": 0,
  "label": "Inspect screen details",
  "errorLabel": "Screenshot unavailable",
  "font": "Inter Tight, Arial, sans-serif",
  "captionFont": "IBM Plex Mono, monospace",
  "paper": "#e6ebf0",
  "colors": [
    "#08152d",
    "#526174",
    "#74f9ee",
    "#14273f"
  ],
  "tilt": -4,
  "zoom": 1,
  "stroke": 1.55,
  "roundness": 13,
  "lift": 1,
  "shade": 0.23,
  "duration": 0.58,
  "connectors": true,
  "intro": true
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
  const limits={"selected":[0,7,1],"tilt":[-10,10,0.1],"zoom":[0.65,1.3,0.01],"stroke":[0.7,3,0.05],"roundness":[0,28,0.5],"lift":[0,1.6,0.01],"shade":[0,0.8,0.01],"duration":[0,1.25,0.01]}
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
  const host=element('div',root,'view-screenshot-spotlight')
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
    const {txt,width,rect,line}=lettering(ctx,o)
    const num=(n,d=0)=>Number.isFinite(Number(n))?Number(n):d
    const text=(v,d='')=>String(v??'').trim()||d
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const items=values('items',8,1).map((v,i)=>{
     const x=clamp(num(v?.x),0,.999),y=clamp(num(v?.y),0,.999)
     return {name:text(v?.name,'Detail '+(i+1)),note:text(v?.note),x,y,
      width:clamp(num(v?.width,.3),.001,1-x),height:clamp(num(v?.height,.25),.001,1-y)}
    })
    const n=items.length
    const src=text(o.src)
    const photo=element('img')
    let failed=!src
    description(n===1?[o.alt,items[0].name,items[0].note].filter(Boolean).join(' · '):o.alt)
    host.style.setProperty('--ring',c(0))
    host.style.touchAction='pan-y pinch-zoom'
    for(const font of new Set([o.font,o.captionFont])){
     try{doc.fonts?.load('600 18px '+font).then(request,()=>{})}catch{}
    }
    dispose(()=>photo.removeAttribute('src'))
    on(photo,'load',request)
    on(photo,'error',()=>{failed=true;request()})
    photo.decoding='async'
    if(/^https?:\/\//i.test(src))photo.crossOrigin='anonymous'
    if(src)photo.src=src
    let active=min(o.selected,n-1),display=active,open=o.intro&&!reduced?0:1,hot=-1
    let hit=()=>-1,gesture=null
    const choices=element('div',host)
    choices.hidden=true
    choices.setAttribute('role','radiogroup')
    choices.setAttribute('aria-label',o.label)
    const status=element('span',host,'assist')
    status.setAttribute('role','status')
    const buttons=items.map((v,i)=>{
     const b=element('button',choices)
     b.type='button'
     b.setAttribute('role','radio')
     b.setAttribute('aria-label',v.name)
     if(v.note)b.setAttribute('aria-description',v.note)
     b.setAttribute('aria-posinset',String(i+1))
     b.setAttribute('aria-setsize',String(n))
     on(b,'click',()=>select(i,true))
     on(b,'keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey)return
      const dest={Home:0,End:n-1,ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1}
      if(!Object.hasOwn(dest,e.key))return
      e.preventDefault();select(mod(dest[e.key],n),true)
     })
     on(b,'pointerenter',ev=>{if(ev.pointerType==='mouse')hover(i)})
     on(b,'pointerleave',()=>hover(-1))
     return b
    })
    function hover(index){
     if(index!==hot){hot=index;request()}
    }
    function sync(){
     buttons.forEach((b,i)=>{
      b.tabIndex=i===active?0:-1
      b.setAttribute('aria-checked',String(i===active))
     })
    }
    sync()
    function select(index,focus){
     if(index<0||index>=n||index===active)return
     active=index
     sync()
     paint(0)
     const item=items[active]
     if(focus||choices.contains(doc.activeElement))buttons[active].focus({preventScroll:true})
     else status.textContent=[item.name,item.note].filter(Boolean).join(' · ')
     host.dispatchEvent(new win.CustomEvent('spotlightchange',{bubbles:true,detail:{index,...item}}))
    }
    on(canvas,'pointermove',ev=>{
     if(ev.pointerType!=='mouse'||gesture)return
     const i=hit(...point(ev))
     canvas.style.cursor=i<0||i===active?'':'pointer'
     hover(i)
    })
    on(canvas,'pointerleave',()=>{hover(-1);canvas.style.cursor=''})
    on(canvas,'pointerdown',ev=>{
     if(!ev.isPrimary||ev.button!==0)return
     const [x,y]=point(ev)
     gesture={id:ev.pointerId,x,y,i:hit(x,y)}
     canvas.setPointerCapture?.(ev.pointerId)
    })
    on(canvas,'pointerup',ev=>{
     if(!gesture||gesture.id!==ev.pointerId)return
     const [x,y]=point(ev)
     const dx=x-gesture.x,dy=y-gesture.y,i=gesture.i
     gesture=null
     if(abs(dx)>32&&abs(dx)>abs(dy)*1.6)select(mod(active+(dx<0?1:-1),n),false)
     else if(hypot(dx,dy)<10&&i===hit(x,y))select(i,false)
    })
    on(canvas,'lostpointercapture',()=>{gesture=null})
    on(canvas,'pointercancel',()=>{gesture=null})
    function truncate(name,limit,size,weight){
     if(width(name,size,weight)<=limit)return name
     const chars=Array.from(name)
     let lo=0,hi=chars.length
     while(lo<hi){
      const k=ceil((lo+hi)*.5)
      if(width(chars.slice(0,k).join('')+'…',size,weight)>limit)hi=k-1
      else lo=k
     }
     return chars.slice(0,lo).join('')+'…'
    }
    function controls(area,S){
     if(n===1){
      const size=clamp(20*S,14,24)
      txt(truncate(items[0].name,w*.92,size,600),w*.5,area.y+area.h*.5,size,c(0),600,'center',w*.92)
      return
     }
     const count=min(n,w<530?3:w<780?5:8)
     const start=clamp(active-floor(count*.5),0,n-count)
     const size=clamp(S*19,clamp(w*.026,13.4,15.2),22)
     const unit=clamp(S*13,10.4,16)
     const maxWidth=min(w*.926,max(clamp(w*.295,96,134)*count,191*S*count))
     const step=maxWidth/count
     const numbers=step>=148
     const bottom=area.y+area.h,stroke=max(1.75,S*2.7)
     line((w-maxWidth)*.5,bottom,(w+maxWidth)*.5,bottom,mix(c(1),paper,.63),1,'butt')
     for(let i=0;i<n;i++){
      const b=buttons[i],v=items[i]
      const show=i>=start&&i<start+count
      if(b.hidden !== !show)b.hidden=!show
      if(!show)continue
      const x=(w-maxWidth)*.5+step*(i-start),y=area.y+area.h*.47
      const on=active===i,tone=on||hot===i?c(0):c(1)
      const weight=on?650:510,prefix=String(i+1).padStart(2,'0')
      const pre=numbers?width(prefix,unit,500,o.captionFont,.025)+size*.58:0
      const limit=step-pre-max(9,16*S)
      const f=clamp(size*limit/max(1,width(v.name,size,weight)),max(11.6,size*.83),size)
      const label=truncate(v.name,limit,f,weight)
      if(label!==v.name)b.title=v.name
      else if(b.title)b.removeAttribute('title')
      const l=x+(step-width(label,f,weight)-pre)*.5
      if(numbers)txt(prefix,l,y+.3,unit,tone,500,'left',pre,o.captionFont,.025)
      txt(label,l+pre,y,f,tone,weight,'left',limit)
      if(on)line(x,bottom,x+step,bottom,c(0),stroke,'butt')
      else if(hot===i)line(x,bottom,x+step,bottom,c(1),stroke*.72,'butt')
      const pos=[x,area.y,step,area.h].map(v=>round(v*10)/10+'px')
      if(b.dataset.box!==pos.join(' ')){
       b.dataset.box=pos.join(' ')
       Object.assign(b.style,{left:pos[0],top:pos[1],width:pos[2],height:pos[3]})
      }
     }
    }
    // A crop's coordinates always refer to the untransformed image. Project its
    // center, width and height through the same transform as the rear screen.
    function local(frame,x,y){
     const u=(x-.5)*frame.w,v=(y-.5)*frame.h
     return [frame.x+cos(frame.a)*u-sin(frame.a)*v,frame.y+sin(frame.a)*u+cos(frame.a)*v]
    }
    function vertices(f){
     return [[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>local(f,x,y))
    }
    function contains(f,x,y){
     const dx=x-f.x,dy=y-f.y
     return abs(cos(f.a)*dx+sin(f.a)*dy)<=f.w*.5&&abs(cos(f.a)*dy-sin(f.a)*dx)<=f.h*.5
    }
    function sub(frame,v){
     const [x,y]=local(frame,v.x+v.width*.5,v.y+v.height*.5)
     return {x,y,w:v.width*frame.w,h:v.height*frame.h,a:frame.a}
    }
    function move(a,b,t){
     return Object.fromEntries(['x','y','w','h','a'].map(k=>[k,lerp(a[k],b[k],t)]))
    }
    function bounds(f){
     const corners=vertices(f),xs=corners.map(v=>v[0]),ys=corners.map(v=>v[1])
     return {l:min(...xs),r:max(...xs),t:min(...ys),b:max(...ys)}
    }
    // Compare arrangements once per resize for the full set of crops. This
    // keeps the rear image still when the next detail has a different shape.
    let lastGeometry=null
    function layout(area,S){
     const stamp=[area.x,area.y,area.w,area.h,photo.naturalWidth,photo.naturalHeight].join(' ')
     if(lastGeometry?.stamp===stamp)return lastGeometry.plans[display]
     const U=photo.naturalHeight/photo.naturalWidth
     const small=area.w<530
     const angle=o.tilt*rad*(small?.52:1)
     const side=abs(sin(angle)),front=cos(angle)
     const fit=min(area.w/(front+U*side),area.h/(side+U*front))
     const x0=area.x,y0=area.y,x1=area.x+area.w,y1=area.y+area.h
     const gap=min(clamp(23*S,9,38),min(area.w,area.h)*.08)
     let best=-Infinity,winner
     for(const factor of [.91,.865,.82,.775,.73,.68,.62,.55,.48,.41,.35,.29]){
      const size=fit*factor
      const fw=size*(front+U*side),fh=size*(side+U*front)
      // Consider the opposite edge when a detail lies near the bottom or right.
      for(const [right,lower] of [[false,false],[false,true],[true,false],[true,true]]){
       const rear={x:right?x1-fw*.5:x0+fw*.5,y:lower?y1-fh*.5:y0+fh*.5,w:size,h:size*U,a:angle}
       const plans=[]
       let total=0,weakest=1,gain=2
       for(const item of items){
        const pin=sub(rear,item),source=bounds(pin)
        const ratio=pin.w/pin.h
        const target=min(area.w*(small?.955:.66),area.h*(small?.72:.69)*ratio)*o.zoom
        const rooms=[
         [source.r+gap,y0,x1,y1],[x0,y0,source.l-gap,y1],
         [x0,source.b+gap,x1,y1],[x0,y0,x1,source.t-gap]
        ]
        let panel=null
        for(const [l,t,r,b] of rooms){
         const tw=min(r-l,(b-t)*ratio,target),th=tw/ratio
         if(tw>(panel?.w||0))panel={x:right?l+tw*.5:r-tw*.5,y:lower?t+th*.5:b-th*.5,w:tw,h:th,a:0}
        }
        if(!panel)break
        const fraction=panel.w/target
        weakest=min(weakest,fraction);total+=fraction
        gain=min(gain,panel.w/pin.w)
        plans.push({rear,pin,front:panel})
       }
       if(plans.length<n)continue
       const score=.54*total/n+.46*weakest+.678*factor-.94*max(0,1.22-gain)-(right?.025:0)-(lower?.031:0)
       if(score>best){best=score;winner=plans}
      }
      if(best>1+.678*factor-.001)break
     }
     // Keep narrow panels close together on wide surfaces.
     // Center the union of every placement to keep the overview stationary.
     const back=winner[0].rear,outline=bounds(back)
     for(const [key,dimension,lo,hi,center] of [['x','w',outline.l,outline.r,(x0+x1)*.5],['y','h',outline.t,outline.b,(y0+y1)*.5]]){
      let first=lo,last=hi
      for(const plan of winner){
       const f=plan.front,extent=f[dimension]*.5
       f[key]=clamp(f[key],lo-extent-gap*1.6,hi+extent+gap*1.6)
       first=min(first,f[key]-extent);last=max(last,f[key]+extent)
      }
      const shift=center-(first+last)*.5
      back[key]+=shift
      for(const {pin,front} of winner){pin[key]+=shift;front[key]+=shift}
     }
     lastGeometry={stamp,plans:winner}
     return winner[display]
    }
    // Join the two outer tangents. The hull avoids crossing connectors for
    // arbitrary aspect ratios and positions on either side of the screen.
    function bridge(a,b,k,S){
     const points=[...vertices(a),...vertices(b)].map(([x,y],i)=>({x,y,side:i<4}))
     points.sort((a,b)=>a.x-b.x||a.y-b.y)
     const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
     function half(list){
      const out=[]
      for(const v of list){
       while(out.length>=2&&cross(out.at(-2),out.at(-1),v)<=0)out.pop()
       out.push(v)
      }
      out.pop();return out
     }
     const hull=[...half(points),...half(points.reverse())]
     ctx.save()
     ctx.beginPath()
     for(const v of hull)ctx.lineTo(v.x,v.y)
     ctx.closePath()
     for(const [i,[x,y]] of vertices(a).entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y)
     ctx.closePath()
     ctx.fillStyle=rgba(c(2),k*.076);ctx.fill('evenodd')
     for(let i=0;i<hull.length;i++){
      const p=hull[i],q=hull[(i+1)%hull.length]
      if(p.side===q.side)continue
      line(p.x,p.y,q.x,q.y,rgba(c(2),k*.62),max(.82,S*o.stroke*.82))
     }
     ctx.restore()
    }
    const all={x:0,y:0,width:1,height:1}
    function plate(f,source,S,ratio,depth,dim=0){
     const x=-f.w*.5,y=-f.h*.5,r=min(o.roundness*S,f.w*.12,f.h*.12)
     const z=depth*o.lift
     ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a)
     const shadow=(offset,blur,opacity)=>{
      ctx.save()
      ctx.shadowOffsetY=offset*S*ratio*z
      ctx.shadowOffsetX=offset*S*ratio*z*.12
      ctx.shadowBlur=blur*S*ratio*z
      ctx.shadowColor=rgba(c(3),opacity*min(1,z))
      rect(x,y,f.w,f.h,c(3),r)
      ctx.restore()
     }
     shadow(18,39,.32);shadow(4,10,.44)
     rect(x,y+z*S*3.1,f.w,f.h,c(3),r)
     ctx.beginPath();ctx.roundRect(x,y,f.w,f.h,r)
     ctx.save();ctx.clip()
     const iw=photo.naturalWidth,ih=photo.naturalHeight
     ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
     ctx.drawImage(photo,source.x*iw,source.y*ih,source.width*iw,source.height*ih,x,y,f.w,f.h)
     if(dim>0)rect(x,y,f.w,f.h,rgba(c(3),dim))
     ctx.restore()
     rect(x,y,f.w,f.h,'',r,rgba('#ffffff',.43),max(.75,S*1.1))
     ctx.restore()
    }
    function outline(f,S,strength){
     const x=-f.w*.5,y=-f.h*.5
     const r=min(6*S,f.w*.1,f.h*.1)
     ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a)
     const weight=max(1,S*o.stroke)
     rect(x,y,f.w,f.h,rgba(c(2),.12*strength),r,rgba(c(2),strength),weight)
     ctx.restore()
    }
    return(w,h,t,dt,ratio)=>{
     const S=clamp(min(w/968,h/697),.24,2.1)
     const rim=clamp(47*S,13,w*.09)
     const navH=min(h*.21,max(44,55*S)),gap=max(10,30*S)
     const rail=h-navH-min(h*.042,max(9,28*S))
     const aH=max(1,rail-rim*.78-gap),aW=max(1,w-2*rim)
     const artH=min(aH,aW*clamp((photo.naturalHeight/(photo.naturalWidth||1))*.84+.56,1,1.95))
     const artW=min(aW,artH*2.35)
     const navY=rail-(aH-artH)*.5
     const area={x:(w-artW)*.5,y:navY-gap-artH,w:artW,h:artH}
     rect(0,0,w,h,paper)
     if(failed||!(photo.naturalWidth&&photo.naturalHeight)){
      if(failed){choices.hidden=true;txt(o.errorLabel,w*.5,h*.45,clamp(21*S,13,28),c(0),550,'center',w*.9);description(o.errorLabel)}
      return
     }
     if(n>1&&choices.hidden)choices.hidden=false
     controls({y:navY,h:navH},S)
     if(reduced||o.duration===0){display=active;open=1}
     else{
      const delta=max(0,dt)/o.duration
      if(display!==active){
       open=max(0,open-delta/.36)
       if(open===0)display=active
      }else open=min(1,open+delta/.64)
      if(display!==active||open<1)animate()
     }
     const q=smooth(0,1,open)
     const {rear,pin,front}=layout(area,S)
     const lift=move(pin,front,q)
     plate(rear,all,S,ratio,.56,o.shade)
     if(q>.01&&o.connectors)bridge(pin,lift,q,S)
     outline(pin,S,1)
     if(hot>=0&&hot!==display)outline(sub(rear,items[hot]),S,.8)
     if(q>.003)plate(lift,items[display],S,ratio,q)
     hit=(x,y)=>{
      if(contains(lift,x,y)||!contains(rear,x,y))return -1
      return items.findIndex(r=>contains(sub(rear,r),x,y))
     }
    }
  }
}
