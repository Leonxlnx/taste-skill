export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'mosaic-bloom'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Mosaic bloom')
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

  const paper = options.paper || '#f7eede'
  const photo = doc.createElement('img')
  const colors = doc.createElement('canvas')
  const sample = colors.getContext('2d', { willReadFrequently: true })
  const resolution = 256
  colors.width = colors.height = resolution
  const maxLevel = Math.round(number(options.detail, 6, 4, 7))
  const startLevel = Math.round(number(options.opening, 3, 0, maxLevel - 1))
  const margin = number(options.scale, .76, .35, .97)
  let leaves = [], rgb, side, ox, oy, previousX = -2, previousY = -2, force = false
  let ready = false
  stage.style.backgroundColor = paper
  stage.setAttribute('aria-label', (options.alt || 'Flower mosaic') + '. Move to divide the cells. Press Enter to open a larger patch. Escape resets the pattern.')

  function asset(value) {
    if (!value || typeof value !== 'string') return ''
    if (/^data:image\/(?:png|jpeg|webp|avif);base64,[A-Za-z0-9+/]+=*$/.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (url.username || url.password) return ''
      if (url.protocol === 'blob:' && url.origin === win.location.origin) return url.href
      if (url.origin === win.location.origin && ['http:', 'https:', 'file:'].includes(url.protocol)) return url.href
    } catch {}
    return ''
  }

  function average(x, y, size) {
    const x0 = Math.floor(resolution * x), y0 = Math.floor(resolution * y)
    const dx = Math.max(1, Math.floor(resolution * size))
    let r = 0, g = 0, b = 0
    for (let j = y0; j < y0 + dx; j++) {
      for (let i = x0; i < x0 + dx; i++) {
        const index = (j * resolution + i) * 4
        r += rgb[index]
        g += rgb[index + 1]
        b += rgb[index + 2]
      }
    }
    const pixels = dx * dx
    return 'rgb(' + Math.round(r / pixels) + ',' + Math.round(g / pixels) + ',' + Math.round(b / pixels) + ')'
  }

  function tile(x, y, level, opened) {
    const size = 1 / 2 ** level
    return { x, y, level, size, color: average(x, y, size), opened }
  }

  function children(cell, opened) {
    const nodes = []
    for (const i of [0, 1]) for (const j of [0, 1]) {
      nodes.push(tile(cell.x + i * cell.size / 2, cell.y + j * cell.size / 2, cell.level + 1, opened))
    }
    return nodes
  }

  function reset() {
    leaves = []
    const n = 2 ** startLevel
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const c = tile(i / n, j / n, startLevel, 1)
        if (startLevel > 1 && Math.hypot((i + .5) / n - .52, (j + .5) / n - .46) < .29) leaves.push(...children(c, 1))
        else leaves.push(c)
      }
    }
    previousX = pointer.x
    previousY = pointer.y
    invalidate()
  }

  function prepare(source) {
    const width = source.naturalWidth, height = source.naturalHeight
    const size = Math.min(width, height)
    sample.drawImage(source, (width - size) / 2, (height - size) / 2, size, size, 0, 0, resolution, resolution)
    rgb = sample.getImageData(0, 0, resolution, resolution).data
    ready = true
    reset()
  }

  // A local color wash also works as an abstract mosaic without a photograph.
  const wash = sample.createRadialGradient(114, 110, 0, 124, 129, 165)
  wash.addColorStop(0, '#491906')
  wash.addColorStop(.24, '#f83b12')
  wash.addColorStop(.5, '#fb9b39')
  wash.addColorStop(.57, '#59683c')
  wash.addColorStop(1, '#132511')
  sample.fillStyle = wash
  sample.fillRect(0, 0, resolution, resolution)
  rgb = sample.getImageData(0, 0, resolution, resolution).data
  reset()
  listen(photo, 'load', () => prepare(photo))
  const source = asset(options.image)
  if (source) photo.src = source
  listen(stage, 'keydown', event => { if (event.key === 'Escape') reset() })

  function layout() {
    side = Math.min(w * .92, h * margin)
    ox = (w - side) / 2
    oy = (h - side) / 2
  }

  function press() { force = true }
  function reveal(x, y, radius, direct) {
    const next = []
    for (const c of leaves) {
      const dx = x - clamp(x, c.x, c.x + c.size)
      const dy = y - clamp(y, c.y, c.y + c.size)
      if (c.level < maxLevel && dx * dx + dy * dy <= radius * radius) {
        next.push(...children(c, direct ? 1 : 0))
      } else next.push(c)
    }
    leaves = next
  }

  function draw(dt, reduced) {
    const direct = reduced || speed === 0
    if (force || (pointer.inside && (pointer.x !== previousX || pointer.y !== previousY))) {
      const x = (pointer.x * w - ox) / side, y = (pointer.y * h - oy) / side
      const radius = force || pointer.down ? .156 : .033
      if (x + radius >= 0 && y + radius >= 0 && x - radius <= 1 && y - radius <= 1) {
        reveal(x, y, radius, direct)
        if (force) reveal(x, y, radius * .7, direct)
      }
      previousX = pointer.x
      previousY = pointer.y
      force = false
    }
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, w, h)
    let moving = false
    for (const c of leaves) {
      c.opened = direct ? 1 : Math.min(1, c.opened + dt * speed * 4)
      if (c.opened < 1) moving = true
      const size = side * c.size
      const width = size * (.96 - .17 * (1 - c.opened) ** 2)
      const x = ox + c.x * side + (size - width) / 2
      const y = oy + c.y * side + (size - width) / 2
      const radius = width * (c.level === maxLevel ? .14 : .49)
      ctx.beginPath()
      ctx.roundRect(x, y, width, width, radius)
      if (c.level === maxLevel && ready) {
        ctx.save()
        ctx.clip()
        const crop = Math.min(photo.naturalWidth, photo.naturalHeight)
        ctx.drawImage(photo, (photo.naturalWidth - crop) / 2 + c.x * crop, (photo.naturalHeight - crop) / 2 + c.y * crop, c.size * crop, c.size * crop, x, y, width, width)
        ctx.restore()
      } else {
        ctx.fillStyle = c.color
        ctx.fill()
      }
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
