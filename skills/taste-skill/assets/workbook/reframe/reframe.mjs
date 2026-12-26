const instances = new WeakMap()

export function mount(root, options = {}) {
  instances.get(root)?.()
  const viewport = root.querySelector('[data-rf-viewport]')
  const page = viewport?.querySelector('[data-rf-page]')
  const readout = root.querySelector('[data-rf-readout]')
  const buttons = [...root.querySelectorAll('button[data-rf-width]')]
  const width = button => Number(button.dataset.rfWidth)
  if (!page || !buttons.length || buttons.some(b => !(width(b) > 0 && Number.isFinite(width(b))))) {
    throw new TypeError('Reframe needs a viewport, a page and positive pixel widths.')
  }

  const doc = root.ownerDocument
  const win = doc.defaultView
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (element, type, fn) => element?.addEventListener(type, fn, {signal: events.signal})
  const original = buttons.map(b => b.getAttribute('aria-pressed'))
  const savedLabel = readout?.textContent
  const savedWidth = page.style.getPropertyValue('--rf-width')
  const savedPriority = page.style.getPropertyPriority('--rf-width')
  const ordered = [...buttons].sort((a, b) => width(a) - width(b))
  const smallest = ordered[0]
  let space = viewport.clientWidth
  const bestFit = () => ordered.filter(b => width(b) <= space).pop() || smallest
  let chosen = buttons.find(b => width(b) === options.initial) ||
    buttons.find(b => b.getAttribute('aria-pressed') === 'true')
  let automatic = !chosen
  let animations = []
  const showWidth = n => {
    const label = Math.round(n) + ' px'
    if (readout && readout.textContent !== label) readout.textContent = label
  }

  function stop() {
    for (const animation of animations) {
      animation.onfinish = null
      animation.cancel()
    }
    animations = []
    page.removeAttribute('data-rf-moving')
  }

  function revealFocus() {
    if (!page.contains(doc.activeElement)) return
    const item = doc.activeElement.getBoundingClientRect()
    const frame = viewport.getBoundingClientRect()
    if (item.x < frame.x || item.right > frame.right) {
      viewport.scrollLeft += item.x - frame.x + (item.width - frame.width) / 2
    }
  }

  function measure(parts) {
    const box = page.getBoundingClientRect()
    const size = r => ({width: r.width + 'px', height: r.height + 'px'})
    const frames = parts.map(part => {
      const r = part.getBoundingClientRect()
      return {...size(r), translate: (r.x - box.x) + 'px ' + (r.y - box.y) + 'px'}
    })
    return [size(box), ...frames]
  }

  function select(button, animate) {
    const target = button === smallest && space ? Math.min(width(button), space) : width(button)
    const duration = options.duration ?? 480
    const moving = animate && !motion.matches && Number.isFinite(duration) && duration > 0 &&
      page.animate && win.CSS?.supports('translate: 0px')
    const parts = [...page.children].filter(child => child.hasAttribute('data-rf-part'))
    const before = moving && measure(parts)
    const scroll = viewport.scrollLeft
    stop()
    chosen = button
    page.style.setProperty('--rf-width', target + 'px')
    for (const b of buttons) b.setAttribute('aria-pressed', String(b === chosen))
    showWidth(moving && win.ResizeObserver ? parseFloat(before[0].width) : target)

    if (moving) {
      const after = measure(parts)
      if (before[0].width !== after[0].width) {
        const timing = {duration, easing: 'cubic-bezier(.36,0,.12,1)', fill: 'both'}
        page.setAttribute('data-rf-moving', '')
        animations = [page, ...parts].map((element, index) =>
          element.animate([before[index], after[index]], timing))
        animations[0].onfinish = () => {
          stop()
          revealFocus()
        }
        viewport.scrollLeft = scroll
        return
      }
    }
    revealFocus()
  }

  function choose(button) {
    automatic = false
    if (chosen === button) return
    select(button, true)
    options.onChange?.(width(button))
  }

  for (const [index, button] of buttons.entries()) {
    listen(button, 'mousedown', event => {
      if (event.button === 0 && page.contains(doc.activeElement)) event.preventDefault()
    })
    listen(button, 'click', () => choose(button))
    listen(button, 'keydown', event => {
      const delta = {ArrowRight: 1, ArrowLeft: -1}[event.key]
      if (!delta || event.altKey || event.ctrlKey || event.metaKey) return
      event.preventDefault()
      const next = buttons[(index + delta + buttons.length) % buttons.length]
      next.focus()
      choose(next)
    })
  }

  function resize() {
    const old = space
    space = viewport.clientWidth
    if (space === old) return
    const next = automatic ? bestFit() : chosen
    if (next !== chosen || (next === smallest && Math.min(space, old) < width(next))) {
      select(next, false)
    }
  }

  select(chosen || bestFit(), false)
  const observer = win.ResizeObserver && new win.ResizeObserver(entries => {
    for (const entry of entries) if (entry.target === page) showWidth(entry.contentRect.width)
    resize()
  })
  if (observer) {
    observer.observe(viewport)
    if (readout) observer.observe(page)
  } else listen(win, 'resize', resize)
  listen(motion, 'change', stop)
  listen(doc.fonts, 'loadingdone', stop)

  function cleanup() {
    if (instances.get(root) !== cleanup) return
    instances.delete(root)
    events.abort()
    observer?.disconnect()
    stop()
    page.style.setProperty('--rf-width', savedWidth, savedPriority)
    buttons.forEach((b, i) => original[i] == null
      ? b.removeAttribute('aria-pressed')
      : b.setAttribute('aria-pressed', original[i]))
    if (readout) readout.textContent = savedLabel
  }
  instances.set(root, cleanup)
  return cleanup
}
