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
  const shell = el('div', 'zipper-viewer', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#dbf342')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#201d19')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 510
  shell.style.setProperty('--duration', duration + 'ms')
  const items = (options.views || []).filter(v => v?.src)
  if (!items.length) return () => shell.remove()
  const page = el('div', 'page', shell)
  const display = button('display', page, 'Enlarge photograph')
  const photo = image('photo', display, items[0].src, items[0].title)
  const symbol = el('span', 'symbol', display, '+')
  const track = el('div', 'track', page)
  const seal = button('seal', track, 'Reveal photographs')
  const strip = el('div', 'strip', track)
  const teeth = []
  for (let i = 0; i < 68; i++) {
    const row = el('span', 'teeth', track)
    row.style.top = 94 * i / 68 + '%'
    teeth.push(row)
  }
  const pull = button('pull', track, 'Open photograph strip')
  el('span', 'eye', pull)
  track.prepend(pull)
  const panel = el('div', 'panel', page)
  el('div', 'epoch', panel, options.epoch)
  el('h2', '', panel, options.title)
  el('div', 'medium', panel, options.medium)
  const detail = el('div', 'detail', panel)
  detail.setAttribute('aria-live', 'polite')
  const title = el('strong', '', detail)
  const note = el('p', '', detail)
  let progress = .12, open = false, pointer = null, enlarged = false
  let start, original, frame, selected = 0
  const zoom = value => {
    enlarged = value
    display.setAttribute('aria-label', enlarged ? 'Fit photograph' : 'Enlarge photograph')
    display.setAttribute('aria-pressed', String(enlarged))
    display.classList.toggle('zoom', enlarged)
    symbol.textContent = enlarged ? '−' : '+'
  }
  const buttons = items.map((item, i) => {
    const thumb = button('thumb', strip, item.title)
    image('', thumb, item.src)
    listen(thumb, 'click', () => select(i))
    return thumb
  })
  const select = i => {
    const item = items[i]
    zoom(false)
    buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)))
    title.textContent = item.title
    note.textContent = item.note
    if (selected !== i) {
      selected = i
      const next = buttons[i].firstChild.getAttribute('src')
      if (next) photo.src = next
      photo.alt = item.title
      if (!reduce.matches) photo.animate([{ opacity: .45 }, { opacity: 1 }], { duration })
    }
  }
  const render = value => {
    progress = clamp(value, 0, 1)
    pull.style.top = progress * 93 + '%'
    const edge = progress * 112
    strip.style.clipPath = 'polygon(0 0,100% 0,100% ' + (edge - 18) + '%,50% ' + edge + '%,0 ' + (edge - 18) + '%)'
    teeth.forEach((row, i) => {
      const t = clamp((progress - i / teeth.length) * 5, 0, 1)
      row.style.width = (13 + 78 * t * t * (3 - 2 * t)) + '%'
    })
  }
  const settle = expanded => {
    open = expanded
    pull.setAttribute('aria-expanded', String(open))
    pull.setAttribute('aria-label', open ? 'Close photograph strip' : 'Open photograph strip')
    strip.inert = !open
    seal.tabIndex = -1
    seal.setAttribute('aria-label', pull.getAttribute('aria-label'))
    const from = progress, to = open ? 1 : .08
    win.cancelAnimationFrame(frame)
    if (reduce.matches || !duration) return render(to)
    const begin = win.performance.now()
    const tick = time => {
      const t = clamp((time - begin) / duration, 0, 1)
      render(from + (to - from) * (1 - (1 - t) ** 3))
      if (t < 1) frame = win.requestAnimationFrame(tick)
    }
    frame = win.requestAnimationFrame(tick)
  }
  listen(pull, 'pointerdown', e => {
    if (pointer != null || e.button !== 0) return
    pointer = e.pointerId
    pull.setPointerCapture(pointer)
    win.cancelAnimationFrame(frame)
    start = e.clientY
    original = progress
  })
  listen(pull, 'pointermove', e => {
    if (pointer !== e.pointerId) return
    render(original + (e.clientY - start) / (track.clientHeight * .93))
  })
  listen(pull, 'pointerup', e => {
    if (pointer !== e.pointerId) return
    pointer = null
    settle(Math.abs(start - e.clientY) < 5 ? !open : progress > .5)
  })
  listen(pull, 'lostpointercapture', () => { if (pointer != null) { pointer = null; settle(open) } })
  listen(pull, 'click', e => { if (!e.detail) settle(!open) })
  listen(pull, 'keydown', e => {
    if (['ArrowDown','ArrowUp','Home','End'].includes(e.key)) {
      e.preventDefault()
      settle(['ArrowDown','End'].includes(e.key))
    }
  })
  listen(seal, 'click', () => settle(!open))
  listen(display, 'click', () => zoom(!enlarged))
  listen(display, 'pointermove', e => {
    if (enlarged) {
      const rect = display.getBoundingClientRect()
      photo.style.transformOrigin = (e.clientX - rect.x) / rect.width * 100 + '% ' + (e.clientY - rect.y) / rect.height * 100 + '%'
    }
  })
  select(0)
  render(progress)
  settle(options.expanded ?? false)

  return () => {
    win.cancelAnimationFrame(frame)
    events.abort()
    shell.remove()
  }
}
