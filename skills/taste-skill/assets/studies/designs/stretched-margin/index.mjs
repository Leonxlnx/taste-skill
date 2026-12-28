export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = n => Math.min(1, Math.max(0, n))
  function make(tag, host, name, value) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (value != null) node.textContent = value
    host.append(node)
    return node
  }
  const panel = make('div', root, 'stretched-margin')
  panel.style.setProperty('--stm-paper', options.paper || '#e6dcfc')
  panel.style.setProperty('--stm-ink', options.ink || '#312859')
  const copy = options.text || 'The tide has pulled back so far that we can see the old road.'
  const view = make('div', panel, 'stm-view')
  view.tabIndex = 0
  view.setAttribute('role', 'region')
  view.setAttribute('aria-label', 'Scrolling passage')
  const space = make('div', view, 'stm-space')
  const stage = make('div', space, 'stm-stage')
  stage.setAttribute('aria-hidden', 'true')
  make('p', view, 'stm-reader', copy)
  const words = copy.trim().split(/\s+/)
  const pen = doc.createElement('canvas').getContext('2d')
  const strength = clamp((options.stretch ?? 2.8) / 5) * 5
  let rows = [], live = true, frame = 0, height = 0, step = 0, start = 0
  function layout() {
    if (!live || !view.clientWidth) return
    const width = view.clientWidth
    const previous = view.scrollTop / Math.max(1, view.scrollHeight - view.clientHeight)
    height = view.clientHeight
    const font = Math.max(13, Math.min(height * .113, width * (width < 620 ? .091 : .062)))
    step = font * 1.14
    stage.style.fontSize = font + 'px'
    stage.style.height = height + 'px'
    pen.font = '650 ' + font + 'px "Bricolage Grotesque",sans-serif'
    const limit = width * .925
    const lines = []
    let current = ''
    for (const word of words) {
      const proposed = current ? current + ' ' + word : word
      if (current && pen.measureText(proposed).width > limit) {
        lines.push(current)
        current = word
      } else current = proposed
    }
    if (current) lines.push(current)
    stage.replaceChildren()
    rows = lines.map(line => {
      const el = make('div', stage, 'stm-line', line + ' ')
      const advance = Math.max(1, pen.measureText(line).width)
      return { el, fit: Math.min(1, limit / advance) }
    })
    const block = rows.length * step
    start = Math.max((height - block) / 2, height * .145)
    const travel = Math.max(0, block + 2 * start - height)
    space.style.height = height + travel + 'px'
    view.scrollTop = previous * travel
    paint()
  }
  function paint() {
    if (!live || !height) return
    const offset = start - view.scrollTop
    // Project the upper and lower baselines separately to keep stretched rows apart.
    function project(y) {
      const d = y - height / 2
      const amount = Math.max(0, Math.abs(d) / height - .12) / .27
      return reduced.matches ? y : y + Math.sign(d) * height * .27 * strength * amount ** 4 / 4
    }
    rows.forEach(({ el, fit }, i) => {
      const y = offset + step * i
      const top = project(y), bottom = project(y + step)
      const offscreen = bottom < 0 || top > height
      el.style.visibility = offscreen ? 'hidden' : 'visible'
      if (!offscreen) el.style.transform = 'translateY(' + top + 'px) scale(' + fit + ',' + (bottom - top) / step + ')'
    })
  }
  function onScroll() {
    if (!frame) frame = win.requestAnimationFrame(() => { frame = 0; paint() })
  }
  const resize = new win.ResizeObserver(layout)
  resize.observe(view)
  view.addEventListener('scroll', onScroll, { passive: true })
  reduced.addEventListener('change', paint)
  doc.fonts.load('650 100px "Bricolage Grotesque"', copy.slice(0, 100)).then(layout, layout)
  layout()
  return () => {
    live = false
    resize.disconnect()
    win.cancelAnimationFrame(frame)
    reduced.removeEventListener('change', paint)
    panel.remove()
  }
}
