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

  const stage = add('section', 'panorama-sequence', root)
  const scroll = add('div', 'ps-scroll', stage)
  scroll.tabIndex = 0
  scroll.setAttribute('role', 'region')
  scroll.setAttribute('aria-label', options.label || '')
  const useColour = (name, value) => {
    if (typeof value === 'string' && win.CSS.supports('color', value)) stage.style.setProperty(name, value)
  }
  useColour('--ps-ink', options.ink)
  useColour('--ps-shade', options.shade)
  stage.style.setProperty('--ps-strength', number(options.shadeStrength, .78, 0, 1))
  const captions = []
  const paragraphs = []
  const series = Array.isArray(options.panels) ? options.panels : []
  for (const panel of series) {
    const source = picture(panel?.image)
    if (!source) continue
    const scene = add('figure', 'ps-scene', scroll)
    const photo = add('img', 'ps-photo', scene)
    const focus = panel.focus || []
    photo.style.objectPosition = number(focus[0], 50, 0, 100) + '% ' + number(focus[1], 50, 0, 100) + '%'
    photo.alt = panel.alt || ''
    photo.draggable = false
    photo.src = source
    if (!panel.title && !panel.text) continue
    scene.classList.add('ps-long')
    const caption = add('figcaption', 'ps-caption', scene)
    const copy = add('div', 'ps-copy', caption)
    if (panel.title) add('h3', 'ps-title', copy).textContent = panel.title
    if (panel.text) add('p', 'ps-text', copy).textContent = panel.text
    captions.push({ scene, caption })
    paragraphs.push(copy)
  }

  const delay = number(options.captionDelay, .14, 0, 1.5)
  const rise = number(options.captionRise, .22, 0, 1)
  let frame = 0
  let height = 0
  function update() {
    frame = 0
    const y = scroll.scrollTop
    for (const line of captions) {
      const travel = y - line.start
      const start = Math.min(line.range * .40, delay * height)
      const span = Math.min(Math.max(1, line.range - start), rise * height)
      const p = motion.matches || line.range < 2 ? 1 :
        clamp((travel - start) / Math.max(1, span), 0, 1)
      // The caption belongs to its photograph. Once its lower edge arrives
      // at the foot of the frame, both leave at the same speed.
      const offset = motion.matches || line.tall ? line.range : clamp(travel, 0, line.range)
      line.caption.style.opacity = String(p)
      line.caption.style.transform = 'translateY(' + (offset + (1 - p) * height * .075) + 'px)'
    }
  }
  function queue() {
    if (!frame) frame = win.requestAnimationFrame(update)
  }
  function layout() {
    height = scroll.clientHeight
    const short = scroll.clientWidth < 710 || scroll.clientWidth < height * .85
    const depth = short ? number(options.phonePanelHeight, 1.42, 1.1, 4) :
      number(options.panelHeight, 2.1, 1.1, 4)
    stage.style.setProperty('--ps-depth', depth * height + 'px')
    for (const [i, line] of captions.entries()) {
      // Expanded copy may need extra space, particularly in a shallow embed.
      line.tall = paragraphs[i].offsetHeight > height * .78
      line.scene.style.minHeight = Math.ceil(paragraphs[i].offsetHeight + height * .32) + 'px'
    }
    for (const line of captions) {
      line.start = line.scene.offsetTop
      line.range = Math.max(0, line.scene.offsetHeight - height)
    }
    if (frame) win.cancelAnimationFrame(frame)
    update()
  }
  listen(scroll, 'scroll', queue, { passive: true })
  listen(motion, 'change', layout)
  const observer = new win.ResizeObserver(layout)
  observer.observe(stage)
  for (const copy of paragraphs) observer.observe(copy)
  layout()
  return () => {
    if (frame) win.cancelAnimationFrame(frame)
    observer.disconnect()
    events.abort()
    stage.remove()
  }
}
