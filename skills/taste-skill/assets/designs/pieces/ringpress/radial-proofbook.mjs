export const meta = {
  id:'radial-proofbook', title:'Radial proofbook', kind:'component',
  tags:['posters','radial','folio','inertia'],
  use:'Leaf through a circular file of upright print proofs and lift one out to inspect.',
  interaction:'Flick sideways or use the arrow keys to spin. Tap a leaf or press Enter to lift it out. Tap again or press Escape to return it.',
  ratio:1.234,
  defaults:{
    paper:'#F5F5F7', ink:'#131319', accent:'#245FB8',
    images:[0,7,6,8,4,11,10,3,5,1,2,9].map(i=>'@prints/'+i),
    duration:2350
  }
}

export function mount(root,p,api){
  api.css(`
    .proofbook{position:absolute;inset:0;perspective-origin:50.5% 48.4%;outline:none;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent}
    .proofbook:focus-visible{outline:2px solid var(--accent);outline-offset:-5px}
    .proofbook:active{cursor:grabbing}
    .spindle{position:absolute;inset:0;transform-style:preserve-3d}
    .leaf{position:absolute;left:50.5%;top:48.4%;overflow:hidden;border-radius:4%;background:var(--ink);transform-origin:center}
    .leaf img{width:100%;height:100%;pointer-events:none;object-fit:cover;display:block}
    .leaf:after{position:absolute;inset:0;content:"";background:linear-gradient(90deg,rgba(0,0,0,.065),transparent 40%,rgba(255,255,255,.065));box-shadow:inset 0 0 0 .45px rgba(0,0,0,.11);border-radius:inherit;pointer-events:none;opacity:var(--shade,1)}
    .proofbook[data-view="proof"]{cursor:zoom-out}
  `)
  const stage=api.el('div',{class:'proofbook',role:'region',tabindex:'0','aria-label':'Circular print file. '+meta.interaction},root)
  const spindle=api.el('div',{class:'spindle','aria-hidden':'true'},stage)
  const TAU=2*Math.PI, count=36, pitch=TAU/count
  const images=p.images?.length?p.images:[]
  const leaves=Array.from({length:count},(_,i)=>{
    const node=api.el('div',{class:'leaf','data-index':i},spindle)
    const img=api.el('img',{src:images[i%images.length],alt:'',draggable:'false',decoding:'async'},node)
    return {node,img,flip:null}
  })
  const bound=(v,a,b)=>Math.max(a,Math.min(b,v))
  const wrap=v=>v-TAU*Math.round(v/TAU)
  const start=pitch*.31
  let radius=1, phase=start, speed=0, selected=-1, lifted=0, liftScale=1
  let hand=null,lastNotification=''
  const facing=()=>(Math.round((start-phase)/pitch)%count+count)%count
  function report(){
    const index=selected>=0?selected:facing(),open=lifted>.5
    const key=index+'/'+Number(open)
    if(lastNotification===key)return
    lastNotification=key
    root.dispatchEvent(new CustomEvent('proofchange',{bubbles:true,composed:true,detail:{index,open}}))
  }

  // The leaves run along the radii, with their inner edges clearing the hollow hub.
  // Calculate the side facing the eye in camera space so both print faces are readable.
  function draw(){
    const drag=bound(speed*.022,-.147,.147)
    const flutter=.042-drag
    const streak=api.reduced?0:Math.min(1,Math.abs(speed)/4.3)
    stage.dataset.view=lifted>.6?'proof':'ring'
    for(let i=0;i<count;i++){
      const {node,img}=leaves[i]
      const lift=i===selected?lifted:0
      const a=wrap(phase+i*pitch)*(1-lift)
      const tilt=-.313*(1-lift)
      const turn=(-Math.PI/2+flutter)*(1-lift)
      const distance=.68+lift*.69
      const back=5*Math.cos(a+turn)*Math.cos(tilt)-distance*Math.cos(turn)<0
      if(back!==leaves[i].flip){
        img.style.transform=back?'scaleX(-1)':'none'
        leaves[i].flip=back
      }
      const front=Math.cos(a)
      const scale=1+(liftScale-1)*lift
      node.style.transform=`translate(-50%,-50%) rotateX(${tilt}rad) rotateY(${a}rad) translateZ(${radius*distance}px) rotateY(${turn}rad) scale(${scale})`
      const defocus=lifted-lift
      const haze=radius*(.0072*streak*(.32+.68*Math.abs(front))+.009*defocus)
      const density=1-(1-lift)*(.042*(1-front)+.024*Math.sin(a)**2)
      node.style.filter=`brightness(${density.toFixed(3)})`+(haze>.12?` blur(${haze.toFixed(2)}px)`:'')
      const fringe=radius*.009*streak*front
      node.style.boxShadow=Math.abs(fringe)>.34?
        `${fringe}px 0 ${Math.abs(fringe)}px #1e93dd8a,${-fringe}px 0 ${Math.abs(fringe)}px #eb432b8a`:'none'
      node.style.opacity=String(1-.84*defocus)
      node.style.setProperty('--shade',1-lift)
    }
    report()
  }
  api.resize((w,h)=>{
    const narrow=bound((h/Math.max(1,w)-.88)*2,0,1)
    radius=Math.max(1,Math.min(w*(.362+.063*narrow),h*.482))
    stage.style.perspective=radius*5+'px'
    liftScale=bound(Math.min(.76*h/(radius*.8),.82*w/(radius*.64))*(1-1.37/5),1,2.4)
    for(const {node} of leaves){
      node.style.width=radius*.64+'px'
      node.style.height=radius*.8+'px'
    }
    draw()
  })

  function clearSelection(){
    selected=-1
    lifted=0
  }
  function turnTo(target,ms){
    api.stop()
    const a=phase,delta=target-a,oldLift=lifted
    api.tween(ms,t=>{
      phase=a+delta*(1-(1-t)**3)
      speed=3*delta*(1-t)**2*1000/ms
      lifted=oldLift*Math.max(0,1-t*3)**2
      if(t===1){clearSelection();phase=wrap(phase)}
      draw()
    })
  }
  function putAway(after){
    api.stop()
    speed=0
    const amount=lifted
    api.tween(480,t=>{
      lifted=amount*(1-t*t*(3-2*t))
      if(t===1)clearSelection()
      draw()
      if(t===1&&after)after()
    })
  }
  // A visitor can go straight to another section. Notify the parent at
  // selection time, even if the lift animation pauses outside the viewport.
  function choose(index){
    root.dispatchEvent(new CustomEvent('proofpick',{bubbles:true,composed:true,detail:{index}}))
  }
  function inspect(index,explicit=false){
    api.stop()
    speed=0
    if(selected>=0&&!explicit){
      putAway()
      return
    }
    if(!explicit)choose(index)
    const previous=selected===index?lifted:0
    const a=phase,delta=wrap(start-index*pitch-a)
    selected=index
    const ms=610+Math.abs(delta)*160
    api.tween(ms,t=>{
      const r=Math.min(1,t/.64),s=Math.max(0,(t-.49)/.51)
      phase=a+delta*(r*r*(3-2*r))
      speed=delta*6*r*(1-r)*1000/(ms*.64)
      lifted=previous+(1-previous)*s*s*(3-2*s)
      draw()
    })
  }
  api.on(root,'proofselect',e=>{
    const {index,open=true}=e.detail||{}
    if(!Number.isInteger(index)){
      if(!open&&selected>=0)putAway()
      return
    }
    const target=(index%count+count)%count
    if(open)choose(target)
    const go=()=>{
      if(open)inspect(target,true)
      else turnTo(phase+wrap(start-target*pitch-phase),620)
    }
    if(selected===target&&open)go()
    else if(selected>=0)putAway(go)
    else go()
  })
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    hand={id:e.pointerId,x:e.clientX,at:e.timeStamp,a:phase,last:e.clientX,v:0,drag:false,
      index:Number(e.target.closest('.leaf')?.dataset.index??-1)}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(!hand||hand.id!==e.pointerId)return
    const dx=e.clientX-hand.x
    if(!hand.drag&&Math.abs(dx)<4)return
    hand.drag=true
    clearSelection()
    const dt=Math.max(6,e.timeStamp-hand.at)
    const v=(e.clientX-hand.last)*1160/(dt*radius)
    hand.v=bound(.43*hand.v+.57*v,-9,9)
    hand.last=e.clientX
    hand.at=e.timeStamp
    phase=hand.a+dx*1.16/radius
    speed=hand.v
    draw()
  })
  function release(e){
    if(!hand||hand.id!==e.pointerId)return
    const h=hand
    hand=null
    if(!h.drag&&e.type==='pointerup'&&(h.index>=0||selected>=0)){
      inspect(h.index)
      return
    }
    const v=api.reduced||e.type!=='pointerup'?0:h.v*Math.exp(-Math.max(0,e.timeStamp-h.at-22)/80)
    const ms=410+Math.abs(v)*124
    turnTo(start+pitch*Math.round((phase+v*ms/3000-start)/pitch),ms)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,release)
  api.on(stage,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      const sign=e.key==='ArrowRight'?-1:1
      turnTo(start+pitch*(Math.round((phase-start)/pitch)+sign),450)
    }else if(e.key==='Enter'||e.key===' '||e.key==='Escape'&&selected>=0){
      inspect(facing())
    }else return
    e.preventDefault()
  })
  function seek(t){
    clearSelection()
    const arc=15*pitch
    phase=start+arc*(1-(1+6*t)*(1-t)**6)
    speed=arc*42000*t*(1-t)**5/Math.max(1,p.duration)
    draw()
  }
  function play(){api.tween(p.duration,seek)}
  return {seek,play}
}
