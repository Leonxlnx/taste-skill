export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const cap = (v, base, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : base))
  const unit = (v, base = 0) => cap(v, base, 0, 1)
  const loop = v => v - Math.floor(v)
  const smooth = v => unit(v) ** 2 * (3 - 2 * unit(v))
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
  const groups = [options.left || [], options.right || []].map(group => group.slice(0, 12).map(String))
  const family = options.font || 'Arial, sans-serif'
  const weight = cap(options.weight, 560, 100, 1000)
  const tracking = cap(options.tracking, -0.056, -0.12, 0.18)
  const leading = cap(options.leading, 0.888, 0.65, 1.65)
  const margin = cap(options.margin, 0.045, 0.015, 0.19)
  const gap = cap(options.gap, 0.28, 0.04, 0.55)
  const titleHeight = cap(options.titleHeight, 0.704, 0.3, 0.94)
  const posterScale = cap(options.posterScale, 1.64, 0.45, 3.8)
  const scatter = cap(options.scatter, 0.34, 0, 1.2)
  const tilt = cap(options.rotation, 26, 0, 90) * Math.PI / 180
  const trail = unit(options.trail, 0.85)
  const seconds = cap(options.seconds, 10.4, 3, 180)
  const initial = unit(options.phase)
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const host = add('div', 'ink-crossing', root)
  const heading = add('h2', 'ic-reading', host)
  const button = add('button', 'ic-motion', host)
  const base = add('canvas', 'ic-base', button)
  const paper = add('canvas', 'ic-paper', button)
  const film = paper.getContext('2d')
  const type = base.getContext('2d')
  const negative = doc.createElement('canvas').getContext('2d')
  const composite = doc.createElement('canvas').getContext('2d')
  heading.textContent = groups.map(group => group.join(' ')).join(' — ')
  host.style.backgroundColor = options.background || '#f5f4f2'
  host.style.color = options.ink || '#0e0e0e'
  button.type = 'button'
  button.setAttribute('aria-label', options.action || 'Animate the posters')
  base.setAttribute('aria-hidden', 'true')
  paper.setAttribute('aria-hidden', 'true')

  let W = 0, H = 0, em = 0, block = 0, portrait = false
  let phase = initial, last = 0, frame = 0, active = true, visible = true
  let playing = options.autoplay !== false && !reduced.matches
  let drag = null, dragged = false

  const photos = []
  for (const row of (options.photos || []).slice(0, 24)) {
    const url = source(row.image)
    if (!url) continue
    const img = new win.Image()
    img.alt = row.alt || ''
    const entry = { img, stock:null }
    photos.push(entry)
    listen(img, 'load', () => {
      if (!active || !img.naturalWidth) return
      // Decode once at a useful size so a full-resolution upload need not
      // be resampled for every motion trail on every frame.
      const k = Math.min(1, 960 / Math.max(img.naturalWidth, img.naturalHeight))
      const stock = doc.createElement('canvas')
      stock.width = Math.max(1, Math.round(img.naturalWidth * k))
      stock.height = Math.max(1, Math.round(img.naturalHeight * k))
      const ctx = stock.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, stock.width, stock.height)
      entry.stock = stock
      draw()
    })
    img.src = url
  }
  if (photos.length) button.setAttribute('aria-description', photos.map(p => p.img.alt).filter(Boolean).join('. '))
  else { button.disabled = true; playing = false }

  function setFont(px) {
    type.font = weight + ' ' + px + 'px ' + family
    type.letterSpacing = tracking * px + 'px'
    type.textAlign = 'left'
  }
  function layout() {
    const width = host.clientWidth, height = host.clientHeight
    if (!active || !width || !height) return
    const ratio = Math.min(win.devicePixelRatio || 1, 2, 2688 / Math.max(width, height), Math.sqrt(3200000 / (width * height)))
    W = Math.max(1, Math.round(width * ratio))
    H = Math.max(1, Math.round(height * ratio))
    portrait = H > W * 0.77
    for (const sheet of [base, paper, negative.canvas, composite.canvas]) {
      sheet.width = W
      sheet.height = H
    }
    setFont(240)
    const blocks = groups.map(lines => lines.map(value => {
      const m = type.measureText(value)
      return {
        value,
        left:m.actualBoundingBoxLeft / 240, right:m.actualBoundingBoxRight / 240,
        width:(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 240,
        top:m.actualBoundingBoxAscent / 240, bottom:m.actualBoundingBoxDescent / 240
      }
    }))
    const all = blocks.flat()
    const widest = Math.max(0.1, ...all.map(m => m.width))
    const asc = Math.max(0.5, ...all.map(m => m.top))
    const desc = Math.max(0, ...all.map(m => m.bottom))
    const n = Math.max(1, ...blocks.map(b => b.length))
    const linesHeight = asc + desc + (n - 1) * leading
    const column = portrait ? W * (1 - 2 * margin - gap * 0.62) : W * ((1 - gap) / 2 - margin)
    const tall = H * titleHeight / (portrait ? 2 : 1)
    em = Math.min(column / widest, tall / linesHeight)
    block = linesHeight * em
    setFont(em)
    type.fillStyle = options.ink || '#0e0e0e'
    for (const [b, lines] of blocks.entries()) {
      const cy = portrait ? H * (b ? 0.724 : 0.276) : H / 2
      const first = cy + em * (asc - desc - (lines.length - 1) * leading) / 2
      for (const [j, m] of lines.entries()) {
        const x = b ? W * (1 - margin) - m.right * em : W * margin + m.left * em
        type.fillText(m.value, x, first + j * leading * em)
      }
    }
    negative.drawImage(base, 0, 0)
    negative.globalCompositeOperation = 'source-in'
    negative.fillStyle = options.negative || '#ffffff'
    negative.fillRect(0, 0, W, H)
    negative.globalCompositeOperation = 'source-over'
    draw()
  }

  // Pictures travel from a common origin to opposite edges. On a tall
  // surface the streams tilt up and down along the two text groups.
  function placement(i, count) {
    const side = i % 2 ? 1 : -1
    const rank = Math.floor(i / 2)
    const slots = side === 1 ? Math.floor(count / 2) : Math.ceil(count / 2)
    const u = loop(phase + (side < 0 ? 0.653 : 0.609) - rank / slots)
    const depth = u ** 1.22
    const angle = tilt * Math.sin(rank * 2.32 + side * 0.85 + u * 4.2 + 1.23)
    const drift = Math.sin(i * 2.41 + side * 1.71 + u * 4.9)
    const x = portrait
      ? W * (0.5 + side * depth * 0.3) + drift * scatter * Math.min(block, W * 0.65)
      : W * (0.5 + side * (depth * 0.692 - 0.008))
    const y = portrait
      ? H * (0.5 + side * (depth * 0.664 - 0.015))
      : H / 2 + drift * block * scatter
    const h = em * posterScale * (0.53 + 0.84 * u)
    return { x, y, h, u, angle }
  }
  function draw() {
    if (!active || !W || !photos.length) return
    film.clearRect(0, 0, W, H)
    const count = Math.max(2, photos.length)
    const poses = Array.from({length:count}, (_, i) => ({
      stock:photos[i % photos.length].stock, ...placement(i, count)
    })).sort((a,b) => a.u - b.u)
    for (const {x, y, h, u, angle, stock} of poses) {
      if (!stock) continue
      const proportion = stock.width / stock.height
      const ph = Math.min(h, h / proportion), pw = ph * proportion
      const fade = smooth(u / 0.095) * smooth((1 - u) / 0.11)
      const blur = trail * (1 - smooth((u - 0.13) / 0.45))
      const dx = x - W / 2, dy = y - H / 2
      const dist = Math.max(1, Math.hypot(dx, dy))
      const show = (shift, opacity) => {
        film.save()
        film.translate(x - shift * dx / dist, y - shift * dy / dist)
        film.rotate(angle)
        film.globalAlpha = opacity * fade
        film.drawImage(stock, -pw / 2, -ph / 2, pw, ph)
        film.restore()
      }
      if (blur > 0.012) {
        for (let k = 6; k > 0; k--) show(k * h * 0.067 * blur, blur * (7 - k) * 0.038)
      }
      show(0, 1 - 0.73 * blur)
    }

    // Work on a copy so difference blending never reaches the page. The
    // source-atop pass restores the exact alpha of the moving photographs.
    composite.globalCompositeOperation = 'copy'
    composite.drawImage(paper, 0, 0)
    composite.globalCompositeOperation = 'difference'
    composite.drawImage(negative.canvas, 0, 0)
    film.globalCompositeOperation = 'source-atop'
    film.drawImage(composite.canvas, 0, 0)
    film.globalCompositeOperation = 'source-over'
  }

  const allowed = () => playing && active && visible && !doc.hidden && !drag && !reduced.matches && photos.length
  function tick(now) {
    frame = 0
    if (!allowed()) return
    if (last) phase = loop(phase + Math.min(66, now - last) / (seconds * 1000))
    last = now
    draw()
    frame = win.requestAnimationFrame(tick)
  }
  function sync() {
    if (frame) win.cancelAnimationFrame(frame)
    frame = last = 0
    button.setAttribute('aria-pressed', String(playing))
    if (allowed()) frame = win.requestAnimationFrame(tick)
  }
  const resize = new win.ResizeObserver(layout)
  const visibility = new win.IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    sync()
  })
  resize.observe(host)
  visibility.observe(host)
  listen(doc, 'visibilitychange', sync)
  listen(reduced, 'change', () => {
    if (reduced.matches) playing = false
    sync()
  })
  listen(button, 'pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    drag = { start:e.clientX, phase, id:e.pointerId }
    button.setPointerCapture(e.pointerId)
    dragged = false
    sync()
  })
  listen(button, 'pointermove', e => {
    if (drag?.id !== e.pointerId) return
    const dx = e.clientX - drag.start
    if (Math.abs(dx) > 5) dragged = true
    if (dragged) {
      phase = loop(drag.phase + dx / Math.max(1, host.clientWidth))
      draw()
    }
  })
  function end(e) {
    if (drag?.id !== e.pointerId) return
    drag = null
    sync()
  }
  listen(button, 'pointerup', end)
  listen(button, 'pointercancel', end)
  listen(button, 'lostpointercapture', end)
  listen(button, 'click', e => {
    if (dragged && e.detail) { dragged = false; return }
    if (reduced.matches) {
      phase = loop(phase + 0.13)
      draw()
    } else {
      playing = !playing
      sync()
    }
  })
  listen(button, 'keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (!['ArrowRight', 'ArrowLeft', 'Home'].includes(e.key)) return
    e.preventDefault()
    playing = false
    phase = e.key === 'Home' ? initial : loop(phase + (e.key === 'ArrowRight' ? 0.04 : -0.04))
    sync()
    draw()
  }, false)
  layout()
  sync()
  doc.fonts?.load(weight + ' 240px ' + family, heading.textContent).then(layout).catch(() => {})
  return () => {
    if (!active) return
    active = false
    events.abort()
    resize.disconnect()
    visibility.disconnect()
    win.cancelAnimationFrame(frame)
    for (const {img} of photos) img.removeAttribute('src')
    host.remove()
  }
}
