export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  function make(tag, parent, name, value) {
    const node = doc.createElement(tag)
    node.className = name
    if (value != null) node.textContent = value
    parent.append(node)
    return node
  }
  const panel = make('div', root, 'glyph-measure')
  const family = options.family || 'Fraunces'
  const ink = options.ink || '#30213f'
  panel.style.setProperty('--gm-face', family)
  panel.style.setProperty('--gm-ink', ink)
  panel.style.setProperty('--gm-paper', options.paper || '#f9f6ec')
  panel.style.setProperty('--gm-active', options.active || '#712b4f')
  panel.style.setProperty('--gm-sheet', options.sheet || '#d7c6ec')
  const grid = make('div', panel, 'gm-grid')
  const proof = make('div', panel, 'gm-proof')
  const header = make('div', proof, 'gm-meta')
  const select = make('select', header, 'gm-weight')
  select.setAttribute('aria-label', 'Proof weight')
  const weights = [100, 200, 300, 400, 500, 600, 700, 800, 900]
  const names = ['Thin', 'Extra light', 'Light', 'Regular', 'Medium', 'Semibold', 'Bold', 'Extra bold', 'Black']
  weights.forEach((value, i) => {
    make('option', select, 'gm-option', names[i]).value = String(value)
  })
  select.value = String(weights.includes(options.weight) ? options.weight : 600)
  const code = make('output', header, 'gm-code')
  const field = make('div', proof, 'gm-field')
  const canvas = make('canvas', field, 'gm-canvas')
  canvas.setAttribute('role', 'img')
  const context = canvas.getContext('2d')
  let selected = null, disposed = false
  function draw() {
    if (!selected || disposed) return
    const width = field.clientWidth, height = field.clientHeight
    if (!width || !height) return
    const pixel = Math.min(2, win.devicePixelRatio || 1)
    canvas.width = Math.round(width * pixel)
    canvas.height = Math.round(height * pixel)
    context.setTransform(pixel, 0, 0, pixel, 0, 0)
    const size = Math.min(width * .53, height * .53)
    const baseline = height / 2 + size * .29
    context.font = select.value + ' ' + size + 'px "' + family + '", serif'
    const metrics = [
      ['Accent', context.measureText('Á').actualBoundingBoxAscent],
      ['Capital', context.measureText('H').actualBoundingBoxAscent],
      ['x-height', context.measureText('x').actualBoundingBoxAscent],
      ['Baseline', 0],
      ['Descent', -context.measureText('p').actualBoundingBoxDescent]
    ]
    context.save()
    context.font = '500 ' + Math.max(10, Math.min(14, width * .022)) + 'px "Inter Tight", sans-serif'
    context.fillStyle = ink
    context.strokeStyle = ink
    context.lineWidth = 1
    for (const [label, elevation] of metrics) {
      const y = Math.round(baseline - elevation) + .5
      context.globalAlpha = .25
      context.beginPath()
      context.moveTo(width * .04, y)
      context.lineTo(width * .96, y)
      context.stroke()
      context.globalAlpha = .8
      context.textAlign = 'left'
      context.fillText(label, width * .04, y - 5)
      context.textAlign = 'right'
      context.fillText(Math.round(elevation) + ' px', width * .96, y - 5)
    }
    context.restore()
    context.textAlign = 'center'
    context.fillStyle = ink
    context.fillText(selected.textContent, width / 2, baseline, width * .67)
  }
  function choose(node) {
    selected?.setAttribute('aria-pressed', 'false')
    selected = node
    selected.setAttribute('aria-pressed', 'true')
    const value = selected.textContent
    const hex = value.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')
    code.textContent = 'U+' + hex + '  (' + value + ')'
    canvas.setAttribute('aria-label', value + ' in ' + family + ' with reference lines')
    draw()
  }
  const groups = options.groups?.length ? options.groups : [{ label: 'Letters', characters: 'ABCabc' }]
  const buttons = []
  for (const group of groups) {
    const section = make('div', grid, 'gm-group')
    make('h3', section, 'gm-label', group.label)
    for (const char of Array.from(group.characters || '')) {
      const button = make('button', section, 'gm-glyph', char)
      button.type = 'button'
      button.setAttribute('aria-pressed', 'false')
      button.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') choose(button) })
      button.addEventListener('focus', () => choose(button))
      button.addEventListener('click', () => choose(button))
      buttons.push(button)
    }
  }
  if (buttons.length) choose(buttons.find(button => button.textContent === options.initial) || buttons[0])
  function weight() {
    panel.style.setProperty('--gm-weight', select.value)
    draw()
    doc.fonts.ready.then(draw)
  }
  select.addEventListener('change', weight)
  weight()
  const observer = new win.ResizeObserver(draw)
  observer.observe(field)
  return () => {
    disposed = true
    observer.disconnect()
    panel.remove()
  }
}
