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
  const panel = make('div', root, 'margin-wrap')
  const port = make('div', panel, 'mw-port')
  port.tabIndex = 0
  port.setAttribute('role', 'region')
  port.setAttribute('aria-label', 'Scroll notes around the central plate')
  const stage = make('button', port, 'mw-stage')
  const space = make('div', port, 'mw-space')
  space.setAttribute('aria-hidden', 'true')
  space.style.height = Math.min(500, Math.max(50, options.distance || 145)) + '%'
  panel.style.setProperty('--mw-paper', options.paper || '#f4f3d9')
  panel.style.setProperty('--mw-ink', options.ink || '#234836')
  const field = make('span', stage, 'mw-field')
  const reel = make('span', field, 'mw-reel')
  const items = (options.notes || []).map((text, i) => {
    const row = make('span', reel, 'mw-row')
    make('span', row, 'mw-index', String(i + 1).padStart(2, '0'))
    const body = make('span', row, 'mw-body')
    const float = make('span', body, 'mw-exclusion')
    float.setAttribute('aria-hidden', 'true')
    body.append(doc.createTextNode(text))
    return { row, float }
  })
  const image = make('img', field, 'mw-image')
  photo(image, options.image, options.alt)
  make('span', stage, 'mw-heading', options.title || '')
  stage.setAttribute('aria-label', [options.title, ...(options.notes || []), 'Replay notes'].join(' '))
  function draw(t) {
    const h = field.clientHeight
    const radius = image.isConnected ? image.offsetWidth * .5 : 0
    const pitch = items[0]?.row.offsetHeight || 0
    const center = h * .49
    const y = center - pitch * (.5 + t * Math.max(0, items.length - 1))
    reel.style.transform = 'translateY(' + y + 'px)'
    image.style.transform = 'translate(-50%, -50%) rotate(' + (reduced.matches ? 0 : t * 32 - 16) + 'deg)'
    items.forEach(({ float }, i) => {
      const offset = center - y - pitch * i
      float.style.shapeOutside = 'circle(' + radius + 'px at 0px ' + offset + 'px)'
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
