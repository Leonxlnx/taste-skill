export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'structure-wipe'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Structure wipe')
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

  const blueprint = doc.createElement('canvas')
  const g = blueprint.getContext('2d', { willReadFrequently: true })
  const material = doc.createElement('canvas')
  const print = material.getContext('2d', { willReadFrequently: true })
  const ground = options.paper || '#1f3866'
  const line = options.lines || '#ecf4bf'
  const level = number(options.threshold, .19, .035, .6)
  const block = number(options.blockSize, .017, .008, .06)
  const opening = number(options.opening, .56, 0, 1)
  let cursor = -.2, target = opening, automatic = true, width = 0, height = 0, cells = [], complete = false
  stage.style.backgroundColor = ground
  stage.setAttribute('aria-label', (options.alt || 'Architectural study') + '. Move to expose its underlying drawing. Use the arrow keys to scrub or Enter to switch views.')

  function color(value) {
    g.fillStyle = value
    g.fillRect(0, 0, 1, 1)
    return g.getImageData(0, 0, 1, 1).data
  }

  function layout() {
    const scale = Math.min(dpr, 1480 / Math.max(w, h))
    width = Math.max(2, Math.floor(w * scale))
    height = Math.max(2, Math.floor(h * scale))
    material.width = blueprint.width = width
    material.height = blueprint.height = height
    const ink = color(line), base = color(ground)
    if (photo.naturalWidth) {
      const factor = Math.max(width / photo.naturalWidth, height / photo.naturalHeight)
      const dw = photo.naturalWidth * factor, dh = photo.naturalHeight * factor
      print.drawImage(photo, (width - dw) / 2, (height - dh) / 2, dw, dh)
    } else {
      const fill = print.createLinearGradient(0, 0, width, height)
      fill.addColorStop(0, ground)
      fill.addColorStop(1, line)
      print.fillStyle = fill
      print.fillRect(0, 0, width, height)
    }
    const pixels = print.getImageData(0, 0, width, height)
    const data = pixels.data
    const brightness = new Float32Array(width * height)
    for (let i = 0; i < brightness.length; i++) {
      brightness[i] = (.23 * data[4 * i] + .69 * data[4 * i + 1] + .08 * data[4 * i + 2]) / 255
    }
    const out = g.createImageData(width, height)
    // Follow both sides of a gradient. A small amount of the original
    // luminance remains in the drafting paper to distinguish broad planes.
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = x + width * y
        let edge = 0
        if (x > 0 && y > 0 && x < width - 1 && y < height - 1) {
          const gx = brightness[i + 1] - brightness[i - 1]
          const gy = brightness[i + width] - brightness[i - width]
          const d1 = brightness[i - width + 1] - brightness[i + width - 1]
          const d2 = brightness[i + width + 1] - brightness[i - width - 1]
          edge = clamp((Math.sqrt(gx * gx + gy * gy + .4 * (d1 * d1 + d2 * d2)) - level * .41) / level)
        }
        const strength = .085 * brightness[i] + .85 * edge
        for (let k = 0; k < 3; k++) out.data[4 * i + k] = base[k] + (ink[k] - base[k]) * strength
        out.data[4 * i + 3] = 255
      }
    }
    g.putImageData(out, 0, 0)
    const size = Math.max(5, Math.round(Math.min(width, height) * block))
    cells = []
    let seed = 431
    for (let y = 0; y < height; y += size) {
      for (let x = 0; x < width; x += size) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        const grain = seed / 4294967296
        const u = x / width
        const rank = u + (.24 * (y / height - .5) + .21 * (grain - .5)) * (1 - 4 * (u - .5) ** 2)
        cells.push({ x, y, size, rank })
      }
    }
  }

  function press() {
    automatic = false
    previousX = pointer.x
    complete = !complete
    target = complete ? 1 : 0
  }

  let previousX = -.5
  function draw(dt, reduced) {
    if (pointer.inside && pointer.x !== previousX) {
      target = pointer.x
      previousX = pointer.x
      automatic = false
    }
    if (reduced || speed === 0) { cursor = target; automatic = false }
    else if (automatic) {
      const progress = clamp((clock - .1) / 2.3)
      cursor = -.25 + (opening + .25) * (1 - (1 - progress) ** 3)
      if (progress === 1) automatic = false
    } else cursor += (target - cursor) * (1 - Math.exp(-dt * speed * 12))
    ctx.globalAlpha = 1
    ctx.drawImage(blueprint, 0, 0, w, h)
    const sx = w / width, sy = h / height
    const boundary = cursor * 1.11
    let row = -1, start = 0, end = 0
    const flush = size => {
      if (end <= start) return
      ctx.globalAlpha = 1
      ctx.drawImage(material, start, row, end - start, size, start * sx, row * sy, (end - start) * sx + .25, size * sy + .25)
      end = start = 0
    }
    for (const cell of cells) {
      const { x, y, rank, size } = cell
      if (row !== y) { flush(size); row = y }
      const alpha = clamp((boundary - rank) / .091)
      if (alpha >= 1) {
        if (end !== x) flush(size)
        if (end === 0) start = x
        end = x + size
      } else {
        flush(size)
        if (alpha > 0) {
          ctx.globalAlpha = alpha
          ctx.drawImage(material, x, y, size, size, x * sx, y * sy, size * sx + .25, size * sy + .25)
        }
      }
    }
    if (cells.length) flush(cells[cells.length - 1].size)
    ctx.globalAlpha = 1
    return automatic || Math.abs(target - cursor) > .0005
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
