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
  const shell = el('div', 'layered-media', root)
  const color = (key, fallback) => {
    const value = options[key]
    shell.style.setProperty('--' + key, typeof value === 'string' && win.CSS.supports('color', value) ? value : fallback)
  }
  color('paper', '#165860')
  color('edgeColor', 'rgba(255,255,255,0.65)')
  const duration = number(options.duration, 620, 0, 3000)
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
  shell.style.setProperty('--duration', duration + 'ms')
  shell.style.setProperty('--radius', number(options.radius, 1, 0, 10) + 'cqw')
  const pictures = [photo(shell, options.background, 'scenery')]
  for (const key of ['primary', 'inset']) {
    const frame = el('div', 'window ' + key, shell)
    pictures.push(photo(frame, options[key], 'picture'))
  }
  const finish = duration ? firstView(shell, pictures) : null
  return () => {
    finish?.()
    shell.remove()
  }
}
