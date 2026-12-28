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
  const shell = el('div', 'expanding-catalogue', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#f3ede0')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#213b36')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#e6c27d')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 580
  shell.style.setProperty('--duration', duration + 'ms')
  const seats = Array.isArray(options.items) ? options.items.filter(p => p?.image) : []
  if (!seats.length) return () => shell.remove()
  const wrap = i => (i % seats.length + seats.length) % seats.length
  let selected = wrap(Math.round(options.initial || 0))
  el('h2', '', shell, options.heading)
  const belt = el('div', 'belt', shell)
  const controls = el('div', 'controls', shell)
  const backward = button('previous', controls, 'Previous item', '←')
  const count = el('span', '', controls)
  count.setAttribute('aria-live', 'polite')
  const forward = button('next', controls, 'Next item', '→')
  controls.hidden = seats.length < 2
  const cards = seats.map(seat => {
    const card = button('entry', belt, seat.name)
    const photo = el('span', 'photo', card)
    const img = image('', photo, seat.image, seat.alt)
    img.style.objectPosition = clamp(seat.focus ?? 50, 0, 100) + '% 50%'
    el('span', 'caption', photo, seat.name)
    const text = el('span', 'facts', card)
    el('strong', '', text, seat.name)
    for (const line of seat.notes || []) {
      const row = el('span', 'field', text)
      el('small', '', row, line.label)
      el('span', '', row, line.value)
    }
    return card
  })
  let drag = null, suppress = false
  let half = 1, gap = 1, vertical = false
  const offset = (i, phase) => {
    const len = seats.length
    const diff = (i - selected - phase) % len
    return diff > len / 2 ? diff - len : diff < -len / 2 ? diff + len : diff
  }
  const paint = (phase = 0) => {
    const spacing = half + gap
    count.textContent = String(selected + 1).padStart(2, '0') + ' / ' + String(seats.length).padStart(2, '0')
    cards.forEach((card, i) => {
      const d = offset(i, phase)
      const open = 1 - Math.min(1, Math.abs(d))
      const x = d * spacing + (vertical ? 0 : Math.sign(d) * .5 * half * (1 - open))
      const far = Math.abs(d) > 1.99
      const jump = Math.abs(Number(card.dataset.distance || 0) - d) > 2
      card.dataset.distance = String(d)
      card.classList.toggle('skip', far || jump)
      card.classList.toggle('chosen', selected === i)
      card.classList.toggle('left', d < 0)
      card.style.setProperty('--shift', x + 'px')
      card.style.setProperty('--size', (vertical ? half : half * (1 + open)) + 'px')
      card.style.setProperty('--fade', String(clamp(1.95 - Math.abs(d), 0, 1)))
      card.setAttribute('aria-pressed', String(i === selected))
      card.tabIndex = i === selected ? 0 : -1
      card.setAttribute('aria-label', seats[i].name + (i === selected ? '. ' + (seats[i].notes || []).map(x => x.label + ', ' + x.value).join('. ') : ''))
    })
  }
  const select = (i, focus) => {
    selected = wrap(i)
    paint()
    if (focus) cards[selected].focus({ preventScroll: true })
  }
  const resize = () => {
    vertical = shell.clientWidth < shell.clientHeight * .95
    const w = belt.clientWidth
    gap = w * (vertical ? .035 : .014)
    half = vertical ? Math.min(w * .77, belt.clientHeight * .8) : Math.min(w * .276, belt.clientHeight * .79)
    belt.style.setProperty('--half', half + 'px')
    paint()
  }
  listen(backward, 'click', () => select(selected - 1))
  listen(forward, 'click', () => select(selected + 1))
  listen(belt, 'click', e => {
    const i = cards.indexOf(e.target.closest('button'))
    if (i !== -1 && (!suppress || !e.detail)) select(i, !e.detail)
  })
  listen(shell, 'keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    select(selected + (e.key === 'ArrowRight' ? 1 : -1), belt.contains(e.target))
  })
  listen(belt, 'pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    suppress = false
    drag = { start: e.clientX, id: e.pointerId }
  })
  listen(belt, 'pointermove', e => {
    if (drag?.id !== e.pointerId) return
    const dx = drag.start - e.clientX
    if (Math.abs(dx) < 6 && !suppress) return
    suppress = true
    if (!belt.hasPointerCapture(e.pointerId)) belt.setPointerCapture(e.pointerId)
    belt.classList.add('dragging')
    paint(clamp(dx / Math.max(1, half), -1, 1))
  })
  const settle = e => {
    if (drag?.id !== e.pointerId) return
    const dx = drag.start - e.clientX
    drag = null
    belt.classList.remove('dragging')
    select(selected + (e.type === 'pointerup' && Math.abs(dx) > Math.min(50, .22 * half) ? Math.sign(dx) : 0))
  }
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(win, t, settle)
  const observer = new win.ResizeObserver(resize)
  observer.observe(belt)
  resize()
  return () => {
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
