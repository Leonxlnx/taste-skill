export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'translation-lens'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Translation lens')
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

  const lines = (value, defaults) => {
    const clean = Array.isArray(value) ? value.filter(s => typeof s === 'string' && s.trim()) : []
    return clean.length ? clean.slice(0, 7) : defaults
  }
  const original = lines(options.original, ['Under the ice', 'a river still', 'runs.'])
  const translation = lines(options.translation, ['Sous la glace', 'une rivière', 'coule.'])
  const lensSize = number(options.lensSize, .17, .08, .42)
  const ink = options.ink || '#fbf7f0'
  const pool = doc.createElement('canvas')
  const water = pool.getContext('2d')
  const labels = [doc.createElement('canvas'), doc.createElement('canvas')]
  const tile = doc.createElement('canvas')
  tile.width = tile.height = 192
  const grain = tile.getContext('2d')
  const noise = grain.createImageData(192, 192)
  let seed = 12103
  for (let i = 0; i < noise.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const shade = seed >>> 24
    noise.data[i] = noise.data[i + 1] = noise.data[i + 2] = shade
    noise.data[i + 3] = 28
  }
  grain.putImageData(noise, 0, 0)
  const texture = ctx.createPattern(tile, 'repeat')
  const swatch = doc.createElement('canvas')
  swatch.width = 512
  swatch.height = 1
  const sw = swatch.getContext('2d')
  const band = sw.createLinearGradient(0, 0, 512, 0)
  const deep = options.deep || '#060d21'
  const current = options.current || '#2354be'
  const foam = options.foam || '#89f7bd'
  const violet = options.violet || '#ab79ed'
  for (const [stop, tone] of [[0, deep], [.13, deep], [.31, current], [.42, foam], [.47, '#c8f5d6'], [.58, violet], [.78, deep], [1, deep]]) {
    band.addColorStop(stop, win.CSS.supports('color', tone) ? tone : '#14284f')
  }
  sw.fillStyle = band
  sw.fillRect(0, 0, 512, 1)
  const palette = sw.getImageData(0, 0, 512, 1).data
  let pixels, reversed = false, x = .79, y = .66, swell = 0
  pointer.x = x
  pointer.y = y
  function describe() {
    const text = reversed ? translation : original
    stage.setAttribute('aria-label', text.join(' ') + '. Move the lens with the arrow keys. Press Enter to switch languages.')
  }
  describe()

  function compose() {
    if (!alive || !w || !h) return
    const narrow = w / h < .82
    const offsets = narrow ? [-.02, .04, -.04] : [-.065, .065, -.025]
    for (const [j, words] of [original, translation].entries()) {
      const sheet = labels[j]
      sheet.width = canvas.width
      sheet.height = canvas.height
      const type = sheet.getContext('2d')
      type.scale(dpr, dpr)
      const font = (i, size) => (i === words.length - 1 ? 'italic ' : '') + '400 ' + size + 'px "Newsreader", Georgia, serif'
      let size = Math.min(w * (narrow ? .126 : .081), h * .49 / words.length)
      for (let i = 0; i < words.length; i++) {
        type.font = font(i, 100)
        size = Math.min(size, w * (narrow ? .86 : .55) * 100 / type.measureText(words[i]).width)
      }
      type.textAlign = 'center'
      type.fillStyle = j ? (options.translationInk || '#bff9dd') : ink
      type.letterSpacing = -size * .037 + 'px'
      for (let i = 0; i < words.length; i++) {
        type.font = font(i, size)
        const dx = w * (.5 + offsets[i % offsets.length])
        const dy = h * .5 + (i - (words.length - 1) / 2) * size * .96 + size * .31
        type.fillText(words[i], dx, dy)
      }
    }
    invalidate()
  }
  Promise.all([doc.fonts.load('400 64px "Newsreader"'), doc.fonts.load('italic 400 64px "Newsreader"')]).then(compose, compose)

  function layout() {
    const scale = 312 / Math.max(w, h)
    pool.width = Math.max(50, Math.round(w * scale))
    pool.height = Math.max(50, Math.round(h * scale))
    pixels = water.createImageData(pool.width, pool.height)
    compose()
  }

  function press() {
    reversed = !reversed
    describe()
  }

  function flow() {
    const { width: pw, height: ph } = pool
    const data = pixels.data
    const t = clock * .29
    let i = 0
    for (let row = 0; row < ph; row++) {
      const v = row / ph
      const roll = .22 * Math.sin(4.4 * v - .71 * t + .8 * x)
      const bend = .29 * Math.sin(3.2 * v + t * .6)
      for (let col = 0; col < pw; col++) {
        const u = col / pw
        const curl = .53 * Math.sin(5.2 * u + 2.2 * v + t + roll * 4)
        const a = 1.65 * (v + .36 * u - .3) + roll + curl * .36
        const b = .14 * Math.cos(7.5 * u - 3.2 * v + t * .51 + bend * 4)
        const s = .47 + .43 * Math.sin(4.1 * (a + b) + .42 * Math.cos(t + u * 3) + y - .5)
        const k = Math.floor(s * 511) * 4
        const light = 1 - .5 * Math.max(0, 1 - 4.7 * ((v - .5) ** 2 + (u - .5) ** 2))
        data[i++] = palette[k] * light
        data[i++] = palette[k + 1] * light
        data[i++] = palette[k + 2] * light
        data[i++] = 255
      }
    }
    water.putImageData(pixels, 0, 0)
  }

  function draw(dt, reduced) {
    const ease = reduced ? 1 : 1 - Math.exp(-dt * 13)
    x += (pointer.x - x) * ease
    y += (pointer.y - y) * ease
    swell += (Number(pointer.down) - swell) * ease
    flow()
    ctx.drawImage(pool, 0, 0, w, h)
    ctx.drawImage(labels[Number(reversed)], 0, 0, w, h)
    const cx = w * x, cy = h * y
    const r = Math.min(w * .32, Math.max(w * lensSize / 2, Math.min(w, h) * .14)) * (1 + swell * .3)
    const scene = labels[Number(!reversed)]
    const circle = radius => {
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, 2 * Math.PI)
    }
    ctx.save()
    circle(r)
    ctx.clip()
    // Separate slices of the second composition compress most near the rim.
    for (let slice = 18; slice >= 1; slice--) {
      const fraction = slice / 18
      const scale = 1.15 - .14 * fraction ** 5 + .04 * swell
      ctx.save()
      circle(r * fraction + .4)
      ctx.clip()
      ctx.translate(cx, cy)
      ctx.scale(scale, scale)
      ctx.translate(-cx, -cy)
      ctx.drawImage(pool, 0, 0, w, h)
      ctx.drawImage(scene, 0, 0, w, h)
      ctx.restore()
    }
    const rim = ctx.createRadialGradient(cx, cy, .6 * r, cx, cy, r)
    rim.addColorStop(0, 'rgba(0,15,37,0)')
    rim.addColorStop(.77, 'rgba(4,8,35,.12)')
    rim.addColorStop(.92, 'rgba(183,225,249,.12)')
    rim.addColorStop(1, 'rgba(225,254,255,.37)')
    ctx.fillStyle = rim
    ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r)
    ctx.restore()
    ctx.beginPath()
    ctx.arc(cx, cy, r * .98, -.98 * Math.PI, -.6 * Math.PI)
    ctx.strokeStyle = 'rgba(245,255,255,.7)'
    ctx.lineWidth = Math.max(.8, r * .008)
    ctx.stroke()
    ctx.fillStyle = texture
    ctx.fillRect(0, 0, w, h)
    return Math.abs(x - pointer.x) + Math.abs(y - pointer.y) + Math.abs(Number(pointer.down) - swell) > .001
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
