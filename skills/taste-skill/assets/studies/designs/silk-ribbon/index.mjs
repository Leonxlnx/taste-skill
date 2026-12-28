export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'silk-ribbon'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Moving fabric. Use the arrow keys to bend the weave and Enter to reverse the fold.')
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

  const title = doc.createElement('h2')
  const lead = doc.createElement('strong')
  const note = doc.createElement('span')
  lead.textContent = options.lead || 'A field guide to the shifting coast.'
  note.textContent = options.description || 'Follow the tide through barrier islands, salt marshes and the hidden life of the intertidal zone.'
  title.append(lead, note)
  stage.append(title)

  const paper = options.paper || '#f9f8ef'
  stage.style.backgroundColor = paper
  lead.style.color = options.ink || '#12262b'
  note.style.color = options.secondary || '#405c64'
  const tide = options.tide || '#007c79'
  const shoal = options.shoal || '#a4eeca'
  const surf = options.surf || '#e5f89a'
  const trench = options.trench || '#7278b6'
  const strength = number(options.flex, 1, .2, 1.8)
  let x = .5, y = .5, crease = 0, turn = 0

  // Each strip has a continuous weave. Remapping the scan lines preserves
  // the fine yarns when two folds cross and the back face appears.
  function fabric(colors, seed) {
    const tile = doc.createElement('canvas')
    tile.width = 900
    tile.height = 1200
    const g = tile.getContext('2d')
    const grad = g.createLinearGradient(0, 0, 900, 0)
    for (const [stop, tone] of colors) grad.addColorStop(stop, win.CSS.supports('color', tone) ? tone : '#54a895')
    g.fillStyle = grad
    g.fillRect(0, 0, 900, 1200)
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    g.globalCompositeOperation = 'source-atop'
    for (let i = 0; i < 960; i++) {
      const start = random() * 900
      const end = start + (random() - .5) * 31
      g.strokeStyle = random() > .38 ? '#fffde9' : '#103843'
      g.globalAlpha = .012 + .09 * random()
      g.lineWidth = .4 + 2.8 * random()
      g.beginPath()
      g.moveTo(start, 0)
      g.lineTo(end, 1200)
      g.stroke()
    }
    return tile
  }

  const strips = [
    fabric([[0, 'transparent'], [.05, shoal], [.24, shoal], [.68, tide], [.99, trench], [1, 'transparent']], 57),
    fabric([[0, 'transparent'], [.03, tide], [.42, surf], [.74, shoal], [.96, '#f4ffe4'], [1, 'transparent']], 92),
    fabric([[0, 'transparent'], [.04, trench], [.41, tide], [.62, shoal], [.95, surf], [1, 'transparent']], 45)
  ]

  function press() { turn = 1 - turn }
  function layout() {
    title.style.maxHeight = 'none'
    title.style.fontSize = ''
    let size = parseFloat(win.getComputedStyle(title).fontSize)
    if (title.offsetHeight > h * .72) {
      size *= h * .72 / title.offsetHeight
      title.style.fontSize = size + 'px'
    }
  }

  function draw(dt, reduced) {
    const ease = reduced ? 1 : 1 - Math.exp(-dt * 6)
    x += ((pointer.inside ? pointer.x : .5) - x) * ease
    y += ((pointer.inside ? pointer.y : .5) - y) * ease
    crease += (turn - crease) * ease
    const portrait = w / h < .82
    const time = clock * .45
    const span = portrait ? h * .73 : h
    const sway = Math.sin(time) * .045 + (x - .5) * .27 * strength
    const sweep = .1 * Math.cos(time * .65) + .28 * (y - .5) * strength
    ctx.clearRect(0, 0, w, h)
    ctx.imageSmoothingEnabled = true
    const rows = Math.ceil(span * dpr)
    function paint(k, a, b, row) {
      const left = Math.min(a, b) * w
      const width = Math.abs(b - a) * w
      if (left > w || width < .5) return
      const texture = strips[k]
      ctx.drawImage(texture, 0, 1198 * row / rows, 900, 1.8, left, row / dpr, width, 1.04 / dpr)
    }
    for (let i = 0; i < rows; i++) {
      const v = i / rows
      const arch = Math.sin(v * Math.PI)
      const start = portrait ? .08 : .33
      const range = portrait ? 1.52 : .92
      const wave = arch * sway
      const edge = start + range * v - .082 * arch + wave
      const fold = .76 + .31 * v + .19 * v ** 3 + .15 * Math.sin(v * 3.9 + sweep * 3) + wave
      const seam = .51 + .49 * v + .16 * v ** 3 + (.3 - .5 * crease) * arch + .5 * wave
      const lip = .89 + .12 * v + .22 * v ** 3 + (.125 - .22 * crease) * arch + sweep * .36
      paint(0, edge, fold + .15, i)
      paint(1, seam, fold + .055, i)
      paint(2, lip, fold, i)
    }
    return Math.abs(x - (pointer.inside ? pointer.x : .5)) + Math.abs(y - (pointer.inside ? pointer.y : .5)) + Math.abs(turn - crease) > .001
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
