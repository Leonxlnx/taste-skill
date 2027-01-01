// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Kingfisher and Irises",
      "src": "media/retail/kingfisher.webp",
      "alt": "A blue kingfisher dives toward purple irises.",
      "x": 0.67,
      "y": 0.334,
      "featuredX": 0.48,
      "featuredY": 0.43,
      "previewZoom": 1.17,
      "featuredZoom": 1,
      "featureFit": "auto",
      "tint": "#c7cdbc",
      "matte": "#f3ede1"
    },
    {
      "name": "Swallows and Rose Mallows",
      "src": "media/retail/mallows.webp",
      "alt": "Birds above rose mallows with pink blossoms and green leaves.",
      "x": 0.61,
      "y": 0.478,
      "featuredX": 0.6,
      "featuredY": 0.45,
      "previewZoom": 1.1,
      "featuredZoom": 1,
      "featureFit": "auto",
      "tint": "#e1c4aa",
      "matte": "#f3ede1"
    },
    {
      "name": "White Heron and Iris",
      "src": "media/retail/heron.webp",
      "alt": "A white heron with long legs stands above blue irises.",
      "x": 0.45,
      "y": 0.42,
      "featuredX": 0.49,
      "featuredY": 0.5,
      "previewZoom": 1.1,
      "featuredZoom": 1,
      "featureFit": "auto",
      "tint": "#c5cecc",
      "matte": "#f3ede1"
    },
    {
      "name": "Bamboo and Sparrows",
      "src": "media/retail/bamboo.webp",
      "alt": "Two sparrows perch beside a stalk of green bamboo.",
      "x": 0.54,
      "y": 0.476,
      "featuredX": 0.525,
      "featuredY": 0.48,
      "previewZoom": 1.03,
      "featuredZoom": 1,
      "featureFit": "auto",
      "tint": "#b3c9bf",
      "matte": "#f3ede1"
    },
    {
      "name": "Swallows and Wild Cherry",
      "src": "media/retail/swallows.webp",
      "alt": "Three swallows descend beside a cherry branch.",
      "x": 0.37,
      "y": 0.39,
      "featuredX": 0.45,
      "featuredY": 0.45,
      "previewZoom": 1.12,
      "featuredZoom": 1,
      "featureFit": "auto",
      "tint": "#edc0b7",
      "matte": "#f3ede1"
    }
  ],
  "label": "Woodblock wallpapers",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "first": 3,
  "wrap": true,
  "swipe": 0.43,
  "duration": 0.5,
  "paper": "#f7f6f2",
  "ink": "#28251f",
  "useFrame": true,
  "frame": {
    "src": "media/frames/pixel-9-pro.webp",
    "aspect": 0.48,
    "x": 0.05667,
    "y": 0.0336,
    "width": 0.88333,
    "height": 0.9328,
    "radius": 0.0464
  },
  "height": 0.93,
  "depth": 0.187,
  "previewWidth": 0.485,
  "spacing": 0.785,
  "shadow": 0.32,
  "glare": 0.045,
  "radius": 0.092,
  "levels": 2,
  "wash": 0.14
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
  const limits={"first":[1,22,1],"swipe":[0.16,0.85,0.01],"duration":[0,1.6,0.02],"height":[0.5,0.98,0.01],"depth":[0.08,0.32,0.001],"previewWidth":[0.35,0.8,0.005],"spacing":[0.58,0.95,0.005],"shadow":[0,0.72,0.01],"glare":[0,0.26,0.005],"radius":[0,0.22,0.001],"levels":[1,4,1],"wash":[0,0.75,0.01]}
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
  const host=element('div',root,'view-screen-portfolio')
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
    const num=(v,d=.5)=>Number.isFinite(Number(v))?Number(v):d
    const word=(v,d='')=>typeof v==='string'&&v.trim()||d
    const order=(n)=>String(n).padStart(2,'0')
    const cache=new Map()
    function load(src){
     if(!word(src))return null
     if(cache.has(src))return cache.get(src)
     const img=element('img')
     if(/^https?:\/\//i.test(src))img.crossOrigin='anonymous'
     img.decoding='async'
     on(img,'load',ready)
     on(img,'error',ready)
     img.src=src
     cache.set(src,img)
     return img
    }
    dispose(()=>{for(const image of cache.values())image.removeAttribute('src');cache.clear()})
    const frame={...defaults.frame,...o.frame}
    const caseArt=o.useFrame?load(frame.src):null
    const source=values('items',22,1).filter(d=>word(d?.src)).map((d,i)=>({...d,name:word(d.name,order(i+1)),art:load(d.src)}))
    let items=source.slice(),N=items.length,active=clamp(o.first-1,0,max(0,N-1))
    let position=active,from=active,target=active,elapsed=0,span=0,drag=null,targets=[]
    const offset=(i)=>o.wrap&&N?mod(i-position+N/2,N)-N/2:i-position
    const normal=n=>o.wrap&&N?mod(n,N):clamp(n,0,max(0,N-1))
    let expanded=false,inspectProgress=0
    const toggle=element('button',host,'inspect')
    toggle.type='button'
    toggle.setAttribute('aria-pressed','false')
    on(toggle,'click',activate)
    const toolbar=element('div',host,'controls')
    const caption=element('div',toolbar,'caption')
    const number=element('span',caption,'number')
    const title=element('span',caption,'name')
    const marks=element('select',caption,'marks')
    const arrows=element('div',toolbar,'actions')
    const prev=element('button',arrows,'previous'),next=element('button',arrows,'next')
    for(const [button,sign,label] of [[prev,-1,'Previous'],[next,1,'Next']]){
     button.type='button'
     button.setAttribute('aria-label',label)
     // A browser can omit the synthetic click immediately after a swipe.
     let tap=null,lastTap=-Infinity
     on(button,'pointerdown',e=>{
        tap=e.isPrimary&&e.pointerType==='touch'?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
        if(!tap)lastTap=-Infinity
     })
     on(button,'pointercancel',()=>{tap=null})
     on(button,'pointerup',e=>{
        const start=tap
        tap=null
        if(!start||start.id!==e.pointerId||hypot(e.clientX-start.x,e.clientY-start.y)>10)return
        const box=button.getBoundingClientRect()
        if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return
        lastTap=e.timeStamp
        step(sign)
     })
     on(button,'click',e=>{
        if(!e.detail||abs(e.timeStamp-lastTap)>650)step(sign)
     })
    }
    toolbar.prepend(prev);toolbar.append(next);arrows.remove()
    on(marks,'change',()=>select(marks.selectedIndex))
    function activate(){
     if(!N)return
     expanded=!expanded
     toggle.setAttribute('aria-pressed',String(expanded))
     if(expanded){span=0;position=target=active}
     announce();request()
    }
    host.setAttribute('role','region')
    host.setAttribute('aria-roledescription','carousel')
    host.setAttribute('aria-label',word(o.label,defaults.label))
    caption.setAttribute('aria-live','polite')
    caption.setAttribute('aria-atomic','true')
    marks.setAttribute('aria-label',word(o.label,defaults.label))
    host.style.backgroundColor=o.paper
    host.style.color=o.ink
    canvas.style.touchAction='pan-y pinch-zoom'
    toolbar.style.fontFamily=word(o.font,defaults.font)
    number.style.fontFamily=word(o.captionFont,o.font)
    function announce(){
     const item=items[active]
     description(item?word(item.alt,item.name):word(o.label,defaults.label))
     toolbar.hidden=!N
     title.textContent=item?.name||''
     title.title=title.textContent
     number.textContent=word(item?.label,order(active+1)+(N>1?' / '+order(N):''))
     toggle.hidden=!N
     toggle.setAttribute('aria-label',(expanded?'Return to screens':'View full image')+(item?' · '+item.name:''))
     next.hidden=prev.hidden=marks.hidden=N<2
     caption.classList.toggle('single',N<2)
     if(items.length!==marks.length){
       marks.replaceChildren()
       for(const v of items)element('option',marks).textContent=v.name
     }
     marks.selectedIndex=active
     prev.setAttribute('aria-disabled',String(!o.wrap&&active===0))
     next.setAttribute('aria-disabled',String(!o.wrap&&active===N-1))
    }
    function ready(){
     const before=items[active]
     const valid=source.filter(s=>!s.art.complete||!!s.art.naturalWidth)
     if(valid.length!==N){
       items=valid;N=valid.length
       active=valid.includes(before)?valid.indexOf(before):clamp(active,0,max(0,N-1))
       position=from=target=active;drag=null;span=0
       announce()
     }
     if([...cache.values()].every(im=>im.complete))canvas.removeAttribute('aria-busy')
     request()
    }
    canvas.setAttribute('aria-busy','true')
    announce()
    ready()
    function select(n,absolute=false){
     if(!N)return
     const old=active
     active=normal(round(n))
     from=position
     target=!o.wrap||N===2?active:absolute?round(n):position+offset(active)
     elapsed=0
     span=reduced||expanded?0:o.duration*min(1.6,sqrt(abs(target-from)))
     if(!span)position=target=active
     if(old!==active){
       announce()
       host.dispatchEvent(new win.CustomEvent('slidechange',{bubbles:true,detail:{index:active,name:items[active].name}}))
     }
     request()
    }
    function step(n){
     if(N>1)select(target+n,true)
    }
    function tick(dt){
     if(reduced){position=target=active;span=0}
     else if(span){
       elapsed+=dt
       const u=clamp(elapsed/span)
       position=lerp(from,target,u*u*(3-2*u))
       if(u===1){position=target=active;span=0}
       else animate()
     }
     targets=[]
    }
    function itemAt(x,y){
     for(let i=targets.length-1;i>=0;i--){
       const [id,l,t,W,H]=targets[i]
       if(x>=l&&x<=l+W&&y>=t&&y<=t+H)return id
     }
     return -1
    }
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey||!N)return
     if(e.key==='Escape'&&expanded){e.preventDefault();activate();return}
     if(e.target===marks)return
     if(e.key==='Home')select(0)
     else if(e.key==='End')select(N-1)
     else if(e.key==='ArrowRight'||e.key==='ArrowDown')step(1)
     else if(e.key==='ArrowLeft'||e.key==='ArrowUp')step(-1)
     else return
     e.preventDefault()
    })
    on(canvas,'pointerdown',e=>{
     if(!e.isPrimary||e.button!==0||drag||!N)return
     const [x,y]=point(e)
     drag={id:e.pointerId,x,y,pos:position,at:round(target),moved:false,hit:itemAt(x,y)}
     canvas.setPointerCapture(e.pointerId)
    })
    on(canvas,'pointermove',e=>{
     const [x,y]=point(e)
     if(!drag||drag.id!==e.pointerId){
       const hit=itemAt(x,y)
       if(e.pointerType!=='touch')canvas.style.cursor=hit===active?(expanded?'zoom-out':'zoom-in'):hit>=0?'pointer':N>1?'grab':'auto'
       return
     }
     const dx=drag.x-x
     if(N<2||!drag.moved&&(abs(dx)<6||abs(dx)<abs(y-drag.y)))return
     drag.moved=true
     canvas.style.cursor='grabbing'
     if(reduced||expanded)return
     const v=drag.pos+clamp(dx/max(110,w*o.swipe),-1,1)
     position=o.wrap&&N!==2?v:clamp(v,0,N-1)
     span=0;request()
    })
    function release(e,cancel){
     if(!drag||e.pointerId!==drag.id)return
     const g=drag
     drag=null
     canvas.style.cursor=N>1?'grab':'auto'
     if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)
     const [x,y]=point(e),dx=g.x-x
     if(g.moved){
       const jump=!cancel&&abs(dx)>min(68,w*.105)?Math.sign(dx):0
       select(g.at+jump,true)
     }else if(!cancel&&hypot(dx,y-g.y)<10&&g.hit>=0){
       toggle.focus({preventScroll:true})
       if(g.hit!==active)select(g.hit)
       else activate()
     }
    }
    on(canvas,'pointerup',e=>release(e,false))
    on(canvas,'pointercancel',e=>release(e,true))
    on(canvas,'lostpointercapture',e=>release(e,true))
    

    // Fit a screenshot natively when it is wider than a phone. Preserve the case aperture for portrait work.
    const shapeOf=item=>item?.art.naturalWidth?item.art.naturalWidth/item.art.naturalHeight:.5
    const native=item=>!o.useFrame||item?.featureFit==='original'||(item?.featureFit!=='cover'&&item?.featureFit!=='contain'&&shapeOf(item)>.81)
    function bounds(item,W,H,vertical){
     let aspect=native(item)?clamp(shapeOf(item),.12,8):clamp(num(frame.aspect,.48),.25,2)
     if(vertical)aspect=1/aspect
     const cap=N<2?.92:vertical?.62:aspect>=.85?.675:N===2?.62:.5
     const height=min(H*o.height,W*cap/aspect)
     return {width:aspect*height,height}
    }
    function deck(W,H,vertical=false){
     const base=floor(position),phase=position-base
     const a=bounds(items[normal(base)],W,H,vertical),b=bounds(items[normal(base+1)],W,H,vertical)
     const A=lerp(a.width,b.width,phase),B=lerp(a.height,b.height,phase)
     const limit=N===2?1:min(vertical?1:o.levels,floor((N-1)/2),W<560?1:W<830?2:4)
     const room=(W-clamp(W*.085,22,130)-A)/(N===2?1:2)
     const naturalWidth=B*o.previewWidth
     const fall=1-o.depth*.55
     let levels=limit,extent=0
     while(levels>0){
        const sum=range(levels,j=>pow(fall,j)).reduce((tot,v)=>tot+v,0)
        extent=min(naturalWidth*o.spacing,room/sum)
        if(levels===1||extent*pow(fall,levels-1)>=max(54,min(92,W*.095)))break
        levels--
     }
     const slots=[{x:0,W:A,H:B,inset:0}]
     let edge=A*.5
     for(let k=1;k<=levels+1;k++){
        const exposed=extent*pow(fall,k-1)
        const panel=exposed/o.spacing
        const height=B*pow(1-o.depth,k)
        edge+=exposed
        slots.push({x:edge-panel*.5,W:panel,H:height,inset:(panel-exposed)*.5})
     }
     const sideLimit=o.wrap||N<2?0:clamp(min(levels,N-1-position)-min(levels,position),-levels,levels)
     const drift=N===2?extent*(.5-position):extent*sideLimit*.46
     const center=W*.5-drift
     return {slots,levels,center,vertical}
    }
    function geometry(info,index,W,H){
     const {slots,levels,center,vertical}=info
     const d=N===2?index-position:offset(index)
     const k=abs(d),i=floor(k)
     if(k>=levels+1||!slots[i+1])return null
     const u=k-i,a=slots[i],b=slots[i+1],side=Math.sign(d)
     const B=lerp(a.H,b.H,u),A=lerp(a.W,b.W,u)
     // At the handoff the two leading faces meet edge to edge, so depth can swap without a jump.
     const gap=i===0?4*b.inset*u*(1-u):0
     const cx=center+side*(lerp(a.x,b.x,u)+gap),cy=H/2
     const end=o.wrap&&N>2?min(levels+1,N/2):levels+1
     const alpha=k<=levels?1:1-smooth(levels,end,k)
     const box={cx,cy,W:A,H:B,inset:side*lerp(a.inset,b.inset,u),alpha,k,focus:1-smooth(0,.92,k)}
     if(vertical){
       box.W=B;box.H=A;box.cx=cy;box.cy=cx
       box.topInset=box.inset;box.inset=0
     }
     return box
    }
    function panel(info,stacked,weight,index,W,H){
     const front=geometry(info,index,W,H)
     const back=stacked&&geometry(stacked,index,H,W)
     if(!front&&!back)return null
     const box={...(front||back)}
     if(front&&back){
       for(const key of ['W','H','cx','cy','alpha','inset','topInset'])box[key]=lerp(front[key]||0,back[key]||0,weight)
     }else box.alpha*=front?1-weight:weight
     if(inspectProgress){
       if(index!==active)box.alpha*=1-inspectProgress
       else{
         const aspect=shapeOf(items[index])
         const fullH=min(H*.95,W*.94/aspect),fullW=fullH*aspect
         box.W=lerp(box.W,fullW,inspectProgress);box.H=lerp(box.H,fullH,inspectProgress)
         box.cx=lerp(box.cx,W*.5,inspectProgress);box.cy=lerp(box.cy,H*.5,inspectProgress)
       }
     }
     return box
    }
    function roundBox(x,y,W,H,r){
     ctx.beginPath()
     if(r>0)ctx.roundRect(x,y,W,H,min(W/2,H/2,r))
     else ctx.rect(x,y,W,H)
    }
    function photo(item,box){
     if(!box||box.alpha<=.005||!item.art.naturalWidth)return
     const {cx,cy,W:A,H:B,k,inset,alpha,focus}=box
     if(!(A>0&&B>0))return
     const center=k<.51
     const fullscreen=center?inspectProgress:0
     const frameWeight=native(item)||!caseArt?.naturalWidth?0:(1-smooth(.05,.56,k))*(1-fullscreen)
     const x=cx-A/2,y=cy-B/2
     const r=min(A,B)*o.radius*(1-fullscreen)*(native(item)?1-focus:1)
     const ex=clamp(num(frame.x,.0567),0,.4),ey=clamp(num(frame.y,.034),0,.4)
     const ew=clamp(num(frame.width,.8833),.15,1-ex),eh=clamp(num(frame.height,.933),.15,1-ey)
     const sx=x+A*ex*frameWeight,sy=y+B*ey*frameWeight
     const sw=A*lerp(1,ew,frameWeight),sh=B*lerp(1,eh,frameWeight)
     const sr=lerp(r,B*clamp(num(frame.radius,.046),0,.45),frameWeight)
     ctx.save();ctx.globalAlpha=alpha
     roundBox(sx,sy,sw,sh,sr)
     ctx.shadowColor=rgba('#14151b',o.shadow*lerp(.55,1,focus))
     ctx.shadowBlur=min(48,ratio*min(A,B)*(.052+.04*focus))
     ctx.shadowOffsetY=ratio*B*(.009+.01*focus)
     ctx.shadowOffsetX=ratio*inset*.1
     ctx.fillStyle=word(item.matte,o.paper);ctx.fill()
     ctx.shadowColor='transparent'
     ctx.save();ctx.clip()
     const fx=lerp(clamp(num(item.x)),clamp(num(item.featuredX,num(item.x))),focus)
     const fy=lerp(clamp(num(item.y)),clamp(num(item.featuredY,num(item.y))),focus)
     const iw=item.art.naturalWidth,ih=item.art.naturalHeight
     const centerZoom=clamp(num(item.featuredZoom,1),1,4)
     const zoom=lerp(clamp(num(item.previewZoom,1),1,4),centerZoom,focus)
     const fill=max(sw/iw,sh/ih)*zoom
     const fit=min(sw/iw,sh/ih)
     const fitted=item.featureFit==='contain'||native(item)||(!item.featureFit||item.featureFit==='auto')&&shapeOf(item)>.395&&shapeOf(item)<.575&&centerZoom===1
     const amount=lerp(fitted?focus:0,1,fullscreen)
     const scale=lerp(fill,fit,amount)
     const w=iw*scale,h=ih*scale
     // Focus the exposed band of a side panel, then pan toward the independent featured crop.
     const px=w<=sw?sx+(sw-w)/2:clamp(sx+sw/2+inset-w*fx,sx+sw-w,sx)
     const py=h<=sh?sy+(sh-h)/2:clamp(sy+sh/2+(box.topInset||0)-h*fy,sy+sh-h,sy)
     ctx.drawImage(item.art,px,py,w,h)
     if(o.glare&&frameWeight){
       const shine=ctx.createLinearGradient(sx,sy,sx+sw,sy+sh*.32)
       shine.addColorStop(0,rgba('#ffffff',o.glare*frameWeight))
       shine.addColorStop(.63,'rgba(255,255,255,0)')
       ctx.fillStyle=shine;ctx.fillRect(sx,sy,sw,sh)
     }
     ctx.restore()
     if(frameWeight){
       ctx.globalAlpha=alpha*frameWeight
       ctx.drawImage(caseArt,x,y,A,B)
     }
     ctx.restore()
     if(alpha>.25)targets.push([items.indexOf(item),x,y,A,B])
     if(item===items[active]){
        toggle.style.left=x+'px';toggle.style.top=y+'px'
        toggle.style.width=A+'px';toggle.style.height=B+'px'
        toggle.style.borderRadius=r+'px'
     }
    }
    return (W,H,t,dt)=>{
     tick(dt)
     const to=Number(expanded)
     if(reduced||!o.duration)inspectProgress=to
     else if(inspectProgress!==to){
       inspectProgress=lerp(inspectProgress,to,1-exp(-max(.001,dt)*9/o.duration))
       if(abs(inspectProgress-to)<.002)inspectProgress=to
       else animate()
     }
     const base=floor(position),phase=position-base
     const shade=n=>word(items[normal(n)]?.tint,o.paper)
     const paper=mix(o.paper,mix(shade(base),shade(base+1),phase),o.wash)
     ctx.fillStyle=paper;ctx.fillRect(0,0,W,H)
     if(!N)return
     const foot=clamp(H*.117,54,78)
     toolbar.style.height=foot+'px'
     const band=max(1,H-foot),info=deck(W,band)
     // A landscape screen in a narrow slot has room for an exposed row above and below it.
     const wide=n=>Number(native(items[normal(n)])&&shapeOf(items[normal(n)])>1)
     const weight=(1-smooth(1.28,1.63,W/band))*lerp(wide(base),wide(base+1),phase)
     const stacked=weight?deck(band,W,true):null
     const stack=items.map((item,i)=>({item,box:panel(info,stacked,weight,i,W,band)})).filter(d=>d.box).sort((a,b)=>b.box.k-a.box.k)
     ctx.imageSmoothingQuality=span||drag?'medium':'high'
     for(const {item,box}of stack)photo(item,box)
    }
  }
}
