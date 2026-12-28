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
  const panel = make('div', root, 'word-spotlight')
  panel.style.setProperty('--ws-paper', options.paper || '#ffc196')
  panel.style.setProperty('--ws-ink', options.ink || '#371d1a')
  panel.style.setProperty('--ws-accent', options.accent || '#ff8a59')
  const stage = make('button', panel, 'ws-stage')
  const copy = make('span', stage, 'ws-block')
  const lines = options.lines?.length ? options.lines : ['Bring home', 'peaches']
  stage.setAttribute('aria-label', lines.join(' ') + ' Replay the poem.')
  const words = []
  let length = 0
  for (const line of lines) {
    const row = make('span', copy, 'ws-line')
    for (const text of line.split(/\s+/).filter(Boolean)) {
      if (row.firstChild) row.append(doc.createTextNode(' '))
      const focus = options.emphasis?.includes(text)
      const word = make('span', row, focus ? 'ws-word ws-focus' : 'ws-word', text)
      const span = focus ? 4 : 1
      words.push({ word, focus, start: length, span, x: 0, y: 0, scale: 1 })
      length += span
    }
  }
  function reflow() {
    for (const item of words) {
      item.x = stage.clientWidth / 2 - item.word.offsetLeft - item.word.offsetWidth / 2
      item.y = stage.clientHeight / 2 - item.word.offsetTop - item.word.offsetHeight / 2
      item.scale = Math.min(4.5, stage.clientWidth * .84 / Math.max(1, item.word.offsetWidth),
        stage.clientHeight * .65 / Math.max(1, item.word.offsetHeight))
    }
  }
  const resize = new win.ResizeObserver(reflow)
  resize.observe(stage)
  resize.observe(copy)
  reflow()
  function draw(t) {
    const time = Math.min(1, t / .92) * Math.max(0, length - 1) + 1
    let peak = 0
    const values = words.map(item => {
      const amount = clamp((time - item.start) / item.span)
      const front = item.focus ? Math.min(clamp(amount * 5), clamp((1 - amount) * 2.45)) : 0
      peak = Math.max(peak, front)
      return [amount, front * front * (3 - 2 * front)]
    })
    for (const [i, item] of words.entries()) {
      const [amount, front] = values[i]
      const opacity = item.focus ? clamp(amount * 6) : clamp(amount * 1.8)
      item.word.style.opacity = String(opacity * (1 - peak * .91 * (1 - front)))
      const x = item.x * front
      const y = item.y * front + (1 - opacity) * item.word.offsetHeight * .6
      const scale = 1 + (item.scale - 1) * front
      item.word.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')'
      item.word.style.zIndex = front > 0 ? '3' : '0'
    }
    panel.classList.toggle('ws-finish', t >= .94)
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
    resize.disconnect()
    panel.remove()
  }
}
