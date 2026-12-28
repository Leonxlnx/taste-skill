export const meta={
  id:'four-way-broadside',title:'Four-way broadside',kind:'component',ratio:1.24,
  tags:['posters','infinite folding card','printmaking','gatefold'],
  use:'Sequence posters on a continuously folding print whose binding changes direction after each reveal.',
  interaction:'Pull sideways to fold the print forward or back. Tap a leaf or use the arrow keys to finish a fold. Press Enter to lay the sheet flat.',
  defaults:{paper:'#323237',ink:'#120e14',accent:'#f2e7d3',images:['@prints/10','@prints/4','@prints/6','@prints/2','@prints/0','@prints/8'],duration:2030}
}
export function mount(root,p,api){
  api.css(`
    .press{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;outline-offset:-4px}
    .press:active{cursor:grabbing}.press:focus-visible{outline-color:var(--accent)}
    .print{position:absolute;left:50%;top:50%;transform-style:preserve-3d;background:var(--accent);box-shadow:0 .06em .115em #0005,.002em .006em var(--accent)}
    .leaf,.slice,.wash{position:absolute}
    .leaf{transform-style:preserve-3d}
    .slice{inset:0;backface-visibility:hidden;overflow:hidden;background:var(--accent)}
    .slice img{position:absolute;object-fit:cover;pointer-events:none}
    .wash{inset:0;background:var(--ink);pointer-events:none}
    .leaf .slice::after{position:absolute;content:'';inset:0;box-shadow:inset 0 0 0 .002em #27211c25}
    .score{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,transparent 49.84%,#0003 49.96%,#fff5 50.1%,transparent 50.2%),linear-gradient(transparent 49.84%,#0002 49.96%,#fff4 50.1%,transparent 50.2%)}
  `)
  const n=p.images.length,cycle=i=>(i%n+n)%n
  if(!n)return {seek(){},play(){}}
  const stage=api.el('div',{class:'press',role:'slider',tabindex:0,'aria-label':'Folding posters','aria-valuemin':1,'aria-valuemax':n},root)
  const board=api.el('div',{class:'print'},stage)
  function slice(parent){
    const node=api.el('div',{class:'slice'},parent),image=api.el('img',{alt:'',draggable:false},node)
    const wash=api.el('div',{class:'wash'},node)
    return {node,image,wash}
  }
  const centre=slice(board)
  const leaves=[0,1].map(i=>{
    const fixed=slice(board),node=api.el('div',{class:'leaf'},board)
    return {i,fixed,node,front:slice(node),back:slice(node)}
  })
  api.el('div',{class:'score'},board)
  let current,vertical=false,width=1,position=.19,active=0,drag,flat=false
  function select(index){
    index=cycle(index);const changed=index!==active;active=index
    stage.setAttribute('aria-valuenow',index+1)
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function fit(node,start,size){
    Object.assign(node.style,{left:(vertical?0:start)+'%',top:(vertical?start:0)+'%',width:(vertical?100:size)+'%',height:(vertical?size:100)+'%'})
  }
  function crop(part,index,start,size){
    const img=part.image
    img.src=p.images[cycle(index)]
    const extent=10000/size+'%',offset=(-100*start/size)+'%'
    Object.assign(img.style,{width:vertical?'100%':extent,height:vertical?extent:'100%',left:vertical?0:offset,top:vertical?offset:0})
  }
  function prepare(i){
    current=i;vertical=Math.abs(i%2)===1
    fit(centre.node,25,50);crop(centre,i+1,25,50)
    for(const f of leaves){
      const outer=f.i*75,inner=25+f.i*25
      fit(f.fixed.node,outer,25);crop(f.fixed,i,outer,25)
      fit(f.node,inner,25);crop(f.front,i,inner,25);crop(f.back,i+1,outer,25)
      f.node.style.transformOrigin=vertical?'50% '+(f.i*100)+'%':(f.i*100)+'% 50%'
      f.back.node.style.transform=vertical?'rotateX(180deg)':'rotateY(180deg)'
    }
  }
  function draw(q){
    position=q
    const base=Math.floor(q),t=q-base
    if(current!==base)prepare(base)
    const raised=Math.sin(Math.PI*t)
    const yaw=12*Math.cos(Math.PI*q)+5*raised,pitch=-7-6*raised
    board.style.transform=`translate(-50%,-50%) rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(-4deg)`
    centre.wash.style.opacity=.43*(1-t)**2
    for(const f of leaves){
      const direction=(f.i?1:-1)*(vertical?-1:1)
      f.node.style.transform=`translateZ(.2px) rotate${vertical?'X':'Y'}(${direction*t*180}deg)`
      f.fixed.wash.style.opacity=.38*t**3
      f.front.wash.style.opacity=(f.i?.44:.17)*raised
      f.back.wash.style.opacity=(f.i?.18:.45)*raised
    }
  }
  api.resize((w,h)=>{
    width=Math.max(1,Math.min(w*.676,h*.579))
    Object.assign(board.style,{width:width+'px',height:width*1.25+'px',fontSize:width+'px'})
    stage.style.perspective=width*3.1+'px'
    draw(position)
  })
  select(0)
  function fold(target,ms){
    const start=position
    api.tween(ms,t=>{
      const u=t*t*(3-2*t)
      draw(start+(target-start)*u)
      if(t===1)select(Math.round(target))
    })
  }
  api.on(stage,'pointerdown',e=>{
    if(drag||e.button)return
    api.stop();stage.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,q:position,v:0,stamp:e.timeStamp,vertical}
  })
  api.on(stage,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<4)return
    drag.moved=true
    const travel=drag.vertical&&Math.abs(dy)>Math.abs(dx)?dy:dx
    const q=drag.q-travel/width
    drag.v=.51*drag.v+.49*(q-position)/Math.max(11,e.timeStamp-drag.stamp)
    drag.stamp=e.timeStamp
    draw(q)
  })
  function end(e){
    if(drag?.id!==e.pointerId)return
    const d=drag;drag=null
    if(e.type==='pointerup'&&!d.moved)fold(Math.round(position)+1,1080)
    else fold(Math.round(position+Math.max(-1,Math.min(1,e.timeStamp-d.stamp<82?d.v*126:0))),540)
    flat=true
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,end)
  api.on(stage,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
    if(d){fold(Math.round(position)+d,1080);flat=true}
    else if(e.key==='Enter'){flat=!flat;fold(Math.round(position)+(flat?0:.19),560)}
    else return
    e.preventDefault()
  })
  function seek(t){
    draw(.19+t*t*(3-2*t))
    flat=false
    if(t===0||t===1)select(t)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
