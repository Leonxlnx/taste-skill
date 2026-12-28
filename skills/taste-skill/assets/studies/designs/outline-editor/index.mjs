export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const clamp = n => Math.min(1, Math.max(0, n))
  function make(tag, host, name, value) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (value != null) node.textContent = value
    host.append(node)
    return node
  }
  const panel = make('div', root, 'outline-editor')
  panel.style.setProperty('--ole-paper', options.paper || '#eef2c9')
  panel.style.setProperty('--ole-ink', options.ink || '#352250')
  panel.style.setProperty('--ole-accent', options.accent || '#ff6039')
  const word = Array.from((options.word || 'BEND').trim().toUpperCase()).slice(0, 14).join('') || 'BEND'
  const stage = make('div', panel, 'ole-stage')
  make('div', stage, 'ole-opening', options.opening || 'How far can you')
  const board = make('canvas', stage, 'ole-board')
  board.tabIndex = 0
  board.setAttribute('role', 'application')
  board.setAttribute('aria-label', word + '. Use brackets to pick a point, arrow keys to move it and Home to reset.')
  make('div', stage, 'ole-closing', options.closing || 'a straight line?')
  const reset = make('button', stage, 'ole-reset', options.reset || 'Start over')
  const ctx = board.getContext('2d')
  let live = true, loops = [], nodes = [], selected = 0
  let width = 0, height = 0, scale = 1, left = 0, top = 0
  let bounds, drag
  // Collapse a dense bitmap outline to just the control points of its straight runs.
  function simplify(points) {
    const start = points[0], end = points[points.length - 1]
    const dx = end.x - start.x, dy = end.y - start.y
    let best = 1.65, at = 0
    for (let i = 1; i < points.length - 1; i++) {
      const x = points[i].x - start.x, y = points[i].y - start.y
      const t = clamp((x * dx + y * dy) / (dx * dx + dy * dy || 1))
      const distance = Math.hypot(x - dx * t, y - dy * t)
      if (distance > best) { best = distance; at = i }
    }
    if (!at) return [start, end]
    return [...simplify(points.slice(0, at + 1)).slice(0, -1), ...simplify(points.slice(at))]
  }
  function trace() {
    if (!live) return
    const scratch = doc.createElement('canvas')
    const pen = scratch.getContext('2d')
    const font = '900 160px Archivo, sans-serif'
    pen.font = font
    const w = scratch.width = Math.ceil(pen.measureText(word).width) + 32
    const h = scratch.height = 200
    pen.font = font
    pen.fillText(word, 14, 158)
    const bitmap = pen.getImageData(0, 0, w, h).data
    const on = n => bitmap[n * 4 + 3] > 127
    const boundary = new Map()
    for (let p = 0; p < w * h; p++) {
      if (!on(p)) continue
      if (!on(p - w)) boundary.set(p, p + 1)
      if (!on(p + 1)) boundary.set(p + 1, p + w + 1)
      if (!on(p + w)) boundary.set(p + w + 1, p + w)
      if (!on(p - 1)) boundary.set(p + w, p)
    }
    while (boundary.size) {
      const start = boundary.keys().next().value
      const run = []
      let p = start
      while (boundary.has(p)) {
        const next = boundary.get(p)
        run.push({ x: p % w, y: Math.floor(p / w) })
        boundary.delete(p)
        p = next
      }
      if (run.length > 10) {
        const path = simplify([...run, run[0]]).slice(0, -1)
        if (path.length > 2) loops.push(path)
      }
    }
    nodes = loops.flat()
    if (!nodes.length) return
    const xs = nodes.map(pt => pt.x), ys = nodes.map(pt => pt.y)
    bounds = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
    nodes.forEach(pt => { pt.x0 = pt.x; pt.y0 = pt.y })
    resize()
  }
  function resize() {
    if (!bounds || !live) return
    width = board.clientWidth
    height = board.clientHeight
    const dpr = Math.min(win.devicePixelRatio || 1, 2)
    board.width = Math.max(1, Math.round(width * dpr))
    board.height = Math.max(1, Math.round(height * dpr))
    const [x0, y0, x1, y1] = bounds
    scale = Math.max(.001, Math.min(.9 * width / (x1 - x0), .54 * height / (y1 - y0)))
    left = (width - (x1 + x0) * scale) / 2
    top = (height - (y1 + y0) * scale) / 2
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    draw()
  }
  const pos = pt => [pt.x * scale + left, pt.y * scale + top]
  function draw() {
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = options.ink || '#352250'
    ctx.beginPath()
    for (const loop of loops) {
      ctx.moveTo(...pos(loop[0]))
      for (let i = 1; i < loop.length; i++) ctx.lineTo(...pos(loop[i]))
      ctx.closePath()
    }
    ctx.fill('evenodd')
    ctx.strokeStyle = options.accent || '#ff6039'
    ctx.lineWidth = 1.5
    nodes.forEach((point, i) => {
      const [x, y] = pos(point)
      const r = (width < 560 ? 2 : 3.3) + (i === selected ? 2 : 0)
      ctx.fillStyle = i === selected ? ctx.strokeStyle : options.paper || '#eef2c9'
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
      ctx.strokeRect(x - r, y - r, r * 2, r * 2)
    })
  }
  function place(x, y) {
    const point = nodes[selected]
    point.x = (Math.max(8, Math.min(width - 8, x)) - left) / scale
    point.y = (Math.max(8, Math.min(height - 8, y)) - top) / scale
    draw()
  }
  function nearest(event) {
    const box = board.getBoundingClientRect()
    let found = -1, distance = event.pointerType === 'touch' ? 34 : 24
    nodes.forEach((pt, i) => {
      const [x, y] = pos(pt)
      const d = Math.hypot(event.clientX - box.left - x, event.clientY - box.top - y)
      if (d < distance) { distance = d; found = i }
    })
    return found
  }
  board.addEventListener('pointerdown', event => {
    const i = nearest(event)
    if (i < 0 || drag) return
    selected = i
    const [x, y] = pos(nodes[i])
    drag = { id: event.pointerId, dx: event.clientX - x, dy: event.clientY - y }
    board.setPointerCapture(event.pointerId)
    board.style.cursor = 'grabbing'
    draw()
  })
  board.addEventListener('pointermove', event => {
    if (!drag) board.style.cursor = nearest(event) < 0 ? 'default' : 'grab'
    else if (drag.id === event.pointerId) place(event.clientX - drag.dx, event.clientY - drag.dy)
  })
  board.addEventListener('lostpointercapture', () => { drag = null; board.style.cursor = '' })
  function restore() {
    nodes.forEach(pt => { pt.x = pt.x0; pt.y = pt.y0 })
    selected = 0
    draw()
  }
  reset.addEventListener('click', restore)
  board.addEventListener('keydown', event => {
    if (!nodes.length) return
    const key = event.key, amount = event.shiftKey ? 24 : 5
    if (key === 'Home') restore()
    else if (key === '[' || key === ']') {
      selected = (selected + (key === '[' ? -1 : 1) + nodes.length) % nodes.length
      draw()
    } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key)) {
      const [x, y] = pos(nodes[selected])
      place(x + (key === 'ArrowRight' ? amount : key === 'ArrowLeft' ? -amount : 0),
        y + (key === 'ArrowDown' ? amount : key === 'ArrowUp' ? -amount : 0))
    } else return
    event.preventDefault()
  })
  const observer = new win.ResizeObserver(resize)
  observer.observe(board)
  doc.fonts.load('900 160px Archivo', word).then(trace, trace)
  return () => { live = false; observer.disconnect(); panel.remove() }
}
