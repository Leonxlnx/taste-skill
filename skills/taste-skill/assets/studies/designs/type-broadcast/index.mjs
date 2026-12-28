export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const samples = options.samples?.length ? options.samples : ['Low tide']
  const faces = options.faces?.length ? options.faces : [
    { family: 'Fraunces', paper: '#102e32', ink: '#e3f49b' }
  ]
  const period = Math.max(1000, options.period || 5300)
  function make(tag, host, name, value) {
    const node = doc.createElement(tag)
    node.className = name
    if (value != null) node.textContent = value
    if (tag === 'button') node.type = 'button'
    host.append(node)
    return node
  }
  const panel = make('div', root, 'type-broadcast')
  const stage = make('div', panel, 'tb-stage')
  const word = make('div', stage, 'tb-word')
  word.contentEditable = 'plaintext-only'
  word.setAttribute('role', 'textbox')
  word.setAttribute('aria-label', 'Specimen')
  word.spellcheck = false
  const tools = make('div', panel, 'tb-tools')
  const label = make('span', tools, 'tb-label')
  const play = make('button', tools, 'tb-play')
  const refresh = make('button', tools, 'tb-next', '↻')
  refresh.setAttribute('aria-label', 'Next word')
  const dock = make('div', panel, 'tb-dock')
  const mixer = make('div', dock, 'tb-mixer')
  const strip = make('div', dock, 'tb-strip')
  const ranges = [0, 1].map(() => {
    const row = make('label', mixer, 'tb-row')
    const name = make('span', row, 'tb-name')
    const range = make('input', row, 'tb-axis')
    range.type = 'range'
    const value = make('span', row, 'tb-value')
    range.addEventListener('input', () => {
      setPlaying(false)
      paint()
    })
    return { name, range, value }
  })
  let faceIndex = Math.min(faces.length - 1, Math.max(0, Math.floor(options.start || 0)))
  let sampleIndex = faceIndex % samples.length
  let playing = false, frame = 0, last = 0, phase = 0
  let axes
  const buttons = faces.map((face, index) => {
    const button = make('button', strip, 'tb-face', face.family)
    button.style.backgroundColor = face.paper
    button.style.color = face.ink
    button.style.fontFamily = face.family
    button.addEventListener('click', () => {
      faceIndex = index
      sampleIndex = index % samples.length
      select()
    })
    return button
  })
  function select() {
    const face = faces[faceIndex]
    panel.style.setProperty('--tb-paper', face.paper)
    panel.style.setProperty('--tb-ink', face.ink)
    label.textContent = face.family
    word.style.fontFamily = face.family
    word.textContent = samples[sampleIndex]
    const [min, max] = face.family === 'Bodoni Moda' ? [400, 900] :
      face.family === 'Newsreader' ? [200, 800] : [100, 900]
    axes = [['Weight', 'wght', min, max]]
    if (face.family === 'Roboto Flex') axes.push(['Width', 'wdth', 35, 151])
    else if (face.family === 'Fraunces') axes.push(['Softness', 'SOFT', 0, 100])
    else axes.push(['Spacing', 'space', -50, 80])
    axes.forEach(([name, tag, low, high], i) => {
      const field = ranges[i]
      field.name.textContent = name
      field.range.setAttribute('aria-label', name)
      field.range.min = String(low)
      field.range.max = String(high)
      field.range.value = String(Math.round((low + high) / 2))
    })
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === faceIndex)))
    paint()
  }
  function paint() {
    const variations = []
    word.style.letterSpacing = '-.035em'
    for (const [i, field] of ranges.entries()) {
      const tag = axes[i][1]
      const n = field.range.valueAsNumber
      field.value.textContent = String(n)
      if (tag === 'space') word.style.letterSpacing = n / 1000 + 'em'
      else variations.push('"' + tag + '" ' + n)
    }
    word.style.fontVariationSettings = variations.join(', ')
  }
  function tick(now) {
    if (!playing) return
    if (now - last >= 32) {
      phase += Math.min(120, now - last) * Math.PI * 2 / period
      last = now
      ranges.forEach((field, i) => {
        const [, , low, high] = axes[i]
        field.range.value = String(Math.round(low + (high - low) * (.5 + .49 * Math.sin(phase + i * 1.65))))
      })
      paint()
    }
    frame = win.requestAnimationFrame(tick)
  }
  function setPlaying(next) {
    playing = next
    play.textContent = playing ? 'Ⅱ' : '▶'
    play.setAttribute('aria-label', playing ? 'Pause variation' : 'Play variation')
    win.cancelAnimationFrame(frame)
    last = win.performance.now()
    if (playing) frame = win.requestAnimationFrame(tick)
  }
  function advance() {
    sampleIndex = (sampleIndex + 1) % samples.length
    word.textContent = samples[sampleIndex]
  }
  function motion() { if (reduced.matches) setPlaying(false) }
  reduced.addEventListener('change', motion)
  refresh.addEventListener('click', advance)
  refresh.hidden = samples.length < 2
  play.addEventListener('click', () => setPlaying(!playing))
  word.addEventListener('focus', () => setPlaying(false))
  panel.addEventListener('keydown', event => {
    if (event.target === word || event.target.localName === 'input') return
    if (event.key.toLowerCase() === 'r' && !event.ctrlKey && !event.metaKey) advance()
  })
  const observer = new win.ResizeObserver(() => {
    const scale = Math.min(1, .9 * stage.clientWidth / Math.max(word.offsetWidth, 1),
      .7 * stage.clientHeight / Math.max(word.offsetHeight, 1))
    word.style.transform = 'scale(' + scale + ')'
  })
  observer.observe(stage)
  observer.observe(word)
  select()
  setPlaying(!reduced.matches)
  return () => {
    playing = false
    win.cancelAnimationFrame(frame)
    reduced.removeEventListener('change', motion)
    observer.disconnect()
    panel.remove()
  }
}
