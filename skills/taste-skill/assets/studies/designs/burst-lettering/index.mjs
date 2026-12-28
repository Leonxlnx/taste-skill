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
  const panel = make('div', root, 'burst-lettering')
  panel.style.setProperty('--blg-paper', options.paper || '#163643')
  panel.style.setProperty('--blg-ink', options.ink || '#fef0b9')
  panel.style.setProperty('--blg-burst', options.burst || '#e85736')
  panel.style.setProperty('--blg-edge', options.edge || '#ffa74b')
  const stage = make('button', panel, 'blg-stage')
  const word = options.word || 'Hurrah!'
  stage.setAttribute('aria-label', word + '. Toggle motion or use the arrow keys to step through the burst.')
  const shape = make('span', stage, 'blg-shape')
  const edge = make('span', shape, 'blg-edge')
  const face = make('span', shape, 'blg-face')
  const label = make('span', shape, 'blg-label')
  const letters = Array.from(word, ch => make('span', label, 'blg-glyph', ch))
  label.style.setProperty('--blg-count', String(Math.max(4, letters.length)))
  const points = Math.max(9, Math.min(42, Math.round(options.points || 19)))
  function draw(phase) {
    const turn = phase * Math.PI * 2
    const polygon = []
    for (let i = 0; i < points * 2; i++) {
      const t = Math.PI * i / points
      const angle = t + .037 * Math.sin(turn + t * 7)
      const reach = i % 2 ? .77 + .022 * Math.sin(turn + t * 3) : .93 + .07 * Math.cos(turn * 2 + t * 5)
      const x = 50 + 50 * Math.cos(angle) * reach
      const y = 50 + 50 * Math.sin(angle) * reach
      polygon.push(x.toFixed(2) + '% ' + y.toFixed(2) + '%')
    }
    edge.style.clipPath = face.style.clipPath = 'polygon(' + polygon.join(',') + ')'
    const lift = Math.sin(turn * 2)
    edge.style.transform = 'translate(1.25%, ' + (2.5 + lift * .86) + '%)'
    letters.forEach((letter, i) => {
      const t = turn + i * .74
      const morph = 22.5 + 22.5 * Math.sin(t)
      const shadow = 50 + 48 * Math.cos(t * 2)
      letter.style.fontVariationSettings = "'MORF' " + morph.toFixed(1) + ", 'SHLN' " + shadow.toFixed(1)
      letter.style.transform = 'translateY(' + (Math.cos(t) * .045) + 'em) rotate(' + Math.sin(t) * 3.2 + 'deg)'
    })
  }
  let phase = 0.15, frame = 0, last = 0, visible = true
  let playing = options.motion !== false && !reduced.matches
  const duration = Math.max(420, options.duration || 2800)
  function tick(now) {
    if (!playing || !visible) return
    const elapsed = now - last
    if (elapsed >= 1000 / 28 - 1) {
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
