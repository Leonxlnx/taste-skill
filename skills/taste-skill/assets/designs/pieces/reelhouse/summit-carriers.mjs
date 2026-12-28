export const meta={
  id:'summit-carriers',title:'Summit carriers',kind:'component',ratio:1.6,
  tags:['aerial tramway','perspective','alpine','photography'],
  use:'Travel along a mountain route with each photograph suspended from the same descending cable.',
  interaction:'Pull along the cable and release to let the carriers coast. Tap an approaching photograph or use the arrow keys to reach it.',
  defaults:{paper:'#ca3021',ink:'#211e1a',accent:'#f2f0e2',images:['@alpine/7','@alpine/2','@alpine/4','@alpine/9','@alpine/1','@alpine/6','@alpine/5','@alpine/8'],duration:2300}
}
export function mount(root,p,api){
  api.css(`
    .track{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;outline-offset:-4px}
    .track:focus-visible{outline-color:var(--accent)}.track:active{cursor:grabbing}
    .cable{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .hanger{position:absolute;transform-origin:50% 0;transform-style:preserve-3d}
    .frame,.frame img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    .frame{background:var(--accent);box-shadow:.17em .2em .25em #4f120a44}
    .frame img{pointer-events:none}
    .frame::before,.frame::after{content:'';position:absolute;left:0;right:0;height:.25em;background:var(--ink);z-index:1}
    .frame::before{bottom:100%}.frame::after{top:100%}
    .wire{position:absolute;left:0;top:0;width:100%;overflow:visible;pointer-events:none}
    .trolley{position:absolute;background:var(--ink);height:.34em;width:2.1em;top:-.17em;left:calc(50% - 1.05em);border-radius:.08em}
    .trolley::after,.trolley::before{content:'';position:absolute;top:-.12em;width:.47em;height:.47em;background:radial-gradient(var(--accent) 0 20%,var(--ink) 24%);border-radius:50%}
    .trolley::after{right:0}
    .frame i{position:absolute;top:-.43em;width:.59em;height:.7em;background:var(--accent);box-shadow:0 .05em .13em #0005;z-index:2}
    .frame i:first-of-type{left:10%}.frame i:last-child{right:10%}
  `)
  const n=p.images.length,cycle=i=>(i%n+n)%n
  if(!n)return {seek(){},play(){}}
  const stage=api.el('div',{class:'track',tabindex:0,role:'slider','aria-label':'Alpine photographs','aria-valuemin':1,'aria-valuemax':n},root)
  const cable=api.svg('svg',{class:'cable',preserveAspectRatio:'none','aria-hidden':true},stage)
  const wires=[0,1].map(()=>api.svg('path',{stroke:'var(--ink)',fill:'none'},cable))
  const carriers=Array.from({length:6},()=>{
    const box=api.el('div',{class:'hanger'},stage)
    const cords=api.svg('svg',{class:'wire',viewBox:'0 0 100 100',preserveAspectRatio:'none'},box)
    api.svg('path',{d:'M11 100 L50 0 L89 100',stroke:'var(--ink)',fill:'none','stroke-width':.85,'vector-effect':'non-scaling-stroke'},cords)
    const frame=api.el('div',{class:'frame'},box)
    const photo=api.el('img',{alt:'',draggable:false},frame)
    api.el('i',{},frame);api.el('i',{},frame)
    const clamp=api.el('div',{class:'trolley'},box)
    return {box,cords,frame,photo,clamp}
  })
  let W=1,H=1,h=1,support=1,step=.5,q=0,swing=0,picked=0,drag
  function select(index){
    index=cycle(index);const changed=index!==picked;picked=index
    stage.setAttribute('aria-valuenow',index+1)
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function draw(position,velocity){
    q=position;swing=velocity
    // Equal stops lie on a ray. The trolley and the print follow the same projection.
    for(let i=0;i<carriers.length;i++){
      const slot=Math.floor(q)-3+i
      const f=carriers[(slot%6+6)%6],z=Math.exp((slot-q)*step)
      const x=W*(.814*z-.32),y=H*(.255*z-.108)
      if(x<-.36*W||x>W*1.65){f.box.hidden=true;continue}
      f.box.hidden=false
      const sw=h*z*.74,sh=h*z,length=support*z
      const index=cycle(slot)
      if(f.index!==index){f.photo.src=p.images[index];f.index=index}
      f.frame.dataset.slot=slot
      const twist=11+23*Math.tanh((slot-q)*.65)-swing*17
      const rock=swing*(.7+.3*Math.cos(slot*4.2))
      Object.assign(f.box.style,{
        width:sw+'px',height:sh+length+'px',fontSize:sh/24+'px',zIndex:String(Math.round(z*1000)),
        left:x-sw*.5+'px',top:y+'px',
        transform:`perspective(${Math.max(sh*3,1)}px) rotate(${rock*12}deg) rotateY(${twist}deg) rotateX(${rock*4}deg)`
      })
      f.cords.style.height=length+'px'
      f.frame.style.top=length+'px';f.frame.style.height=sh+'px'
      f.clamp.style.transform=`rotate(${Math.atan2(.255*H,.814*W)-rock*.20944}rad)`
    }
  }
  api.resize((w,height)=>{
    W=Math.max(1,w);H=Math.max(1,height)
    h=Math.min(H*.609,W*.82)
    support=H*.376-h*.5
    step=.446+.39*h/W
    cable.setAttribute('viewBox',`0 0 ${W} ${H}`)
    wires.forEach((line,i)=>{
      const slope=(.255*H-i*.009*h)/.814
      line.setAttribute('d',`M0 ${.32*slope-.108*H}L${W} ${1.32*slope-.108*H}`)
      line.setAttribute('stroke-width',Math.max(.7,h*(i?.0017:.004)))
    })
    draw(q,swing)
  })
  select(0)
  function stopAt(target){
    const from=q,k=swing,delta=target-q
    api.tween(990+180*Math.min(2,Math.abs(delta)),t=>{
      const u=1-(1-t)**4
      draw(from+delta*u,k*(1-u)+Math.tanh(delta)*Math.sin(t*12.7)*(1-t)**2)
      if(t===1)select(target)
    })
  }
  api.on(stage,'pointerdown',e=>{
    if(drag||e.button)return
    api.stop();stage.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,q,stamp:e.timeStamp,target:e.target.closest('[data-slot]')?.dataset.slot,v:0}
  })
  api.on(stage,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<4)return
    drag.moved=true
    const X=.814*W*step,Y=.255*H*step
    const pos=drag.q-(X*dx+Y*dy)/(X*X+Y*Y)
    drag.v=.52*drag.v+.48*(pos-q)/Math.max(9,e.timeStamp-drag.stamp)
    drag.stamp=e.timeStamp
    draw(pos,Math.tanh(drag.v*135)*.67)
  })
  function end(e){
    if(drag?.id!==e.pointerId)return
    const d=drag;drag=null
    if(e.type==='pointerup'&&!d.moved)stopAt(d.target==null?Math.round(q)+1:+d.target)
    else stopAt(Math.round(q+Math.max(-2,Math.min(2,e.timeStamp-d.stamp<80?d.v*167:0))))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,end)
  api.on(stage,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key]
    if(d){e.preventDefault();stopAt(Math.round(q)+d)}
  })
  function seek(t){
    draw(-2*t*t*(3-2*t),Math.sin(t*Math.PI)*Math.cos(8*t)*.68)
    if(t===0||t===1)select(-2*t)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
