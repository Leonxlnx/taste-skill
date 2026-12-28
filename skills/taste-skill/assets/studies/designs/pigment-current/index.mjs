export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'pigment-current'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Fluid pigment. Drag or hold Space and move with the arrow keys to paint. Release and start a new stroke to switch dyes.')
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

  const paper = options.paper || '#f7eedc'
  const dyes = [options.blue || '#16537c', options.copper || '#c25b31', options.malachite || '#247a6f']
  const spread = number(options.brush, .065, .018, .15)
  const retention = number(options.retention, 16, 2, 100)
  const surface = doc.createElement('canvas')
  const water = surface.getContext('2d')
  function rgb(value) {
    water.fillStyle = value
    water.fillRect(0, 0, 1, 1)
    return Array.from(water.getImageData(0, 0, 1, 1).data.slice(0, 3))
  }
  const base = rgb(paper)
  const pigment = dyes.map(color => rgb(color).map((v, i) => (base[i] - v) / 255))
  let nx, ny, cells, scale, frame, velocity, pigmentFields, pressure, divergence, curl, scratch
  let dye = -1, prevX = .5, prevY = .5, lastMark = 0, painted = false

  function layout() {
    const ratio = Math.min(1, 324 / Math.max(w, h))
    nx = Math.max(50, Math.round(w * ratio))
    ny = Math.max(50, Math.round(h * ratio))
    scale = Math.min(nx, ny)
    surface.width = nx
    surface.height = ny
    cells = nx * ny
    frame = water.createImageData(nx, ny)
    const field = () => new Float32Array(cells)
    velocity = [field(), field()]
    pigmentFields = [field(), field(), field()]
    pressure = field()
    divergence = field()
    curl = field()
    scratch = field()
    // Start with three interleaved streams so a still first frame also
    // shows what the brush can do. They evolve under the same solver.
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const i = x + nx * y
        let u = (x - nx * .5) / scale, v = (y - ny * .5) / scale
        for (const [cx, cy, amount] of [[-.27, -.12, 4], [.24, .12, -4.8], [.02, -.09, 2.8]]) {
          const a = u - cx, b = v - cy
          const twist = amount * Math.exp(-13 * (a * a + b * b))
          velocity[0][i] -= twist * b * 31
          velocity[1][i] += twist * a * 31
          u = cx + a * Math.cos(twist) - b * Math.sin(twist)
          v = cy + b * Math.cos(twist) + a * Math.sin(twist)
        }
        const d = v + .26 * u + .08 * Math.cos(9 * u)
        const fade = Math.exp(-2.2 * (u * u + v * v))
        pigmentFields[0][i] = 2.1 * Math.exp(-42 * (d + .135) ** 2) * fade
        pigmentFields[1][i] = 2.35 * Math.exp(-125 * (d - .135) ** 2) * fade
        pigmentFields[2][i] = 1.65 * Math.exp(-205 * d * d) * fade
      }
    }
  }

  function deposit(x, y, vx, vy, amount) {
    const r = spread * scale
    const x0 = Math.max(0, Math.floor(x - r * 2.6)), x1 = Math.min(nx - 1, x + r * 2.6)
    const y0 = Math.max(0, Math.floor(y - r * 2.6)), y1 = Math.min(ny - 1, y + r * 2.6)
    const swirl = dye === 1 ? -1 : 1
    for (let b = y0; b <= y1; b++) {
      for (let a = x0; a <= x1; a++) {
        const i = a + nx * b, dx = a - x, dy = b - y
        const weight = Math.exp(-(dx * dx + dy * dy) / (r * r)) * amount
        velocity[0][i] += weight * (vx - swirl * 4 * dy)
        velocity[1][i] += weight * (vy + swirl * 4 * dx)
        pigmentFields[dye][i] = Math.min(6, pigmentFields[dye][i] + weight)
      }
    }
    lastMark = clock
    painted = true
  }

  function press() {
    dye = (dye + 1) % dyes.length
    prevX = pointer.x
    prevY = pointer.y
    deposit(prevX * nx, prevY * ny, 8, 3, 2.5)
  }

  function inject() {
    const dx = (pointer.x - prevX) * nx, dy = (pointer.y - prevY) * ny
    const distance = Math.hypot(dx, dy)
    const steps = Math.max(1, Math.ceil(distance / (.55 * spread * scale)))
    const magnitude = distance ? Math.min(70, 5 * distance) / distance : 0
    for (let j = 1; j <= steps; j++) {
      deposit(prevX * nx + dx * j / steps, prevY * ny + dy * j / steps,
        dx * magnitude, dy * magnitude, distance ? .84 : .08)
    }
    prevX = pointer.x
    prevY = pointer.y
  }

  // Semi-Lagrangian transport. A second buffer avoids feeding updated
  // values back into the same sweep.
  function advect(src, u, v, dt, decay) {
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const i = x + y * nx
        const a = clamp(x - dt * u[i], 0, nx - 1.001)
        const b = clamp(y - dt * v[i], 0, ny - 1.001)
        const left = Math.floor(a), top = Math.floor(b), k = left + nx * top
        const ax = a - left, ay = b - top
        const near = src[k] + ax * (src[k + 1] - src[k])
        const far = src[k + nx] + ax * (src[k + nx + 1] - src[k + nx])
        scratch[i] = (near + ay * (far - near)) * decay
      }
    }
    const out = scratch
    scratch = src
    return out
  }

  function integrate(dt) {
    let [u, v] = velocity
    const decay = Math.exp(-dt * .18)
    u = advect(u, u, v, dt, decay)
    v = advect(v, u, v, dt, decay)
    velocity = [u, v]
    for (let y = 1; y < ny - 1; y++) {
      for (let i = y * nx + 1, end = (y + 1) * nx - 1; i < end; i++) {
        curl[i] = .5 * (v[i + 1] - v[i - 1] - u[i + nx] + u[i - nx])
      }
    }
    for (let y = 1; y < ny - 1; y++) {
      for (let i = y * nx + 1, end = (y + 1) * nx - 1; i < end; i++) {
        const dx = Math.abs(curl[i + 1]) - Math.abs(curl[i - 1])
        const dy = Math.abs(curl[i + nx]) - Math.abs(curl[i - nx])
        const force = dt * 5 * curl[i] / Math.sqrt(dx * dx + dy * dy + .0001)
        u[i] = clamp(u[i] + force * dy, -110, 110)
        v[i] = clamp(v[i] - force * dx, -110, 110)
        divergence[i] = .5 * (u[i + 1] - u[i - 1] + v[i + nx] - v[i - nx])
        pressure[i] *= .76
      }
    }
    for (let pass = 0; pass < 7; pass++) {
      for (let y = 1; y < ny - 1; y++) {
        for (let i = y * nx + 1, end = (y + 1) * nx - 1; i < end; i++) {
          pressure[i] = .25 * (pressure[i - 1] + pressure[i + 1] + pressure[i - nx] + pressure[i + nx] - divergence[i])
        }
      }
    }
    for (let y = 1; y < ny - 1; y++) {
      for (let i = y * nx + 1, end = (y + 1) * nx - 1; i < end; i++) {
        u[i] -= .5 * (pressure[i + 1] - pressure[i - 1])
        v[i] -= .5 * (pressure[i + nx] - pressure[i - nx])
      }
    }
    const fade = Math.exp(-dt / retention)
    for (let channel = 0; channel < 3; channel++) {
      pigmentFields[channel] = advect(pigmentFields[channel], u, v, dt, fade)
    }
  }

  function draw(dt, reduced) {
    if (pointer.down && dye >= 0) inject()
    if (!reduced && speed > 0) {
      // Recirculate a little dye in the still background when left alone.
      if (!painted || clock - lastMark > 8) {
        const t = clock * .3
        const k = Math.floor(clock / 5) % 3
        const cx = Math.floor(nx * (.48 + .28 * Math.sin(t)))
        const cy = Math.floor(ny * (.52 + .26 * Math.cos(t * 1.5)))
        for (let y = -5; y <= 5; y++) {
          for (let x = -5; x <= 5; x++) {
            const i = cx + x + (cy + y) * nx
            const amount = Math.exp(-(x * x + y * y) / 20) * dt * speed
            pigmentFields[k][i] = Math.min(4, pigmentFields[k][i] + amount)
            velocity[0][i] += amount * 38 * Math.cos(t)
            velocity[1][i] -= amount * 38 * Math.sin(1.5 * t)
          }
        }
      }
      integrate(Math.min(.05, dt * speed))
    }
    const [a, b, c] = pigmentFields
    const out = frame.data
    for (let i = 0; i < cells; i++) {
      const total = a[i] + b[i] + c[i]
      const mix = (1 - Math.exp(-1.65 * total)) / Math.max(.001, total)
      const veil = .022 * Math.sin(total * 13) * Math.min(total, 1)
      for (let k = 0; k < 3; k++) {
        const absorb = pigment[0][k] * a[i] + pigment[1][k] * b[i] + pigment[2][k] * c[i]
        out[i * 4 + k] = base[k] - 255 * (mix * absorb + veil)
      }
      out[i * 4 + 3] = 255
    }
    water.putImageData(frame, 0, 0)
    ctx.drawImage(surface, 0, 0, w, h)
    return pointer.down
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
