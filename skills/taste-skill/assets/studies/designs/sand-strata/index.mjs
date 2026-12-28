export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'sand-strata'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Falling sand. Hold Space to pour and move with the arrow keys. Start another pour for the next color.')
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

  const sky = options.sky || '#e5eee7'
  const haze = options.haze || '#f8ead2'
  const tones = ['#522e3e', '#9d4c40', '#d07142', '#e3b46e', '#f7d8aa', '#799c93', '#395d69']
  const custom = Array.isArray(options.minerals) ? options.minerals.filter(c => typeof c === 'string' && win.CSS.supports('color', c)) : []
  const colors = custom.length >= 2 ? custom.slice(0, 12) : tones
  const rate = number(options.rate, 1, .2, 4)
  const elevation = number(options.elevation, .45, .2, .65)
  const bed = doc.createElement('canvas')
  const g = bed.getContext('2d')
  const grains = []
  let columns, rows, relief, next = -1, scaleX, scaleY, skyFill, deposits
  let seed = 6205, remainder = 0, lastX = -1, burst = 0
  const uniform = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  const shades = colors.map(color => {
    g.fillStyle = color
    g.fillRect(0, 0, 1, 1)
    const rgb = g.getImageData(0, 0, 1, 1).data
    return Array.from({ length: 10 }, (_, shade) => {
      const value = shade * 4.7 - 21
      return [rgb[0] + value, rgb[1] + value, rgb[2] + value]
    })
  })

  function grain(x, y, mineral) {
    const offset = (y * columns + x) * 4
    const shade = shades[mineral][Math.floor(uniform() * 10)]
    deposits.data[offset] = shade[0]
    deposits.data[offset + 1] = shade[1]
    deposits.data[offset + 2] = shade[2]
    deposits.data[offset + 3] = 255
  }

  function shapeBed() {
    const layers = [1, 0, 1, 2, 3, 4, 3, 2, 1, 5, 6, 5, 4, 2, 1, 2, 3, 4]
    for (let x = 0; x < columns; x++) {
      const u = x / columns
      const fold = .12 * Math.sin(2.6 * Math.PI * u + .36) + .038 * Math.sin(18 * u - .7)
      const cap = elevation * (.77 + fold + .11 * Math.cos(5.5 * u))
      const y0 = Math.floor(rows * (1 - cap) + uniform() * 2)
      relief[x] = y0
      for (let y = y0; y < rows; y++) {
        const v = (y - y0) / rows
        const layer = 1.5 + 32 * v + 1.1 * Math.sin(u * 7 - v * 13) + .4 * Math.cos(u * 15 + v * 25)
        const index = Math.floor(layer + .075 * uniform()) % layers.length
        grain(x, y, layers[index] % colors.length)
      }
    }
  }

  function layout() {
    const old = relief
    const oldWidth = columns, oldHeight = rows
    const copy = doc.createElement('canvas')
    copy.width = bed.width
    copy.height = bed.height
    copy.getContext('2d').drawImage(bed, 0, 0)
    columns = Math.max(100, Math.min(1152, Math.round(w * .86)))
    rows = Math.max(100, Math.min(1152, Math.round(h * .86)))
    scaleX = w / columns
    scaleY = h / rows
    relief = new Int32Array(columns)
    bed.width = columns
    bed.height = rows
    if (old) {
      g.drawImage(copy, 0, 0, columns, rows)
      deposits = g.getImageData(0, 0, columns, rows)
      for (let i = 0; i < columns; i++) relief[i] = Math.round(old[Math.floor(i * oldWidth / columns)] * rows / oldHeight)
    } else {
      deposits = g.createImageData(columns, rows)
      shapeBed()
      g.putImageData(deposits, 0, 0)
    }
    grains.length = 0
    skyFill = ctx.createLinearGradient(0, 0, 0, h)
    skyFill.addColorStop(0, sky)
    skyFill.addColorStop(1, haze)
  }

  function press() {
    next = (next + 1) % colors.length
    lastX = -1
    burst = 1
  }

  // Each grain runs down the steeper neighboring face until the local
  // angle is stable. A coin toss resolves ties at the ridge.
  function settle(x, mineral) {
    for (let steps = 0; steps < columns; steps++) {
      const left = x > 0 ? relief[x - 1] : -1
      const right = x + 1 < columns ? relief[x + 1] : -1
      if (Math.max(left, right) - relief[x] <= 1) break
      if (left === right) x += uniform() > .5 ? 1 : -1
      else x += left > right ? -1 : 1
    }
    if (relief[x] > 1) grain(x, --relief[x], mineral)
  }

  function releaseBatch(total, immediate) {
    const width = Math.min(columns, rows) * .028
    for (let i = 0; i < total; i++) {
      const x = Math.floor(clamp(pointer.x * columns + (uniform() + uniform() - 1) * width, 0, columns - 1))
      if (immediate) settle(x, next)
      else grains.push({ x, y: pointer.y * rows - uniform() * width, v: rows * (.12 + uniform() * .28), mineral: next })
    }
    lastX = pointer.x
  }

  function draw(dt, reduced) {
    const direct = reduced || speed === 0
    const total = columns * rows
    const active = (pointer.down || burst > 0) && next >= 0
    let dirty = false
    if (direct && active && pointer.x !== lastX) {
      releaseBatch(Math.floor(total * .009 * rate), true)
      dirty = true
    } else if (active && !direct) {
      remainder += rate * total * .0085 * (dt * speed + burst * .14)
      releaseBatch(Math.floor(remainder), false)
      remainder %= 1
    }
    burst = 0
    for (let i = grains.length - 1; i >= 0; i--) {
      const p = grains[i]
      p.v += dt * speed * rows * 2.45
      p.y += dt * speed * p.v
      if (direct || p.y >= relief[p.x]) {
        settle(p.x, p.mineral)
        grains[i] = grains[grains.length - 1]
        grains.pop()
        dirty = true
      }
    }
    if (dirty) g.putImageData(deposits, 0, 0)
    ctx.fillStyle = skyFill
    ctx.fillRect(0, 0, w, h)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(bed, 0, 0, w, h)
    let mineral = -1
    for (const p of grains) {
      if (p.mineral !== mineral) {
        mineral = p.mineral
        ctx.fillStyle = colors[mineral]
      }
      ctx.fillRect(p.x * scaleX, p.y * scaleY, scaleX, scaleY)
    }
    return pointer.down || grains.length > 0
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
