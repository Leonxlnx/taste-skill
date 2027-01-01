export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const events = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, {signal:events.signal})
  const number = (input, fallback, min, max) => Number.isFinite(input) ? Math.min(max, Math.max(min, input)) : fallback
  const el = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const shell = el('div', 'fading-wall', root)
  if (typeof options.font==='string' && options.font.length<=120) shell.style.fontFamily=options.font
  const color = (key, fallback) => {
    const value = options[key]
    shell.style.setProperty('--' + key, typeof value === 'string' && win.CSS.supports('color', value) ? value : fallback)
  }
  color('paper', '#f1f3f5')
  color('card', '#ffffff')
  color('ink', '#19232f')
  color('stroke', '#dbe0e4')
  color('muted', '#68737d')
  const duration = number(options.duration, 390, 0, 3000)
  function mediaURL(source) {
    if (typeof source !== 'string' || !source.trim()) return null
    if (/^data:image\/(?:png|webp|avif|jpeg|gif);base64,[A-Za-z0-9+/]+=*$/.test(source)) return source
    try {
      const url = new URL(source, doc.baseURI)
      if (['http:', 'https:', 'blob:'].includes(url.protocol) && !url.username && !url.password) return url.href
    } catch {}
    return null
  }
  const defaultLabel = 'Quotes'
  const items = (Array.isArray(options.quotes) ? options.quotes : []).filter(item => item && typeof item.quote === 'string')
  const count = Math.min(items.length, Math.round(number(options.columns, 5, 1, 12)))
  shell.style.setProperty('--across', number(options.sideFade, 21, 0, 40) + 'cqw')
  shell.style.setProperty('--down', number(options.topFade, 34, 0, 60) + 'cqh')
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const port = el('div', 'viewport', shell)
  port.tabIndex = 0
  port.setAttribute('role', 'region')
  port.setAttribute('aria-label', options.label || defaultLabel)
  let frame = 0, drag = null
  const stop = () => {
    win.cancelAnimationFrame(frame)
    frame = 0
  }
  function moveTo(left, top) {
    stop()
    if (reduce.matches || !duration) {
      port.scrollTo(left, top)
      return
    }
    const x = port.scrollLeft, y = port.scrollTop
    const start = win.performance.now()
    const step = now => {
      const t = Math.max(0, Math.min(1, (now - start) / duration))
      const mix = 1 - (1 - t) ** 3
      port.scrollTo(x + (left - x) * mix, y + (top - y) * mix)
      frame = t < 1 ? win.requestAnimationFrame(step) : 0
    }
    frame = win.requestAnimationFrame(step)
  }
  listen(reduce, 'change', stop)
  listen(port, 'wheel', stop)
  listen(port, 'pointerdown', event => {
    stop()
    // Native touch scrolling keeps the platform's momentum and page handoff.
    if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0 || event.shiftKey) return
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: port.scrollLeft, top: port.scrollTop }
    port.setPointerCapture(event.pointerId)
    port.classList.add('dragging')
  })
  listen(port, 'pointermove', event => {
    if (event.pointerId === drag?.id) port.scrollTo(drag.left + drag.x - event.clientX, drag.top + drag.y - event.clientY)
  })
  function endDrag(event) {
    if (event.pointerId !== drag?.id) return
    port.classList.remove('dragging')
    drag = null
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(port, type, endDrag)
  const wall = el('div', 'wall', port)
  const columns = []
  const offsets = [0.14, 0.025, 0.155, 0, 0.18]
  for (let i = 0; i < count; i++) {
    const column = el('div', 'column', wall)
    column.style.setProperty('--offset', String(offsets[i % offsets.length]))
    columns.push(column)
  }
  for (const [i, item] of items.entries()) {
    const card = el('figure', 'note', columns[i % count])
    el('blockquote', 'quote', card, item.quote)
    const byline = el('figcaption', 'byline', card)
    const src = mediaURL(item.image)
    if (src) {
      const img = el('img', 'portrait', byline)
      img.alt = ''
      img.draggable = false
      img.loading = 'lazy'
      img.decoding = 'async'
      listen(img, 'error', () => img.remove())
      img.src = src
    }
    const credit = el('div', 'credit', byline)
    el('span', 'name', credit, item.name)
    if (item.detail) el('span', 'detail', credit, item.detail)
  }
  let width = 0, height = 0
  function layout() {
    if (!columns.length || !port.clientWidth || !port.clientHeight) return
    if (width === port.clientWidth && height === port.clientHeight) return
    stop()
    width = port.clientWidth
    height = port.clientHeight
    const middle = columns[Math.floor(count / 2)]
    const row = height > width * 1.45 ? 2 : 1
    const card = middle.children[Math.min(middle.children.length - 1, row)]
    port.scrollLeft = (port.scrollWidth - width) / 2
    const start = card.getBoundingClientRect().top - port.getBoundingClientRect().top + port.scrollTop
    port.scrollTop = start + card.offsetHeight * .5 - height * .584
  }
  layout()
  const observer = new win.ResizeObserver(layout)
  observer.observe(port)
  listen(port, 'keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || !columns.length) return
    const step = columns[1] ? columns[1].offsetLeft - columns[0].offsetLeft : columns[0].offsetWidth
    let x = port.scrollLeft, y = port.scrollTop
    if (event.key === 'ArrowLeft') x -= step
    else if (event.key === 'ArrowRight') x += step
    else if (event.key === 'ArrowUp') y -= height * .34
    else if (event.key === 'ArrowDown') y += height * .34
    else if (event.key === 'PageUp') y -= height * .72
    else if (event.key === 'PageDown') y += height * .72
    else if (event.key === 'Home') y = 0
    else if (event.key === 'End') y = port.scrollHeight - height
    else return
    event.preventDefault()
    moveTo(x, y)
  })
  return () => {
    events.abort()
    stop()
    observer.disconnect()
    shell.remove()
  }
}
