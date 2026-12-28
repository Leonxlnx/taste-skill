export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const listeners = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, {signal:listeners.signal})
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  function make(tag, name, parent, text) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  function picture(parent, path, alt = '') {
    const img = make('img', 'photo', parent)
    img.alt = alt
    img.draggable = false
    if (typeof path === 'string' && path.trim()) {
      try {
        const url = new win.URL(path, doc.baseURI)
        if ((url.origin === win.location.origin && ['http:', 'https:', 'file:', 'blob:'].includes(url.protocol)) ||
            /^data:image\/(?:png|webp|jpeg|gif|avif);base64,/i.test(path)) img.src = url.href
      } catch { /* Leave the fallback color in place for invalid paths. */ }
    }
    return img
  }
  const stage = make('div', 'mirror-locale', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 820) || 0)
  function tick(now) {
    frame = 0
    const step = reduce.matches || !duration ? 1 : Math.max(0, now - last) / duration
    last = now
    progress = target > progress ? Math.min(target, progress + step) : Math.max(target, progress - step)
    draw(progress)
    if (progress !== target) frame = win.requestAnimationFrame(tick)
  }
  function go(to) {
    target = to
    if (frame) win.cancelAnimationFrame(frame)
    last = win.performance.now()
    tick(last)
  }
  stage.style.setProperty('--paper', options.paper || '#f2e7d6')
  stage.style.setProperty('--ink', options.ink || '#fffae9')
  const cover = make('button', 'cover', stage)
  const left = options.left || {}
  const right = options.right || {}
  function face(passage, next, direction) {
    const layer = make('span', 'fill face', cover)
    layer.dir = direction
    layer.lang = passage.language || ''
    picture(layer, options.image)
    const head = make('span', 'head', layer)
    make('span', 'name', head, passage.heading)
    const swap = make('span', 'swap', head, next.name)
    swap.lang = next.language || ''
    swap.dir = direction === 'ltr' ? 'rtl' : 'ltr'
    make('span', 'statement', layer, passage.text)
    return layer
  }
  const front = face(left, right, 'ltr')
  const back = face(right, left, 'rtl')
  let drag = null, moved = false
  function draw(p) {
    const edge = (1 - ease(p)) * 100
    back.style.clipPath = 'inset(0 0 0 ' + edge + '%)'
    front.setAttribute('aria-hidden', String(p >= .5))
    back.setAttribute('aria-hidden', String(p < .5))
    const [active,other] = p < .5 ? [left,right] : [right,left]
    cover.setAttribute('aria-label', [active.heading,active.text,other.name].filter(Boolean).join(' · '))
    cover.lang = active.language || ''
  }
  listen(cover, 'pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    moved = false
    drag = {x:event.clientX, start:progress, id:event.pointerId}
    cover.setPointerCapture(event.pointerId)
  })
  listen(cover, 'pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return
    const delta = drag.x - event.clientX
    if (Math.abs(delta) <= 5 && !moved) return
    moved = true
    if (frame) win.cancelAnimationFrame(frame)
    frame = 0
    progress = clamp(drag.start + delta / Math.max(1, cover.clientWidth * .72))
    draw(reduce.matches ? Math.round(progress) : progress)
  })
  function release(event) {
    if (!drag || drag.id !== event.pointerId) return
    drag = null
    if (moved) go(Math.round(progress))
  }
  listen(cover, 'pointerup', release)
  listen(cover, 'lostpointercapture', release)
  listen(cover, 'click', e => {
    if (!moved || !e.detail) go(1 - target)
    moved = false
  })
  listen(cover, 'keydown', e => {
    if (e.key === 'ArrowLeft') go(1)
    if (e.key === 'ArrowRight' || e.key === 'Escape') go(0)
  })
  const resize = new win.ResizeObserver(() => draw(progress))
  resize.observe(stage)
  draw(progress)
  return () => {
    listeners.abort()
    resize.disconnect()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
