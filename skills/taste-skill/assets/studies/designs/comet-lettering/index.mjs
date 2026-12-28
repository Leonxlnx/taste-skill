export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'comet-lettering'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Moving comet. Aim with the arrow keys and press Space to widen the trail.')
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

  const poster = doc.createElement('div')
  const title = doc.createElement('h2')
  const echo = doc.createElement('span')
  const caption = doc.createElement('p')
  const lines = Array.isArray(options.lines) && options.lines.length ? options.lines.slice(0, 4) : ['WILD', 'IN', 'BLOOM']
  for (const line of lines) {
    const row = doc.createElement('span')
    row.textContent = line
    title.append(row)
  }
  caption.textContent = options.caption || 'A seasonal guide to flowering meadows.'
  echo.textContent = options.echo || 'BLOOM'
  echo.setAttribute('aria-hidden', 'true')
  poster.append(echo, title, caption)
  stage.prepend(poster)
  stage.style.backgroundColor = options.paper || '#123d33'
  stage.style.color = options.ink || '#fff5ce'
  const head = options.head || '#f7ec54'
  const middle = options.middle || '#fc773c'
  const tail = options.tail || '#e7469c'
  const length = Math.round(number(options.length, 32, 12, 72))
  const radius = number(options.radius, .019, .008, .06)
  const points = Array.from({ length }, (_, i) => ({ x: .66 - .011 * i, y: .43 + .09 * Math.sin(i / 10) }))
  let surge = 0, headSize = 1, awake = false, previousX = .5, previousY = .5
  const bar = doc.createElement('canvas')
  bar.width = length
  bar.height = 1
  const swatch = bar.getContext('2d')
  const mix = swatch.createLinearGradient(0, 0, length, 0)
  mix.addColorStop(0, head)
  mix.addColorStop(.4, middle)
  mix.addColorStop(1, tail)
  swatch.fillStyle = mix
  swatch.fillRect(0, 0, length, 1)
  const data = swatch.getImageData(0, 0, length, 1).data
  const colors = points.map((_, i) => 'rgb(' + data.slice(i * 4, i * 4 + 3).join(',') + ')')

  function layout() {
    headSize = Math.max(4, Math.min(w, h) * radius)
    title.style.fontSize = ''
    const size = parseFloat(win.getComputedStyle(title).fontSize)
    const width = Math.max(...Array.from(title.children, span => span.scrollWidth))
    const fit = Math.min(1, .84 * w / width, .59 * h / title.scrollHeight)
    if (fit < 1) title.style.fontSize = fit * size + 'px'
  }
  doc.fonts.load('900 110px "Inter Tight"').then(() => { if (alive && w && h) layout() }, () => {})
  function press() { surge = 1 }

  function draw(dt, reduced) {
    const dx = pointer.x - previousX, dy = pointer.y - previousY
    if (pointer.inside && (dx || dy || pointer.down)) awake = true
    const x = awake ? pointer.x : .68 + .129 * Math.sin(clock * .69)
    const y = awake ? pointer.y : .48 - .17 * Math.cos(clock * 1.37)
    const step = reduced || !speed ? 1 : 1 - Math.exp(-dt * speed * 24)
    const r = headSize * (1 + .83 * surge + .44 * Number(pointer.down))
    let moving = false
    for (let i = points.length - 1; i >= 0; i--) {
      const p = points[i]
      const tx = i ? points[i - 1].x : x
      const ty = i ? points[i - 1].y : y
      if (reduced) {
        p.x = x - (awake ? dx : .19) * (i / length)
        p.y = y - (awake ? dy * (i / length) : -.12 * Math.sin(1.7 * i / length))
      } else {
        p.x += (tx - p.x) * (i ? Math.max(step, .75) : step)
        p.y += (ty - p.y) * (i ? Math.max(step, .75) : step)
        if (Math.abs(tx - p.x) + Math.abs(ty - p.y) > .0005) moving = true
      }
    }
    previousX = pointer.x
    previousY = pointer.y
    ctx.clearRect(0, 0, w, h)
    for (let i = length - 1; i >= 0; i--) {
      const p = points[i]
      const force = 1 - i / length
      ctx.globalAlpha = Math.pow(force, .62)
      ctx.fillStyle = colors[i]
      ctx.beginPath()
      ctx.arc(p.x * w, p.y * h, r * (.13 + .77 * force), 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    const px = points[0].x * w, py = points[0].y * h
    const tip = ctx.createRadialGradient(px - .17 * r, py + .16 * r, 0, px, py, r)
    tip.addColorStop(0, head)
    tip.addColorStop(.56, middle)
    tip.addColorStop(1, tail)
    ctx.fillStyle = tip
    ctx.beginPath()
    ctx.arc(px, py, r, 0, Math.PI * 2)
    ctx.fill()
    surge = reduced ? 0 : surge * Math.exp(-dt * 3)
    return moving || surge > .001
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
