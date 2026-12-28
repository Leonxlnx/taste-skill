export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'frame-gather'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Photo story. Scroll or press the arrow keys to gather the frames.')
  const canvas = doc.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const track = doc.createElement('div')
  const view = doc.createElement('div')
  track.append(view)
  view.append(canvas)
  stage.append(track)
  root.append(stage)
  const ctx = canvas.getContext('2d')
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const lifetime = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, { signal: lifetime.signal })
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))
  const number = (v, fallback, min, max) => Number.isFinite(v) ? clamp(v, min, max) : fallback
  const speed = number(options.speed, 1, 0, 4)
  const pointer = { x: .5, y: .5, down: false, inside: false }
  let w = 0, h = 0, dpr = 1, clock = 0, raf = 0, last = 0
  let alive = true, visible = true, activeId = null

  function node(tag, name, parent, text) {
    const item = doc.createElement(tag)
    item.className = name
    if (text !== undefined) item.textContent = text
    parent.append(item)
    return item
  }
  function words(values, fallback) {
    return Array.isArray(values) && values.length ? values.map(value => String(value ?? '')) : fallback
  }
  function asset(value) {
    if (!value || typeof value !== 'string') return ''
    if (/^data:image\/(?:png|jpeg|webp|avif);base64,[A-Za-z0-9+/]+=*$/.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (url.username || url.password) return ''
      if (url.origin === win.location.origin && ['http:', 'https:', 'file:', 'blob:'].includes(url.protocol)) return url.href
    } catch {}
    return ''
  }

  const photos = (Array.isArray(options.images) ? options.images : []).map(value => {
    const img = doc.createElement('img')
    listen(img, 'load', () => { if (alive && w && h) { layout(); invalidate() } })
    const src = asset(value)
    if (src) img.src = src
    return img
  })

  function cover(g, img, x, y, width, height, zoom = 1, cx = .5, cy = .5) {
    if (!img?.naturalWidth || !img.naturalHeight || width <= 0 || height <= 0) return
    const factor = Math.max(width / img.naturalWidth, height / img.naturalHeight) * Math.max(1, zoom)
    const sw = width / factor, sh = height / factor
    const left = clamp(cx) * (img.naturalWidth - sw), top = clamp(cy) * (img.naturalHeight - sh)
    g.drawImage(img, left, top, sw, sh, x, y, width, height)
  }

  const colors = words(options.colors, ['#051534','#fcf0d7','#ddabed'])
  const chosen = Math.round(number(options.feature, Math.floor(photos.length / 2), 0, Math.max(0, photos.length-1)))
  const spacing = number(options.gap, .039, .01, .13)
  stage.style.backgroundColor = colors[0] || '#051534'
  view.style.color = colors[1] || '#fcf0d7'
  const heading = node('h2', '', view)
  node('span', '', heading, options.title || 'Open')
  node('em', '', heading, options.italic || 'Water')
  const caption = node('div', 'gather-copy', view)
  const label = node('p', 'gather-feature', caption, options.headline || 'Amber bell')
  label.style.color = colors[2] || '#ddabed'
  node('p', 'gather-story', caption, options.description || 'Two jellyfish suspended in the dark.')
  let progress = 0, target = 0
  function scroll() {
    target = clamp(stage.scrollTop / Math.max(1, stage.scrollHeight-stage.clientHeight))
    invalidate()
  }
  listen(stage, 'scroll', scroll)
  function layout() { scroll() }
  function press() {}
  function handleKey(event) {
    const max = stage.scrollHeight-stage.clientHeight
    const by = event.shiftKey ? .24 : .13
    switch(event.key) {
      case 'Home': stage.scrollTop = 0; break
      case 'End': stage.scrollTop = max; break
      case 'ArrowDown':
      case 'ArrowRight': stage.scrollTop += max*by; break
      case 'ArrowUp':
      case 'ArrowLeft': stage.scrollTop -= max*by; break
      case 'PageDown':
      case ' ':
      case 'Enter': stage.scrollTop += max*(event.shiftKey ? -.48 : .48); break
      case 'PageUp': stage.scrollTop -= max*.48; break
      default: return false
    }
    scroll()
    return true
  }
  function draw(dt, reduced) {
    progress += (target - progress) * (reduced || speed === 0 ? 1 : 1 - Math.exp(-dt*speed*12))
    if (Math.abs(progress-target) < .0006) progress = target
    const ease = v => { const t = clamp(v); return t*t*(3-2*t) }
    const p = progress
    const shrink = ease(p / .51)
    const stack = ease((p - .07) / .56)
    const lift = ease((p - .39) / .52)
    const portrait = w < h
    const size = (portrait ? .53 : .198)*w
    const imageWidth = size + (Math.min(w*(portrait ? .65:.266),h*.52)-size)*lift
    const imageHeight = size*.88+(Math.min(h*.465,imageWidth*(portrait?1.31:1.04))-size*.88)*lift
    const y = h*((portrait?.58:.737)*(1-lift)+(portrait?.427:.385)*lift)
    const stride = size + w*spacing
    heading.style.transform = 'translateY('+(-shrink*h*(portrait?.099:.094))+'px) scale('+(1-(portrait?.72:.815)*shrink)+')'
    heading.lastElementChild.style.transform = 'translateX('+(-shrink*33)+'%)'
    const reveal = ease((p - .63) / .37)
    caption.style.opacity = String(reveal)
    caption.style.top = (y + imageHeight*.29 + (1-reveal)*h*.16)+'px'
    ctx.clearRect(0, 0, w, h)
    const count = Math.min(7, photos.length)
    for (let i = Math.floor(count / 2); i >= 0; i--) {
      const offsets = i===0 ? [0] : [-i,i]
      for (const offset of offsets) {
        if (!photos.length || Math.abs(offset) > (photos.length-1)/2 && offset > 0) continue
        const photo = photos[(chosen+offset+photos.length)%photos.length]
        const x = w*.5 + offset*stride*(1-stack)
        const width = offset === 0 ? imageWidth : size*(1-stack*.17)
        const height = offset === 0 ? imageHeight : size*.88*(1-stack*.17)
        ctx.globalAlpha = offset === 0 ? 1 : 1-ease((stack-.7)/.3)
        if (ctx.globalAlpha > 0) cover(ctx, photo, x-width/2, y-height/2, width, height, 1 + .14 * Math.sin(lift*Math.PI))
      }
    }
    ctx.globalAlpha = 1
    return progress !== target
  }

  function render(now) {
    raf = 0
    if (!alive || !visible || !w || !h || doc.hidden) return
    const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60
    last = now
    if (!motion.matches) clock += dt * speed
    const moving = draw(dt, motion.matches)
    if (!motion.matches && moving) invalidate()
  }

  function invalidate() {
    if (alive && visible && !raf && !doc.hidden) raf = win.requestAnimationFrame(render)
  }

  function resize() {
    const width = stage.clientWidth, height = stage.clientHeight
    if (!width || !height) { w = h = 0; return }
    w = width
    h = height
    dpr = Math.min(win.devicePixelRatio || 1, 2, Math.sqrt(3200000 / (w * h)))
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    layout()
    invalidate()
  }

  function input(event) {
    if (event.target.closest?.("button,input,select,a,textarea") && activeId === null) return
    if (!event.isPrimary || (activeId !== null && activeId !== event.pointerId)) return
    const rect = stage.getBoundingClientRect()
    pointer.x = clamp((event.clientX - rect.left) / rect.width)
    pointer.y = clamp((event.clientY - rect.top) / rect.height)
    pointer.inside = true
    if (event.type === 'pointerdown') {
      activeId = event.pointerId
      stage.setPointerCapture(activeId)
      pointer.down = true
      press()
    }
    invalidate()
  }

  function release(event) {
    if (activeId !== event.pointerId) return
    activeId = null
    pointer.down = false
    if (event.pointerType === 'touch' || event.type === 'pointercancel') pointer.inside = false
    invalidate()
  }

  listen(stage, 'pointermove', input)
  listen(stage, 'pointerdown', input)
  listen(stage, 'pointerup', release)
  listen(stage, 'pointercancel', release)
  listen(stage, 'lostpointercapture', release)
  listen(stage, 'pointerleave', () => { if (!pointer.down) pointer.inside = false; invalidate() })
  listen(stage, 'keydown', event => {
    if (event.target !== stage) return
    if (event.altKey || event.metaKey || event.ctrlKey) return
    if (handleKey(event)) { event.preventDefault(); invalidate(); return }
    const step = event.shiftKey ? .16 : .055
    switch (event.key) {
      case 'ArrowLeft': pointer.x = clamp(pointer.x - step); break
      case 'ArrowRight': pointer.x = clamp(pointer.x + step); break
      case 'ArrowUp': pointer.y = clamp(pointer.y - step); break
      case 'ArrowDown': pointer.y = clamp(pointer.y + step); break
      case 'Home': pointer.x = pointer.y = .5; break
      case 'Enter':
      case ' ':
        if (!pointer.down) { pointer.down = true; press() }
        break
      default: return
    }
    event.preventDefault()
    pointer.inside = true
    invalidate()
  })
  listen(stage, 'keyup', event => {
    if (event.key === ' ' || event.key === 'Enter') { pointer.down = false; invalidate() }
  })
  listen(stage, 'blur', () => { pointer.down = false; pointer.inside = false; invalidate() })
  listen(motion, 'change', invalidate)
  listen(doc, 'visibilitychange', () => { last = 0; invalidate() })
  const dimensions = new win.ResizeObserver(resize)
  const intersection = new win.IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    last = 0
    invalidate()
  })
  dimensions.observe(stage)
  intersection.observe(stage)
  resize()

  return () => {
    alive = false
    lifetime.abort()
    dimensions.disconnect()
    intersection.disconnect()
    win.cancelAnimationFrame(raf)
    stage.remove()
  }
}
