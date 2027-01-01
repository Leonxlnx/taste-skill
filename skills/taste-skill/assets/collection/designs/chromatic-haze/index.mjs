export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const canvas = doc.createElement('canvas')
  canvas.className = 'chromatic-haze'
  canvas.setAttribute('aria-hidden', 'true')
  root.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const lifetime = new win.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, {signal: lifetime.signal})
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
  const number = (x, initial, a, b) => Number.isFinite(x) ? clamp(x, a, b) : initial
  const color = (value, fallback) => typeof value === 'string' && win.CSS.supports('color', value) ? value : fallback
  const seed = Math.floor(number(options.seed, 127, 0, 4294967295))
  const speed = number(options.speed, 0, 0, 4)
  const scale = number(options.scale, 1, 0.55, 3.8)
  const grain = number(options.grain, 0.39, 0, 1)
  const tau = 2 * Math.PI
  function sequence(start) {
    let n = start >>> 0
    return () => {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0
      return n / 4294967296
    }
  }
  let w = 0, h = 0, dpr = 1, elapsed = 0, last = 0, frame = 0
  let alive = true, visible = true

  function makePalette(choices, fallback) {
    const swatch = doc.createElement('canvas')
    swatch.width = fallback.length
    swatch.height = 1
    const brush = swatch.getContext('2d')
    fallback.forEach((v, i) => {
      brush.fillStyle = color(choices?.[i], v)
      brush.fillRect(i, 0, 1, 1)
    })
    const values = brush.getImageData(0, 0, fallback.length, 1).data
    return fallback.map((_, i) => Array.from(values.subarray(4*i,4*i+3)))
  }
  function paperGrain() {
    const tile = doc.createElement('canvas')
    tile.width = tile.height = 383
    const g = tile.getContext('2d')
    const pixels = g.createImageData(383, 383)
    const random = sequence(seed ^ 0x2cabf95)
    for (let i=0; i<pixels.data.length; i+=4) {
      const n = (random()+random()+random()) * 84.9
      pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = n
      pixels.data[i+3] = 255
    }
    g.putImageData(pixels, 0, 0)
    return ctx.createPattern(tile, 'repeat')
  }
  const texture = grain ? paperGrain() : null
  function finish(strength) {
    if (!texture) return
    ctx.save()
    ctx.setTransform(1,0,0,1,0,0)
    ctx.globalAlpha = grain * strength
    ctx.fillStyle = texture
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.restore()
  }

  const colors = makePalette(options.colors, ["#91a81e","#dc861c","#fa7758","#220d29","#aa345e","#ec83a6","#7370c6","#ffd492"])
  const angle = number(options.angle, 0, -360, 360) * tau / 360
  const softness = number(options.softness, 1, .52, 1.8)
  const field = doc.createElement('canvas')
  const g = field.getContext('2d')
  const random = sequence(seed)
  const centers = [
    [-.054, .39, .32, .44],
    [.304, .17, .27, .33],
    [.629, .185, .241, .378],
    [1.01, .02, .281, .4],
    [.946, .695, .258, .505],
    [.536, .86, .33, .351],
    [.157, 1.042, .34, .322],
    [.39, .529, .221, .26]
  ].map(([x,y,a,b], i) => ({
    x: x + .087 * (random() - .5),
    y: y + .091 * (random() - .5),
    invX: 1 / (a * softness) ** 2,
    invY: 1 / (b * softness) ** 2,
    phase: tau * random(), rgb: colors[i]
  }))
  let pixels
  function layout() {
    const k = Math.min(1, 270 / Math.max(w,h))
    field.width = Math.max(100, Math.round(w*k))
    field.height = Math.max(100, Math.round(h*k))
    pixels = g.createImageData(field.width, field.height)
  }
  function paint(t) {
    const c = Math.cos(angle) / scale, s = Math.sin(angle) / scale
    const phase = t * .31
    for (const point of centers) {
      point.u = point.x + .086 * Math.sin(point.phase + phase)
      point.v = point.y + .071 * Math.cos(point.phase + phase * .83)
    }
    let offset = 0
    for (let j=0; j<field.height; j++) {
      const v = (j + .5) / field.height - .5
      for (let i=0; i<field.width; i++) {
        const u = (i + .5) / field.width - .5
        const x = .5 + c*u - s*v + .042*Math.sin(1.42 + 4*v - 1.6*u + phase)
        const y = .5 + s*u + c*v + .057*Math.sin(2.8 - 3.2*u - 1.8*v + phase*.6)
        let r=0, g=0, b=0, sum=0
        for (let k=0; k<centers.length; k++) {
          const point = centers[k]
          const d = (point.u-x)**2 * point.invX + (point.v-y)**2 * point.invY
          const contribution = Math.exp(-1.41*d)
          r += point.rgb[0] * contribution
          g += point.rgb[1] * contribution
          b += point.rgb[2] * contribution
          sum += contribution
        }
        const top = .288 * Math.exp(-Math.max(0,y)*6.1)
        const glare = .082 * Math.exp(-6.9*((x-.408)**2+(y-.59)**2))
        const weight = (1 - top + glare - .102 * (u*u + v*v)) / sum
        pixels.data[offset++] = r*weight
        pixels.data[offset++] = g*weight
        pixels.data[offset++] = b*weight
        pixels.data[offset++] = 255
      }
    }
    g.putImageData(pixels,0,0)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(field, 0, 0, w, h)
    finish(.238)
  }

  function render(now) {
    frame = 0
    if (!alive || !visible || doc.hidden || !w || !h) return
    const animate = speed > 0 && !reduced.matches
    if (animate && last && now - last < 45.00) { invalidate(); return }
    if (animate && last) elapsed += Math.min(.13, (now - last) / 1000) * speed
    last = animate ? now : 0
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    ctx.save()
    paint(elapsed)
    ctx.restore()
    if (animate) invalidate()
  }
  function invalidate() {
    if (alive && visible && w && h && !frame && !doc.hidden) frame = win.requestAnimationFrame(render)
  }
  function resize() {
    if (!alive) return
    const width = root.clientWidth
    const height = root.clientHeight
    if (!width || !height) { w = h = 0; return }
    const ratio = Math.min(win.devicePixelRatio || 1, 2.5, Math.sqrt(3400000 / (width * height)))
    if (width === w && height === h && dpr === ratio) return
    w = width
    h = height
    dpr = ratio
    canvas.width = Math.max(1, Math.round(w * dpr))
    canvas.height = Math.max(1, Math.round(h * dpr))
    layout()
    invalidate()
  }
  function resume() { last = 0; invalidate() }
  listen(reduced, 'change', resume)
  listen(doc, 'visibilitychange', resume)
  const dimensions = new win.ResizeObserver(resize)
  const intersection = new win.IntersectionObserver(entries => {
    const next = entries[entries.length - 1].isIntersecting
    if (visible === next) return
    visible = next
    resume()
  })
  dimensions.observe(root)
  intersection.observe(root)
  resize()

  return () => {
    if (!alive) return
    alive = false
    dimensions.disconnect()
    intersection.disconnect()
    lifetime.abort()
    win.cancelAnimationFrame(frame)
    canvas.remove()
  }
}
