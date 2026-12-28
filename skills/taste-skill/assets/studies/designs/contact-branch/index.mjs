export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'contact-branch'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Photographic index. Scroll, select an image or use arrows to advance.')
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

  const colors = words(options.colors, ['#ece8df','#302925','#b53920'])
  const titles = words(options.titles, [])
  const spread = number(options.spread, .274, .11, .38)
  const factor = number(options.scale, 1, .6, 1.4)
  const paper = colors[0] || '#ece8df', ink = colors[1] || '#302925', mark = colors[2] || '#b53920'
  stage.style.backgroundColor = paper
  view.style.color = ink
  node('h2', '', view, options.title || 'Photo index')
  const caption = node('p', '', view)
  caption.setAttribute('aria-live', 'polite')
  const count = Math.max(photos.length, 1)
  let target = 0, index = 0, labelIndex = -1, hover = -.1, boxes = []

  function scroll() {
    target = clamp(stage.scrollTop / Math.max(1, stage.scrollHeight-stage.clientHeight)) * (count-1)
    invalidate()
  }
  listen(stage, 'scroll', scroll)
  function layout() { scroll() }
  function select(frame) {
    stage.scrollTop = clamp(frame / Math.max(1, count-1))*(stage.scrollHeight-stage.clientHeight)
    scroll()
  }
  listen(stage, 'click', event => {
    const box = view.getBoundingClientRect()
    const x = event.clientX - box.left, y = event.clientY - box.top
    const match = boxes.findLast(b => x>b.x && x<b.x+b.w && y>b.y && y<b.y+b.h)
    if (match) select(match.index)
  })
  function press() {}
  function handleKey(event) {
    if (event.key === 'Home') select(0)
    else if (event.key === 'End') select(count-1)
    else if (['ArrowLeft','ArrowUp','PageUp'].includes(event.key)) select(Math.ceil(target)-1)
    else if (['ArrowRight','ArrowDown','Enter',' ','PageDown'].includes(event.key)) select(Math.floor(target)+1)
    else return false
    return true
  }
  function draw(dt, reduced) {
    const snap = reduced || speed === 0
    index += (target-index)*(snap ? 1 : 1-Math.exp(-14*dt*speed))
    if (Math.abs(target-index) < .001) index=target
    const center = Math.round(index), mobile = w < h
    if (center !== labelIndex) {
      caption.textContent = titles[center] || String(center+1)
      labelIndex = center
    }
    ctx.clearRect(0, 0, w, h)
    const pin = w*(mobile ? .46 : .235+.53*(index/Math.max(1,count-1)))
    const band = w*(mobile ? .116 : .067)
    const tx = pointer.inside && Math.abs(pointer.y-.5)<.2 ? pointer.x : -1
    hover += (tx-hover)*(snap ? 1 : 1-Math.exp(-16*dt*speed))
    ctx.strokeStyle = ink
    ctx.lineWidth = .58
    ctx.globalAlpha = .23
    for (let i=1;i<=7;i++) {
      ctx.beginPath()
      ctx.moveTo(w*.033, h*i*.125)
      ctx.lineTo(w*.967, h*i*.125)
      ctx.stroke()
    }
    ctx.globalAlpha = .9
    ctx.fillStyle = mark
    ctx.fillRect(pin-.5, 0, 1, h)
    ctx.globalAlpha = 1
    boxes = []
    const frames = photos.map((image,i) => ({image,i,offset:i-index})).sort((a,b)=>Math.abs(b.offset)-Math.abs(a.offset))
    for (const {image,i,offset} of frames) {
      const distance = Math.abs(offset)
      const active = Math.exp(-distance*distance*.84)
      const near = Math.exp(-distance*distance*.146)
      const direction = i%2 ? -1 : 1
      const baseX = pin+offset*band
      const lift = Math.exp(-Math.pow((hover*w-baseX)/band,2)) * (1-near)
      const x = baseX+Math.tanh(offset)*w*(mobile?.142:.116)*near
      const y = h*(.5+direction*spread*(near-.33*active)+.089*near*Math.sin(2.6*offset)-.063*lift)
      const width = band*.94+(near*(mobile?.266:.113)+active*(mobile?.22:.139))*w*factor+lift*band*.5
      const height = width*(mobile?.84:.616)
      const left = x-width/2, top = y-height/2
      if (left>w || left+width<0) continue
      ctx.fillStyle = paper
      ctx.fillRect(left-1,top-1,width+2,height+2)
      cover(ctx,image,left,top,width,height,1.12-.12*active)
      boxes.push({x:left,y:top,w:width,h:height,index:i})
    }
    return target!==index || Math.abs(tx-hover)>.0005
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
