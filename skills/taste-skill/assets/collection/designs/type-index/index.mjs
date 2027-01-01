// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "label": "Exhibition index",
  "instructions": "Use the arrow keys to select a name. Type its first letters to jump. Press Enter to open.",
  "first": 3,
  "align": "left",
  "wrap": false,
  "hover": true,
  "visible": 7,
  "swipe": 1,
  "duration": 0.48,
  "arrow": true,
  "ruler": true,
  "ticks": 9,
  "font": "\"Inter Tight\", Arial, sans-serif",
  "faceWeight": 480,
  "activeWeight": 535,
  "tracking": -0.034,
  "scale": 0.98,
  "paper": "#f7f7f6",
  "transparent": false,
  "ink": "#1a1b1c",
  "arrowColor": "#1a1b1c",
  "ruleColor": "#777779",
  "near": 0.65,
  "far": 0.48,
  "margin": 0.049,
  "bow": 0.16,
  "size": 0.42,
  "auto": false,
  "interval": 3.5,
  "items": [
    {
      "name": "Objects",
      "key": "objects",
      "src": ""
    },
    {
      "name": "Posters",
      "key": "posters",
      "src": ""
    },
    {
      "name": "Exhibitions",
      "key": "exhibitions",
      "src": ""
    },
    {
      "name": "Letters",
      "key": "letters",
      "src": ""
    },
    {
      "name": "Films",
      "key": "films",
      "src": ""
    },
    {
      "name": "Editions",
      "key": "editions",
      "src": ""
    },
    {
      "name": "Stories",
      "key": "stories",
      "src": ""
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

export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.48,1.1,0.01],"first":[1,72,1],"swipe":[0.35,2,0.05],"duration":[0,1.3,0.01],"visible":[2,15,1],"size":[0.12,1.2,0.01],"ticks":[2,22,1],"faceWeight":[250,900,5],"activeWeight":[250,900,5],"tracking":[-0.09,0.06,0.001],"near":[0.32,1,0.01],"far":[0.04,1,0.01],"margin":[0.008,0.24,0.001],"bow":[0,1.1,0.01],"interval":[1,12,0.1]}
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
  const host=element('div',root,'view-type-index')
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
    const values=(key,n,minSize)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const items=values('items',72,1).map((item,i)=>({
     name:String(item?.name||i+1).trim()||String(i+1),src:String(item?.src||''),key:String(item?.key||i+1)
    }))
    const N=items.length, mirrored=o.align==='right', dir=mirrored?-1:1
    const labels=element('div',host,'rows')
    host.style.fontFamily=o.font
    host.style.background=o.transparent?'transparent':o.paper
    host.style.color=o.ink
    host.tabIndex=0
    host.setAttribute('role','listbox')
    host.setAttribute('aria-label',o.label)
    host.setAttribute('aria-orientation','vertical')
    const uid='arc-'+Math.random().toString(36).slice(2,10)+'-'
    const entries=items.map((item,i)=>{
     const el=element('div',labels,'row')
     el.id=uid+i
     el.setAttribute('role','option')
     el.setAttribute('aria-label',item.name)
     el.setAttribute('aria-setsize',N)
     el.setAttribute('aria-posinset',i+1)
     el.dataset.slot=String(i)
     const glyph=element('img',el,'glyph')
     glyph.alt='';glyph.draggable=false
     if(item.src&&/^(https?:|data:image\/|blob:|file:|[./]|media\/)/i.test(item.src)){
       glyph.src=item.src
       on(glyph,'error',()=>{glyph.hidden=true;request()})
       on(glyph,'load',request)
     }else glyph.hidden=true
     const text=element('span',el,'name')
     text.textContent=item.name
     return {el,text,glyph,i,level:i===min(N,o.first)-1?1:0,Y:-1}
    })
    const info=element('span',host,'assist')
    info.id=uid+'instructions';info.textContent=o.instructions
    host.setAttribute('aria-describedby',info.id)
    let current=min(N,o.first)-1,origin=0,cell=1,visibleCount=1,rangeStart=0,moved=false,placed=false,drag=null,stopped=false
    let needle=current,home=0,depth=0,prevW=0,prevH=0,ew=0,textKey='',baseSize=18
    const sync=()=>{
     host.setAttribute('aria-activedescendant',entries[current].el.id)
     for(const entry of entries)entry.el.setAttribute('aria-selected',String(entry.i===current))
    }
    sync()
    function notify(name){
     const {key}=items[current]
     host.dispatchEvent(new win.CustomEvent(name,{bubbles:true,detail:{index:current,key,name:items[current].name}}))
    }
    function center(){
     rangeStart=clamp(current-floor(visibleCount/2),0,N-visibleCount)
    }
    function select(index,announce=true){
     index=clamp(round(index),0,N-1)
     if(current===index)return
     current=index;sync();center();request()
     if(announce)notify('indexchange')
    }
    function step(n){
     select(o.wrap?mod(current+n,N):clamp(current+n,0,N-1))
    }
    function commit(){
     stopped=true;notify('indexactivate')
    }
    function closestRow(y){
     const entry=entries.reduce((a,b)=>abs(b.Y-y)<abs(a.Y-y)?b:a)
     return abs(entry.Y-y)<=cell*.56?entry.i:-1
    }
    function afterTap(i){
     if(i<0)return
     stopped=true
     select(i);commit()
    }
    on(host,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary||N<1)return
     stopped=true
     const [x,y]=point(e)
     drag={id:e.pointerId,x,y,start:current,target:closestRow(y)}
     moved=false
     try{host.setPointerCapture(e.pointerId)}catch{}
     if(e.pointerType==='mouse')host.focus({preventScroll:true})
    })
    on(host,'pointermove',e=>{
     if(!e.isPrimary)return
     const [x,y]=point(e)
     if(!drag){
       if(o.hover&&N<=visibleCount&&e.pointerType==='mouse'&&!e.buttons){
         const n=closestRow(y);if(n>=0){stopped=true;select(n)}
       }
       return
     }
     if(e.pointerId!==drag.id)return
     if(!moved&&hypot(x-drag.x,y-drag.y)<6)return
     moved=true
     if(N<=visibleCount){
       select(clamp(floor((y-home)/cell),0,N-1))
     }else{
       const distance=round((drag.y-y)/max(18,cell*o.swipe))
       select(drag.start+distance)
     }
    })
    on(host,'pointerup',e=>{
     if(drag?.id!==e.pointerId)return
     const hit=drag.target
     drag=null
     if(!moved)afterTap(hit)
    })
    for(const event of ['pointercancel','lostpointercapture'])on(host,event,()=>{drag=null})
    on(host,'click',e=>{
     if(e.detail||e.button!==0)return
     const target=e.target.closest('[data-slot]')
     if(target)afterTap(+target.dataset.slot)
    })
    // Wheel scrolling belongs to the page unless a long list already has focus.
    let spin=0,previousTime=-Infinity
    on(host,'wheel',e=>{
     if(doc.activeElement!==host||N<=visibleCount||e.ctrlKey||e.metaKey||abs(e.deltaY)<=abs(e.deltaX))return
     const movement=e.deltaY*(e.deltaMode===1?17:e.deltaMode===2?h:1)
     if(movement<=0&&current===0||movement>=0&&current===N-1){spin=0;return}
     if(e.timeStamp-previousTime>210||spin*movement<0)spin=0
     spin+=movement;previousTime=e.timeStamp
     e.preventDefault()
     const threshold=clamp(cell*.6,26,68)
     if(abs(spin)>=threshold){
       const count=clamp(Math.trunc(spin/threshold),-visibleCount,visibleCount)
       select(current+count)
       spin%=threshold
     }
    },{passive:false})
    let prefix='',lastPress=-Infinity
    on(host,'keydown',e=>{
     if(e.metaKey||e.altKey||e.ctrlKey)return
     const k=e.key
     if(k==='ArrowDown'||k==='ArrowRight')step(1)
     else if(k==='ArrowUp'||k==='ArrowLeft')step(-1)
     else if(k==='PageDown'||k==='PageUp')select(current+(k==='PageUp'?-1:1)*max(1,visibleCount-1))
     else if(k==='Home'||k==='End')select(k==='Home'?0:N-1)
     else if(k==='Enter'||k===' '){if(!e.repeat)commit()}
     else if(k.length===1){
       prefix=(e.timeStamp-lastPress>800?'':prefix)+k.toLocaleLowerCase()
       lastPress=e.timeStamp
       const target=range(N,i=>mod(current+i+1,N)).find(i=>items[i].name.toLocaleLowerCase().startsWith(prefix))
       if(target===undefined)return
       select(target)
     }else return
     stopped=true;e.preventDefault()
    })
    on(host,'focus',()=>{stopped=true})
    if(o.auto&&N>1){
     const timer=win.setInterval(()=>{
      if(!alive||!visible||reduced||stopped||doc.hidden)return
      if(!o.wrap&&current===N-1){stopped=true;return}
      step(1)
     },o.interval*1000)
     dispose(()=>win.clearInterval(timer))
    }
    if(doc.fonts){
     for(const weight of [o.faceWeight,o.activeWeight]){
       try{doc.fonts.load(weight+' 40px '+o.font).then(()=>{if(alive){textKey='';request()}},()=>{})}catch{}
     }
    }
    function resize(w,h){
     visibleCount=min(N,o.visible,max(1,floor(h/32)))
     if(visibleCount<N&&visibleCount%2===0&&visibleCount>2)visibleCount--
     center()
     host.style.touchAction=N<=visibleCount?'pan-y pinch-zoom':'pan-x pinch-zoom'
     const top=h*o.margin
     cell=min((h-2*top)/visibleCount, w*o.size)
     home=(h-cell*visibleCount)/2
     const edge=min(w*.049,cell*.42)
     const rule=o.ruler?min(cell*.30,w*.05):0
     depth=min(w*.24,cell*1.14)*o.bow
     const inner=w-2*edge-rule
     const maxWidth=inner-depth
     ctx.font=o.activeWeight+' 100px '+o.font
     const widths=items.map(v=>max(1,ctx.measureText(v.name).width/100+o.tracking*max(0,[...v.name].length-1)))
     const icon=entries.some(e=>!e.glyph.hidden)?1.05:0
     const widest=widths.slice().sort((a,b)=>a-b)[min(widths.length-1,max(0,floor(widths.length*.82)))]
     const factor=(o.arrow?1:0)+icon
     baseSize=clamp(min(cell*o.scale,maxWidth/(widest+factor+.14)),min(16,cell*.9),cell*1.09)
     const leftSize=baseSize*(o.arrow?1:0)
     ew=edge+rule+min(maxWidth*.15,max(0,(inner-min(inner,baseSize*(max(...widths)+factor+o.bow)))*.5))
     for(const e of entries){
       e.el.style.flexDirection=mirrored?'row-reverse':'row'
       const room=max(10,w-ew-edge-leftSize-depth-icon*baseSize)
       e.size=min(baseSize,max(min(16,baseSize),room/(widths[e.i]+.13)))
       e.el.style.fontSize=e.size+'px'
       e.el.style.height=cell+'px'
       e.text.style.letterSpacing=o.tracking+'em'
       e.el.style.gap=baseSize*.17+'px'
       e.glyph.style.width=e.glyph.style.height=baseSize*.82+'px'
     }
     prevW=w;prevH=h;textKey=o.font
    }
    function arrow(x,y,size){
     ctx.beginPath()
     ctx.moveTo(x,y);ctx.lineTo(x+dir*size*.747,y)
     ctx.moveTo(x+dir*size*.426,y-size*.313)
     ctx.lineTo(x+dir*size*.728,y)
     ctx.lineTo(x+dir*size*.426,y+size*.313)
     ctx.lineWidth=max(1,size*.091);ctx.strokeStyle=o.arrowColor;ctx.stroke()
    }
    return (w,h,t,dt,ratio)=>{
     if(w!==prevW||h!==prevH||!textKey)resize(w,h)
     const factor=!placed||reduced||o.duration===0?1:1-exp(-max(.004,dt)*6.7/o.duration)
     origin=lerp(origin,rangeStart,factor)
     needle=lerp(needle,current,factor)
     const target=needle-origin
     const middle=home+(target+.5)*cell
     if(abs(rangeStart-origin)<.0008)origin=rangeStart
     let active=origin!==rangeStart
     if(o.ruler){
       const count=visibleCount*o.ticks
       ctx.fillStyle=o.ruleColor
       for(let i=0;i<=count;i++){
         const y=home+cell*i/o.ticks
         const z=exp(-pow((y-middle)/cell,2)*.84)
         const bar=round(min(cell*.245,w*.038)*(.42+.58*z)*ratio)/ratio
         ctx.globalAlpha=.42+.58*z
         const x=ew-min(cell*.30,w*.05)
         ctx.fillRect(mirrored?w-x-bar:x,round(y*ratio)/ratio,bar,1/ratio)
       }
       ctx.globalAlpha=1
     }
     for(const entry of entries){
       const {el,i}=entry
       const q=i===current?1:0
       entry.level=lerp(entry.level,q,factor)
       if(abs(entry.level-q)<.001)entry.level=q
       else active=true
       const z=entry.level
       const delta=i-origin
       const y=home+(delta+.5)*cell
       entry.Y=y
       const fade=clamp(min(delta+1,visibleCount-delta))
       if(fade<=.001){el.style.visibility='hidden';continue}
       el.style.visibility='visible'
       const distance=abs(i-needle)
       const arc=depth*pow(abs((delta+.5)/visibleCount-.5)*2,2)
       const x=ew+arc+(o.arrow?z*baseSize:0)
       const offset=mirrored?min(w*.049,cell*.42):x
       const maxWidth=w-min(w*.049,cell*.42)-x
       const dim=lerp(o.near,o.far,clamp((distance-1)/max(1,visibleCount-2)))
       el.style.width=max(1,maxWidth)+'px'
       el.style.transform='translate3d('+offset+'px,'+(y-cell*.5)+'px,0)'
       el.style.fontWeight=String(round(lerp(o.faceWeight,o.activeWeight,z)))
       el.style.opacity=String(lerp(dim,1,z)*fade)
       if(z>.01&&o.arrow){
         ctx.globalAlpha=z*fade
         const a=ew+arc+baseSize*.055
         arrow(mirrored?w-a:a,y,baseSize*(.62+.38*z))
         ctx.globalAlpha=1
       }
     }
     placed=true
     if(active)animate()
    }
  }
}
