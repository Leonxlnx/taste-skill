const bounded = (n, fallback, low, high) =>
  Math.max(low, Math.min(high, Number.isFinite(n) ? n : fallback))

function safeSource(input, doc) {
  if (typeof input !== 'string' || !input.trim()) return ''
  if (/^data:image\/(?:png|jpeg|webp|avif);base64,/i.test(input)) return input
  try {
    const url = new URL(input, doc.baseURI)
    if (/^(https?|blob):$/.test(url.protocol) || (url.protocol === 'file:' && doc.location.protocol === 'file:')) return url.href
  } catch {}
  return ''
}

// The same travel time applies to every mask. Only the launch time changes.
// Return clip paths separately so a host can reuse the wipe over live media.
export function cornerMasks(progress, timing) {
  const count = timing.colors.length
  const gap = bounded(timing.stagger, 0.12, 0, 0.6)
  const exponent = bounded(timing.curve, 3, 1, 5)
  const time = bounded(progress, 0, 0, 1) * (1 + count * gap)
  const bottom = !timing.corner?.startsWith('top')
  const left = !timing.corner?.endsWith('right')
  return Array.from({ length: count + 1 }, (_, index) => {
    const t = bounded(time - index * gap, 0, 0, 1)
    const inset = Number((100 * (1 - t) ** exponent).toFixed(5)) + '%'
    return 'inset(' + [bottom ? inset : '0%', left ? inset : '0%',
      bottom ? '0%' : inset, left ? '0%' : inset].join(' ') + ')'
  })
}

export function createWipe(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const images = (options.images || []).filter(frame => safeSource(frame?.src, doc))
  const count = images.length
  const interactive = !!options.interactive && count > 1
  const stage = doc.createElement(interactive ? 'button' : 'div')
  stage.className = 'corner-wipe'
  if (interactive) stage.type = 'button'
  else stage.setAttribute('role', 'img')
  root.append(stage)
  const timing = { ...options, colors: Array.isArray(options.colors) ? options.colors : [] }
  const duration = bounded(options.duration, 1250, 0, 10000)
  const panels = images.map(frame => {
    const node = doc.createElement('img')
    node.src = safeSource(frame.src, doc)
    node.draggable = false
    node.alt = ''
    node.style.objectPosition = bounded(frame.focusX, 50, 0, 100) + '% ' +
      bounded(frame.focusY, 50, 0, 100) + '%'
    stage.append(node)
    return node
  })
  const bands = count > 1 ? timing.colors.map((color, i) => {
    const layer = doc.createElement('span')
    layer.style.backgroundColor = color
    layer.style.zIndex = String(1 + i)
    stage.append(layer)
    return layer
  }) : []
  const cleanups = []
  function listen(element, type, fn) {
    element.addEventListener(type, fn)
    cleanups.push(() => element.removeEventListener(type, fn))
  }
  let alive = true, animation = 0, position = 0, pair = -1
  let goal = 0, drag = null, suppress = false
  const wrap = value => count ? ((value % count) + count) % count : 0
  function paint(value) {
    if (!alive || !count) return
    position = count === 1 ? 0 : value
    const base = Math.floor(position)
    const index = wrap(base), next = wrap(base + 1)
    const progress = position - base
    if (index !== pair) {
      pair = index
      panels.forEach((image, i) => {
        image.style.visibility = i === index || i === next ? 'visible' : 'hidden'
        image.style.zIndex = String(i === index ? 0 : bands.length + 1)
        if (i === index) image.style.clipPath = 'none'
      })
      const label = interactive ? (options.nextLabel || 'Next image') + '. ' : ''
      stage.setAttribute('aria-label', label + images[index].alt)
    }
    if (count < 2) return
    const masks = cornerMasks(progress, timing)
    bands.forEach((band, i) => { band.style.clipPath = masks[i] })
    panels[next].style.clipPath = masks[bands.length]
  }
  function stop() {
    win.cancelAnimationFrame(animation)
    animation = 0
  }
  function change() {
    const index = wrap(Math.round(position))
    stage.dispatchEvent(new win.CustomEvent('wipe:change',{bubbles:true,detail:{index,alt:images[index].alt}}))
    options.onChange?.(index, images[index])
  }
  function settle(target, instant = false) {
    if (!alive || count < 2) return
    stop()
    goal = target
    const distance = target - position
    const from = position
    const start = win.performance.now()
    const length = Math.abs(distance) * duration
    function move(now) {
      if (!alive) return
      const t = instant || reduced.matches || !length ? 1 : bounded((now - start) / length, 1, 0, 1)
      if (t >= 1) {
        animation = 0
        paint(wrap(target))
        change()
      } else {
        paint(from + t * distance)
        animation = win.requestAnimationFrame(move)
      }
    }
    move(start)
  }
  function step(direction = 1) {
    if (drag || count < 2) return
    settle(direction === -1 ? Math.ceil(position) - 1 : Math.floor(position) + 1)
  }
  function seek(progress, fromIndex = Math.floor(position)) {
    if (!alive) return
    drag = null
    stop()
    paint(wrap(Math.trunc(Number.isFinite(fromIndex) ? fromIndex : 0)) + bounded(progress, 0, 0, 1))
  }
  seek(options.progress, options.initialIndex)
  listen(root, 'wipe:step', event => {
    const by = event.detail?.direction
    if (by === -1 || by === 1) step(by)
  })
  listen(root, 'wipe:seek', event => {
    const index = event.detail?.index
    if (!Number.isInteger(index) || index < 0 || index >= count) return
    const p = event.detail?.progress
    const old = wrap(Math.round(position))
    if (Number.isFinite(p)) {
      seek(p, index)
      if (old !== wrap(Math.round(position))) change()
    } else {
      seek(0, index)
      change()
    }
  })
  listen(reduced, 'change', () => { if (reduced.matches && animation) settle(goal, true) })
  if (interactive) {
    const sign = options.corner?.endsWith('right') ? -1 : 1
    listen(stage, 'keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      step(event.key === 'ArrowRight' ? 1 : -1)
    })
    listen(stage, 'click', event => {
      if (!(suppress && event.detail)) step()
      suppress = false
    })
    listen(stage, 'pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary) return
      suppress = false
      if (reduced.matches) return
      drag = { id: event.pointerId, x: event.clientX, moved: false,
        width: Math.max(1, stage.getBoundingClientRect().width) }
      stage.setPointerCapture(event.pointerId)
    })
    listen(stage, 'pointermove', event => {
      if (drag?.id !== event.pointerId) return
      const delta = sign * (event.clientX - drag.x)
      if (!drag.moved && Math.abs(delta) < 6) return
      if (!drag.moved) {
        drag.moved = true
        drag.start = position
        stop()
      }
      const offset = bounded(delta / (drag.width * 0.75), 0, -1, 1)
      const previous = Math.ceil(drag.start) - 1
      const next = Math.floor(drag.start) + 1
      paint(bounded(drag.start + offset, drag.start, previous, next))
    })
    function release(event) {
      if (drag?.id !== event.pointerId) return
      const saved = drag
      drag = null
      if (!saved.moved) return
      suppress = true
      if (event.type !== 'pointerup') paint(saved.start)
      else {
        const d = position - saved.start
        const destination = Math.abs(d) < 0.12 ? Math.round(position)
          : d > 0 ? Math.floor(saved.start) + 1 : Math.ceil(saved.start) - 1
        settle(destination)
      }
    }
    listen(stage, 'pointerup', release)
    listen(stage, 'pointercancel', release)
    listen(stage, 'lostpointercapture', release)
  }
  function destroy() {
    if (!alive) return
    alive = false
    stop()
    drag = null
    cleanups.splice(0).forEach(release => release())
    stage.remove()
  }
  return { seek, step, destroy }
}

export function mount(root, options = {}) {
  return createWipe(root, options).destroy
}
