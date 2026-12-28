const mounts = new WeakMap()

/** Each runner receives the same input value, its panel and the mount signal. */
export function mount(root, options = {}) {
  const { run, selected = 0, onChoose } = options
  const input = root.querySelector('[data-input]')
  const compare = root.querySelector('[data-compare]')
  const panels = [...root.querySelectorAll('[data-output]')]
  const picks = panels.map(p => p.querySelector('[data-choose]'))
  if (!input || !compare || panels.length !== 2 || picks.some(p => !p) ||
      ![0, 1].includes(selected) || ![0, 1].every(i => typeof run?.[i] === 'function')) {
    throw new TypeError('Expected an input, a compare button and two runnable outputs with choose buttons.')
  }
  mounts.get(root)?.()

  const controller = new AbortController()
  const { signal } = controller
  const undo = []
  function remember(el, ...names) {
    for (const name of names) {
      const was = el.getAttribute(name)
      undo.push(() => was === null ? el.removeAttribute(name) : el.setAttribute(name, was))
    }
  }
  remember(root, 'data-mode')
  remember(compare, 'aria-expanded')
  panels.forEach(p => remember(p, 'inert', 'aria-hidden', 'data-active'))
  picks.forEach(p => remember(p, 'hidden'))

  let current = selected
  let forked = selected === 1
  let open = false
  function render() {
    const value = input.value
    run[0](value, panels[0], signal)
    if (forked && !signal.aborted) run[1](value, panels[1], signal)
  }
  function display() {
    root.dataset.mode = open ? 'compare' : forked ? 'single' : 'initial'
    compare.setAttribute('aria-expanded', String(open))
    panels.forEach((p, i) => {
      p.toggleAttribute('data-active', current === i)
      p.inert = !open && current !== i
      p.setAttribute('aria-hidden', String(p.inert))
      picks[i].hidden = !open
    })
  }
  function close(i) {
    if (!open) return
    compare.focus({ preventScroll: true })
    open = false
    const chosen = i !== undefined
    if (chosen) current = i
    display()
    if (chosen) onChoose?.(i, panels[i], input.value)
  }
  function toggle() {
    if (open) return close()
    const first = !forked
    open = forked = true
    display()
    if (first) {
      try {
        render()
      } catch (error) {
        open = forked = false
        display()
        throw error
      }
    }
  }
  function cleanup() {
    if (signal.aborted) return
    controller.abort()
    mounts.delete(root)
    undo.forEach(fn => fn())
  }
  mounts.set(root, cleanup)
  input.addEventListener('input', render, { signal })
  compare.addEventListener('click', toggle, { signal })
  picks.forEach((button, i) => button.addEventListener('click', () => close(i), { signal }))
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape' && open && !e.defaultPrevented && !e.isComposing) {
      e.preventDefault()
      close()
    }
  }, { signal })
  try {
    display()
    render()
  } catch (error) {
    cleanup()
    throw error
  }
  return cleanup
}
