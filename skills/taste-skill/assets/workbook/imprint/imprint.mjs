const instances = new WeakMap()

export function mount(root, options = {}) {
  instances.get(root)?.()
  const trigger = root.querySelector('[data-imprint-trigger]')
  const menu = root.querySelector('[data-imprint-panel]')
  if (!trigger || !menu) throw new TypeError('Imprint needs a trigger and a panel')

  const doc = root.ownerDocument
  const events = new doc.defaultView.AbortController()
  const initial = trigger.getAttribute('aria-expanded')
  const label = trigger.getAttribute('aria-label')
  const inert = menu.inert
  const restore = []
  const listen = (element, type, fn, capture = false) =>
    element.addEventListener(type, fn, { capture, signal: events.signal })

  // An authored SVG per glyph works too. Keep those nodes intact.
  for (const word of trigger.querySelectorAll('.imprint-words > *')) {
    if (word.childElementCount) continue
    const original = [...word.childNodes]
    const text = word.textContent.trim()
    const letters = typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter().segment(text), part => part.segment)
      : Array.from(text)
    word.replaceChildren(...letters.map(letter => {
      const span = doc.createElement('span')
      span.textContent = letter
      return span
    }))
    restore.push(() => word.replaceChildren(...original))
  }

  let open = initial === 'true'
  function render() {
    trigger.setAttribute('aria-expanded', String(open))
    if (label && trigger.dataset.imprintClose) {
      trigger.setAttribute('aria-label', open ? trigger.dataset.imprintClose : label)
    }
    menu.inert = !open
  }
  function change(next, returnFocus = false) {
    if (open === next) return
    open = next
    if (returnFocus) trigger.focus({ preventScroll: true })
    render()
    options.onChange?.(open)
  }
  function outside(event) {
    if (open && !event.composedPath().includes(root)) change(false)
  }
  function disarm() {
    trigger.removeAttribute('data-imprint-hover')
  }

  render()
  root.setAttribute('data-imprint-ready', '')
  listen(trigger, 'pointerenter', event => {
    if (event.pointerType !== 'touch') trigger.setAttribute('data-imprint-hover', '')
  })
  listen(trigger, 'pointerleave', disarm)
  listen(trigger, 'pointercancel', disarm)
  listen(trigger, 'click', () => change(!open))
  listen(menu, 'click', event => {
    if (event.target.closest('a[href]') && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      change(false, true)
    }
  })
  listen(doc, 'pointerdown', outside, true)
  listen(doc, 'focusin', outside, true)
  listen(doc, 'keydown', event => {
    if (open && event.key === 'Escape' && !event.defaultPrevented) {
      event.preventDefault()
      change(false, true)
    }
  })

  function cleanup() {
    if (instances.get(root) !== cleanup) return
    instances.delete(root)
    events.abort()
    root.removeAttribute('data-imprint-ready')
    disarm()
    menu.inert = inert
    if (initial == null) trigger.removeAttribute('aria-expanded')
    else trigger.setAttribute('aria-expanded', initial)
    if (label) trigger.setAttribute('aria-label', label)
    for (const reset of restore) reset()
  }
  instances.set(root, cleanup)
  return cleanup
}
