export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'petal-drift'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Falling petals. Use arrows to move the veil and hold Space to stretch it.')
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
  const subtitle = doc.createElement('span')
  title.textContent = options.title || 'The shape of a petal'
  subtitle.textContent = options.subtitle || 'A study in slow motion'
  title.append(subtitle)
  stage.append(title)
  const ink = options.ink || '#fff8e9'
  const shadow = options.shadow || '#180f24'
  const edge = options.edge || '#ac367a'
  const mid = options.mid || '#d79dab'
  const light = options.light || '#fff7dc'
  const pull = number(options.pull, 1, .2, 1.6)
  stage.style.backgroundColor = shadow
  stage.style.color = ink
  const field = doc.createElement('canvas')
  const g = field.getContext('2d', { willReadFrequently: true })
  const film = doc.createElement('canvas')
  const f = film.getContext('2d')
  let focus = .49, depth = .46, surge = 0, columns, stride, zoom
  let seed = 1939
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  function layout() {
    zoom = Math.min(dpr, 1480 / Math.max(w, h))
    field.width = Math.max(2, Math.round(w * zoom))
    field.height = Math.max(2, Math.round(h * zoom))
    const width = field.width, height = field.height
    const side = Math.max(width * .69, height * 1.05)
    const cx = width / 2, cy = height * .42
    g.fillStyle = shadow
    g.fillRect(0, 0, width, height)
    if (photo.naturalWidth) {
      const crop = Math.min(photo.naturalWidth, photo.naturalHeight)
      g.drawImage(photo, (photo.naturalWidth - crop) / 2, (photo.naturalHeight - crop) / 2, crop, crop,
        cx - side / 2, cy - side / 2, side, side)
    } else {
      const wash = g.createRadialGradient(cx, cy, 1, cx, cy, side * .47)
      wash.addColorStop(0, light)
      wash.addColorStop(.49, mid)
      wash.addColorStop(1, shadow)
      g.fillStyle = wash
      g.fillRect(0, 0, width, height)
    }
    const pixels = g.getImageData(0, 0, width, height)
    const data = pixels.data
    const gradient = g.createLinearGradient(0, 0, 256, 0)
    for (const [k, color] of [[0,shadow],[.34,edge],[.61,mid],[1,light]]) gradient.addColorStop(k, color)
    g.fillStyle = gradient
    g.fillRect(0, 0, 256, 1)
    const palette = g.getImageData(0, 0, 256, 1).data
    let i = 0
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const grey = (.25 * data[i] + .6 * data[i + 1] + .15 * data[i + 2]) / 255
        const u = (x - cx) / side, v = (y - cy) / side
        const falloff = Math.max(0, 1 - 4.65 * (u * u + v * v)) ** .63
        const a = clamp((grey - .3) * 1.68 * falloff + .04 * (random() - .5))
        const code = Math.floor(a * 255) * 4
        data[i++] = palette[code]
        data[i++] = palette[code + 1]
        data[i++] = palette[code + 2]
        i++
      }
    }
    g.putImageData(pixels, 0, 0)
    film.width = width
    film.height = height
    const feather = f.createLinearGradient(0, height * .12, 0, height * .79)
    feather.addColorStop(0, 'transparent')
    feather.addColorStop(.28, '#fff')
    feather.addColorStop(.67, '#fff')
    feather.addColorStop(1, 'transparent')
    f.fillStyle = feather
    f.fillRect(0, 0, width, height)
    f.globalCompositeOperation = 'source-in'
    f.drawImage(field, 0, 0)
    const n = Math.min(780, Math.max(200, Math.round(width / 1.75)))
    stride = width / n
    columns = Array.from({length: n}, (_, index) => ({
      x: index * stride, offset: 0, velocity: 0, seed: random(), phase: random() * Math.PI * 2
    }))
  }

  function press() { surge = 1 }
  function draw(dt, reduced) {
    const follow = reduced ? 1 : 1 - Math.exp(-dt * 9)
    const fx = pointer.inside ? pointer.x : .51 + .052 * Math.sin(clock * .56)
    const fy = pointer.inside ? pointer.y : .46
    focus += (fx - focus) * follow
    depth += (fy - depth) * follow
    const width = field.width, height = field.height
    const time = clock * 1.22
    ctx.globalAlpha = 1
    ctx.drawImage(field, 0, 0, w, h)
    let moving = false
    for (const band of columns) {
      const u = band.x / width
      const radius = Math.max(.17, Math.min(.38, .25 * h / w))
      const across = (u - focus) / radius
      const energy = Math.exp(-2.2 * across * across)
      const curl = .44 * Math.sin(36 * u + time) + .28 * Math.sin(78 * u - 1.65 * time)
      const thread = .22 * Math.sin(band.phase + time) + .24 * (band.seed - .5)
      const force = (pointer.inside ? .16 : .085) + .24 * surge + (pointer.down ? .19 : 0)
      const target = (.6 * (depth - .46) + (curl + thread) * force) * energy * pull
      if (reduced) band.offset = target
      else {
        const delta = Math.min(1.7, dt * 60)
        band.velocity = (band.velocity + (target - band.offset) * .063 * delta) * Math.pow(.72, delta)
        band.offset += band.velocity * delta
        if (Math.abs(band.offset - target) > .0004) moving = true
      }
      const dy = h * band.offset
      const dx = .007 * w * Math.sin(time + band.phase) * energy
      const src = Math.min(width - stride, Math.max(0, band.x + dx * zoom))
      const left = w * u, wide = w * stride / width + .57
      ctx.globalAlpha = Math.min(1, energy * 4.5)
      ctx.drawImage(film, src, 0, stride, height, left, dy, wide, h)
      if (Math.abs(dy) > 2 && band.seed > .51) {
        ctx.globalAlpha *= .56
        const length = h * (.02 + band.seed * .15)
        const mark = h * (.27 + .34 * band.seed)
        ctx.drawImage(field, src, mark * zoom, stride, length * zoom, left + dx, mark + dy * 1.4, wide * .8, length)
      }
    }
    ctx.globalAlpha = 1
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
