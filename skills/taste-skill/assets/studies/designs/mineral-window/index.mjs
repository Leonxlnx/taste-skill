export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'mineral-window'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Crystalline photograph. Move the lens with the arrow keys.')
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

  const photo = doc.createElement('img')
  listen(photo, 'load', () => {
    if (alive && w && h) { layout(); invalidate() }
  })
  const source = asset(options.image)
  if (source) photo.src = source

  const tint = options.tint || '#ffe1af'
  const ink = options.ink || '#211916'
  const paneCount = Math.round(number(options.columns, 15, 6, 32))
  const radius = number(options.radius, .22, .08, .55)
  const strength = number(options.refraction, .42, .04, 1)
  const restore = number(options.restore, 1.4, .25, 4)
  const base = node('div', 'salt-lettering', stage)
  base.style.color = ink
  node('p', 'salt-label', base, options.eyebrow || 'Desert light')
  node('h2', '', base, options.title || 'Sand glass')
  node('p', 'salt-line', base, options.description || 'Dunes under a fractured surface.')
  const clean = doc.createElement('canvas'), panes = doc.createElement('canvas')
  let cells = [], pitch = 0, lastX = 0, lastY = 0, entered = false
  pointer.x = .66
  pointer.y = .48

  // Intersect a convex pane with the half-plane nearest its own seed.
  function bisect(path, point, neighbor) {
    const dx = neighbor.x - point.x, dy = neighbor.y - point.y
    const mx = (neighbor.x + point.x) / 2, my = (neighbor.y + point.y) / 2
    const signed = vertex => (vertex.x - mx) * dx + (vertex.y - my) * dy
    const output = []
    for (let i = 0; i < path.length; i++) {
      const a = path[i], b = path[(i + 1) % path.length]
      const da = signed(a), db = signed(b)
      if (da <= 0) output.push(a)
      if ((da <= 0) !== (db <= 0)) {
        const t = da / (da - db)
        output.push({ x:a.x + (b.x-a.x)*t, y:a.y+(b.y-a.y)*t })
      }
    }
    return output
  }

  function layout() {
    const face = clean.getContext('2d'), shell = panes.getContext('2d')
    clean.width = panes.width = canvas.width
    clean.height = panes.height = canvas.height
    face.setTransform(dpr, 0, 0, dpr, 0, 0)
    shell.setTransform(dpr, 0, 0, dpr, 0, 0)
    face.fillStyle = tint
    face.fillRect(0, 0, w, h)
    if (photo.naturalWidth) {
      const scale = Math.max(w / photo.naturalWidth, h / photo.naturalHeight)
      face.drawImage(photo, (w - photo.naturalWidth * scale) / 2, (h - photo.naturalHeight * scale) / 2, photo.naturalWidth * scale, photo.naturalHeight * scale)
    }
    shell.drawImage(clean, 0, 0, w, h)
    pitch = Math.sqrt(w * h) * 1.23 / paneCount
    let seed = 1981
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
    const cols = Math.ceil(w / pitch) + 2, rows = Math.ceil(h / pitch) + 2
    const grid = Array.from({length:rows}, (_, r) => Array.from({length:cols}, (_, c) => ({
      x:(c - .92 + random() * .87) * pitch,
      y:(r - .92 + random() * .87) * pitch
    })))
    cells = []
    entered = false
    grid.forEach((row, r) => row.forEach((seed, c) => {
      let shape = [{x:0,y:0},{x:w,y:0},{x:w,y:h},{x:0,y:h}]
      for (let i = r - 2; i <= r + 2; i++) for (let j = c - 2; j <= c + 2; j++) {
        const other = grid[i]?.[j]
        if (other && other !== seed && shape.length) shape = bisect(shape, seed, other)
      }
      if (!shape.length) return
      const path = new win.Path2D()
      for (const pt of shape) path.lineTo(pt.x, pt.y)
      path.closePath()
      const {x,y} = seed
      shell.save()
      shell.clip(path)
      shell.translate(x, y)
      const rotation = (random() - .5) * strength * .76
      shell.rotate(rotation)
      const enlarge = 1.03 + random() * strength + strength * .26
      shell.scale(enlarge, enlarge)
      shell.drawImage(clean, -x + (random()-.5)*pitch*strength, -y+(random()-.5)*pitch*strength, w, h)
      shell.restore()
      const sheen = shell.createLinearGradient(x-pitch*.42, y-pitch*.4, x+pitch*.45, y+pitch*.53)
      sheen.addColorStop(0, '#fff8d6a0')
      sheen.addColorStop(random() * .55 + .26, '#efbc9812')
      sheen.addColorStop(1, '#55210936')
      shell.fillStyle = sheen
      shell.fill(path)
      shell.globalAlpha = .12
      shell.fillStyle = tint
      shell.fill(path)
      shell.globalAlpha = 1
      shell.strokeStyle = '#42190626'
      shell.lineWidth = pitch * .035
      shell.stroke(path)
      shell.save()
      shell.clip(path)
      shell.translate(pitch * .017, pitch * .02)
      shell.strokeStyle = '#fff4bdab'
      shell.lineWidth = pitch * .012
      shell.stroke(path)
      shell.restore()
      cells.push({x,y,path,melt:0})
    }))
  }

  function press() { entered = false }
  function draw(dt, reduced) {
    ctx.drawImage(panes, 0, 0, w, h)
    const x = pointer.x*w, y = pointer.y*h
    const active = pointer.inside
    const snap = reduced || speed === 0
    if (!entered || snap) { lastX = x; lastY = y }
    const dx = x-lastX, dy = y-lastY
    const reach = Math.min(w,h)*radius*(pointer.down ? 1.55 : 1)
    let moving = false
    for (const cell of cells) {
      const t = clamp(((cell.x-lastX)*dx + (cell.y-lastY)*dy) / Math.max(1, dx*dx+dy*dy))
      const distance = Math.hypot(cell.x-lastX-dx*t, cell.y-lastY-dy*t)
      const opening = active ? clamp((reach+pitch*.45-distance)/(.7*pitch)) : 0
      if (snap) cell.melt = opening
      else if (opening > cell.melt) cell.melt += (opening-cell.melt) * (1-Math.exp(-33*dt*speed))
      else cell.melt = Math.max(opening, cell.melt - dt*speed/restore)
      if (Math.abs(cell.melt-opening) > .005) moving = true
      if (cell.melt < .002) continue
      ctx.save()
      ctx.clip(cell.path)
      ctx.globalAlpha = cell.melt*cell.melt*(3-2*cell.melt)
      ctx.drawImage(clean, 0, 0, w, h)
      ctx.restore()
    }
    lastX = x
    lastY = y
    entered = active
    if (active) {
      ctx.strokeStyle = ink
      ctx.lineWidth = .85
      ctx.beginPath()
      ctx.arc(x, y, Math.max(10, pitch*.16), 0, Math.PI*2)
      ctx.stroke()
      ctx.fillStyle = ink
      ctx.beginPath()
      ctx.arc(x, y, 2, 0, Math.PI*2)
      ctx.fill()
    }
    return moving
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
