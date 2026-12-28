export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const clamp = n => Math.min(1, Math.max(0, n))
  function make(tag, host, name, value) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (value != null) node.textContent = value
    host.append(node)
    return node
  }
  const panel = make('div', root, 'bond-diagram')
  panel.style.setProperty('--bd-paper', options.paper || '#f8f3e7')
  panel.style.setProperty('--bd-ink', options.ink || '#28251f')
  panel.style.setProperty('--bd-mortar', options.mortar || '#ede3d2')
  panel.style.setProperty('--bd-brick', options.brick || '#af4a35')
  const view = make('article', panel, 'bd-view')
  view.tabIndex = 0
  const copy = make('section', view, 'bd-copy')
  make('h1', copy, 'bd-title', options.title || '')
  make('p', copy, 'bd-lead', options.lead || '')
  const figure = make('figure', view, 'bd-diagram')
  const board = make('div', figure, 'bd-board')
  board.setAttribute('aria-hidden', 'true')
  const field = make('div', board, 'bd-field')
  const measure = make('div', board, 'bd-dimensions')
  const legend = make('figcaption', figure, 'bd-readout')
  legend.setAttribute('aria-live', 'polite')
  const row = make('div', figure, 'bd-controls')
  const unit = options.unit || 'cm'
  const width = Math.max(.01, Number(options.width) || 20)
  const height = Math.max(.01, Number(options.height) || 7)
  const rows = Math.max(2, Math.min(9, Math.round(width * 2.4 / height)))
  const dimension = n => Number(n.toFixed(2)) + ' ' + unit
  const cells = n => {
    const part = make('span', field, 'bd-course')
    for (let i = 0; i < 6; i++) make('span', part, 'bd-brick')
    if (n % 2) part.classList.add('bd-moving')
  }
  Array.from({ length: rows }, (_, i) => cells(i))
  field.style.aspectRatio = 4 * width / (rows * height)
  field.style.setProperty('--bd-duration', Math.max(0, options.duration ?? 470) + 'ms')
  for (let i = 0; i <= 4; i++) {
    const marker = make('span', measure, 'bd-value', String(Number((i * width).toFixed(2))))
    marker.style.left = 25 * i + '%'
  }
  for (let i = 0; i <= rows; i++) {
    const marker = make('span', board, 'bd-height', String(Number((i * height).toFixed(2))))
    marker.style.top = (i / rows * 100) + '%'
  }
  const bonds = options.bonds || []
  const controls = bonds.map((bond, i) => {
    const line = make('p', copy, 'bd-line')
    line.append(doc.createTextNode(bond.lead))
    const button = make('button', line, 'bd-change', bond.name)
    line.append(doc.createTextNode(bond.text))
    const key = make('button', row, 'bd-key', bond.name)
    button.addEventListener('click', () => select(i))
    key.addEventListener('click', () => select(i))
    return [button, key]
  })
  function select(index) {
    const bond = bonds[index]
    const fraction = clamp(Number(bond.shift) || 0)
    controls.forEach((pair, i) => pair.forEach(item => item.setAttribute('aria-pressed', String(i === index))))
    field.style.setProperty('--bd-offset', (25 * fraction) + '%')
    legend.textContent = dimension(width) + ' × ' + dimension(height) + '   /   Row offset ' + dimension(width * fraction)
  }
  if (bonds.length) select(0)
  return () => panel.remove()
}
