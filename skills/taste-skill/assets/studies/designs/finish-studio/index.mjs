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

  const stage = add('section', 'finish-studio', root)
  const frame = add('div', 'fs-frame', stage)
  const canvas = add('canvas', 'fs-proof', frame)
  canvas.setAttribute('role', 'img')
  canvas.setAttribute('aria-label', options.alt || '')
  const image = new win.Image()
  const hex = (colour, fallback) => /^#[a-f0-9]{6}$/i.test(colour) ? colour : fallback
  const keep = rows => Array.isArray(rows) ? rows.filter(row => row?.name && hex(row.colour)) : []
  const finishes = keep(options.finishes)
  const contrasts = keep(options.contrasts)
  let paint = Math.floor(number(options.initialFinish, 0, 0, Math.max(finishes.length - 1, 0)))
  let trim = Math.floor(number(options.initialTrim, 0, 0, contrasts.length))
  let active = 0
  let compact = false

  // Build one translucent plate with the photograph's reflection and shadow detail.
  // Three CSS colours behind it do all the work on subsequent swatch changes.
  const grid = options.registration || {}
  let ratio = 1
  const draw = () => {
    const [sw, sh] = grid.size || [image.naturalWidth, image.naturalHeight]
    const [left, top, width, height] = grid.crop || [0, 0, sw, sh]
    if (![sw, sh, width, height].every(v => Number.isFinite(v) && v > 0)) return
    const [cx, cy] = grid.center || [width / 2, height / 2]
    frame.style.aspectRatio = width + ' / ' + height
    frame.style.transform = 'translate(' + (-100 * cx / width) + '%, ' + (-100 * cy / height) + '%)'
    ratio = width / number(grid.subjectWidth, width, 1, width)
    const scale = Math.min(image.naturalWidth / sw, 3400 / width, 2000 / height, Math.sqrt(4000000 / width / height))
    const w = canvas.width = Math.max(1, Math.round(width * scale))
    const h = canvas.height = Math.max(1, Math.round(height * scale))
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const dx = image.naturalWidth / sw
    const dy = image.naturalHeight / sh
    ctx.drawImage(image, left * dx, top * dy, width * dx, height * dy, 0, 0, w, h)
    layout()
    let photo
    try { photo = ctx.getImageData(0, 0, w, h) }
    catch { return }
    const pixels = photo.data
    ctx.clearRect(0, 0, w, h)
    ctx.save()
    ctx.scale(w / width, h / height)
    const shape = (points, kind, ink) => {
      if (!Array.isArray(points) || points.length < 3) return
      const valid = points.filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))
      if (valid.length < 3) return
      ctx.beginPath()
      valid.forEach(([x, y]) => ctx.lineTo(x, y))
      ctx.closePath()
      ctx.fillStyle = ink
      ctx.fill()
      if (kind) {
        const panel = add('div', 'fs-layer fs-' + kind, frame)
        panel.style.clipPath = 'polygon(' + valid.map(([x, y]) => x * 100 / width + '% ' + y * 100 / height + '%').join(',') + ')'
      }
    }
    shape(grid.outline || [[0, 0], [width, 0], [width, height], [0, height]], 'body', '#ff0000')
    for (const zone of grid.trim || []) shape(zone, 'trim', '#ff0000')
    ctx.globalCompositeOperation = 'source-atop'
    for (const zone of grid.preserve || []) shape(zone, null, '#0000ff')
    ctx.restore()
    const mask = ctx.getImageData(0, 0, w, h).data
    for (let i = 0; i < pixels.length; i += 4) {
      if (mask[i + 2] > 120) continue
      const luminance = pixels[i] * 0.27 + pixels[i + 1] * 0.65 + pixels[i + 2] * 0.08
      const paintable = mask[i + 3] > 120
      const pivot = paintable ? 226 : 255
      const sheen = paintable && luminance > pivot
      pixels[i] = pixels[i + 1] = pixels[i + 2] = sheen ? 255 : 0
      pixels[i + 3] = sheen ? 207 * (luminance - pivot) / (255 - pivot) : 255 * (1 - luminance / pivot)
    }
    ctx.putImageData(photo, 0, 0)
  }

  const panel = add('div', 'fs-panel', stage)
  const headings = [options.paintLabel, options.trimLabel]
  const groups = headings.map((name, index) => {
    const button = add('button', 'fs-head', panel)
    button.type = 'button'
    button.textContent = name || ''
    const content = add('div', 'fs-content', panel)
    const swatches = add('div', 'fs-swatches', content)
    swatches.setAttribute('role', 'radiogroup')
    swatches.setAttribute('aria-label', name || '')
    const caption = add('div', 'fs-caption', content)
    caption.setAttribute('aria-live', 'polite')
    const buttons = (index ? [finishes[paint], ...contrasts] : finishes).map((_, i) => {
      const item = add('button', 'fs-chip', swatches)
      item.type = 'button'
      item.setAttribute('role', 'radio')
      listen(item, 'click', () => {
        if (index) trim = i
        else paint = i
        sync()
      })
      listen(item, 'keydown', e => {
        const rows = compact ? 1 : 3
        const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: rows, ArrowUp: -rows }[e.key]
        if (!delta && e.key !== 'Home' && e.key !== 'End') return
        e.preventDefault()
        const last = buttons.length - 1
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? last : (i + delta + 3 * buttons.length) % buttons.length
        buttons[next].click()
        buttons[next].focus()
      })
      return item
    })
    listen(button, 'click', () => {
      active = active === index && !compact ? -1 : index
      sync()
      layout()
    })
    return { button, content, swatches, buttons, caption }
  })

  function sync() {
    const body = finishes[paint]
    if (!body) return
    const lower = [body, ...contrasts]
    const colour = body.colour
    const lighter = [1, 3, 5].map(i => Math.round(100 + parseInt(colour.slice(i, i + 2), 16) * 0.61))
    stage.style.setProperty('--fs-ground', hex(body.backdrop, 'rgb(' + lighter.join(',') + ')'))
    stage.style.setProperty('--fs-paint', colour)
    stage.style.setProperty('--fs-trim', lower[trim].colour)
    for (const [j, group] of groups.entries()) {
      const current = j ? trim : paint
      const choices = j ? lower : finishes
      group.content.hidden = j !== active
      group.button.setAttribute('aria-expanded', String(j === active))
      group.buttons.forEach((item, i) => {
        item.setAttribute('aria-label', choices[i].name)
        item.setAttribute('aria-checked', String(i === current))
        item.tabIndex = i === current ? 0 : -1
        item.style.setProperty('--fs-chip', choices[i].colour)
      })
      group.caption.textContent = choices[current].name
      if (compact && j === active) {
        const target = group.buttons[current]
        if (target.offsetLeft < group.swatches.scrollLeft) group.swatches.scrollLeft = target.offsetLeft
        else if (target.offsetLeft + target.offsetWidth > group.swatches.clientWidth + group.swatches.scrollLeft) {
          group.swatches.scrollLeft = target.offsetLeft + target.offsetWidth - group.swatches.clientWidth
        }
      }
    }
  }
  function layout() {
    const w = stage.clientWidth
    const h = stage.clientHeight
    const narrow = w < 800 || h > w
    if (compact !== narrow) {
      compact = narrow
      stage.classList.toggle('fs-compact', compact)
      if (active < 0 && compact) active = 0
      sync()
    }
    const ceiling = compact ? h - panel.offsetHeight - 12 : h
    const width = compact ? w * 0.988 : Math.min(w * 0.727, w - 252)
    const bodySize = Math.min(width, Math.max(80, ceiling) * 1.83)
    frame.style.width = bodySize * ratio + 'px'
    frame.style.left = compact ? '50%' : (Math.max(236, w * 0.24) + w * 0.96) / 2 + 'px'
    frame.style.top = (compact ? ceiling * 0.54 : h * 0.50) + 'px'
    stage.style.setProperty('--fs-duration', motion.matches ? '0ms' : number(options.transitionMs, 280, 0, 1800) + 'ms')
  }
  sync()
  layout()
  const observer = new win.ResizeObserver(layout)
  observer.observe(stage)
  observer.observe(panel)
  listen(motion, 'change', layout)
  listen(image, 'load', draw, { once: true })
  const src = picture(options.image)
  if (src) image.src = src
  return () => {
    observer.disconnect()
    events.abort()
    stage.remove()
  }
}
