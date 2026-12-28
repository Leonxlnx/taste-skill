export const meta={
  id:'gyre-of-posters',title:'Gyre of posters',kind:'component',
  tags:['carousel','cylinder','prints','perspective'],
  use:'Browse a series of prints on a gently banked cylinder, with the reverse arc still in view.',
  interaction:'Drag horizontally to turn. Vary the height of your drag to tip the cylinder. Tap a print to bring it to the front, or step with the arrow keys.',
  ratio:1.48,
  defaults:{
    paper:'#F5F5F7',ink:'#252627',accent:'#224AC0',
    images:[3,5,4,1,7,8,9,0,10,11,2,6].map(i=>'@prints/'+i),
    duration:2650
  }
}

export function mount(root,p,api){
  api.css(`
    .gyre{position:absolute;inset:0;outline:none;cursor:grab;touch-action:pan-y pinch-zoom;user-select:none;-webkit-tap-highlight-color:transparent}
    .gyre:focus-visible{outline:2px solid var(--accent);outline-offset:-5px}
    .gyre:active{cursor:grabbing}
    .sheet{position:absolute;left:51.7%;top:46.1%;width:1px;height:1px;pointer-events:none}
    .facet{position:absolute;top:0;left:0;transform-origin:0 0;overflow:hidden;background:var(--ink);pointer-events:auto}
    .facet img{display:block;position:absolute;top:0;height:100%;max-width:none;object-fit:cover;pointer-events:none}
    .sheet[data-side="reverse"] img{transform:scaleX(-1)}
  `)
  const stage=api.el('div',{class:'gyre',tabindex:'0',role:'region','aria-label':'Curved poster carousel. '+meta.interaction},root)
  // Match a small exhibition to the number of distinct sheets on its wall.
  const n=Math.max(6,Math.min(24,p.images?.length||12))
  const tau=Math.PI*2,interval=tau/n,span=Math.min(.59,.407*12/n)
  const parts=Math.max(6,Math.ceil(span*22)),step=span/parts
  const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
  const normalize=x=>x-tau*Math.round(x/tau)
  const images=p.images?.length?p.images:[]
  const sheets=Array.from({length:n},(_,i)=>{
    const node=api.el('div',{class:'sheet','aria-hidden':'true','data-slot':i},stage)
    const pieces=Array.from({length:parts},()=>{
      const strip=api.el('div',{class:'facet'},node)
      const print=api.el('img',{src:images[i%images.length],alt:'',decoding:'async',draggable:'false'},strip)
      return {strip,print}
    })
    return {node,pieces}
  })

  const initial=.118
  let radius=1,dolly=1,stripWidth=1,height=1,chord=1
  let rotation=initial,lean=0,omega=0,drag=null
  // Each image is sampled at equal angular intervals. The width of each piece is
  // the chord between consecutive samples, so neighbouring projected edges meet.
  function draw(){
    const tilt=.204+lean
    const bank=-.157+(api.reduced?0:clamp(omega*.010,-.061,.061))
    const speed=api.reduced?0:Math.min(1,Math.abs(omega)/3.2)
    const camera=`perspective(${dolly}px) rotateZ(${bank}rad) rotateX(${-tilt}rad)`
    const position=`translateZ(${chord}px) translate(${-stripWidth/2-.38}px,${-height/2}px)`
    for(let i=0;i<n;i++){
      const a=rotation+i*interval
      const depth=Math.cos(a)*Math.cos(tilt)
      const {node,pieces}=sheets[i]
      node.style.zIndex=String(1000+Math.round(900*depth))
      const reverse=depth*dolly<radius
      const side=reverse?'reverse':'front'
      if(node.dataset.side!==side)node.dataset.side=side
      const edge=Math.abs(Math.sin(a))**4
      const blur=radius*(.00085*(1-depth)+speed*(.0011+.0055*edge))
      const fringe=radius*.011*speed*edge*Math.sign(omega)
      const wash=1-Math.max(0,.35-depth)*.05
      node.style.filter=(reverse?`brightness(${wash.toFixed(3)}) `:'')+
        (blur>.16?`blur(${blur.toFixed(2)}px) `:'')+
        (Math.abs(fringe)>.34?`drop-shadow(${fringe}px 0 ${Math.abs(fringe)}px #1584e7a3) drop-shadow(${-fringe}px 0 ${Math.abs(fringe)}px #ed492f83)`:'')
      for(let j=0;j<parts;j++){
        const theta=a+step*(j-(parts-1)/2)
        pieces[j].strip.style.transform=`${camera} rotateY(${theta}rad) ${position}`
      }
    }
  }
  api.resize((w,h)=>{
    radius=Math.max(1,Math.min(w*.395,h*(n<9?.52:.585)))
    dolly=radius*2.63
    stripWidth=2*radius*Math.sin(step/2)
    chord=radius*Math.cos(step/2)
    height=radius*span*1.25
    for(const {pieces} of sheets){
      for(let j=0;j<parts;j++){
        const {strip,print}=pieces[j]
        strip.style.width=stripWidth+.76+'px'
        strip.style.height=height+'px'
        print.style.width=stripWidth*parts+.76+'px'
        print.style.left=-stripWidth*j+'px'
      }
    }
    draw()
  })
  function dock(target,ms,fling){
    api.stop()
    const a=rotation,view=lean,distance=target-a
    api.tween(ms,t=>{
      const u=fling?1-(1-t)**3:1-(1+3*t)*(1-t)**3
      const derivative=fling?3*(1-t)**2:12*t*(1-t)**2
      rotation=a+u*distance
      lean=view*(1-t)**3*Math.cos(t*4.4)
      omega=distance*derivative*1000/ms
      if(t===1)rotation=normalize(rotation)
      draw()
    })
  }
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,v:0,
      a:rotation,view:lean,slot:Number(e.target.closest('.sheet')?.dataset.slot??-1),turned:false}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.turned&&Math.hypot(dx,dy)<5)return
    drag.turned=true
    const dt=Math.max(6,e.timeStamp-drag.time)
    const velocity=(e.clientX-drag.last)*810/(radius*dt)
    drag.v=clamp(.45*drag.v+.55*velocity,-7,7)
    drag.time=e.timeStamp
    drag.last=e.clientX
    rotation=drag.a+dx*.81/radius
    lean=api.reduced?0:clamp(drag.view+dy*.43/radius,-.13,.124)
    omega=drag.v
    draw()
  })
  function end(e){
    if(!drag||drag.id!==e.pointerId)return
    const d=drag
    drag=null
    if(!d.turned&&d.slot>=0&&e.type==='pointerup'){
      const delta=normalize(-interval*d.slot-rotation)
      dock(rotation+delta,510+Math.abs(delta)*250,false)
      return
    }
    const v=e.type==='pointerup'&&!api.reduced?d.v*Math.exp(-Math.max(0,e.timeStamp-d.time-24)/83):0
    const ms=500+Math.abs(v)*175
    dock(Math.round((rotation+v*ms/3000)/interval)*interval,ms,true)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,end)
  api.on(stage,'keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'&&e.key!=='Home')return
    e.preventDefault()
    const next=e.key==='Home'?0:Math.round(rotation/interval)+(e.key==='ArrowRight'?-1:1)
    dock(interval*next,680,false)
  })
  function seek(t){
    const arc=-5*interval-initial
    rotation=initial+arc*(1-(1+4*t)*(1-t)**4)
    omega=arc*20000*t*(1-t)**3/Math.max(1,p.duration)
    lean=api.reduced?0:Math.sin(t*Math.PI*2)*Math.sin(t*Math.PI)*.093
    draw()
  }
  function play(){api.tween(p.duration,seek)}
  return {seek,play}
}
