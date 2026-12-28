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
  const shell = el('div', 'rack-turn', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#c4b8fd')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#251b46')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 575
  shell.style.setProperty('--duration', duration + 'ms')
  const garments = (options.garments || []).filter(g => g?.front && g.back)
  if (!garments.length) return () => shell.remove()
  const room = el('div', 'room', shell)
  const intro = el('div', 'intro', room)
  el('h2', '', intro, options.title)
  el('p', '', intro, options.note)
  const rail = el('div', 'rail', room)
  const modal = el('div', 'modal', shell)
  modal.setAttribute('role','dialog')
  modal.setAttribute('aria-modal','true')
  modal.hidden = true
  const exit = button('exit', modal, 'Close', '×')
  const spin = button('spin', modal, 'Turn the robe')
  const axis = el('span', 'axis', spin)
  let a, b
  const info = el('div', 'info', modal)
  const name = el('div', 'name', info)
  const fabric = el('div', 'fabric', info)
  const faces = el('div', 'faces', info)
  const front = button('front', faces, '', options.front || 'Front')
  const back = button('back', faces, '', options.back || 'Back')
  const cards = garments.map((garment, i) => {
    const card = button('card', rail, garment.name)
    image('', card, garment.front, garment.name)
    el('span', '', card, garment.name)
    listen(card, 'click', () => open(i))
    return card
  })
  let angle = 0, current, pointer = null, start, base
  const set = value => {
    angle = value
    const reverse = !!(Math.abs(Math.round(value / 180)) % 2)
    axis.style.transform = 'rotateY(' + angle + 'deg)'
    front.setAttribute('aria-pressed', String(!reverse))
    back.setAttribute('aria-pressed', String(reverse))
    a.setAttribute('aria-hidden', String(reverse))
    b.setAttribute('aria-hidden', String(!reverse))
  }
  const face = reverse => {
    axis.classList.remove('dragging')
    set(Math.round((angle - reverse * 180) / 360) * 360 + reverse * 180)
  }
  function open(i) {
    current = i
    const garment = garments[i]
    const rect = cards[i].getBoundingClientRect()
    name.textContent = garment.name
    fabric.textContent = garment.fabric
    modal.setAttribute('aria-label', garment.name)
    axis.replaceChildren()
    const first = image('front', axis, garment.front, garment.name + ', front')
    const second = image('reverse', axis, garment.back, garment.name + ', back')
    a = first
    b = second
    modal.hidden = false
    room.inert = true
    room.classList.add('soft')
    axis.classList.add('dragging')
    set(0)
    const target = spin.getBoundingClientRect()
    axis.classList.remove('dragging')
    if (!reduce.matches) spin.animate([
      {transform:'translate(' + (rect.left - target.left) + 'px,' + (rect.top - target.top) + 'px) scale(' + rect.width / target.width + ')'},
      {transform:'translate(0,0) scale(1)'}
    ], {duration, easing:'cubic-bezier(.15,.8,.2,1)'})
    exit.focus({preventScroll:true})
  }
  function close() {
    modal.hidden = true
    room.inert = false
    room.classList.remove('soft')
    pointer = null
    cards[current]?.focus({preventScroll:true})
  }
  listen(exit, 'click', close)
  listen(front, 'click', () => face(0))
  listen(back, 'click', () => face(1))
  listen(modal, 'keydown', e => {
    if (e.key === 'Escape') close()
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') set(angle + (e.key === 'ArrowLeft' ? -180 : 180))
    if (e.key === 'Tab' && e.shiftKey && e.target === exit) { e.preventDefault(); back.focus() }
    if (e.key === 'Tab' && !e.shiftKey && e.target === back) { e.preventDefault(); exit.focus() }
  })
  listen(spin, 'pointerdown', e => {
    if (pointer != null || e.button !== 0) return
    spin.setPointerCapture(e.pointerId)
    pointer = e.pointerId
    start = e.clientX
    base = angle
    axis.classList.add('dragging')
  })
  listen(spin, 'pointermove', e => {
    if (e.pointerId === pointer) set(base + (e.clientX - start) / spin.clientWidth * 290)
  })
  listen(spin, 'pointerup', e => {
    if (e.pointerId !== pointer) return
    pointer = null
    axis.classList.remove('dragging')
    set(Math.abs(e.clientX - start) < 5 ? base + 180 : Math.round(angle / 180) * 180)
  })
  listen(spin, 'lostpointercapture', () => {
    if (pointer != null) {
      pointer = null
      axis.classList.remove('dragging')
      set(base)
    }
  })
  listen(spin, 'click', e => { if (!e.detail) set(angle + 180) })

  return () => {
    events.abort()
    shell.remove()
  }
}
