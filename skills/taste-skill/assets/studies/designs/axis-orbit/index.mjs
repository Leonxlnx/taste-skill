export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const defaults = ['weight', 'width', 'slant']
  const labels = defaults.map((name, i) => options.labels?.[i] || name)
  const colors = ['#dfec6a', '#f0a38b', '#ade1d2'].map((color, i) => options.colors?.[i] || color)
  const period = Math.max(1300, options.period || 4200)
  const clamp = x => Math.max(0, Math.min(1, x))
  function make(tag, host, className) {
    const node = doc.createElement(tag)
    node.className = className
    host.append(node)
    return node
  }
  const panel = make('div', root, 'axis-orbit')
  panel.style.backgroundColor = options.paper || '#1b2829'
  const stage = make('button', panel, 'ao-field')
  stage.type = 'button'
  const rule = make('span', stage, 'ao-rule')
  const ball = make('span', stage, 'ao-point')
  const legend = make('span', stage, 'ao-caption')
  let width = 0, height = 0, index = 0, t = .92, phase = 0
  let request = 0, last = 0, drag = null, moved = false
  let playing = !reduced.matches
  function select(next) {
    index = (next + 3) % 3
    stage.style.color = colors[index]
    legend.textContent = labels[index]
    stage.setAttribute('aria-label', labels[index] + ', tap to switch axes or use the arrow keys to adjust')
    stage.dataset.axis = defaults[index]
  }
  function draw() {
    if (!width || !height) return
    const diagonal = Math.atan2(-height, width)
    const rotation = [Math.PI / 2, 0, diagonal][index]
    const dx = Math.cos(rotation), dy = Math.sin(rotation)
    const segment = [height, width, Math.hypot(width, height)][index]
    const unit = Math.min(width, height)
    const diameter = unit * (.115 + .255 * t)
    const w = [diameter, unit * (.12 + t * .29), unit * .275][index]
    const h = [diameter, unit * .19, unit * .145][index]
    const margin = index === 2 ? Math.max(width, height) * .145 : (index === 1 ? w : h) / 2 + unit * .018
    const distance = (segment - margin * 2) * (t - .5) * (index ? 1 : -1)
    rule.style.width = segment + 'px'
    rule.style.transform = 'translate(-50%, -50%) rotate(' + rotation + 'rad)'
    ball.style.width = w + 'px'
    ball.style.height = h + 'px'
    ball.style.transform = 'translate(-50%, -50%) translate(' + (dx * distance) + 'px,' +
      (dy * distance) + 'px) rotate(' + (index === 2 ? diagonal : 0) + 'rad)'
    const weight = index === 0 ? 110 + t * 850 : 630
    const span = index === 1 ? 25 + t * 126 : 100
    const slant = index === 2 ? -10 * t : 0
    legend.style.fontVariationSettings = '"wght" ' + weight + ', "wdth" ' + span + ', "slnt" ' + slant
    legend.style.transform = index === 1 ? 'scaleX(' + (.54 + t * .89) + ')' : 'none'
  }
  function tick(now) {
    if (!playing) return
    if (now - last >= 24) {
      phase += Math.min(90, now - last) / period
      last = now
      if (phase >= 1) {
        phase -= 1
        select(index + 1)
      }
      t = .5 + .5 * Math.cos(phase * 2 * Math.PI)
      draw()
    }
    request = win.requestAnimationFrame(tick)
  }
  function play(next) {
    playing = next
    win.cancelAnimationFrame(request)
    last = win.performance.now()
    if (playing) request = win.requestAnimationFrame(tick)
  }
  function advance(direction) {
    select(index + direction)
    phase = .08
    t = .94
    draw()
    play(!reduced.matches)
  }
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    drag = { x: event.clientX, y: event.clientY }
    moved = false
    stage.setPointerCapture(event.pointerId)
  })
  stage.addEventListener('pointermove', event => {
    if (!drag || !stage.hasPointerCapture(event.pointerId)) return
    if (!moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 4) return
    moved = true
    play(false)
    const box = stage.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = 1 - (event.clientY - box.top) / box.height
    t = clamp(index === 0 ? y : index === 1 ? x : (x + y) / 2)
    draw()
  })
  stage.addEventListener('lostpointercapture', () => { drag = null })
  stage.addEventListener('click', event => {
    if (!moved || event.detail === 0) advance(1)
    moved = false
  })
  stage.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    play(false)
    if (event.key === 'Home') t = 0
    else if (event.key === 'End') t = 1
    else t = clamp(t + (['ArrowLeft', 'ArrowDown'].includes(event.key) ? -.08 : .08))
    draw()
  })
  const observer = new win.ResizeObserver(() => {
    width = stage.clientWidth
    height = stage.clientHeight
    draw()
  })
  function preference() { play(!reduced.matches) }
  reduced.addEventListener('change', preference)
  observer.observe(stage)
  select(0)
  play(playing)
  return () => {
    observer.disconnect()
    reduced.removeEventListener('change', preference)
    play(false)
    panel.remove()
  }
}
