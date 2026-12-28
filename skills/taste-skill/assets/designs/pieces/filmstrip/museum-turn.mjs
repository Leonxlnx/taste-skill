export const meta={
  id:'museum-turn',title:'Museum turn',kind:'component',ratio:1.75,
  tags:['interiors','exhibition','architecture','perspective'],
  use:'View an interior series in a walkable four-wall gallery with daylight falling across the prints.',
  interaction:'Turn the room with a lateral drag or an arrow key. Tap a side wall to face it.',
  defaults:{paper:'#d7d4cb',ink:'#40382e',accent:'#fffdf4',images:['@rooms/3','@rooms/6','@rooms/1','@rooms/2','@rooms/9','@rooms/7','@rooms/8'],duration:1790}
}

export function mount(root,p,api){
  const files=p.images.filter(Boolean),n=files.length,mod=q=>(q%n+n)%n
  api.css(`
    .hall{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom;
      background:linear-gradient(to bottom,color-mix(in srgb,var(--paper),var(--accent) 53%),var(--paper) 22%,var(--paper) 55%,color-mix(in srgb,var(--ink) 32%,var(--paper)) 72%,var(--paper))}
    .hall:focus-visible{outline:2px solid var(--ink);outline-offset:-6px}
    .hall:active{cursor:grabbing}
    .room-wall{position:absolute;top:50%;left:50%;transform-origin:0 0;background-color:var(--paper);
      background-image:linear-gradient(to bottom,#ffffff52 0%,transparent 34%,#30211316 95%,#1d110e3d),
        radial-gradient(ellipse at 42% 33%,#fff5,transparent 71%),linear-gradient(90deg,#2c261621,transparent 20%,transparent 80%,#37281212)}
    .room-wall:before{content:'';position:absolute;inset:98% 0 0;background:linear-gradient(#1711092e,transparent 22%,#17141115 86%,#2619144d)}
    .room-wall:after{content:'';position:absolute;inset:0;background:linear-gradient(106deg,transparent 24%,#fff2 24.5%,#fff1 37%,transparent 37.6%);pointer-events:none}
    .canvas-print{position:absolute;inset:13% 13% 17%;box-shadow:.55cqmin .63cqmin .82cqmin #100d0b38,
      1.65cqmin 2.45cqmin 2.15cqmin #28180532,.2cqmin .2cqmin var(--ink),0 -.12cqmin var(--accent)}
    .canvas-print img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .floor{position:absolute;left:0;right:0;bottom:0;height:33%;background:linear-gradient(112deg,transparent 27%,#fff4 27.1% 42%,transparent 42.2%),linear-gradient(70deg,#56453024,transparent 66%)}
  `)
  const scene=api.el('div',{class:'hall',role:'slider',tabindex:'0','aria-label':'Interior exhibition',
    'aria-valuemin':1,'aria-valuemax':Math.max(n,1),'aria-valuenow':1},root)
  const floor=api.el('div',{class:'floor'},scene)
  const walls=Array.from({length:4},()=>{
    const wall=api.el('div',{class:'room-wall'},scene)
    const wrap=api.el('div',{class:'canvas-print'},wall)
    const image=api.el('img',{alt:'',draggable:false},wrap)
    return {wall,image,wrap}
  })
  let w=1,h=1,pos=0,selected=0,drag=null
  function place(q){
    pos=q
    if(!n)return
    const base=Math.floor(q),phase=q-base,turn=Math.PI*.5*phase
    const L=w*(w<h?.399:.331),H=h*(w<h?.75:.71)
    const cam=n===1?w*.53:L
    floor.style.transform=`skewX(${Math.sin(2*turn)*-28}deg)`
    walls.forEach((v,j)=>{
      const step=j-1,theta=turn-step*Math.PI*.5
      const {wall,image,wrap}=v
      const c=Math.cos(theta),s=Math.sin(theta)
      // Clip walls wholly behind the camera. The remaining planes meet exactly at x = ±L.
      if(c+Math.abs(s)<.001||(n===1&&step!==0)){wall.style.display='none';return}
      wall.style.display='block'
      const index=mod(base+step)
      if(v.index!==index){v.index=index;image.src=files[index]}
      wall.dataset.step=wrap.dataset.step=step
      wall.style.width=(2*cam+.35)+'px';wall.style.height=H+'px'
      const x=-cam*(s+c),z=cam*(c-s)
      // Project each local wall point (u,v) to (x + u*cos, v-H/2) * focal/depth.
      wall.style.transform=`matrix3d(${c},0,0,${s/cam},0,1,0,0,0,0,1,0,${x},${-H/2},0,${z/cam})`
      wall.style.filter=`brightness(${.78+.22*Math.max(c,0)})`
      wrap.style.inset=w<h?'12% 9% 16%':'13% 13% 17%'
    })
  }
  api.resize((a,b)=>{w=Math.max(2,a);h=Math.max(2,b);place(pos)})
  function finish(q){
    const index=mod(q)
    if(index===selected)return
    selected=index;scene.setAttribute('aria-valuenow',index+1)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function pan(goal,ms){
    if(n<2)return
    const start=pos
    api.tween(ms,t=>{
      const f=t*t*t*(10+t*(-15+6*t))
      place(start+(goal-start)*f)
      if(t===1)finish(goal)
    })
  }
  api.on(scene,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||n<2)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,from:pos,step:Number(e.target.dataset.step)||1,time:e.timeStamp}
    scene.setPointerCapture(e.pointerId)
  })
  api.on(scene,'pointermove',e=>{
    if(drag?.id===e.pointerId&&!api.reduced)place(drag.from+(drag.x-e.clientX)/(.57*w))
  })
  function end(e){
    if(drag?.id!==e.pointerId)return
    const g=drag;drag=null
    const shift=g.x-e.clientX,throwRatio=shift/Math.max(1,e.timeStamp-g.time)
    const goal=e.type!=='pointerup'?Math.round(pos):Math.abs(shift)<5?Math.floor(g.from)+g.step:
      Math.round(g.from+shift/(.57*w)+Math.max(-.49,Math.min(.49,throwRatio*.82)))
    pan(goal,p.duration*(Math.abs(shift)<5?.72:.43))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(scene,name,end)
  api.on(scene,'keydown',e=>{
    const change={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,' ':1,Enter:1,
      Home:-mod(Math.round(pos)),End:n-1-mod(Math.round(pos))}[e.key]
    if(typeof change!=='number'||n<2)return
    e.preventDefault();drag=null
    pan(Math.round(pos)+change,p.duration*.7)
  })
  return {seek(t){drag=null;if(n>1){place(t*t*(3-2*t));if(t===0||t===1)finish(t)}},
    play(){drag=null;pan(Math.round(pos)+1,p.duration)}}
}
