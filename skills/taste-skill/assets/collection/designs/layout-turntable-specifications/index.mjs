import { mount as mountTurntable } from '../turntable-with-fixed-macro-views/index.mjs'

export function mount(root, options) {
  const { turntable } = options
  const count = Math.min(96, turntable.items.length)
  if (!count || !options.views.length) return () => {}
  const views = options.views.map(view => ({
    ...view, frame: Math.max(1, Math.min(count, Math.round(view.frame) || 1))
  }))
  const doc = root.ownerDocument
  const win = doc.defaultView
  const events = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const el = (parent, tag, cls, text) => {
    const node = doc.createElement(tag)
    node.className = 'l11-' + cls
    if (text !== undefined) node.textContent = text
    parent.append(node)
    return node
  }
  const button = (parent, cls, label) => {
    const node = el(parent, 'button', cls)
    node.type = 'button'
    node.setAttribute('aria-label', label)
    return node
  }

  const section = el(root, 'section', 'frame')
  section.setAttribute('aria-label', options.sectionLabel)
  for (const [name, value] of Object.entries({
    font: options.font, paper: options.paper, ink: options.ink,
    muted: options.muted, rule: options.rule, accent: options.accent,
    sweep: turntable.colors[0] || options.paper, scale: options.headingScale,
    motion: (turntable.duration * .32) + 's',
    weight: options.headingWeight, tracking: options.tracking + 'em',
    casing: options.uppercase ? 'uppercase' : 'none'
  })) section.style.setProperty('--l11-' + name, value)

  const shell = el(section, 'div', 'shell')
  const body = el(shell, 'div', 'body')
  const heading = el(body, 'header', 'heading')
  el(heading, 'p', 'product', options.product)
  const title = el(heading, 'h2', 'title')
  title.setAttribute('aria-live', 'polite')
  const stage = el(body, 'div', 'stage')
  const spin = el(stage, 'div', 'spin')
  const widget = el(spin, 'div', 'widget')
  const detail = el(stage, 'div', 'detail')
  const image = el(detail, 'img', 'detail-photo')
  detail.hidden = true
  const inspect = button(stage, 'inspect', options.inspectLabel)
  el(inspect, 'span', 'lens').setAttribute('aria-hidden', 'true')
  const action = el(inspect, 'span', 'action', options.inspectLabel)
  const table = el(body, 'dl', 'facts')

  const nav = el(shell, 'div', 'nav')
  nav.setAttribute('role', 'group')
  nav.setAttribute('aria-label', options.viewLabel)
  const prev = button(nav, 'prev', options.previousLabel)
  const marks = el(nav, 'div', 'marks')
  const stops = views.map((view, index) => {
    const stop = button(marks, 'stop', view.title)
    stop.title = view.title
    listen(stop, 'click', () => select(index))
    return stop
  })
  const next = button(nav, 'next', options.nextLabel)
  nav.hidden = views.length < 2

  let current = Math.max(0, Math.min(views.length - 1, Math.round(options.start) || 0))
  let frame = views[current].frame
  const details = views.filter(view => view.detail).map(view => ({
    ...view.detail, frame: view.frame
  }))
  // The child reverts to built-in details when the array is empty.
  if (!details.length) details.push({ ...turntable.items[frame - 1], frame })
  const unmount = mountTurntable(widget, {
    ...turntable, first: frame, details, paper: options.paper, ink: options.ink,
    auto: false, speed: 0, showLabels: false
  })
  const slider = widget.querySelector('[role=slider]')

  function alignCamera() {
    const shift = turntable.items[frame - 1].offsetX || 0
    stage.style.setProperty('--l11-shift', shift * 100 + '%')
  }
  alignCamera()

  function reveal(node) {
    if (motion.matches) return
    node.getAnimations().forEach(animation => animation.cancel())
    node.animate(
      [{ opacity: 0.25, translate: '0 4px' }, { opacity: 1, translate: '0 0' }],
      { duration: 230, easing: 'cubic-bezier(.15,.55,.3,1)' }
    )
  }
  function describe(index, initial = false) {
    const view = views[index]
    current = index
    title.textContent = view.title
    table.replaceChildren()
    for (const row of view.rows) {
      const pair = el(table, 'div', 'pair')
      el(pair, 'dt', 'name', row.name)
      el(pair, 'dd', 'value', row.value)
    }
    stops.forEach((stop, i) => {
      if (i === index) stop.setAttribute('aria-current', 'true')
      else stop.removeAttribute('aria-current')
    })
    inspect.hidden = !view.detail
    if (!initial) {
      reveal(title)
      reveal(table)
      options.onView?.(view, index)
    }
  }

  function magnify(active) {
    const view = views[current]
    const crop = view.detail
    if (active && !crop) return
    if (active) {
      image.alt = crop.name
      image.style.width = 100 / crop.width + '%'
      image.style.transform = 'translate(' + (-100 * crop.x) + '%, ' + (-100 * crop.y) + '%)'
      image.src = crop.src
    }
    spin.inert = active
    detail.hidden = !active
    inspect.setAttribute('aria-expanded', String(active))
    const label = active ? options.returnLabel : options.inspectLabel
    inspect.setAttribute('aria-label', label)
    action.textContent = label
    if (active) reveal(detail)
    options.onInspect?.(view, active)
  }
  inspect.setAttribute('aria-expanded', 'false')
  listen(inspect, 'click', () => magnify(detail.hidden))
  listen(image, 'error', () => { if (!detail.hidden) magnify(false) })
  listen(section, 'keydown', event => {
    if (event.key === 'Escape' && !detail.hidden) {
      event.preventDefault()
      magnify(false)
      inspect.focus({ preventScroll: true })
    }
  })

  // Mark the closest feature while the turntable handles free drag and single steps.
  const distance = (from, to) => {
    const delta = to - from
    return turntable.wrap && Math.abs(delta) > count / 2
      ? delta - Math.sign(delta) * count : delta
  }
  const observer = new win.MutationObserver(() => {
    const value = Number(slider.getAttribute('aria-valuenow'))
    if (value === frame) return
    frame = value
    alignCamera()
    const nearest = views.reduce((best, view, index) =>
      Math.abs(distance(frame, view.frame)) < Math.abs(distance(frame, views[best].frame))
        ? index : best, current)
    if (nearest !== current) describe(nearest)
    options.onRotate?.(frame)
  })
  observer.observe(slider, { attributes: true, attributeFilter: ['aria-valuenow'] })

  // Use the child's own keyboard steps so jumps share its easing and wrap behavior.
  function select(index) {
    if (!detail.hidden) magnify(false)
    index = (index + views.length) % views.length
    const delta = distance(Number(slider.getAttribute('aria-valuenow')), views[index].frame)
    const key = delta < 0 ? 'ArrowLeft' : 'ArrowRight'
    for (let i = 0; i < Math.abs(delta); i++) {
      slider.dispatchEvent(new win.KeyboardEvent('keydown', { key, cancelable: true }))
    }
    if (index !== current) describe(index)
  }
  listen(prev, 'click', () => select(current - 1))
  listen(next, 'click', () => select(current + 1))
  listen(nav, 'keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const target = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: views.length - 1 }
    if (!Object.hasOwn(target, event.key)) return
    event.preventDefault()
    select(target[event.key])
    if (marks.contains(event.target)) stops[current].focus({ preventScroll: true })
  })
  describe(current, true)
  return () => {
    events.abort()
    observer.disconnect()
    unmount()
    section.remove()
  }
}
