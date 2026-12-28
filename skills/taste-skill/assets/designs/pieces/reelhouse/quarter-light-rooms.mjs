export const meta={
  id:'quarter-light-rooms',title:'Quarter-light rooms',kind:'component',ratio:1.52,
  tags:['interiors','curation','model theatre','perspective'],
  use:'Try four pairings of art and interiors on a revolving cutaway stage. Each pair uses a room photograph followed by a print.',
  interaction:'Pull sideways to turn the stage or tap a side to face the adjoining room. Lift or lower the viewpoint with a vertical drag. The arrow keys do the same.',
  defaults:{paper:'#c9ceba',ink:'#282322',accent:'#fde5ad',images:['@rooms/6','@woodcut/1','@rooms/7','@woodcut/5','@rooms/0','@woodcut/7','@rooms/2','@woodcut/3'],
    paint:['#a35c36','#71837e','#584237','#989367'],duration:2100}
}
export function mount(root,p,api){
  api.css(`
    .house{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;outline-offset:-4px}
    .house:active{cursor:grabbing}.house:focus-visible{outline-color:var(--ink)}
    .table,.set,.pivot,.base,.panel,.deck,.rim,.room{position:absolute;transform-origin:0 0;transform-style:preserve-3d}
    .table{top:45%;left:50%}
    .set,.base,.deck,.rim,.panel,.room{width:1em;height:1em;left:0;top:0}
    .room,.panel,.deck,.rim{backface-visibility:hidden;transform-style:flat}
    .panel,.room{top:-1em}
    .room{transform:translateZ(1em) rotateY(90deg) translateZ(.001em)}
    .room img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .panel{transform:translateZ(.001em)}
    .panel::before,.deck::before{content:'';position:absolute;inset:0}
    .panel::before{background:linear-gradient(90deg,#12080440,transparent 58%),linear-gradient(0deg,#17090225,transparent 32%)}
    .panel img{position:absolute;top:14%;left:28%;height:62%;width:44%;object-fit:cover;box-shadow:-.008em .009em .012em #130b0677,0 0 0 .006em var(--ink);pointer-events:none}
    .light{position:absolute;inset:0;pointer-events:none;background:var(--accent);opacity:.2;clip-path:polygon(0 26%,100% 72%,100% 100%,0 100%)}
    .deck{background:#aaa08d;transform:rotateX(90deg)}
    .deck::before{background:linear-gradient(90deg,#1d131033,transparent 50%),linear-gradient(#1b100d55,transparent 47%),repeating-linear-gradient(90deg,transparent 0 9.75%,#1d130d17 9.85% 10%)}
    .deck .light{clip-path:polygon(0 60%,100% 0,100% 90%,81% 100%,0 100%);opacity:.32}
    .rim{height:.044em;background:var(--ink);transform:translateZ(1em)}
    .base{width:2em;height:2em;transform:translate3d(-1em,.06em,-1em) rotateX(90deg);background:var(--ink);box-shadow:0 .06em .12em #0005}
    .rim.end{transform:translate3d(1em,0,1em) rotateY(90deg)}
  `)
  const n=p.images.length
  if(!n)return {seek(){},play(){}}
  const stage=api.el('div',{class:'house',role:'slider',tabindex:0,'aria-label':'Interior and print pairings','aria-valuemin':1,'aria-valuemax':4},root)
  const table=api.el('div',{class:'table'},stage),rotor=api.el('div',{class:'pivot'},table)
  api.el('div',{class:'base'},rotor)
  for(let i=0;i<4;i++){
    const quadrant=api.el('div',{class:'set'},rotor)
    quadrant.style.transform='rotateY('+(-90*i)+'deg)'
    const floor=api.el('div',{class:'deck'},quadrant)
    api.el('div',{class:'light'},floor)
    api.el('div',{class:'rim'},quadrant);api.el('div',{class:'rim end'},quadrant)
    const room=api.el('div',{class:'room'},quadrant)
    api.el('img',{src:p.images[2*i%n],alt:'',draggable:false},room)
    const panel=api.el('div',{class:'panel'},quadrant)
    panel.style.backgroundColor=p.paint[i%p.paint.length]||p.ink
    api.el('img',{src:p.images[(2*i+1)%n],alt:'',draggable:false},panel)
    api.el('div',{class:'light'},panel)
  }
  let side=1,spin=0,altitude=22,active=0,drag
  function select(index){
    const room=(index%4+4)%4,changed=room!==active;active=room
    stage.setAttribute('aria-valuenow',room+1)
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index:2*room%n,pair:room},bubbles:true,composed:true}))
  }
  function draw(q,b){
    spin=q;altitude=Math.min(39,Math.max(8,b))
    const y=.43-.004*(altitude-22)
    table.style.transform=`rotateX(-${altitude}deg) translateY(${y}em)`
    rotor.style.transform=`rotateY(${90*q-45}deg)`
  }
  api.resize((w,h)=>{
    side=Math.max(1,Math.min(w*.283,h*.408))
    table.style.fontSize=side+'px';stage.style.perspective=side*6.7+'px'
    stage.style.perspectiveOrigin='50% 45%';draw(spin,altitude)
  })
  select(0)
  function turn(target,b=altitude){
    const from=spin,B=altitude
    api.tween(790,t=>{
      const u=1-(1-t)**3
      draw(from+(target-from)*u,B+(b-B)*u)
      if(t===1)select(target)
    })
  }
  api.on(stage,'pointerdown',e=>{
    if(drag||e.button)return
    api.stop();stage.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:spin,b:altitude,v:0,stamp:e.timeStamp}
  })
  api.on(stage,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<4)return
    drag.moved=true
    const next=drag.a+dx/(side*1.52)
    drag.v=.52*drag.v+.48*(next-spin)/Math.max(12,e.timeStamp-drag.stamp)
    drag.stamp=e.timeStamp
    draw(next,drag.b-24*dy/side)
  })
  function end(e){
    if(drag?.id!==e.pointerId)return
    const d=drag;drag=null
    if(e.type==='pointerup'&&!d.moved){
      const box=stage.getBoundingClientRect()
      turn(Math.round(spin)+(d.x<box.left+box.width/2?1:-1))
    }else turn(Math.round(spin+Math.max(-1.5,Math.min(1.5,e.timeStamp-d.stamp<88?d.v*162:0))))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,end)
  api.on(stage,'keydown',e=>{
    const d={ArrowLeft:1,ArrowRight:-1,ArrowUp:5,ArrowDown:-5}[e.key]
    if(d==null)return
    e.preventDefault()
    if(Math.abs(d)===1)turn(Math.round(spin)+d)
    else turn(Math.round(spin),altitude+d)
  })
  function seek(t){
    draw(t*t*(3-2*t),22+12*Math.sin(Math.PI*t))
    if(t===0||t===1)select(t)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
