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
  const panel = make('div', root, 'speed-title')
  panel.style.setProperty('--stl-paper', options.paper || '#123436')
  panel.style.setProperty('--stl-ink', options.ink || '#ffdd97')
  panel.style.setProperty('--stl-rays', options.rays || '#79c6ab')
  const stage = make('button', panel, 'stl-stage')
  const canvas = make('canvas', stage, 'stl-sky')
  canvas.setAttribute('aria-hidden', 'true')
  const lead = make('span', stage, 'stl-lead', options.lead || 'ALL ABOARD')
  const name = make('span', stage, 'stl-title')
  const lines = options.lines?.length ? options.lines : ['NIGHT', 'EXPRESS', 'EASTBOUND']
  stage.setAttribute('aria-label', [lead.textContent, ...lines, 'Replay or advance with the arrow keys'].join(' '))
  const width = Math.max(5, ...lines.map(text => text.length))
  name.style.setProperty('--stl-count', width)
  const letters = []
  for (const [j, text] of lines.entries()) {
    const row = make('span', name, 'stl-row')
    for (const [i, ch] of Array.from(text).entries()) {
      const offset = (i - (text.length - 1) / 2) / Math.max(1, text.length / 2)
      const letter = make('span', row, 'stl-char', ch)
      letters.push({ letter, offset, j })
    }
  }
  const context = canvas.getContext('2d')
  const count = Math.max(25, Math.min(600, Math.round(options.streaks || 225)))
  const rays = Array.from({ length: count }, (_, i) => {
    const angle = i * Math.PI * .763932
    return { x: Math.cos(angle), y: Math.sin(angle), depth: (i * .414214) % 1, speed: 1 + .3 * Math.cos(i * 83) }
  })
  let w = 0, h = 0, frame = 0, t = 0, last = 0
  const duration = Math.max(900, options.duration || 4850)
  function draw() {
    const recede = clamp((t - .05) / .31)
    const sweep = clamp((t - .25) / .42)
    const emerge = clamp((t - .43) / .5)
    const speed = clamp(sweep * 1.6) * (1 - .42 * emerge ** 3)
    const opening = 1 - (1 - emerge) ** 2.8
    lead.style.transform = 'scale(' + Math.pow(1 - recede, 1.6) + ')'
    lead.style.opacity = String(clamp((1 - recede) * 4))
    name.style.transform = 'scale(' + (.05 + .95 * opening) + ')'
    name.style.opacity = String(clamp(emerge * 5))
    for (const { letter, offset, j } of letters) {
      const kick = (1 - opening) * (j + 1)
      const angle = offset * (14 + 19 * Math.sin(Math.PI * opening))
      letter.style.transform = 'translate(' + kick * offset * .42 + 'em,' + (-kick * .38) + 'em) skewX(' + angle + 'deg)'
    }
    context.clearRect(0, 0, w, h)
    const edge = Math.hypot(w, h) * .55
    const travel = .075 * t + 2.5 * sweep ** 2 + .75 * emerge
    context.strokeStyle = options.rays || '#79c6ab'
    for (const ray of rays) {
      const z = (ray.depth + travel * ray.speed) % 1
      const far = .027 + .97 * z ** 2
      const near = Math.max(.02, far - (.37 * speed * z + .004) * ray.speed)
      context.lineWidth = Math.max(.7, edge * .00235 * (.4 + z) * ray.speed)
      context.globalAlpha = clamp(z * 6) * clamp((1 - z) * 7) * (.42 + speed * .55)
      context.beginPath()
      context.moveTo(w / 2 + near * edge * ray.x, h / 2 + near * edge * ray.y)
      context.lineTo(w / 2 + far * edge * ray.x, h / 2 + far * edge * ray.y)
      context.stroke()
    }
  }
  const resize = new win.ResizeObserver(() => {
    w = stage.clientWidth
    h = stage.clientHeight
    const ratio = Math.min(1.5, win.devicePixelRatio || 1)
    canvas.width = Math.round(ratio * w)
    canvas.height = Math.round(ratio * h)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    draw()
  })
  resize.observe(stage)
  function replay() {
    win.cancelAnimationFrame(frame)
    if (reduced.matches || options.motion === false) { t = 1; draw(); return }
    const start = win.performance.now()
    last = start - 100
    function tick(now) {
      if (now - last >= 31 || now - start >= duration) {
        last = now
        t = clamp((now - start) / duration)
        draw()
      }
      if (t < 1) frame = win.requestAnimationFrame(tick)
    }
    tick(start)
  }
  stage.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','End','Home'].includes(e.key)) return
    e.preventDefault()
    win.cancelAnimationFrame(frame)
    t = e.key === 'Home' ? 0 : e.key === 'End' ? 1 : clamp(t + (e.key === 'ArrowLeft' ? -.05 : .05))
    draw()
  })
  stage.addEventListener('click', replay)
  reduced.addEventListener('change', replay)
  replay()
  return () => {
    win.cancelAnimationFrame(frame)
    resize.disconnect()
    reduced.removeEventListener('change', replay)
    panel.remove()
  }
}
