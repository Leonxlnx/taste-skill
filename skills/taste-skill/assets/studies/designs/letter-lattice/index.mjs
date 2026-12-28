export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
  const letters = Array.from(options.word || 'crystal').slice(0, 12)
  const rows = clamp(Math.round(options.rows || 6), 2, 9)
  const depth = clamp(Math.round(options.depth || 5), 2, 8)
  const panel = doc.createElement('div')
  panel.className = 'letter-lattice'
  panel.style.setProperty('--ll-paper', options.paper || '#152a51')
  panel.style.setProperty('--ll-front', options.front || '#ffd295')
  panel.style.setProperty('--ll-back', options.back || '#7ca3e6')
  root.append(panel)
  const stage = doc.createElement('button')
  stage.className = 'll-stage'
  stage.type = 'button'
  stage.setAttribute('aria-label', 'Rotate ' + letters.join('') + ' with the arrow keys')
  panel.append(stage)
  if (options.caption) {
    const caption = doc.createElement('p')
    caption.className = 'll-caption'
    caption.textContent = options.caption
    panel.append(caption)
  }
  const glyphs = []
  const rad = Math.PI / 180
  const initialAngle = (options.angle ?? -29) * rad
  const initialTilt = (options.tilt ?? 22) * rad
  let angle = initialAngle, tilt = initialTilt, step = 0, request = 0
  let width = 0, height = 0, unit = 0
  for (let z = 0; z < depth; z++) {
    for (let y = 0; y < rows; y++) {
      for (const [x, letter] of letters.entries()) {
        const node = doc.createElement('span')
        node.className = 'll-letter'
        node.setAttribute('aria-hidden', 'true')
        node.textContent = letter
        const weight = Math.round(850 - x / Math.max(1, letters.length - 1) * 590)
        const soft = Math.round(100 * y / (rows - 1))
        node.style.fontVariationSettings = '"wght" ' + weight + ', "SOFT" ' + soft
        if (z % 2) node.style.fontStyle = 'italic'
        stage.append(node)
        glyphs.push({ node, x: x - (letters.length - 1) / 2, y: y - (rows - 1) / 2, z: z - (depth - 1) / 2 })
      }
    }
  }
  function draw() {
    const a = Math.cos(angle), b = Math.sin(angle)
    const c = Math.cos(tilt), d = Math.sin(tilt)
    const half = ((letters.length - 1) * Math.abs(b * c)
      + (rows - 1) * Math.abs(d) + (depth - 1) * Math.abs(a * c)) / 2
    for (const glyph of glyphs) {
      const u = glyph.x * a + glyph.z * b
      const w = glyph.z * a - glyph.x * b
      const v = glyph.y * c - w * d
      const z = (glyph.y * d + w * c) / Math.max(.001, half)
      const near = (z + 1) / 2
      const factor = 1 / (1 - z * .13)
      const style = glyph.node.style
      style.transform = 'translate(-50%, -50%) translate(' + (u * unit * factor) +
        'px, ' + (v * unit * factor) + 'px) scale(' + factor + ')'
      const face = glyph.z * Math.sign(a * c) === (depth - 1) / 2 ? Math.abs(a * c) : 0
      const light = Math.min(1, near * near + .72 * face)
      style.setProperty('--ll-light', Math.floor(100 * light) + '%')
      style.opacity = String(Math.min(1, .025 + .85 * near ** 2.7 + .94 * face))
      style.zIndex = String(Math.round(near * 1000))
    }
  }
  function resize() {
    width = stage.clientWidth
    height = stage.clientHeight
    const diagonal = Math.hypot(letters.length - 1, rows - 1, depth - 1)
    unit = Math.min(width * .98, height * 1.07) / (diagonal + .8)
    stage.style.setProperty('--ll-unit', unit + 'px')
    draw()
  }
  function rotate(dx, dy) {
    win.cancelAnimationFrame(request)
    const start = win.performance.now()
    const duration = reduced.matches ? 0 : Math.max(0, options.duration ?? 540)
    const x = angle, y = tilt
    const animate = now => {
      const progress = duration ? clamp((now - start) / duration, 0, 1) : 1
      const ease = 1 - (1 - progress) ** 3
      angle = x + dx * ease
      tilt = y + dy * ease
      draw()
      if (progress < 1) request = win.requestAnimationFrame(animate)
    }
    animate(start)
  }
  let drag = null, moved = false
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    win.cancelAnimationFrame(request)
    drag = { x: e.clientX, y: e.clientY, angle, tilt }
    moved = false
    stage.setPointerCapture(e.pointerId)
  })
  stage.addEventListener('pointermove', e => {
    if (!drag || !stage.hasPointerCapture(e.pointerId)) return
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!moved && Math.hypot(dx, dy) < 3) return
    moved = true
    angle = drag.angle + dx * Math.PI / Math.max(width * .68, 1)
    tilt = drag.tilt - dy * Math.PI / Math.max(height, 1)
    win.cancelAnimationFrame(request)
    request = win.requestAnimationFrame(draw)
  })
  stage.addEventListener('lostpointercapture', () => { drag = null })
  stage.addEventListener('click', e => {
    if (!moved || e.detail === 0) rotate(Math.PI / 3, (++step % 2 ? -1 : 1) * .6)
    moved = false
  })
  stage.addEventListener('keydown', e => {
    const keys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }
    if (!Object.hasOwn(keys, e.key)) return
    e.preventDefault()
    const [x, y] = keys[e.key]
    rotate(x * 20 * rad, y * 20 * rad)
  })
  const observer = new win.ResizeObserver(resize)
  observer.observe(stage)
  resize()
  return () => {
    observer.disconnect()
    win.cancelAnimationFrame(request)
    panel.remove()
  }
}
