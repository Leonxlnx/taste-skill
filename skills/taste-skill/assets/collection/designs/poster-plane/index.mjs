export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const events = new win.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: events.signal })
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
  const num = (n, fallback, low, high) => Number.isFinite(n) ? clamp(n, low, high) : fallback
  const mod = (n, total) => (n % total + total) % total
  const node = (parent, tag, className) => {
    const child = doc.createElement(tag)
    child.className = className
    parent.append(child)
    return child
  }
  function urlFor(value) {
    if (typeof value !== 'string' || !value.trim()) return null
    if (/^data:image\/(?:png|webp|jpeg|avif);base64,[A-Za-z0-9+/]+=*$/.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (['http:', 'https:', 'blob:'].includes(url.protocol) && !url.username && !url.password) return url.href
    } catch {}
    return null
  }
  const pictures = (Array.isArray(options.images) ? options.images : []).flatMap(item => {
    const src = urlFor(item?.src)
    if (!src) return []
    const focus = num(item.x, 50, 0, 100) + '% ' + num(item.y, 50, 0, 100) + '%'
    return [{ ...item, src, focus }]
  })
  const count = pictures.length

  const valid = (field, value, fallback) => typeof value === 'string' && win.CSS.supports(field, value) ? value : fallback
  const shell = node(root, 'div', 'poster-plane')
  shell.setAttribute('role', 'region')
  shell.setAttribute('aria-label', options.label || 'Poster collection')
  shell.tabIndex = count ? 0 : -1
  shell.style.backgroundColor = valid('color', options.paper, '#f3f1e9')
  shell.style.fontFamily = valid('font-family', options.font, 'Inter Tight') + ', sans-serif'
  const ink = valid('color', options.lettering, '#fbf8ee')
  const camera = node(shell, 'div', 'camera')
  camera.setAttribute('aria-hidden', 'true')
  const plane = node(camera, 'div', 'sheet')
  const lens = node(shell, 'div', 'edge')
  const status = node(shell, 'span', 'description')
  status.setAttribute('aria-live', 'polite')
  status.setAttribute('aria-atomic', 'true')
  const angle = num(options.angle, -24, -65, 65) * Math.PI / 180
  const tilt = num(options.tilt, 48, 0, 63) * Math.PI / 180
  const sa = Math.sin(angle), ca = Math.cos(angle), st = Math.sin(tilt), ct = Math.cos(tilt)
  const aspect = num(options.aspect, 0.711, 0.48, 1.45)
  const gutter = num(options.gutter, 0.082, 0, 0.38)
  const stagger = num(options.stagger, 0.18, -0.5, 0.5)
  const settle = num(options.settle, 475, 0, 1800)
  const first = Math.round(num(options.start, 0, 0, Math.max(0, count - 1)))
  const stride = Math.max(1, Math.round(count * 0.38))
  const shift = row => mod(row, 2) * stagger
  const at = (col, row) => mod(first + col + stride * row, count)
  const cell = (col, row) => ({ x:col + shift(row), y:row })
  function nearest(point) {
    const row = Math.round(point.y)
    return cell(Math.round(point.x - shift(row)), row)
  }
  let centre = {x:0, y:0}
  let w, h, perspective, pitchX, pitchY, bounds
  const displayed = new Map(), reserve = []
  let announced = -1
  function announce() {
    if (!count) return
    const {x, y} = nearest(centre)
    const index = at(Math.round(x - shift(y)), y)
    const item = pictures[index]
    const title = item.caption ? String(item.caption).replace(/\s+/g, ' ') + '. ' : ''
    status.textContent = (index + 1) + ' / ' + count + ' ' + title + (item.alt || '')
    if (announced === index) return
    announced = index
    shell.dispatchEvent(new win.CustomEvent('posterchange', {
      bubbles: true,
      detail: { index, count, alt: item.alt || '', caption: item.caption || '' }
    }))
  }
  function navigate(point, key) {
    const row = point.y, col = Math.round(point.x - shift(row))
    if (key === 'ArrowLeft') return cell(col - 1, row)
    if (key === 'ArrowRight') return cell(col + 1, row)
    if (key === 'ArrowUp') return cell(col, row - 1)
    if (key === 'ArrowDown') return cell(col, row + 1)
    if (key === 'Home') return cell(-first, 0)
    if (key === 'End') return cell(count - 1 - first, 0)
  }
  // Invert the pinhole projection before rotation. One displacement in this
  // coordinate system represents a whole column or row at any depth.
  function unproject(x, y) {
    const v = y / Math.max(ct * 0.32, ct + y * st / perspective)
    const u = x * (1 - v * st / perspective)
    return { x:(u * ca + v * sa) / pitchX, y:(v * ca - u * sa) / pitchY }
  }
  function hitTest(event, x, y) {
    const p = unproject(x, y)
    return nearest({x:centre.x + p.x, y:centre.y + p.y})
  }
  function poster(index) {
    const tile = reserve.pop() || node(plane, 'div', 'plate')
    if (!tile.parentNode) plane.append(tile)
    if (!tile.firstChild) {
      const image = node(tile, 'img', 'photograph')
      image.alt = ''
      image.draggable = false
      node(tile, 'span', 'caption')
    }
    if (tile.dataset.image !== String(index)) {
      const item = pictures[index]
      const [image, caption] = tile.children
      image.style.objectPosition = item.focus
      image.src = item.src
      caption.textContent = item.caption || ''
      caption.style.fontWeight = num(item.weight, 760, 100, 900)
      caption.style.color = valid('color', item.ink, ink)
      tile.dataset.placement = item.placement === 'top' ? 'top' : 'bottom'
      tile.dataset.image = index
    }
    return tile
  }
  function layout() {
    w = shell.clientWidth
    h = shell.clientHeight
    if (!w || !h || !count) return
    const compact = num(options.compactColumns, 3.1, 1.7, 6)
    const wide = num(options.columns, 4.7, 2.5, 8)
    const columns = compact + (wide - compact) * clamp((w - 390) / 350, 0, 1)
    pitchX = Math.max(w / columns, h / 7)
    const width = pitchX / (1 + gutter)
    pitchY = width * (1 / aspect + gutter)
    perspective = Math.max(h * num(options.perspective, 2.55, 1.2, 8), h * 1.14 * Math.tan(tilt))
    camera.style.perspective = perspective + 'px'
    plane.style.setProperty('--pw', width + 'px')
    plane.style.setProperty('--ph', width / aspect + 'px')
    plane.style.setProperty('--corner', width * num(options.corner, 3.6, 0, 24) / 100 + 'px')
    plane.style.setProperty('--type', width * 0.184 * num(options.captionScale, 1, 0.48, 1.7) + 'px')
    lens.style.setProperty('--blur', num(options.edgeBlur, 2.2, 0, 6) * Math.min(1.7, w / 700) + 'px')
    bounds = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>unproject(x * w * 0.5, y * h * 0.5))
    for (const tile of displayed.values()) { tile.remove(); reserve.push(tile) }
    displayed.clear()
    paint()
  }
  function paint() {
    if (!bounds || !count) return
    plane.style.transform = 'rotateX(' + tilt + 'rad) rotateZ(' + angle + 'rad) translate3d(' + -centre.x * pitchX + 'px,' + -centre.y * pitchY + 'px,0)'
    // Intersect each row with the inverse-projected viewport. The corner at
    // the back of the sheet needs more prints than the one in front.
    const bottom = Math.floor(centre.y + Math.max(...bounds.map(p => p.y)) + 0.72)
    const top = Math.ceil(centre.y + Math.min(...bounds.map(p => p.y)) - 0.72)
    const visible = new Set()
    for (let row = top; row <= bottom; row++) {
      const min = row - centre.y - 0.72, max = row - centre.y + 0.72
      const xs = []
      for (let k = 0; k < 4; k++) {
        const a = bounds[k], b = bounds[(k + 1) % 4]
        if (min <= a.y && a.y <= max) xs.push(a.x)
        for (const line of [min, max]) {
          if ((a.y > line) === (b.y > line)) continue
          xs.push(a.x + (b.x - a.x) * (line - a.y) / (b.y - a.y))
        }
      }
      if (!xs.length) continue
      const start = Math.ceil(centre.x + Math.min(...xs) - shift(row) - 0.72)
      const end = Math.floor(centre.x + Math.max(...xs) - shift(row) + 0.72)
      for (let col = start; col <= end; col++) {
        const key = col + ',' + row
        visible.add(key)
        if (displayed.has(key)) continue
        const tile = poster(at(col, row))
        tile.style.left = (col + shift(row)) * pitchX + 'px'
        tile.style.top = row * pitchY + 'px'
        displayed.set(key, tile)
      }
    }
    for (const [key, tile] of displayed) {
      if (visible.has(key)) continue
      displayed.delete(key)
      tile.remove()
      reserve.push(tile)
    }
  }
  let pointer = null, frame = 0, goal = null
  function stop() {
    win.cancelAnimationFrame(frame)
    frame = 0
  }
  function go(target) {
    stop()
    goal = target
    const origin = centre
    const dx = goal.x - origin.x, dy = goal.y - origin.y
    const distance = Math.hypot(dx, dy)
    const finish = () => {
      frame = 0
      centre = goal
      paint()
      announce()
    }
    if (motion.matches || !settle || distance < 0.001) return finish()
    const begin = win.performance.now()
    const duration = settle * clamp(Math.sqrt(distance), 0.55, 1.8)
    function tick(now) {
      const t = clamp((now - begin) / duration, 0, 1)
      if (t >= 1) return finish()
      const progress = 1 - (1 - t) ** 3
      centre = { x: origin.x + dx * progress, y: origin.y + dy * progress }
      paint()
      frame = win.requestAnimationFrame(tick)
    }
    frame = win.requestAnimationFrame(tick)
  }
  listen(motion, 'change', () => { if (frame) go(goal) })
  listen(shell, 'keydown', event => {
    if (pointer || !count || event.metaKey || event.ctrlKey || event.altKey) return
    const current = frame ? goal : nearest(centre)
    const target = navigate(current, event.key)
    if (!target) return
    event.preventDefault()
    go(target)
  })
  listen(shell, 'pointerdown', event => {
    if (pointer || event.button !== 0 || !event.isPrimary || !count || !w || !h) return
    stop()
    const rect = shell.getBoundingClientRect()
    const x = (event.clientX - rect.left) * w / rect.width - w / 2
    const y = (event.clientY - rect.top) * h / rect.height - h / 2
    pointer = {
      id:event.pointerId, rect, down:unproject(x, y), origin:centre, x, y,
      vx:0, vy:0, last:event.timeStamp, moved:false, hit:hitTest(event, x, y)
    }
    shell.classList.add('is-held')
    shell.setPointerCapture(pointer.id)
  })
  listen(shell, 'pointermove', event => {
    const p = pointer
    if (p?.id !== event.pointerId) return
    const x = (event.clientX - p.rect.left) * w / p.rect.width - w / 2
    const y = (event.clientY - p.rect.top) * h / p.rect.height - h / 2
    if (!p.moved && Math.hypot(x - p.x, y - p.y) < 4) return
    p.moved = true
    const point = unproject(x, y)
    const next = { x:p.origin.x + p.down.x - point.x, y:p.origin.y + p.down.y - point.y }
    const dt = Math.max(8, event.timeStamp - p.last)
    p.vx = 0.48 * p.vx + 0.52 * (next.x - centre.x) / dt
    p.vy = 0.48 * p.vy + 0.52 * (next.y - centre.y) / dt
    p.last = event.timeStamp
    centre = next
    paint()
  })
  function release(event) {
    const p = pointer
    if (p?.id !== event.pointerId) return
    pointer = null
    shell.classList.remove('is-held')
    if (!p.moved && event.type === 'pointerup' && p.hit) return go(p.hit)
    const drift = !motion.matches && event.type === 'pointerup' && event.timeStamp - p.last < 100
    go(nearest({
      x:centre.x + (drift ? clamp(100 * p.vx, -1.35, 1.35) : 0),
      y:centre.y + (drift ? clamp(100 * p.vy, -1.35, 1.35) : 0)
    }))
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(shell, type, release)
  const observer = new win.ResizeObserver(layout)
  observer.observe(shell)
  layout()
  announce()
  return () => {
    events.abort()
    observer.disconnect()
    stop()
    shell.remove()
  }
}
