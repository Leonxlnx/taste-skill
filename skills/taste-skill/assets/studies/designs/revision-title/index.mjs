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
  const panel = make('div', root, 'revision-title')
  const port = make('div', panel, 'rt-port')
  port.tabIndex = 0
  port.setAttribute('role', 'region')
  port.setAttribute('aria-label', 'Scrub the title revision')
  const stage = make('button', port, 'rt-stage')
  const space = make('div', port, 'rt-space')
  space.setAttribute('aria-hidden', 'true')
  space.style.height = Math.min(500, Math.max(50, options.distance || 145)) + '%'
  panel.style.setProperty('--rt-ink', options.ink || '#203d35')
  panel.style.setProperty('--rt-paper', options.paper || '#f4efd6')
  panel.style.setProperty('--rt-mark', options.mark || '#c24536')
  const before = options.before || 'Winter'
  const after = Array.from(options.after || 'Summer')
  const name = options.title || 'Almanac'
  const header = make('span', stage, 'rt-overline', options.overline || '')
  const line = make('span', stage, 'rt-line')
  const word = make('span', line, 'rt-word', before)
  const outline = make('span', line, 'rt-frame')
  for (let i = 0; i < 4; i++) make('span', outline, 'rt-handle')
  make('span', outline, 'rt-label', options.note || '')
  const cursor = make('span', line, 'rt-cursor')
  make('span', stage, 'rt-book', name)
  stage.setAttribute('aria-label', 'Change ' + before + ' to ' + after.join('') + ' in ' + name)
  function draw(t) {
    const f = reduced.matches ? (t > .45 ? 1 : 0) : t
    const entered = f >= .36
    const count = Math.floor(clamp((f - .36) / .4) * after.length)
    const value = entered ? after.slice(0, count).join('') : before
    if (word.textContent !== value) word.textContent = value
    const selected = f >= .14 && !entered
    line.classList.toggle('rt-marked', selected)
    line.classList.toggle('rt-corrected', entered)
    outline.style.opacity = String(selected ? clamp((f - .14) * 13) : clamp((f - .77) * 10))
    cursor.style.opacity = entered && f <= .79 ? '1' : '0'
    const title = clamp((f - .76) * 4.2)
    header.style.opacity = String(title)
    header.style.transform = 'translate(-50%, ' + ((1 - title) * 90) + '%)'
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
