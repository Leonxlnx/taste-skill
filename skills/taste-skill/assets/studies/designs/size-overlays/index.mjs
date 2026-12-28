export function mount(root, options = {}) {
  const doc = root.ownerDocument
  function make(tag, host, name, value) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (value != null) node.textContent = value
    host.append(node)
    return node
  }
  const panel = make('div', root, 'size-overlays')
  panel.style.setProperty('--so-paper', options.paper || '#eef2dc')
  panel.style.setProperty('--so-ink', options.ink || '#253730')
  panel.style.setProperty('--so-accent', options.accent || '#ba3922')
  const view = make('article', panel, 'so-view')
  view.tabIndex = 0
  const copy = make('section', view, 'so-copy')
  make('h1', copy, 'so-title', options.title || '')
  make('p', copy, 'so-lead', options.lead || '')
  make('p', copy, 'so-prompt', options.prompt || '')
  const bar = make('div', copy, 'so-bar')
  bar.setAttribute('role', 'group')
  bar.setAttribute('aria-label', 'Print size')
  const chart = make('div', view, 'so-chart')
  chart.setAttribute('aria-live', 'polite')
  const sizes = (options.sizes || []).filter(n => Number.isFinite(n) && n > 0).sort((a, b) => a - b)
  const formats = (options.formats || []).filter(f => f.ratio > 0)
  const unit = options.unit || 'cm'
  const limit = Math.max(1, ...formats.map(f => Math.max(f.ratio, 1 / f.ratio))) * (sizes.at(-1) || 1)
  const length = n => Number(n.toFixed(2)) + ' ' + unit
  const figures = formats.map(f => {
    const figure = make('figure', chart, 'so-figure')
    make('h2', figure, 'so-name', f.name)
    const area = make('div', figure, 'so-drawing')
    area.setAttribute('aria-hidden', 'true')
    const sheets = sizes.map(n => {
      const w = n * Math.max(1, f.ratio)
      const h = n * Math.max(1, 1 / f.ratio)
      const node = make('span', area, 'so-sheet')
      node.style.width = w / limit * 100 + '%'
      node.style.height = h / limit * 100 + '%'
      return { node, w, h }
    })
    const label = make('figcaption', figure, 'so-caption')
    return { sheets, label }
  })
  const indexes = [Math.floor(sizes.length / 2), sizes.length - 1, 0]
  const buttons = ['Middle', 'Largest', 'Smallest'].map((title, i) => {
    const button = make('button', bar, 'so-button', title)
    button.disabled = !sizes.length
    button.addEventListener('click', () => select(i))
    return button
  })
  function select(index) {
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)))
    for (const { sheets, label } of figures) {
      sheets.forEach(({ node, w, h }, i) => {
        const current = i === indexes[index]
        node.classList.toggle('so-current', current)
        node.replaceChildren()
        if (!current) return
        make('span', node, 'so-width', length(w))
        make('span', node, 'so-height', length(h))
        label.textContent = length(w * h).trim() + '²'
      })
    }
  }
  select(0)
  return () => panel.remove()
}
