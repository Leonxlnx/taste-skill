export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const events = new win.AbortController()
  const listen = (target, type, fn, config = {}) =>
    target.addEventListener(type, fn, { ...config, signal: events.signal })
  const add = (tag, name, target) => {
    const node = doc.createElement(tag)
    node.className = name
    target.append(node)
    return node
  }
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x))
  const number = (value, fallback, min, max) =>
    Number.isFinite(value) ? clamp(value, min, max) : fallback
  const picture = value => {
    if (typeof value !== 'string' || !value.trim()) return null
    try {
      if (/^data:image\/(?:png|jpeg|webp|avif);base64,[A-Za-z0-9+/]+=*$/.test(value)) return value
      const url = new URL(value, doc.baseURI)
      if (['https:', 'http:', 'blob:'].includes(url.protocol) && !url.username && !url.password) return url.href
    } catch { /* Leave an invalid source unloaded. */ }
    return null
  }
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')

  const stage = add('section', 'art-inspector', root)
  const colour = (key, value) => {
    if (typeof value === 'string' && win.CSS.supports('color', value)) stage.style.setProperty(key, value)
  }
  colour('--ai-paper', options.paper)
  colour('--ai-ink', options.ink)

  const button = add('button', 'ai-print', stage)
  button.type = 'button'
  button.setAttribute('aria-label', options.openLabel || options.title || '')
  button.setAttribute('aria-expanded', 'false')
  button.disabled = true
  const image = add('img', 'ai-art', button)
  image.alt = options.alt || ''
  image.draggable = false
  const lens = add('span', 'ai-lens', button)
  lens.setAttribute('aria-hidden', 'true')
  add('span', 'ai-plus', lens)

  const caption = add('div', 'ai-caption', stage)
  const record = add('div', 'ai-record', caption)
  const artwork = add('div', 'ai-work', record)
  add('h2', 'ai-title', artwork).textContent = options.title || ''
  add('p', 'ai-date', artwork).textContent = [options.artist, options.date].filter(Boolean).join('  ')
  const credit = add('div', 'ai-credit', record)
  add('div', 'ai-collection', credit).textContent = options.collection || ''
  add('p', 'ai-place', credit).textContent = options.place || ''
  const map = add('div', 'ai-overview', stage)
  map.setAttribute('aria-hidden', 'true')
  const miniature = add('img', 'ai-mini', map)
  miniature.alt = ''
  const finder = add('span', 'ai-finder', map)
  const percent = add('div', 'ai-readout', stage)
  percent.setAttribute('role', 'status')

  let width = 0, height = 0, base = 1, aspect = 1
  let zoom = 1, x = 0, y = 0
  let opened = false, phone = false
  let hideTimer = 0, tapTimer = 0, lastTap
  const max = number(options.maxZoom, 8, 1.2, 20)
  const points = new Map()
  const middle = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
  const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  const local = event => {
    const rect = stage.getBoundingClientRect()
    return { x: (event.clientX - rect.x) * width / rect.width, y: (event.clientY - rect.y) * height / rect.height }
  }
  const tween = animated => {
    const ms = !animated || motion.matches ? 0 : number(options.transitionMs, 360, 0, 1600)
    stage.style.setProperty('--ai-duration', ms + 'ms')
  }

  function place() {
    const w = opened ? base * zoom : base / 1.345
    const h = w * aspect
    if (!opened) {
      x = (width - w) / 2
      y = height * (phone ? .438 : .43) - h / 2
    } else {
      x = w <= width ? (width - w) / 2 : clamp(x, width - w, 0)
      y = h <= height ? height * (.537 - .037 * Math.min(1, zoom - 1)) - h / 2 : clamp(y, height - h, 0)
    }
    button.style.width = w + 'px'
    button.style.height = h + 'px'
    button.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
    if (!opened) return
    const left = clamp(-x / w, 0, 1)
    const top = clamp(-y / h, 0, 1)
    finder.style.left = 100 * left + '%'
    finder.style.top = 100 * top + '%'
    finder.style.width = 100 * Math.min(1 - left, width / w) + '%'
    finder.style.height = 100 * Math.min(1 - top, height / h) + '%'
  }
  function layout() {
    if (!image.naturalWidth) return
    const fx = (width / 2 - x) / (base * zoom)
    const fy = (height / 2 - y) / (base * zoom * aspect)
    aspect = image.naturalHeight / image.naturalWidth
    width = stage.clientWidth
    height = stage.clientHeight
    phone = width < 670
    base = Math.max(1, Math.min(width * (phone ? .735 : .755), height * .805 / aspect))
    x = width / 2 - fx * base * zoom
    y = height / 2 - fy * base * zoom * aspect
    map.style.aspectRatio = '1 / ' + aspect
    tween(false)
    place()
    button.disabled = false
  }
  function hide() {
    win.clearTimeout(hideTimer)
    stage.classList.remove('ai-locating')
  }
  function locate() {
    hide()
    if (zoom < 1.005) return
    const ratio = Math.round(base * zoom / image.naturalWidth * 100)
    percent.textContent = [options.zoomLabel, ratio + '%'].filter(Boolean).join(' ')
    stage.classList.add('ai-locating')
    hideTimer = win.setTimeout(hide, number(options.overviewMs, 1250, 0, 8000))
  }
  function cancelTap() {
    win.clearTimeout(tapTimer)
    lastTap = null
  }
  function toggle() {
    cancelTap()
    hide()
    opened = !opened
    zoom = 1
    button.setAttribute('aria-expanded', String(opened))
    button.setAttribute('aria-label', (opened ? options.closeLabel : options.openLabel) || options.title || '')
    caption.inert = opened
    stage.classList.toggle('ai-open', opened)
    tween(true)
    place()
  }
  // An inspection point remains under the same finger throughout a pinch.
  function magnify(target, from, to = from, animate = false) {
    const next = clamp(target, 1, max)
    x = to.x - (from.x - x) * next / zoom
    y = to.y - (from.y - y) * next / zoom
    zoom = next
    tween(animate)
    place()
    locate()
  }
  function tap(point) {
    if (lastTap && gap(point, lastTap) < 44) {
      cancelTap()
      const step = phone ? number(options.phoneTapZoom, 5.8, 1, max) : number(options.desktopTapZoom, 2.4, 1, max)
      magnify(zoom < step * .95 ? step : 1, point, point, true)
    } else {
      cancelTap()
      lastTap = point
      tapTimer = win.setTimeout(toggle, 320)
    }
  }

  listen(button, 'click', event => {
    if (!opened || event.detail === 0) toggle()
  })
  listen(stage, 'wheel', event => {
    if (!opened || event.ctrlKey && event.deltaMode !== 0) return
    event.preventDefault()
    cancelTap()
    const delta = event.deltaY * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? height : 1)
    const rate = event.ctrlKey ? .009 : .00073
    magnify(zoom * Math.exp(-delta * rate), local(event))
  }, { passive: false })

  let origin = null
  listen(stage, 'pointerdown', event => {
    if (!opened || event.button !== 0 || points.size >= 2) return
    const point = local(event)
    stage.setPointerCapture(event.pointerId)
    points.set(event.pointerId, point)
    origin = points.size === 1 ? point : null
    if (points.size === 2) cancelTap()
    stage.classList.add('ai-drag')
  })
  listen(stage, 'pointermove', event => {
    const previous = points.get(event.pointerId)
    if (!previous) return
    const point = local(event)
    if (origin && gap(point, origin) < 4) return
    origin = null
    cancelTap()
    if (points.size === 2) {
      const other = [...points].find(([id]) => id !== event.pointerId)[1]
      const ratio = gap(point, other) / Math.max(1, gap(previous, other))
      magnify(zoom * ratio, middle(previous, other), middle(point, other))
    } else magnify(zoom, previous, point)
    points.set(event.pointerId, point)
  })
  function end(event) {
    if (!points.delete(event.pointerId)) return
    if (!points.size) stage.classList.remove('ai-drag')
    if (event.type === 'pointerup' && origin && opened) tap(local(event))
    origin = null
  }
  listen(stage, 'pointercancel', end)
  listen(stage, 'pointerup', end)
  listen(stage, 'lostpointercapture', end)
  listen(button, 'keydown', event => {
    if (!opened || event.metaKey || event.ctrlKey || event.altKey) return
    const key = event.key
    const centre = { x: width / 2, y: height / 2 }
    const arrows = { ArrowLeft: [72, 0], ArrowRight: [-72, 0], ArrowUp: [0, 72], ArrowDown: [0, -72] }
    if (key === 'Escape') toggle()
    else if (['=', '+', '-'].includes(key)) magnify(zoom * (key === '-' ? .75 : 4 / 3), centre)
    else if (key === 'Home' || key === '0') magnify(1, centre, centre, true)
    else if (arrows[key]) {
      const [dx, dy] = arrows[key]
      magnify(zoom, centre, { x: centre.x + dx, y: centre.y + dy })
    } else return
    event.preventDefault()
  })
  listen(motion, 'change', () => tween(false))
  const observer = new win.ResizeObserver(layout)
  observer.observe(stage)
  listen(image, 'load', layout)
  const src = picture(options.image)
  if (src) image.src = miniature.src = src
  return () => {
    cancelTap()
    hide()
    for (const id of points.keys()) if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id)
    points.clear()
    observer.disconnect()
    events.abort()
    stage.remove()
  }
}
