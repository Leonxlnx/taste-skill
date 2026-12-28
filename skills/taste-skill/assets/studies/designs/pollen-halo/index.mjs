export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'pollen-halo'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Moving pollen. Use arrows to disturb the current and press Enter to scatter the grains.')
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
  const first = doc.createElement('span')
  const second = doc.createElement('span')
  first.textContent = options.lead || 'What the wind'
  second.textContent = options.close || 'carries'
  title.append(first, second)
  stage.append(title)
  const ink = options.ink || '#fff9df'
  const dark = options.hills || '#142f2c'
  const light = options.sky || '#738e78'
  const sun = options.sun || '#ffc94c'
  const dust = options.dust || '#e78c3b'
  stage.style.color = ink
  stage.style.backgroundColor = dark
  const density = Math.round(number(options.particles, 4200, 900, 7200))
  const force = number(options.force, 1, .2, 2)
  const scene = doc.createElement('canvas')
  const g = scene.getContext('2d')
  let px = .5, py = .42, gust = 0, scale, floor, wash
  let seed = 90741
  const noise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  const matter = Array.from({ length: density }, (_, i) => {
    const angle = noise() * Math.PI * 2
    const spread = noise() ** 2.4 * (i % 13 ? .24 : .94)
    return {
      angle, spread, phase: noise() * Math.PI * 2, velocity: .32 + .3 * noise(),
      size: .45 + 1.8 * noise(), x: 0, y: 0, dx: 0, dy: 0
    }
  })
  function layout() {
    scale = Math.min(w * .29, h * .168)
    floor = h * .56
    scene.width = canvas.width
    scene.height = Math.ceil(dpr * (floor + 4))
    const sky = g.createLinearGradient(0, 0, 0, scene.height)
    sky.addColorStop(0, light)
    sky.addColorStop(.72, sun)
    sky.addColorStop(1, dark)
    g.fillStyle = sky
    g.fillRect(0, 0, scene.width, scene.height)
    if (photo.naturalWidth) {
      const k = Math.max(scene.width / photo.naturalWidth, scene.height / photo.naturalHeight)
      const width = photo.naturalWidth * k, height = photo.naturalHeight * k
      g.globalAlpha = .68
      g.drawImage(photo, (scene.width - width) / 2, (scene.height - height) / 2, width, height)
      g.globalAlpha = 1
    }
    g.fillStyle = dark
    g.globalAlpha = .48
    g.fillRect(0, 0, scene.width, scene.height)
    g.globalAlpha = 1
    wash = ctx.createLinearGradient(0, floor, 0, h)
    wash.addColorStop(0, 'transparent')
    wash.addColorStop(.81, dark)
  }
  function press() { gust = 1 }
  function draw(dt, reduced) {
    const ease = reduced ? 1 : 1 - Math.exp(-dt * 6)
    const tx = pointer.inside ? pointer.x : .5
    const ty = pointer.inside ? pointer.y : .42
    px += (tx - px) * ease
    py += (ty - py) * ease
    const cx = w * (.5 + .13 * (px - .5))
    const cy = h * (.35 + .07 * (py - .4))
    const drift = Math.sin(clock * .41) * .43 + (px - .5) * 2.55
    const az = Math.cos(drift), bz = Math.sin(drift)
    const yaw = .46 * clock + (py - .5) * .68
    const ca = Math.cos(yaw), sa = Math.sin(yaw)
    const expansion = (.87 * gust + .59 * Number(pointer.down)) * force
    ctx.fillStyle = dark
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(scene, 0, 0, w, floor)
    ctx.save()
    ctx.translate(0, 2 * floor)
    ctx.scale(1, -1)
    ctx.globalAlpha = .37
    ctx.drawImage(scene, 0, 0, w, floor)
    ctx.restore()
    ctx.fillStyle = wash
    ctx.fillRect(0, floor, w, h - floor)
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 1.66)
    glow.addColorStop(0, sun)
    glow.addColorStop(.43, dust)
    glow.addColorStop(1, 'transparent')
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = .21
    ctx.fillStyle = glow
    ctx.fillRect(cx - scale * 1.7, cy - scale * 1.7, scale * 3.4, scale * 3.4)
    const k = scale / 142
    let moving = false
    for (let i = 0; i < matter.length; i++) {
      const p = matter[i]
      const t = p.angle + clock * p.velocity
      const radius = .72 + .26 * Math.cos(3 * t + .4 * clock) + p.spread * Math.cos(p.phase)
      const a = radius * Math.cos(t), b = .92 * radius * Math.sin(t)
      const c = .51 * Math.sin(3 * t) + p.spread * Math.sin(p.phase)
      const rx = a * ca - b * sa, ry = b * ca + a * sa
      const x = rx * az + c * bz, z = c * az - rx * bz
      const u = cx + x * scale, v = cy + ry * scale
      const dx = (u - px * w) / scale, dy = (v - py * h) / scale
      const around = Math.exp(-2.2 * (dx * dx + dy * dy))
      const turn = p.phase + clock * .77
      const mx = (around * (dx * .75 - dy * .4) + expansion * (.42 * Math.cos(turn) + .47 * x)) * scale
      const my = (around * (dy * .75 + dx * .4) + expansion * (.46 * Math.sin(turn) + .47 * ry)) * scale
      p.dx += (mx - p.dx) * ease
      p.dy += (my - p.dy) * ease
      if (Math.abs(mx - p.dx) + Math.abs(my - p.dy) > .3) moving = true
      p.x = u + p.dx
      p.y = v + p.dy
      const size = Math.max(.68, k * p.size * (1.13 + .36 * z))
      ctx.globalAlpha = clamp(.43 + .26 * z + .08 * Math.sin(t * 3), .13, .86)
      ctx.fillStyle = i % 4 ? sun : dust
      ctx.fillRect(p.x, p.y, size, size)
      if (i % 3 === 0) {
        ctx.globalAlpha *= .23
        ctx.fillRect(p.x + Math.sin(.36 * p.y + clock * 1.5) * 4, floor + (floor - p.y) * .69, size * 2.6, size * .72)
      }
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    gust = reduced ? 0 : gust * Math.exp(-dt * 1.95)
    return moving || gust > .001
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
