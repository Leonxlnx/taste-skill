export const meta = {
  id:'aperture-passage',title:'Aperture passage',kind:'component',
  tags:['architecture','portals','photography','zoom'],
  use:'Travel through a sequence of buildings and landscapes cut into receding archways.',
  interaction:'Pull left or upward to step through the arches. Tap an arch to enter it, or use the arrow keys to travel in either direction.',
  ratio:1.55,
  defaults:{
    paper:'#151714',ink:'#f3ede4',accent:'#ffffff',font:'Manrope, sans-serif',duration:4450,
    alts: Array.from({length:10}, (_,i) => 'View '+(i+1)+' of 10'),
    images:['@city/4','@coast/1','@city/9','@garden/7','@city/6','@alpine/8','@city/3','@coast/8','@city/0','@alpine/0']
  }
}

export function mount(root,p,api) {
  api.css(`
    .passage{position:absolute;inset:0;cursor:grab;outline:0;touch-action:pan-y;
      user-select:none;background:var(--paper)}
    .passage:active{cursor:grabbing}
    .passage:focus-visible::after{content:'';position:absolute;inset:2px;z-index:20;
      border:2px solid var(--accent);pointer-events:none}
    .opening{position:absolute;left:0;top:0;overflow:hidden;transform-origin:0 0;
      background:var(--paper);border-radius:50% 50% 0 0 / 41% 41% 0 0}
    .opening img{position:absolute;object-fit:cover;pointer-events:none;max-width:none}
    .opening::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;
      box-shadow:inset var(--depth) var(--down) var(--softness) #0b0c0a99,
      inset calc(-0.2 * var(--depth)) 0 var(--softness) #0b0c0a47;
      background:linear-gradient(to bottom,#090d1314,transparent 58%,#070f151e)}
    .a11y{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  `)
  const stage=api.el('div',{class:'passage',tabindex:0,role:'region','aria-roledescription':'carousel',
    'aria-label':'Photographic passage. Press Right to enter and Left to go back.'},root)
  const voice=api.el('span',{class:'a11y','aria-live':'polite'},stage)
  const images=p.images||[], n=images.length
  if (!n) return {seek(){},play(){}}
  const mod=(a,b)=>((a%b)+b)%b
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
  const ease=t=>t*t*(3-2*t)
  const portals=Array.from({length:6},()=>{
    const door=api.el('div',{class:'opening'},stage)
    const photograph=api.el('img',{alt:'',decoding:'async',draggable:'false'},door)
    return {door,photograph,index:0,id:-1}
  })
  let w=1,h=1,fw=1,fh=1,step=0.38,travel=1,pos=0,pan=0,goal=null,drag=null
  function draw(value,sway=0) {
    pos=value
    pan=sway
    const nearest=Math.floor(value)
    const vx=(0.5+0.052*Math.cos(value*1.68)+sway)*w
    const vy=(0.532+0.019*Math.sin(value*1.83))*h
    for(let i=nearest;i<nearest+portals.length;i++) {
      const portal=portals[mod(i,portals.length)]
      const {door,photograph}=portal
      const d=i-value, z=Math.pow(step,d)
      const s=door.style
      // The nearest plate is already larger than the viewing window.
      // Keep that plate flat and advance its photograph by a smaller amount.
      const front=d<=0
      const width=front?w:fw*z, height=front?h:fh*z
      const x=front?0:vx-width/2, y=front?0:vy-height*0.52
      const id=mod(i,n)
      portal.index=i
      if(portal.id!==id){photograph.src=images[id];portal.id=id}
      s.zIndex=String(i-nearest+1)
      s.width=width+'px'
      s.height=height+'px'
      s.borderRadius=front?'0':''
      s.transform=`translate3d(${x}px,${y}px,0)`
      s.opacity=String(1-ease(clamp(d-4,0,1)))
      s.pointerEvents=d>3?'none':'auto'
      const depth=front?0:Math.min(width,height)*0.041*ease(clamp(d*1.6,0,1))
      s.setProperty('--depth',depth+'px')
      s.setProperty('--down',depth*0.85+'px')
      s.setProperty('--softness',depth*1.7+'px')

      // Constrain the crop to the visible opening. At the handover from one
      // plane to the next, the incoming photo coincides with the full frame.
      const zoom=front?1+(z-1)*0.147:1
      const iw=front?w*zoom:Math.min(width,w)
      const ih=front?h*zoom:Math.min(height,h)
      const ix=front?vx*(1-zoom):clamp(x,0,w-iw)-x
      const iy=front?vy*(1-zoom):clamp(y,0,h-ih)-y
      const photo=photograph.style
      photo.width=iw+'px'
      photo.height=ih+'px'
      photo.transform=`translate3d(${ix}px,${iy}px,0)`
      photo.opacity=String(clamp(1-0.155*Math.max(0,d-1)-0.25*Math.max(0,1-d),0.32,1))
    }
  }
  api.resize((W,H)=>{
    w=Math.max(1,W)
    h=Math.max(1,H)
    fw=w*1.52
    fh=Math.min(h*2.34,Math.max(h*1.66,w*1.57))
    step=clamp(0.55/(w/h),0.32,0.462)
    travel=Math.max(30,Math.min(w*0.49,h*0.74))
    draw(pos,pan)
  })
  function announce() {
    const id=mod(Math.round(pos),n)
    const alt = String(p.alts?.[id] ?? '').trim()
    voice.textContent = alt && (n === meta.defaults.images.length || alt !== meta.defaults.alts[id])
      ? alt : `View ${id+1} of ${n}`
  }
  announce()
  function enter(target,v=0) {
    const origin=pos, delta=target-origin, lateral=pan
    const ms=clamp(500+Math.abs(delta)*215,430,1190)
    const tangent=delta?clamp(v*ms/delta,0,3):0
    goal=target
    api.tween(ms,t=>{
      draw(origin+delta*(ease(t)+tangent*t*(1-t)**2),lateral*(1-ease(t)))
      if(t===1){goal=null;announce()}
    })
  }
  api.on(stage,'pointerdown',e=>{
    if(drag||!e.isPrimary||e.button!==0) return
    api.stop()
    goal=null
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,origin:pos,pan,v:0,stamp:e.timeStamp,moved:false,
      hit:portals.find(c=>c.door===e.target)?.index}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(e.pointerId!==drag?.id) return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved && Math.hypot(dx,dy)<4) return
    drag.moved=true
    const dt=Math.max(1,e.timeStamp-drag.stamp)
    const to=drag.origin-(dx+dy*0.86)/travel
    drag.v+=((to-pos)/dt-drag.v)*(1-Math.exp(-dt/53))
    drag.stamp=e.timeStamp
    draw(to,clamp(drag.pan+dx/w*0.125,-0.062,0.062))
  })
  function finish(e) {
    if(e.pointerId!==drag?.id) return
    const d=drag
    drag=null
    const up=e.type==='pointerup'
    if(up&&!d.moved) return enter(Math.max(Math.floor(pos)+1,d.hit??0))
    const v=up&&!api.reduced?clamp(d.v*Math.exp(-(e.timeStamp-d.stamp)/85),-0.011,0.011):0
    enter(Math.round(pos+v*164),v)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture']) api.on(stage,name,finish)
  api.on(stage,'keydown',e=>{
    if(drag||e.ctrlKey||e.altKey||e.metaKey) return
    const i=goal??Math.round(pos)
    const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,' ':1,Enter:1}
    const target=e.key==='Home'?i-mod(i,n):e.key==='End'?i-mod(i,n)+n-1:i+step[e.key]
    if(!Number.isFinite(target)) return
    e.preventDefault()
    enter(target)
  })
  function seek(t) {
    drag=null
    goal=null
    draw(3*ease(t))
    if(t===0 || t===1) announce()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
