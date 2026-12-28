export function mount(root, options = {}) {
  const doc = root.ownerDocument
  function add(tag, host, className, value) {
    const node = doc.createElement(tag)
    node.className = className
    if (value != null) node.textContent = value
    host.append(node)
    return node
  }
  const panel = add('div', root, 'optical-proof')
  panel.style.setProperty('--op-paper', options.paper || '#173831')
  panel.style.setProperty('--op-ink', options.ink || '#f6efdb')
  panel.style.setProperty('--op-accent', options.accent || '#ffac7a')
  const labels = [options.leftLabel || 'Optical sizing', options.rightLabel || 'Fixed cut']
  for (const [index, label] of labels.entries()) {
    const half = add('div', panel, 'op-half')
    if (index) half.setAttribute('aria-hidden', 'true')
    add('div', half, 'op-label', label)
    const page = add('div', half, 'op-sheet')
    const title = add('h2', page, 'op-heading', options.headline || '')
    if (options.emphasis) add('em', title, 'op-em', options.emphasis)
    if (options.lead) add('p', page, 'op-lead', options.lead)
    if (options.body) add('p', page, 'op-body', options.body)
  }
  const input = add('input', panel, 'op-range')
  input.type = 'range'
  input.min = '0'
  input.max = '100'
  input.step = '1'
  input.value = String(options.split ?? 50)
  input.setAttribute('aria-label', labels.join(' versus '))
  const handle = add('div', panel, 'op-handle')
  handle.setAttribute('aria-hidden', 'true')
  add('span', handle, 'op-knob', '↔')
  function draw() {
    panel.style.setProperty('--op-split', input.value + '%')
    const left = Math.round(input.valueAsNumber)
    input.setAttribute('aria-valuetext', labels[0] + ' ' + left + '%, ' + labels[1] + ' ' + (100 - left) + '%')
  }
  input.addEventListener('input', draw)
  draw()
  return () => {
    input.removeEventListener('input', draw)
    panel.remove()
  }
}
