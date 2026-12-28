export const meta={
  id:'off-axis-sitter',title:'Off-axis sitter',kind:'component',ratio:1.26,
  tags:['anamorphosis','portrait','fragment','perspective'],
  use:'View an exploded photographic portrait from its one point of perfect alignment.',
  interaction:'Move across the portrait to change the sightline. Tap or press Enter to lock the view straight on. Drag horizontally or use the arrow keys to turn the pieces over to another portrait.',
  defaults:{paper:'#f4bbce',ink:'#231b20',accent:'#f22e47',images:['@fashion/4','@fashion/9','@fashion/0','@fashion/1','@fashion/8','@fashion/3'],duration:2170}
}
export function mount(root,p,api){
  api.css(`
    .sight{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;outline-offset:-4px}
    .sight:active{cursor:grabbing}.sight:focus-visible{outline-color:var(--ink)}
    .figure,.cut{position:absolute;transform-style:preserve-3d}
    .figure{left:50%;top:50%}
    .cut{transform-origin:50% 50%}
    .piece{position:absolute;inset:0;overflow:hidden;background:var(--ink);backface-visibility:hidden}
    .piece img{position:absolute;object-fit:cover;pointer-events:none}
    .edge{position:absolute;top:0;height:100%;background:var(--accent);transform-origin:0 0}
    .reverse{transform:rotateY(180deg)}
    .cut *{pointer-events:none}
  `)
  const n=p.images.length,cycle=i=>(i%n+n)%n,clamp=x=>Math.max(0,Math.min(1,x)),smooth=t=>t*t*(3-2*t)
  if(!n)return {seek(){},play(){}}
  const stage=api.el('div',{class:'sight',role:'slider',tabindex:0,'aria-label':'Portraits','aria-valuemin':1,'aria-valuemax':n},root)
  const figure=api.el('div',{class:'figure'},stage)
  // Each rectangle has its own distance to the eye. Boundaries meet only at zero yaw and pitch.
  const layout=[
    [0,0,26,22,-.42],[26,0,53,22,.20],[79,0,21,22,-.11],
    [0,22,17,45,.27],[17,22,62,12,-.06],[79,22,21,30,.32],
    [17,34,32,18,.06],[49,34,30,18,-.21],[17,52,47,15,.20],[64,52,36,15,-.43],
    [0,67,31,33,-.1],[31,67,51,17,.03],[82,67,18,33,.29],[31,84,51,16,-.32]
  ]
  const pieces=layout.map(([x,y,w,h,z],i)=>{
    const node=api.el('div',{class:'cut'},figure)
    const surfaces=['',' reverse'].map(side=>{
      const face=api.el('div',{class:'piece'+side},node)
      const im=api.el('img',{alt:'',draggable:false},face)
      Object.assign(im.style,{width:10000/w+'%',height:10000/h+'%',left:-x*100/w+'%',top:-y*100/h+'%'})
      return {im,face}
    })
    const edges=[0,1].map(()=>api.el('div',{class:'edge'},node))
    return {node,surfaces,edges,x,y,w,h,z,delay:((i*5)%14)/14*.46}
  })
  let width=1,height=1,distance=1,angle=-.29,lean=.09,position=0,active=0,drag,locked=false
  function select(index){
    index=cycle(index);const changed=index!==active;active=index
    stage.setAttribute('aria-valuenow',index+1)
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function draw(q,yaw,pitch){
    angle=yaw;lean=pitch;position=q
    const base=Math.floor(q),part=q-base
    figure.style.transform=`rotateX(${pitch}rad) rotateY(${yaw}rad)`
    for(const f of pieces){
      const t=smooth(clamp((part-f.delay)/.54)),jump=Math.sin(t*Math.PI)
      const z=height*f.z*(1+jump*.39),ratio=1-(z+height*.0075)/distance
      const x=(f.x+f.w/2-50)*.01*width*ratio,y=(f.y+f.h/2-50)*.01*height*ratio
      const flip=(t+((base%2+2)%2))*180
      f.node.style.transform=`translate3d(${x}px,${y}px,${z}px) translate(-50%,-50%) scale(${ratio*(1-.076*jump)}) rotateY(${flip}deg)`
      f.surfaces.forEach(({im},i)=>{
        const id=cycle(base+(i===(base%2+2)%2?0:1))
        if(im.dataset.image!==String(id)){im.src=p.images[id];im.dataset.image=id}
      })
    }
  }
  api.resize((w,h)=>{
    height=Math.max(1,Math.min(h*.775,w*.883));width=height*.704;distance=height*2.7
    stage.style.perspective=distance+'px'
    const thickness=.015*height
    for(const f of pieces){
      f.node.style.width=width*f.w/100+.45+'px';f.node.style.height=height*f.h/100+.45+'px'
      f.edges.forEach((side,i)=>{
        side.style.left=(i*100)+'%';side.style.width=thickness+'px'
        side.style.transform=`translateZ(${thickness*.5}px) rotateY(90deg)`
      })
      f.surfaces.forEach(({face},i)=>face.style.transform=`rotateY(${180*i}deg) translateZ(${thickness*.5}px)`)
    }
    draw(position,angle,lean)
  })
  select(0)
  function move(q,yaw,pitch,ms){
    const from=position,a=angle,b=lean
    api.tween(ms,t=>{
      const u=smooth(t)
      draw(from+(q-from)*u,a+(yaw-a)*u,b+(pitch-b)*u)
      if(t===1)select(Math.round(q))
    })
  }
  function align(){
    locked=!locked
    move(Math.round(position),locked?0:-.29,locked?0:.09,620)
  }
  api.on(stage,'pointerdown',e=>{
    if(drag||e.button)return
    api.stop();stage.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,q:position,v:0,stamp:e.timeStamp}
  })
  api.on(stage,'pointermove',e=>{
    if(!drag){
      if(!locked&&!api.reduced&&e.pointerType==='mouse'&&position===Math.round(position)){
        const bounds=stage.getBoundingClientRect()
        draw(position,(e.clientX-bounds.left)/bounds.width*.84-.42,.32*((e.clientY-bounds.top)/bounds.height-.5))
      }
      return
    }
    if(drag.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<4)return
    drag.moved=true
    const q=drag.q-dx/width
    drag.v=.56*drag.v+.44*(q-position)/Math.max(10,e.timeStamp-drag.stamp)
    drag.stamp=e.timeStamp
    draw(q,.21*Math.sin((q-drag.q)*Math.PI),.17*Math.tanh(dy/height*2))
  })
  api.on(stage,'pointerleave',()=>{if(!drag&&!locked&&Number.isInteger(position))move(position,-.29,.09,450)})
  function release(e){
    if(drag?.id!==e.pointerId)return
    const d=drag;drag=null
    if(e.type==='pointerup'&&!d.moved)align()
    else move(Math.round(position+(e.timeStamp-d.stamp<80?Math.max(-1,Math.min(1,d.v*127)):0)),locked?0:-.29,locked?0:.09,790)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,release)
  api.on(stage,'keydown',e=>{
    if(e.key==='Enter'||e.key===' ')align()
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')move(Math.round(position)+(e.key==='ArrowLeft'?-1:1),locked?0:-.29,locked?0:.09,940)
    else return
    e.preventDefault()
  })
  function seek(t){
    locked=false
    draw(smooth(clamp((t-.18)/.77)),-.29*Math.cos(t*Math.PI),.09*Math.cos(t*Math.PI*2))
    if(t===0||t===1)select(t)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
