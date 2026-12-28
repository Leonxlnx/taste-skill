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
  const panel = make('div', root, 'scene-lines')
  panel.style.setProperty('--sl-paper', options.paper || '#f9f4e7')
  panel.style.setProperty('--sl-ink', options.ink || '#28251f')
  panel.style.setProperty('--sl-accent', options.accent || '#663775')
  panel.style.setProperty('--sl-marker', options.marker || '#f2d293')
  const view = make('article', panel, 'sl-view')
  view.tabIndex = 0
  const scenes = options.scenes || []
  const bar = make('form', view, 'sl-bar')
  make('h1', bar, 'sl-title', options.title || '')
  const select = make('select', bar, 'sl-scenes')
  select.setAttribute('aria-label', 'Scene')
  const label = make('label', bar, 'sl-label', 'Line')
  const input = make('input', label, 'sl-field')
  input.type = 'number'
  input.min = '1'
  input.required = true
  const go = make('button', bar, 'sl-submit', 'Go')
  go.type = 'submit'
  const columns = make('div', view, 'sl-columns')
  const contents = make('nav', columns, 'sl-index')
  contents.setAttribute('aria-label', 'Scenes')
  const page = make('section', columns, 'sl-page')
  const links = scenes.map((scene, i) => {
    make('option', select, 'sl-option', scene.name).value = String(i)
    const link = make('button', contents, 'sl-link')
    make('strong', link, 'sl-name', scene.name)
    make('span', link, 'sl-summary', scene.summary)
    link.addEventListener('click', () => open(i))
    return link
  })
  let lines = [], frame = 0
  function stop() { win.cancelAnimationFrame(frame) }
  function open(i) {
    stop()
    page.replaceChildren()
    const scene = scenes[i]
    if (!scene) return
    select.selectedIndex = i
    links.forEach((link, n) => link.setAttribute('aria-pressed', String(n === i)))
    make('h2', page, 'sl-heading', scene.name)
    lines = scene.lines.map((line, n) => {
      const row = make('div', page, 'sl-line')
      make('span', row, 'sl-speaker', line.speaker)
      make('span', row, 'sl-number', n + 1)
      make('p', row, 'sl-speech', line.line)
      return row
    })
    input.value = '1'
    input.max = String(lines.length)
    input.disabled = go.disabled = !lines.length
    view.scrollTop = 0
  }
  function locate(event) {
    event.preventDefault()
    const row = lines[input.valueAsNumber - 1]
    if (!row) return
    stop()
    lines.forEach(el => el.classList.toggle('sl-current', el === row))
    const start = win.performance.now()
    const origin = view.scrollTop
    const delta = row.getBoundingClientRect().top - bar.getBoundingClientRect().bottom - 14
    if (reduced.matches || options.duration === 0) { view.scrollTop += delta; return }
    const duration = Math.max(100, options.duration || 410)
    function tick(now) {
      const t = clamp((now - start) / duration)
      view.scrollTop = origin + delta * (1 - (1 - t) ** 3)
      if (t < 1) frame = win.requestAnimationFrame(tick)
    }
    frame = win.requestAnimationFrame(tick)
  }
  bar.addEventListener('submit', locate)
  select.addEventListener('change', () => open(select.selectedIndex))
  view.addEventListener('wheel', stop, { passive: true })
  view.addEventListener('pointerdown', stop)
  view.addEventListener('keydown', stop)
  reduced.addEventListener('change', stop)
  open(0)
  return () => {
    stop()
    reduced.removeEventListener('change', stop)
    panel.remove()
  }
}
