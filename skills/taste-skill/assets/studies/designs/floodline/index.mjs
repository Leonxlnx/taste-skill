export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'floodline'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Floodline')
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

  const title = options.title || 'Where sky'
  const line = options.second || 'meets stone'
  const ink = options.ink || '#fdf7df'
  const water = options.water || '#26483c'
  const shade = options.shade || '#263840'
  const split = number(options.waterline, .68, .52, .78)
  const breeze = number(options.breeze, 1, .1, 2.5)
  const scene = doc.createElement('canvas')
  const g = scene.getContext('2d')
  const lettering = doc.createElement('canvas')
  const type = lettering.getContext('2d')
  stage.style.backgroundColor = shade
  stage.setAttribute('aria-label', title + ' ' + line + '. Move with the arrow keys to bend the reflection, then press Enter for a wave.')
  let px = .5, py = .46, crest = 0, lineY, drift, cx = .5, zoom, lower, upper
  function compose() {
    if (!alive || !w || !h) return
    lettering.width = canvas.width
    lettering.height = canvas.height
    type.setTransform(dpr, 0, 0, dpr, 0, 0)
    type.textAlign = 'center'
    type.fillStyle = ink
    type.shadowColor = 'rgba(0,0,0,.24)'
    type.shadowBlur = 12
    const fonts = ['italic 400 100px "Instrument Serif", Georgia, serif', '460 100px "Inter Tight", Arial, sans-serif']
    const ratio = w / h < .83 ? .85 : .49
    const maxWidth = w * ratio
    const source = [title, line]
    const sizes = source.map((text, i) => {
      type.font = fonts[i]
      return Math.min(h * .139, maxWidth * 100 / type.measureText(text).width)
    })
    for (let i = 0; i < 2; i++) {
      type.font = fonts[i].replace('100px', sizes[i] + 'px')
      type.letterSpacing = (i ? -.058 : -.03) * sizes[i] + 'px'
      const y = h * .45 + (i ? sizes[1] * .83 : -sizes[0] * .11)
      type.fillText(source[i], w * .5, y)
    }
    invalidate()
  }
  Promise.all([doc.fonts.load('italic 400 64px "Instrument Serif"'), doc.fonts.load('460 64px "Inter Tight"')]).then(compose, compose)

  function layout() {
    lineY = h * split
    zoom = Math.min(dpr, 1600 / Math.max(w, h))
    scene.width = Math.ceil(w * 1.13 * zoom)
    scene.height = Math.ceil(lineY * 1.12 * zoom)
    g.fillStyle = shade
    g.fillRect(0, 0, scene.width, scene.height)
    if (photo.naturalWidth) {
      const k = Math.max(scene.width / photo.naturalWidth, scene.height / photo.naturalHeight)
      const width = photo.naturalWidth * k, height = photo.naturalHeight * k
      g.drawImage(photo, (scene.width - width) / 2, (scene.height - height) / 2, width, height)
    }
    g.globalAlpha = .28
    g.fillStyle = shade
    g.fillRect(0, 0, scene.width, scene.height)
    g.globalAlpha = 1
    upper = ctx.createLinearGradient(0, 0, 0, lineY)
    upper.addColorStop(0, 'transparent')
    upper.addColorStop(.64, shade)
    upper.addColorStop(1, 'transparent')
    lower = ctx.createLinearGradient(0, lineY, 0, h)
    lower.addColorStop(0, 'transparent')
    lower.addColorStop(1, water)
    compose()
  }

  function press() {
    crest = 1
    cx = pointer.x
  }

  function draw(dt, reduced) {
    const follow = reduced ? 1 : 1 - Math.exp(-dt * 9)
    px += (pointer.x - px) * follow
    py += (pointer.y - py) * follow
    const dx = (px - .5) * .09 * w
    const dy = (py - .5) * .065 * h
    drift = clock * .78
    const left = (.065 * w + dx) * zoom
    const top = (.06 * lineY + dy) * zoom
    ctx.fillStyle = water
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(scene, left, top, w * zoom, lineY * zoom, 0, 0, w, lineY + 1)
    ctx.globalAlpha = .2
    ctx.fillStyle = upper
    ctx.fillRect(0, 0, w, lineY)
    ctx.globalAlpha = .85
    for (let i = 0; i < Math.ceil(h - lineY); i++) {
      const v = i / (h - lineY)
      const u = Math.sqrt(v) * 53
      const wave = Math.sin(u + drift * 2.4) + .47 * Math.sin(2.4 * u - drift) + .25 * Math.sin(4.5 * u + drift * 3.1)
      const shock = Math.sin(44 * v - (1 - crest) * 26 + 2.4 * cx) * crest * 3
      const offset = (wave + shock) * (.2 + v) * w * .008 * breeze
      const y = clamp(top + (lineY - i * .74 + offset * .28) * zoom, 0, scene.height - 2)
      const x = clamp(left + offset * zoom, 0, scene.width - w * zoom)
      ctx.drawImage(scene, x, y, w * zoom, 1.6, 0, lineY + i, w, 1.22)
    }
    ctx.globalAlpha = .7
    ctx.fillStyle = lower
    ctx.fillRect(0, lineY, w, h - lineY)
    ctx.globalAlpha = 1
    const band = .26 * h
    const wy = h * py
    for (let i = Math.floor(h * .22); i < h * .65; i += 2) {
      const weight = Math.max(0, 1 - Math.abs(wy - i) / band)
      const bend = Math.sin(i * .072 + drift * 1.7 + 4 * px) * weight * (.007 + .022 * crest)
      const width = w * (1 + bend * 1.8)
      ctx.drawImage(lettering, 0, i * dpr, w * dpr, 2 * dpr, (w - width) * px, i, width, 2.09)
    }
    crest = reduced ? 0 : crest * Math.exp(-dt * 1.7)
    return crest > .001 || Math.abs(px - pointer.x) + Math.abs(py - pointer.y) > .001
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
