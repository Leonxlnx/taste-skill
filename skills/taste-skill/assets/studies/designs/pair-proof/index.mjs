export function mount(root, options = {}) {
  const panel = root.ownerDocument.createElement('div')
  panel.className = 'pair-proof'
  panel.style.setProperty('--pp-paper', options.paper || '#fff4e8')
  panel.style.setProperty('--pp-ink', options.ink || '#302825')
  panel.style.setProperty('--pp-accent', options.accent || '#892f42')
  root.append(panel)
  function add(tag, host, name, text) {
    const node = root.ownerDocument.createElement(tag)
    node.className = 'pp-' + name
    if (tag === 'button') node.type = 'button'
    if (text != null) node.textContent = text
    host.append(node)
    return node
  }
  const header = add('div', panel, 'header')
  const fields = ['Headline', 'Body'].map((name, i) => {
    const label = add('label', header, 'label', name)
    const input = add('input', label, 'text')
    input.type = 'text'
    input.value = (i ? options.body : options.headline) || ''
    input.placeholder = name
    return input
  })
  const reset = add('button', header, 'reset', 'Reset')
  const bar = add('div', panel, 'bar')
  const all = add('button', bar, 'all')
  const favorites = add('button', bar, 'marked')
  const grid = add('div', panel, 'grid')
  const pairs = options.pairs?.length ? options.pairs :
    [{ display: 'Fraunces', body: 'Inter Tight', weight: 720, italic: false, upper: false }]
  let filtered = false
  const saved = new Set()
  const items = pairs.map((pair, i) => {
    const card = add('article', grid, 'card')
    const line = add('div', card, 'line')
    const name = pair.display + ' + ' + pair.body
    add('span', line, 'names', name)
    const save = add('button', line, 'star', '☆')
    save.setAttribute('aria-label', 'Shortlist ' + name)
    save.setAttribute('aria-pressed', 'false')
    save.addEventListener('click', () => {
      if (saved.has(i)) saved.delete(i)
      else saved.add(i)
      save.setAttribute('aria-pressed', String(saved.has(i)))
      save.textContent = saved.has(i) ? '★' : '☆'
      if (!saved.size) filtered = false
      filter()
      if (card.hidden) favorites.focus({ preventScroll: true })
    })
    const headline = add('h3', card, 'headline')
    const body = add('p', card, 'body')
    headline.style.fontFamily = pair.display
    headline.style.fontStyle = pair.italic ? 'italic' : 'normal'
    headline.style.textTransform = pair.upper ? 'uppercase' : 'none'
    headline.style.fontWeight = String(pair.weight)
    body.style.fontFamily = pair.body
    return { card, headline, body }
  })
  function update() {
    for (const { headline, body } of items) {
      headline.textContent = fields[0].value
      body.textContent = fields[1].value
    }
  }
  function filter() {
    favorites.disabled = !saved.size
    favorites.textContent = 'Shortlist (' + saved.size + ')'
    all.textContent = 'All pairs (' + items.length + ')'
    favorites.setAttribute('aria-pressed', String(filtered))
    all.setAttribute('aria-pressed', String(!filtered))
    items.forEach((item, index) => { item.card.hidden = filtered && !saved.has(index) })
    grid.scrollTop = 0
  }
  fields.forEach(input => input.addEventListener('input', update))
  all.addEventListener('click', () => { filtered = false; filter() })
  favorites.addEventListener('click', () => { filtered = true; filter() })
  reset.addEventListener('click', () => {
    fields[0].value = options.headline || ''
    fields[1].value = options.body || ''
    update()
  })
  filter()
  update()
  return () => panel.remove()
}
