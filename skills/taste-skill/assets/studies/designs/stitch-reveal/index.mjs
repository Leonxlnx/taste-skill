export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'stitch-reveal'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Cross-stitch photograph. Move the lens with the arrow keys.')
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

  function node(tag, name, parent, text) {
    const item = doc.createElement(tag)
    item.className = name
    if (text !== undefined) item.textContent = text
    parent.append(item)
    return item
  }
  function words(values, fallback) {
    return Array.isArray(values) && values.length ? values.map(value => String(value ?? '')) : fallback
  }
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

  const photos = (Array.isArray(options.images) ? options.images : []).map(value => {
    const img = doc.createElement('img')
    listen(img, 'load', () => { if (alive && w && h) { layout(); invalidate() } })
    const src = asset(value)
    if (src) img.src = src
    return img
  })

  function cover(g, img, x, y, width, height, zoom = 1, cx = .5, cy = .5) {
    if (!img?.naturalWidth || !img.naturalHeight || width <= 0 || height <= 0) return
    const factor = Math.max(width / img.naturalWidth, height / img.naturalHeight) * Math.max(1, zoom)
    const sw = width / factor, sh = height / factor
    const left = clamp(cx) * (img.naturalWidth - sw), top = clamp(cy) * (img.naturalHeight - sh)
    g.drawImage(img, left, top, sw, sh, x, y, width, height)
  }

  const colors = words(options.colors, ['#142335','#fff3ce','#ffa598','#a36a4a'])
  const [base, ink, accent, timber] = ['#142335','#fff3ce','#ffa598','#a36a4a'].map((value, i) => colors[i] || value)
  const label = words(options.titles, ['Dahlia', 'Poppy'])
  const count = Math.round(number(options.columns, 66, 24, 108))
  const reach = number(options.radius, .12, .05, .32)
  const life = number(options.fade, 1.4, .15, 5)
  stage.style.backgroundColor = base
  stage.style.color = ink
  stage.style.setProperty('--sewn', accent)
  const copy = node('div', 'sewn-copy', stage)
  node('p', 'sewn-lead', copy, options.eyebrow || 'Embroidery studies')
  const heading = node('h2', '', copy)
  node('span', '', heading, options.title || 'Flowers')
  node('em', '', heading, options.italic || 'in thread')
  node('p', 'sewn-note', copy, options.description || 'A study of colour in crossed thread.')
  const line = node('div', 'sewn-switch', stage)
  const samples = photos.map((photo, i) => {
    const button = node('button', '', line, label[i] || String(i + 1))
    button.type = 'button'
    listen(button, 'click', () => { selected = i; layout(); invalidate() })
    return button
  })
  if (samples.length < 2) line.hidden = true
  const cloth = doc.createElement('canvas'), bloom = doc.createElement('canvas')
  const g = cloth.getContext('2d'), face = bloom.getContext('2d')
  let selected = 0, cx = 0, cy = 0, diameter = 0
  let marks = [], previous = null
  pointer.x = .725
  pointer.y = .52
  function disk(context, x, y, radius) {
    context.beginPath()
    context.arc(x, y, Math.max(radius, .1), 0, Math.PI * 2)
  }
  function layout() {
    const portrait = w < h * 1.04
    diameter = portrait ? Math.min(w * .85, h * .48) : Math.min(w * .445, h * .795)
    cx = w * (portrait ? .5 : .73)
    cy = h * (portrait ? .586 : .51)
    samples.forEach((v, i) => v.setAttribute('aria-pressed', String(i === selected)))
    marks = []
    previous = null
    const side = Math.max(2, Math.round(diameter * dpr)), u = side / count
    cloth.width = cloth.height = bloom.width = bloom.height = side
    const img = photos[selected]
    if (img?.naturalWidth) cover(face, img, 0, 0, side, side, 1.05)
    else {
      face.fillStyle = accent
      face.fillRect(0, 0, side, side)
    }
    g.fillStyle = base
    g.fillRect(0, 0, side, side)
    const map = doc.createElement('canvas')
    map.width = map.height = count
    const down = map.getContext('2d')
    down.drawImage(bloom, 0, 0, count, count)
    const pixels = down.getImageData(0, 0, count, count).data
    g.globalAlpha = .105
    g.fillStyle = ink
    for (let i = 0; i < count * 3; i++) {
      g.fillRect(i * u / 3, 0, Math.max(1, u / 13), side)
      g.fillRect(0, i * u / 3, side, Math.max(1, u / 13))
    }
    g.globalAlpha = 1
    g.lineCap = 'round'
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        const i = 4 * (r * count + c)
        const x = (c + .5) * u, y = (r + .5) * u, b = .325 * u
        const color = 'rgb(' + pixels[i] + ',' + pixels[i+1] + ',' + pixels[i+2] + ')'
        for (const dir of [-1, 1]) {
          g.beginPath()
          g.moveTo(x - b, y - dir * b)
          g.lineTo(x + b, y + dir * b)
          g.lineWidth = u * .34
          g.strokeStyle = '#09061277'
          g.stroke()
          g.lineWidth = u * .255
          g.strokeStyle = color
          g.stroke()
          g.lineWidth = u * .071
          g.strokeStyle = dir > 0 ? '#fff9e963' : '#26112033'
          g.stroke()
        }
      }
    }
  }
  function press() { previous = null }

  function draw(dt, reduced) {
    const d = diameter, r = d / 2, rim = d * .022
    const mx = pointer.x * w, my = pointer.y * h
    const over = pointer.inside && Math.hypot(mx - cx, my - cy) < r * 1.08
    const radius = d * reach * (pointer.down ? 1.24 : 1)
    const x = over ? mx : cx + d * .139, y = over ? my : cy - d * .067
    if (reduced || speed === 0) marks = []
    else {
      for (const mark of marks) mark.age += dt * speed
      marks = marks.filter(mark => mark.age < life)
      if (previous && Math.hypot(previous.x - x, previous.y - y) > radius / 8) {
        const length = Math.hypot(previous.x - x, previous.y - y)
        if (over && previous.inside) {
          const n = Math.min(20, Math.ceil(length / (.4 * radius)))
          for (let i = 0; i < n; i++) marks.push({ x:previous.x+(x-previous.x)*i/n, y:previous.y+(y-previous.y)*i/n, age:0 })
        } else marks.push({ ...previous, age:0 })
      }
      if (marks.length > 72) marks.splice(0, marks.length - 72)
    }
    previous = { x, y, inside:over }
    ctx.clearRect(0, 0, w, h)
    const wood = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r)
    wood.addColorStop(0, '#ffdfad')
    wood.addColorStop(.24, timber)
    wood.addColorStop(.45, '#ebbb85')
    wood.addColorStop(.78, timber)
    wood.addColorStop(1, '#57301c')
    ctx.save()
    ctx.shadowColor = '#04011394'
    ctx.shadowBlur = d * .07
    ctx.shadowOffsetY = d * .048
    disk(ctx, cx, cy, r + rim)
    ctx.fillStyle = wood
    ctx.fill()
    ctx.restore()
    disk(ctx, cx, cy, r + rim * .77)
    ctx.strokeStyle = '#fff3ce66'
    ctx.lineWidth = Math.max(.7, rim * .08)
    ctx.stroke()
    ctx.fillStyle = wood
    ctx.fillRect(cx - d * .042, cy - r - rim * 1.95, d * .084, rim * 2.45)
    ctx.fillStyle = '#553627'
    disk(ctx, cx, cy - r - rim, rim * .38)
    ctx.fill()
    ctx.save()
    disk(ctx, cx, cy, r)
    ctx.clip()
    ctx.drawImage(cloth, cx - r, cy - r, d, d)
    function show(a, b, size, alpha) {
      ctx.save()
      ctx.globalAlpha = alpha
      disk(ctx, a, b, size)
      ctx.clip()
      ctx.drawImage(bloom, cx - r, cy - r, d, d)
      ctx.restore()
    }
    for (const mark of marks) {
      const f = 1 - mark.age / life
      show(mark.x, mark.y, radius * Math.sqrt(f), f * f)
    }
    show(x, y, radius, 1)
    disk(ctx, x, y, radius)
    ctx.lineWidth = Math.max(.9, d * .0024)
    ctx.strokeStyle = ink
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x - rim / 2, y + rim / 2)
    ctx.lineTo(x + rim / 2, y - rim / 2)
    ctx.moveTo(x - rim / 2, y - rim / 2)
    ctx.lineTo(x + rim / 2, y + rim / 2)
    ctx.stroke()
    ctx.restore()
    return marks.length > 0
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
    if (event.target.closest?.("button,input,select,a,textarea") && activeId === null) return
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
    if (event.target !== stage) return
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
