export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'thread-constellation'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Thread network. Move with the arrow keys to part it. Hold Space to draw the threads in.')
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

  const paper = options.paper || '#f0e9fa'
  const thread = options.thread || '#694278'
  const bead = options.bead || '#471639'
  const glint = options.glint || '#fff8e9'
  const web = options.web || '#d391aa'
  const density = Math.round(number(options.points, 128, 28, 240))
  const length = number(options.reach, .19, .09, .29)
  stage.style.backgroundColor = paper
  let scale = 1, reach, points = [], seed = 12783, pulse = 0, focusX = .5, focusY = .5
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  function layout() {
    scale = Math.sqrt(w * h)
    reach = scale * length
    const total = Math.round(density * clamp(scale / 900, .58, 1))
    points = points.slice(0, total)
    while (points.length < total) {
      const phase = random() * Math.PI * 2
      const radius = (.17 + random() ** .74 * .57)
      points.push({
        x: .5 + Math.cos(phase) * radius, y: .5 + Math.sin(phase) * radius,
        angle: random() * Math.PI * 2, velocity: random() * .028 + .008,
        size: .0018 + .0044 * random() ** 3,
        dx: 0, dy: 0, fx: 0, fy: 0, links: []
      })
    }
  }

  function press() {
    focusX = pointer.x
    focusY = pointer.y
    pulse = 1
  }

  function draw(dt, reduced) {
    const follow = reduced ? 1 : 1 - Math.exp(-dt * 11)
    const radius = scale * .235
    let moving = false
    for (const p of points) {
      p.x += Math.cos(p.angle + clock * .3) * p.velocity * dt * speed * (reduced ? 0 : 1)
      p.y += Math.sin(p.angle + clock * .28) * p.velocity * dt * speed * (reduced ? 0 : 1)
      if (p.x < -.08) p.x += 1.16
      if (p.x > 1.08) p.x -= 1.16
      if (p.y < -.08) p.y += 1.16
      if (p.y > 1.08) p.y -= 1.16
      const ax = (p.x - (pointer.inside ? pointer.x : focusX)) * w
      const ay = (p.y - (pointer.inside ? pointer.y : focusY)) * h
      const distance = Math.max(.001, Math.hypot(ax, ay))
      const falloff = Math.max(0, 1 - distance / radius)
      const pressure = pointer.inside ? (pointer.down ? -.66 : .88) : 0
      const wave = pulse * Math.sin(Math.PI * clamp(distance / radius - 1 + pulse * 1.6)) * .96
      const shift = (pressure * falloff ** 2 + wave) * radius / distance
      p.dx += (ax * shift - p.dx) * follow
      p.dy += (ay * shift - p.dy) * follow
      if (Math.abs(ax * shift - p.dx) + Math.abs(ay * shift - p.dy) > .3) moving = true
      p.fx = p.x * w + p.dx
      p.fy = p.y * h + p.dy
      p.links.length = 0
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = thread
    ctx.fillStyle = web
    const span = reach * (1 + pulse * .21)
    for (let i = 0; i < points.length; i++) {
      const a = points[i]
      for (let j = 0; j < i; j++) {
        const b = points[j]
        const dx = a.fx - b.fx, dy = a.fy - b.fy
        const d2 = dx * dx + dy * dy
        if (d2 >= span * span) continue
        const opacity = 1 - Math.sqrt(d2) / span
        if (a.links.length < 4) {
          for (const c of a.links) {
            const chord = Math.hypot(c.fx - b.fx, c.fy - b.fy)
            if (chord > span * .76) continue
            ctx.globalAlpha = opacity * (1 - chord / span) * .37
            ctx.beginPath()
            ctx.moveTo(a.fx, a.fy)
            ctx.lineTo(b.fx, b.fy)
            ctx.lineTo(c.fx, c.fy)
            ctx.closePath()
            ctx.fill()
          }
          a.links.push(b)
        }
        ctx.lineWidth = Math.max(.48, scale * .0011)
        ctx.globalAlpha = Math.min(.85, opacity ** .84 * .84)
        ctx.beginPath()
        ctx.moveTo(a.fx, a.fy)
        ctx.lineTo(b.fx, b.fy)
        ctx.stroke()
      }
    }
    ctx.globalAlpha = 1
    for (const p of points) {
      const r = p.size * scale
      ctx.fillStyle = bead
      ctx.beginPath()
      ctx.arc(p.fx, p.fy, r, 0, Math.PI * 2)
      ctx.fill()
      if (r > scale * .0035) {
        ctx.fillStyle = glint
        ctx.beginPath()
        ctx.arc(p.fx - .26 * r, p.fy - .29 * r, .23 * r, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    pulse = reduced ? 0 : Math.max(0, pulse - dt * .84)
    return pulse > 0 || moving
  }

  function render(now) {
    raf = 0
    if (!alive || !visible || !w || !h || doc.hidden) return
    const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60
    last = now
    if (!motion.matches) clock += dt * speed
    const moving = draw(dt, motion.matches)
    if (!motion.matches && (speed > 0 || moving)) invalidate()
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
