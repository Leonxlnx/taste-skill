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
  const shell = el('div', 'detail-wheel', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#e4ddc8')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#26372b')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#903a20')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 660
  shell.style.setProperty('--duration', duration + 'ms')
  const parts = Array.isArray(options.parts) ? options.parts.filter(Boolean) : []
  if (!parts.length) return () => shell.remove()
  const head = el('div', 'heading', shell)
  el('span', '', head, options.maker)
  el('h2', '', head, options.title)
  const stage = el('div', 'display', shell)
  const hero = image('hero', stage, options.image, options.alt)
  const scroll = el('div', 'wheel', shell)
  const rack = el('div', 'rack', scroll)
  let pick = clamp(Math.round(options.initial || 0), 0, parts.length - 1)
  let previous = -1
  const centers = parts.map(p => [clamp(p.x || 0, 0, 100), clamp(p.y || 0, 0, 100)])
  const entries = parts.map((p, i) => {
    const row = button('row', rack)
    const preview = el('span', 'preview', row)
    const detail = image('detail', preview, options.image)
    const [x, y] = centers[i]
    const zoom = clamp(p.zoom || 3.8, 1, 8)
    detail.style.transform = 'translate(' + ((50 - x) * zoom) + '%,' + ((50 - y) * zoom) + '%) scale(' + zoom + ')'
    const note = el('span', 'note', row)
    el('b', '', note, p.name)
    el('span', '', note, p.description)
    el('small', '', row, String(i + 1).padStart(2, '0'))
    return row
  })
  let step = 1
  const paint = () => {
    const position = scroll.scrollTop / step
    pick = clamp(Math.round(position), 0, parts.length - 1)
    entries.forEach((node, i) => {
      const weight = Math.max(0, 1 - Math.abs(position - i))
      node.style.setProperty('--weight', String(reduce.matches ? Number(i === pick) : weight))
      node.setAttribute('aria-pressed', String(i === pick))
    })
    if (previous === pick) return
    previous = pick
    const [x, y] = centers[pick]
    const amount = clamp(parts[pick].magnification || 1.22, 1, 2.5)
    stage.classList.toggle('whole', amount === 1)
    hero.style.transformOrigin = x + '% ' + y + '%'
    hero.style.transform = 'scale(' + amount + ')'
  }
  const go = n => {
    const i = clamp(n, 0, parts.length - 1)
    scroll.scrollTo({ top: step * i, behavior: reduce.matches ? 'instant' : 'smooth' })
  }
  entries.forEach((row, i) => {
    listen(row, 'click', () => go(i))
    listen(row, 'keydown', e => {
      const keys = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: parts.length - 1 }
      if (!Object.hasOwn(keys, e.key)) return
      e.preventDefault()
      const target = clamp(keys[e.key], 0, parts.length - 1)
      entries[target].focus({ preventScroll: true })
      go(target)
    })
    listen(row, 'focus', () => {
      if (row.matches(':focus-visible')) go(i)
    })
  })
  let drag
  listen(stage, 'pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    stage.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, y: e.clientY, top: scroll.scrollTop }
    scroll.style.scrollSnapType = 'none'
  })
  listen(stage, 'pointermove', e => {
    if (drag?.id === e.pointerId) scroll.scrollTop = drag.top + drag.y - e.clientY
  })
  const settle = e => {
    if (drag?.id !== e.pointerId) return
    drag = null
    scroll.style.scrollSnapType = ''
    go(Math.round(scroll.scrollTop / step))
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(stage, type, settle)
  listen(scroll, 'scroll', paint)
  const resize = () => {
    step = Math.max(1, entries[0].offsetHeight)
    scroll.scrollTop = pick * step
    paint()
  }
  const observer = new win.ResizeObserver(resize)
  observer.observe(scroll)
  resize()
  return () => {
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
