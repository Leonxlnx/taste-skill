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
  const panel = make('div', root, 'written-passage')
  panel.style.setProperty('--wp-paper', options.paper || '#e0ebed')
  panel.style.setProperty('--wp-ink', options.ink || '#20406a')
  const stage = make('button', panel, 'wp-stage')
  const fiber = make('canvas', stage, 'wp-sheet')
  fiber.setAttribute('aria-hidden', 'true')
  const context = fiber.getContext('2d')
  fiber.width = 1240
  fiber.height = 930
  let seed = 629
  function random() {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < 24500; i++) {
    const x = random() * fiber.width, y = random() * fiber.height
    const l = Math.pow(random(), 3) * 29
    const angle = random() * Math.PI * 2
    context.strokeStyle = i % 4 ? '#ffffff' : (options.ink || '#20406a')
    context.globalAlpha = i % 4 ? .17 : .042
    context.lineWidth = .4 + random() * .75
    context.beginPath()
    context.moveTo(x, y)
    context.quadraticCurveTo(x + l * .4 * Math.cos(angle + .18), y + l * .4 * Math.sin(angle + .18),
      x + l * Math.cos(angle), y + l * Math.sin(angle))
    context.stroke()
  }
  const sheet = make('span', stage, 'wp-copy')
  const head = make('span', sheet, 'wp-head')
  const lines = options.headline || []
  const letters = []
  for (const text of lines) {
    const row = make('span', head, 'wp-row')
    for (const ch of Array.from(text)) {
      const node = make('span', row, 'wp-letter', ch)
      letters.push(node)
    }
  }
  const body = make('span', sheet, 'wp-body')
  const paragraphs = (options.paragraphs || []).map(text => make('span', body, 'wp-paragraph', text))
  stage.setAttribute('aria-label', [...lines, ...(options.paragraphs || []), 'Replay writing'].join(' '))
  function draw(t) {
    const travel = (letters.length + 1.8) * clamp(t / .49)
    for (const [i, node] of letters.entries()) {
      const u = clamp((travel - i) / 2.8)
      if (u === 1) node.style.clipPath = 'none'
      else {
        const a = u * 235 - 65
        const b = a + 15 * Math.sin(i * 2.73)
        node.style.clipPath = 'polygon(-40% -50%, ' + a + '% -50%, ' + b + '% 35%, ' +
          (a - 18) + '% 70%, ' + (b - 20) + '% 160%, -40% 160%)'
      }
    }
    const progress = clamp((t - .5) * 2)
    for (const [i, node] of paragraphs.entries()) {
      const amount = clamp(progress * (paragraphs.length + .4) - i)
      node.style.opacity = String(.12 + amount * amount * (3 - 2 * amount) * .88)
    }
  }
  const duration = Math.max(250, options.duration || 3000)
  let frame = 0, start = 0, alive = true
  function tick(time) {
    if (!alive) return
    const part = clamp((time - start) / duration)
    draw(part)
    if (part < 1) frame = win.requestAnimationFrame(tick)
  }
  function replay() {
    win.cancelAnimationFrame(frame)
    if (!alive) return
    if (reduced.matches || options.motion === false) {
      draw(1)
      return
    }
    start = win.performance.now()
    tick(start)
  }
  stage.addEventListener('click', replay)
  reduced.addEventListener('change', replay)
  replay()
  return () => {
    alive = false
    reduced.removeEventListener('change', replay)
    win.cancelAnimationFrame(frame)
    panel.remove()
  }
}
