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
  function photo(node, src, alt = '') {
    node.alt = alt
    if (typeof src === 'string' && /^(?:\/(?![\/\\])|(?:\.\/)?media\/[\w./-]+|blob:|data:image\/(?:png|webp|jpeg|gif|avif)[;,]|https?:\/\/)/i.test(src)) node.src = src
    else node.remove()
  }
  const panel = make('div', root, 'letter-burst')
  const port = make('div', panel, 'lb-port')
  port.tabIndex = 0
  port.setAttribute('role', 'region')
  port.setAttribute('aria-label', 'Scroll through the letter burst')
  const stage = make('button', port, 'lb-stage')
  const space = make('div', port, 'lb-space')
  space.setAttribute('aria-hidden', 'true')
  space.style.height = Math.min(500, Math.max(50, options.distance || 145)) + '%'
  panel.style.setProperty('--lb-ink', options.ink || '#263531')
  panel.style.setProperty('--lb-paper', options.paper || '#e5e9e9')
  const image = make('img', stage, 'lb-photo')
  photo(image, options.image, options.alt)
  const copy = make('span', stage, 'lb-title')
  const lines = options.lines?.length ? options.lines : ['A', 'room', 'in the', 'snow']
  const pieces = []
  lines.forEach((text, row) => {
    const line = make('span', copy, 'lb-line')
    const chars = Array.from(text)
    chars.forEach((ch, index) => {
      const node = make('span', line, 'lb-letter', ch)
      const n = pieces.length
      const x = (index + .5) / chars.length - .5
      const y = (row + .5) / lines.length - .5
      const angle = Math.atan2(y, x) + .47 * Math.sin(n * 7.3)
      pieces.push({
        node, dx: Math.cos(angle), dy: Math.sin(angle), spin: Math.sin(n * 3.75) * 142,
        depth: (Math.cos(n * 4.1) + 1) / 2, delay: .14 * Math.abs(Math.sin(n * 1.53))
      })
    })
  })
  const notes = [[options.leftTitle, options.leftNote], [options.rightTitle, options.rightNote]].map(([heading, body], i) => {
    const item = make('span', stage, i ? 'lb-note lb-right' : 'lb-note lb-left')
    make('span', item, 'lb-heading', heading)
    make('span', item, 'lb-body', body)
    return item
  })
  stage.setAttribute('aria-label', [lines.join(' '), options.leftNote, options.rightNote, 'Replay the letter burst'].join('. '))
  function draw(t) {
    const entrance = clamp((t - .05) / .55)
    const ease = entrance * entrance * (3 - 2 * entrance)
    const still = reduced.matches
    image.style.opacity = String(still ? clamp((t - .4) * 4) : clamp(entrance * 4))
    image.style.transform = still ? 'translate(-50%, -50%)' : 'translate(-50%, ' +
      (-127 + 77 * ease) + '%) rotate(' + (19 - 19 * ease) + 'deg) scale(' + (.08 + ease * .92) + ')'
    for (const piece of pieces) {
      const q = clamp((t - .28 - piece.delay) / .4)
      const flight = q * q
      const z = piece.depth * 2 - 1
      const scale = 1 + (z > 0 ? 8 * z ** 3 : z * .86) * flight
      const x = piece.dx * flight * 68
      const y = piece.dy * flight * 64
      piece.node.style.opacity = String(still ? 1 - clamp((t - .3) * 4) : 1 - clamp((q - .38) * 1.66))
      piece.node.style.transform = still ? 'none' : 'translate(' + x + 'cqw,' + y +
        'cqh) rotate(' + (flight * piece.spin) + 'deg) scale(' + scale + ')'
    }
    notes.forEach((note, i) => {
      const amount = clamp((t - .66 - .065 * i) / .25)
      note.style.opacity = String(amount)
      note.style.transform = still ? 'none' : 'translateY(' + ((1 - amount) * 5) + 'cqh)'
    })
  }
  let frame = 0
  function stop() { win.cancelAnimationFrame(frame) }
  function scroll() { draw(clamp(port.scrollTop / Math.max(1, port.scrollHeight - port.clientHeight))) }
  function play() {
    stop()
    const end = port.scrollHeight - port.clientHeight
    const reset = port.scrollTop > end * .97
    if (reduced.matches) {
      port.scrollTop = reset ? 0 : end
      return
    }
    const start = win.performance.now()
    const origin = reset ? 0 : port.scrollTop
    const duration = Math.max(380, (options.duration || 3200) * (1 - origin / Math.max(1, end)))
    function step(time) {
      const t = clamp((time - start) / duration)
      port.scrollTop = origin + (end - origin) * (.5 - .5 * Math.cos(t * Math.PI))
      if (t < 1) frame = win.requestAnimationFrame(step)
    }
    step(start)
  }
  function preference() { stop(); scroll() }
  reduced.addEventListener('change', preference)
  stage.addEventListener('click', play)
  port.addEventListener('scroll', scroll, { passive: true })
  port.addEventListener('wheel', stop, { passive: true })
  port.addEventListener('pointerdown', stop)
  port.addEventListener('keydown', stop)
  const resize = new win.ResizeObserver(scroll)
  resize.observe(stage)
  draw(0)
  return () => {
    stop()
    resize.disconnect()
    reduced.removeEventListener('change', preference)
    panel.remove()
  }
}
