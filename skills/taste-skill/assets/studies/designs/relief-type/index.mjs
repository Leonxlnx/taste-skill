export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const clamp = n => Math.min(1, Math.max(0, n))
  function make(tag, host, name, value) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (value != null) node.textContent = value
    host.append(node)
    return node
  }
  const panel = make('div', root, 'relief-type')
  panel.style.setProperty('--rft-paper', options.paper || '#311523')
  panel.style.setProperty('--rft-ink', options.ink || '#ffb078')
  panel.style.setProperty('--rft-shadow', options.shadow || '#9b2b35')
  panel.style.setProperty('--rft-shine', options.shine || '#fff1d2')
  panel.style.setProperty('--rft-strip', options.strip || '#f4d7c0')
  const stage = make('div', panel, 'rft-stage')
  const controls = make('div', stage, 'rft-controls')
  const lines = (options.lines?.length ? options.lines : ['COPPER', 'SUNSET']).slice(0, 3)
  const sliders = [options.depth ?? 68, options.light ?? 69].map((value, i) => {
    const label = make('label', controls, 'rft-control')
    make('span', label, 'rft-name', options.labels?.[i] || ['Depth', 'Reflection'][i])
    const range = make('input', label, 'rft-slider')
    range.type = 'range'
    range.value = String(clamp(value / 100) * 100)
    range.addEventListener('input', queue)
    return range
  })
  const canvas = make('canvas', stage, 'rft-board')
  canvas.setAttribute('role', 'img')
  canvas.setAttribute('aria-label', lines.join(' '))
  const pen = canvas.getContext('2d')
  let live = true, frame = 0
  function queue() {
    if (!live || frame) return
    frame = win.requestAnimationFrame(draw)
  }
  function draw() {
    frame = 0
    const width = canvas.clientWidth, height = canvas.clientHeight
    const dpr = Math.min(win.devicePixelRatio || 1, 2)
    if (!width || !height || !live) return
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    pen.setTransform(dpr, 0, 0, dpr, 0, 0)
    const light = sliders[1].valueAsNumber / 100
    const amount = sliders[0].valueAsNumber / 100
    const state = win.getComputedStyle(panel)
    const color = key => state.getPropertyValue('--rft-' + key).trim()
    const base = color('ink'), dark = color('shadow'), white = color('shine')
    const letters = lines.map(line => Array.from(String(line).toUpperCase()).slice(0, 26))
    pen.font = '400 100px Anton,sans-serif'
    const extents = letters.map(line => line.map(ch => pen.measureText(ch).width / 100 + .09))
    const longest = Math.max(1, ...extents.map(line => line.reduce((n, w) => n + w, 0)))
    const size = Math.min(width * .86 / (longest + .2), height * .82 / (lines.length * 1.18))
    const depth = size * .2 * amount
    const layers = Math.ceil(depth * 1.3)
    const scaleY = Math.max(1, Math.min(1.35, height * .84 / (lines.length * 1.18 * size)))
    pen.font = '400 ' + size + 'px Anton,sans-serif'
    pen.textAlign = 'center'
    pen.textBaseline = 'alphabetic'
    function gradient(x, y, length, colors) {
      const result = pen.createLinearGradient(x, y, x + length * .53, y + length)
      colors.forEach((v, i) => result.addColorStop(i / (colors.length - 1), v))
      return result
    }
    letters.forEach((line, row) => {
      const total = extents[row].reduce((n, w) => n + w, 0) * size
      const baseline = height / 2 + size * scaleY * (.43 + (row - (lines.length - 1) / 2) * 1.18)
      let x = width / 2 + total / 2 - depth / 2
      for (let i = line.length - 1; i >= 0; i--) {
        const advance = extents[row][i] * size
        x -= advance
        const center = x + advance / 2
        const shift = (center / width - light) * (row % 2 ? .82 : -.82)
        pen.save()
        pen.translate(center, baseline - depth * .3)
        pen.transform(1, -.31, 0, scaleY, 0, 0)
        const offset = (shift - 1) * size
        const side = gradient(-size * .14, offset, size, [dark, base, dark, dark, base, dark])
        pen.fillStyle = side
        for (let z = layers; z > 0; z--) {
          const t = z / layers * depth
          pen.fillText(line[i], t, t * .88)
        }
        pen.fillStyle = gradient(-size * .17, offset, size * 1.2, [base, white, base, white, base])
        pen.fillText(line[i], 0, 0)
        if (depth > 1) {
          pen.lineWidth = Math.max(.45, size * .0035)
          pen.strokeStyle = white
          pen.strokeText(line[i], 0, 0)
        }
        pen.restore()
      }
    })
  }
  const resize = new win.ResizeObserver(queue)
  resize.observe(canvas)
  doc.fonts.load('400 120px Anton', lines.join(' ')).then(queue, queue)
  queue()
  return () => { live = false; win.cancelAnimationFrame(frame); resize.disconnect(); panel.remove() }
}
