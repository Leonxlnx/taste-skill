export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'cube-takeover'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Rotating photograph. Scroll or press the arrow keys to expand.')
  const track = doc.createElement('div')
  const view = doc.createElement('div')
  track.append(view)
  stage.append(track)
  root.append(stage)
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

  const colors = words(options.colors, ['#252437','#fff0d6'])
  const scale = number(options.scale, 1, .6, 1.65)
  const reach = number(options.peek, 37, 5, 65)
  const turn = number(options.turn, .42, .24, .72)
  stage.style.backgroundColor = colors[0] || '#252437'
  stage.style.color = colors[1] || '#fff0d6'
  const labels = node('div', 'turn-labels', view)
  node('h2','',labels,options.title || 'The first grip')
  node('p','',labels,options.description || 'On the rock face')
  const scene = node('div','turn-scene',view)
  const roller = node('div','turn-roller',scene)
  for(let i=0;i<2;i++) {
    const panel = node('div',i===0?'turn-front':'turn-upper',roller)
    const photo = photos[i] || photos[0]?.cloneNode(false)
    if (photo) {
      photo.alt = ''
      panel.append(photo)
    }
  }
  let target = 0, progress = 0, hover = 0, base = 1
  function scroll() {
    target = clamp(stage.scrollTop / Math.max(1,stage.scrollHeight-stage.clientHeight))
    invalidate()
  }
  listen(stage,'scroll',scroll)
  function layout() {
    base = Math.min(w*(w<h?.69:.193),h*.454)*scale
    scene.style.perspective = Math.max(400,base*4.25)+'px'
    scroll()
  }
  function press() {}
  function handleKey(event) {
    const max = stage.scrollHeight-stage.clientHeight
    const by = event.shiftKey ? .255 : .116
    switch(event.key) {
      case 'Home': stage.scrollTop = 0; break
      case 'End': stage.scrollTop = max; break
      case 'ArrowDown':
      case 'ArrowRight': stage.scrollTop += max*by; break
      case 'ArrowUp':
      case 'ArrowLeft': stage.scrollTop -= max*by; break
      case ' ': case 'Enter':
        stage.scrollTop = target < turn*.97 ? max*turn : target < .999 ? max : 0
        break
      default: return false
    }
    scroll()
    return true
  }
  function draw(dt,reduced) {
    const k = reduced || speed===0 ? 1 : 1-Math.exp(-dt*11*speed)
    const peek = pointer.inside ? clamp((1-pointer.y)*.86+pointer.x*.18+(pointer.down?.5:0)) : 0
    hover += (peek-hover)*k
    progress += (target-progress)*k
    if (Math.abs(target-progress)<.0006) progress=target
    const ease = n=>{const t=clamp(n);return t*t*(3-2*t)}
    const raised = ease(progress/turn)
    const zoom = ease((progress-turn)/(1-turn))
    const width = base+(w-base)*zoom
    const height = base*.9+(h-base*.9)*zoom
    const half = height*.5
    const angle = 90*raised + (1-raised)*(4+hover*reach)
    labels.style.opacity = String(1-ease((progress-turn*.6)/.32))
    roller.style.width = width+'px'
    roller.style.height = height+'px'
    roller.style.transform = 'translate3d(-50%,-50%,'+(-half)+'px) rotateX('+(-angle)+'deg)'
    roller.firstElementChild.style.transform = 'translateZ('+half+'px)'
    roller.lastElementChild.style.transform = 'rotateX(90deg) translateZ('+half+'px)'
    return target!==progress || Math.abs(hover-peek)>.001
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
