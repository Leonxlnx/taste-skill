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
  const panel = make('div', root, 'specimen-lines')
  panel.style.setProperty('--sl-family', options.family || 'Newsreader')
  panel.style.setProperty('--sl-paper', options.paper || '#f3df86')
  panel.style.setProperty('--sl-ink', options.ink || '#263533')
  panel.style.setProperty('--sl-accent', options.accent || '#694024')
  const rows = make('div', panel, 'sl-scroll')
  const measure = make('span', panel, 'sl-measure')
  measure.setAttribute('aria-hidden', 'true')
  const lines = options.lines?.length ? options.lines : [{ text: 'Watershed', weight: 400, italic: false }]
  const names = ['Lightest', 'Light', 'Regular', 'Medium', 'Semibold', 'Bold', 'Black']
  const values = [200, 300, 400, 500, 600, 700, 800]
  const fits = []
  let active, disposed = false
  function activate(row) {
    active?.removeAttribute('data-open')
    row?.setAttribute('data-open', '')
    active = row
  }
  lines.forEach((line, index) => {
    const row = make('div', rows, 'sl-row')
    const info = make('div', row, 'sl-stats')
    const cut = make('span', info, 'sl-cut')
    const weight = make('span', info, 'sl-number')
    const size = make('span', info, 'sl-number')
    const spacing = make('span', info, 'sl-number')
    const tools = make('div', row, 'sl-tools')
    const picker = make('select', tools, 'sl-select')
    picker.setAttribute('aria-label', 'Cut')
    names.forEach((name, i) => { make('option', picker, 'sl-option', name).value = String(values[i]) })
    const label = make('label', tools, 'sl-label')
    const tracking = make('span', label, 'sl-track')
    const range = make('input', label, 'sl-range')
    range.type = 'range'
    range.min = '-70'
    range.max = '90'
    range.setAttribute('aria-label', 'Letter spacing')
    const italic = make('button', tools, 'sl-italic', 'Italic')
    const caps = make('button', tools, 'sl-caps', 'Caps')
    const restore = make('button', tools, 'sl-restore', '↺')
    restore.setAttribute('aria-label', 'Reset specimen')
    const text = make('div', row, 'sl-word')
    text.contentEditable = 'plaintext-only'
    text.setAttribute('role', 'textbox')
    text.setAttribute('aria-label', 'Specimen ' + (index + 1))
    text.spellcheck = false
    function fit() {
      const slant = italic.getAttribute('aria-pressed') === 'true'
      const upper = caps.getAttribute('aria-pressed') === 'true'
      const gap = range.valueAsNumber / 1000
      tracking.textContent = spacing.textContent = gap.toFixed(3) + ' em'
      weight.textContent = picker.value
      cut.textContent = names[picker.selectedIndex] + (slant ? ' Italic' : '')
      row.style.setProperty('--sl-color', slant ? 'var(--sl-accent)' : 'var(--sl-ink)')
      measure.textContent = text.textContent || line.text || 'a'
      for (const node of [measure, text]) {
        node.style.letterSpacing = gap + 'em'
        node.style.fontWeight = picker.value
        node.style.fontStyle = slant ? 'italic' : 'normal'
        node.style.textTransform = upper ? 'uppercase' : 'none'
      }
      const pixels = Math.max(12, Math.min(row.clientWidth * .188, 98 * row.clientWidth / Math.max(1, measure.offsetWidth)))
      text.style.fontSize = pixels + 'px'
      size.textContent = Math.round(pixels) + ' px'
    }
    function reset() {
      text.textContent = line.text
      picker.value = String(values.includes(line.weight) ? line.weight : 400)
      range.value = '-35'
      italic.setAttribute('aria-pressed', String(Boolean(line.italic)))
      caps.setAttribute('aria-pressed', 'false')
      fit()
    }
    fits.push(fit)
    picker.addEventListener('change', fit)
    range.addEventListener('input', fit)
    restore.addEventListener('click', reset)
    for (const button of [italic, caps]) {
      button.addEventListener('click', () => {
        button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'))
        fit()
      })
    }
    row.addEventListener('focusin', () => activate(row))
    row.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.target.blur()
        activate(null)
      }
    })
    text.addEventListener('keydown', event => {
      if (event.key === 'Enter') event.preventDefault()
    })
    text.addEventListener('input', () => {
      if (text.textContent.includes('\n')) text.textContent = text.textContent.replace(/\s*\n\s*/g, ' ')
      fit()
    })
    reset()
  })
  rows.addEventListener('focusout', event => {
    if (!rows.contains(event.relatedTarget)) activate(null)
  })
  rows.addEventListener('pointerdown', event => {
    if (event.target === rows) activate(null)
  })
  function update() { if (!disposed) fits.forEach(fit => fit()) }
  const observer = new win.ResizeObserver(update)
  observer.observe(rows)
  doc.fonts.ready.then(update)
  return () => {
    disposed = true
    observer.disconnect()
    panel.remove()
  }
}
