export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const frames = options.frames?.length ? options.frames : [
    { words: ['IN', 'OUT', 'EBB', 'FLOW'], divide: 45, left: 58, right: 34 }
  ]
  const panes = options.panes?.length ? options.panes : ['#b8e4de', '#003f4c']
  const inks = options.inks?.length ? options.inks : ['#0d4351', '#f5e1ba']
  const period = Math.max(1000, options.period || 2700)
  const panel = doc.createElement('div')
  panel.className = 'elastic-format'
  panel.style.backgroundColor = options.paper || '#f3ede1'
  const stage = doc.createElement('button')
  stage.className = 'ef-frame'
  stage.type = 'button'
  const canvas = doc.createElement('canvas')
  canvas.className = 'ef-print'
  stage.append(canvas)
  panel.append(stage)
  root.append(panel)
  const ctx = canvas.getContext('2d')
  let width, height, density, offset = 0, last = 0, request = 0, closed = false
  let playing = !reduced.matches && frames.length > 1
  const clamp = n => Math.max(0, Math.min(1, n))
  function resize() {
    width = stage.clientWidth
    height = stage.clientHeight
    density = Math.min(2, win.devicePixelRatio || 1)
    canvas.width = Math.round(width * density)
    canvas.height = Math.round(height * density)
    draw()
  }
  function fit(word, rect, shift, weight, color) {
    if (!word) return
    const [x, y, w, h] = rect
    ctx.save()
    ctx.font = weight + ' 180px "Roboto Flex", sans-serif'
    ctx.textBaseline = 'alphabetic'
    ctx.letterSpacing = '-5px'
    const metrics = ctx.measureText(word)
    const run = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight
    const cap = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent
    const inset = Math.min(w, h) * .075
    ctx.fillStyle = color
    ctx.translate(x + inset, y + inset + shift * h)
    ctx.scale((w - inset * 2) / Math.max(1, run), (h - inset * 2) / Math.max(1, cap))
    ctx.fillText(word, metrics.actualBoundingBoxLeft, metrics.actualBoundingBoxAscent)
    ctx.restore()
  }
  function draw() {
    if (closed || !width || !height) return
    const p = offset / period
    const index = Math.floor(p) % frames.length
    const from = frames[index]
    const to = frames[(index + 1) % frames.length]
    const phase = clamp((p % 1 - .42) / .58)
    const ease = phase * phase * (3 - 2 * phase)
    const split = key => Math.min(.82, Math.max(.18, (from[key] + (to[key] - from[key]) * ease) / 100))
    const col = width * split('divide')
    const left = height * split('left'), right = height * split('right')
    const cells = [[0, 0, col, left], [0, left, col, height - left],
      [col, 0, width - col, right], [col, right, width - col, height - right]]
    const gap = Math.min(width, height) * .008
    ctx.setTransform(density, 0, 0, density, 0, 0)
    ctx.clearRect(0, 0, width, height)
    cells.forEach(([x, y, w, h], i) => {
      const cell = [x + gap / 2, y + gap / 2, w - gap, h - gap]
      const order = [0, 2, 1, 3][i]
      const change = clamp((phase - .08 * order) / .73)
      const progress = change * change * (3 - 2 * change)
      const direction = i % 2 ? -1 : 1
      ctx.save()
      ctx.beginPath()
      ctx.rect(...cell)
      ctx.clip()
      ctx.fillStyle = panes[i % panes.length]
      ctx.fillRect(...cell)
      const weight = [800, 360, 960, 660][i]
      if (progress < 1) fit(from.words[i], cell, -progress * direction, weight, inks[i % inks.length])
      if (progress > 0) fit(to.words[i], cell, (1 - progress) * direction, weight, inks[i % inks.length])
      ctx.restore()
    })
    const label = (playing ? 'Pause' : 'Play') + ' type sequence, ' + (phase < .5 ? from : to).words.join(' ')
    if (stage.getAttribute('aria-label') !== label) stage.setAttribute('aria-label', label)
  }
  function tick(now) {
    if (!playing || closed) return
    if (now - last >= 25) {
      const old = offset
      offset = (offset + Math.min(110, now - last)) % (period * frames.length)
      last = now
      if (old % period >= .41 * period || offset % period >= .41 * period) draw()
    }
    request = win.requestAnimationFrame(tick)
  }
  function start(next) {
    win.cancelAnimationFrame(request)
    playing = next
    last = win.performance.now()
    draw()
    if (playing) request = win.requestAnimationFrame(tick)
  }
  function stopMotion() { if (reduced.matches) start(false) }
  reduced.addEventListener('change', stopMotion)
  stage.addEventListener('click', () => {
    if (reduced.matches) {
      offset = (Math.floor(offset / period) + 1) % frames.length * period
      start(false)
    } else start(!playing)
  })
  stage.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    const delta = event.key === 'ArrowLeft' ? -1 : 1
    offset = (Math.floor(offset / period) + delta + frames.length) % frames.length * period
    start(false)
  })
  const observer = new win.ResizeObserver(resize)
  observer.observe(stage)
  resize()
  doc.fonts.ready.then(draw)
  start(playing)
  return () => {
    closed = true
    observer.disconnect()
    win.cancelAnimationFrame(request)
    reduced.removeEventListener('change', stopMotion)
    panel.remove()
  }
}
