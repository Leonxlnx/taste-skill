export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'detail-window'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Print detail. Move with arrows and hold Space to magnify.')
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

  const colors = words(options.colors, ['#ebeddb','#18291e','#962f2a'])
  const bg = colors[0] || '#ebeddb', ink = colors[1] || '#18291e', mark = colors[2] || '#962f2a'
  const fraction = number(options.window, .71, .35, .9)
  const sample = Math.round(number(options.sample, 116, 50, 450))
  const zoom = number(options.zoom, 2.25, 1.15, 4)
  const paper = doc.createElement('canvas'), tiny = doc.createElement('canvas')
  let amount = 0, px = .535, py = .52, area = {x:0,y:0,w:1,h:1}, mobile = false
  stage.style.backgroundColor = bg
  stage.style.color = ink
  const copy = node('div', 'window-caption', stage)
  node('p', 'window-kicker', copy, options.eyebrow || 'Fine detail').style.color = mark
  node('h2', '', copy, options.title || 'Close looking')
  node('p', 'window-credit', copy, options.credit || '')
  let reset = true, held = false
  function layout() {
    mobile = w < h*1.08
    const fw = w*(mobile?.91:.59), fh = Math.min(h*(mobile?.586:.784),fw*(mobile?1.19:.79))
    area = {x:w*(mobile?.045:.372), y:mobile?h*.63-fh*.5:h*.5-fh*.5,w:fw,h:fh}
    const ratio = Math.min(1.8, 1700/fw)
    paper.width = Math.max(1, Math.round(fw*ratio))
    paper.height = Math.max(1, Math.round(fh*ratio))
    const face = paper.getContext('2d')
    face.fillStyle = mark
    face.fillRect(0,0,paper.width,paper.height)
    if (photo.naturalWidth) {
      const scale = Math.max(paper.width/photo.naturalWidth, paper.height/photo.naturalHeight)
      face.drawImage(photo, (paper.width-photo.naturalWidth*scale)*.5, (paper.height-photo.naturalHeight*scale)*.5, photo.naturalWidth*scale, photo.naturalHeight*scale)
    }
    tiny.width = sample
    tiny.height = Math.max(1, Math.round(sample*fh/fw))
    const low = tiny.getContext('2d')
    low.imageSmoothingQuality = 'high'
    low.drawImage(paper,0,0,tiny.width,tiny.height)
    if (reset) {
      pointer.x = (area.x+fw*px)/w
      pointer.y = (area.y+fh*py)/h
      reset = false
    }
  }
  function press() {
    const {x,y,w:width,h:height} = area
    held = pointer.x*w>=x && pointer.x*w<=x+width && pointer.y*h>=y && pointer.y*h<=y+height
  }
  function box(x,y,width,height,r) {
    ctx.beginPath()
    ctx.roundRect(x,y,width,height,r)
  }
  function draw(dt,reduced) {
    const {x,y,w:fw,h:fh} = area
    const on = pointer.x*w>=x && pointer.x*w<=x+fw && pointer.y*h>=y && pointer.y*h<=y+fh
    const down = pointer.down && held
    if (!pointer.down) held = false
    stage.style.cursor = down ? 'grabbing' : on ? 'grab' : 'auto'
    if (pointer.inside && (down || on)) {
      px = clamp((pointer.x*w-x)/fw)
      py = clamp((pointer.y*h-y)/fh)
    }
    const target = down ? 1 : 0
    amount += (target-amount)*(reduced || speed===0 ? 1 : 1-Math.exp(-dt*speed*12))
    if (Math.abs(target-amount)<.001) amount = target
    ctx.clearRect(0,0,w,h)
    const d = Math.min(fw,fh)*fraction*(1-amount*.32)
    const cx = clamp(x+px*fw,x+d*.52,x+fw-d*.52), cy = clamp(y+py*fh,y+d*.52,y+fh-d*.52)
    const scale = 1+amount*(zoom-1)
    const dx = x-(scale-1)*(cx-x), dy = y-(scale-1)*(cy-y)
    const left = cx-d*.5, top = cy-d*.5, rad = Math.max(4,d*.038)
    ctx.save()
    box(x,y,fw,fh,Math.min(fw,fh)*.023)
    ctx.clip()
    ctx.drawImage(tiny,dx,dy,fw*scale,fh*scale)
    ctx.save()
    box(left,top,d,d,rad)
    ctx.clip()
    ctx.drawImage(paper,dx,dy,fw*scale,fh*scale)
    ctx.restore()
    ctx.lineWidth = 3
    ctx.strokeStyle = '#1710034d'
    ctx.stroke()
    ctx.lineWidth = 1.45
    ctx.strokeStyle = bg
    ctx.stroke()
    const u = clamp(fw*.022, 10, 21)
    const title = String(options.label || 'Full detail')
    ctx.font = '540 '+u*.85+'px "Inter Tight",sans-serif'
    const tw = Math.min(ctx.measureText(title).width+u*1.2,d*.89)
    ctx.fillStyle = bg
    box(left+u*.58,top+u*.58,tw,1.56*u,u*.28)
    ctx.fill()
    ctx.fillStyle = ink
    ctx.textBaseline = 'middle'
    ctx.fillText(title,left+u*1.18,top+u*1.36,Math.max(1,tw-u*1.2))
    const ax = left+d-u*1.56, ay=top+d-u*1.56
    ctx.beginPath()
    ctx.arc(ax,ay,u,0,Math.PI*2)
    ctx.fillStyle = mark
    ctx.fill()
    ctx.save()
    ctx.translate(ax,ay)
    ctx.strokeStyle = bg
    ctx.lineWidth = Math.max(1,u*.08)
    for(let i=0;i<4;i++) {
      ctx.beginPath()
      ctx.moveTo(0,0)
      ctx.lineTo(0,-u*.575)
      ctx.moveTo(-u*.21,-u*.34)
      ctx.lineTo(0,-u*.575)
      ctx.lineTo(u*.21,-u*.34)
      ctx.stroke()
      ctx.rotate(Math.PI/2)
    }
    ctx.restore()
    ctx.restore()
    return amount!==target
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
