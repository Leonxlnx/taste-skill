export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = n => Math.min(1, Math.max(0, n))
  function make(tag, host, name, value) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (value != null) node.textContent = value
    host.append(node)
    return node
  }
  function photo(node, src, alt = '') {
    node.alt = alt
    if (typeof src === 'string' && /^(?:\/(?![\/\\])|(?:\.\/)?media\/[\w./-]+|blob:|data:image\/(?:png|webp|jpeg|gif|avif)[;,]|https?:\/\/)/i.test(src)) node.src = src
    else node.remove()
  }
  const panel = make('div', root, 'exposure-page')
  panel.style.setProperty('--ep-paper', options.paper || '#101423')
  panel.style.setProperty('--ep-ink', options.ink || '#f7f1df')
  panel.style.setProperty('--ep-accent', options.accent || '#f2ad62')
  const view = make('article', panel, 'ep-view')
  view.tabIndex = 0
  const copy = make('section', view, 'ep-copy')
  make('h1', copy, 'ep-title', options.title || '')
  make('p', copy, 'ep-lead', options.lead || '')
  const pair = make('figure', copy, 'ep-study')
  const sensor = make('canvas', pair, 'ep-sensor')
  sensor.setAttribute('aria-hidden', 'true')
  sensor.width = sensor.height = 480
  const screen = make('canvas', pair, 'ep-screen')
  screen.setAttribute('role', 'img')
  screen.setAttribute('aria-label', options.alt || 'Exposure study')
  const n = Math.round(Math.max(12, Math.min(72, options.samples || 38)))
  screen.width = screen.height = n
  const projection = sensor.getContext('2d')
  const print = screen.getContext('2d')
  const input = make('input', copy, 'ep-range')
  input.type = 'range'
  input.min = '0'
  input.max = '2.5'
  input.step = '.01'
  input.value = String(options.exposure ?? .86)
  input.setAttribute('aria-label', 'Exposure')
  const paragraph = make('p', copy, 'ep-body')
  paragraph.append(doc.createTextNode(options.before || ''))
  const low = make('button', paragraph, 'ep-mark', options.low || 'Underexpose')
  paragraph.append(doc.createTextNode(options.between || ' '))
  const high = make('button', paragraph, 'ep-mark', options.high || 'Overexpose')
  paragraph.append(doc.createTextNode(options.after || ''))
  const pixels = print.createImageData(n, n)
  const signal = new Float32Array(n * n)
  let seed = 8543
  const grain = Float32Array.from(signal, () => {
    seed = seed * 16807 % 2147483647
    return (seed / 2147483647 - .5) * .075
  })
  const duration = Math.max(0, options.duration ?? 1350)
  let frame = 0, alive = true, start = 0, previous = 0, collected = 0
  function redraw(time) {
    const exposure = Number(input.value)
    const phase = reduced.matches || !duration ? 1 : clamp((time - start) / duration)
    collected = previous + (exposure - previous) * (1 - .78 * (1 - phase) ** 2)
    projection.clearRect(0, 0, 480, 480)
    for (let i = 0; i < signal.length; i++) {
      const col = i % n, row = Math.floor(i / n)
      const value = clamp((signal[i] + grain[i]) * collected)
      pixels.data[4 * i] = 255 * value
      pixels.data[4 * i + 1] = 255 * value
      pixels.data[4 * i + 2] = 255 * value
      pixels.data[4 * i + 3] = 255
      const dx = (col - row) * 211 / n
      const dy = (col + row - n + 1) * 111 / n
      const x = 240 + dx
      const y = 310 + dy
      const pitch = 186 / n
      projection.fillStyle = options.accent || '#f2ad62'
      projection.globalAlpha = .1 + .88 * value
      projection.beginPath()
      projection.moveTo(x - pitch, y)
      projection.lineTo(x, y - pitch * .53)
      projection.lineTo(x + pitch, y)
      projection.lineTo(x, y + pitch * .53)
      projection.closePath()
      projection.fill()
      if (i % 7 === 0 && value > .12) {
        const height = 220 * ((i * .618 + 1 - phase) % 1)
        projection.globalAlpha = value * .86
        projection.fillRect(x - 1.6, y - height, 3.2, 3.2)
      }
    }
    print.putImageData(pixels, 0, 0)
    if (phase < 1 && alive) frame = win.requestAnimationFrame(redraw)
  }
  function update() {
    win.cancelAnimationFrame(frame)
    low.setAttribute('aria-pressed', String(Number(input.value) === .23))
    high.setAttribute('aria-pressed', String(Number(input.value) === 2.46))
    input.setAttribute('aria-valuetext', input.value + ' times exposure')
    previous = collected
    start = win.performance.now()
    redraw(start)
  }
  const image = doc.createElement('img')
  image.crossOrigin = 'anonymous'
  image.onload = () => {
    if (!alive) return
    const sample = doc.createElement('canvas')
    sample.width = sample.height = n
    const context = sample.getContext('2d')
    const size = Math.min(image.naturalWidth, image.naturalHeight)
    context.drawImage(image, (image.naturalWidth - size) / 2, (image.naturalHeight - size) / 2, size, size, 0, 0, n, n)
    const { data } = context.getImageData(0, 0, n, n)
    for (let i = 0; i < signal.length; i++) {
      signal[i] = (data[i * 4] * .2126 + data[i * 4 + 1] * .7152 + data[i * 4 + 2] * .0722) / 255
    }
    update()
  }
  photo(image, options.image)
  input.addEventListener('input', update)
  low.addEventListener('click', () => { input.value = '.23'; update() })
  high.addEventListener('click', () => { input.value = '2.46'; update() })
  reduced.addEventListener('change', update)
  return () => {
    alive = false
    image.onload = null
    win.cancelAnimationFrame(frame)
    reduced.removeEventListener('change', update)
    panel.remove()
  }
}
