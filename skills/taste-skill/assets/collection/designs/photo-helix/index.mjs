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

  const shell = node(root, 'div', 'photo-helix')
  shell.setAttribute('role', 'region')
  shell.setAttribute('aria-label', options.label || 'Photo helix')
  const selectable = count > 1 || (count === 1 && typeof options.onOpen === 'function')
  shell.tabIndex = selectable ? 0 : -1
  const valid = (field, value, fallback) => typeof value === 'string' && win.CSS.supports(field, value) ? value : fallback
  shell.style.backgroundColor = valid('color', options.paper, '#090708')
  shell.style.color = valid('color', options.ink, '#fff9ee')
  const space = node(shell, 'div', 'coil')
  space.setAttribute('aria-hidden', 'true')
  const text = node(shell, 'div', 'lockup')
  text.style.fontFamily = valid('font-family', options.font, 'Inter Tight') + ', sans-serif'
  if (options.title) node(text, 'span', 'first').textContent = options.title
  const second = node(text, 'span', 'second')
  if (options.joiner) {
    const accent = node(second, 'em', 'accent')
    accent.style.fontFamily = valid('font-family', options.accentFont, 'Newsreader') + ', serif'
    accent.textContent = options.joiner + ' '
  }
  if (options.subtitle) node(second, 'span', 'ending').textContent = options.subtitle
  const status = node(shell, 'span', 'description')
  status.setAttribute('aria-live', 'polite')
  status.setAttribute('aria-atomic', 'true')
  const depth = num(options.depth, 0.31, 0.12, 0.46)
  const landscape = num(options.aspect, 0.755, 0.47, 1.65)
  const framed = options.frameTitle === true && text.textContent.trim().length > 0
  const portrait = num(options.compactAspect, framed ? Math.min(landscape, 0.75) : landscape, 0.47, 1.65)
  const reverseLight = num(options.reverseLight, 0.37, 0.06, 1)
  const settle = num(options.settle, 510, 0, 1800)
  const desktop = num(options.perTurn, 12, 7, 24)
  const compact = num(options.compactPerTurn, 8, 6, 18)
  let flat, edge = 0
  function needsProjection() {
    // A renderer can accept CSS 3D while flattening it at paint time.
    // Compare siblings in one layout read so ancestor scale cancels out.
    const probes = [0, radius].map(z => {
      const probe = node(space, 'i', '')
      probe.style.cssText = 'position:absolute;top:50%;left:50%;visibility:hidden;height:10px;width:10px;transform:translateZ(' + z + 'px)'
      return probe
    })
    const [far, near] = probes.map(p => p.getBoundingClientRect().width)
    for (const p of probes) p.remove()
    return far > 0 && near <= far * 1.04
  }
  let position = Math.round(num(options.start, 0, 0, Math.max(0, count - 1)))
  let radius = 0, stride = 1, angle, step = 1, offset, half, turn = 12
  let elevation = position, front = position
  const pool = []
  let last = -1, pointer = null, approach = 0, cancelIntro = null
  function announce() {
    if (!count) return
    const i = mod(front, count)
    if (i === last) return
    last = i
    status.textContent = (i + 1) + ' / ' + count + ' ' + (pictures[i].alt || '')
    if (typeof options.onChange === 'function') options.onChange(i, pictures[i])
  }
  function layout() {
    const w = shell.clientWidth, h = shell.clientHeight
    if (!w || !h || !count) return
    // A tangent to the circular cross-section sets the apparent silhouette.
    // The projected radius is R / sqrt(1 - (R / perspective)^2).
    const blend = clamp(Math.min((w - 390) / 445, (w / h - 0.75) / 0.66), 0, 1)
    const aspect = portrait + blend * (landscape - portrait)
    let perTurn = Math.round(compact + blend * (desktop - compact))
    // Break the repeating columns in a short edit. The sequence itself stays intact.
    if (framed && count > 1 && perTurn % count === 0) perTurn += perTurn < 18 ? 1 : -1
    turn = perTurn
    angle = Math.PI * 2 / perTurn
    const diameter = w * (num(options.width, 82, 42, 98) / 100 + 0.045 * (1 - blend))
    radius = diameter * 0.5 * Math.sqrt(1 - depth ** 2)
    const facet = 2 * radius * Math.tan(angle * 0.5)
    text.style.fontSize = clamp(Math.min(w * 0.018, h * 0.035), 13, 44) * num(options.titleScale, 1, 0.5, 3) + 'px'
    const rise = Math.max(num(options.rise, 0.248, 0.09, 0.6), 1.2 / perTurn)
    const preferred = (num(options.focusY, 66, 27, 73) / 100 - 0.5) * h * (1 - depth)
    const bound = h * 0.47 * (1 - depth)
    let width = Math.min(facet * num(options.fill, 0.67, 0.36, 0.93), h * 0.76 * (1 - depth) * aspect)
    let height = width / aspect
    if (framed) {
      // Work out where each rotating corner crosses the measured title, not
      // just where the middle photograph stops. All lengths are in CSS px.
      const pad = clamp(h * 0.01, 4, 14)
      const reach = Math.min(text.offsetWidth / 2 + pad, radius * 0.7)
      const air = Math.min(text.offsetHeight / 2 + pad, bound * 0.36)
      const nominal = height
      for (let pass = 0; pass < 5; pass++) {
        const halfWidth = height * aspect / 2
        const a = radius - reach * depth * halfWidth / radius
        // At the horizontal boundary a sin(t) + b cos(t) = reach.
        const edge = b => Math.asin(Math.min(1, reach / Math.hypot(a, b))) - Math.atan2(b, a)
        const near = edge(reach * depth - halfWidth)
        const back = edge(-reach * depth - halfWidth)
        const n = Math.max(0, near / angle)
        const f = perTurn / 2 - back / angle
        const lower = air * (1 - depth * Math.cos(near) + depth * halfWidth / radius * Math.sin(near))
        const upper = air * (1 + depth * Math.hypot(1, halfWidth / radius))
        const distance = Math.max(0.5, f - n)
        const limit = Math.min(bound - lower - n * h / 41,
          (bound - lower) / (1 + n * rise),
          ((bound - lower) * distance - n * (lower + upper)) / f)
        const next = clamp(limit, 0.17 * h * (1 - depth), nominal)
        if (pass < 4 && Math.abs(next - height) > 0.05) {
          height = Math.min(nominal, (next + height) / 2)
          continue
        }
        height = Math.min(next, height)
        step = Math.max(height * rise, h / 41, (height + lower + upper) / distance)
        offset = clamp(preferred, height / 2 + lower + n * step, bound - height / 2)
        step = Math.max(step, (offset + height / 2 + upper) / f)
        width = height * aspect
        break
      }
    } else {
      step = Math.max(height * rise, h / 41)
      offset = clamp(preferred, -bound + height / 2, bound - height / 2)
    }
    stride = Math.max(30, radius * Math.sin(angle) / (1 - depth * Math.cos(angle)))
    if (!flat) space.style.perspective = radius / depth + 'px'
    if (flat === undefined) {
      flat = needsProjection()
      if (flat) {
        space.style.perspective = 'none'
        space.style.transformStyle = 'flat'
        space.style.zIndex = '0'
      }
    }
    edge = width / 2
    space.style.setProperty('--pw', width + 'px')
    space.style.setProperty('--ph', height + 'px')
    space.style.setProperty('--corner', width * num(options.rounding, 3.6, 0, 22) / 100 + 'px')
    // Recycle only outside the farthest visible edge, accounting for the tilt.
    half = count === 1 ? 0 : Math.ceil((h * 0.5 * (1 + depth * 1.5) + height * 0.5 + Math.abs(offset)) / step) + 1
    const size = 2 * half + 1
    while (pool.length > size) pool.pop().tile.remove()
    while (pool.length < size) {
      const tile = node(space, 'div', 'print')
      const img = node(tile, 'img', 'frame')
      img.alt = ''
      img.draggable = false
      pool.push({ tile, img, source: -1 })
    }
    paint()
  }
  function paint() {
    if (!radius) return
    const anchor = Math.round(elevation)
    let nearest = Infinity
    for (let i = anchor - half; i <= anchor + half; i++) {
      const entry = pool[mod(i, pool.length)]
      const index = mod(i, count)
      if (entry.source !== index) {
        const item = pictures[index]
        entry.source = index
        entry.img.style.objectPosition = item.focus
        entry.img.src = item.src
      }
      const d = i - position
      const a = (d - 0.405 * approach) * angle
      const z = Math.cos(a)
      const exposure = reverseLight + (1 - reverseLight) * ((z + 1) / 2) ** 2.45
      const sine = Math.sin(a), x = radius * sine, y = offset + (i - elevation - 0.405 * approach) * step * (1 - 0.31 * approach)
      const score = (1 - z) * 2 + Math.abs(y - offset) / (radius + 1)
      if (score < nearest) {
        front = i
        nearest = score
      }
      entry.tile.dataset.slot = i
      if (flat) {
        // Project both ends of the horizontal midline, preserving the tilt and
        // sorting the near faces in front even in a software-only renderer.
        const k = 1 - z * depth, t = sine * depth / radius
        const d = k * k - (edge * t) ** 2
        const xx = (x * k - z * t * edge * edge) / d
        entry.tile.style.transform = 'matrix(' + [(z - depth) / d, -y * t / d, 0, k / d, xx, y * k / d].join(',') + ')'
        entry.tile.style.zIndex = Math.round((z + 1) * 10000)
      } else {
        entry.tile.style.transform = 'translate3d(' + x + 'px,' + y + 'px,' + z * radius + 'px) rotateY(' + a + 'rad)'
      }
      entry.img.style.opacity = exposure.toFixed(3)
      // The plane becomes edge-on when cos(angle) equals radius/perspective.
      if (framed) entry.img.style.transform = z < depth ? 'scaleX(-1)' : ''
    }
  }
  let frame = 0, goal = position, targetLevel = elevation, speed = 0
  function stop() {
    win.cancelAnimationFrame(frame)
    frame = 0
  }
  // A turn is smaller than half a slot. The same picture stays in front
  // and its credit remains correct while the intervals open up behind it.
  function begin() {
    const ms = num(options.entrance, 0, 0, 2600)
    if (!ms || framed || !settle || motion.matches || count < 3 || !win.IntersectionObserver) return
    const ready = new win.AbortController()
    const signal = ready.signal
    let visible = false, previous, time = 0, handle = 0
    const finish = () => {
      if (signal.aborted) return
      ready.abort()
      observer.disconnect()
      win.cancelAnimationFrame(handle)
      approach = 0
      paint()
      cancelIntro = null
    }
    const tick = now => {
      handle = 0
      if (signal.aborted || doc.hidden || !visible) return
      if (previous !== undefined) time += clamp(now - previous, 0, 70)
      previous = now
      if (time >= ms) return finish()
      const t = time / ms
      approach = 1 - t * t * (3 - 2 * t)
      paint()
      handle = win.requestAnimationFrame(tick)
    }
    const check = () => {
      if (signal.aborted) return
      if (!visible || doc.hidden) {
        win.cancelAnimationFrame(handle)
        handle = 0
        previous = undefined
        return
      }
      const lead = pool.find(p => Number(p.tile.dataset.slot) === goal)?.img
      if (!lead?.complete || handle) return
      if (!lead.naturalWidth) return finish()
      handle = win.requestAnimationFrame(tick)
    }
    const observer = new win.IntersectionObserver(rows => {
      const row = rows[rows.length - 1]
      const rect = row.boundingClientRect, root = row.rootBounds
      const share = root && rect.height && rect.width
        ? Math.min(1, root.height / rect.height) * Math.min(1, root.width / rect.width) : 1
      visible = row.isIntersecting && row.intersectionRatio >= (time ? 0.01 : 0.42) * share
      check()
    }, { threshold: [0, 0.01, 0.08, 0.14, 0.21, 0.28, 0.35, 0.42] })
    cancelIntro = finish
    // Also cover a parent that was display:none during mount. Descendant
    // loads can belong to a different pool after the first real measurement.
    shell.addEventListener('load', check, { capture: true, signal })
    shell.addEventListener('error', check, { capture: true, signal })
    shell.addEventListener('focusin', finish, { signal })
    doc.addEventListener('visibilitychange', check, { signal })
    motion.addEventListener('change', finish, { signal })
    approach = 1
    paint()
    observer.observe(shell)
  }
  function go(next, level = next, velocity = frame ? speed : 0) {
    cancelIntro?.()
    stop()
    goal = next
    targetLevel = level
    // Drag rotates the coil and changes camera height independently. Keys and
    // taps bring one real print to the sightline by the shortest angular route.
    if (framed && options.snapToFront && targetLevel === goal && Math.abs(goal - position) > count / 2) {
      goal -= Math.round((goal - position) / count) * count
      targetLevel = goal
    }
    const from = framed && options.snapToFront ? position
      : position + Math.round((goal - position) / turn) * turn
    const verticalStart = elevation
    const travel = goal - from, lift = targetLevel - elevation
    const path = Math.hypot(travel, lift * 0.42)
    const finish = () => {
      frame = 0
      speed = 0
      position = goal
      elevation = targetLevel
      paint()
      announce()
    }
    if (motion.matches || !settle || path < 0.001) return finish()
    const start = win.performance.now()
    const duration = settle * clamp(Math.sqrt(path), 0.58, 2.2)
    // A key press starts at rest. A flick inherits the last drag velocity.
    // The quartic reaches the stop with zero velocity AND acceleration.
    const slope = travel ? clamp(velocity * duration / travel, -0.4, 3.8) : 0
    function tick(now) {
      const t = clamp((now - start) / duration, 0, 1)
      if (t >= 1) return finish()
      const tail = 1 - t
      const mix = framed ? 1 - tail ** 3 * (1 + (3 - slope) * t) : 1 - tail ** 3
      speed = travel * tail ** 2 * (slope + 4 * (3 - slope) * t) / duration
      position = from + travel * mix
      elevation = verticalStart + lift * mix
      paint()
      frame = win.requestAnimationFrame(tick)
    }
    frame = win.requestAnimationFrame(tick)
  }
  listen(motion, 'change', () => { if (frame) go(goal, targetLevel) })
  // External controls stay in the surrounding page. A rapid series of steps
  // accumulates from the pending goal even if the previous one is settling.
  listen(root, 'helix:step', event => {
    if (event.target !== root || pointer || count < 2) return
    const by = event.detail
    if (!Number.isSafeInteger(by) || !by) return
    go((frame ? goal : front) + clamp(by, -count, count))
  })
  listen(shell, 'keydown', event => {
    if (pointer || !selectable || event.ctrlKey || event.metaKey || event.altKey) return
    const anchor = frame ? goal : front
    let target
    if ((event.key === 'Enter' || event.key === ' ') && typeof options.onOpen === 'function') {
      event.preventDefault()
      const i = mod(front, count)
      options.onOpen(i, pictures[i])
      return
    }
    if (count < 2) return
    if (event.key === 'Home') target = anchor - mod(anchor, count)
    else if (event.key === 'End') target = anchor + count - 1 - mod(anchor, count)
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = anchor + 1
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = anchor - 1
    else return
    event.preventDefault()
    go(target)
  })
  listen(shell, 'pointerdown', event => {
    if (pointer || !event.isPrimary || event.button !== 0 || !selectable) return
    cancelIntro?.()
    stop()
    pointer = {
      id: event.pointerId, x: event.clientX, y: event.clientY, anchor: position, level: elevation,
      last: event.timeStamp, velocity: 0, moved: false,
      hit: event.target.closest('[data-slot]')?.dataset.slot
    }
    shell.setPointerCapture(pointer.id)
    shell.classList.add('is-held')
  })
  listen(shell, 'pointermove', event => {
    const p = pointer
    if (p?.id !== event.pointerId) return
    const dx = event.clientX - p.x, dy = event.clientY - p.y
    if (!p.moved && Math.hypot(dx, dy) < 4) return
    p.moved = true
    if (count < 2) return
    const next = p.anchor - dx / stride
    const touch = event.pointerType === 'touch'
    elevation = framed && options.snapToFront ? next
      : p.level + (touch ? (next - p.anchor) * 0.6 : -dy * (1 - depth) / step)
    const elapsed = Math.max(8, event.timeStamp - p.last)
    p.velocity = 0.45 * p.velocity + 0.55 * (next - position) / elapsed
    p.last = event.timeStamp
    position = next
    paint()
  })
  function release(event) {
    const p = pointer
    if (p?.id !== event.pointerId) return
    pointer = null
    shell.classList.remove('is-held')
    const tap = !p.moved && event.type === 'pointerup' && p.hit !== undefined
    const coast = event.type === 'pointerup' && !motion.matches && event.timeStamp - p.last < 100
    const extra = coast ? clamp(125 * p.velocity, -2.35, 2.35) : 0
    if (tap) {
      const slot = Number(p.hit)
      if (slot === front && typeof options.onOpen === 'function') {
        const i = mod(front, count)
        options.onOpen(i, pictures[i])
      }
      return go(slot)
    }
    const next = Math.round(position + extra)
    const level = elevation + (event.pointerType === 'touch' ? (next - position) * 0.6 : 0)
    go(next, options.snapToFront ? next : level, coast ? p.velocity : 0)
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(shell, type, release)
  const observer = new win.ResizeObserver(layout)
  observer.observe(shell)
  if (framed) observer.observe(text)
  layout()
  begin()
  announce()
  return () => {
    cancelIntro?.()
    events.abort()
    observer.disconnect()
    stop()
    shell.remove()
  }
}
