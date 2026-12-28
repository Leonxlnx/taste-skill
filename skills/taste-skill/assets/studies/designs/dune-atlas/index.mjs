export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const lifetime = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, { signal: lifetime.signal })
  const add = (name, className, parent) => {
    const child = doc.createElement(name)
    child.className = className
    parent.append(child)
    return child
  }
  const stage = add('div', 'dune-atlas', root)
  stage.tabIndex = 0
  stage.setAttribute('role', 'region')
  stage.setAttribute('aria-label', 'Dune trail. Scroll through the terrain or choose a waypoint.')
  const track = add('div', 'da-track', stage)
  const frame = add('div', 'da-view', track)
  const canvas = add('canvas', 'da-land', frame)
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  const heading = add('h2', 'da-heading', frame)
  const enter = add('button', 'da-enter', frame)
  enter.type = 'button'
  enter.textContent = options.prompt || 'Follow the trail'
  const terrain = doc.createElement('canvas')
  const g = terrain.getContext('2d')
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))
  const zoom = Number.isFinite(options.zoom) ? clamp(options.zoom, 1.4, 4) : 2.45
  const length = Number.isFinite(options.scrollLength) ? clamp(options.scrollLength, 2, 8) : 4
  track.style.height = (1 + length) * 100 + '%'
  frame.style.height = 100 / (1 + length) + '%'
  const path = [[.25,.78],[.4,.65],[.38,.49],[.54,.48],[.6,.33],[.73,.27]]
  const labels = ['The windward slope', 'At the saddle', 'A sheltered hollow', 'The long crest', 'The slip face', 'Beyond the ridge']
  const names = labels.map((value, i) => options.stops?.[i] || value)
  const base = options.paper || '#ebdfce'
  const ink = options.ink || '#312713'
  const line = options.route || '#fff5cb'
  const tag = options.marker || '#233b41'
  const low = options.lowland || '#613e35'
  const high = options.ridge || '#fbd79c'
  stage.style.backgroundColor = base
  stage.style.color = ink
  stage.style.setProperty('--da-line', line)
  stage.style.setProperty('--da-ink', tag)
  let w = 0, h = 0, frameId = 0, alive = true
  const buttons = names.map((value, i) => {
    const button = add('button', 'da-point', frame)
    button.type = 'button'
    button.setAttribute('aria-label', value)
    listen(button, 'click', () => jump(.22 + .78 * i / (path.length - 1)))
    return button
  })

  // Build a shaded relief from multiple scales of wind-shaped ridges.
  function relief() {
    const size = 1024
    terrain.width = terrain.height = size
    const rgb = color => {
      g.fillStyle = color
      g.fillRect(0, 0, 1, 1)
      return g.getImageData(0, 0, 1, 1).data
    }
    const a = rgb(low), b = rgb(high)
    const field = new Float32Array(size * size)
    const random = new Float32Array(256 * 256)
    let seed = 83359
    for (let i = 0; i < random.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      random[i] = seed / 4294967296
    }
    const noise = (x, y) => {
      const col = Math.floor(x), row = Math.floor(y)
      const u = x - col, v = y - row
      const x0 = col & 255, y0 = (row & 255) * 256
      const x1 = (col + 1) & 255, y1 = ((row + 1) & 255) * 256
      const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v)
      return (random[y0 + x0] * (1 - s) + random[y0 + x1] * s) * (1 - t)
        + (random[y1 + x0] * (1 - s) + random[y1 + x1] * s) * t
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size, v = y / size
        const wind = noise(u * 3, v * 3.8) * .66 + noise(u * 8, v * 8) * .12
        const dune = Math.abs(Math.sin(15 * (u + .52 * v + .57 * wind)))
        const fingers = Math.abs(Math.sin(42 * (u + .34 * v + .35 * wind + .06 * noise(11 * u, 14 * v))))
        const fold = .16 * noise(u * 19, v * 12) + .061 * noise(u * 39, v * 35) + .021 * noise(u * 96, v * 70)
        field[y * size + x] = .72 * (1 - dune ** .73) + .18 * (1 - fingers ** .64) + fold
      }
    }
    const pixels = g.createImageData(size, size)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x
        const z = field[i]
        const dx = (field[i + Number(x < size - 1)] - field[i - Number(x > 0)]) * 46
        const dy = (field[i + (y < size - 1 ? size : 0)] - field[i - (y ? size : 0)]) * 46
        const shade = (.42 - dx * .8 - dy * .4) / Math.sqrt(1 + dx * dx + dy * dy)
        const contour = Math.max(0, 1 - Math.abs((z * 14) % 1 - .5) * 13)
        const light = clamp(.29 + z * .34 + shade * .38 - .11 * contour + .13 * (random[i & 65535] - .5))
        for (let k = 0; k < 3; k++) pixels.data[i * 4 + k] = a[k] + (b[k] - a[k]) * light
        pixels.data[i * 4 + 3] = 255
      }
    }
    g.putImageData(pixels, 0, 0)
  }

  // Catmull-Rom interpolation keeps the camera on the drawn trail.
  function sample(t) {
    const distance = clamp(t) * (path.length - 1)
    const i = Math.min(path.length - 2, Math.floor(distance))
    const u = distance - i
    return [0, 1].map(axis => {
      const a = path[Math.max(0, i - 1)][axis], b = path[i][axis]
      const c = path[i + 1][axis], d = path[Math.min(i + 2, path.length - 1)][axis]
      return b + .5 * u * ((c - a) + u * ((2 * a - 5 * b + 4 * c - d) + u * (3 * b - a - 3 * c + d)))
    })
  }
  const points = Array.from({ length: 241 }, (_, i) => {
    const t = i / 240
    const [x, y] = sample(t)
    const bend = .0035 * Math.sin(t * 37 * Math.PI) * Math.sin(t * Math.PI * 5)
    return [x + bend, y - .74 * bend]
  })

  function draw() {
    frameId = 0
    if (!alive || !w || !h) return
    const progress = clamp(stage.scrollTop / Math.max(1, stage.scrollHeight - stage.clientHeight))
    const intro = clamp(progress / .22)
    const expand = intro * intro * (3 - 2 * intro)
    const distance = clamp((progress - .22) / .78)
    const mobile = w < h
    const left = (mobile ? .03 : .238) * w * (1 - expand)
    const top = .04 * h * (1 - expand)
    const width = w - left - .03 * w * (1 - expand)
    const height = h - top * 2
    const span = Math.max(width, height) * (1 + (zoom - 1) * expand)
    const focus = sample(distance)
    const cx = .5 + (focus[0] - .5) * expand
    const cy = .5 + (focus[1] - .5) * expand
    const ox = clamp(left + width / 2 - span * cx, left + width - span, left)
    const oy = clamp(top + height / 2 - span * cy, top + height - span, top)
    const at = p => [ox + p[0] * span, oy + p[1] * span]
    ctx.fillStyle = base
    ctx.fillRect(0, 0, w, h)
    ctx.save()
    ctx.beginPath()
    ctx.rect(left, top, width, height)
    ctx.clip()
    ctx.drawImage(terrain, ox, oy, span, span)
    function route(end, color, weight) {
      ctx.lineWidth = weight
      ctx.strokeStyle = color
      ctx.beginPath()
      for (let i = 0; i <= end; i++) ctx.lineTo(...at(points[i]))
      ctx.stroke()
    }
    ctx.lineJoin = ctx.lineCap = 'round'
    route(240, tag, 3.7)
    route(240, line, 2.15)
    route(Math.round(240 * distance), line, 4)
    ctx.restore()
    const active = Math.round(distance * (path.length - 1))
    buttons.forEach((button, i) => {
      const [x, y] = at(path[i])
      button.style.left = x + 'px'
      button.style.top = y + 'px'
      button.hidden = x < left + 10 || x > left + width - 10 || y < top + 10 || y > top + height - 10
      button.setAttribute('aria-current', i === active && progress > .14 ? 'step' : 'false')
    })
    enter.style.left = left + width * .5 + 'px'
    enter.style.opacity = String(clamp(1 - intro * 2.5))
    enter.hidden = intro > .4
    heading.textContent = progress < .14 ? (options.title || 'Across the dunes') : names[active]
    heading.style.color = mobile || intro > .17 ? line : ink
    heading.style.textShadow = mobile || intro > .17 ? '0 1px 14px rgba(27,18,8,.53)' : 'none'
  }

  function schedule() {
    if (alive && !frameId) frameId = win.requestAnimationFrame(draw)
  }
  function resize() {
    w = frame.clientWidth
    h = frame.clientHeight
    const dpr = Math.min(win.devicePixelRatio || 1, 2)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    schedule()
  }
  function jump(fraction) {
    stage.scrollTo({
      top: clamp(fraction) * (stage.scrollHeight - stage.clientHeight),
      behavior: motion.matches ? 'instant' : 'smooth'
    })
  }
  listen(enter, 'click', () => { stage.focus({ preventScroll: true }); jump(.22) })
  listen(stage, 'scroll', schedule)
  listen(stage, 'keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const progress = stage.scrollTop / Math.max(1, stage.scrollHeight - stage.clientHeight)
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') jump(progress + .085)
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') jump(progress - .085)
    else if ((event.key === 'Enter' || event.key === ' ') && event.target === stage) jump(progress < .22 ? .22 : progress + .156)
    else return
    event.preventDefault()
  })
  const observer = new win.ResizeObserver(resize)
  observer.observe(frame)
  relief()
  resize()
  return () => {
    alive = false
    lifetime.abort()
    observer.disconnect()
    win.cancelAnimationFrame(frameId)
    stage.remove()
  }
}
