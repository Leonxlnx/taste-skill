export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'folded-depth'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Angular light study. Aim with the arrow keys and press Enter to turn the stack.')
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

  const heading = doc.createElement('h2')
  const lines = Array.isArray(options.lines) && options.lines.length ? options.lines.slice(0, 4) : ['Colour', 'in', 'motion']
  for (const text of lines) {
    const part = doc.createElement('span')
    part.textContent = text
    heading.append(part)
  }
  const subtitle = doc.createElement('p')
  subtitle.textContent = options.subtitle || 'A study in light'
  stage.append(heading, subtitle)
  const background = options.background || '#301326'
  const middle = options.middle || '#b42730'
  const lit = options.lit || '#f55d2d'
  const shine = options.shine || '#ffd566'
  const ink = options.ink || '#fff5dd'
  const count = Math.round(number(options.layers, 23, 12, 38))
  stage.style.backgroundColor = background
  stage.style.color = ink
  let x = .5, y = .5, squeeze = 0, reversed = false, focus = 0

  function layout() {
    heading.style.fontSize = subtitle.style.fontSize = ''
    const scale = Math.min(1, .84 * w / heading.scrollWidth, .55 * h / heading.scrollHeight)
    if (scale < 1) heading.style.fontSize = scale * parseFloat(win.getComputedStyle(heading).fontSize) + 'px'
    if (subtitle.scrollWidth > .9 * w) subtitle.style.fontSize = .9 * w / subtitle.scrollWidth * parseFloat(win.getComputedStyle(subtitle).fontSize) + 'px'
  }
  doc.fonts.load('780 100px "Inter Tight"').then(() => { if (alive && w && h) layout() }, () => {})
  function press() { reversed = !reversed }

  function draw(dt, reduced) {
    const ease = reduced ? 1 : 1 - Math.exp(-dt * 5.2)
    const tx = pointer.inside ? pointer.x : .51 + .14 * Math.sin(.47 * clock)
    const ty = pointer.inside ? pointer.y : .49 - .16 * Math.cos(.27 * clock)
    x += (tx - x) * ease
    y += (ty - y) * ease
    squeeze += (Number(pointer.down) - squeeze) * ease
    focus += (Number(reversed) - focus) * ease
    ctx.fillStyle = background
    ctx.fillRect(0, 0, w, h)
    const length = Math.max(w, h)
    const centerX = w * (.72 + (x - .5) * .46)
    const centerY = h * (.68 + (y - .5) * .65)
    const start = -.54 + (x - .5) * .62 + .19 * focus
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1)
      const size = length * (.8 * (1 - t) ** 2 + .086) * (1 - .27 * squeeze)
      const angle = start + t * (1.85 + .75 * (y - .5) + .43 * focus)
      const ox = centerX + length * (.33 - .53 * t) + .04 * length * Math.cos(5.2 * t + .33 * clock)
      const oy = centerY + length * (-.7 + 1.07 * t - .27 * t * t)
      ctx.save()
      ctx.translate(ox, oy)
      ctx.rotate(angle)
      const diagonal = ctx.createLinearGradient(-size, 0, 0, size)
      diagonal.addColorStop(0, background)
      diagonal.addColorStop(.24, middle)
      diagonal.addColorStop(.55, lit)
      diagonal.addColorStop(.79, middle)
      diagonal.addColorStop(1, background)
      ctx.fillStyle = diagonal
      ctx.fillRect(-size, 0, size, size)
      const beam = ctx.createRadialGradient(-.08 * size, .11 * size, 0, -.08 * size, .11 * size, .83 * size)
      beam.addColorStop(0, shine)
      beam.addColorStop(.56, lit)
      beam.addColorStop(1, 'transparent')
      ctx.globalAlpha = .68 + .23 * Math.cos(7 * t + .42 * clock)
      ctx.fillStyle = beam
      ctx.fillRect(-size, 0, size, size)
      ctx.restore()
    }
    // Fade the far wall behind the fixed two-part title.
    const shade = ctx.createLinearGradient(0, 0, w * .68, h * .5)
    shade.addColorStop(0, background)
    shade.addColorStop(.95, 'transparent')
    ctx.globalAlpha = .76
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, w, h)
    ctx.globalAlpha = 1
    return Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(Number(pointer.down) - squeeze) + Math.abs(Number(reversed) - focus) > .001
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
