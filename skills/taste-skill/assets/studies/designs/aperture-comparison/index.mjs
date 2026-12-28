function localMedia(doc, value) {
  if (typeof value !== 'string' || !value.trim()) return ''
  try {
    if (/^data:image\/(?:png|jpeg|webp|avif);base64,[A-Za-z0-9+/]+=*$/.test(value)) return value
    const url = new URL(value, doc.baseURI)
    return ['https:', 'http:', 'blob:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''
  } catch { return '' }
}

const limit = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
const percent = n => (Number.isFinite(n) ? limit(n, 0, 100) : 50) + '%'

export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  const plates = Array.isArray(options.plates) ? options.plates : []
  const duration = Number.isFinite(options.duration) ? limit(options.duration, 0, 4000) : 300
  const shift = Number.isFinite(options.slideDuration) ? limit(options.slideDuration, 0, 4000) : 320
  const el = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const shell = el('div', 'aperture-comparison', root)
  const colour = (value, fallback) => win.CSS.supports('color', value || '') ? value : fallback
  const values = {
    font: options.font || 'Arial, sans-serif',
    base: colour(options.background, '#000000'),
    track: colour(options.track, '#333336'),
    ink: colour(options.ink, '#f5f5f7'),
    muted: colour(options.muted, '#a8a8ad'),
    accent: colour(options.accent, '#ffd500'),
    slide: shift + 'ms'
  }
  for (const [key, value] of Object.entries(values)) shell.style.setProperty('--ac-' + key, value)
  const content = el('div', 'ac-editorial', shell)
  const frame = el('div', 'ac-frame', content)
  const strip = el('div', 'ac-strip', content)
  const controls = el('div', 'ac-choices', strip)
  controls.setAttribute('role', 'group')
  controls.setAttribute('aria-label', options.label || 'Compare photographs')
  const highlight = el('div', 'ac-highlight', controls)
  highlight.setAttribute('aria-hidden', 'true')
  const caption = el('p', 'ac-caption', content)
  caption.setAttribute('aria-live', 'polite')
  caption.setAttribute('aria-atomic', 'true')
  const word = el('b', '', caption)
  const heading = el('strong', '', caption)
  const text = doc.createTextNode('')
  caption.append(text)
  let current = -1, portrait, fade, captionFade, pointer
  const images = plates.map(item => {
    const img = el('img', 'ac-image', frame)
    img.draggable = false
    img.alt = item.alt || ''
    return img
  })
  const buttons = plates.map((item, index) => {
    const button = el('button', 'ac-button', controls, item.setting)
    button.type = 'button'
    listen(button, 'click', () => show(index))
    listen(button, 'keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const step = {
        ArrowLeft: index - 1, ArrowRight: index + 1,
        Home: 0, End: plates.length - 1
      }[e.key]
      if (!Number.isInteger(step)) return
      e.preventDefault()
      const next = (step + plates.length) % plates.length
      buttons[next].focus({ preventScroll: true })
      show(next)
    })
    return button
  })

  function position(smooth) {
    const button = buttons[current]
    if (!button) return
    const left = button.offsetLeft
    const width = button.offsetWidth
    highlight.style.left = left + 'px'
    highlight.style.width = width + 'px'
    if (strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({
        left: left + (width - strip.clientWidth) / 2,
        behavior: smooth && !reduce.matches ? 'smooth' : 'instant'
      })
    }
  }

  function measure() {
    const phone = shell.clientWidth <= shell.clientHeight
    if (portrait !== phone) {
      portrait = phone
      images.forEach((img, i) => {
        const item = plates[i]
        const src = localMedia(doc, phone && item.phoneImage) || localMedia(doc, item.image)
        if (src && img.src !== src) img.src = src
        const crop = phone && item.phoneCrop || item.crop
        img.style.objectPosition = percent(crop?.[0]) + ' ' + percent(crop?.[1])
      })
    }
    position(false)
  }
  function finish() {
    fade?.cancel()
    captionFade?.cancel()
    images.forEach((img, i) => img.classList.toggle('ac-current', i === current))
  }
  function show(index) {
    if (index === current || !plates[index]) return
    const old = current
    current = index
    finish()
    const item = plates[index]
    const incoming = images[index]
    // Keep the outgoing photograph opaque until the new one covers it.
    frame.append(incoming)
    images.forEach((img, i) => img.setAttribute('aria-hidden', String(i !== index)))
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
    word.textContent = String(item.setting || '')
    heading.textContent = ' ' + String(item.heading || '')
    text.textContent = ' ' + String(item.caption || '')
    position(old !== -1)
    if (old === -1 || reduce.matches || !duration) return
    const previous = images[old]
    previous.classList.add('ac-current')
    fade = incoming.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration, easing: 'cubic-bezier(.33,1,.68,1)'
    })
    fade.onfinish = () => {
      if (current !== old) previous.classList.remove('ac-current')
    }
    captionFade = caption.animate([{ opacity: .04 }, { opacity: 1 }], { duration, easing: 'ease-out' })
  }

  listen(frame, 'pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || plates.length < 2) return
    pointer = e
    frame.setPointerCapture(e.pointerId)
  })
  listen(frame, 'pointerup', e => {
    if (e.pointerId !== pointer?.pointerId) return
    const dx = e.clientX - pointer.clientX
    if (Math.abs(dx) > Math.max(34, Math.abs(e.clientY - pointer.clientY))) {
      show((current + (dx < 0 ? 1 : -1) + plates.length) % plates.length)
    }
    pointer = null
  })
  listen(frame, 'lostpointercapture', () => { pointer = null })
  listen(reduce, 'change', finish)
  measure()
  show(limit(Math.round(Number(options.initial) || 0), 0, plates.length - 1))
  const observer = new win.ResizeObserver(measure)
  observer.observe(shell)
  observer.observe(controls)
  controls.classList.add('ac-ready')
  return () => {
    events.abort()
    observer.disconnect()
    finish()
    shell.remove()
  }
}
