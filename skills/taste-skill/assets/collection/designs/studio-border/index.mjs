const clamp = (n, fallback, low, high) =>
  Math.max(low, Math.min(high, Number.isFinite(n) ? n : fallback))
const radians = angle => angle * Math.PI / 180

function safeSource(input, doc) {
  if (typeof input !== 'string' || !input.trim()) return ''
  if (/^data:image\/(?:png|jpeg|webp|avif);base64,/i.test(input)) return input
  try {
    const url = new URL(input, doc.baseURI)
    if (/^(https?|blob):$/.test(url.protocol) || (url.protocol === 'file:' && doc.location.protocol === 'file:')) return url.href
  } catch {}
  return ''
}

// Half extents of the drawings, in their own coordinates before rotation.
const bounds = {
  pencil: [50, 13], clip: [21, 49], swatches: [59, 53], scissors: [50, 35],
  protractor: [49, 40], tape: [50, 37], ruler: [50, 12], binder: [50, 30]
}

function box(x, y, a, b, angle = 0) {
  const c = Math.cos(radians(angle)), s = Math.sin(radians(angle))
  return { x, y, a, b, axes: [[c, s], [-s, c]] }
}

// Use the local axes of both objects. This lets two diagonal tools pass
// one another without the large empty corners of screen-aligned bounds.
function overlaps(first, second) {
  function extent(shape, x, y) {
    const [[a, b], [c, d]] = shape.axes
    return shape.a * Math.abs(x * a + y * b) + shape.b * Math.abs(x * c + y * d)
  }
  return [...first.axes, ...second.axes].every(([x, y]) =>
    Math.abs((first.x - second.x) * x + (first.y - second.y) * y)
      < extent(first, x, y) + extent(second, x, y))
}

export function layoutBorder(width, height, options) {
  const turn = options.turnPortrait !== false && height > width
  const w = turn ? height : width, h = turn ? width : height
  const unit = Math.min(Math.sqrt(w * h / 570000), w / 850, h / 490)
  const scale = clamp(options.scale, 1, 0.3, 2.6)
  const stroke = clamp(options.stroke, 3.85, 1, 10) * unit
  const windowWidth = width * clamp(options.clearWidth, 0.54, 0, 1)
  const windowHeight = height * clamp(options.clearHeight, 0.34, 0, 1)
  const x = clamp(options.centerX, 0.5, 0, 1) * width
  const y = clamp(options.centerY, 0.5, 0, 1) * height
  const cx = clamp(x, width / 2, windowWidth / 2, width - windowWidth / 2)
  const cy = clamp(y, height / 2, windowHeight / 2, height - windowHeight / 2)
  const window = {
    x: cx - windowWidth / 2, y: cy - windowHeight / 2, width: windowWidth, height: windowHeight
  }
  const avoid = []
  if (windowWidth && windowHeight) avoid.push(box(cx, cy, windowWidth / 2, windowHeight / 2))
  const placements = []
  let state = options.seed >>> 0
  function jitter(amount) {
    if (!options.seed) return 0
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return amount * (state / 2147483648 - 1)
  }
  for (const [index, item] of (options.motifs || []).entries()) {
    if (!item || !Object.hasOwn(bounds, item.kind)) continue
    const [a, b] = item.src ? [50, 50] : bounds[item.kind]
    const fraction = clamp(item.at, 0.5, 0, 1) + jitter(0.018)
    const inset = clamp(item.inset, 0, -300, 300)
    const angle = clamp(item.angle, 0, -3600, 3600) + jitter(5) + (turn ? 90 : 0)
    const span = clamp(item.size, 250, 1, 1600)
    // Each smaller trial pulls the center toward its own edge. A crowded
    // corner can lose a low-priority piece while the clear window stays intact.
    for (let k = 0; k < 18; k++) {
      const multiplier = unit * scale * 0.92 ** k
      const size = span * multiplier
      if (size < unit * 34 || size < 2) break
      const distance = inset * multiplier
      let px = fraction * w, py = fraction * h
      if (item.edge === 'top') py = distance
      else if (item.edge === 'bottom') py = h - distance
      else if (item.edge === 'right') px = w - distance
      else px = distance
      if (turn) [px, py] = [h - py, px]
      const breathing = Math.max(6 * unit, stroke) + (options.speed > 0 ? 0.033 * size : 0)
      const area = box(px, py, size * a / 100 + breathing, size * b / 100 + breathing, angle)
      if (avoid.some(other => overlaps(area, other))) continue
      avoid.push(area)
      placements.push({ index, x: px, y: py, size, angle })
      break
    }
  }
  return { window, stroke, placements }
}

function drawTool(context, item, colors, ink, line) {
  const tau = Math.PI * 2
  const p = context
  const base = Math.trunc(clamp(item.color, 0, 0, 1000))
  const paint = colors[base % colors.length]
  const second = colors[(base + 1) % colors.length]
  const light = colors.at(-1)
  p.strokeStyle = ink
  p.lineJoin = 'round'
  p.lineCap = 'round'
  function fill(color) {
    p.fillStyle = color
    p.fill('evenodd')
  }
  function finish(color, weight = 1) {
    if (color) fill(color)
    p.lineWidth = line * weight
    p.stroke()
  }
  function polygon(points, color, weight) {
    p.beginPath()
    for (const [x, y] of points) p.lineTo(x, y)
    if (color) p.closePath()
    finish(color, weight)
  }
  function circle(x, y, radius, color, weight) {
    p.beginPath()
    p.arc(x, y, radius, 0, tau)
    finish(color, weight)
  }
  if (item.kind === 'pencil') {
    polygon([[-50, -12], [21, -12], [50, 0], [21, 12], [-50, 12]], light)
    p.beginPath()
    p.moveTo(-50, -12)
    p.lineTo(22, -12)
    for (const y of [-12, -4, 4]) p.quadraticCurveTo(16.5, y + 4, 22, y + 8)
    p.lineTo(-50, 12)
    p.closePath()
    finish(paint)
    for (const y of [-4, 4]) polygon([[-50, y], [21, y]], null, 0.68)
    polygon([[39, -4.5], [50, 0], [39, 4.5]], ink)
  }
  if (item.kind === 'clip') {
    p.beginPath()
    p.moveTo(-20, -14)
    p.lineTo(-20, 28)
    p.arc(0, 28, 20, Math.PI, 0, true)
    p.lineTo(20, -33)
    p.arc(4.5, -33, 15.5, 0, Math.PI, true)
    p.lineTo(-11, 25.5)
    p.arc(0, 25.5, 11, Math.PI, 0, true)
    p.lineTo(11, -12)
    finish(null, 1.16)
  }
  if (item.kind === 'swatches') {
    for (const [angle, color] of [[-32, second], [0, colors[(base + 2) % colors.length]], [32, paint]]) {
      p.save()
      p.translate(0, 34)
      p.rotate(radians(angle))
      p.beginPath()
      p.roundRect(-14, -81, 28, 94, [1.5, 1.5, 9, 9])
      finish(color)
      p.beginPath()
      p.moveTo(-14, -9)
      p.lineTo(14, -9)
      finish(null, 0.8)
      p.restore()
    }
    circle(0, 34, 4.6, light, 0.95)
  }
  if (item.kind === 'scissors') {
    // Two blades share a rivet. Their tangs continue into the finger loops.
    for (const side of [-1, 1]) {
      p.save()
      p.scale(1, side)
      p.beginPath()
      p.moveTo(20, 8)
      p.lineTo(0, -6.5)
      p.lineTo(-50, -19)
      p.quadraticCurveTo(-48, -12, -39, -9)
      p.lineTo(-2, 5)
      p.lineTo(17, 15)
      p.closePath()
      finish(light)
      p.beginPath()
      p.moveTo(11, 10)
      p.bezierCurveTo(13, 1, 27, 4, 39, 9)
      p.bezierCurveTo(55, 16, 51, 35, 33, 34)
      p.bezierCurveTo(21, 33, 9, 21, 11, 10)
      p.closePath()
      p.moveTo(19, 13)
      p.bezierCurveTo(19, 7, 44, 13, 42, 22)
      p.bezierCurveTo(40, 32, 19, 24, 19, 13)
      p.closePath()
      finish(paint)
      p.restore()
    }
    circle(0, 0, 3.2, second, 0.84)
  }
  if (item.kind === 'protractor') {
    p.beginPath()
    p.arc(0, 9, 48, Math.PI, tau)
    p.lineTo(48, 19)
    p.lineTo(-48, 19)
    p.closePath()
    p.moveTo(-32, 9)
    p.arc(0, 9, 32, Math.PI, tau)
    p.closePath()
    finish(paint)
    p.beginPath()
    for (let k = 1; k < 36; k++) {
      const t = Math.PI + Math.PI * k / 36
      const length = k % 6 === 0 ? 9 : k % 2 === 0 ? 5 : 2.5
      p.moveTo(47.7 * Math.cos(t), 9 + 47.7 * Math.sin(t))
      p.lineTo((47.7 - length) * Math.cos(t), 9 + (47.7 - length) * Math.sin(t))
    }
    finish(null, 0.64)
    polygon([[-3, 19], [0, 13], [3, 19]], ink)
  }
  if (item.kind === 'tape') {
    // A continuous strip runs tangent to the roll and ends in a pinked edge.
    polygon([[-49, -30], [16, -30], [-7, -9], [-49, -9],
      [-44, -12.5], [-49, -16], [-44, -19.5], [-49, -23], [-44, -26.5]], paint)
    p.beginPath()
    p.arc(16, 3, 33, 0, tau)
    p.moveTo(33, 3)
    p.arc(16, 3, 17, 0, tau)
    finish(paint)
    p.beginPath()
    p.arc(16, 3, 22, 0, tau)
    p.moveTo(33, 3)
    p.arc(16, 3, 17, 0, tau)
    finish(light, 0.84)
  }
  if (item.kind === 'ruler') {
    p.beginPath()
    p.roundRect(-50, -11.5, 100, 23, 1.4)
    finish(paint)
    p.lineCap = 'butt'
    p.beginPath()
    for (let k = 0; k < 45; k++) {
      const length = k % 5 === 0 ? 7.5 : 3.25
      p.moveTo(44 - k * 2, -11.5)
      p.lineTo(44 - k * 2, -11.5 + length)
    }
    finish(null, 0.65)
    circle(43, 5, 3, light, 0.8)
  }
  if (item.kind === 'binder') {
    p.beginPath()
    p.roundRect(2, -27, 45, 54, 4)
    finish(paint)
    polygon([[38, -27], [38, 27]], null, 0.9)
    p.beginPath()
    p.moveTo(0, -15.5)
    p.lineTo(18, -15.5)
    p.quadraticCurveTo(24, -15.5, 24, -10)
    p.lineTo(24, 10)
    p.quadraticCurveTo(24, 15.5, 18, 15.5)
    p.lineTo(0, 15.5)
    p.quadraticCurveTo(-4, 15.5, -6, 11)
    p.quadraticCurveTo(-8, 6, -14, 7)
    p.lineTo(-33, 12)
    p.bezierCurveTo(-51, 17, -51, -17, -33, -12)
    p.lineTo(-14, -7)
    p.quadraticCurveTo(-8, -6, -6, -11)
    p.quadraticCurveTo(-4, -15.5, 0, -15.5)
    p.closePath()
    p.lineWidth = 3.5 + line * 1.6
    p.stroke()
    p.lineWidth = 3.5
    p.strokeStyle = light
    p.stroke()
  }
}

function draw(context, frame, options, layout, images, time) {
  const { width, height, density } = frame
  const p = context
  p.save()
  p.setTransform(density, 0, 0, density, 0, 0)
  p.clearRect(0, 0, width, height)
  p.fillStyle = options.paper || 'transparent'
  p.fillRect(0, 0, width, height)
  const palette = options.colors?.length ? options.colors : ['#fa673b', '#688fff', '#fffdf2']
  for (const pose of layout.placements) {
    const item = options.motifs[pose.index]
    const image = images.get(pose.index)
    const rotation = 2.4 * Math.sin(time * (0.78 + (pose.index % 3) * 0.14)) * (pose.index % 2 ? 1 : -1)
    p.save()
    p.translate(pose.x, pose.y)
    p.rotate(radians(pose.angle + rotation))
    const scale = pose.size / 100
    p.scale(scale, scale)
    if (image?.naturalWidth) {
      const fit = 100 / Math.max(image.naturalWidth, image.naturalHeight)
      const w = image.naturalWidth * fit, h = image.naturalHeight * fit
      p.imageSmoothingQuality = 'high'
      p.drawImage(image, -w / 2, -h / 2, w, h)
    } else {
      drawTool(p, item, palette, options.ink || '#181514', layout.stroke / scale)
    }
    p.restore()
  }
  p.restore()
}

async function prepare(doc, options, images) {
  await Promise.all((options.motifs || []).map(async (item, i) => {
    const src = safeSource(item?.src, doc)
    if (!src) return
    const picture = doc.createElement('img')
    picture.src = src
    try {
      await picture.decode()
      if (picture.naturalWidth) images.set(i, picture)
    } catch { /* Leave the native drawing in place. */ }
  }))
}

export async function paintBorder(canvas, options) {
  const images = new Map()
  await prepare(canvas.ownerDocument, options, images)
  const layout = layoutBorder(canvas.width, canvas.height, options)
  draw(canvas.getContext('2d'), { width: canvas.width, height: canvas.height, density: 1 },
    options, layout, images, 0)
  return layout
}

export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const host = doc.createElement('div')
  host.className = 'studio-border'
  host.setAttribute('aria-hidden', 'true')
  const canvas = doc.createElement('canvas')
  host.append(canvas)
  root.append(host)
  const context = canvas.getContext('2d')
  const images = new Map()
  const speed = clamp(options.speed, 0, 0, 4)
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  let frame, layout, animation = 0, previous = 0, elapsed = 0, visible = true, alive = true
  function redraw() {
    if (alive && frame) draw(context, frame, options, layout, images, reduced.matches ? 0 : elapsed)
  }
  function resize() {
    const width = host.clientWidth, height = host.clientHeight
    if (!alive || !width || !height) return
    const density = Math.min(win.devicePixelRatio || 1, 2.5, 8192 / Math.max(width, height))
    canvas.width = Math.ceil(width * density)
    canvas.height = Math.ceil(height * density)
    frame = { width, height, density }
    layout = layoutBorder(width, height, options)
    redraw()
  }
  function animate(now) {
    if (!alive) return
    if (previous) elapsed += Math.min(64, now - previous) * speed / 1000
    previous = now
    redraw()
    animation = win.requestAnimationFrame(animate)
  }
  function sync() {
    win.cancelAnimationFrame(animation)
    previous = 0
    redraw()
    if (alive && speed && visible && !doc.hidden && !reduced.matches)
      animation = win.requestAnimationFrame(animate)
  }
  const sizeObserver = new win.ResizeObserver(resize)
  sizeObserver.observe(host)
  resize()
  if (options.motifs?.some(item => item?.src)) prepare(doc, options, images).then(redraw)
  let visibilityObserver
  if (speed) {
    visibilityObserver = new win.IntersectionObserver(entries => {
      visible = entries.at(-1).isIntersecting
      sync()
    })
    visibilityObserver.observe(host)
    doc.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
    sync()
  }
  return () => {
    if (!alive) return
    alive = false
    win.cancelAnimationFrame(animation)
    sizeObserver.disconnect()
    visibilityObserver?.disconnect()
    doc.removeEventListener('visibilitychange', sync)
    reduced.removeEventListener('change', sync)
    host.remove()
  }
}
