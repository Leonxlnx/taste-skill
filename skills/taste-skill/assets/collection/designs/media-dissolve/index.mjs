import { firstView } from '../_motion/entry.mjs'

export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const number = (input, fallback, min, max) => Number.isFinite(input) ? Math.min(max, Math.max(min, input)) : fallback
  const el = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const shell = el('div', 'media-dissolve', root)
  const color = (key, fallback) => {
    const value = options[key]
    shell.style.setProperty('--' + key, typeof value === 'string' && win.CSS.supports('color', value) ? value : fallback)
  }
  color('paper', '#f7ecdb')
  const duration = number(options.duration, 680, 0, 3000)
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
  const surface = el('div', 'surface', shell)
  const edge = ['top', 'left', 'right', 'bottom'].includes(options.edge) ? options.edge : 'bottom'
  const anchor = {bottom:'center top', top:'center bottom', left:'right center', right:'left center'}
  const depth = number(options.depth, 37, 0, 100)
  const stops = [[1, 1], [.82, .96], [.65, .82], [.44, .54], [.22, .21], [.08, .045], [0, 0]]
  if (depth > 0) {
    const ramp = stops.map(([offset, alpha]) => 'rgba(0,0,0,' + alpha + ') ' + (100 - depth * offset) + '%')
    surface.style.maskImage = 'linear-gradient(to ' + edge + ', ' + ramp.join(', ') + ')'
    surface.style.maskPosition = anchor[edge]
    surface.style.setProperty('--duration', duration + 'ms')
  }
  const supplied = options.content
  const pictures = []
  let marker = null
  if (supplied?.nodeType === 1 && !supplied.contains(root) && supplied !== shell && !shell.contains(supplied)) {
    if (supplied.parentNode) {
      marker = doc.createComment('media-dissolve')
      supplied.before(marker)
    }
    surface.append(supplied)
    if (supplied.tagName === 'IMG') pictures.push(supplied)
  } else {
    pictures.push(photo(surface, options.image, 'picture'))
  }
  const finish = depth && duration ? firstView(shell, pictures) : null
  return () => {
    finish?.()
    if (supplied?.parentNode === surface) {
      if (marker?.parentNode) marker.replaceWith(supplied)
      else supplied.remove()
    }
    marker?.remove()
    shell.remove()
  }
}
