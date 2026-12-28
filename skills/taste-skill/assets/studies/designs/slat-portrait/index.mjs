export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'slat-portrait'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Sliding photo strips. Move with arrows and hold Space to align.')
  const canvas = doc.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  stage.append(canvas)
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

  const photo = doc.createElement('img')
  listen(photo, 'load', () => {
    if (alive && w && h) { layout(); invalidate() }
  })
  const source = asset(options.image)
  if (source) photo.src = source

  const colors = words(options.colors, ['#ebedce','#19332e','#fc591f'])
  const background = colors[0] || '#ebedce', ink = colors[1] || '#19332e', accent = colors[2] || '#fc591f'
  const cut = Math.round(number(options.bands, 33, 9, 60))
  const travel = number(options.travel, .27, .05, .72)
  const scan = number(options.scan, .35, 0, .85)
  stage.style.backgroundColor = background
  stage.style.color = ink
  const head = node('h2', '', stage)
  node('span', '', head, options.title || 'Last light')
  node('em', '', head, options.italic || 'on concrete')
  const note = node('div', 'slat-note', stage)
  node('p', '', note, options.body || 'Above a concrete bowl at sunset.')
  node('p', 'slat-credit', note, options.credit || '')
  let bx = 0, by = 0, bw = 0, bh = 0, small = false, lines = []
  pointer.x = .725
  pointer.y = .48
  const still = doc.createElement('canvas')
  function layout() {
    small = w / h < 1.01
    bw = small ? Math.min(w * .77, h * .49) : Math.min(w * .352, h * .743)
    bh = small ? Math.min(h * .565, bw * 1.9) : h * .954
    bx = w * (small ? .5 : .702) - bw/2
    by = h * (small ? .501 : .5) - bh/2
    still.width = Math.max(1, Math.round(bw*dpr))
    still.height = Math.max(1, Math.round(bh*dpr))
    const face = still.getContext('2d')
    face.fillStyle = accent
    face.fillRect(0, 0, still.width, still.height)
    if (photo.naturalWidth) {
      const k = Math.max(still.width/photo.naturalWidth,still.height/photo.naturalHeight)
      face.drawImage(photo, (still.width-photo.naturalWidth*k)*.5, (still.height-photo.naturalHeight*k)*.5, photo.naturalWidth*k, photo.naturalHeight*k)
    }
    lines = Array.from({ length:cut }, (_, i) => {
      const y = Math.round(i * still.height / cut)
      const height = Math.round((i+1) * still.height / cut) - y
      const phase = i * 7.31 + Math.floor(i / 3) * .83
      const drift = Math.sin(i * 19.7) * .57 + Math.sin(i * 12.24) * .43
      return { y, height, phase, drift, offset:drift*bw*travel, rate:1.04+Math.cos(i*13.9)*.35 }
    })
  }
  function press() {}
  function draw(dt, reduced) {
    ctx.clearRect(0, 0, w, h)
    const px = pointer.x*w, py = pointer.y*h
    const settle = reduced || speed === 0
    for (const [i, line] of lines.entries()) {
      if (!line.height) continue
      const yy = by+line.y/dpr, sh = line.height/dpr+.45
      const scope = (yy+sh*.5-py)/bh
      const focus = pointer.inside ? Math.exp(-scope*scope*23) : 0
      const wind = settle ? 0 : Math.sin(clock*line.rate*1.17+line.phase)*.38
      const pull = pointer.inside ? clamp((px-bx-bw*.5)/bw,-.75,.75) : 0
      const aim = pointer.down ? 0 : travel*bw*((line.drift+wind)*(1-.9*focus)+pull*(line.rate-.7))
      line.offset += (aim-line.offset)*(settle?1:1-Math.exp(-dt*speed*12*line.rate))
      const dx = line.offset
      const xx = bx+dx
      if (Math.abs(dx) > 2) {
        ctx.globalAlpha = .67
        ctx.fillStyle = i % 4 ? ink : accent
        const extent = Math.abs(dx) * 1.27
        ctx.fillRect(dx>0?xx-extent:xx+bw, yy, extent, sh)
        ctx.globalAlpha = 1
      }
      ctx.drawImage(still,0,line.y,still.width,line.height,xx,yy,bw,sh)
      if (!pointer.down && i % 3 === 1) {
        ctx.fillStyle = background
        ctx.globalAlpha = scan * (1-focus)
        for(let y=yy+.8; y<yy+sh; y+=3.5)ctx.fillRect(xx,y,bw,1.3)
        ctx.globalAlpha = 1
      }
    }
    if (pointer.inside && !pointer.down) {
      ctx.fillStyle = ink
      ctx.globalAlpha = .45
      ctx.fillRect(0,py,w,.7)
      ctx.fillRect(px,0,.7,h)
      ctx.globalAlpha = 1
    }
    return !settle
  }

  function render(now) {
    raf = 0
    if (!alive || !visible || !w || !h || doc.hidden) return
    const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60
    last = now
    if (!motion.matches) clock += dt * speed
    const moving = draw(dt, motion.matches)
    if (!motion.matches && (speed > 0 || moving)) invalidate()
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
