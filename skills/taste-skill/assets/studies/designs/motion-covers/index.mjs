export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
  const el = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const button = (cls, parent, label, caption) => {
    const node = el('button', cls, parent, caption)
    node.type = 'button'
    if (label) node.setAttribute('aria-label', label)
    return node
  }
  const image = (cls, parent, source, alt = '') => {
    const node = el('img', cls, parent)
    node.alt = alt
    node.draggable = false
    if (typeof source !== 'string' || !source.trim()) return node
    try {
      const url = new URL(source, doc.baseURI)
      if ((['http:', 'https:', 'blob:'].includes(url.protocol) && !url.username && !url.password) ||
        /^data:image\/(?:png|webp|avif|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(source)) node.src = url.href
    } catch {}
    return node
  }
  const shell = el('div', 'motion-covers', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#e6d6c6')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#182530')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 660
  shell.style.setProperty('--duration', duration + 'ms')
  const photos = Array.isArray(options.covers) ? options.covers.filter(p => p?.image) : []
  if (!photos.length) return () => shell.remove()
  const stack = el('div', 'stack', shell)
  const stage = button('deck', stack)
  const loop = Number.isFinite(options.loop) ? clamp(options.loop, 1000, 30000) : 6200
  shell.style.setProperty('--loop', loop + 'ms')
  let current = 0, drag = null, finishing = false, disposed = false
  let animations = []
  const wrap = k => (k % photos.length + photos.length) % photos.length
  const cards = photos.map(photo => {
    const card = el('span', 'cover', stage)
    if (win.CSS.supports('color', photo.stock || '')) card.style.backgroundColor = photo.stock
    card.setAttribute('aria-hidden', 'true')
    const window = el('span', 'window', card)
    image('', window, photo.image)
    return card
  })
  const position = (i, k, shift) => {
    const depth = Math.abs(k)
    const awake = depth === 0
    const reveal = awake ? 0 : Math.max(0, -Math.sign(k) * shift)
    const x = awake ? shift * 86 : Math.sign(k) * (18 + 32 * reveal)
    const y = awake ? -Math.abs(shift) * 3 : 1
    const angle = awake ? shift * 12 : Math.sign(k) * (5 + reveal * 6)
    const scale = awake ? 1 : .82 + .11 * reveal
    cards[i].style.transform = 'translate(' + x + '%,' + y + '%) rotate(' + angle + 'deg) scale(' + scale + ')'
  }
  const paint = (shift = 0) => {
    stage.setAttribute('aria-label', photos[current].label + '. Next cover')
    cards.forEach((card, i) => {
      const k = i === current ? 0 : i === wrap(current + 1) ? 1 : i === wrap(current - 1) ? -1 : 2
      card.hidden = k === 2
      card.classList.toggle('front', !k)
      card.style.zIndex = String(k === 0 ? 3 : k * shift < 0 ? 2 : 1)
      if (!card.hidden) position(i, k, shift)
    })
  }
  const rest = () => {
    stage.classList.remove('moving')
    paint()
  }
  const turn = async sign => {
    if (finishing || photos.length < 2) { rest(); return }
    finishing = true
    const old = current
    const next = wrap(current + sign)
    const durationMs = reduce.matches ? 0 : duration
    stage.classList.add('moving')
    // A card clears the stack before passing behind the next cover.
    const transition = async (card, frames, fraction) => {
      if (!durationMs || disposed) return
      const animation = card.animate(frames, {
        duration: durationMs * fraction, easing: 'cubic-bezier(.27,.75,.19,1)', fill: 'both'
      })
      animations.push(animation)
      await animation.finished.catch(() => {})
    }
    const outgoing = cards[old], incoming = cards[next]
    const before = outgoing.style.transform
    const beside = 'translate(' + (-sign * 107) + '%,-6%) rotate(' + (-sign * 13) + 'deg) scale(.93)'
    await transition(outgoing, [{ transform: before }, { transform: beside }], .48)
    if (disposed) return
    const from = incoming.style.transform
    for (const a of animations) a.cancel()
    animations = []
    current = next
    paint()
    await Promise.all([
      transition(outgoing, [{ transform: beside }, { transform: outgoing.style.transform }], .52),
      transition(incoming, [{ transform: from }, { transform: incoming.style.transform }], .52)
    ])
    if (disposed) return
    for (const a of animations) a.cancel()
    animations = []
    finishing = false
    rest()
  }
  listen(stage, 'pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || finishing) return
    stage.setPointerCapture(e.pointerId)
    drag = { start: e.clientX, id: e.pointerId }
    stage.classList.add('moving')
  })
  listen(stage, 'pointermove', e => {
    if (drag?.id === e.pointerId) paint(clamp((e.clientX - drag.start) / stage.clientWidth, -1.12, 1.12))
  })
  const end = e => {
    if (drag?.id !== e.pointerId) return
    const dx = e.clientX - drag.start
    drag = null
    if (e.type !== 'pointerup' || (Math.abs(dx) < 28 && Math.abs(dx) > 5)) rest()
    else turn(dx > 5 ? -1 : 1)
  }
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(stage, t, end)
  listen(stage, 'click', e => { if (!e.detail && !finishing) turn(1) })
  listen(stage, 'keydown', e => {
    if (!finishing && !drag && ['ArrowRight','ArrowLeft'].includes(e.key)) {
      e.preventDefault()
      turn(e.key === 'ArrowRight' ? 1 : -1)
    }
  })
  paint()
  return () => {
    disposed = true
    for (const a of animations) a.cancel()
    events.abort()
    shell.remove()
  }
}
