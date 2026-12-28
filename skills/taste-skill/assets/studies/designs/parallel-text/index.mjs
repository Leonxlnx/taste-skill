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
  const panel = make('div', root, 'parallel-text')
  panel.style.setProperty('--pt-paper', options.paper || '#eef4e4')
  panel.style.setProperty('--pt-ink', options.ink || '#1a3122')
  panel.style.setProperty('--pt-warm', options.warm || '#efb586')
  panel.style.setProperty('--pt-cool', options.cool || '#afdbb1')
  const view = make('article', panel, 'pt-view')
  view.tabIndex = 0
  const column = make('section', view, 'pt-dialogue')
  make('h1', column, 'pt-title', options.title || '')
  const header = make('div', column, 'pt-languages')
  make('span', header, 'pt-language', options.original || '')
  make('span', header, 'pt-language', options.translation || '')
  let pinned = -1
  const lines = (options.phrases || []).map((phrase, i) => {
    const pair = make('div', column, 'pt-pair')
    const cells = [phrase.text, phrase.meaning].map((line, side) => {
      const button = make('button', pair, 'pt-cell')
      make('span', button, 'pt-speaker', side ? phrase.speaker : phrase.who)
      make('span', button, 'pt-expression', line)
      button.setAttribute('aria-pressed', 'false')
      button.addEventListener('click', () => pin(pinned === i ? -1 : i))
      button.addEventListener('keydown', event => {
        if (event.key === 'Escape') { pin(-1); return }
        const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']
        if (!keys.includes(event.key)) return
        event.preventDefault()
        const row = i + (event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0)
        const col = event.key === 'ArrowLeft' ? 0 : event.key === 'ArrowRight' ? 1 : side
        lines[Math.max(0, Math.min(lines.length - 1, row))].cells[col].focus()
      })
      return button
    })
    return { pair, cells }
  })
  function pin(index) {
    pinned = index
    lines.forEach(({ pair, cells }, i) => {
      pair.classList.toggle('pt-marked', i === pinned)
      cells.forEach(cell => cell.setAttribute('aria-pressed', String(i === pinned)))
    })
  }
  return () => panel.remove()
}
