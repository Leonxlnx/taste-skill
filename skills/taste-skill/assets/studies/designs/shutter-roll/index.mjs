export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
  const el = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const button = (cls, parent, label, caption) => {
    const node = el('button', cls, parent, caption)
    node.type = 'button'
    if (label) node.setAttribute('aria-label', label)
    return node
  }
  const image = (cls, parent, source, alt = '') => {
    const node = el('img', cls, parent)
    node.alt = alt
    node.draggable = false
    if (typeof source !== 'string' || !source.trim()) return node
    try {
      const url = new URL(source, doc.baseURI)
      if ((['http:', 'https:', 'blob:'].includes(url.protocol) && !url.username && !url.password) ||
        /^data:image\/(?:png|webp|avif|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(source)) node.src = url.href
    } catch {}
    return node
  }
  const shell = el('div', 'shutter-roll', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#171c35')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#f3f6ff')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#ff8a4c')
  shell.style.setProperty('--studio', win.CSS.supports('color', options.studio || '') ? options.studio : '#4654c7')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 280
  shell.style.setProperty('--duration', duration + 'ms')
  const frames = Array.isArray(options.frames) ? options.frames.filter(f => f?.image) : []
  if (!frames.length) return () => shell.remove()
  const article = el('div', 'copy', shell)
  const count = el('div', 'count', article)
  count.setAttribute('aria-live', 'polite')
  el('h2', '', article, options.title)
  el('p', '', article, options.description)
  const studio = el('div', 'studio', shell)
  const camera = el('div', 'camera', studio)
  const finder = el('div', 'finder', camera)
  const photos = frames.map(f => image('', finder, f.image, f.alt))
  const histogram = el('canvas', 'histogram', finder)
  histogram.width = 128
  histogram.height = 52
  const hint = el('div', 'caption', finder)
  const exposure = el('div', 'exposure', camera)
  const darker = button('', exposure, 'Lower exposure', '−')
  const reading = el('span', '', exposure)
  const lighter = button('', exposure, 'Raise exposure', '+')
  const controls = el('div', 'controls', camera)
  const mono = button('mono', controls, 'Black and white', 'B&W')
  const shutter = button('release', controls, 'Take frame and advance')
  const zoom = button('zoom', controls, 'Double magnification', '1×')
  let index = 0, ev = 0, grayscale = false, close = false
  let transition
  const chart = () => {
    const current = photos[index]
    const graph = histogram.getContext('2d')
    graph.clearRect(0, 0, 128, 52)
    if (!current.naturalWidth) return
    const sample = doc.createElement('canvas')
    const ctx = sample.getContext('2d')
    sample.width = 90
    sample.height = 120
    const sw = current.naturalWidth, sh = current.naturalHeight
    const zoomFactor = close ? 2 : 1
    const width = Math.min(sw, sh * .75) / zoomFactor
    const height = width / .75
    ctx.drawImage(current, (sw - width) / 2, (sh - height) / 2, width, height, 0, 0, 90, 120)
    let pixels
    try { pixels = ctx.getImageData(0, 0, 90, 120).data } catch { histogram.hidden = true; return }
    histogram.hidden = false
    const bins = new Uint32Array(64)
    for (let i = 0; i < pixels.length; i += 4) {
      const luminance = .2126 * pixels[i] + .7152 * pixels[i + 1] + .0722 * pixels[i + 2]
      bins[Math.min(63, Math.floor(luminance * 2 ** ev / 4))]++
    }
    const max = Math.max(...bins)
    graph.fillStyle = win.getComputedStyle(shell).getPropertyValue('--accent').trim()
    bins.forEach((value, i) => graph.fillRect(i * 2, 52, 2, -48 * Math.sqrt(value / max)))
  }
  const render = () => {
    const p = photos[index]
    photos.forEach((img, i) => { img.hidden = i !== index })
    p.style.filter = 'brightness(' + 2 ** ev + ') grayscale(' + Number(grayscale) + ')'
    p.style.transform = close ? 'scale(2)' : 'scale(1)'
    reading.textContent = 'EV ' + (ev > 0 ? '+' : '') + ev.toFixed(1)
    darker.disabled = ev <= -2
    lighter.disabled = ev >= 2
    zoom.textContent = close ? '2×' : '1×'
    zoom.setAttribute('aria-pressed', String(close))
    mono.setAttribute('aria-pressed', String(grayscale))
    hint.textContent = frames[index].name
    count.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(frames.length).padStart(2, '0')
    chart()
  }
  const capture = delta => {
    index = (index + delta + frames.length) % frames.length
    render()
    transition?.cancel()
    if (!reduce.matches) transition = finder.animate([
      { opacity: .04, clipPath: 'inset(48% 0)' },
      { opacity: .55, clipPath: 'inset(8% 0)', offset: .36 },
      { opacity: 1, clipPath: 'inset(0)' }
    ], { duration, easing: 'ease-out' })
  }
  for (const p of photos) listen(p, 'load', chart)
  listen(shutter, 'click', () => capture(1))
  listen(shutter, 'keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      capture(e.key === 'ArrowRight' ? 1 : -1)
    }
  })
  listen(darker, 'click', () => { ev = Math.max(-2, ev - .5); render() })
  listen(lighter, 'click', () => { ev = Math.min(2, ev + .5); render() })
  listen(mono, 'click', () => { grayscale = !grayscale; render() })
  listen(zoom, 'click', () => { close = !close; render() })
  render()
  return () => {
    transition?.cancel()
    events.abort()
    shell.remove()
  }
}
