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
  const panel = make('div', root, 'growing-sentence')
  panel.style.setProperty('--gs-paper', options.paper || '#253b86')
  panel.style.setProperty('--gs-ink', options.ink || '#ffefce')
  panel.style.setProperty('--gs-highlight', options.highlight || '#405ba8')
  const view = make('article', panel, 'gs-view')
  view.tabIndex = 0
  make('h1', view, 'gs-lead', options.lead || '')
  const line = make('p', view, 'gs-story')
  line.setAttribute('aria-live', 'polite')
  const actions = make('div', view, 'gs-actions')
  const reset = make('button', actions, 'gs-reset', 'Reset')
  const contrast = make('button', actions, 'gs-contrast', 'Hide marks')
  const choices = new Map((options.expansions || []).map(x => [x.from, x.to]))
  function put(parent, tokens, ancestors) {
    for (const token of tokens) {
      const replacement = choices.get(token)
      if (!replacement || ancestors.has(token)) {
        parent.append(doc.createTextNode(token))
        continue
      }
      const word = make('button', parent, 'gs-word', token)
      word.addEventListener('click', event => {
        const words = Array.from(line.querySelectorAll('button'))
        const index = words.indexOf(word)
        const passage = doc.createElement('span')
        passage.className = 'gs-insertion'
        put(passage, replacement, new Set([...ancestors, token]))
        word.replaceWith(passage)
        if (!reduced.matches && options.duration !== 0) passage.animate([
          { opacity: .2 }, { opacity: 1 }
        ], { duration: Math.max(0, options.duration ?? 450), easing: 'ease-out' })
        reset.disabled = false
        if (!event.detail) {
          const available = line.querySelectorAll('button')
          const next = available[index] || available[0] || reset
          next.focus()
        }
      })
    }
  }
  function begin() {
    line.replaceChildren()
    put(line, options.sentence || [], new Set())
    reset.disabled = true
  }
  reset.addEventListener('click', () => {
    begin()
    const first = line.querySelector('button')
    if (first) first.focus({ preventScroll: true })
    view.scrollTop = 0
  })
  contrast.addEventListener('click', () => {
    const off = panel.classList.toggle('gs-hide')
    contrast.textContent = off ? 'Show marks' : 'Hide marks'
  })
  begin()
  return () => {
    panel.getAnimations({ subtree: true }).forEach(animation => animation.cancel())
    panel.remove()
  }
}
