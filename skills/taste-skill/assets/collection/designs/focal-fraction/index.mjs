export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
  const numeric = (n, fallback, low, high) => clamp(Number.isFinite(n) ? n : fallback, low, high)
  const make = (parent, tag, cls, text) => {
    const element = doc.createElement(tag)
    element.className = cls
    if (text != null) element.textContent = text
    parent.append(element)
    return element
  }
  const life = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: life.signal })
  const items = Array.isArray(options.items) ? options.items : []
  const total = Number.isSafeInteger(options.total) && options.total > 0 ? options.total : Math.max(1, items.length)
  let value = Math.round(numeric(options.value, items.length ? 1 : 0, 0, total))
  // Above this limit individual points become smaller than the stroke. Keep the exact fraction.
  const discrete = total <= 180
  const interactive = discrete && options.interactive === true
  const titleOf = index => items[index]?.title || ''
  const frameOf = index => items[index] || items[0] || null
  const host = make(root, 'div', 'focal-fraction')
  const prop = (k, v) => host.style.setProperty('--ff-' + k, v)
  prop('ink', options.ink || '#fffbf1')
  prop('highlight', options.highlight || '#ffae68')
  prop('shade', options.shade || '#040f22')
  prop('time', numeric(options.duration, 510, 0, 2400) + 'ms')
  host.setAttribute('role', interactive ? 'radiogroup' : 'img')
  const label = options.label || 'Photo sequence'
  const photos = make(host, 'div', 'ff-photos')
  const veil = make(host, 'div', 'ff-veil')
  veil.style.opacity = numeric(options.opacity, .26, 0, 1)
  const shield = make(host, 'div', 'ff-shield')
  shield.style.opacity = numeric(options.centerShade, .65, 0, 1)
  const center = make(host, 'div', 'ff-center')
  center.setAttribute('aria-hidden', 'true')
  const count = make(center, 'div', 'ff-count')
  count.style.fontFamily = options.font || 'Archivo, sans-serif'
  count.style.fontWeight = numeric(options.weight, 560, 100, 950)
  const now = make(count, 'span', 'ff-now')
  make(count, 'span', 'ff-separator')
  make(count, 'span', 'ff-total', total)
  const title = make(center, 'div', 'ff-title')
  title.style.fontFamily = options.captionFont || 'Inter Tight, sans-serif'
  const rays = [], points = []
  const angle = numeric(options.startAngle, -90, -3600, 3600)
  const duration = numeric(options.duration, 510, 0, 2400)
  const photoCache = new Map()
  let displayed = null, requested = null, radius = 0, clearance = 0

  function safeImage(input) {
    if (typeof input !== 'string' || !input.trim()) return ''
    if (/^data:image\/(?:png|webp|jpeg|avif);base64,[A-Za-z0-9+/]+=*$/i.test(input)) return input
    try {
      const url = new URL(input, doc.baseURI)
      if (/^(https?|blob):$/.test(url.protocol) || (url.protocol === 'file:' && doc.location.protocol === 'file:')) return url.href
    } catch {}
    return ''
  }
  function show(frame) {
    const url = safeImage(frame?.src)
    requested = url
    if (!url) {
      displayed?.classList.remove('ff-visible')
      displayed = null
      return
    }
    const position = numeric(frame.focusX, 50, 0, 100) + '% ' + numeric(frame.focusY, 50, 0, 100) + '%'
    let next = photoCache.get(url)
    const reveal = () => {
      if (requested !== url || life.signal.aborted) return
      if (displayed !== next) {
        if (!displayed) next.style.transition = 'none'
        displayed?.classList.remove('ff-visible')
        next.classList.add('ff-visible')
        displayed = next
      }
    }
    if (!next) {
      next = make(photos, 'img', 'ff-photo')
      photoCache.set(url, next)
      next.alt = ''
      next.draggable = false
      listen(next, 'load', reveal)
      listen(next, 'error', () => {
        if (requested === url) show(null)
        photoCache.delete(url)
        next.remove()
      })
      next.src = url
    }
    next.style.objectPosition = position
    next.style.transformOrigin = position
    next.style.transform = 'scale(' + numeric(frame.zoom,1,1,2.5) + ')'
    if (displayed && displayed !== next) displayed.style.transition = ''
    next.style.transition = ''
    if (next.complete && next.naturalWidth) reveal()
  }
  function fitText() {
    if (!radius || life.signal.aborted) return
    const width = clearance * 1.59
    const letter = clamp(radius * .071, 12, 21)
    const size = Math.min(clearance * .82, radius * .28, 102)
    title.style.width = width + 'px'
    title.style.fontSize = letter + 'px'
    title.hidden = options.showTitle === false || !title.textContent || clearance < 35
    count.style.fontSize = size + 'px'
    // Condensed and tabular digits occupy different widths in the available typefaces.
    if (count.offsetWidth > width) count.style.fontSize = size * width / count.offsetWidth + 'px'
    if (center.offsetHeight > clearance * 1.39) title.hidden = true
  }
  function update(old = value) {
    now.textContent = value
    const caption = value ? frameOf(value-1)?.title || '' : ''
    title.textContent = caption
    host.setAttribute('aria-label', interactive ? label : [label, value + ' / ' + total, caption].filter(Boolean).join(', '))
    const delta = Math.abs(old - value)
    for (let i = 0; i < points.length; i++) {
      const on = i < value, current = i === value - 1
      const changed = on !== (i < old)
      const order = value > old ? i - old : old - i - 1
      const delay = changed ? Math.max(order, 0) * duration * .38 / Math.max(delta - 1, 1) : 0
      for (const el of [points[i], rays[i]]) {
        el.style.setProperty('--ff-delay', (delay + (el === points[i] && changed && on ? duration * .47 : 0)) + 'ms')
        el.classList.toggle('ff-on', on)
        el.classList.toggle('ff-active', current)
      }
      if (interactive) {
        points[i].tabIndex = i === Math.max(0, value - 1) ? 0 : -1
        points[i].setAttribute('aria-checked', String(current))
      }
    }
    show(frameOf(value - 1))
    fitText()
  }
  function select(index, focus) {
    const old = value
    value = index + 1
    if (old !== value) update(old)
    if (focus) points[index].focus({ preventScroll: true })
    if (old !== value) options.onChange?.(value, total, frameOf(index))
  }
  if (discrete) {
    for (let i = 0; i < total; i++) {
      const ray = make(host, 'div', 'ff-spoke')
      ray.setAttribute('aria-hidden', 'true')
      rays.push(ray)
      const point = make(host, interactive ? 'button' : 'div', 'ff-mark')
      points.push(point)
      if (!interactive) continue
      point.type = 'button'
      point.setAttribute('role', 'radio')
      point.setAttribute('aria-label', [i + 1 + ' / ' + total, titleOf(i)].filter(Boolean).join(', '))
      listen(point, 'click', () => select(i, false))
      listen(point, 'keydown', e => {
        if (e.altKey || e.ctrlKey || e.metaKey) return
        const destination = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: total - 1 }[e.key]
        if (typeof destination !== 'number') return
        e.preventDefault()
        select((total + destination) % total, true)
      })
    }
  }
  function layout() {
    const width = host.clientWidth, height = host.clientHeight
    if (!width || !height || life.signal.aborted) return
    const side = Math.min(width, height)
    radius = side * numeric(options.radius, .39, .2, .44)
    clearance = radius * numeric(options.innerGap, .36, .24, .69)
    const spacing = 2 * radius * Math.sin(Math.PI / Math.max(total, 2))
    const dot = Math.min(radius * .116 * numeric(options.dotScale, 1, .4, 1.9), spacing * .56, side * .08)
    const line = Math.min(numeric(options.lineWidth, 1.2, .5, 6), dot * .27)
    prop('shield', Math.max(clearance * 2.45, 80) + 'px')
    prop('size', dot + 'px')
    prop('line', line + 'px')
    prop('hit', Math.min(spacing, Math.max(dot * 1.58, 44), side - radius * 2) + 'px')
    for (let i = 0; i < points.length; i++) {
      const degrees = angle + i * 360 / total
      const radians = degrees * Math.PI / 180
      const ray = rays[i].style
      ray.width = Math.max(0, radius - clearance - dot / 2) + 'px'
      ray.transform = 'translateY(-50%) rotate(' + degrees + 'deg) translateX(' + clearance + 'px)'
      points[i].style.left = width / 2 + Math.cos(radians) * radius + 'px'
      points[i].style.top = height / 2 + Math.sin(radians) * radius + 'px'
    }
    fitText()
  }
  update()
  layout()
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  doc.fonts?.ready.then(fitText)
  return () => {
    life.abort()
    observer.disconnect()
    photoCache.clear()
    host.remove()
  }
}
