export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'warp-threads'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Tensioned warp. Pluck the weave with the arrow keys.')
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
  const colors = words(options.colors, ['#f4e3b4','#2e3425','#a5381e','#af7a30','#638178'])
  const pattern = String(options.pattern || '11111131300000404040113131111111202020200003131111').slice(0,200)
  const density = number(options.spacing, 8, 3, 25)
  const pull = number(options.pull, .104, .03, .32)
  const stiffness = number(options.tension, 1, .3, 2.4)
  const paper = colors[0] || '#f4e3b4'
  stage.style.backgroundColor = paper
  stage.style.color = colors[1] || '#2e3425'
  const patch = node('div', 'woven-patch', stage)
  node('p', 'woven-mark', patch, options.eyebrow || 'Handloom')
  const heading = node('h2', '', patch)
  node('span', '', heading, options.title || 'The tension')
  node('em', '', heading, options.italic || 'in a thread')
  node('p', 'woven-body', patch, options.description || 'The warp holds the length of the cloth.')
  patch.style.backgroundColor = paper
  let cords = [], step = 0, py = .48, gx = .5, velocity = 0, lastX = .5
  const grain = doc.createElement('canvas')
  grain.width = grain.height = 96
  const pixels = grain.getContext('2d')
  for (let i = 0; i < 96; i++) {
    pixels.fillStyle = i % 3 ? 'rgba(255,255,255,.07)' : 'rgba(14,4,0,.15)'
    pixels.fillRect(0, i, 96, 1)
    for (let j = 0; j < 96; j+=4) {
      pixels.fillStyle = Math.sin(i*76 + j*1.83) > 0 ? '#efe8b51c' : '#2b200815'
      pixels.fillRect(j, i, 3, 1)
    }
  }
  function layout() {
    const pitch = Math.max(2.8, density * clamp(w / 1120, .59, 1.4))
    const n = Math.round(w / pitch)
    step = w / Math.max(1, n)
    cords = Array.from({length: n + 4}, (_, i) => {
      const k = (i - 2 + pattern.length * 2) % pattern.length
      const code = parseInt(pattern[k], 10)
      return { x:(i-1.5)*step, color:colors[code] || paper, dx:0, v:0, waved:0, phase:0 }
    })
  }
  function press() { velocity = pointer.x < .5 ? 1 : -1 }
  function draw(dt, reduced) {
    const snap = reduced || speed === 0
    const delta = Math.min(.031, dt * speed) * stiffness
    const follow = snap ? 1 : 1 - Math.exp(-delta * 18)
    const target = pointer.inside ? pointer.x : gx
    gx += (target - gx) * follow
    const flow = clamp((pointer.x - lastX) * 11, -1, 1)
    lastX = pointer.x
    velocity += (flow - velocity) * follow
    py += (clamp(pointer.y, .11, .89) - py) * follow
    let moving = pointer.inside && Math.abs(gx - target) + Math.abs(py - clamp(pointer.y, .11, .89)) > .0007
    ctx.clearRect(0, 0, w, h)
    const height = py * h, width = Math.min(w, h*1.6)
    const radius = width * .19, scale = Math.min(width * pull, radius * .9)
    for (const t of cords) {
      const a = (t.x - gx * w) / radius, amount = Math.exp(-a * a * 1.75)
      const goal = pointer.inside ? scale * amount * (a * 1.58 + velocity * .92 + (pointer.down ? .62 : .17)) : 0
      if (snap) { t.v = 0; t.dx = goal; t.waved = 0 }
      else {
        const n = Math.ceil(delta / .013) || 1, time = delta / n
        for (let i = 0; i < n; i++) {
          t.v += ((goal - t.dx) * 501 - t.v * 23) * time
          t.dx += t.v * time
        }
        t.waved = t.v * .014
        if (Math.abs(t.v) + Math.abs(t.dx - goal) > .075) moving = true
      }
      const tx = t.x + t.dx
      ctx.beginPath()
      ctx.moveTo(t.x, -1)
      ctx.bezierCurveTo(t.x + t.waved, height * .32, tx, height * .84, tx, height)
      ctx.bezierCurveTo(tx, height + (h - height) * .19, t.x - t.waved, height + (h - height) * .58, t.x, h+1)
      ctx.strokeStyle = '#2c1a1244'
      ctx.lineWidth = step * .94
      ctx.stroke()
      ctx.strokeStyle = t.color
      ctx.lineWidth = step * .82
      ctx.stroke()
      ctx.strokeStyle = '#fff6db42'
      ctx.lineWidth = step * .21
      ctx.stroke()
    }
    ctx.fillStyle = ctx.createPattern(grain, 'repeat')
    ctx.fillRect(0, 0, w, h)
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
