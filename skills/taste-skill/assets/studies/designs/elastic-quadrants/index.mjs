export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'elastic-quadrants'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Elastic quadrants')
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

  const chars = Array.from((options.word || 'WAVE').replace(/\s/g, '').toUpperCase())
  const letters = ['W', 'A', 'V', 'E'].map((fallback, i) => chars[i] || fallback)
  const paper = options.paper || '#fff1cf'
  const ink = options.ink || '#ba3517'
  const fold = number(options.fold, .37, .1, .47)
  const gap = number(options.gap, .014, .002, .07)
  let sx = .5, sy = .5, depth = 0, reversed = false
  stage.style.backgroundColor = paper
  stage.style.color = ink
  stage.setAttribute('aria-label', letters.join('') + '. Move the join with the arrow keys. Press Enter to reverse the colors.')

  const glyphs = []
  function compose() {
    if (!alive) return
    glyphs.length = 0
    for (const letter of letters) {
      const bitmap = doc.createElement('canvas')
      bitmap.width = bitmap.height = 640
      const g = bitmap.getContext('2d')
      g.font = '900 460px "Bodoni Moda", Georgia, serif'
      const metrics = g.measureText(letter)
      const width = Math.max(1, metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight)
      const height = Math.max(1, metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent)
      g.scale(638 / width, 638 / height)
      g.fillStyle = reversed ? paper : ink
      g.fillText(letter, metrics.actualBoundingBoxLeft + width / 638, metrics.actualBoundingBoxAscent + height / 638)
      glyphs.push(bitmap)
    }
    invalidate()
  }
  compose()
  doc.fonts.load('900 64px "Bodoni Moda"').then(compose, compose)
  function layout() { stage.style.color = reversed ? paper : ink }
  function press() {
    reversed = !reversed
    compose()
    layout()
  }

  function draw(dt, reduced) {
    const follow = reduced ? 1 : 1 - Math.exp(-dt * 8.2)
    const tx = pointer.inside ? pointer.x : .5 + .31 * Math.sin(clock * .86)
    const ty = pointer.inside ? pointer.y : .5 - .32 * Math.sin(clock * .67 + .57)
    sx += (tx - sx) * follow
    sy += (ty - sy) * follow
    depth += (Number(pointer.down) - depth) * follow
    const gapPx = Math.max(1, Math.min(w, h) * gap)
    const inset = Math.min(w, h) * .047
    const availableW = w - 2 * inset - gapPx
    const availableH = h - 2 * inset - gapPx
    const span = Math.min(.475, fold + .09 * depth)
    const left = availableW * (.5 + (sx - .5) * span * 2)
    const top = availableH * (.5 + (sy - .5) * span * 2)
    ctx.fillStyle = reversed ? ink : paper
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 4; i++) {
      const x = inset + (i % 2 ? left + gapPx : 0)
      const y = inset + (i < 2 ? 0 : top + gapPx)
      const width = i % 2 ? availableW - left : left
      const height = i < 2 ? top : availableH - top
      const skin = glyphs[i]
      // Remap contiguous rows inside the box. Adjacent glyphs can stretch
      // independently without losing their shared crossbar.
      const warp = .042 * Math.sin(.86 * clock + i * 1.53) + .13 * depth * (i % 2 ? -1 : 1)
      const strips = Math.min(320, Math.max(12, Math.floor(height * dpr)))
      for (let j = 0; j < strips; j++) {
        const t = (j + .5) / strips
        const amount = width * Math.sin(Math.PI * t) * warp
        const y0 = Math.round((y + height * j / strips) * dpr) / dpr
        const y1 = Math.round((y + height * (j + 1) / strips) * dpr) / dpr
        if (y1 > y0) ctx.drawImage(skin, 0, j * 640 / strips, 640, 640 / strips,
          x + Math.max(0, amount), y0, width - Math.abs(amount), y1 - y0)
      }
    }
    return Math.abs(tx - sx) + Math.abs(ty - sy) + Math.abs(Number(pointer.down) - depth) > .001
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
