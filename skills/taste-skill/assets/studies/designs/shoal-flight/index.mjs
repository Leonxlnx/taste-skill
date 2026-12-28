export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'shoal-flight'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Moving shoal. Steer with the arrow keys and press Enter to scatter the fish.')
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
  const caption = doc.createElement('p')
  const block = doc.createElement('div')
  title.textContent = options.title || 'In formation'
  caption.textContent = options.caption || 'How a shoal turns together.'
  block.append(title, caption)
  stage.append(block)
  const water = options.water || '#e6eedf'
  const depth = options.depth || '#c7e4dc'
  const blue = options.blue || '#164b96'
  const back = options.back || '#122d56'
  const light = options.light || '#feffea'
  const fin = options.fin || '#258d91'
  stage.style.color = options.ink || '#102e4c'
  const count = Math.round(number(options.population, 620, 100, 1200))
  const turnRate = number(options.response, 1, .2, 2)
  let seed = 15571
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  const shoal = Array.from({ length: count }, () => {
    const phase = random() * Math.PI * 2
    const spread = random() ** 2.5
    return {
      phase, shift: random() * 6.28, speed: .57 + .27 * random(),
      orbit: .52 + random() * .57 + spread * .68,
      altitude: (random() - .5) * (.35 + 1.8 * spread),
      scale: .52 + .7 * random() + .52 * spread, hue: random(),
      dx: 0, dy: 0, px: 0, py: 0, heading: 0, z: 0
    }
  })
  let cx = .66, cy = .49, scale = 1, tint, painting
  let pulse = 0, pulseX = .5, pulseY = .5

  function layout() {
    scale = Math.min(w * .77, h)
    tint = ctx.createLinearGradient(0, 0, .66 * w, h)
    tint.addColorStop(0, water)
    tint.addColorStop(1, depth)
    painting = ctx.createLinearGradient(0, 0, 0, h)
    painting.addColorStop(0, 'rgba(255,255,255,.32)')
    painting.addColorStop(1, 'rgba(255,255,255,0)')
  }

  function press() {
    pulse = 1
    pulseX = pointer.x
    pulseY = pointer.y
  }

  // Body and tail bend independently. One change of direction exposes
  // the silver facet, while the near side of the school casts dark fins.
  function fish(x, y, angle, size, flap, tilt, hue) {
    const a = Math.cos(angle) * size, b = Math.sin(angle) * size
    ctx.setTransform(dpr * a, dpr * b, -dpr * b, dpr * a, x * dpr, y * dpr)
    const belly = .22 + .24 * tilt
    ctx.fillStyle = hue > .73 ? fin : back
    ctx.beginPath()
    ctx.moveTo(-.41, 0)
    ctx.lineTo(-.96, flap - .31)
    ctx.lineTo(-.89, flap + .29)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = tilt > .66 ? light : hue > .58 ? fin : blue
    ctx.beginPath()
    ctx.moveTo(-.63, flap * .21)
    ctx.lineTo(.18, -belly)
    ctx.lineTo(1, 0)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = tilt > .64 ? blue : back
    ctx.beginPath()
    ctx.moveTo(-.63, flap * .21)
    ctx.lineTo(.25, belly * .76)
    ctx.lineTo(1, 0)
    ctx.closePath()
    ctx.fill()
  }

  let first = true
  function draw(dt, reduced) {
    const portrait = h > w
    const steer = reduced ? 1 : 1 - Math.exp(-dt * 3.5 * turnRate)
    const tx = pointer.inside ? pointer.x : (portrait ? .62 : .685) + .038 * Math.sin(clock * .41)
    const ty = pointer.inside ? pointer.y : (portrait ? .65 : .47) + .045 * Math.cos(clock * .59)
    cx += (tx - cx) * steer
    cy += (ty - cy) * steer
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = tint
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = painting
    ctx.fillRect(0, 0, w, h)
    for (const body of shoal) {
      const t = body.phase + clock * body.speed
      const radius = scale * body.orbit
      const u = Math.cos(t), v = Math.sin(t)
      const roll = Math.cos(body.shift + .42 * clock)
      body.z = .76 * v + .24 * roll
      const space = 1 / (1.25 - .45 * body.z)
      const ax = radius * (.39 * u + .068 * Math.sin(2.5 * t + body.shift))
      const ay = radius * (.175 * Math.sin(2 * t) + .28 * body.altitude + .11 * roll)
      const turn = -.43 + .19 * Math.cos(clock * .28) + (cy - .5) * .75
      const targetX = cx * w + (ax * Math.cos(turn) - ay * Math.sin(turn)) * space
      const targetY = cy * h + (ax * Math.sin(turn) + ay * Math.cos(turn)) * space
      const mix = first || reduced ? 1 : 1 - Math.exp(-dt * (3.4 + 3 * body.hue))
      const x = body.px + (targetX - body.px) * mix
      const y = body.py + (targetY - body.py) * mix
      const dx = x - pulseX * w, dy = y - pulseY * h
      const burst = Math.max(0, 1 - Math.hypot(dx, dy) / (.63 * scale)) * pulse
      body.dx = dx * burst * 2.6
      body.dy = dy * burst * 2.6
      if (first || reduced) body.heading = Math.atan2(.35 * Math.cos(2 * t), -.39 * v) + turn
      else if (Math.abs(x - body.px) + Math.abs(y - body.py) > .01) {
        const target = Math.atan2(y - body.py + body.dy * .035, x - body.px + body.dx * .035)
        const delta = target - body.heading
        body.heading += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-dt * 8))
      }
      body.px = x
      body.py = y
    }
    first = false
    shoal.sort((a, b) => a.z - b.z)
    for (const body of shoal) {
      const x = body.px + body.dx, y = body.py + body.dy
      if (x < -40 || y < -40 || x > w + 40 || y > h + 40) continue
      const z = .5 + body.z * .5
      const size = scale * .016 * body.scale * (.36 + 1.25 * z * z)
      const flap = .27 * Math.sin(clock * 10 + body.shift)
      const tilt = .5 + .5 * Math.sin(body.phase * 4 + clock * 2.5)
      const margin = portrait ? Math.abs(y / h - .25) : Math.max(x / w - .32, Math.abs(y / h - .5) - .08)
      ctx.globalAlpha = (.54 + .46 * z) * (.13 + .87 * clamp(margin * 7))
      fish(x, y, body.heading, size, flap, tilt, body.hue)
    }
    ctx.globalAlpha = 1
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    pulse = reduced ? 0 : pulse * Math.exp(-dt * 1.9)
    return pulse > .001 || Math.abs(tx - cx) + Math.abs(ty - cy) > .001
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
