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
  const panel = make('div', root, 'caption-decoder')
  const port = make('div', panel, 'cd-port')
  port.tabIndex = 0
  port.setAttribute('role', 'region')
  port.setAttribute('aria-label', 'Scroll from the picture to its caption')
  const stage = make('button', port, 'cd-stage')
  const space = make('div', port, 'cd-space')
  space.setAttribute('aria-hidden', 'true')
  space.style.height = Math.min(500, Math.max(50, options.distance || 145)) + '%'
  panel.style.setProperty('--cd-paper', options.paper || '#f8f2de')
  panel.style.setProperty('--cd-ink', options.ink || '#193d58')
  const title = options.title || ''
  const image = make('img', stage, 'cd-picture')
  photo(image, options.image, options.alt)
  const caption = make('span', stage, 'cd-caption')
  make('span', caption, 'cd-artist', options.artist)
  const headline = make('span', caption, 'cd-title')
  headline.setAttribute('aria-hidden', 'true')
  const labels = Array.from(title).map(text => ({ node: make('span', headline, 'cd-glyph', text), text }))
  const details = make('span', caption, 'cd-details')
  make('span', details, 'cd-work', options.work)
  make('span', details, 'cd-note', options.note)
  stage.setAttribute('aria-label', [options.artist, options.work, options.note, 'Replay title reveal'].join('. '))
  function draw(t) {
    const shift = reduced.matches ? 1 : t * t * (3 - 2 * t)
    image.style.transform = 'translate(-50%, ' + (-shift * 66) + '%)'
    caption.style.transform = 'translateY(' + (-shift * 50) + 'cqh)'
    const progress = reduced.matches ? 1 : clamp((t - .22) / .56)
    headline.style.opacity = String(.58 + progress * .42)
    for (let i = 0; i < labels.length; i++) {
      const { node, text } = labels[i]
      const done = i < 2 || progress * labels.length >= i + .8 || !text.trim()
      const next = done ? text : String(Math.floor((Math.floor(t * 68) * (i % 3 + 3) + i * 7) % 10))
      if (node.textContent !== next) node.textContent = next
    }
    details.style.opacity = String(reduced.matches ? 1 : clamp((t - .74) * 4))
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
