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
  const shell = el('div', 'portrait-blocks', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#ece8df')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#241933')
  shell.style.setProperty('--backdrop', win.CSS.supports('color', options.backdrop || '') ? options.backdrop : '#c0b9da')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#f2bb51')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 480
  shell.style.setProperty('--duration', duration + 'ms')
  const photos = Array.isArray(options.photos) ? options.photos.filter(p => p?.image).slice(0, 4) : []
  if (!photos.length) return () => shell.remove()
  const stage = el('div', 'display', shell)
  const stack = el('div', 'stack', stage)
  const copy = el('div', 'copy', shell)
  el('h2', '', copy, options.heading)
  el('p', '', copy, options.description)
  const strip = el('div', 'strip', copy)
  const choices = photos.map((photo, i) => {
    const b = button('print', strip, 'Show ' + photo.name)
    image('', b, photo.image)
    el('span', '', b, photo.name)
    listen(b, 'click', () => align(i))
    return b
  })
  const actions = el('div', 'actions', copy)
  const shuffle = button('shuffle', actions, '', 'Shuffle')
  const join = button('join', actions, '', 'Match top')
  const turns = [0, 0, 0]
  const parts = ['Top', 'Middle', 'Base']
  const index = n => ((n % 4) + 4) % 4 % photos.length
  const report = () => {
    choices.forEach((b, i) => b.setAttribute('aria-pressed', String(turns.every(n => index(n) === i))))
    tiles.forEach((tile, i) => tile.setAttribute('aria-label', parts[i] + ' block, ' + photos[index(turns[i])].name + '. Turn to change.'))
  }
  const rotate = (i, amount) => {
    turns[i] += amount
    tiles[i].style.setProperty('--spin', -turns[i] * 90 + 'deg')
    report()
  }
  const align = i => {
    turns.forEach((n, k) => rotate(k, ((i - n) % 4 + 5) % 4 - 1))
  }
  const tiles = parts.map((part, i) => {
    const tile = button('block', stack, part)
    tile.style.setProperty('--row', String(i))
    const drum = el('span', 'drum', tile)
    for (let side = 0; side < 4; side++) {
      const wall = el('span', 'wall', drum)
      wall.style.setProperty('--angle', side * 90 + 'deg')
      image('', wall, photos[index(side)].image)
    }
    let drag
    listen(tile, 'pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return
      tile.setPointerCapture(e.pointerId)
      drag = { id: e.pointerId, start: e.clientX }
      tile.classList.add('turning')
    })
    listen(tile, 'pointermove', e => {
      if (drag?.id !== e.pointerId) return
      const angle = (e.clientX - drag.start) * 90 / tile.clientWidth
      tile.style.setProperty('--spin', -90 * turns[i] + clamp(angle, -170, 170) + 'deg')
    })
    const end = e => {
      if (drag?.id !== e.pointerId) return
      const dx = e.clientX - drag.start
      drag = null
      tile.classList.remove('turning')
      const shift = Math.abs(dx) < 6 ? 1 : -Math.sign(dx) * (Math.abs(dx) > tile.clientWidth * 1.3 ? 2 : 1)
      rotate(i, e.type === 'pointerup' ? shift : 0)
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(tile, type, end)
    listen(tile, 'click', e => { if (!e.detail) rotate(i, 1) })
    listen(tile, 'keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        rotate(i, e.key === 'ArrowLeft' ? 1 : -1)
      }
    })
    return tile
  })
  listen(shuffle, 'click', () => {
    turns.forEach((n, i) => rotate(i, 1 + Math.floor(Math.random() * 3)))
    if (turns.every(n => index(n) === index(turns[0]))) rotate(1, 1)
  })
  listen(join, 'click', () => align(index(turns[0])))
  report()
  const observer = new win.ResizeObserver(() => stack.style.setProperty('--half', stack.clientWidth / 2 + 'px'))
  observer.observe(stack)
  return () => {
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
