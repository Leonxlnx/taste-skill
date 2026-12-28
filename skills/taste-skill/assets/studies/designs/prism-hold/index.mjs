export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'prism-hold'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Crystal. Hold Space to open the moving kaleidoscope, then release to close it.')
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

  const title = doc.createElement('h2')
  const hint = doc.createElement('p')
  title.textContent = options.title || 'Copper after dark'
  hint.textContent = options.prompt || 'Press and hold'
  stage.append(title, hint)
  const background = options.background || '#181426'
  const ink = options.ink || '#ffeccf'
  const metal = options.metal || '#c5784d'
  const shine = options.shine || '#ffd299'
  const duration = number(options.holdTime, .87, .22, 3)
  const divisions = Math.round(number(options.reflections, 10, 4, 18) / 2) * 2
  stage.style.backgroundColor = background
  stage.style.color = ink
  const texture = doc.createElement('canvas')
  texture.width = texture.height = 740
  const g = texture.getContext('2d')
  let px = .5, py = .5, power = 0, progress = 0, rotation = 0
  function layout() {
    g.fillStyle = background
    g.fillRect(0, 0, 740, 740)
    if (photo.naturalWidth) {
      const crop = Math.min(photo.naturalWidth, photo.naturalHeight)
      g.filter = 'brightness(210%) contrast(108%)'
      g.drawImage(photo, (photo.naturalWidth - crop) / 2, (photo.naturalHeight - crop) / 2, crop, crop, 0, 0, 740, 740)
      g.filter = 'none'
    }
    g.globalCompositeOperation = 'screen'
    for (let i = 0; i < 7; i++) {
      const x = 70 + 84 * i, y = 316 + 123 * Math.sin(i * 2.4)
      const ring = g.createRadialGradient(x, y, 0, x, y, 46 + i * 18)
      ring.addColorStop(0, 'transparent')
      ring.addColorStop(.64, metal)
      ring.addColorStop(.74, shine)
      ring.addColorStop(.85, background)
      ring.addColorStop(1, 'transparent')
      g.globalAlpha = .39
      g.fillStyle = ring
      g.fillRect(0, 0, 740, 740)
    }
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
  }

  function press() { rotation += .29 }
  function crystal(turn, tilt, radius) {
    const rings = [[-1.1, .02], [-.53, .58], [-.13, .77], [.54, .71], [.84, .39], [.99, .01]]
    const rows = rings.map(([y, r], row) => Array.from({ length: 10 }, (_, i) => {
      const a = i * Math.PI / 5 + turn + row * .25
      const rr = r * (1 + .11 * Math.sin(i * 9.3 + row))
      const z = rr * Math.sin(a)
      const h = y + .05 * Math.cos(7.7 * i + row)
      return [rr * Math.cos(a), h * Math.cos(tilt) - z * Math.sin(tilt), h * Math.sin(tilt) + z * Math.cos(tilt)]
    }))
    const faces = []
    for (let k = 1; k < rows.length; k++) {
      const a = rows[k - 1], b = rows[k]
      for (let i = 0; i < 10; i++) {
        const j = (i + 1) % 10
        faces.push([a[i], b[i], a[j]], [b[j], a[j], b[i]])
      }
    }
    const depth = f => f[0][2] + f[1][2] + f[2][2]
    faces.sort((a, b) => depth(a) - depth(b))
    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.scale(radius, radius)
    for (const [a, b, c] of faces) {
      const u = b.map((v, k) => v - a[k]), v = c.map((q, k) => q - a[k])
      const nx = u[1] * v[2] - u[2] * v[1]
      const ny = u[2] * v[0] - u[0] * v[2]
      const nz = u[0] * v[1] - u[1] * v[0]
      const f = Math.max(.001, Math.hypot(nx, ny, nz))
      const incidence = Math.abs((-.62 * nx - .49 * ny + .62 * nz) / f)
      const glow = Math.abs(Math.sin(8.7 * nx / f - 2 * ny / f))
      const gradient = ctx.createLinearGradient(a[0], a[1], c[0], c[1])
      gradient.addColorStop(0, incidence > .85 ? shine : metal)
      gradient.addColorStop(.73, glow > .96 ? shine : background)
      gradient.addColorStop(1, incidence > .48 ? metal : background)
      ctx.beginPath()
      ctx.moveTo(a[0], a[1])
      ctx.lineTo(b[0], b[1])
      ctx.lineTo(c[0], c[1])
      ctx.closePath()
      ctx.fillStyle = background
      ctx.fill()
      ctx.fillStyle = gradient
      ctx.globalAlpha = .12 + .86 * incidence ** 4
      ctx.fill()
      ctx.globalAlpha = 1
    }
    ctx.restore()
  }

  function kaleidoscope(radius) {
    const wedge = 2 * Math.PI / divisions
    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, Math.PI * 2)
    ctx.clip()
    ctx.rotate(rotation + clock * .067)
    ctx.fillStyle = background
    ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius)
    const size = Math.hypot(w, h) * .75
    for (let i = 0; i < divisions; i++) {
      ctx.save()
      ctx.rotate(wedge * (i + .5))
      ctx.scale(1, i % 2 ? -1 : 1)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, size, -.5 * wedge - .001, .5 * wedge + .001)
      ctx.closePath()
      ctx.clip()
      ctx.translate(.37 * size, 0)
      ctx.rotate((px - .5) * 1.24 + clock * .13)
      ctx.drawImage(texture, size * (-.68 + .14 * Math.sin(clock * .6)), -size * (.44 + .32 * py), size * 1.32, size * 1.32)
      ctx.restore()
    }
    ctx.restore()
  }

  function draw(dt, reduced) {
    const ease = reduced ? 1 : 1 - Math.exp(-dt * 8)
    px += (pointer.x - px) * ease
    py += (pointer.y - py) * ease
    if (pointer.down) progress = reduced ? 1 : Math.min(1, progress + dt / duration)
    else progress = 0
    const to = progress >= 1 ? 1 : 0
    power += (to - power) * (reduced ? 1 : 1 - Math.exp(-dt * 10))
    const radius = Math.min(w * .47, h * .274)
    ctx.fillStyle = background
    ctx.fillRect(0, 0, w, h)
    if (power < .985) crystal(clock * .31 + px * 2.6 + progress * .65, .25 + (py - .5) * .93, radius * (1 + .19 * progress))
    if (power > .004) kaleidoscope(power * Math.hypot(w, h) * .56)
    if (progress && progress < 1) {
      ctx.fillStyle = shine
      const length = Math.min(.38 * w, .4 * h) * progress
      ctx.fillRect((w - length) / 2, .92 * h, length, 2)
    }
    title.style.opacity = String(clamp(1 - power * 3 - progress * .29))
    hint.style.opacity = String(1 - progress)
    return pointer.down || power > .004 || Math.abs(px - pointer.x) + Math.abs(py - pointer.y) > .001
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
