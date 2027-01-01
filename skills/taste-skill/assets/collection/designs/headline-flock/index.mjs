export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const cap = (v, base, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : base))
  const unit = (v, base = 0) => cap(v, base, 0, 1)
  const smooth = t => t * t * (3 - 2 * t)
  const events = new win.AbortController()
  const listen = (target, key, handler, passive = true) => {
    target.addEventListener(key, handler, { signal:events.signal, passive })
  }
  const add = (tag, cls, parent) => {
    const node = doc.createElement(tag)
    node.className = cls
    parent.append(node)
    return node
  }
  function source(value) {
    if (typeof value !== 'string' || !value.trim()) return ''
    if (/^data:image\/(?:jpeg|png|webp|avif);base64,/i.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (/^(https?|blob):$/.test(url.protocol) || (url.protocol === 'file:' && doc.location.protocol === 'file:')) return url.href
    } catch {}
    return ''
  }

  const original = typeof options.heading === 'string' ? options.heading
    : options.heading?.innerText || options.heading?.textContent || ''
  const config = options.lines || []
  const rows = original.trim() ? original.split(/\r?\n/).filter(s => s.trim()).map((text, i) => ({
    text:text.trim(), italic:!!config[i]?.italic
  })) : config
  const family = options.font || 'Georgia, serif'
  const weight = cap(options.weight, 400, 100, 1000)
  const tracking = cap(options.tracking, -0.023, -0.12, 0.2)
  const leading = cap(options.leading, 0.877, 0.64, 1.65)
  const margin = cap(options.margin, 0.055, 0.02, 0.27)
  const size = cap(options.photoSize, 0.355, 0.15, 0.6)
  const spread = cap(options.spread, 1, 0.45, 1.35)
  const texture = cap(options.grain, 0.053, 0, 0.2)
  const duration = cap(options.duration, 1080, 0, 6000)
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const host = add('div', 'headline-flock', root)
  const board = add('div', 'hf-board', host)
  const heading = add('h2', 'hf-headline', board)
  const flight = add('button', 'hf-pictures', board)
  const grain = add('canvas', 'hf-grain', board)
  const reach = add('div', 'hf-reach', host)
  host.tabIndex = -1
  const scrollable = options.scrollable !== false
  if (!scrollable) { host.style.overflow = 'clip'; reach.hidden = true }
  host.style.color = options.ink || '#161820'
  host.style.backgroundColor = options.paper || '#faf6ee'
  heading.style.fontFamily = family
  heading.style.fontWeight = weight
  heading.style.letterSpacing = tracking + 'em'
  flight.type = 'button'
  flight.setAttribute('aria-label', options.action || 'Move the photographs aside')
  grain.setAttribute('aria-hidden', 'true')
  reach.style.height = cap(options.travel, 1.16, 0.25, 6) * 100 + '%'
  const lines = rows.slice(0, 16).map(row => {
    const el = add('span', 'hf-line', heading)
    el.textContent = row.text
    el.style.fontStyle = row.italic ? 'italic' : 'normal'
    return { el, text:el.textContent, font:el.style.fontStyle + ' ' + weight + ' 240px ' + family }
  })
  heading.setAttribute('aria-label', lines.map(row => row.text).join(' '))
  const pictures = (options.photos || []).filter(p => source(p.image)).slice(0, 20).map((photo, i) => {
    const img = add('img', 'hf-photo', flight)
    img.draggable = false
    img.alt = photo.alt || ''
    img.style.zIndex = String(25 - i)
    img.style.opacity = unit(options.opacity, 0.98)
    img.style.objectPosition = (unit(photo.focusX, 0.5) * 100) + '% ' + (unit(photo.focusY, 0.5) * 100) + '%'
    img.style.visibility = 'hidden'
    listen(img, 'load', () => { img.style.visibility = 'visible' })
    img.src = source(photo.image)
    return { photo, img }
  })
  if (!pictures.length) {
    flight.disabled = true
    reach.style.height = '0'
  }

  // A small fixed noise tile keeps the paper stationary when scrolling.
  function paper(w, h) {
    if (!texture) return
    const ratio = Math.min(win.devicePixelRatio || 1, 2, 3072 / Math.max(w, h))
    const width = Math.max(1, Math.round(w * ratio))
    const height = Math.max(1, Math.round(h * ratio))
    if (grain.width === width && grain.height === height && grain.dataset.ready) return
    grain.width = width
    grain.height = height
    const ctx = grain.getContext('2d')
    const tile = doc.createElement('canvas')
    tile.width = 191
    tile.height = 193
    const p = tile.getContext('2d')
    const field = p.createImageData(tile.width, tile.height)
    let seed = 539051
    function random() {
      seed = Math.imul(1664525, seed) + 1013904223 | 0
      return (seed >>> 0) / 4294967296
    }
    for (let i = 0; i < field.data.length; i += 4) {
      const v = random() + random() - 1
      field.data[i] = field.data[i+1] = field.data[i+2] = v > 0 ? 255 : 0
      field.data[i+3] = 255 * texture * Math.abs(v)
    }
    p.putImageData(field, 0, 0)
    ctx.fillStyle = ctx.createPattern(tile, 'repeat')
    ctx.fillRect(0, 0, width, height)
    grain.dataset.ready = 'true'
  }

  let progress = unit(options.progress), lift = 0, frame = 0, alive = true
  const range = () => Math.max(1, host.scrollHeight - host.clientHeight)
  function render() {
    const p = reduced.matches ? Number(progress >= 0.5) : progress
    const ease = smooth(p)
    heading.style.transform = 'translateY(' + (-lift * ease) + 'px) scale(' + (1 - 0.028 * ease) + ')'
    for (const picture of pictures) {
      const { img, left, top, height, delay, finish, drift } = picture
      const t = smooth(unit((p - delay) / (finish - delay)))
      const x = left + Math.sin(Math.PI * t) * drift
      const y = top - t * (top + height + 5)
      img.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + (1 - 0.16 * t) + ')'
    }
    flight.setAttribute('aria-pressed', String(progress >= 0.5))
  }
  const pen = doc.createElement('canvas').getContext('2d')
  function layout() {
    const W = board.clientWidth, H = board.clientHeight
    if (!alive || !W || !H) return
    paper(W, H)
    pen.textAlign = 'center'
    const metrics = lines.map(line => {
      pen.font = line.font
      pen.letterSpacing = tracking * 240 + 'px'
      const m = pen.measureText(line.text)
      return {
        width:(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 240,
        height:(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 240,
        dx:(m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 480,
        dy:(m.actualBoundingBoxAscent - m.actualBoundingBoxDescent -
          (m.fontBoundingBoxAscent || 0) + (m.fontBoundingBoxDescent || 0)) / 480
      }
    })
    const widest = Math.max(0.1, ...metrics.map(m => m.width))
    const tallest = Math.max(0.65, ...metrics.map(m => m.height))
    const pitch = Math.max(leading, tallest * 1.02)
    const block = Math.max(0, lines.length - 1) * pitch + tallest
    const fieldLimit = Math.min(H, Math.max(W * Math.max(0.68, lines.length * 0.17), options.naturalWidth ? H * unit(options.fieldHeight) : 0))
    const fitY = (1 - margin * 2) * fieldLimit / block
    const fitX = (1 - margin * 2) * W / widest
    const stretch = options.naturalWidth ? 1 : cap(fitX / fitY, 1, 0.78, 1.38)
    const em = Math.min(fitY, fitX / stretch)
    const textHeight = block * em
    lift = Math.min(0.07 * textHeight, 0.37 * (H - textHeight))
    heading.style.fontSize = em + 'px'
    for (const [i, line] of lines.entries()) {
      const m = metrics[i]
      const center = H / 2 + em * pitch * (i - (lines.length - 1) / 2)
      line.el.style.left = (W / 2 + m.dx * em * stretch) + 'px'
      line.el.style.top = (center + m.dy * em) + 'px'
      line.el.style.transform = 'translate(-50%,-50%) scaleX(' + stretch + ')'
    }

    // The lead image sits on the central lines. Each additional pair takes
    // an alternating side, a smaller size and a place higher or lower.
    const fieldH = Math.min(H, Math.max(0.52 * W, textHeight / (1 - margin * 2), H * cap(options.fieldHeight, 0, 0, 1)))
    const fieldW = Math.min(W, fieldH * 1.77)
    const pairs = Math.ceil((pictures.length - 1) / 2)
    for (const [i, picture] of pictures.entries()) {
      const { photo, img } = picture
      const side = i === 0 ? 0 : i % 2 ? -1 : 1
      const rank = Math.ceil(i / 2)
      const depth = rank ? (rank - 1) / Math.max(1, pairs - 1) : 0
      const density = Math.min(1, Math.sqrt(4 / Math.max(1, pairs)))
      const scale = i === 0 ? 1 : 0.61 * Math.exp(-1.05 * depth) * density
      const ratio = cap(photo.ratio, 1.5, 0.65, 2.8)
      const width = Math.min(fieldW * size * scale * cap(photo.scale, 1, 0.3, 2), fieldH * ratio * 0.7)
      const height = width / ratio
      const dx = side * (0.18 + depth * 0.24) * spread + cap(photo.offsetX, 0, -0.5, 0.5)
      const dy = side * (rank % 2 ? -1 : 1) * (0.14 + 0.158 * depth) * spread + cap(photo.offsetY, 0, -0.5, 0.5)
      const left = cap(W / 2 + dx * fieldW - width / 2, 0, 0, W - width)
      const top = cap(H / 2 + (dy - 0.036) * fieldH - height / 2, 0, 0, H - height)
      img.style.width = width + 'px'
      img.style.height = height + 'px'
      Object.assign(picture, {
        left, top, height,
        delay:0.11 * depth + (i * 0.618 % 1) * 0.08,
        finish:0.79 + 0.16 * depth + (i * 0.374 % 1) * 0.05,
        drift:(side || 1) * fieldW * (0.012 + scale * 0.042)
      })
    }
    if (scrollable) host.scrollTop = progress * range()
    render()
  }
  const observer = new win.ResizeObserver(layout)
  observer.observe(board)
  layout()
  if (doc.fonts) Promise.all(lines.map(l => doc.fonts.load(l.font, l.text))).then(layout).catch(() => {})

  function cancel() {
    win.cancelAnimationFrame(frame)
    frame = 0
  }
  function animate(to) {
    cancel()
    const from = progress
    const started = win.performance.now()
    const ms = reduced.matches ? 0 : duration * Math.sqrt(Math.abs(to - from))
    function tick(now) {
      if (!alive) return
      const t = ms ? unit((now - started) / ms) : 1
      const value = from + (to - from) * smooth(t)
      if (scrollable) host.scrollTop = range() * value
      else { progress = value; render() }
      if (t >= 1) root.dispatchEvent(new win.CustomEvent('flock:change', {detail:{progress:to}}))
      frame = t < 1 ? win.requestAnimationFrame(tick) : 0
    }
    tick(started)
  }
  listen(root, 'flock:seek', e => {
    const next = e.detail?.progress
    if (!Number.isFinite(next)) return
    cancel()
    progress = unit(next)
    if (scrollable) host.scrollTop = progress * range()
    render()
  })
  if (scrollable) listen(host, 'scroll', () => { progress = unit(host.scrollTop / range()); render() })
  if (scrollable) listen(host, 'pointerdown', cancel)
  if (scrollable) listen(host, 'wheel', cancel)
  listen(reduced, 'change', () => { cancel(); render() })
  listen(flight, 'click', () => animate(progress >= 0.5 ? 0 : 1))
  listen(flight, 'keydown', e => {
    if (!scrollable || e.altKey || e.ctrlKey || e.metaKey) return
    const step = reduced.matches ? 1 : 0.15
    const keys = { Home:0, End:1, PageUp:0, PageDown:1, ArrowDown:unit(progress + step), ArrowUp:unit(progress - step) }
    if (!Object.hasOwn(keys, e.key)) return
    e.preventDefault()
    animate(keys[e.key])
  }, false)
  return () => {
    if (!alive) return
    alive = false
    events.abort()
    observer.disconnect()
    cancel()
    host.remove()
  }
}
