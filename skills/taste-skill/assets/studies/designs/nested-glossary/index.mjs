export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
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
  const panel = make('div', root, 'nested-glossary')
  panel.style.setProperty('--ng-paper', options.paper || '#e6f4f3')
  panel.style.setProperty('--ng-ink', options.ink || '#092c39')
  panel.style.setProperty('--ng-accent', options.accent || '#1e5961')
  const view = make('article', panel, 'ng-view')
  view.tabIndex = 0
  const reset = make('button', view, 'ng-reset', 'Close all')
  const book = make('div', view, 'ng-book')
  const definitions = new Map((options.entries || []).map(entry => [entry.term.toLowerCase(), entry]))
  const opened = new Set()
  const pointers = []
  function branch(host, label, ancestors) {
    const key = label.toLowerCase()
    const detail = definitions.get(key)
    if (!detail || ancestors.includes(key)) {
      host.append(doc.createTextNode(label))
      return
    }
    const term = make('button', host, 'ng-trigger', label)
    const panel = make('div', host, 'ng-definition')
    panel.setAttribute('role', 'group')
    panel.setAttribute('aria-label', detail.term)
    const close = make('button', panel, 'ng-close', '×')
    close.setAttribute('aria-label', 'Close ' + detail.term)
    if (detail.image) photo(make('img', panel, 'ng-photo'), detail.image, detail.alt)
    const body = make('div', panel, 'ng-body')
    body.append(doc.createTextNode(detail.before))
    if (detail.related) branch(body, detail.related, ancestors.concat(key))
    body.append(doc.createTextNode(detail.after))
    const align = () => {
      if (!panel.offsetWidth) return
      const r = term.getBoundingClientRect()
      const left = r.left + r.width / 2 - panel.getBoundingClientRect().left
      panel.style.setProperty('--ng-pin', Math.min(panel.offsetWidth - 36, Math.max(26, left)) + 'px')
    }
    pointers.push(align)
    function show(open) {
      term.setAttribute('aria-expanded', String(open))
      panel.hidden = !open
      if (open) {
        opened.add(show)
        align()
        if (!reduced.matches && options.duration !== 0) panel.animate([
          { opacity: 0, transform: 'translateY(-5px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: Math.max(0, options.duration || 280), easing: 'ease-out' })
      } else {
        opened.delete(show)
        body.querySelector(':scope > .ng-trigger[aria-expanded="true"]')?.click()
      }
      reset.hidden = opened.size === 0
    }
    show(false)
    term.addEventListener('click', () => show(panel.hidden))
    close.addEventListener('click', () => { show(false); term.focus() })
    panel.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        show(false)
        term.focus()
      }
    })
  }
  reset.hidden = true
  for (const key of options.index || []) branch(make('div', book, 'ng-entry'), key, [])
  function collapse() {
    for (const show of [...opened]) show(false)
    book.querySelector('button')?.focus()
  }
  reset.addEventListener('click', collapse)
  const resize = new win.ResizeObserver(() => pointers.forEach(f => f()))
  resize.observe(book)
  return () => {
    resize.disconnect()
    panel.getAnimations({ subtree: true }).forEach(animation => animation.cancel())
    panel.remove()
  }
}
