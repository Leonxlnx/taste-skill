export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'echo-reel'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Print reel. Drag, scroll or use arrow keys to advance.')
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

  const colors = words(options.colors, ['#f3d9d4','#302443'])
  const titles = words(options.titles, ['River views'])
  const softness = number(options.blur, 8, 2, 28)
  const scale = number(options.scale, 1, .6, 1.34)
  const count = Math.max(1,photos.length)
  const heading = node('h2','',view)
  const eyebrow = node('span','',heading,options.title || 'River views')
  const caption = node('em','',heading)
  caption.setAttribute('aria-live','polite')
  stage.style.backgroundColor = colors[0] || '#f3d9d4'
  stage.style.color = colors[1] || '#302443'
  stage.style.cursor = 'grab'
  let index = 0, target = 0, labelIndex = -1, dragStart = null, edge = 0, top = 0, side = 0
  let backdrops = []

  function scroll() {
    target = clamp(stage.scrollTop / Math.max(1,stage.scrollHeight-stage.clientHeight)) * (count-1)
    invalidate()
  }
  listen(stage,'scroll',scroll)
  function position(v) {
    stage.scrollTop = clamp(v/Math.max(1,count-1))*(stage.scrollHeight-stage.clientHeight)
    scroll()
  }
  function layout() {
    const compact = w < h
    top = h*.532
    side = Math.min(w*(compact?.616:.145),h*.298)*scale
    edge = Math.min(w*.92,side*3)
    backdrops = photos.map(photo=>{
      const temp = doc.createElement('canvas'), blur = doc.createElement('canvas')
      temp.width = blur.width = Math.max(1,Math.min(640,Math.round(w*.46)))
      temp.height = blur.height = Math.max(1,Math.round((h-top)*temp.width/w))
      const b = blur.getContext('2d')
      const pad = Math.max(4,Math.round(softness*temp.width/w)*3)
      const targetW = temp.width, targetH = temp.height
      temp.width += 2*pad
      temp.height += 2*pad
      cover(temp.getContext('2d'),photo,0,0,targetW+pad*2,targetH+pad*2,1.08)
      b.filter = 'blur('+Math.max(1,softness*targetW/w)+'px)'
      b.drawImage(temp,-pad,-pad)
      return blur
    })
    scroll()
  }
  function press() {}
  listen(stage,'pointerdown',event=>{
    if (event.target.closest?.("button,input,select,a,textarea") && activeId === null) return
    if (!event.isPrimary) return
    dragStart = {x:event.clientX,y:event.clientY,index:target}
  })
  listen(stage,'pointermove',event=>{
    if (!dragStart || !event.isPrimary) return
    const dx = event.clientX - dragStart.x
    if (Math.abs(dx) > 5) position(dragStart.index-dx/side)
  })
  listen(stage,'pointerup',event=>{
    if (!dragStart || !event.isPrimary) return
    if (Math.abs(event.clientX-dragStart.x)<6 && pointer.y*h>top) {
      const direction = pointer.x < .5 ? -1 : 1
      position((Math.round(target)+direction+count)%count)
    } else position(Math.round(target))
    dragStart = null
  })
  listen(stage,'pointercancel',()=>{dragStart=null})
  listen(stage,'scrollend',()=>{if (!dragStart && Math.abs(target-Math.round(target))>.002) position(Math.round(target))})
  function handleKey(event) {
    if (event.key==='Home') position(0)
    else if (event.key==='End') position(count-1)
    else if (['ArrowLeft','ArrowUp','PageUp'].includes(event.key)) position((Math.round(target)+count-1)%count)
    else if (['ArrowRight','ArrowDown','Enter',' ','PageDown'].includes(event.key)) position((Math.round(target)+1)%count)
    else return false
    return true
  }
  function draw(dt,reduced) {
    stage.style.cursor = pointer.down ? 'grabbing' : 'grab'
    index += (target-index)*(reduced || speed===0 ? 1 : 1-Math.exp(-dt*speed*13))
    if (Math.abs(index-target)<.0006) index=target
    const current = Math.round(index)
    if (labelIndex!==current) {
      labelIndex=current
      caption.textContent = titles[current] || ''
    }
    ctx.clearRect(0,0,w,h)
    const start = Math.floor(index)
    for(let i=start;i<=Math.ceil(index);i++) {
      if (backdrops[i]) ctx.drawImage(backdrops[i],(i-index)*w,top,w+1,h-top)
    }
    const cy = top + (h-top)*.5
    ctx.save()
    ctx.beginPath()
    ctx.rect((w-edge)/2,cy-side/2,edge,side)
    ctx.clip()
    for(let i=start-1;i<=start+2;i++) {
      const x = w/2+(i-index-.5)*side
      const pic = photos[(i+count)%count]
      cover(ctx,pic,x,cy-side*.5,side+.25,side)
      ctx.strokeStyle = Math.abs(i-index)<.5 ? '#fffaee' : '#15100f80'
      ctx.lineWidth = Math.abs(i-index)<.5 ? 2 : 1
      ctx.strokeRect(x+.5,cy-side*.5+.5,side-1,side-1)
    }
    ctx.restore()
    return index!==target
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
