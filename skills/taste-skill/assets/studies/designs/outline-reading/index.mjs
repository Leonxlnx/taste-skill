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
  const panel = make('div', root, 'outline-reading')
  const port = make('div', panel, 'or-port')
  port.tabIndex = 0
  port.setAttribute('role', 'region')
  port.setAttribute('aria-label', 'Scroll to ink the verse')
  const stage = make('button', port, 'or-stage')
  const space = make('div', port, 'or-space')
  space.setAttribute('aria-hidden', 'true')
  space.style.height = Math.min(500, Math.max(50, options.distance || 145)) + '%'
  panel.style.setProperty('--or-paper', options.paper || '#fff4db')
  panel.style.setProperty('--or-ink', options.ink || '#a53222')
  const lines = options.lines?.length ? options.lines : ['Listen for', 'the wings']
  stage.setAttribute('aria-label', lines.join(' ') + ' Play ink reveal.')
  const print = make('span', stage, 'or-verse')
  const words = []
  for (const text of lines) {
    const row = make('span', print, 'or-line')
    for (const word of text.trim().split(/\s+/)) {
      if (row.firstChild) row.append(doc.createTextNode(' '))
      words.push(make('span', row, 'or-word', word))
    }
  }
  const plates = (options.plates || []).slice(0, 2).map((src, i) => {
    const image = make('img', stage, i ? 'or-near' : 'or-far')
    photo(image, src)
    return image
  })
  function draw(t) {
    const ink = 1.65 + t * (words.length - 1.65)
    words.forEach((word, i) => {
      const amount = reduced.matches ? Number(ink > i) : clamp(ink - i)
      word.style.setProperty('--or-coverage', amount * 100 + '%')
    })
    if (reduced.matches) return
    print.style.transform = 'translate(-50%, ' + (-43 - t * 11) + '%)'
    plates.forEach((image, i) => {
      image.style.transform = i ? 'translate(' + (-t * 6) + 'cqw,' + (-t * 22) +
        'cqh) rotate(' + (9 - t * 10) + 'deg)' : 'translate(' + (t * 4) + 'cqw,' +
        (t * 14) + 'cqh) rotate(' + (-8 + t * 5) + 'deg)'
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
