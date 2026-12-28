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
  const words = options.words?.length ? options.words : ['song']
  const panel = make('div', root, 'slogan-slot')
  panel.style.setProperty('--ss-paper', options.paper || '#f4b5a1')
  panel.style.setProperty('--ss-ink', options.ink || '#481d2b')
  panel.style.setProperty('--ss-accent', options.accent || '#982334')
  const stage = make('button', panel, 'ss-stage')
  const block = make('span', stage, 'ss-block')
  const head = make('span', block, 'ss-top')
  make('span', head, 'ss-lead', options.lead || '')
  const slot = make('span', head, 'ss-slot')
  const rows = words.map(word => {
    const row = make('span', slot, 'ss-row')
    make('span', row, 'ss-word', word)
    return row
  })
  make('span', head, 'ss-tail', options.tail || '')
  const lines = options.lines || []
  lines.forEach(line => make('span', block, 'ss-line', line))
  const ground = make('span', stage, 'ss-ground', options.ground || '')
  ground.setAttribute('aria-hidden', 'true')
  const period = Math.max(850, options.period || 2450)
  const travel = Math.min(period * .8, Math.max(100, options.travel || 540))
  let index = 0, clock = 0, anim = 0
  function place(node, amount) {
    node.style.transform = 'translateY(' + amount * 100 + '%)'
    node.style.visibility = Math.abs(amount) >= 1 ? 'hidden' : 'visible'
  }
  function stop() {
    win.clearTimeout(clock)
    win.cancelAnimationFrame(anim)
  }
  function rest() {
    rows.forEach((row, i) => place(row, i === index ? 0 : 1))
    stage.setAttribute('aria-label', [options.lead, words[index], options.tail, ...lines, 'Next word'].join(' '))
    if (!reduced.matches && words.length > 1) clock = win.setTimeout(() => turn(1), period - travel)
  }
  function turn(direction) {
    if (words.length < 2) return
    stop()
    const old = index
    index = (index + direction + words.length) % words.length
    if (reduced.matches) return rest()
    rows.forEach(row => place(row, 1))
    const start = win.performance.now()
    function step(time) {
      const t = clamp((time - start) / travel)
      const ease = t < .5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3
      place(rows[old], -direction * ease)
      place(rows[index], direction * (1 - ease))
      if (t < 1) anim = win.requestAnimationFrame(step)
      else rest()
    }
    step(start)
  }
  function preference() { stop(); rest() }
  reduced.addEventListener('change', preference)
  stage.addEventListener('click', () => turn(1))
  stage.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    turn(event.key === 'ArrowLeft' ? -1 : 1)
  })
  rest()
  return () => {
    stop()
    reduced.removeEventListener('change', preference)
    panel.remove()
  }
}
