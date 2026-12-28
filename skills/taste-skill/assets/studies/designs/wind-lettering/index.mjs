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
  const panel = make('div', root, 'wind-lettering')
  panel.style.setProperty('--wl-paper', options.paper || '#24302c')
  panel.style.setProperty('--wl-ink', options.ink || '#d9ffa0')
  panel.style.setProperty('--wl-dial', options.dial || '#fff6df')
  const stage = make('button', panel, 'wl-stage')
  const field = make('canvas', stage, 'wl-field')
  field.setAttribute('aria-hidden', 'true')
  const gauge = make('span', stage, 'wl-gauge')
  const caption = make('span', gauge, 'wl-caption')
  const dial = make('span', gauge, 'wl-dial')
  const needle = make('span', dial, 'wl-needle')
  const title = options.title || []
  const lines = [...title, ...(options.lines || [])]
  stage.setAttribute('aria-label', lines.join(' ') + '. Drag to steer, use arrow keys to adjust wind, press Enter to toggle motion.')
  const context = field.getContext('2d')
  const mask = doc.createElement('canvas')
  const ink = mask.getContext('2d', { willReadFrequently: true })
  const duration = Math.max(850, options.duration || 4500)
  let marks = [], w = 0, h = 0, pitch = 5, frame = 0, last = 0, time = 0
  let heading = (((options.direction ?? 298) % 360) + 360) % 360
  let strength = clamp((options.strength ?? 48) / 100)
  let active = options.motion !== false && !reduced.matches
  let visible = true, alive = true, moved = false, pointer = null
  function measure() {
    if (!alive) return
    w = stage.clientWidth
    h = stage.clientHeight
    if (!w || !h) return
    const ratio = Math.min(1.75, win.devicePixelRatio || 1)
    field.width = Math.round(w * ratio)
    field.height = Math.round(h * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    const phone = w < h
    const width = w * (phone ? .84 : .7)
    const height = h * (phone ? .74 : .87)
    ink.font = '870 100px Archivo, sans-serif'
    const widest = Math.max(1, ...lines.map(line => ink.measureText(line).width / 100))
    const size = Math.min(width / widest, height / (lines.length * .91 + .6))
    pitch = Math.max(2.2, size / 22, Math.sqrt(width * height / 35000))
    mask.width = Math.ceil(w / pitch)
    mask.height = Math.ceil(h / pitch)
    ink.setTransform(1 / pitch, 0, 0, 1 / pitch, 0, 0)
    ink.font = '870 ' + size + 'px Archivo, sans-serif'
    ink.textBaseline = 'alphabetic'
    const top = Math.max(.07 * h, (h - size * (lines.length * .91 + .62)) / 2)
    for (let i = 0; i < lines.length; i++) {
      const indent = i < title.length ? 0 : .055 * w
      ink.fillText(lines[i], w * .056 + indent, top + size * (.75 + i * .91 + (i < title.length ? 0 : .62)))
    }
    const pixels = ink.getImageData(0, 0, mask.width, mask.height).data
    marks = []
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] < 105) continue
      const x = (i / 4 % mask.width + .5) * pitch
      const y = (Math.floor(i / 4 / mask.width) + .5) * pitch
      marks.push({ x, y, delay: x * .014 + y * .025 + .16 * Math.sin(i * 42.63) })
    }
    paint()
  }
  function paint() {
    if (!w) return
    const base = (heading - 90) * Math.PI / 180
    context.clearRect(0, 0, w, h)
    context.strokeStyle = options.ink || '#d9ffa0'
    context.lineWidth = Math.max(.9, pitch * .31)
    context.lineCap = 'round'
    context.beginPath()
    for (const mark of marks) {
      const wave = Math.sin(time - mark.delay)
      const angle = base + wave * (.16 + strength * .44)
      const extent = pitch * (.58 + strength * (1.85 + .48 * wave))
      const x = Math.cos(angle) * extent
      const y = Math.sin(angle) * extent
      context.moveTo(mark.x - x * .34, mark.y - y * .34)
      context.lineTo(mark.x + x, mark.y + y)
    }
    context.stroke()
    needle.style.transform = 'rotate(' + heading + 'deg)'
    const value = ['N','NE','E','SE','S','SW','W','NW'][Math.round(heading / 45) % 8] + '  ' + Math.round(strength * 100) + '%'
    if (caption.textContent !== value) caption.textContent = value
  }
  function tick(now) {
    if (!visible || !active || !alive) return
    if (now - last > 38) {
      time += Math.min(110, now - last) * Math.PI * 2 / duration
      last = now
      paint()
    }
    frame = win.requestAnimationFrame(tick)
  }
  function activate() {
    win.cancelAnimationFrame(frame)
    last = win.performance.now()
    stage.setAttribute('aria-pressed', String(active))
    if (active && visible && alive) frame = win.requestAnimationFrame(tick)
  }
  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return
    moved = false
    const rect = stage.getBoundingClientRect()
    const hit = dial.getBoundingClientRect()
    const onDial = Math.hypot(e.clientX - hit.x - hit.width / 2, e.clientY - hit.y - hit.height / 2) <= hit.width
    pointer = {
      x: onDial ? hit.x + hit.width / 2 : e.clientX,
      y: onDial ? hit.y + hit.height / 2 : e.clientY,
      length: onDial ? hit.width * .75 : Math.min(rect.width, rect.height) * .32
    }
    stage.setPointerCapture(e.pointerId)
  })
  stage.addEventListener('pointermove', e => {
    if (!pointer || !stage.hasPointerCapture(e.pointerId)) return
    const dx = e.clientX - pointer.x
    const dy = e.clientY - pointer.y
    if (Math.hypot(dx, dy) < 4) return
    moved = true
    strength = clamp(Math.hypot(dx, dy) / pointer.length)
    heading = (Math.atan2(dy, dx) * 180 / Math.PI + 450) % 360
    paint()
  })
  stage.addEventListener('lostpointercapture', () => { pointer = null })
  stage.addEventListener('click', e => {
    if (moved && e.detail) return
    active = !active
    activate()
  })
  stage.addEventListener('keydown', e => {
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') heading = (heading + (e.key === 'ArrowLeft' ? 345 : 15)) % 360
    else strength = clamp(strength + (e.key === 'ArrowUp' ? .05 : -.05))
    paint()
  })
  function preference() { active = !reduced.matches && options.motion !== false; activate() }
  reduced.addEventListener('change', preference)
  const resize = new win.ResizeObserver(measure)
  const viewport = new win.IntersectionObserver(entries => { visible = entries[0].isIntersecting; activate() })
  resize.observe(stage)
  viewport.observe(panel)
  doc.fonts.load('870 64px Archivo').then(measure)
  measure()
  activate()
  return () => {
    alive = false
    win.cancelAnimationFrame(frame)
    reduced.removeEventListener('change', preference)
    resize.disconnect()
    viewport.disconnect()
    panel.remove()
  }
}
