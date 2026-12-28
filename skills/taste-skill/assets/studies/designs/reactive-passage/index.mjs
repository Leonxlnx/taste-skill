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
  function photo(node, src, alt = '') {
    node.alt = alt
    if (typeof src === 'string' && /^(?:\/(?![\/\\])|(?:\.\/)?media\/[\w./-]+|blob:|data:image\/(?:png|webp|jpeg|gif|avif)[;,]|https?:\/\/)/i.test(src)) node.src = src
    else node.remove()
  }
  const panel = make('div', root, 'reactive-passage')
  panel.style.setProperty('--rp-paper', options.paper || '#f8f5ef')
  panel.style.setProperty('--rp-ink', options.ink || '#302721')
  panel.style.setProperty('--rp-accent', options.accent || '#994017')
  const view = make('article', panel, 'rp-view')
  view.tabIndex = 0
  const copy = make('section', view, 'rp-copy')
  make('h1', copy, 'rp-title', options.title || '')
  make('p', copy, 'rp-intro', options.intro || '')
  const work = make('div', copy, 'rp-experiment')
  const figure = make('figure', work, 'rp-photo')
  photo(make('img', figure, 'rp-art'), options.image, options.alt)
  const measures = make('div', work, 'rp-measures')
  const recipe = make('p', measures, 'rp-question')
  const values = {}
  function number(key, label, min, max, step, fallback) {
    const input = make('input', recipe, 'rp-field')
    input.type = 'number'
    input.min = String(min)
    input.max = String(max)
    input.step = String(step)
    input.setAttribute('aria-label', label)
    const limit = n => Math.max(min, Math.min(max, Math.round(n / step) * step))
    function set(n, write = true) {
      values[key] = limit(n)
      if (write) input.value = String(values[key])
      input.style.setProperty('--rp-digits', Math.max(1, input.value.length))
    }
    set(Number.isFinite(options[key]) ? options[key] : fallback)
    let drag
    input.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return
      input.setPointerCapture(e.pointerId)
      drag = { x: e.clientX, start: values[key], moved: false }
    })
    input.addEventListener('pointermove', e => {
      if (!drag || !input.hasPointerCapture(e.pointerId)) return
      const diff = (e.clientX - drag.x) / Math.max(2, options.pixelsPerStep || 9)
      if (Math.abs(diff) >= .5) drag.moved = true
      if (!drag.moved) return
      set(drag.start + Math.round(diff) * step)
      calculate()
    })
    input.addEventListener('lostpointercapture', () => { drag = null })
    input.addEventListener('input', () => {
      if (Number.isFinite(input.valueAsNumber)) set(input.valueAsNumber, false)
      calculate()
    })
    input.addEventListener('change', () => { set(values[key]); calculate() })
    input.addEventListener('blur', () => set(values[key]))
  }
  recipe.append(doc.createTextNode('Lay out '))
  number('columns', 'Squares across', 1, 50, 1, 7)
  recipe.append(doc.createTextNode(' squares across and '))
  number('rows', 'Squares down', 1, 50, 1, 9)
  recipe.append(doc.createTextNode(' down. Each square should finish at '))
  number('edge', 'Finished side in centimeters', 1, 60, 1, 18)
  recipe.append(doc.createTextNode(' cm. Allow '))
  number('seam', 'Seam in centimeters', 0, 5, .5, 1)
  recipe.append(doc.createTextNode(' cm for the seam along each edge.'))
  make('h2', measures, 'rp-heading', options.heading || '')
  const paragraph = make('p', measures, 'rp-result')
  paragraph.setAttribute('aria-live', 'polite')
  const lines = []
  function result(text) {
    paragraph.append(doc.createTextNode(text))
    lines.push(make('strong', paragraph, 'rp-value'))
  }
  result('Cut ')
  result(' squares with sides of ')
  result(' cm. After sewing, the panel measures ')
  result(' cm by ')
  result(' cm. The cut squares use ')
  paragraph.append(doc.createTextNode(' m² of cloth.'))
  make('aside', work, 'rp-note', options.note || '')
  function calculate() {
    const { rows, columns, edge, seam } = values
    const cut = edge + 2 * seam
    const area = (rows * columns * cut * cut / 10000).toFixed(4).replace(/0+$/, '').replace(/\.$/, '')
    const count = columns * rows
    lines[0].nextSibling.data = count === 1 ? ' square with sides of ' : ' squares with sides of '
    const data = [count, cut, columns * edge, rows * edge, area]
    data.forEach((v, i) => { lines[i].textContent = String(v) })
  }
  calculate()
  return () => panel.remove()
}
