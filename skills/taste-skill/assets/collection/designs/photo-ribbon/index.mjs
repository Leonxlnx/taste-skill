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
  const shell = el('div', 'photo-ribbon', root)
  const color = (key, fallback) => {
    const value = options[key]
    shell.style.setProperty('--' + key, typeof value === 'string' && win.CSS.supports('color', value) ? value : fallback)
  }
  color('paper', '#f3ece0')
  const duration = number(options.duration, 470, 0, 3000)
  function mediaURL(source) {
    if (typeof source !== 'string' || !source.trim()) return null
    if (/^data:image\/(?:png|webp|avif|jpeg|gif);base64,[A-Za-z0-9+/]+=*$/.test(source)) return source
    try {
      const url = new URL(source, doc.baseURI)
      if (['http:', 'https:', 'blob:'].includes(url.protocol) && !url.username && !url.password) return url.href
    } catch {}
    return null
  }
  function photo(parent, item, cls) {
    const img = el('img', cls, parent)
    img.alt = item?.alt || ''
    img.draggable = false
    const src = mediaURL(item?.src)
    if (src) img.src = src
    img.style.objectPosition = number(item?.x, 50, 0, 100) + '% ' + number(item?.y, 50, 0, 100) + '%'
    return img
  }
  const defaultLabel = 'Photos'
  const items = (Array.isArray(options.images) ? options.images : []).filter(item => mediaURL(item?.src))
  shell.style.setProperty('--gap', number(options.gap, 1, 0, 12) + 'cqw')
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  // A fixed strip keeps the whole sequence visible. The caller can vary the
  // relative widths on a cue without moving the visitor's scroll position.
  if (options.fit === 'row') {
    const row = el('div', 'track fitted', shell)
    row.setAttribute('role','list')
    row.setAttribute('aria-label', options.label || defaultLabel)
    row.style.setProperty('--time', duration + 'ms')
    row.style.setProperty('--slots', Math.max(1,items.length))
    const normalize = values=>{
      const total=values.reduce((sum,n)=>sum+n,0)
      return values.map(v=>v/total*values.length)
    }
    const weights = normalize(items.map(item=>number(item.ratio,1,.05,30)))
    const cells = items.map((item,i)=>{
      const cell = el('div','frame',row)
      cell.setAttribute('role','listitem')
      cell.style.setProperty('--share', weights[i])
      photo(cell,item,'picture')
      return cell
    })
    let last = weights
    listen(root,'ribbon:mix',event=>{
      if(event.target!==root)return
      const next = event.detail == null ? weights : event.detail.weights
      if(!Array.isArray(next)||next.length!==cells.length)return
      if(Array.from(next).some(n=>!Number.isFinite(n)||n<0)||!next.some(n=>n>0))return
      // Fractions below a total of one would otherwise leave unused flex space.
      const shares=normalize(next)
      if(!shares.some(n=>n>0))return
      for(const [i,cell] of cells.entries()){
        if(shares[i]!==last[i])cell.style.setProperty('--share',shares[i])
        if(shares[i]===0)cell.setAttribute('aria-hidden','true')
        else cell.removeAttribute('aria-hidden')
      }
      last=shares
    })
    return ()=>{events.abort();shell.remove()}
  }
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
  let bias = number(options.align, 50, 0, 100) / 100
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
    bias = number(port.clientHeight > port.clientWidth ? options.portraitAlign : options.align, 50, 0, 100) / 100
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
  for (const item of items) {
    const cell = el('div', 'frame', track)
    cell.setAttribute('role', 'listitem')
    cell.style.setProperty('--ratio', number(item.ratio, 1, 0.32, 2.5))
    photo(cell, item, 'picture')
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
