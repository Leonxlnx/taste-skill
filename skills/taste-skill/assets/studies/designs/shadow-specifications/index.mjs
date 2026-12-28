export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const events = new win.AbortController()
  const listen = (target, type, fn, config = {}) =>
    target.addEventListener(type, fn, { ...config, signal: events.signal })
  const add = (tag, name, target) => {
    const node = doc.createElement(tag)
    node.className = name
    target.append(node)
    return node
  }
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x))
  const number = (value, fallback, min, max) =>
    Number.isFinite(value) ? clamp(value, min, max) : fallback
  const picture = value => {
    if (typeof value !== 'string' || !value.trim()) return null
    try {
      if (/^data:image\/(?:png|jpeg|webp|avif);base64,[A-Za-z0-9+/]+=*$/.test(value)) return value
      const url = new URL(value, doc.baseURI)
      if (['https:', 'http:', 'blob:'].includes(url.protocol) && !url.username && !url.password) return url.href
    } catch { /* Leave an invalid source unloaded. */ }
    return null
  }
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')

  const stage = add('section', 'shadow-specifications', root)
  const scroll = add('div', 'ss-scroll', stage)
  scroll.tabIndex = 0
  scroll.setAttribute('role', 'region')
  scroll.setAttribute('aria-label', options.label || '')
  const colour = (key, value) => {
    if (typeof value === 'string' && win.CSS.supports('color', value)) stage.style.setProperty(key, value)
  }
  colour('--ss-page', options.background)
  colour('--ss-ink', options.textColour)
  const image = add('div', 'ss-image', scroll)
  const photo = add('img', 'ss-photo', image)
  photo.alt = options.alt || ''
  const src = picture(options.image)
  if (src) photo.src = src
  photo.draggable = false
  const focus = options.focus || []
  photo.style.objectPosition = number(focus[0], 50, 0, 100) + '% ' + number(focus[1], 50, 0, 100) + '%'
  photo.style.width = number(options.magnification, 1, 1, 2) * 100 + '%'
  const copy = add('div', 'ss-copy', scroll)
  const notes = add('div', 'ss-notes', copy)
  if (Array.isArray(options.notes)) for (const note of options.notes) {
    if (!note) continue
    const section = add('article', 'ss-note', notes)
    add('h3', 'ss-title', section).textContent = note.title || ''
    add('p', 'ss-description', section).textContent = note.text || ''
  }
  const specs = add('dl', 'ss-specs', copy)
  if (Array.isArray(options.details)) for (const pair of options.details) {
    if (!pair) continue
    const row = add('div', 'ss-pair', specs)
    add('dt', 'ss-label', row).textContent = pair.label || ''
    add('dd', 'ss-value', row).textContent = pair.value || ''
  }

  let pending = 0
  let pin = 0
  let distance = 1
  const shade = number(options.maxShade, .66, 0, .98)
  function shadePhoto() {
    pending = 0
    const progress = clamp((scroll.scrollTop - pin) / distance, 0, 1)
    photo.style.opacity = String(motion.matches ? 1 - shade * .85 : 1 - shade * progress)
  }
  function queue() {
    if (!pending) pending = win.requestAnimationFrame(shadePhoto)
  }
  function layout() {
    const h = scroll.clientHeight
    const phone = scroll.clientWidth < 710 || scroll.clientWidth < .85 * h
    pin = Math.round((phone ? .125 : .31) * h)
    distance = Math.max(1, h * number(options.shadeDistance, .60, .1, 2))
    image.style.height = (phone ? Math.min(h * .62, scroll.clientWidth * 1.53) : h + pin) + 'px'
    image.style.top = -pin + 'px'
    if (pending) win.cancelAnimationFrame(pending)
    shadePhoto()
  }
  listen(scroll, 'scroll', queue, { passive: true })
  listen(motion, 'change', layout)
  const observer = new win.ResizeObserver(layout)
  observer.observe(stage)
  layout()
  return () => {
    if (pending) win.cancelAnimationFrame(pending)
    observer.disconnect()
    events.abort()
    stage.remove()
  }
}
