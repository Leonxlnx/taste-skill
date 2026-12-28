export const meta = {
  id: 'rising-reel', title: 'Rising reel', kind: 'component',
  tags: ['portfolio', 'helix', 'perspective', 'photography'],
  use: 'Sequence portrait projects around a rising, open cylinder.',
  interaction: 'Drag the reel, pick a photograph or use the arrow keys. Page Up and Page Down turn half a revolution.',
  ratio: 1.43,
  defaults: {
    paper: '#050505', ink: '#f6f5f2', accent: '#fafaf7', font: 'Manrope, sans-serif',
    duration: 3900,
    alts: Array.from({length:26}, (_,i) => 'Project '+(i+1)+' of 26'),
    images: [
      '@fashion/2','@fashion/3','@motion/7','@city/0','@prints/9',
      '@fashion/8','@fashion/9','@motion/9','@garden/0','@city/9',
      '@prints/7','@fashion/5','@motion/3','@studio/4','@city/8',
      '@fashion/0','@motion/0','@garden/8','@prints/4','@fashion/6',
      '@motion/6','@studio/7','@prints/1','@fashion/1','@city/3','@motion/1'
    ]
  }
}

export function mount(root, p, api) {
  api.css(`
    .reel{position:absolute;inset:0;overflow:hidden;background:var(--paper);outline:0;
      user-select:none;touch-action:pan-y;cursor:grab}
    .reel:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .reel:active{cursor:grabbing}
    .reel img{position:absolute;left:50%;top:50%;object-fit:cover;display:block;
      max-width:none;-webkit-user-drag:none;background:color-mix(in srgb,var(--ink) 8%,var(--paper))}
    .voice{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  `)
  const stage = api.el('div', {class:'reel', tabindex:0, role:'region',
    'aria-roledescription':'carousel', 'aria-label':'Portrait projects. Navigate with the arrow keys.'}, root)
  const voice = api.el('span',{class:'voice','aria-live':'polite'},stage)
  const pictures = p.images || []
  const count = pictures.length
  if (!count) return {seek(){},play(){}}

  const mod = (x,n) => ((x % n) + n) % n
  const clamp = (x,l,h) => Math.min(h,Math.max(l,x))
  const pool = Array.from({length:31}, () => ({
    el:api.el('img',{alt:'', draggable:'false', decoding:'async'},stage), image:-1, index:0
  }))
  let radius = 0, height = 0, pitch = 0, position = 0, drag = null, destination = null
  function draw(value) {
    position = value
    const center = Math.round(value)
    for (let i=center-15; i<=center+15; i++) {
      const card = pool[mod(i,pool.length)]
      const offset = i-value
      const angle = 0.145 + offset * 0.515
      const depth = Math.cos(angle)
      const x = radius * Math.sin(angle)
      const y = radius * (0.18 + pitch * offset)
      const z = radius * depth
      // The camera is 3.2 radii from the axis. The near and far sides
      // of the helix exchange visibility at the camera's tangent point.
      const facing = depth - 1/3.2
      const scale = 3.2 / (3.2-depth)
      const style = card.el.style
      if ((Math.abs(y) - 0.29*radius)*scale > height/2+2 || Math.abs(facing)<0.012) {
        style.display = 'none'
        continue
      }
      const pic = mod(i,count)
      if (card.image !== pic) {
        card.el.src = pictures[pic]
        card.image = pic
      }
      card.index = i
      style.display = 'block'
      style.zIndex = String(Math.round(1000*(depth+1)))
      style.opacity = String((0.34 + 0.66 * Math.pow((depth+1)/2,1.15))
        * clamp(Math.abs(facing)*22,0,1))
      style.transform = `translate3d(${x}px,${y}px,${z}px) rotateY(${angle}rad) scaleX(${facing<0?-1:1})`
    }
  }
  function announce() {
    const n = mod(Math.round(position),count)
    const alt = String(p.alts?.[n] ?? '').trim()
    voice.textContent = alt && (count === meta.defaults.images.length || alt !== meta.defaults.alts[n])
      ? alt : `Project ${n+1} of ${count}`
  }
  api.resize((w,h)=>{
    w=Math.max(w,1)
    h=Math.max(h,1)
    height = h
    radius = Math.max(1,Math.min(w*0.447, h*0.98) * clamp(h/w*0.52+0.64,1,1.35))
    pitch = Math.max(0.116, h/radius*0.064)
    stage.style.perspective = 3.2*radius+'px'
    for (const card of pool) {
      const s = card.el.style
      s.width = radius*0.371+'px'
      s.height = radius*0.499+'px'
      s.margin = `${-radius*0.2495}px 0 0 ${-radius*0.1855}px`
      s.borderRadius = radius*0.012+'px'
    }
    draw(position)
  })
  announce()

  function settle(to, velocity=0) {
    const start = position, travel = to-start
    const ms = clamp(345+Math.abs(travel)*100,340,1220)
    const slope = travel ? clamp(velocity*ms/travel,0,3) : 0
    destination = to
    api.tween(ms, t=>{
      draw(start+travel*(t*t*(3-2*t)+slope*t*(1-t)*(1-t)))
      if (t===1) {destination=null; announce()}
    })
  }
  api.on(stage,'pointerdown', e=>{
    if (drag || !e.isPrimary || e.button!==0) return
    api.stop()
    destination = null
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,origin:position,
      time:e.timeStamp,v:0,dist:0,hit:pool.find(c=>c.el===e.target)?.index}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove', e=>{
    if (e.pointerId!==drag?.id) return
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y
    drag.dist=Math.max(drag.dist,Math.hypot(dx,dy))
    if (drag.dist<4) return
    const next=drag.origin-(dx+dy*0.52)/Math.max(28,radius*0.66)
    const dt = Math.max(1,e.timeStamp-drag.time)
    const a=1-Math.exp(-dt/36)
    drag.v += a*((next-position)/dt-drag.v)
    drag.time=e.timeStamp
    draw(next)
  })
  function release(e) {
    if (e.pointerId!==drag?.id) return
    const d=drag
    drag=null
    const up=e.type==='pointerup'
    if (up && d.dist<4 && d.hit!==undefined) return settle(d.hit)
    const v=up && !api.reduced ? clamp(d.v*Math.exp(-(e.timeStamp-d.time)/72),-0.032,0.032):0
    settle(Math.round(position+v*205),v)
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) api.on(stage,type,release)
  api.on(stage,'keydown', e=>{
    if (drag || e.altKey || e.ctrlKey || e.metaKey) return
    const steps = {ArrowRight:1,ArrowDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-6,PageDown:6}
    const i=destination ?? Math.round(position)
    const first=i-mod(i,count)
    const target=e.key==='Home'?first:e.key==='End'?first+count-1:i+steps[e.key]
    if (!Number.isFinite(target)) return
    e.preventDefault()
    settle(target)
  })
  function seek(t) {
    drag=null
    destination=null
    draw(6*t*t*(3-2*t))
    if (t===0 || t===1) announce()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
