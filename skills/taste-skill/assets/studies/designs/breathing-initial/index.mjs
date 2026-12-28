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
  const panel = make('div', root, 'breathing-initial')
  panel.style.setProperty('--bi-paper', options.paper || '#f3eadc')
  panel.style.setProperty('--bi-ink', options.ink || '#2b2626')
  panel.style.setProperty('--bi-accent', options.accent || '#99462a')
  const copy = make('article', panel, 'bi-copy')
  const essay = make('div', copy, 'bi-essay')
  make('h1', essay, 'bi-title', options.title || '')
  for (const paragraph of options.paragraphs || []) make('p', essay, 'bi-paragraph', paragraph)
  const stage = make('button', copy, 'bi-stage')
  stage.setAttribute('aria-label', (options.caption || 'Initial') + '. Toggle motion or use the arrow keys to advance.')
  const piece = make('span', stage, 'bi-glyph', Array.from(options.letter || 'B')[0])
  make('span', stage, 'bi-caption', options.caption || '')
  function draw(phase) {
    const progress = phase < .7 ? phase / .7 : (1 - phase) / .3
    const weight = progress * progress * (3 - 2 * progress)
    const width = Math.sin(progress * Math.PI / 2) ** 1.65
    piece.style.fontVariationSettings = "'wght' " + Math.round(160 + weight * 820) +
      ", 'wdth' " + Math.round(25 + 126 * width) + ", 'opsz' 100, 'GRAD' " + Math.round(70 * weight)
    piece.style.transform = 'scaleX(' + (.42 + width * .74) + ')'
  }
  let phase = 0.43, frame = 0, last = 0, visible = true
  let playing = options.motion !== false && !reduced.matches
  const duration = Math.max(420, options.duration || 5100)
  function tick(now) {
    if (!playing || !visible) return
    const elapsed = now - last
    if (elapsed >= 1000 / 30 - 1) {
      phase = (phase + Math.min(elapsed, 160) / duration) % 1
      draw(phase)
      last = now
    }
    frame = win.requestAnimationFrame(tick)
  }
  function sync() {
    win.cancelAnimationFrame(frame)
    stage.setAttribute('aria-pressed', String(playing))
    draw(phase)
    last = win.performance.now()
    if (playing && visible) frame = win.requestAnimationFrame(tick)
  }
  function preference() {
    playing = !reduced.matches && options.motion !== false
    sync()
  }
  stage.addEventListener('click', () => { playing = !playing; sync() })
  stage.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return
    event.preventDefault()
    playing = false
    phase = event.key === 'Home' ? 0 : (phase + (event.key === 'ArrowLeft' ? -.05 : .05) + 1) % 1
    sync()
  })
  const observer = new win.IntersectionObserver(entries => {
    visible = entries[0].isIntersecting
    sync()
  })
  observer.observe(panel)
  reduced.addEventListener('change', preference)
  sync()
  return () => {
    visible = playing = false
    observer.disconnect()
    win.cancelAnimationFrame(frame)
    reduced.removeEventListener('change', preference)
    panel.remove()
  }
}
