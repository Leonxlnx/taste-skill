export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  function make(tag, host, name, value) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (value != null) node.textContent = value
    host.append(node)
    return node
  }
  const panel = make('div', root, 'moire-essay')
  panel.style.setProperty('--me-paper', options.paper || '#f8f6ec')
  panel.style.setProperty('--me-ink', options.ink || '#18262b')
  panel.style.setProperty('--me-first', options.first || '#126d83')
  panel.style.setProperty('--me-second', options.second || '#bd4a35')
  const view = make('article', panel, 'me-view')
  view.tabIndex = 0
  const lead = make('header', view, 'me-lead')
  make('h1', lead, 'me-title', options.title || '')
  make('p', lead, 'me-dek', options.dek || '')
  const figure = make('figure', view, 'me-experiment')
  const drawing = make('div', figure, 'me-drawing')
  const tools = make('div', figure, 'me-settings')
  const tray = make('div', tools, 'me-tray')
  const row = make('div', tools, 'me-row')
  const play = make('button', row, 'me-control')
  const reset = make('button', row, 'me-control', 'Restart')
  const output = make('output', row, 'me-value')
  output.setAttribute('aria-live', 'off')
  const samples = options.samples?.length ? options.samples : [{ name: 'Lines', shape: 'line', angle: 5, ratio: 1, detail: '' }]
  const brushes = {
    line: 'linear-gradient(90deg, currentColor 32%, transparent 32%)',
    dot: 'radial-gradient(circle, currentColor 31%, transparent 33%)',
    grid: 'linear-gradient(90deg, currentColor 18%, transparent 18%), linear-gradient(currentColor 18%, transparent 18%)'
  }
  function sheets(host, kind) {
    const back = make('span', host, 'me-sheet me-first')
    const front = make('span', host, 'me-sheet me-second')
    back.style.backgroundImage = front.style.backgroundImage = brushes[kind] || brushes.line
    return front
  }
  const buttons = samples.map((sample, i) => {
    const button = make('button', tray, 'me-preview')
    const tile = make('span', button, 'me-tile')
    sheets(tile, sample.shape).style.transform = 'rotate(' + sample.angle + 'deg) scale(' + sample.ratio + ')'
    make('span', button, 'me-name', sample.name)
    button.addEventListener('click', () => show(i))
    return button
  })
  function range(name, min, max, step) {
    const label = make('label', tools, 'me-label')
    make('span', label, 'me-text', name)
    const input = make('input', label, 'me-range')
    input.type = 'range'
    input.min = min
    input.max = max
    input.step = step
    input.addEventListener('input', () => {
      running = false
      phase = 0
      start()
    })
    return input
  }
  const angle = range('Angle', -35, 35, .1)
  const ratio = range('Spacing', .82, 1.28, .01)
  const caption = make('figcaption', figure, 'me-caption')
  make('p', view, 'me-body', options.body || '')
  let index = 0, front, frame = 0, phase = 0, started = 0
  let running = options.motion !== false && !reduced.matches
  const duration = Math.max(1000, options.duration || 20000)
  function paint() {
    const degrees = Number(angle.value) + 3.2 * Math.sin(2 * Math.PI * phase)
    front.style.transform = 'rotate(' + degrees + 'deg) scale(' + ratio.value + ')'
    output.value = degrees.toFixed(1) + '°'
    drawing.setAttribute('aria-label', samples[index].name + ', spacing ' + ratio.value + ' times the first screen')
  }
  function tick(now) {
    phase = (phase + (now - started) / duration) % 1
    started = now
    paint()
    if (running) frame = win.requestAnimationFrame(tick)
  }
  function start() {
    win.cancelAnimationFrame(frame)
    play.textContent = running ? 'Pause' : 'Play'
    paint()
    started = win.performance.now()
    if (running) frame = win.requestAnimationFrame(tick)
  }
  function show(i) {
    index = i
    const sample = samples[i]
    drawing.replaceChildren()
    front = sheets(drawing, sample.shape)
    caption.textContent = sample.detail
    angle.value = sample.angle
    ratio.value = sample.ratio
    phase = 0
    buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)))
    start()
  }
  function pause() { running = false; start() }
  reduced.addEventListener('change', pause)
  play.addEventListener('click', () => { running = !running; start() })
  reset.addEventListener('click', () => show(index))
  drawing.setAttribute('role', 'img')
  show(0)
  return () => {
    running = false
    win.cancelAnimationFrame(frame)
    reduced.removeEventListener('change', pause)
    panel.remove()
  }
}
