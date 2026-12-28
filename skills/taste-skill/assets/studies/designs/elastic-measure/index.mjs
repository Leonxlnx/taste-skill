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
  function photo(node, src, alt = '') {
    node.alt = alt
    if (typeof src === 'string' && /^(?:\/(?![\/\\])|(?:\.\/)?media\/[\w./-]+|blob:|data:image\/(?:png|webp|jpeg|gif|avif)[;,]|https?:\/\/)/i.test(src)) node.src = src
    else node.remove()
  }
  const panel = make('div', root, 'elastic-measure')
  panel.style.setProperty('--em-paper', options.paper || '#fff4e8')
  panel.style.setProperty('--em-ink', options.ink || '#282526')
  panel.style.setProperty('--em-stage', options.stage || '#3c2333')
  panel.style.setProperty('--em-accent', options.accent || '#e88e61')
  const view = make('article', panel, 'em-view')
  view.tabIndex = 0
  const column = make('section', view, 'em-copy')
  make('h1', column, 'em-title', options.title || '')
  make('p', column, 'em-lead', options.intro || '')
  const work = make('div', column, 'em-demo')
  const label = make('label', work, 'em-label')
  make('span', label, 'em-name', options.label || 'Column width')
  const readout = make('output', label, 'em-value')
  const control = make('input', label, 'em-slider')
  const max = Math.max(300, Math.min(1250, options.maximum || 660))
  const min = Math.max(185, Math.min(max - 1, options.minimum || 286))
  control.type = 'range'
  control.min = String(min)
  control.max = String(max)
  control.value = String(options.width ?? max)
  const stage = make('div', work, 'em-stage')
  const block = make('figure', stage, 'em-figure')
  photo(make('img', block, 'em-photo'), options.image, options.alt)
  const caption = make('figcaption', block, 'em-caption')
  make('strong', caption, 'em-heading', options.caption || '')
  make('span', caption, 'em-detail', options.detail || '')
  make('p', column, 'em-end', options.closing || '')
  function layout() {
    const scale = Math.min(1, stage.clientWidth / max)
    const w = control.valueAsNumber
    readout.value = w + ' px'
    block.style.width = w + 'px'
    block.style.transform = 'translateX(-50%) scale(' + scale + ')'
    const h = Math.ceil(block.offsetHeight * scale)
    stage.style.height = h + 'px'
    control.setAttribute('aria-valuetext', w + ' pixels')
  }
  control.addEventListener('input', layout)
  const observer = new win.ResizeObserver(layout)
  observer.observe(block)
  observer.observe(work)
  layout()
  return () => {
    observer.disconnect()
    panel.remove()
  }
}
