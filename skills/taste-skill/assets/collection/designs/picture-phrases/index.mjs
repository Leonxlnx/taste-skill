export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const cap = (v, base, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : base))
  const node = (tag, cls, parent) => {
    const n = doc.createElement(tag)
    n.className = cls
    parent.append(n)
    return n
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
  const events = new win.AbortController()
  const listen = (target, key, handler) => target.addEventListener(key, handler, { signal:events.signal })
  const host = node('div', 'picture-phrases', root)
  const type = node('div', 'pp-type', host)
  const family = options.font || 'Arial, sans-serif'
  const weight = cap(options.weight, 480, 100, 1000)
  const tracking = cap(options.tracking, -0.043, -0.12, 0.2)
  const em = cap(options.letterScale, 0.7, 0.38, 0.84)
  const gap = cap(options.gap, 0.112, 0, 0.6)
  const margin = cap(options.margin, 0.035, 0, 0.28)
  const padding = cap(options.padding, 0.31, 0.1, 0.9)
  const align = options.align === 'right' ? 1 : options.align === 'center' ? 0.5 : 0
  host.style.backgroundColor = options.background || '#fffdf8'
  host.style.setProperty('--pp-time', cap(options.duration, 380, 0, 2500) + 'ms')
  type.style.fontFamily = family
  type.style.fontWeight = weight
  type.style.letterSpacing = tracking + 'em'
  let active = true

  // Keep the sample center in image coordinates. Changing the motif count
  // or label size has no influence on the crop.
  function motif(pair) {
    const {item, photo, canvas} = pair
    const w = photo.naturalWidth, h = photo.naturalHeight
    if (!active || !w || !h || !pair.size) return
    const size = pair.size
    if (canvas.width === size && pair.drawn) return
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    const checks = Math.round(cap(item.checks, 0, 0, 16))
    const columns = Math.round(cap(item.columns, 1, 1, 5))
    const segments = Math.round(cap(item.segments, 1, 0, 20))
    const shift = cap(item.separation, 0, 0, 0.65)
    const rotation = cap(item.rotation, 0, -360, 360) * Math.PI / 180
    const sx = cap(item.centerX, 0.5, 0, 1) * w, sy = cap(item.centerY, 0.5, 0, 1) * h
    const sample = Math.min(w, h) * cap(item.crop, 1, 0.04, 2.5)
    ctx.fillStyle = item.tile || '#222222'
    ctx.fillRect(0, 0, size, size)
    if (checks) {
      ctx.fillStyle = item.accent || '#ffffff'
      const edge = n => Math.round(size * n / checks)
      for (let y = 0; y < checks; y++) {
        for (let x = (y + 1) % 2; x < checks; x += 2) {
          ctx.fillRect(edge(x), edge(y), edge(x+1) - edge(x), edge(y+1) - edge(y))
        }
      }
    }
    const cell = size / columns
    const diameter = segments ? cell * 0.90 / (1 + shift) : cell
    const radius = diameter / 2
    const count = Math.max(1, segments)
    for (let row = 0; row < columns; row++) {
      for (let col = 0; col < columns; col++) {
        ctx.save()
        ctx.translate((col + 0.5) * cell, (row + 0.5) * cell)
        ctx.rotate(rotation + (col + row) * Math.PI / 2)
        for (let s = 0; s < count; s++) {
          ctx.save()
          if (segments) {
            ctx.rotate(2 * Math.PI * s / count)
            if (segments > 1) ctx.translate(-shift * radius, 0)
            ctx.beginPath()
            if (segments > 1) ctx.moveTo(0, 0)
            const a = Math.PI / count
            ctx.arc(0, 0, radius, Math.PI - a, Math.PI + a)
            ctx.closePath()
            ctx.clip()
          }
          ctx.drawImage(photo, sx - sample / 2, sy - sample / 2, sample, sample, -radius, -radius, diameter, diameter)
          ctx.restore()
        }
        ctx.restore()
      }
    }
    pair.drawn = true
    pair.button.disabled = false
  }
  const pairs = (options.items || []).slice(0, 64).map((item, index) => {
    const button = node('button', 'pp-pair', type)
    const word = node('span', 'pp-label', button)
    const art = node('span', 'pp-art', button)
    const canvas = node('canvas', 'pp-wheel', art)
    const photo = node('img', 'pp-photo', art)
    const pair = { item, button, word, canvas, photo, size:0, drawn:false }
    button.type = 'button'
    button.disabled = true
    button.setAttribute('aria-pressed', 'false')
    button.style.flexDirection = item.artFirst ? 'row-reverse' : 'row'
    word.textContent = item.label
    word.style.backgroundColor = item.background || '#dddddd'
    word.style.color = item.ink || '#131313'
    art.style.backgroundColor = item.tile || '#222222'
    canvas.setAttribute('aria-hidden', 'true')
    photo.alt = item.alt || ''
    photo.draggable = false
    listen(photo, 'load', () => motif(pair))
    listen(button, 'click', () => {
      const show = button.getAttribute('aria-pressed') !== 'true'
      button.setAttribute('aria-pressed', String(show))
      options.onToggle?.(item, index, show)
    })
    const url = source(item.image)
    if (url) photo.src = url
    return pair
  })

  // Dynamic programming finds the least possible longest row for each
  // possible row count. Choose the partition with the largest type size.
  const pen = doc.createElement('canvas').getContext('2d')
  const font = weight + ' 180px ' + family
  function layout() {
    const W = host.clientWidth * (1 - 2 * margin), H = host.clientHeight * (1 - 2 * margin)
    const n = pairs.length
    if (!active || !W || !H || !n) return
    pen.font = font
    pen.letterSpacing = tracking * 180 + 'px'
    const total = [0]
    for (const pair of pairs) {
      const text = pen.measureText(pair.word.textContent)
      const width = Math.max(text.width, text.actualBoundingBoxLeft + text.actualBoundingBoxRight)
      pair.units = width * em / 180 + 2 * padding + 1 + gap
      total.push(total[total.length - 1] + pair.units + gap)
    }
    const span = (start, end) => total[end] - total[start] - gap
    const best = Array.from({length:n+1}, () => Array(n+1).fill(Infinity))
    const cut = Array.from({length:n+1}, () => new Int32Array(n+1))
    best[0][0] = 0
    let fit = 0, rows = 1
    for (let r = 1; r <= n; r++) {
      for (let end = r; end <= n; end++) {
        for (let i = r-1; i < end; i++) {
          const cost = Math.max(best[r-1][i], span(i, end))
          if (cost < best[r][end]) {
            best[r][end] = cost
            cut[r][end] = i
          }
        }
      }
      const scale = Math.min(W / best[r][n], H / (r + (r-1) * gap))
      if (scale > fit + 0.01) { fit = scale; rows = r }
    }
    const longest = best[rows][n]
    type.style.width = fit * longest + 'px'
    type.style.height = fit * (rows + (rows - 1) * gap) + 'px'
    type.style.fontSize = fit * em + 'px'
    let end = n
    for (let row = rows; row > 0; row--) {
      const i = cut[row][end]
      let left = (longest - span(i, end)) * align
      for (let j = i; j < end; j++) {
        const pair = pairs[j]
        Object.assign(pair.button.style, {
          width:fit * pair.units + 'px', height:fit + 'px', gap:fit * gap + 'px',
          top:fit * (row - 1) * (1 + gap) + 'px', left:left * fit + 'px'
        })
        pair.word.style.borderRadius = cap(pair.item.corner, 0.5, 0, 0.5) * fit + 'px'
        left += pair.units + gap
        pair.size = Math.min(1400, Math.max(1, Math.round(fit * Math.min(3, win.devicePixelRatio || 1) * 1.3)))
        motif(pair)
      }
      end = i
    }
  }
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  layout()
  doc.fonts?.load(font, pairs.map(pair => pair.word.textContent).join(' ')).then(layout).catch(() => {})
  return () => {
    if (!active) return
    active = false
    observer.disconnect()
    events.abort()
    host.remove()
  }
}
