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
  const shell = el('div', 'logo-ribbon', root)
  const color = (key, fallback) => {
    const value = options[key]
    shell.style.setProperty('--' + key, typeof value === 'string' && win.CSS.supports('color', value) ? value : fallback)
  }
  color('paper', '#f9faf8')
  color('ink', '#111820')
  color('stroke', '#d6dbd8')
  const duration = number(options.duration, 355, 0, 3000)
  function mediaURL(source) {
    if (typeof source !== 'string' || !source.trim()) return null
    if (/^data:image\/(?:png|webp|avif|jpeg|gif);base64,[A-Za-z0-9+/]+=*$/.test(source)) return source
    try {
      const url = new URL(source, doc.baseURI)
      if (['http:', 'https:', 'blob:'].includes(url.protocol) && !url.username && !url.password) return url.href
    } catch {}
    return null
  }
  const defaultLabel = 'Wordmarks'
  const items = (Array.isArray(options.marks) ? options.marks : []).filter(mark => mark && typeof mark.label === 'string')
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
  const track = el('div', 'track', port)
  track.setAttribute('role', 'list')
  const anchor = Math.round(number(options.start, 0, 0, Math.max(items.length - 1, 0)))
  const bias = number(options.align, 50, 0, 100) / 100
  const center = item => item.offsetLeft + item.offsetWidth / 2
  function nearest() {
    const target = port.scrollLeft + bias * port.clientWidth
    let best = 0
    for (let i = 1; i < track.children.length; i++) {
      if (Math.abs(center(track.children[i]) - target) < Math.abs(center(track.children[best]) - target)) best = i
    }
    return best
  }
  function position(index) {
    const item = track.children[index]
    return (item ? center(item) : 0) - bias * port.clientWidth
  }
  let current = anchor, measured = false, previousWidth = 0, previousTrack = 0
  function layout() {
    if (!port.clientWidth || !track.children.length) return
    if (previousWidth === port.clientWidth && previousTrack === track.offsetWidth) return
    stop()
    previousWidth = port.clientWidth
    previousTrack = track.offsetWidth
    port.scrollLeft = position(measured ? current : anchor)
    measured = true
  }
  listen(port, 'scroll', () => {
    if (measured && !frame) current = nearest()
  })
  listen(port, 'keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || !track.children.length) return
    const count = track.children.length
    const next = frame ? current : nearest()
    const last = port.scrollWidth - port.clientWidth
    if (event.key === 'Home') current = 0
    else if (event.key === 'End') current = count - 1
    else if (event.key === 'ArrowRight') current = Math.min(next + 1, count - 1)
    else if (event.key === 'ArrowLeft') current = Math.max(next - 1, 0)
    else return
    event.preventDefault()
    const left = current === 0 ? 0 : current === count - 1 ? last : position(current)
    moveTo(Math.max(0, Math.min(left, last)), 0)
  })
  for (const mark of items) {
    const cell = el('div', 'cell', track)
    cell.setAttribute('role', 'listitem')
    const src = mediaURL(mark.src)
    const size = number(mark.size, 10, 3, 35)
    const word = el('span', 'word', cell, mark.label)
    word.style.fontSize = size + 'cqw'
    if (mark.italic) word.style.fontStyle = 'italic'
    word.style.fontWeight = String(number(mark.weight, 760, 100, 1000))
    word.style.letterSpacing = number(mark.tracking, -0.05, -0.13, 0.3) + 'em'
    if (typeof mark.font === 'string' && /^[a-z0-9 _-]{1,60}$/i.test(mark.font)) {
      word.style.fontFamily = '"' + mark.font + '", Arial, sans-serif'
    }
    if (!src) continue
    const logo = el('img', 'logo', cell)
    logo.alt = mark.label
    logo.draggable = false
    logo.style.width = Math.min(78, size * 4.2) + '%'
    word.hidden = true
    listen(logo, 'error', () => {
      logo.remove()
      word.hidden = false
    })
    logo.src = src
  }
  layout()
  const observer = new win.ResizeObserver(layout)
  observer.observe(port)
  observer.observe(track)
  return () => {
    events.abort()
    stop()
    observer.disconnect()
    shell.remove()
  }
}
