export const meta={
  id:'district-crystal',title:'District crystal',kind:'component',ratio:1.28,
  tags:['architecture','dodecahedron','spatial index','photography'],
  use:'Explore a collection of architectural details on the twelve faces of a floating solid.',
  interaction:'Turn the solid by dragging. Tap a facet to open the photograph, and tap again to return. The arrows move between faces, Enter opens and Escape closes.',
  defaults:{paper:'#17161b',ink:'#08080a',accent:'#e5ff51',images:['@city/3','@city/4','@city/5','@city/8','@city/1','@city/0','@city/2','@city/6','@city/7','@rooms/8','@rooms/1','@rooms/3'],duration:2050}
}
export function mount(root,p,api){
  api.css(`
    .crystal{position:absolute;inset:0;cursor:grab;touch-action:pan-y;user-select:none;outline-offset:-4px}
    .crystal:active{cursor:grabbing}.crystal:focus-visible{outline-color:var(--accent)}
    .face{position:absolute;left:50%;top:50%;background:var(--accent);transform-origin:center}
    .face img,.shade{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .shade{background:var(--ink)}`)
  const stage=api.el('div',{class:'crystal',role:'slider',tabindex:0,'aria-label':'Architecture photographs','aria-valuemin':1,'aria-valuemax':12},root)
  if(!p.images.length)return {seek(){},play(){}}
  const pi=Math.PI, turn=pi*2/5, slope=Math.atan(.5), wrap=(x,n)=>(x%n+n)%n
  const clamp=(a,b,x)=>Math.max(a,Math.min(b,x)), ease=t=>t*t*(3-2*t)
  const polygon=(flip,r)=>'polygon('+Array.from({length:5},(_,i)=>
    (50+Math.sin(i*turn)*r)+'% '+(50+flip*Math.cos(i*turn)*r)+'%').join(',')+')'
  const faces=Array.from({length:12},(_,i)=>{
    // The two belts share edges with each other and the two polar pentagons.
    const flip=i<10?(i%2?-1:1):(i===10?-1:1)
    const a=(i<10?i:i===10?0:1)*turn/2,b=i<10?-flip*slope:(i===10?-1:1)*pi/2
    const node=api.el('div',{class:'face','data-face':i},stage)
    const image=api.el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},node)
    const shade=api.el('div',{class:'shade'},node)
    return {i,a,b,flip,node,image,shade,edge:polygon(flip,50),mask:polygon(flip,49.35)}
  })
  let radius=1,yaw=.32,pitch=-.16,detail=0,which=0,picked=0,drag
  function select(index){
    const changed=index!==picked
    picked=index
    stage.setAttribute('aria-valuenow',index+1)
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index:index%(p.images.length||1)},bubbles:true,composed:true}))
  }
  function draw(a,b,k=0,id=which){
    yaw=a;pitch=b;detail=k;which=id
    let best=-1,front=0
    for(const f of faces){
      const offset=f.a-a, nz=Math.cos(f.b)*Math.cos(offset)*Math.cos(b)+Math.sin(f.b)*Math.sin(b)
      if(nz>best){best=nz;front=f.i}
      const visible=nz>.154
      f.node.hidden=!visible
      if(!visible)continue
      const lift=f.i===id?k:0,depth=.794654*radius, aperture=lift*lift
      const s=f.node.style
      s.zIndex=String(Math.round(nz*1000)+Math.round(lift*1000))
      s.transform=`translate(-50%,-50%) perspective(${5*radius}px) rotateX(${b}rad) rotateY(${offset}rad) rotateX(${-f.b}rad) translateZ(${depth}px) scale(${1+.39*lift})`
      s.clipPath=lift?polygon(f.flip,50+42*aperture):f.edge
      f.image.style.clipPath=lift?polygon(f.flip,49.35+42*aperture):f.mask
      f.shade.style.opacity=(1-nz)*.68
      s.opacity=f.i===id?1:1-ease(k)
    }
    return front
  }
  api.resize((w,h)=>{
    radius=Math.max(1,Math.min(w,h)*.418)
    for(const f of faces) f.node.style.width=f.node.style.height=radius*1.21412+'px'
    draw(yaw,pitch,detail)
  })
  select(0)
  function animate(a,b,k,id,ms){
    const A=yaw,B=pitch,K=detail,previous=which
    const da=wrap(a-A+pi,2*pi)-pi
    api.tween(ms,t=>{
      const u=1-(1-t)**3
      const index=draw(A+da*u,B+(b-B)*u,K+(k-K)*ease(t),k?id:previous)
      if(t===1)select(k?id:index)
    })
  }
  function face(i,k=0){
    const f=faces[wrap(i,12)]
    animate(f.a,f.b,k,f.i,680)
  }
  api.on(stage,'pointerdown',e=>{
    if(drag||e.button!==0)return
    api.stop();stage.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,b:pitch,k:detail,i:e.target.dataset.face,v:0,at:e.timeStamp}
  })
  api.on(stage,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<4)return
    drag.moved=true
    const a=drag.a-dx/radius
    drag.v=.4*drag.v+.6*(a-yaw)/Math.max(10,e.timeStamp-drag.at)
    drag.at=e.timeStamp
    draw(a,clamp(-pi/2,pi/2,drag.b-dy/radius),Math.max(0,drag.k-Math.hypot(dx,dy)/radius*2.7))
  })
  function end(e){
    if(drag?.id!==e.pointerId)return
    const d=drag;drag=null
    if(e.type==='pointerup'&&!d.moved&&d.i!=null){
      if(detail>.5)animate(yaw+.29,pitch*.68,0,which,570)
      else face(+d.i,1)
    }else animate(yaw+clamp(-1.7,1.7,e.timeStamp-d.at<90?d.v*155:0),pitch,0,which,500)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,end)
  api.on(stage,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowDown:2,ArrowUp:-2}[e.key]
    if(d)face(picked+d)
    else if(e.key==='Escape'||(e.key==='Enter'&&detail))animate(yaw+.29,pitch*.68,0,which,580)
    else if(e.key==='Enter')face(picked,1)
    else return
    e.preventDefault()
  })
  function seek(t){
    const u=ease(t),i=draw(.32+turn*1.9*u,-.16+Math.sin(u*pi)*.76,0,0)
    if(t===0||t===1)select(i)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
