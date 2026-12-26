const mounted = new WeakMap()

export function mount(root, options = {}) {
  mounted.get(root)?.()

  const find = value => typeof value === 'string' ? root.querySelector(value) : value
  const all = selector => [...root.querySelectorAll(selector)]
  const controls = all('button[data-revision]')
  const panels = all('[data-revision-when]')
  const action = button => button.dataset.revision
  const buttonFor = name => controls.find(button => action(button) === name)
  const versions = ['original', 'suggestion']
  const choices = versions.map(buttonFor)
  const pairs = Array.from(options.pairs ?? all('[data-revision-slot]'), entry =>
    Array.isArray(entry) ? entry.map(find) : [...find(entry).children]
  )
  const slots = new Set()
  for (const pair of pairs) {
    const [a, b] = pair
    const slot = a?.parentElement
    if (!slot || pair.length !== 2 || !root.contains(slot) || slot.children.length !== 2 ||
        slot.firstElementChild !== a || slot.lastElementChild !== b || slots.has(slot)) {
      throw new TypeError('Give each revision its own wrapper with original and suggestion in order.')
    }
    slots.add(slot)
  }
  if (!pairs.length || !choices.every(Boolean)) throw new TypeError('Missing revision or version buttons.')

  // Restore only the attributes this instance owns, including author-provided ARIA.
  const saved = new Map()
  function set(node, key, value) {
    if (!saved.has(node)) saved.set(node, new Map())
    const values = saved.get(node)
    if (!values.has(key)) values.set(key, node.getAttribute(key))
    if (value == null) node.removeAttribute(key)
    else node.setAttribute(key, value)
  }
  const hide = (node, hidden) => {
    set(node, 'inert', hidden ? '' : null)
    set(node, 'aria-hidden', hidden ? 'true' : null)
  }

  let state = 'review'
  let preview = options.initial === 'original' ? 'original' : 'suggestion'
  let alive = true
  set(root, 'data-wb-revision', '')
  for (const slot of slots) set(slot, 'data-revision-slot', '')

  function paint(moveFocus = false) {
    const view = state === 'review' ? preview : state === 'accepted' ? 'suggestion' : 'original'
    set(root, 'data-revision-view', view)
    set(root, 'data-revision-state', state)
    for (const [i, button] of choices.entries()) {
      set(button, 'aria-pressed', String(view === versions[i]))
    }
    for (const [a, b] of pairs) {
      hide(a, view !== 'original')
      hide(b, view !== 'suggestion')
    }
    // Reveal the destination before concealing the button that received input.
    const shown = panel => [state, state === 'review' ? '' : 'resolved'].includes(panel.dataset.revisionWhen)
    for (const panel of panels) if (shown(panel)) hide(panel, false)
    if (moveFocus) {
      const next = state === 'review' ? preview : 'undo'
      controls.find(b => action(b) === next && !b.closest('[inert]'))?.focus({ preventScroll: true })
    }
    for (const panel of panels) if (!shown(panel)) hide(panel, true)
    return { state, view }
  }

  function change(name) {
    if (!alive) return
    const resolving = name === 'accept' || name === 'reject'
    if (state !== 'review') {
      if (name !== 'undo') return
      state = 'review'
    } else if (resolving) {
      state = name === 'accept' ? 'accepted' : 'rejected'
    } else if (versions.includes(name) && preview !== name) {
      preview = name
    } else return
    const result = paint(resolving || name === 'undo')
    options.onChange?.(result)
  }

  const click = event => change(action(event.currentTarget))
  function key(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || state !== 'review') return
    const rtl = root.ownerDocument.defaultView.getComputedStyle(event.currentTarget).direction === 'rtl'
    const i = { ArrowRight: +!rtl, ArrowLeft: +rtl, Home: 0, End: 1 }[event.key]
    if (i !== 0 && i !== 1) return
    event.preventDefault()
    choices[i].focus({ preventScroll: true })
    change(versions[i])
  }

  paint()
  for (const button of controls) button.addEventListener('click', click)
  for (const button of choices) button.addEventListener('keydown', key)
  function cleanup() {
    if (!alive) return
    alive = false
    mounted.delete(root)
    for (const button of controls) button.removeEventListener('click', click)
    for (const button of choices) button.removeEventListener('keydown', key)
    for (const [node, values] of saved) {
      for (const [key, value] of values) {
        if (value == null) node.removeAttribute(key)
        else node.setAttribute(key, value)
      }
    }
    saved.clear()
  }
  mounted.set(root, cleanup)
  return cleanup
}
