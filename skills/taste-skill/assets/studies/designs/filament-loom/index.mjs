export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'filament-loom'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Symmetric drawing canvas. Hold Space and use the arrow keys to draw a pair of trails.')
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

  const title = doc.createElement('h2')
  const hint = doc.createElement('p')
  const caption = doc.createElement('div')
  title.textContent = options.title || 'Crossings'
  hint.textContent = options.prompt || 'Drag to weave a line.'
  caption.append(title, hint)
  stage.append(caption)
  const paper = options.paper || '#f8f2e7'
  const colors = [options.warm || '#bd3b1b', options.cool || '#302178']
  const count = Math.round(number(options.strands, 46, 10, 90))
  const tension = number(options.tension, 1, .3, 2.4)
  const drawing = doc.createElement('canvas')
  const g = drawing.getContext('2d')
  const threads = Array.from({ length: count }, (_, i) => ({
    k: i / count, phase: i * 2.37, x: 0, y: 0, vx: 0, vy: 0, lastX: 0, lastY: 0
  }))
  let scale, started = false, tail = 0, generation = 0, span = 0
  let targetX = 0, targetY = 0
  stage.style.backgroundColor = paper
  stage.style.color = colors[1]

  function layout() {
    const snapshot = doc.createElement('canvas')
    snapshot.width = drawing.width
    snapshot.height = drawing.height
    snapshot.getContext('2d').drawImage(drawing, 0, 0)
    drawing.width = canvas.width
    drawing.height = canvas.height
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    scale = Math.min(w, h)
    if (started) g.drawImage(snapshot, 0, 0, w, h)
    else opening()
  }

  // The resting figure uses the same axis and ink weights as a live pass.
  function opening() {
    const cx = w * .5, cy = h * .53, radius = scale * .24
    g.lineWidth = Math.max(.45, scale / 1180)
    for (const sign of [-1, 1]) {
      for (let i = 0; i < count; i++) {
        const k = i / count
        g.strokeStyle = colors[(i + (sign > 0 ? 1 : 0)) % 2]
        g.globalAlpha = .14 + .26 * k
        g.beginPath()
        for (let a = 0; a <= 260; a++) {
          const angle = a * Math.PI / 130
          const reach = 1 + .26 * Math.cos(5 * angle + .9 * k) + .09 * Math.sin(9 * angle)
          const x = Math.sin(angle + .18 * k) * reach * (.75 + .41 * k)
          const y = Math.cos(angle) * (.54 + k * .2) + .3 * Math.sin(angle * 3 + .82 * k)
          g.lineTo(cx + sign * radius * x, cy + radius * y)
        }
        g.stroke()
      }
    }
    g.globalAlpha = 1
  }

  function press() {
    generation++
    if (!started) {
      started = true
      g.clearRect(0, 0, w, h)
      caption.hidden = true
    } else {
      g.save()
      g.globalCompositeOperation = 'destination-out'
      g.globalAlpha = .18
      g.fillRect(0, 0, w, h)
      g.restore()
    }
    targetX = pointer.x * w
    targetY = pointer.y * h
    span = 0
    for (const thread of threads) {
      const radius = scale * (.008 + thread.k * .04)
      thread.x = thread.lastX = targetX + Math.cos(thread.phase) * radius
      thread.y = thread.lastY = targetY + Math.sin(thread.phase) * radius
      thread.vx = thread.vy = 0
    }
    tail = 1
  }

  function trace(dt, direct) {
    const factor = Math.min(1.7, dt * 60)
    const dx = pointer.x * w - targetX, dy = pointer.y * h - targetY
    if (pointer.down) {
      targetX += dx
      targetY += dy
      span += Math.hypot(dx, dy) / scale
    }
    const time = clock * 4.7 + span * 3
    const spread = scale * .043 * tail
    g.lineWidth = Math.max(.58, scale * .0011)
    g.lineCap = 'round'
    g.globalAlpha = direct ? .37 : .23 * tail
    for (const thread of threads) {
      const angle = time + thread.phase
      const radius = spread * (.15 + thread.k) * (.65 + .35 * Math.cos(.57 * angle))
      const tx = targetX + radius * Math.sin(angle)
      const ty = targetY + radius * Math.cos(angle * 1.18)
      const pull = (.046 + .12 * thread.k) * tension
      const friction = Math.pow(.79 - .1 * thread.k, factor)
      thread.vx = (thread.vx + (tx - thread.x) * pull * factor) * friction
      thread.vy = (thread.vy + (ty - thread.y) * pull * factor) * friction
      const x = direct ? tx : thread.x + thread.vx * factor
      const y = direct ? ty : thread.y + thread.vy * factor
      for (let side = 0; side < 2; side++) {
        const flip = a => side ? w - a : a
        g.strokeStyle = colors[(generation + side) % 2]
        g.beginPath()
        g.moveTo(flip(thread.lastX), thread.lastY)
        g.quadraticCurveTo(flip(thread.x), thread.y, flip((thread.x + x) / 2), (thread.y + y) / 2)
        g.stroke()
      }
      thread.lastX = (thread.x + x) / 2
      thread.lastY = (thread.y + y) / 2
      thread.x = x
      thread.y = y
    }
    g.globalAlpha = 1
  }

  function draw(dt, reduced) {
    if (started && (pointer.down || tail > .01)) {
      if (pointer.down) tail = 1
      else tail = reduced ? 0 : tail * Math.exp(-dt * 4.2)
      trace(dt * Math.max(speed, .1), reduced || !speed)
    }
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(drawing, 0, 0, w, h)
    return pointer.down || tail > .01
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
