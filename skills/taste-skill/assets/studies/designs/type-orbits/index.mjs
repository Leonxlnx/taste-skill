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
  const panel = make('div', root, 'type-orbits')
  panel.style.setProperty('--tor-paper', options.paper || '#092a32')
  panel.style.setProperty('--tor-ink', options.ink || '#f6efd8')
  const defaults = ['LOW TIDE', 'QUIET WATER', 'SOUND THE DEPTHS', 'FOLLOW THE COAST',
    'PAST THE BREAKWATER', 'STEER FOR THE CHANNEL LIGHTS']
  const phrases = (options.phrases?.length ? options.phrases : defaults).slice(0, 9)
  const stage = make('button', panel, 'tor-stage')
  stage.setAttribute('aria-label', phrases.join('. ') + '. Toggle rotation or use the arrow keys to step.')
  const disc = make('span', stage, 'tor-disc')
  disc.setAttribute('aria-hidden', 'true')
  make('span', disc, 'tor-center', Array.from(options.center || 'N')[0])
  const pen = doc.createElement('canvas').getContext('2d')
  const rings = phrases.map((text, i) => {
    const ring = make('span', disc, 'tor-ring')
    ring.style.color = options.colors?.[i] || options.ink || '#f6efd8'
    return ring
  })
  let live = true
  function typeset() {
    if (!live) return
    pen.font = '700 100px "Space Grotesk",sans-serif'
    const step = 42 / phrases.length
    rings.forEach((ring, i) => {
      ring.replaceChildren()
      const radius = 6 + step * (i + .5)
      const perimeter = Math.PI * radius * 2
      const letters = Array.from((phrases[i]?.trim() || 'TIDE').toUpperCase()).slice(0, 88)
      letters.push(' ', '·', ' ')
      const widths = letters.map(ch => pen.measureText(ch).width / 100 + .015)
      const advance = widths.reduce((a, b) => a + b, 0)
      const copies = Math.max(1, Math.round(perimeter / (advance * step * 1.18)))
      const size = Math.min(step * 1.2, perimeter / (advance * copies))
      ring.style.fontSize = size + 'cqw'
      let cursor = 0
      for (let j = 0; j < copies; j++) letters.forEach((ch, index) => {
        const arc = 360 * widths[index] / (advance * copies)
        if (ch !== ' ') {
          const glyph = make('span', ring, 'tor-glyph', ch)
          glyph.style.transform = 'rotate(' + (cursor + arc / 2) + 'deg) translateY(' + -radius + 'cqw)'
        }
        cursor += arc
      })
    })
  }
  doc.fonts.load('700 100px "Space Grotesk"', phrases.join(' ')).then(typeset, typeset)
  function draw(phase) {
    rings.forEach((ring, i) => {
      const speed = (rings.length - i) * (i % 2 ? 1 : -1)
      ring.style.transform = 'rotate(' + (phase * speed * 360 + i * 36) + 'deg)'
    })
  }
  let phase = 0.19, frame = 0, last = 0, visible = true
  let playing = options.motion !== false && !reduced.matches
  const duration = Math.max(420, options.duration || 41000)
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
    live = visible = playing = false
    observer.disconnect()
    win.cancelAnimationFrame(frame)
    reduced.removeEventListener('change', preference)
    panel.remove()
  }
}
