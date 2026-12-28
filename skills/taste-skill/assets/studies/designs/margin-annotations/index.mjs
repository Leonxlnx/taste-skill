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
  const panel = make('div', root, 'margin-annotations')
  panel.style.setProperty('--mn-paper', options.paper || '#f7efd4')
  panel.style.setProperty('--mn-ink', options.ink || '#26372c')
  panel.style.setProperty('--mn-accent', options.accent || '#932813')
  const view = make('article', panel, 'mn-view')
  view.tabIndex = 0
  const column = make('div', view, 'mn-column')
  make('h1', column, 'mn-title', options.title || '')
  make('p', column, 'mn-intro', options.intro || '')
  let small = panel.clientWidth <= 710
  const notes = (options.passages || []).map((passage, i) => {
    const row = make('div', column, 'mn-row')
    const split = passage.before.lastIndexOf(' ') + 1
    row.append(doc.createTextNode(passage.before.slice(0, split)))
    const anchor = make('span', row, 'mn-anchor', passage.before.slice(split))
    const button = make('button', anchor, 'mn-number', i + 1)
    button.setAttribute('aria-label', 'Note ' + (i + 1))
    const note = make('aside', row, 'mn-aside')
    note.setAttribute('aria-label', 'Note ' + (i + 1))
    if (passage.image) photo(make('img', note, 'mn-art'), passage.image, passage.alt)
    const detail = make('span', note, 'mn-detail')
    make('sup', detail, 'mn-marker', i + 1)
    detail.append(doc.createTextNode(passage.note))
    row.append(doc.createTextNode(passage.after))
    let open = !small
    function show(value) {
      open = value
      button.setAttribute('aria-expanded', String(open))
      note.hidden = !open
      row.classList.toggle('mn-expanded', open)
      measure()
    }
    function measure() {
      if (small || !open) {
        row.style.minHeight = ''
        return
      }
      const top = button.offsetTop
      note.style.top = top + 'px'
      row.style.minHeight = top + note.offsetHeight + 'px'
    }
    button.addEventListener('click', () => show(!open))
    show(open)
    return { note, show, measure }
  })
  function arrange() {
    const changed = small !== (panel.clientWidth <= 710)
    small = panel.clientWidth <= 710
    notes.forEach(item => changed ? item.show(!small) : item.measure())
  }
  const resize = new win.ResizeObserver(arrange)
  resize.observe(panel)
  notes.forEach(item => resize.observe(item.note))
  return () => {
    resize.disconnect()
    panel.remove()
  }
}
