export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const clamp = (n,low,high) => Math.min(high,Math.max(low,n))
  const num = (n,fallback,low,high) => clamp(Number.isFinite(n) ? n : fallback, low, high)
  const make = (parent, tag, cls, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const life = new win.AbortController()
  const listen = (element, type, cb) => element.addEventListener(type, cb, { signal: life.signal })
  const media = win.matchMedia('(prefers-reduced-motion: reduce)')
  const host = make(root, 'div', 'metric-sweep')
  host.setAttribute('role','group')
  host.setAttribute('aria-label', options.label || 'Key figures')
  const sheet = make(host, 'div', 'ms-sheet')
  const canvas = make(sheet, 'canvas', '')
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  const widthScale = num(options.widthScale, .93, .5, 1.25)
  const accent = options.accent || '#ae351c'
  const duration = num(options.duration, 500, 0, 2500)
  host.style.color = options.text || '#16271f'
  host.style.backgroundColor = options.background || '#f8f6ee'
  host.style.fontFamily = options.captionFont || 'Inter Tight, sans-serif'
  const prop = (k,v) => host.style.setProperty('--ms-' + k, v)
  prop('accent', accent)
  prop('width', widthScale)
  prop('weight', num(options.weight, 400, 100, 1000))
  prop('caption-weight', num(options.captionWeight, 620, 100, 1000))
  let active = null, selected = null, state = null, frame = 0
  const items = (Array.isArray(options.items) ? options.items : []).map((metric,i) => {
    const canReveal = Boolean(options.interactive && metric.detail)
    const node = make(sheet, canReveal ? 'button' : 'div', 'ms-entry')
    const value = make(node, 'span', 'ms-value', metric.value)
    value.style.fontFamily = options.font || 'Anton, sans-serif'
    make(value, 'span', 'ms-unit', metric.suffix)
    const captions = make(node, 'span', 'ms-captions')
    make(captions, 'span', 'ms-label', metric.label)
    if (canReveal) {
      make(captions, 'span', 'ms-detail', metric.detail)
      node.type = 'button'
      node.setAttribute('aria-label', [metric.value,metric.suffix,metric.label].filter(Boolean).join(' '))
      node.setAttribute('aria-description', metric.detail)
      node.setAttribute('aria-pressed','false')
      listen(node, 'pointerenter', e => { if (e.pointerType === 'mouse') show(i) })
      listen(node, 'pointerleave', e => { if (e.pointerType === 'mouse') show(selected) })
      listen(node, 'focus', () => { if (node.matches(':focus-visible')) show(i) })
      listen(node, 'blur', () => show(selected))
      listen(node, 'click', () => pick(selected === i ? null : i))
    }
    return { metric, node, value, captions, canReveal }
  })
  function pick(index) {
    selected = index
    for (let i=0; i<items.length; i++) {
      if (items[i].canReveal) items[i].node.setAttribute('aria-pressed', String(i === selected))
    }
    show(index)
    options.onSelect?.(items[index]?.metric || null, index)
  }
  listen(host, 'keydown', e => { if (e.key === 'Escape') pick(null) })
  function show(index) {
    if (active === index || life.signal.aborted) return
    active = index
    items.forEach(({node},i) => node.classList.toggle('ms-active', i === index))
    win.cancelAnimationFrame(frame)
    if (index == null || media.matches || !duration || doc.hidden) return paint()
    const begin = win.performance.now()
    const tick = now => {
      if (life.signal.aborted) return
      const t = media.matches || doc.hidden ? 1 : clamp((now-begin)/duration,0,1)
      paint(1 - (1-t)**3)
      if (t < 1) frame = win.requestAnimationFrame(tick)
    }
    frame = win.requestAnimationFrame(tick)
  }
  function paint(progress = 1) {
    if (!state) return
    const {w,h,entry,exit,power} = state
    const stroke = num(options.stroke, 2.4, .45, 10) * clamp(w/1120, .66, 1.5)
    const spread = num(options.spread, .15, .02, .44)
    const echoes = Math.round(num(options.echoes, 3, 0, 12))
    ctx.clearRect(0,0,w,h)
    // The sweep is a typographic gesture. Values may have unrelated units.
    const draw = (repeat, color, alpha, weight, start = 0, end = 1) => {
      const startX = w * entry
      const span = w - startX
      const dy = (1 - exit) * h * (1 - spread)**repeat
      const exponent = power * (1 + repeat * .079)
      const steps = Math.max(2,Math.ceil(span * Math.abs(end - start) / 3))
      ctx.beginPath()
      for (let i=0; i<=steps; i++) {
        const u = start + i/steps * (end-start)
        const x = startX + span*u
        const y = h + stroke - (dy + stroke) * u**exponent
        if (!i) ctx.moveTo(x,y)
        else ctx.lineTo(x,y)
      }
      ctx.strokeStyle = color
      ctx.globalAlpha = alpha
      ctx.lineWidth = weight
      ctx.stroke()
    }
    for (let i=echoes; i>=0; i--) {
      draw(i,options.curve || '#fa6744', i===0 ? .87 : .235 * .51**(i-1), stroke)
    }
    if (active != null) {
      const item = items[active]
      const from = clamp((item.x / w - entry) / (1-entry), 0, .91)
      const to = clamp(((item.x + item.width) / w - entry) / (1-entry), from + .06, 1)
      draw(0,accent,1,stroke*1.12,from,from+(to-from)*progress)
    }
    ctx.globalAlpha = 1
  }
  function layout() {
    if (!items.length || life.signal.aborted) return
    const w = host.clientWidth, available = host.clientHeight
    if (!w || !available) return
    const inset = num(options.inset, .048, .012, .18) * w
    const inner = w - 2*inset
    const columns = Math.min(items.length, Math.round(num(options.columns, 4, 1, 16)), Math.max(1,Math.floor(w/163)))
    const rows = Math.ceil(items.length / columns)
    const across = Math.ceil(items.length / rows)
    const pitch = inner / across
    const minimum = Math.max(94, available / rows)
    const caption = clamp(Math.min(pitch * .076, minimum * .085),12,27) * num(options.labelScale, 1, .6, 1.7)
    const gap = clamp(Math.min(pitch*.086,minimum * .062),6,34)
    const width = pitch * (across > 1 ? .874 : .975)
    prop('size', caption + 'px')
    prop('gap', gap + 'px')
    // Use one measured type size for every figure, including the widest suffix.
    prop('figure','100px')
    let index = 0
    for (let r=0; r<rows; r++) {
      const count = Math.floor(items.length/rows) + (r < items.length%rows ? 1 : 0)
      for (let i=0; i<count; i++) {
        const item = items[index++]
        item.row = r
        item.x = inset + i * (inner/count)
        item.width = Math.min(width * 1.24, inner/count * (across > 1 ? .874 : .975))
        Object.assign(item.node.style, { left: item.x+'px', width: item.width+'px' })
      }
    }
    const rowCaptions = new Array(rows).fill(0)
    let size = Math.min(pitch * .53, minimum * .387, 256) * num(options.typeScale, 1, .5, 2)
    for (const item of items) {
      size = Math.min(size, 100 * item.width / Math.max(1,item.value.offsetWidth * widthScale))
      rowCaptions[item.row] = Math.max(rowCaptions[item.row],item.captions.offsetHeight)
    }
    const tallest = Math.max(...rowCaptions)
    const limit = Math.max(36, (minimum - tallest - gap - 18) / 1.04)
    size = Math.min(size, limit)
    prop('figure',size+'px')
    const row = Math.max(minimum, size * 1.04 + gap + tallest + 18)
    const h = Math.ceil(row*rows)
    sheet.style.height = h+'px'
    const alignment = rows > 1 ? .52 : .59
    for (const item of items) {
      const group = size*1.04 + gap + rowCaptions[item.row]
      item.y = item.row * row + Math.max(5,Math.min(row - group - 7, row * alignment - group/2))
      item.node.style.top = item.y+'px'
    }
    const ratio = Math.min(2.5, win.devicePixelRatio || 1, 8192 / Math.max(w,h))
    canvas.width = Math.max(1, Math.round(w * ratio))
    canvas.height = Math.max(1, Math.round(h * ratio))
    ctx.setTransform(canvas.width/w, 0, 0, canvas.height/h, 0, 0)
    // Anchor the main line to the first row's last numeral and solve the power law.
    const last = items[across-1]
    const entry = num(options.entry,.15,-.4,.46)
    const exit = rows > 1 ? .042 : .055
    const centerX = (last.x + last.value.offsetWidth * widthScale * .48)/w
    const centerY = (last.y + size * .5) / h
    const u = clamp((centerX - entry)/(1 - entry), .34, .955)
    const v = clamp((1 - centerY)/(1 - exit), .12, .95)
    const power = clamp(Math.log(v) / Math.log(u),1.2,6) * num(options.bend,1,.6,1.9)
    state = {w,h,entry,exit,power}
    paint()
  }
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  layout()
  doc.fonts?.ready.then(layout)
  return () => {
    life.abort()
    observer.disconnect()
    win.cancelAnimationFrame(frame)
    host.remove()
  }
}
