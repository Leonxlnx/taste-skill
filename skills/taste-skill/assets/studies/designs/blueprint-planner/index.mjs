export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
  const el = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const button = (cls, parent, label, caption) => {
    const node = el('button', cls, parent, caption)
    node.type = 'button'
    if (label) node.setAttribute('aria-label', label)
    return node
  }
  const shell = el('div', 'blueprint-planner', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#073779')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#d9f9ff')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#e0ff56')
  shell.style.setProperty('--edge', win.CSS.supports('color', options.edge || '') ? options.edge : '#14498c')
  shell.style.setProperty('--top', win.CSS.supports('color', options.top || '') ? options.top : '#2864af')
  shell.style.setProperty('--face', win.CSS.supports('color', options.face || '') ? options.face : '#78c3e8')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 540
  shell.style.setProperty('--duration', duration + 'ms')
  const int = (n, fallback) => Number.isInteger(n) ? clamp(n, 1, 6) : fallback
  let bays = int(options.bays, 3), rows = int(options.rows, 3)
  const span = clamp(Number(options.span) || 38, 12, 160)
  const rise = clamp(Number(options.rise) || 31, 12, 160)
  const depth = clamp(Number(options.depth) || 35, 10, 160)
  const thickness = clamp(Number(options.thickness) || 2, .5, 6)
  const stage = el('div', 'drawing', shell)
  el('h2', '', stage, options.title)
  const canvas = el('canvas', '', stage)
  canvas.tabIndex = 0
  canvas.setAttribute('role', 'group')
  canvas.setAttribute('aria-label', 'Rotatable shelf drawing. Use the arrow keys to turn.')
  const context = canvas.getContext('2d')
  const panel = el('div', 'specs', shell)
  el('p', 'caption', panel, options.intro)
  const group = (name, labels) => {
    const field = el('div', 'field', panel)
    el('span', '', field, name)
    const bar = el('div', 'bar', field)
    return labels.map(label => button('', bar, '', label))
  }
  const projections = [[0, 0],[-90, 0],[0, 90],[32, 19]]
  const view = group('View', ['Front','Side','Top','3D'])
  const widths = group('Columns', [1,2,3,4,5,6])
  const heights = group('Rows', [1,2,3,4,5,6])
  const bottom = el('div', 'output', panel)
  const result = el('strong', '', bottom)
  const note = el('span', '', bottom)
  bottom.setAttribute('aria-live', 'polite')
  const select = (nodes, i) => nodes.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
  let yaw = 32, pitch = 19, projection = 3, drag = null, frame = 0
  const cm = n => Number(n.toFixed(1)) + ' cm'
  const draw = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const ratio = Math.min(2, win.devicePixelRatio || 1)
    if (canvas.width !== Math.round(w * ratio)) canvas.width = Math.round(w * ratio)
    if (canvas.height !== Math.round(h * ratio)) canvas.height = Math.round(h * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, w, h)
    const vars = win.getComputedStyle(shell)
    const color = key => vars.getPropertyValue('--' + key).trim()
    const width = bays * (span + thickness) + thickness
    const height = rows * (rise + thickness) + thickness
    const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b)
    const ww = width * Math.abs(ca) + depth * Math.abs(sa)
    const hh = height * Math.abs(cb) + (width * Math.abs(sa) + depth * Math.abs(ca)) * Math.abs(sb)
    const scale = Math.max(.02, Math.min((w - 86) / ww, (h - 92) / hh))
    const project = (x, y, z) => {
      x -= width / 2
      y -= height / 2
      z -= depth / 2
      const d = z * ca - x * sa
      return [w / 2 + (x * ca + z * sa) * scale, h / 2 - 7 + (d * sb - y * cb) * scale, d * cb + y * sb]
    }
    const surfaces = []
    const make = (x, y, dx, dy) => {
      const corners = []
      for (let k = 0; k < 8; k++) corners.push(project(x + dx * (k & 1), y + dy * ((k >> 1) & 1), depth * (k >> 2)))
      for (const [indices, shade, facing] of [
        [[0,2,6,4], 'edge', sa * cb], [[1,3,7,5], 'edge', -sa * cb],
        [[2,3,7,6], 'top', sb], [[0,1,5,4], 'top', -sb],
        [[4,5,7,6], 'face', ca * cb], [[0,1,3,2], 'face', -ca * cb]
      ]) {
        if (facing < 1e-6) continue
        const points = indices.map(i => corners[i])
        surfaces.push({ points, shade, z: points.reduce((s, v) => s + v[2], 0) / 4 })
      }
    }
    // Segment each shelf at its joints so hidden faces sort correctly in the free view.
    for (let i = 0; i <= bays; i++) {
      const x = i * (span + thickness)
      for (let j = 0; j <= rows; j++) {
        const y = j * (rise + thickness)
        make(x, y, thickness, thickness)
        if (j < rows) make(x, y + thickness, thickness, rise)
        if (i < bays) make(x + thickness, y, span, thickness)
      }
    }
    context.lineJoin = 'round'
    context.lineWidth = Math.max(.7, Math.min(1.3, scale * .36))
    context.strokeStyle = color('ink')
    for (const surface of surfaces.sort((l, r) => l.z - r.z)) {
      context.beginPath()
      for (const [x, y] of surface.points) context.lineTo(x, y)
      context.closePath()
      context.fillStyle = color(surface.shade)
      context.fill()
      context.stroke()
    }
    const measure = (x, y, length, value, vertical) => {
      context.save()
      context.translate(x, y)
      if (vertical) context.rotate(-Math.PI / 2)
      context.strokeStyle = context.fillStyle = color('accent')
      context.lineWidth = 1.15
      context.beginPath()
      context.moveTo(-length / 2, 0)
      context.lineTo(length / 2, 0)
      for (const sign of [-1, 1]) {
        context.moveTo(sign * length / 2, -6)
        context.lineTo(sign * length / 2, 6)
      }
      context.stroke()
      context.font = (w < 520 ? 12 : 15) + 'px Consolas, monospace'
      context.textAlign = 'center'
      context.fillText(cm(value), 0, -7)
      context.restore()
    }
    if (projection !== 3) {
      measure(w / 2, (h + hh * scale) / 2 + 23, ww * scale, projection === 1 ? depth : width, false)
      measure((w - ww * scale) / 2 - 18, h / 2 - 7, hh * scale, projection === 2 ? depth : height, true)
    }
  }
  const update = () => {
    result.textContent = bays * rows + (bays * rows === 1 ? ' opening' : ' openings')
    const width = bays * (span + thickness) + thickness
    const height = rows * (rise + thickness) + thickness
    note.textContent = cm(width) + ' × ' + cm(height) + ' × ' + cm(depth)
    select(widths, bays - 1)
    select(heights, rows - 1)
    select(view, projection)
    draw()
  }
  const turn = (angle, elevation, i = 3) => {
    win.cancelAnimationFrame(frame)
    projection = i
    select(view, i)
    const old = yaw, delta = ((angle - old + 540) % 360 + 360) % 360 - 180
    const incline = pitch, start = win.performance.now()
    const advance = time => {
      const t = reduce.matches || !duration ? 1 : clamp((time - start) / duration, 0, 1)
      const weight = 1 - (1 - t) ** 3
      yaw = old + delta * weight
      pitch = incline + (elevation - incline) * weight
      draw()
      if (t < 1) frame = win.requestAnimationFrame(advance)
    }
    advance(start)
  }
  view.forEach((node, i) => listen(node, 'click', () => turn(projections[i][0], projections[i][1], i)))
  widths.forEach((node, i) => listen(node, 'click', () => { bays = i + 1; update() }))
  heights.forEach((node, i) => listen(node, 'click', () => { rows = i + 1; update() }))
  listen(canvas, 'pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    win.cancelAnimationFrame(frame)
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, a: yaw, b: pitch }
  })
  listen(canvas, 'pointermove', e => {
    if (drag?.id !== e.pointerId) return
    projection = 3
    select(view, 3)
    yaw = drag.a + (e.clientX - drag.x) * .52
    pitch = clamp(drag.b - (e.clientY - drag.y) * .42, -80, 90)
    draw()
  })
  listen(canvas, 'lostpointercapture', () => { drag = null })
  listen(canvas, 'keydown', e => {
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    turn(yaw + (e.key === 'ArrowLeft' ? -15 : e.key === 'ArrowRight' ? 15 : 0),
      clamp(pitch + (e.key === 'ArrowUp' ? 10 : e.key === 'ArrowDown' ? -10 : 0), -80, 90))
  })
  const observer = new win.ResizeObserver(draw)
  observer.observe(canvas)
  update()
  return () => {
    win.cancelAnimationFrame(frame)
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
