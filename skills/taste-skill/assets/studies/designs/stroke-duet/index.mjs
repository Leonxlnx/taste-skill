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
  const panel = make('div', root, 'stroke-duet')
  panel.style.setProperty('--sdt-paper', options.paper || '#481c2b')
  panel.style.setProperty('--sdt-ink', options.ink || '#fed6b2')
  panel.style.setProperty('--sdt-accent', options.accent || '#f47262')
  const word = Array.from((options.pair || 'NO').replace(/\s/g, '').toUpperCase()).slice(0, 2)
  if (word.length < 2) word.push('O')
  if (word.length < 2) word.unshift('N')
  const stage = make('button', panel, 'sdt-stage')
  stage.setAttribute('aria-label', word.join('') + '. Toggle motion and use the arrow keys to step through the exchange.')
  const face = make('span', stage, 'sdt-face')
  const letters = word.map(ch => {
    const cell = make('span', face, 'sdt-cell')
    return make('span', cell, 'sdt-letter', ch)
  })
  // Keep the side bearings steady as weight changes the letters' natural widths.
  function draw(phase) {
    const cycle = .5 + Math.cos(phase * 2 * Math.PI) * .5
    const weight = cycle * cycle * (3 - 2 * cycle)
    letters.forEach((letter, i) => {
      letter.style.fontWeight = String(Math.round(100 + (i ? 1 - weight : weight) * 900))
    })
    const extent = face.clientWidth * .505
    const sizes = letters.map(letter => Math.max(1, letter.offsetWidth))
    letters.forEach((letter, i) => { letter.style.transform = 'scaleX(' + extent / sizes[i] + ')' })
  }
  let live = true
  const resize = new win.ResizeObserver(() => { if (live) draw(phase) })
  resize.observe(face)
  doc.fonts.load('900 120px "Roboto Flex"', word.join('')).then(() => { if (live) draw(phase) }, () => {})
  let phase = 0.94, frame = 0, last = 0, visible = true
  let playing = options.motion !== false && !reduced.matches
  const duration = Math.max(420, options.duration || 3500)
  function tick(now) {
    if (!playing || !visible) return
    const elapsed = now - last
    if (elapsed >= 1000 / 26 - 1) {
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
    live = visible = playing = false
    resize.disconnect()
    observer.disconnect()
    win.cancelAnimationFrame(frame)
    reduced.removeEventListener('change', preference)
    panel.remove()
  }
}
