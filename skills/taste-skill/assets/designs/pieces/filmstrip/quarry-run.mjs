export const meta = {
  id:'quarry-run',title:'Quarry run',kind:'component',ratio:1.55,
  tags:['architecture','perspective','archive','carousel'],
  use:'Pull a building study out of a receding row of freestanding photographic plates.',
  interaction:'Drag the row, tap an exposed plate or use the arrow keys to bring it forward.',
  defaults:{paper:'#dde487',ink:'#161912',accent:'#fafcd7',images:['@city/8','@city/2','@city/1','@city/7','@city/4','@city/9','@city/3','@city/6'],duration:1380}
}

export function mount(root,p,api){
  api.css(`
    .quarry{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom;
      background:linear-gradient(145deg,transparent 28%,color-mix(in srgb,var(--ink) 7%,transparent))}
    .quarry:active{cursor:grabbing}
    .quarry:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
    .slab,.contact,.cast{position:absolute;left:0;top:0;transform-origin:0 0}
    .slab{background:var(--ink);overflow:hidden;box-shadow:-1px 0 var(--ink),1px 0 var(--accent)}
    .slab img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .slab:after{content:'';position:absolute;inset:0;background:linear-gradient(92deg,
      #1114,transparent 22%,transparent 86%,#fff1);box-shadow:inset -1px 0 #fff8;pointer-events:none}
    .contact,.cast{pointer-events:none;background:var(--ink)}
    .cast{filter:blur(.9cqmin);opacity:.2;clip-path:polygon(0 0,100% 0,95% 100%,6% 100%)}
    .contact{filter:blur(.42cqmin);opacity:.5}
  `)
  const sources=p.images.filter(Boolean),n=sources.length
  const scene=api.el('div',{class:'quarry',role:'slider',tabindex:'0','aria-label':'Architectural plates',
    'aria-valuemin':1,'aria-valuemax':Math.max(1,n),'aria-valuenow':1},root)
  const count=Math.min(n,6), mod=i=>(i%n+n)%n
  const plates=Array.from({length:Math.min(count+1,n+1)},()=>{
    const cast=api.el('div',{class:'cast'},scene),contact=api.el('div',{class:'contact'},scene)
    const panel=api.el('div',{class:'slab'},scene)
    const photo=api.el('img',{alt:'',draggable:false},panel)
    return {panel,photo,cast,contact}
  })
  let w=1,h=1,pos=0,choice=0,drag=null,step=1
  function pose(x){
    pos=x
    if(!n)return
    const front=Math.floor(x), t=x-front
    const narrow=w<h*1.1
    const height=Math.min(.696*h,(narrow?.98:.75)*w), width=Math.min(w*.55,height*.735)
    const startX=n===1?w*.5:Math.max(width*.56,w*(narrow?.323:.263))
    const startY=h*.5+height*(n===1?0:.103)
    const pitch=(w*.93-startX-width*.275)/Math.max(1,count-1)
    step=Math.max(width*.69,w*.23)
    for(let j=0;j<plates.length;j++){
      const index=mod(front+j),q=plates[j],d=j-t
      const frontPull=Math.max(0,-d),back=Math.max(0,d),opening=Math.max(0,1-back)
      const scale=Math.pow(.864,back)*(1+.12*frontPull)
      const a=height*scale,b=width*scale
      const cx=startX+pitch*back-width*1.46*frontPull
      const cy=startY-height*(.028*back+.5*(1-scale)) + height*.23*frontPull
      const angle=-.23-.63*(1-opening)-.78*frontPull
      const slope=Math.sin(angle)*.21
      const left=cx-b*Math.cos(angle)*.5,top=cy-a*.5-slope*b*.5
      const depth=Math.cos(angle)*b,base=top+a
      const opacity=Math.max(0,Math.min(1,count-d,3*(1-frontPull)))
      const {panel,photo,contact,cast}=q
      if(q.index!==index){q.index=index;photo.src=sources[index]}
      panel.dataset.offset=j
      Object.assign(panel.style,{width:b+'px',height:a+'px',zIndex:String(10-j),opacity,
        transform:`matrix(${Math.cos(angle)},${slope},0,1,${left},${top})`})
      photo.style.filter=`brightness(${1-.25*(1-opening)})`
      Object.assign(contact.style,{width:b+'px',height:a*.018+'px',opacity:.43*opacity,
        transform:`matrix(${Math.cos(angle)},${slope},-.32,1,${left},${base-1})`})
      Object.assign(cast.style,{width:b+'px',height:a*.143+'px',opacity:.20*opacity,
        transform:`matrix(${depth/b},${slope},1.63,.69,${left},${base-2})`})
      panel.style.visibility=contact.style.visibility=cast.style.visibility=opacity>.001?'visible':'hidden'
    }
  }
  function commit(value){
    const index=mod(value)
    if(index===choice)return
    choice=index
    scene.setAttribute('aria-valuenow',String(index+1))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function glide(goal,ms){
    if(n<2)return
    const from=pos
    api.tween(ms,u=>{
      const t=1-(1-u)**4*(1+4*u)
      pose(from+(goal-from)*t)
      if(u===1)commit(goal)
    })
  }
  api.resize((a,b)=>{w=a;h=b;pose(pos)})
  api.on(scene,'pointerdown',e=>{
    if(n<2||e.button!==0||!e.isPrimary)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,at:pos,offset:Number(e.target.dataset.offset||0),last:e.clientX,time:e.timeStamp,v:0}
    scene.setPointerCapture(e.pointerId)
  })
  api.on(scene,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const elapsed=e.timeStamp-drag.time
    if(elapsed>0)drag.v=.48*drag.v+.52*(drag.last-e.clientX)/elapsed
    drag.time=e.timeStamp;drag.last=e.clientX
    if(!api.reduced)pose(drag.at+(drag.x-e.clientX)/step)
  })
  function release(e){
    if(drag?.id!==e.pointerId)return
    const q=drag;drag=null
    const dx=q.x-e.clientX
    const momentum=e.timeStamp-q.time<100?Math.max(-1.25,Math.min(1.25,q.v*170/step)):0
    const goal=e.type!=='pointerup'?Math.round(pos):Math.abs(dx)<5?
      Math.floor(q.at)+(q.offset||1):Math.round(q.at+dx/step+momentum)
    glide(goal,p.duration*(.38+.16*Math.min(3,Math.abs(goal-pos))))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(scene,name,release)
  api.on(scene,'keydown',e=>{
    const change={ArrowRight:1,ArrowLeft:-1,ArrowUp:1,ArrowDown:-1,Home:-mod(Math.round(pos)),End:n-1-mod(Math.round(pos)),Enter:1,' ':1}[e.key]
    if(typeof change!=='number'||n<2)return
    e.preventDefault();drag=null
    glide(Math.round(pos)+change,p.duration*.6)
  })
  function seek(t){drag=null;pose(n>1?t*t*(3-2*t):0);if(n&&(t===0||t===1))commit(Math.round(pos))}
  return {seek,play(){drag=null;glide(Math.round(pos)+1,p.duration)}}
}
