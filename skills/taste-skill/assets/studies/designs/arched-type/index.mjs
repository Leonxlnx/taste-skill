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
  const panel = make('div', root, 'arched-type')
  const port = make('div', panel, 'at-port')
  port.tabIndex = 0
  port.setAttribute('role', 'region')
  port.setAttribute('aria-label', 'Move the words around the photograph')
  const stage = make('button', port, 'at-stage')
  const space = make('div', port, 'at-space')
  space.setAttribute('aria-hidden', 'true')
  space.style.height = Math.min(500, Math.max(50, options.distance || 145)) + '%'
  panel.style.setProperty('--at-ink', options.ink || '#193f37')
  panel.style.setProperty('--at-paper', options.paper || '#c4dbe2')
  const phrase = (options.phrase || 'Alpine trees').trim().toUpperCase() + '  '
  stage.setAttribute('aria-label', phrase + ' Replay the curved lettering.')
  const canvas = make('canvas', stage, 'at-words')
  canvas.setAttribute('aria-hidden', 'true')
  const context = canvas.getContext('2d')
  const center = make('img', stage, 'at-center')
  const left = make('img', stage, 'at-left')
  const right = make('img', stage, 'at-right')
  photo(center, options.center)
  photo(left, options.left)
  photo(right, options.right)
  let current = 0, closed = false
  function draw(t) {
    if (closed) return
    current = t
    const width = stage.clientWidth, height = stage.clientHeight
    if (!width || !height) return
    const density = Math.min(2, win.devicePixelRatio || 1)
    if (canvas.width !== Math.round(width * density) || canvas.height !== Math.round(height * density)) {
      canvas.width = Math.round(width * density)
      canvas.height = Math.round(height * density)
    }
    const unit = Math.min(width, height * 1.53)
    const step = unit * .044
    const radius = unit * .168
    const centerY = height * .53
    const mobile = width < height
    const size = step * .935
    context.setTransform(density, 0, 0, density, 0, 0)
    context.clearRect(0, 0, width, height)
    context.font = '400 ' + size + 'px "Anton", "Barlow Condensed", sans-serif'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillStyle = context.strokeStyle = options.ink || '#193f37'
    context.lineWidth = Math.max(.65, unit * .00068)
    const chars = Array.from(phrase)
    const advances = chars.map(ch => context.measureText(ch).width + size * .13)
    const length = Math.max(size, advances.reduce((a, b) => a + b, 0))
    for (let k = 0; k < 4; k++) {
      const r = radius + k * step
      const arc = Math.PI * r
      const bottom = height - centerY + step
      const drift = ((reduced.matches ? .52 : t) - .36) * unit * (1.09 - k * .13) + k * length * .35
      let d = -bottom - length + ((drift + length * 20) % length)
      let n = 0
      while (d < arc + step && n < 800) {
        const i = n++ % chars.length
        const point = d + advances[i] / 2
        d += advances[i]
        if (point < -bottom || chars[i] === ' ') continue
        const angle = Math.PI + Math.max(0, Math.min(Math.PI, point / r))
        const x = width / 2 + r * Math.cos(angle)
        const y = centerY + r * Math.sin(angle) + Math.max(0, -point)
        const edge = clamp((arc - point) / (step * 1.65))
        const opacity = [1, .84, .5, .26][k]
        const fill = k < 2 && point > arc * (.33 + k * .09) && point < arc * .9
        context.save()
        context.translate(x, y)
        context.rotate(angle + Math.PI / 2)
        context.globalAlpha = edge * (fill ? 1 : opacity)
        if (fill) context.fillText(chars[i], 0, 0)
        else context.strokeText(chars[i], 0, 0)
        context.restore()
      }
    }
    if (reduced.matches) {
      left.style.transform = right.style.transform = center.style.transform = ''
    } else {
      left.style.transform = 'translateY(' + ((t - .4) * -19) + 'cqh)'
      right.style.transform = 'translateY(' + ((t - .4) * (mobile ? 18 : 32)) + 'cqh)'
      center.style.transform = 'translate(-50%, -50%) scale(' + (.87 + .13 * Math.sin(Math.PI * t)) + ')'
    }
  }
  doc.fonts.load('400 64px "Anton"').then(() => draw(current))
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
    closed = true
    stop()
    resize.disconnect()
    reduced.removeEventListener('change', preference)
    panel.remove()
  }
}
