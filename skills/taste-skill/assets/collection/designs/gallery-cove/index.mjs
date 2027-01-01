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

  const valid = (key, value, fallback) => typeof value === 'string' && win.CSS.supports(key, value) ? value : fallback
  const shell = node(root, 'div', 'gallery-cove')
  shell.setAttribute('role', 'region')
  shell.setAttribute('aria-label', options.label || 'Photo archive')
  shell.style.backgroundColor = valid('color', options.ground, '#0b0c0d')
  shell.style.color = valid('color', options.ink, '#ffffff')
  shell.style.fontFamily = valid('font-family', options.font, 'Inter Tight') + ', sans-serif'
  shell.style.setProperty('--details', valid('font-family', options.detailFont, 'IBM Plex Mono') + ', monospace')
  shell.style.setProperty('--cove-title', String(num(options.titleWeight,645,100,900)))
  shell.style.setProperty('--cove-detail', String(num(options.detailWeight,400,100,900)))
  shell.tabIndex = count ? 0 : -1
  const wall = node(shell, 'div', 'wall')
  wall.setAttribute('aria-hidden', 'true')
  const status = node(shell, 'span', 'description')
  status.setAttribute('aria-live', 'polite')
  status.setAttribute('aria-atomic', 'true')
  const first = Math.round(num(options.start, 0, 0, Math.max(0, count - 1)))
  const rowStep = count < 2 ? 1 : Math.round(num(options.rowStep, Math.ceil(Math.sqrt(count)), 1, count - 1))
  const aspect = num(options.aspect, 0.916, 0.54, 1.8)
  const gap = num(options.gap, 1.5, 0, 12) / 100
  const edgeLight = num(options.edgeLight, 0.47, 0.12, 1)
  const settle = num(options.settle, 510, 0, 1800)
  const pool = []
  let centre = {x:0, y:0}
  let w, h, horizontal, vertical, distance
  const at = (col, row) => mod(first + col + row * rowStep, count)
  const nearest = ({x, y}) => ({x:Math.round(x), y:Math.round(y)})
  let lastIndex = -1
  function notify(action,index) {
    if(index>=0 && index<count) root.dispatchEvent(new win.CustomEvent('cove:'+action,{detail:{index}}))
  }
  function announce() {
    if (!count) return
    const {x, y} = nearest(centre)
    const index = at(x, y)
    const item = pictures[index]
    if (lastIndex !== index) { lastIndex=index; notify('change',index) }
    const prefix = (index + 1) + ' / ' + count
    status.textContent = [prefix, item.title, item.category, item.subject, item.alt].filter(Boolean).join('. ')
  }
  function navigate(point, key) {
    const {x, y} = point
    if (key === 'ArrowLeft') return {x:x-1, y}
    if (key === 'ArrowRight') return {x:x+1, y}
    if (key === 'ArrowUp') return {x, y:y-1}
    if (key === 'ArrowDown') return {x, y:y+1}
    if (key === 'Home') return {x:-first, y:0}
    if (key === 'End') return {x:count-1-first, y:0}
  }
  // For a regular polygon, the apothem r satisfies pitch = 2 r tan(step/2).
  // Apply that rule independently on each axis. Summing the two resulting
  // depths shares all four corner positions with the neighbouring panels.
  function axis(length, pitch, bend) {
    const extent = Math.ceil(length * 0.5 / pitch + 0.86)
    const step = Math.min(bend * Math.PI / 180, 1.08 / (extent + 0.5))
    const radius = step ? pitch / (2 * Math.tan(step / 2)) : Infinity
    function point(t) {
      if (!step) return {offset:t * pitch, z:0, cos:1, sin:0}
      const angle = t * step, cos = Math.cos(angle), sin = Math.sin(angle)
      return {offset:radius * sin, z:radius * (1 - cos), cos, sin}
    }
    function sag(position) {
      if (!step) return 0
      return radius - Math.sqrt(Math.max(0, radius ** 2 - position ** 2))
    }
    function fraction(position) {
      return step ? Math.asin(clamp(position / radius, -1, 1)) / step : position / pitch
    }
    return { point, sag, fraction, extent, pitch }
  }
  // Intersect a viewing ray with the continuous surface. A bisection keeps
  // pointer movement stable at the corners even for tight camera settings.
  function unproject(x, y) {
    let a = 0, b = 1
    for (let k = 0; k < 15; k++) {
      const t = (a + b) / 2
      if (horizontal.sag(x * t) + vertical.sag(y * t) > distance * (1 - t)) b = t
      else a = t
    }
    return { x:horizontal.fraction(x * a), y:vertical.fraction(y * a) }
  }
  function hitTest(event) {
    const tile = event.target.closest('[data-column]')
    return tile && {x:Number(tile.dataset.column), y:Number(tile.dataset.row)}
  }
  function createPanel() {
    const tile = node(wall, 'div', 'panel')
    const img = node(tile, 'img', 'frame')
    img.alt = ''
    img.draggable = false
    const info = node(tile, 'div', 'label')
    const title = node(info, 'span', 'title')
    const meta = node(info, 'span', 'details')
    return { tile, img, title, meta, index:-1 }
  }
  function layout() {
    w = shell.clientWidth
    h = shell.clientHeight
    if (!w || !h || !count) return
    const cols = num(options.columns, 2.9, 2, 5)
    const compactCols = num(options.compactColumns, 1.47, 1.12, 3)
    const blend = clamp((w - 390) / 480, 0, 1)
    const pitchX = Math.max(h * 0.115, Math.min(w / (compactCols + blend * (cols - compactCols)), h * 0.73 * aspect))
    const width = pitchX / (1 + gap)
    const height = width / aspect
    const pitchY = height + width * gap
    horizontal = axis(w, pitchX, num(options.bendX, 17, 0, 38))
    vertical = axis(h, pitchY, num(options.bendY, 13, 0, 35))
    distance = Math.max(w, h) * num(options.perspective, 1.13, 0.92, 3)
    wall.style.perspective = distance + 'px'
    wall.style.setProperty('--pw', width + 'px')
    wall.style.setProperty('--ph', height + 'px')
    wall.style.setProperty('--corner', width * num(options.rounding, 3.75, 0, 16) / 100 + 'px')
    wall.style.setProperty('--type', clamp(width * 0.057, 15, 54) * num(options.titleScale, 1, 0.6, 1.8) + 'px')
    wall.style.setProperty('--detail', clamp(width * 0.022, 8.5, 18) + 'px')
    wall.style.setProperty('--inset', Math.max(8, width * 0.05) + 'px')
    const size = (horizontal.extent * 2 + 1) * (vertical.extent * 2 + 1)
    while (pool.length > size) pool.pop().tile.remove()
    while (pool.length < size) pool.push(createPanel())
    paint()
  }
  function paint() {
    if (!horizontal || !w || !h) return
    const anchor = nearest(centre)
    const ex = horizontal.extent, ey = vertical.extent
    const cols = 2 * ex + 1, rows = 2 * ey + 1
    for (let row = anchor.y - ey; row <= anchor.y + ey; row++) {
      const dy = row - centre.y, b = vertical.point(dy)
      for (let col = anchor.x - ex; col <= anchor.x + ex; col++) {
        const dx = col - centre.x, a = horizontal.point(dx)
        const panel = pool[mod(row, rows) * cols + mod(col, cols)]
        const { tile, img, title, meta } = panel
        const index = at(col, row)
        if (panel.index !== index) {
          const item = pictures[index]
          img.src = item.src
          img.style.objectPosition = item.focus
          title.textContent = item.title || ''
          meta.textContent = [item.category, item.subject].filter(Boolean).join('\n')
          panel.index = index
        }
        tile.dataset.column = col
        tile.dataset.row = row
        // Both in-plane axes remain tangent to their own circular section.
        // Combining independent slopes keeps adjacent edges exactly parallel.
        const m = [a.cos,0,a.sin,0, 0,b.cos,b.sin,0, 0,0,1,0, a.offset,b.offset,a.z+b.z,1]
        tile.style.transform = 'matrix3d(' + m.join(',') + ')'
        const illumination = edgeLight + (1 - edgeLight) * Math.exp(-1.35 * (dx * dx + dy * dy))
        tile.style.setProperty('--veil', (1 - illumination).toFixed(3))
      }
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
  listen(root, 'cove:seek', event => {
    if (!count || pointer) return
    const here = frame ? goal : nearest(centre)
    const {index,step} = event.detail||{}
    if (Number.isSafeInteger(step)) return go({x:here.x+clamp(step,1-count,count-1),y:here.y})
    if (!Number.isSafeInteger(index)||index<0||index>=count) return
    const d = mod(index-at(here.x,here.y),count)
    go({x:here.x+(d>count/2 ? d-count : d), y:here.y})
  })
  listen(motion, 'change', () => { if (frame) go(goal) })
  listen(shell, 'keydown', event => {
    if (pointer || !count || event.metaKey || event.ctrlKey || event.altKey) return
    const current = frame ? goal : nearest(centre)
    if (options.activate && !frame && (event.key==='Enter'||event.key===' ')) {
      event.preventDefault()
      if(!event.repeat) notify('open',at(current.x,current.y))
      return
    }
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
    if (!p.moved && event.type === 'pointerup' && p.hit) {
      const current = nearest(centre)
      if(options.activate && p.hit.x===current.x && p.hit.y===current.y) {
        go(current)
        notify('open',at(current.x,current.y))
        return
      }
      return go(p.hit)
    }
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
