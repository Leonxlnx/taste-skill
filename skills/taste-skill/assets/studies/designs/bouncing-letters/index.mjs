export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = n => Math.min(1, Math.max(0, n))
  function make(tag, host, name, value) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (value != null) node.textContent = value
    host.append(node)
    return node
  }
  const host = make('div', root, 'bouncing-letters')
  const stage = make('button', host, 'bl-stage')
  stage.setAttribute('aria-label', 'Drag or throw a letter. Press Enter or tap to reverse gravity and switch ink.')
  const letters = Array.from(String(options.letters || '').replace(/\s/g, '') || 'PRESSPRESSPRESS').slice(0, 36)
  const palettes = options.palettes?.length ? options.palettes : [{ paper: '#ff813f', ink: '#481b1e' }]
  const pull = Math.max(.25, Math.min(7, Number(options.gravity) || 2.6))
  const bounce = .9 * clamp((Number(options.bounce ?? .45) || 0) / .9)
  const pieces = letters.map(letter => {
    const node = make('span', stage, 'bl-piece', letter)
    node.setAttribute('aria-hidden', 'true')
    return { node, x: 0, y: 0, vx: 0, vy: 0, angle: 0, spin: 0 }
  })
  let w = 0, h = 0, r = 0, gravity = 1, index = 0
  let drag = null, moved = false, previous = 0, frame = 0, quiet = 0
  function palette() {
    const colors = palettes[index]
    host.style.setProperty('--bl-ink', colors.ink)
    host.style.setProperty('--bl-paper', colors.paper)
  }
  function paint() {
    for (const piece of pieces) {
      piece.node.style.transform = 'translate3d(' + (piece.x - r) + 'px,' + (piece.y - r) + 'px,0) rotate(' + piece.angle + 'rad)'
    }
  }
  function bounds(p) {
    if (p.x < r || p.x > w - r) {
      p.vx *= -bounce
      p.x = Math.min(w - r, Math.max(r, p.x))
      p.spin *= .8
    }
    if (p.y < r || p.y > h - r) {
      p.y = Math.min(h - r, Math.max(r, p.y))
      p.vy = Math.abs(p.vy) > h * .09 ? -p.vy * bounce : 0
      p.vx *= .94
      p.spin = p.spin * .79 + p.vx * gravity * .1 / r
    }
  }
  // Resolve a circular contact with a velocity impulse. A held sort has zero inverse mass.
  function collide(a, b) {
    const x = b.x - a.x, y = b.y - a.y
    if (x * x + y * y >= 4 * r * r) return
    const distance = Math.hypot(x, y)
    const nx = distance ? x / distance : 1, ny = distance ? y / distance : 0
    const ma = drag?.piece === a ? 0 : 1, mb = drag?.piece === b ? 0 : 1
    const depth = (2 * r - distance) / (ma + mb)
    a.x -= ma * depth * nx
    a.y -= ma * depth * ny
    b.x += mb * depth * nx
    b.y += mb * depth * ny
    const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
    if (closing <= 0) return
    const impulse = closing * (closing > h * .12 ? 1 + bounce : 1) / (ma + mb)
    const slip = ((a.vy - b.vy) * nx - (a.vx - b.vx) * ny) * .06
    a.vx -= ma * (impulse * nx - slip * ny)
    a.vy -= ma * (impulse * ny + slip * nx)
    b.vx += mb * (impulse * nx - slip * ny)
    b.vy += mb * (impulse * ny + slip * nx)
    if (ma) a.spin = a.spin * .93 + slip / r
    if (mb) b.spin = b.spin * .93 + slip / r
  }
  function step(dt) {
    for (const p of pieces) {
      if (p === drag?.piece) continue
      p.vy += h * gravity * pull * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.angle += p.spin * dt
      p.spin *= .997
    }
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < pieces.length; i++) {
        const a = pieces[i]
        for (let j = i + 1; j < pieces.length; j++) collide(a, pieces[j])
        bounds(a)
      }
    }
  }
  function tick(now) {
    frame = 0
    const elapsed = Math.min(.05, (now - previous) / 1000)
    previous = now
    const n = Math.max(1, Math.ceil(elapsed * 120))
    for (let i = 0; i < n; i++) step(elapsed / n)
    paint()
    const still = pieces.every(p => Math.hypot(p.vx, p.vy, p.spin * r) < .07 * h)
    quiet = still ? quiet + elapsed : 0
    if (quiet < .5 && !reduced.matches) frame = win.requestAnimationFrame(tick)
  }
  function wake() {
    quiet = 0
    if (!r) return
    if (reduced.matches) {
      win.cancelAnimationFrame(frame)
      frame = 0
      for (let i = 0; i < (drag ? 5 : 270); i++) step(1 / 90)
      paint()
    } else if (!frame) {
      previous = win.performance.now()
      frame = win.requestAnimationFrame(tick)
    }
  }
  function layout() {
    const width = stage.clientWidth, height = stage.clientHeight
    if (!width || !height || width === w && height === h) return
    w = width
    h = height
    drag = null
    r = Math.min(.306 * Math.sqrt(w * h / pieces.length), .14 * Math.min(w, h))
    const columns = Math.max(1, Math.floor(w / (2 * r)))
    const rows = Math.ceil(pieces.length / columns)
    host.style.setProperty('--bl-size', (2 * r) + 'px')
    pieces.forEach((p, i) => {
      const row = Math.floor(i / columns)
      const n = Math.min(columns, pieces.length - row * columns)
      p.x = w * ((i % columns + .5) / n) + Math.sin(i * 31) * r * .17
      const lift = (rows - row - .5) * 2.04 * r + r * (.41 + Math.cos(i * 39) * .27)
      p.y = gravity > 0 ? h - lift : lift
      p.vx = Math.sin(i * 24) * w * .09
      p.vy = -gravity * h * (i % 5) * .06
      p.angle = i * 7.17
      p.spin = Math.sin(17 * i) * 2
    })
    paint()
    wake()
  }
  function position(e) {
    const box = stage.getBoundingClientRect()
    return { x: (e.clientX - box.left) * w / box.width, y: (e.clientY - box.top) * h / box.height }
  }
  function down(e) {
    if (drag || !e.isPrimary || e.button !== 0 || !r) return
    moved = false
    const { x, y } = position(e)
    const piece = pieces.findLast(p => Math.hypot(p.x - x, p.y - y) < r * 1.1)
    if (!piece) return
    stage.setPointerCapture(e.pointerId)
    drag = { piece, id: e.pointerId, dx: piece.x - x, dy: piece.y - y, time: e.timeStamp }
    piece.vx = piece.vy = piece.spin = 0
  }
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return
    const p = drag.piece
    const { x, y } = position(e)
    const nextX = Math.min(w - r, Math.max(r, x + drag.dx))
    const nextY = Math.min(h - r, Math.max(r, y + drag.dy))
    const dt = Math.max(.012, (e.timeStamp - drag.time) / 1000)
    if (!moved && Math.hypot(nextX - p.x, nextY - p.y) < 4) return
    moved = true
    p.vx = Math.min(w * 1.5, Math.max(-w * 1.5, (nextX - p.x) / dt))
    p.vy = Math.min(h * 1.5, Math.max(-h * 1.5, (nextY - p.y) / dt))
    p.x = nextX
    p.y = nextY
    drag.time = e.timeStamp
    paint()
    wake()
    // Only the release should carry this velocity into the simulation.
    drag.vx = p.vx
    drag.vy = p.vy
    p.vx = p.vy = 0
  }
  function release(e) {
    if (drag?.id !== e.pointerId) return
    const p = drag.piece
    const factor = clamp(1 - (e.timeStamp - drag.time) / 170)
    p.vx = (drag.vx || 0) * factor
    p.vy = (drag.vy || 0) * factor
    p.spin = p.vx * .36 / r
    drag = null
    wake()
  }
  function reverse(e) {
    if (moved && e.detail) return
    index = (index + 1) % palettes.length
    palette()
    gravity *= -1
    pieces.forEach((p, i) => {
      p.vx = Math.cos(i * 3.8) * w * .21
      p.vy = h * gravity * (.15 + (i % 4) / 7)
      p.spin = Math.sin(i * 7) * 4
    })
    wake()
  }
  palette()
  const observer = new win.ResizeObserver(layout)
  observer.observe(stage)
  layout()
  const handlers = { pointerdown: down, pointermove: move, pointerup: release, pointercancel: release, lostpointercapture: release, click: reverse }
  for (const [type, fn] of Object.entries(handlers)) stage.addEventListener(type, fn)
  reduced.addEventListener('change', wake)
  return () => {
    observer.disconnect()
    win.cancelAnimationFrame(frame)
    for (const [type, fn] of Object.entries(handlers)) stage.removeEventListener(type, fn)
    reduced.removeEventListener('change', wake)
    host.remove()
  }
}
