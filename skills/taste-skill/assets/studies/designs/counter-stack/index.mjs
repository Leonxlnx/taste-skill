export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'counter-stack'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Photographic group.')
  const canvas = doc.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  stage.append(canvas)
  root.append(stage)
  const ctx = canvas.getContext('2d')
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const lifetime = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, { signal: lifetime.signal })
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))
  const number = (v, fallback, min, max) => Number.isFinite(v) ? clamp(v, min, max) : fallback
  const speed = number(options.speed, 1, 0, 4)
  const pointer = { x: .5, y: .5, down: false, inside: false }
  let w = 0, h = 0, dpr = 1, clock = 0, raf = 0, last = 0
  let alive = true, visible = true, activeId = null

  function node(tag, name, parent, text) {
    const item = doc.createElement(tag)
    item.className = name
    if (text !== undefined) item.textContent = text
    parent.append(item)
    return item
  }
  function words(values, fallback) {
    return Array.isArray(values) && values.length ? values.map(value => String(value ?? '')) : fallback
  }
  function asset(value) {
    if (!value || typeof value !== 'string') return ''
    if (/^data:image\/(?:png|jpeg|webp|avif);base64,[A-Za-z0-9+/]+=*$/.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (url.username || url.password) return ''
      if (url.origin === win.location.origin && ['http:', 'https:', 'file:', 'blob:'].includes(url.protocol)) return url.href
    } catch {}
    return ''
  }

  const photos = (Array.isArray(options.images) ? options.images : []).map(value => {
    const img = doc.createElement('img')
    listen(img, 'load', () => { if (alive && w && h) { layout(); invalidate() } })
    const src = asset(value)
    if (src) img.src = src
    return img
  })

  function cover(g, img, x, y, width, height, zoom = 1, cx = .5, cy = .5) {
    if (!img?.naturalWidth || !img.naturalHeight || width <= 0 || height <= 0) return
    const factor = Math.max(width / img.naturalWidth, height / img.naturalHeight) * Math.max(1, zoom)
    const sw = width / factor, sh = height / factor
    const left = clamp(cx) * (img.naturalWidth - sw), top = clamp(cy) * (img.naturalHeight - sh)
    g.drawImage(img, left, top, sw, sh, x, y, width, height)
  }

  const movement = number(options.reach, .28, .04, .56)
  const fan = number(options.fan, .84, .25, 1.26)
  const size = number(options.scale, 1, .6, 1.38)
  const descriptions = words(options.titles, [])
  const count = Math.max(1,photos.length)
  let active = 0, dx = 0, dy = 0, open = 0, start = null, lastIndex = 0, dissolve = 1
  stage.style.backgroundColor = options.paper || '#ddd6c9'
  stage.style.cursor = 'grab'
  function note() {
    const title = descriptions[active] || 'Photo group'
    stage.setAttribute('aria-label', title+'. Move to separate the pictures or press Space for the next group.')
  }
  function layout() { note() }
  function slide(direction) {
    lastIndex = active
    active = (active + direction + count) % count
    dissolve = 0
    note()
    invalidate()
  }
  function press() { start = {x:pointer.x, y:pointer.y} }
  listen(stage,'pointerup',event=>{
    if (!start || !event.isPrimary) return
    const x = pointer.x-start.x, y = pointer.y-start.y
    if (Math.abs(x)+Math.abs(y) < .07) slide(1)
    else slide((Math.abs(x)>Math.abs(y)?x:y)<0 ? 1 : -1)
    start = null
  })
  listen(stage,'pointercancel',()=>{start=null})
  function handleKey(event) {
    if (!['Enter',' ','PageUp','PageDown'].includes(event.key)) return false
    slide(event.shiftKey || event.key==='PageUp' ? -1 : 1)
    return true
  }

  function compose(scene, shift) {
    const portrait = w/h < 1
    const unit = Math.min(w*(portrait?.65:.274), h*(portrait?.37:.45))*size
    const scalar = 1-open*.12
    const slots = portrait ? [
      [-.15,-.72,.87,.96],
      [.16,.64,.85,1.15],
      [0,0,1.04,1.32]
    ] : [
      [.21,-.19,1.32,1.04],
      [-.26,.24,.89,1.15],
      [0,0,.81,1.08]
    ]
    const motionX = dx * movement, motionY = dy * movement
    const spread = open * fan * (portrait ? .76 : 1)
    for (let i=0;i<Math.min(3,count);i++) {
      const k = 3-Math.min(3,count)+i
      const [ox,oy,sw,sh] = slots[k]
      const direction = k===2 ? .59 : k===1 ? -.56 : .31
      const bx = portrait ? (k===1 ? .35 : k===0 ? -.35 : .12)*spread : (k===1 ? -.52 : k===0 ? .52 : 0)*spread
      const by = portrait ? (k===1 ? .72 : k===0 ? -.72 : 0)*spread : (.5-k*.5)*spread*.22
      const width = sw*unit*scalar, height = sh*unit*scalar
      const x = w*.5+unit*(ox+bx+motionX*direction+shift*.16)
      const y = h*.5+unit*(oy+by+motionY*(.72-direction)+shift*(k===2?.55:-.44))
      cover(ctx,photos[(scene+2-k)%count],x-width/2,y-height/2,width,height,1.06,clamp(.5+motionX*.5),clamp(.5+motionY*.5))
    }
  }

  function draw(dt,reduced) {
    const snap = reduced || speed===0
    const tx = pointer.inside ? (pointer.x-.5)*2 : 0
    const ty = pointer.inside ? (pointer.y-.5)*2 : 0
    const pressed = pointer.down ? 1 : 0
    const k = snap ? 1 : 1-Math.exp(-10*dt*speed)
    dx += (tx-dx)*k
    dy += (ty-dy)*k
    open += (pressed-open)*k
    dissolve = snap ? 1 : Math.min(1,dissolve+dt*speed*2.85)
    stage.style.cursor = pointer.down ? 'grabbing' : 'grab'
    ctx.clearRect(0,0,w,h)
    const p = dissolve*dissolve*(3-2*dissolve)
    if (p<1) {
      ctx.globalAlpha = 1-p
      compose(lastIndex,-p)
    }
    ctx.globalAlpha = p
    compose(active,1-p)
    ctx.globalAlpha = 1
    return Math.abs(tx-dx)+Math.abs(ty-dy)+Math.abs(pressed-open)>.001 || dissolve<1
  }

  function render(now) {
    raf = 0
    if (!alive || !visible || !w || !h || doc.hidden) return
    const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60
    last = now
    if (!motion.matches) clock += dt * speed
    const moving = draw(dt, motion.matches)
    if (!motion.matches && moving) invalidate()
  }

  function invalidate() {
    if (alive && visible && !raf && !doc.hidden) raf = win.requestAnimationFrame(render)
  }

  function resize() {
    const width = stage.clientWidth, height = stage.clientHeight
    if (!width || !height) { w = h = 0; return }
    w = width
    h = height
    dpr = Math.min(win.devicePixelRatio || 1, 2, Math.sqrt(3200000 / (w * h)))
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    layout()
    invalidate()
  }

  function input(event) {
    if (event.target.closest?.("button,input,select,a,textarea") && activeId === null) return
    if (!event.isPrimary || (activeId !== null && activeId !== event.pointerId)) return
    const rect = stage.getBoundingClientRect()
    pointer.x = clamp((event.clientX - rect.left) / rect.width)
    pointer.y = clamp((event.clientY - rect.top) / rect.height)
    pointer.inside = true
    if (event.type === 'pointerdown') {
      activeId = event.pointerId
      stage.setPointerCapture(activeId)
      pointer.down = true
      press()
    }
    invalidate()
  }

  function release(event) {
    if (activeId !== event.pointerId) return
    activeId = null
    pointer.down = false
    if (event.pointerType === 'touch' || event.type === 'pointercancel') pointer.inside = false
    invalidate()
  }

  listen(stage, 'pointermove', input)
  listen(stage, 'pointerdown', input)
  listen(stage, 'pointerup', release)
  listen(stage, 'pointercancel', release)
  listen(stage, 'lostpointercapture', release)
  listen(stage, 'pointerleave', () => { if (!pointer.down) pointer.inside = false; invalidate() })
  listen(stage, 'keydown', event => {
    if (event.target !== stage) return
    if (event.altKey || event.metaKey || event.ctrlKey) return
    if (handleKey(event)) { event.preventDefault(); invalidate(); return }
    const step = event.shiftKey ? .16 : .055
    switch (event.key) {
      case 'ArrowLeft': pointer.x = clamp(pointer.x - step); break
      case 'ArrowRight': pointer.x = clamp(pointer.x + step); break
      case 'ArrowUp': pointer.y = clamp(pointer.y - step); break
      case 'ArrowDown': pointer.y = clamp(pointer.y + step); break
      case 'Home': pointer.x = pointer.y = .5; break
      case 'Enter':
      case ' ':
        if (!pointer.down) { pointer.down = true; press() }
        break
      default: return
    }
    event.preventDefault()
    pointer.inside = true
    invalidate()
  })
  listen(stage, 'keyup', event => {
    if (event.key === ' ' || event.key === 'Enter') { pointer.down = false; invalidate() }
  })
  listen(stage, 'blur', () => { pointer.down = false; pointer.inside = false; invalidate() })
  listen(motion, 'change', invalidate)
  listen(doc, 'visibilitychange', () => { last = 0; invalidate() })
  const dimensions = new win.ResizeObserver(resize)
  const intersection = new win.IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    last = 0
    invalidate()
  })
  dimensions.observe(stage)
  intersection.observe(stage)
  resize()

  return () => {
    alive = false
    lifetime.abort()
    dimensions.disconnect()
    intersection.disconnect()
    win.cancelAnimationFrame(raf)
    stage.remove()
  }
}
