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
  const panel = make('div', root, 'split-counter')
  const port = make('div', panel, 'sc-port')
  port.tabIndex = 0
  port.setAttribute('role', 'region')
  port.setAttribute('aria-label', 'Scroll the headline and clock')
  const stage = make('button', port, 'sc-stage')
  const space = make('div', port, 'sc-space')
  space.setAttribute('aria-hidden', 'true')
  space.style.height = Math.min(500, Math.max(50, options.distance || 145)) + '%'
  panel.style.setProperty('--sc-paper', options.paper || '#f4e3ce')
  panel.style.setProperty('--sc-ink', options.ink || '#282744')
  const defaults = ['Last', 'light', 'on', 'the', 'water']
  const words = defaults.map((word, i) => options.words?.[i] ?? word)
  const title = make('span', stage, 'sc-title')
  const fragments = words.map(word => make('span', title, 'sc-piece', word))
  const lower = make('span', stage, 'sc-lower')
  const photoBox = make('span', lower, 'sc-photo')
  const image = make('img', photoBox, 'sc-view')
  photo(image, options.image, options.alt)
  const clock = make('span', lower, 'sc-clock')
  const strips = []
  const hours = String(Math.max(0, Math.min(23, Math.floor(options.hours || 0)))).padStart(2, '0')
  const minutes = String(Math.max(0, Math.min(59, Math.floor(options.minutes || 0)))).padStart(2, '0')
  for (const [i, value] of [hours, minutes].entries()) {
    const row = make('span', clock, 'sc-row')
    const slots = make('span', row, 'sc-digits')
    slots.setAttribute('aria-hidden', 'true')
    for (const ch of value) {
      const strip = make('span', slots, 'sc-strip')
      const total = Number(ch) + (strips.length % 2 ? 10 : 0)
      for (let j = 0; j <= total; j++) make('span', strip, 'sc-digit', j % 10)
      strips.push({ strip, total })
    }
    make('span', row, 'sc-label', i ? options.minutesLabel || 'Minutes' : options.hoursLabel || 'Hours')
  }
  stage.setAttribute('aria-label', words.join(' ') + ', ' + hours + ':' + minutes + '. Play sequence.')
  function draw(t) {
    const a = clamp(t * 3.4)
    const b = clamp((t - .25) * 2.45)
    const lift = b * b * (3 - 2 * b)
    const exits = [-12, 12, -9, 0, 7]
    fragments.forEach((node, i) => {
      const r = reduced.matches ? 0 : a * exits[i]
      node.style.transform = 'translateX(' + r + 'cqw)'
    })
    title.style.transform = 'translateY(' + (-100 * lift) + '%)'
    lower.style.transform = 'translateY(' + (-100 * lift) + '%)'
    image.style.transform = 'scale(' + (reduced.matches ? 1 : 1 + .1 * (1 - t)) + ')'
    strips.forEach(({ strip, total }, i) => {
      const f = reduced.matches ? 1 : clamp((t - .28 - i * .046) / .56)
      const roll = 1 - (1 - f) ** 2.4
      strip.style.transform = 'translateY(' + (-roll * total) + 'em)'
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
