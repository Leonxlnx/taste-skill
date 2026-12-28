const mounts = new WeakMap()

/** Keep the illustration, selector and its caption on the same subject. */
export function mount(root, options = {}) {
  const all = selector => [...root.querySelectorAll(selector)]
    .filter(node => node.closest('[data-wb-isolate]') === root)
  const buttons = all('button[data-isolate-pick]')
  const keys = buttons.map(button => button.dataset.isolatePick)
  if (!keys.includes('') || new Set(keys).size !== keys.length) {
    throw new Error('Provide unique subjects and one empty overview key.')
  }
  mounts.get(root)?.()

  const layers = all('[data-isolate-layer]')
  const details = all('[data-isolate-detail]')
  const notes = all('[data-isolate-note]')
  const restore = []
  function remember(nodes, attr) {
    for (const node of nodes) {
      const value = node.getAttribute(attr)
      restore.push(() => {
        if (value === null) node.removeAttribute(attr)
        else node.setAttribute(attr, value)
      })
    }
  }
  remember([root], 'data-isolate-view')
  remember(buttons, 'aria-pressed')
  remember(layers, 'data-isolate-dim')
  remember(details, 'data-isolate-shown')
  remember(notes, 'hidden')

  let current
  function select(key) {
    if (key === current) return
    const initial = current === undefined
    current = key
    root.dataset.isolateView = key
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(keys[i] === key)))
    for (const layer of layers) {
      layer.toggleAttribute('data-isolate-dim', key !== '' && layer.dataset.isolateLayer !== key)
    }
    for (const detail of details) {
      detail.toggleAttribute('data-isolate-shown', detail.dataset.isolateDetail === key)
    }
    for (const note of notes) note.hidden = note.dataset.isolateNote !== key
    if (!initial) options.onChange?.(key)
  }

  function choose(event) {
    const key = event.currentTarget.dataset.isolatePick
    select(key === current ? '' : key)
  }
  function navigate(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const i = buttons.indexOf(event.currentTarget)
    const n = buttons.length
    const rtl = root.ownerDocument.defaultView.getComputedStyle(root).direction === 'rtl'
    let index
    switch (event.key) {
      case 'ArrowRight': index = (i + (rtl ? n - 1 : 1)) % n; break
      case 'ArrowLeft': index = (i + (rtl ? 1 : n - 1)) % n; break
      case 'Home': index = 0; break
      case 'End': index = n - 1; break
      case 'Escape': index = keys.indexOf(''); break
      default: return
    }
    event.preventDefault()
    buttons[index].focus()
    select(keys[index])
  }
  const pressed = buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true')
  select(keys.includes(options.initial) ? options.initial : keys[pressed] ?? '')
  for (const button of buttons) {
    button.addEventListener('click', choose)
    button.addEventListener('keydown', navigate)
  }
  const cleanup = () => {
    if (mounts.get(root) !== cleanup) return
    mounts.delete(root)
    for (const button of buttons) {
      button.removeEventListener('click', choose)
      button.removeEventListener('keydown', navigate)
    }
    for (const reset of restore) reset()
  }
  mounts.set(root, cleanup)
  return cleanup
}
