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
  const panel = make('div', root, 'weight-trail')
  panel.style.setProperty('--wt-paper', options.paper || '#113e43')
  panel.style.setProperty('--wt-ink', options.ink || '#f6ead8')
  panel.style.setProperty('--wt-focus', options.focus || '#fba893')
  const stage = make('button', panel, 'wt-reading')
  const copy = options.text || ''
  stage.setAttribute('aria-label', copy + ' Replay the weight sweep')
  const text = make('span', stage, 'wt-copy')
  text.setAttribute('aria-hidden', 'true')
  const chars = []
  for (const word of copy.split(/(\s+)/)) {
    if (!word) continue
    if (/^\s+$/.test(word)) {
      text.append(doc.createTextNode(' '))
      continue
    }
    const group = make('span', text, 'wt-word')
    for (const char of word) {
      const holder = make('span', group, 'wt-slot', char)
      const ink = make('span', holder, 'wt-char', char)
      chars.push({ holder, ink, x: 0, y: 0, value: -1 })
    }
  }
  if (typeof options.image === 'string' && options.image) {
    const photo = make('img', panel, 'wt-photo')
    photo.alt = options.alt || ''
    if (/^(?:\/(?![\/\\])|(?:\.\/)?media\/[\w./-]+|blob:|data:image\/(?:png|webp|jpeg|gif|avif)[;,]|https?:\/\/)/i.test(options.image)) photo.src = options.image
    else photo.remove()
  }
  let frame = 0, disposed = false, running = false, cursor = -1, radius = 90
  function paint(x, y) {
    for (const entry of chars) {
      const distance = Math.hypot(entry.x - x, (entry.y - y) * 1.06)
      const u = clamp(1 - distance / radius)
      const value = Math.round(100 * u * u * (3 - 2 * u))
      if (value === entry.value) continue
      entry.value = value
      entry.ink.style.setProperty('--wt-mix', value + '%')
      entry.ink.style.fontWeight = String(330 + value * 5.7)
      entry.ink.style.transform = 'scaleX(' + (1 - .00092 * value) + ')'
    }
  }
  function measure() {
    if (disposed) return
    const box = text.getBoundingClientRect()
    radius = Math.max(34, (options.radius || 113) * Math.min(1.5, panel.clientWidth / 1180))
    for (const item of chars) {
      const bounds = item.holder.getBoundingClientRect()
      item.x = bounds.left + bounds.width / 2 - box.left
      item.y = bounds.top + bounds.height / 2 - box.top
    }
    if (!running && cursor >= 0 && chars[cursor]) paint(chars[cursor].x, chars[cursor].y)
  }
  function stop() {
    running = false
    win.cancelAnimationFrame(frame)
  }
  function replay() {
    stop()
    cursor = -1
    if (reduced.matches || chars.length === 0) {
      const middle = chars[Math.floor(chars.length / 2)]
      if (middle) paint(middle.x, middle.y)
      return
    }
    const start = win.performance.now()
    const duration = Math.max(400, options.duration || 2900)
    running = true
    function tick(now) {
      const t = clamp((now - start) / duration)
      const x = text.clientWidth * (1.36 * t - .18)
      const y = text.clientHeight * (.51 + .19 * Math.sin(t * Math.PI * 2))
      paint(x, y)
      if (t < 1) frame = win.requestAnimationFrame(tick)
      else running = false
    }
    frame = win.requestAnimationFrame(tick)
  }
  function point(event) {
    stop()
    cursor = -1
    const box = text.getBoundingClientRect()
    paint(event.clientX - box.left, event.clientY - box.top)
  }
  stage.addEventListener('pointermove', point)
  stage.addEventListener('pointerdown', point)
  stage.addEventListener('pointerleave', () => { if (!running) paint(-2000, -2000) })
  stage.addEventListener('click', event => { if (event.detail === 0 || event.pointerType !== 'touch') replay() })
  stage.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || !chars.length) return
    event.preventDefault()
    stop()
    cursor = (Math.max(0, cursor) + (event.key === 'ArrowLeft' ? -1 : 1) + chars.length) % chars.length
    paint(chars[cursor].x, chars[cursor].y)
  })
  const observer = new win.ResizeObserver(measure)
  observer.observe(text)
  reduced.addEventListener('change', replay)
  doc.fonts.ready.then(() => {
    if (!disposed) { measure(); replay() }
  })
  return () => {
    disposed = true
    stop()
    observer.disconnect()
    reduced.removeEventListener('change', replay)
    panel.remove()
  }
}
