export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  function make(tag, host, name, value) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (value != null) node.textContent = value
    host.append(node)
    return node
  }
  const panel = make('div', root, 'segment-type')
  panel.style.setProperty('--sgt-paper', options.paper || '#cde8ed')
  panel.style.setProperty('--sgt-ink', options.ink || '#721e21')
  panel.style.setProperty('--sgt-accent', options.accent || '#fa6147')
  const stage = make('div', panel, 'sgt-stage')
  const word = (options.headline || 'STRATA').toUpperCase()
  const title = make('div', stage, 'sgt-title')
  title.setAttribute('role', 'img')
  title.setAttribute('aria-label', word)
  const letters = Array.from(word, ch => {
    const letter = make('span', title, 'sgt-unit', ch)
    letter.setAttribute('aria-hidden', 'true')
    const layers = [0, 1, 2].map(n => make('span', letter, 'sgt-layer sgt-layer-' + n, ch))
    return { letter, layers }
  })
  const controls = make('div', stage, 'sgt-controls')
  const weights = [930, 225, 675].map((w, i) => Math.max(100, Math.min(1000, options.weights?.[i] || w)))
  const inputs = weights.map((w, i) => {
    const label = make('label', controls, 'sgt-control')
    make('span', label, 'sgt-name', options.labels?.[i] || ['Crown', 'Waist', 'Base'][i])
    const input = make('input', label, 'sgt-input')
    input.type = 'range'
    input.min = '100'
    input.max = '1000'
    input.step = '5'
    input.value = String(w)
    input.addEventListener('input', () => { weights[i] = input.valueAsNumber; draw() })
    return input
  })
  const shuffle = make('button', controls, 'sgt-shuffle', options.shuffle || 'Shuffle')
  shuffle.addEventListener('click', () => {
    inputs.forEach((input, i) => {
      input.value = String(100 + Math.round(Math.random() * 180) * 5)
      weights[i] = input.valueAsNumber
    })
    draw()
  })
  let live = true
  function draw() {
    if (!live || !stage.clientWidth) return
    const width = stage.clientWidth
    const height = stage.clientHeight - controls.clientHeight
    title.style.fontSize = Math.min(width * .32, height * .64) + 'px'
    const ratio = .82 * width / Math.max(1, title.offsetWidth)
    title.style.fontSize = Math.min(height * .64, width * .32 * ratio, height * .64 * ratio) + 'px'
    letters.forEach(({ layers }) => {
      layers.forEach((layer, i) => { layer.style.fontWeight = String(weights[i]) })
    })
    const spans = letters.map(({ letter, layers }) => {
      const advance = letter.offsetWidth
      return layers.map(layer => advance / Math.max(1, layer.offsetWidth))
    })
    letters.forEach(({ layers }, i) => {
      layers.forEach((layer, j) => { layer.style.transform = 'scaleX(' + spans[i][j] + ')' })
    })
  }
  const observer = new win.ResizeObserver(draw)
  observer.observe(stage)
  doc.fonts.load('680 140px "Roboto Flex"', word).then(draw, draw)
  draw()
  return () => { live = false; observer.disconnect(); panel.remove() }
}
