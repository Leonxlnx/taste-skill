function safeSource(input, doc) {
  if (typeof input !== 'string' || !input.trim()) return ''
  if (/^data:image\/(?:png|jpeg|webp|avif);base64,/i.test(input)) return input
  try {
    const url = new URL(input, doc.baseURI)
    if (/^(https?|blob):$/.test(url.protocol) || (url.protocol === 'file:' && doc.location.protocol === 'file:')) return url.href
  } catch {}
  return ''
}

export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const limit = (n, fallback, min, max) => Math.min(max, Math.max(min, Number.isFinite(n) ? n : fallback))
  const mod = (n, period) => ((n % period) + period) % period
  const marks = (options.marks || []).filter(mark => mark && mark.name)
  const speed = limit(options.speed, 0.082, -2, 2)
  const interactive = !!options.interactive && marks.length > 1
  const stage = doc.createElement(interactive ? 'button' : 'div')
  stage.className = 'mark-columns'
  stage.style.backgroundColor = options.paper || '#f1f3f8'
  stage.style.fontFamily = options.font || 'Inter Tight, sans-serif'
  stage.style.fontWeight = limit(options.weight, 690, 100, 950)
  if (interactive) stage.type = 'button'
  else stage.setAttribute('role', 'img')
  root.append(stage)
  const measure = doc.createElement('canvas').getContext('2d')
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const cleanups = []
  function listen(element, type, fn) {
    element.addEventListener(type, fn)
    cleanups.push(() => element.removeEventListener(type, fn))
  }
  function span(parent, name) {
    const node = doc.createElement('span')
    node.className = name
    parent.append(node)
    return node
  }
  let alive = true, elapsed = 0, last = 0, raf = 0, visible = true
  let paused = false, drag = null, suppress = false
  let lanes = [], pitch = 0, count = 0
  const label = [options.label, ...marks.map(mark => mark.name)].filter(Boolean).join(', ')
  function updateLabel() {
    const action = !speed || reduced.matches ? options.stepLabel || 'Advance one tile'
      : paused ? options.playLabel || 'Resume movement' : options.pauseLabel || 'Pause movement'
    stage.setAttribute('aria-label', interactive ? action + '. ' + label : label)
  }

  function draw() {
    for (const lane of lanes) {
      // The leading copy sits a full period above the opening. The phase
      // wraps onto its identical neighbor even when lane lengths differ.
      const offset = mod(elapsed * lane.sign, lane.length) - lane.length
      lane.element.style.transform = 'translateY(' + (lane.y + offset * pitch).toFixed(3) + 'px)'
    }
  }
  function run(now) {
    if (!alive) return
    if (last) elapsed += Math.min(64, now - last) * speed / 1000
    last = now
    draw()
    raf = win.requestAnimationFrame(run)
  }
  function sync() {
    win.cancelAnimationFrame(raf)
    last = 0
    if (!alive) return
    updateLabel()
    draw()
    if (visible && !paused && !drag && !doc.hidden && !reduced.matches && speed && marks.length > 1)
      raf = win.requestAnimationFrame(run)
  }

  function buildMark(mark, tile) {
    const node = doc.createElement('span')
    node.className = 'mc-tile'
    node.style.backgroundColor = mark.paper
    node.style.color = mark.ink
    const picture = safeSource(mark.src, doc)
    const stack = mark.layout === 'stack'
    const imageOnly = mark.layout === 'image' && picture
    const art = span(node, stack ? 'mc-art mc-stack' : 'mc-art')
    const ratio = measure.measureText(String(mark.name)).width / 100
    const scale = limit(options.markScale, 1, 0.25, 2) * limit(mark.scale, 1, 0.25, 2)
    const width = Math.min(0.82, scale * 0.64)
    const font = tile * Math.min((stack ? 0.092 : 0.157) * scale, width / (ratio + (stack || !picture ? 0 : 1.53)), 0.24)
    art.style.fontSize = font + 'px'
    if (picture) {
      const image = doc.createElement('img')
      image.src = picture
      image.alt = ''
      image.draggable = false
      const size = imageOnly ? Math.min(tile * scale * 0.37, tile * 0.8) : font * (stack ? 2.45 : 1.25)
      // Image-only marks may contain the complete horizontal wordmark.
      image.style.width = (imageOnly ? tile * width : size) + 'px'
      image.style.height = size + 'px'
      art.append(image)
    }
    if (!imageOnly) span(art, 'mc-type').textContent = mark.name
    return node
  }

  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight
    if (!alive || !marks.length || !w || !h) return
    count = Math.round(limit(options.columns, 2, 1, marks.length))
    if (options.fitColumns)
      count = Math.max(count, Math.min(Math.floor(marks.length / 2), Math.round(w / h * 2.75)))
    const gap = limit(options.gap, 0.125, 0, 0.6)
    const inset = limit(options.inset, 0.1, 0, 0.9)
    const crop = limit(options.crop, 0.17, 0, 0.65)
    const stagger = limit(options.stagger, 0.5, 0, 1)
    const tile = w / (count + gap * (count - 1) + inset - crop)
    pitch = tile * (1 + gap)
    const origin = (h - tile) / 2 - Math.floor(h / (2 * pitch)) * pitch
    stage.style.setProperty('--mc-tile', tile + 'px')
    stage.style.setProperty('--mc-gap', tile * gap + 'px')
    stage.style.setProperty('--mc-radius', tile * limit(options.radius, 0.114, 0, 0.5) + 'px')
    const shade = win.CSS.supports('color', options.shadow) ? options.shadow : '#283347'
    const opacity = 100 * limit(options.shadowOpacity, 0.14, 0, 1)
    stage.style.setProperty('--mc-shadow', 'color-mix(in srgb, ' + shade + ' ' + opacity + '%, transparent)')
    measure.font = stage.style.fontWeight + ' 100px ' + stage.style.fontFamily
    const templates = marks.map(mark => buildMark(mark, tile))
    const fragment = doc.createDocumentFragment()
    lanes = Array.from({ length: count }, (_, column) => {
      const element = span(fragment, 'mc-lane')
      element.style.left = (inset * tile + column * pitch) + 'px'
      element.setAttribute('aria-hidden', 'true')
      const row = templates.filter((_, i) => i % count === column)
      const length = row.length
      const copies = Math.ceil(h / pitch) + length + 4
      for (let i = 0; i < copies; i++) element.append(row[mod(i - 2, length)].cloneNode(true))
      return { element, length, sign: column % 2 ? 1 : -1,
        y: origin + ((column % 2) * stagger - 2) * pitch }
    })
    stage.replaceChildren(fragment)
    draw()
  }

  if (interactive) {
    listen(stage, 'click', event => {
      if (!(suppress && event.detail)) {
        if (reduced.matches || !speed) elapsed++
        else paused = !paused
        sync()
      }
      suppress = false
    })
    listen(stage, 'keydown', event => {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
      event.preventDefault()
      paused = true
      elapsed += event.key === 'ArrowUp' ? 1 : -1
      sync()
    })
    listen(stage, 'pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || !pitch) return
      const rect = stage.getBoundingClientRect()
      const column = Math.max(0, Math.min(count - 1,
        Math.floor((event.clientX - rect.x) * stage.clientWidth / (rect.width * pitch))))
      suppress = false
      drag = { id: event.pointerId, start: elapsed, x: event.clientX, y: event.clientY,
        pitch: pitch * rect.width / stage.clientWidth, sign: lanes[column].sign }
      stage.setPointerCapture(event.pointerId)
      sync()
    })
    listen(stage, 'pointermove', event => {
      if (drag?.id !== event.pointerId) return
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y
      const shift = event.pointerType === 'touch' ? dx : dy
      if (!suppress && Math.abs(shift) < 6) return
      suppress = true
      const offset = shift / drag.pitch
      elapsed = drag.start + drag.sign * (reduced.matches ? Math.round(offset) : offset)
      draw()
    })
    function release(event) {
      if (event.pointerId !== drag?.id) return
      if (event.type !== 'pointerup') elapsed = drag.start
      else if (suppress) paused = true
      drag = null
      sync()
    }
    listen(stage, 'pointerup', release)
    listen(stage, 'pointercancel', release)
    listen(stage, 'lostpointercapture', release)
  }
  const sizeObserver = new win.ResizeObserver(layout)
  const visibility = new win.IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting
    sync()
  })
  sizeObserver.observe(stage)
  visibility.observe(stage)
  listen(doc, 'visibilitychange', sync)
  listen(reduced, 'change', sync)
  layout()
  doc.fonts.ready.then(layout)
  sync()
  return () => {
    if (!alive) return
    alive = false
    win.cancelAnimationFrame(raf)
    cleanups.splice(0).forEach(release => release())
    sizeObserver.disconnect()
    visibility.disconnect()
    stage.remove()
  }
}
