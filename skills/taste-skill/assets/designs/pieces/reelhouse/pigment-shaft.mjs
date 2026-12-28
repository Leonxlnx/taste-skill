export const meta={
  id:'pigment-shaft',title:'Pigment shaft',kind:'component',ratio:1.55,
  tags:['art collection','hexagon','perspective','immersive gallery'],
  use:'Travel along a six-sided shaft of paintings. Bring any framed detail out of perspective to view the whole work.',
  interaction:'Pull sideways to roll the view and vertically to travel. Tap a painting to lift it out, and tap again to return. Use the arrows to navigate, Enter to view and Escape to return.',
  defaults:{paper:'#0b1014',ink:'#080808',accent:'#eadfbb',images:['@art/0','@art/1','@art/5','@art/3','@art/4','@art/7','@art/9','@art/2','@art/6','@art/8'],duration:2630}
}
export function mount(root,p,api){
  api.css(`
    .shaft{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;outline-offset:-4px}
    .shaft:active{cursor:grabbing}.shaft:focus-visible{outline-color:var(--accent)}
    .segment{position:absolute;left:50%;top:50%;background:var(--ink);cursor:zoom-in}
    .segment img,.glaze{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .segment .full{object-fit:contain}
    .glaze{background:linear-gradient(180deg,var(--ink),transparent 82%);box-shadow:inset 0 1px var(--accent)}
  `)
  const n=p.images.length,cycle=(i,m=n)=>(i%m+m)%m,unit=Math.PI/3
  if(!n)return {seek(){},play(){}}
  const index=(row,column)=>cycle(row*3+cycle(column,6))
  const stage=api.el('div',{class:'shaft',role:'slider',tabindex:0,'aria-label':'Paintings','aria-valuemin':1,'aria-valuemax':n},root)
  const segments=Array.from({length:42},(_,i)=>{
    const node=api.el('div',{class:'segment','data-slot':i},stage)
    const photo=api.el('img',{alt:'',draggable:false},node)
    const glaze=api.el('div',{class:'glaze'},node)
    return {node,photo,glaze}
  })
  const complete=api.el('img',{class:'full',hidden:'',alt:'',draggable:false},stage)
  let radius=1,focal=1,width=1,height=1,dolly=0,roll=.19,amount=0,focus=null,selected=0,drag
  function select(i){
    const changed=i!==selected;selected=i
    stage.setAttribute('aria-valuenow',i+1)
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function draw(z,a,k=0){
    dolly=z;roll=a;amount=k
    if(!k)complete.hidden=true
    for(let row=Math.floor(z)-1;row<=Math.floor(z)+5;row++){
      const level=row-z
      for(let j=0;j<6;j++){
        const f=segments[cycle(row,7)*6+j],im=index(row,j)
        f.row=row;f.column=j
        if(im!==f.im){f.photo.src=p.images[im];f.im=im}
        const lift=f===focus?k:0
        // At the near end, pass the rim behind the eye. Each section rotates slightly as it recedes.
        const depth=(.89+level)*radius,theta=(j+a+level*.072)*unit
        const twist=cycle(theta+Math.PI,Math.PI*2)-Math.PI
        const scale=Math.min(width*.78/(1.13*radius),height*.755/(radius*.974))
        const size=1+(scale-1)*lift
        const s=f.node.style
        s.transform=`translate(-50%,-50%) perspective(${focal}px) rotateZ(${twist*(1-lift)}rad) translate3d(0,${radius*(1-lift)}px,${(focal-depth)*(1-lift)}px) rotateX(${(1-lift)*90}deg) scale(${size})`
        s.zIndex=lift?'80':String(8-(row-Math.floor(z)))
        const fade=Math.min(1,Math.max(0,1.08-level*.19),Math.max(0,(.88+level)*3.1))
        s.opacity=lift?fade+(1-fade)*lift:fade*(1-.83*k)
        s.pointerEvents=fade<.08?'none':'auto'
        s.cursor=k?'zoom-out':'zoom-in'
        f.glaze.style.opacity=(.54+Math.sin(theta*2)*.15)*(1-lift)
        f.photo.style.opacity=1-Math.max(0,lift*4-3)
        if(lift){
          if(complete.parentNode!==f.node){f.node.appendChild(complete);complete.src=p.images[im]}
          complete.hidden=false;complete.style.opacity=Math.max(0,lift*4-3)
        }
      }
    }
  }
  api.resize((w,h)=>{
    width=Math.max(1,w);height=Math.max(1,h)
    radius=Math.min(width,height)*.735;focal=radius*.937
    for(const f of segments){f.node.style.width=radius*1.127+'px';f.node.style.height=radius*.966+'px'}
    draw(dolly,roll,amount)
  })
  select(0)
  function inspect(f){
    const start=amount,target=start>.5?0:1
    if(!focus||!start)focus=f||segments[cycle(Math.round(dolly),7)*6+cycle(-Math.round(roll),6)]
    const id=focus.im
    api.tween(770,t=>{
      const u=t*t*(3-2*t)
      draw(dolly,roll,start+(target-start)*u)
      if(t===1){select(id);if(!target)focus=null}
    })
  }
  function glide(depth,angle){
    const d=dolly,a=roll,k=amount
    api.tween(840,t=>{
      const u=1-(1-t)**3
      draw(d+(depth-d)*u,a+(angle-a)*u,k*(1-u))
      if(t===1){focus=null;select(index(Math.round(depth),-Math.round(angle)))}
    })
  }
  api.on(stage,'pointerdown',e=>{
    if(drag||e.button)return
    api.stop();stage.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:roll,d:dolly,at:e.timeStamp,vx:0,vy:0,slot:e.target.dataset.slot}
  })
  api.on(stage,'pointermove',e=>{
    if(drag?.id!==e.pointerId||amount)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<4)return
    drag.moved=true
    const d=drag.d-dy/(radius*.54),a=drag.a-dx/(radius*.8),dt=Math.max(9,e.timeStamp-drag.at)
    drag.vx=.44*drag.vx+.56*(a-roll)/dt
    drag.vy=.44*drag.vy+.56*(d-dolly)/dt
    drag.at=e.timeStamp
    draw(d,a)
  })
  function end(e){
    if(drag?.id!==e.pointerId)return
    const d=drag;drag=null
    if(e.type==='pointerup'&&!d.moved)inspect(segments[+d.slot])
    else{
      const push=v=>e.timeStamp-d.at<85?Math.max(-2,Math.min(2,v*177)):0
      glide(Math.round(dolly+push(d.vy)),Math.round(roll+push(d.vx)))
    }
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,end)
  api.on(stage,'keydown',e=>{
    const d={ArrowLeft:[0,1],ArrowRight:[0,-1],ArrowUp:[1,0],ArrowDown:[-1,0]}[e.key]
    if(d)glide(Math.round(dolly)+d[0],Math.round(roll)+d[1])
    else if(e.key==='Enter'||(e.key==='Escape'&&amount))inspect()
    else return
    e.preventDefault()
  })
  function seek(t){
    focus=null
    const u=t*t*(3-2*t)
    draw(u*2,.19-u*1.3)
    if(t===0||t===1)select(index(Math.round(dolly),-Math.round(roll)))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
