export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'focus-register'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Photographic register. Arrow keys move the focus, Space brings a detail closer.')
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

  const colors = words(options.colors, ['#ebc951','#3c2616','#51301b'])
  const labels = words(options.titles, [])
  const sharpness = number(options.blur, 2.9, .4, 9)
  const frameScale = number(options.scale, 1, .6, 1.25)
  stage.style.backgroundColor = colors[0] || '#ebc951'
  stage.style.color = colors[1] || '#3c2616'
  stage.style.setProperty('--soft', sharpness + 'px')
  stage.style.setProperty('--ink', colors[2] || '#51301b')
  const panel = node('div', 'register-panel', stage)
  node('h2', '', panel, options.title || 'Art pottery')
  const list = node('div', 'register-list', panel)
  const buttons = photos.map((photo,i)=>{
    const button = node('button', '', list)
    button.type = 'button'
    node('span', 'register-count', button, String(i+1).padStart(2,'0'))
    node('span', 'register-caption', button, labels[i] || String(i+1))
    const thumb = node('img', '', button)
    thumb.alt = ''
    if (photo.src) thumb.src = photo.src
    listen(button, 'pointerenter', event => { if (!small && event.pointerType!=='touch') select(i) })
    listen(button, 'focus', () => select(i))
    listen(button, 'click', () => select(i,true))
    listen(button, 'keydown', event=>{
      if (['ArrowDown','ArrowRight','ArrowUp','ArrowLeft','Home','End'].includes(event.key)) {
        event.preventDefault()
        handleKey(event)
        buttons[current]?.focus({preventScroll:true})
      }
    })
    return button
  })
  let current = Math.round(number(options.start, 0, 0, Math.max(0,buttons.length-1)))
  let previous = current, progress = 1, small = false, tight = false, closeness = 0

  function layout() {
    small = w/h <= .91
    buttons.forEach((v,i)=>v.setAttribute('aria-pressed',String(i===current)))
  }
  function select(index, closeUp=false, keyboard=false) {
    if (!buttons.length) return
    const i = (index+buttons.length)%buttons.length
    if (i!==current) {
      previous = current
      current = i
      progress = 0
      tight = false
    } else if (closeUp) tight=!tight
    layout()
    if (keyboard && small) panel.scrollTop = Math.max(0,buttons[i].offsetTop-h*.09)
    invalidate()
  }
  function handleKey(event) {
    if (event.key === 'Home') select(0,false,true)
    else if (event.key === 'End') select(buttons.length-1,false,true)
    else if (['ArrowLeft','ArrowUp'].includes(event.key)) select(current-1,false,true)
    else if (['ArrowRight','ArrowDown'].includes(event.key)) select(current+1,false,true)
    else if (['Enter',' '].includes(event.key)) select(current,true,true)
    else return false
    return true
  }
  function press() {}
  function draw(dt,reduced) {
    const instant = reduced || speed===0
    progress = instant || small ? 1 : Math.min(1,progress+dt*speed*2.7)
    const target = tight ? 1 : 0
    closeness += (target-closeness)*(instant ? 1 : 1-Math.exp(-11*dt*speed))
    ctx.clearRect(0,0,w,h)
    if (small) {
      buttons.forEach((el,i) => {
        el.lastElementChild.style.objectFit = i===current && tight ? 'cover' : 'contain'
      })
      return false
    }
    const p = progress*progress*(3-2*progress)
    const width = Math.min(w*.287,h*.532)*frameScale
    const height = width*1.41
    const x = w*.744-width*.5, y = h*.54-height*.5
    if (p<1) {
      ctx.globalAlpha=1-p
      cover(ctx,photos[previous],x,y,width,height,1+p*.06)
      ctx.globalAlpha=1
    }
    ctx.save()
    const aperture = .1+.9*p
    ctx.beginPath()
    ctx.rect(x,y+height*(1-aperture)*.5,width,height*aperture)
    ctx.clip()
    ctx.globalAlpha = .25+.75*p
    if (p<1) ctx.filter = 'blur('+((1-p)*6)+'px)'
    cover(ctx,photos[current],x,y,width,height,1.08+(1-p)*.08+closeness*.53)
    ctx.restore()
    return progress<1 || Math.abs(target-closeness)>.002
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
