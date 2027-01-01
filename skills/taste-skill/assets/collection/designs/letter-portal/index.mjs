export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const limit = (v, base, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : base))
  const unit = (v, base = 0) => limit(v, base, 0, 1)
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (target, key, handler, passive = true) => {
    target.addEventListener(key, handler, { signal: events.signal, passive })
  }
  const host = doc.createElement('div')
  const view = doc.createElement('button')
  const canvas = doc.createElement('canvas')
  const reach = doc.createElement('div')
  const ctx = canvas.getContext('2d')
  const photo = new win.Image()
  const text = String(options.letter || '').trim() || 'S'
  const single = win.Intl?.Segmenter
    ? new win.Intl.Segmenter().segment(text)[Symbol.iterator]().next().value.segment
    : Array.from(text)[0]
  // Keep the entire name in one shaped run to retain the font's kerning.
  const glyphs = win.Intl?.Segmenter ? [...new win.Intl.Segmenter().segment(text.slice(0,128))].map(s=>s.segment) : Array.from(text.slice(0,128))
  const letter = options.wholeWord ? glyphs.slice(0,12).join('').trim() : single
  const scrollable = options.scrollable !== false
  const face = (options.italic ? 'italic ' : '') + limit(options.weight, 665, 100, 1000)
    + ' 256px ' + (options.font || 'Arial, sans-serif')
  const ink = options.fallback || '#ed8f34'
  const stretch = limit(options.widthRatio, 1, 0.5, 2)
  const coverage = limit(options.size, 0.86, 0.25, 1)
  const duration = limit(options.duration, 970, 0, 6000)
  const closeUp = limit(options.closeUp, 1.25, 1, 4)
  const focusX = unit(options.focusX, 0.5), focusY = unit(options.focusY, 0.5)
  host.className = 'letter-portal'
  host.style.backgroundColor = options.background || '#181618'
  host.style.color = ink
  host.tabIndex = -1
  reach.className = 'lp-reach'
  reach.style.height = limit(options.travel, 1.4, 0.25, 6) * 100 + '%'
  view.className = 'lp-view'
  view.type = 'button'
  view.setAttribute('aria-label', [letter, options.alt].filter(Boolean).join(' — '))
  canvas.setAttribute('aria-hidden', 'true')
  view.append(canvas)
  host.append(view, reach)
  if(!scrollable){reach.hidden=true;host.style.overflow='hidden';view.style.position='relative'}
  root.append(host)

  // A probe of the actual typeface locates solid ink, even in a hollow glyph.
  // Distances count whole squares inside the outline, so they also give a safe
  // final zoom for the corners of a rectangular viewport.
  function measure() {
    const probe = doc.createElement('canvas')
    const p = probe.getContext('2d', { willReadFrequently:true })
    p.font = face
    const m = p.measureText(letter)
    const w = Math.max(1, m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * stretch
    const h = Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)
    const k = (options.wholeWord ? 730 : 300) / Math.max(w, h)
    const cols = probe.width = Math.ceil(w * k) + 10
    const rows = probe.height = Math.ceil(h * k) + 10
    const ox = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2
    const oy = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
    p.setTransform(k * stretch, 0, 0, k, cols / 2, rows / 2)
    p.font = face
    p.fillText(letter, ox, oy)
    const data = p.getImageData(0, 0, cols, rows).data
    const d = new Uint16Array(cols * rows)
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const i = x + y * cols
        if (data[i * 4 + 3] > 232) {
          d[i] = 1 + Math.min(d[i - 1], d[i - cols], d[i - cols - 1], d[i - cols + 1])
        }
      }
    }
    let best = -1, ax = 0, ay = 0, radius = 1
    for (let y = rows - 2; y > 0; y--) {
      for (let x = cols - 2; x > 0; x--) {
        const i = x + y * cols
        if (!d[i]) continue
        d[i] = Math.min(d[i], 1 + Math.min(d[i + 1], d[i + cols], d[i + cols - 1], d[i + cols + 1]))
        const dx = x + 0.5 - cols / 2, dy = y + 0.5 - rows / 2
        const score = d[i] * (1 - 1.3 * ((dx / cols) ** 2 + (dy / rows) ** 2))
        if (score > best) {
          best = score
          ax = dx / k
          ay = dy / k
          radius = Math.max(0.5, d[i] - 1.5) / k
        }
      }
    }
    return { ox, oy, w, h, ax, ay, radius }
  }

  let glyph = measure(), progress = unit(options.progress)
  let width = 0, height = 0, frame = 0, ended = false, previous = null
  function paint() {
    if (ended || !width || !height) return
    const t = reduced.matches ? Number(progress >= 0.5) : progress
    const { ox, oy, w, h, ax, ay, radius } = glyph
    const start = coverage * Math.min(width / w, height / h)
    const end = (Math.max(width, height) / 2 + 5) / radius
    const scale = start * Math.pow(Math.max(1, end / start), t)
    const slide = scale - start * (1 - t)
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = ink
    if (t < 1) {
      ctx.setTransform(scale * stretch, 0, 0, scale, width / 2 - ax * slide, height / 2 - ay * slide)
      ctx.font = face
      ctx.fillText(letter, ox, oy)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
    } else ctx.fillRect(0, 0, width, height)
    if (photo.naturalWidth) {
      const zoom = Math.max(width / photo.naturalWidth, height / photo.naturalHeight) * (1 + (closeUp - 1) * (1 - t))
      const pw = photo.naturalWidth * zoom, ph = photo.naturalHeight * zoom
      ctx.globalCompositeOperation = 'source-in'
      ctx.drawImage(photo, (width - pw) * focusX, (height - ph) * focusY, pw, ph)
      ctx.globalCompositeOperation = 'source-over'
    }
    const open=progress>=.5
    view.setAttribute('aria-pressed',String(open))
    if(previous!==open){
      previous=open
      root.dispatchEvent(new win.CustomEvent('portal:change',{detail:{open}}))
    }
  }
  const range = () => Math.max(1, host.scrollHeight - host.clientHeight)
  function layout() {
    if (ended || !host.clientWidth || !host.clientHeight) return
    const ratio = Math.min(win.devicePixelRatio || 1, 2.5, 4096 / Math.max(host.clientWidth, host.clientHeight))
    width = canvas.width = Math.max(1, Math.round(host.clientWidth * ratio))
    height = canvas.height = Math.max(1, Math.round(host.clientHeight * ratio))
    if(scrollable) host.scrollTop = progress * range()
    paint()
  }
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  layout()
  doc.fonts?.load(face, letter).then(() => {
    if (!ended) { glyph = measure(); paint() }
  }).catch(() => {})
  function stop() {
    win.cancelAnimationFrame(frame)
    frame = 0
  }
  function move(to) {
    stop()
    const from = progress
    const started = win.performance.now()
    const ms = reduced.matches ? 0 : duration * Math.sqrt(Math.abs(to - from))
    function advance(now) {
      if (ended) return
      const t = ms ? unit((now - started) / ms) : 1
      const ease = t * t * (3 - 2 * t)
      const value=from+(to-from)*ease
      if(scrollable)host.scrollTop=range()*value
      else{progress=value;paint()}
      frame = t < 1 ? win.requestAnimationFrame(advance) : 0
    }
    advance(started)
  }
  if(scrollable) listen(host, 'scroll', () => {
    progress = unit(host.scrollTop / range())
    paint()
  })
  if(scrollable){
    listen(host, 'wheel', stop)
    listen(host, 'pointerdown', stop)
  }
  listen(root,'portal:reveal',e=>{
    if(!Number.isFinite(e.detail?.progress))return
    const to=unit(e.detail.progress)
    if(e.detail.instant===true){
       stop()
       progress=to
       if(scrollable)host.scrollTop=range()*to
       paint()
    }else move(to)
  })
  listen(view, 'click', () => move(progress >= 0.5 ? 0 : 1))
  listen(view, 'keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const step = reduced.matches ? 1 : 0.12
    const destinations = {
      Home:0, End:1, PageUp:0, PageDown:1,
      ArrowUp:unit(progress - step), ArrowDown:unit(progress + step),
      ArrowLeft:unit(progress - step), ArrowRight:unit(progress + step)
    }
    if (!Object.hasOwn(destinations, e.key)) return
    e.preventDefault()
    move(destinations[e.key])
  }, false)
  listen(reduced, 'change', () => { stop(); paint() })
  listen(photo, 'load', paint)
  function source(value) {
    if (typeof value !== 'string' || !value.trim()) return ''
    if (/^data:image\/(?:jpeg|png|webp|avif);base64,/i.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (/^(https?|blob):$/.test(url.protocol) || (url.protocol === 'file:' && doc.location.protocol === 'file:')) return url.href
    } catch {}
    return ''
  }
  const url = source(options.image)
  if (url) photo.src = url
  return () => {
    if (ended) return
    ended = true
    stop()
    observer.disconnect()
    events.abort()
    photo.removeAttribute('src')
    host.remove()
  }
}
