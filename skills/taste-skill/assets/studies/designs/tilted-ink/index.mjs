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
  const panel = make('div', root, 'tilted-ink')
  panel.style.setProperty('--ti-paper', options.paper || '#d8e6e8')
  panel.style.setProperty('--ti-ink', options.ink || '#153441')
  panel.style.setProperty('--ti-reverse', options.reverse || '#fff5da')
  const stage = make('button', panel, 'ti-stage')
  const lines = options.lines?.length ? options.lines : ['An', 'Orange', 'Sea']
  const plane = make('span', stage, 'ti-plane')
  const copy = make('span', plane, 'ti-lines')
  for (const text of lines) make('span', copy, 'ti-line', text)
  const frame = make('span', plane, 'ti-frame')
  const image = make('img', frame, 'ti-photo')
  photo(image, options.image, options.alt)
  const inside = copy.cloneNode(true)
  inside.setAttribute('aria-hidden', 'true')
  frame.append(inside)
  stage.setAttribute('aria-label', lines.join(' ') + '. Tilt with pointer or arrow keys.')
  const limit = Math.max(0, Math.min(37, options.tilt ?? 24))
  let x = -.16, y = -.29, targetX = x, targetY = y, last = 0, request = 0, cycle = 0
  function pose() {
    plane.style.transform = 'rotateX(' + (-y * limit) + 'deg) rotateY(' + (x * limit * .82) +
      'deg) rotateZ(' + (x * 3.2) + 'deg)'
    image.style.transform = 'scale(1.13) translate(' + (-x * 4.5) + '%, ' + (-y * 4.5) + '%)'
  }
  function tick(now) {
    request = 0
    const easing = 1 - Math.exp(-Math.min(80, now - last) / Math.max(10, options.response || 160))
    last = now
    x += (targetX - x) * easing
    y += (targetY - y) * easing
    pose()
    if (Math.hypot(targetX - x, targetY - y) > .001) request = win.requestAnimationFrame(tick)
  }
  function move(a, b) {
    targetX = clamp((a + 1) / 2) * 2 - 1
    targetY = clamp((b + 1) / 2) * 2 - 1
    if (reduced.matches) {
      win.cancelAnimationFrame(request)
      request = 0
      x = targetX * .34
      y = targetY * .34
      pose()
    } else if (!request) {
      last = win.performance.now()
      request = win.requestAnimationFrame(tick)
    }
  }
  function follow(event) {
    const box = stage.getBoundingClientRect()
    move((event.clientX - box.left) / box.width * 2 - 1, (event.clientY - box.top) / box.height * 2 - 1)
  }
  stage.addEventListener('pointermove', follow)
  stage.addEventListener('pointerdown', follow)
  stage.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') move(-.16, -.29) })
  stage.addEventListener('keydown', event => {
    const arrows = { ArrowLeft: [-.45, 0], ArrowRight: [.45, 0], ArrowUp: [0, -.45], ArrowDown: [0, .45] }
    if (!Object.hasOwn(arrows, event.key)) return
    event.preventDefault()
    const [dx, dy] = arrows[event.key]
    move(targetX + dx, targetY + dy)
  })
  stage.addEventListener('click', event => {
    if (event.detail === 0 || event.pointerType !== 'touch') {
      cycle++
      move(cycle % 2 ? .72 : -.72, cycle % 2 ? -.65 : .65)
    }
  })
  function adjust() { move(targetX, targetY) }
  reduced.addEventListener('change', adjust)
  pose()
  return () => {
    win.cancelAnimationFrame(request)
    reduced.removeEventListener('change', adjust)
    panel.remove()
  }
}
