export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'strata-tower'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Clay tower. Use arrows to lift nearby segments, press Space to separate them, and Page Down to settle.')
  const canvas = doc.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const track = doc.createElement('div')
  const frame = doc.createElement('div')
  track.append(frame)
  frame.append(canvas)
  stage.append(track)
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
  const prompt = doc.createElement('p')
  title.textContent = options.title || 'Wind forms'
  prompt.textContent = options.prompt || 'Scroll to settle'
  frame.append(title, prompt)
  const clay = options.clay || '#d8844d'
  const earth = options.earth || '#603324'
  const glint = options.glint || '#ffe1a0'
  const light = options.light || '#fff8d5'
  const ink = options.ink || '#fff9df'
  stage.style.color = ink
  const layers = Math.round(number(options.layers, 7, 4, 10))
  const parts = Math.round(number(options.segments, 13, 8, 19))
  const height = 2.45 / layers
  const gap = number(options.gap, 1, .2, 1.65)
  const backdrop = doc.createElement('canvas')
  const g = backdrop.getContext('2d')
  const grain = doc.createElement('canvas')
  grain.width = grain.height = 96
  const speckle = grain.getContext('2d')
  const roughness = speckle.createImageData(96, 96)
  let seed = 1551
  for (let i = 0; i < roughness.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const tone = seed >>> 24
    roughness.data[i] = roughness.data[i + 1] = roughness.data[i + 2] = tone
    roughness.data[i + 3] = 28
  }
  speckle.putImageData(roughness, 0, 0)
  const surfaceGrain = ctx.createPattern(grain, 'repeat')
  let px = .5, py = .48, pulse = 0, retreat = 0
  let radius, cx, cy, orientation, pitch
  const pieces = []
  for (let row = 0; row < layers; row++) {
    for (let i = 0; i < parts; i++) {
      pieces.push({
        row, i, theta: 2 * Math.PI * (i + .5 * (row % 2)) / parts,
        phase: 2.39 * i + .71 * row, open: 0
      })
    }
  }

  function layout() {
    backdrop.width = canvas.width
    backdrop.height = canvas.height
    const sky = g.createLinearGradient(0, 0, 0, backdrop.height)
    sky.addColorStop(0, earth)
    sky.addColorStop(.42, clay)
    sky.addColorStop(1, glint)
    g.fillStyle = sky
    g.fillRect(0, 0, backdrop.width, backdrop.height)
    if (photo.naturalWidth) {
      const k = Math.max(backdrop.width / photo.naturalWidth, backdrop.height / photo.naturalHeight)
      const width = photo.naturalWidth * k, height = photo.naturalHeight * k
      g.drawImage(photo, (backdrop.width - width) / 2, (backdrop.height - height) / 2, width, height)
    }
    g.fillStyle = earth
    g.globalAlpha = .14
    g.fillRect(0, 0, backdrop.width, backdrop.height)
    g.globalAlpha = 1
  }
  function press() { pulse = 1 }
  listen(stage, 'scroll', () => {
    retreat = stage.scrollTop / Math.max(1, stage.scrollHeight - stage.clientHeight)
    invalidate()
  })

  function project(x, y, z) {
    const d = z * Math.cos(pitch) + y * Math.sin(pitch)
    const u = radius * 9 / (9 - d)
    return [cx + x * u, cy - (y * Math.cos(pitch) - z * Math.sin(pitch)) * u, d]
  }

  function draw(dt, reduced) {
    const ease = reduced ? 1 : 1 - Math.exp(-dt * 7.5)
    const tx = pointer.inside ? pointer.x : .54 + .15 * Math.cos(.57 * clock)
    const ty = pointer.inside ? pointer.y : .48 + .12 * Math.sin(.47 * clock)
    px += (tx - px) * ease
    py += (ty - py) * ease
    cx = w * (.5 - .018 * (px - .5))
    radius = Math.min(w * .25, h * .194) * (1 - .27 * retreat)
    cy = h * (.78 + .038 * retreat) - radius * 1.31
    orientation = .29 * (px - .5) + .065 * clock + .96 * retreat
    pitch = .18 + .16 * retreat + .12 * (.5 - py)
    const off = 1.07 - .07 * retreat
    ctx.drawImage(backdrop, (1 - off) * w * .5, (1 - off) * h * .5, off * w, off * h)
    ctx.save()
    ctx.translate(cx + radius * .21, cy + radius * 1.34)
    ctx.scale(1.52, .33)
    const cast = ctx.createRadialGradient(0, 0, .3 * radius, 0, 0, 1.38 * radius)
    cast.addColorStop(0, 'rgba(40,18,8,.95)')
    cast.addColorStop(1, 'rgba(40,18,8,0)')
    ctx.fillStyle = cast
    ctx.fillRect(-radius * 1.4, -radius * 1.4, radius * 2.8, radius * 2.8)
    ctx.restore()
    const halo = ctx.createRadialGradient(cx, cy, .05 * radius, cx, cy, 1.53 * radius)
    halo.addColorStop(0, light)
    halo.addColorStop(.52, glint)
    halo.addColorStop(1, 'rgba(255,182,89,0)')
    ctx.fillStyle = halo
    ctx.globalAlpha = .86 * (1 - retreat)
    ctx.fillRect(cx - 1.55 * radius, cy - 1.55 * radius, 3.1 * radius, 3.1 * radius)
    ctx.globalAlpha = 1
    const faces = []
    function surface(points, tone, shade, row) {
      const a = points[0], b = points[1], c = points[2]
      const facing = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
      if (facing >= 0) return
      const depth = points.reduce((v, p) => v + p[2], 0) / points.length
      faces.push({points,tone,shade,depth,row})
    }
    let moving = false
    for (const piece of pieces) {
      const k = piece.row / (layers - 1)
      const angle = piece.theta + orientation + .04 * Math.sin(piece.row * .82)
      const shell = 1.24 - .31 * k + .14 * Math.sin(k * 5 + .31)
      const centerY = (piece.row + .5 - layers / 2) * height
      const home = project(shell * Math.sin(angle), centerY, shell * Math.cos(angle))
      const dx = (home[0] - px * w) / radius, dy = (home[1] - py * h) / radius
      const local = Math.exp(-1.6 * (dx * dx + dy * dy))
      const separation = (1 - retreat) * (.075 + .051 * Math.sin(piece.phase + clock * .64)
        + local * (pointer.down ? .64 : .43) + pulse * .21) * gap
      piece.open += (separation - piece.open) * ease
      if (Math.abs(piece.open - separation) > .001) moving = true
      const turn = angle + piece.open * .14 * Math.sin(piece.phase)
      const offset = piece.open * (1 + .26 * k)
      const mid = centerY + piece.open * (.5 * Math.sin(piece.phase) + .36 * k)
      const half = .948 * Math.PI / parts
      const bottom = mid - height * .47, top = mid + height * .47
      const corner = (theta, y, r) => project(Math.sin(theta) * r + Math.sin(turn) * offset, y, Math.cos(theta) * r + Math.cos(turn) * offset)
      const out = shell, inner = shell - .29
      const a = corner(turn - half, top, out), b = corner(turn + half, top, out)
      const c = corner(turn + half, bottom, out), d = corner(turn - half, bottom, out)
      const e = corner(turn - half, top, inner), f = corner(turn + half, top, inner)
      const g = corner(turn + half, bottom, inner), j = corner(turn - half, bottom, inner)
      const shade = .39 + .47 * Math.sin(turn + .23) - .07 * Math.cos(piece.phase)
      surface([a,d,c,b], clay, shade, k)
      surface([e,f,g,j], glint, .36, k)
      surface([e,a,b,f], glint, .08, k)
      surface([j,g,c,d], earth, .19, k)
      surface([e,j,d,a], clay, .41, k)
      surface([b,c,g,f], clay, .68, k)
    }
    faces.sort((a, b) => a.depth - b.depth)
    ctx.lineWidth = Math.max(.5, .006 * radius)
    for (const face of faces) {
      const [a, b, c] = face.points
      const grad = ctx.createLinearGradient(a[0], a[1], c[0], c[1])
      grad.addColorStop(0, face.tone)
      grad.addColorStop(1, face.tone === earth ? earth : clay)
      ctx.beginPath()
      for (const p of face.points) ctx.lineTo(p[0], p[1])
      ctx.closePath()
      ctx.fillStyle = grad
      ctx.fill()
      ctx.fillStyle = earth
      ctx.globalAlpha = clamp(face.shade + .06 * (1 - face.row), 0, .83)
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.fillStyle = surfaceGrain
      ctx.fill()
      ctx.globalAlpha = .29
      ctx.strokeStyle = glint
      ctx.stroke()
      ctx.globalAlpha = 1
    }
    pulse = reduced ? 0 : pulse * Math.exp(-dt * 3)
    prompt.style.opacity = String(clamp(1 - 4 * retreat))
    return moving || pulse > .001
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
