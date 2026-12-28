export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'depth-print'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Depth study. Steer with arrows or press Space for the next landscape.')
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

  const colors = words(options.colors, ['#dae6e9','#15372d','#a43821'])
  const titles = words(options.titles, ['Across the valley'])
  const notes = words(options.notes, [])
  const amplitude = number(options.depth, .052, .01, .104)
  const horizon = number(options.horizon, .38, .2, .75)
  const response = number(options.response, 9.5, 2, 24)
  const count = Math.max(1,photos.length)
  stage.style.backgroundColor = colors[0] || '#dae6e9'
  stage.style.color = colors[1] || '#15372d'
  stage.style.setProperty('--beam', colors[2] || '#a43821')
  const copy = node('div', 'depth-copy', stage)
  node('p', 'depth-caption', copy, options.eyebrow || 'Landscapes')
  const heading = node('h2', '', copy)
  heading.setAttribute('aria-live', 'polite')
  const description = node('p', 'depth-note', copy)
  const strip = node('div', 'depth-pages', stage)
  const dots = photos.map((photo, i) => {
    const button = node('button', '', strip)
    button.type = 'button'
    button.setAttribute('aria-label',titles[i] || String(i+1))
    button.addEventListener('click', () => select(i), {signal:lifetime.signal})
    return button
  })
  if (dots.length < 2) strip.hidden = true
  const work = doc.createElement('canvas'), result = doc.createElement('canvas')
  const sourceCtx = work.getContext('2d',{willReadFrequently:true}), resultCtx = result.getContext('2d')
  let selected = 0, dim = {x:0,y:0,w:1,h:1}, frame = null, field = null, pixels = null, output = null
  let fromX = null, drag = 0, dx = 0, dy = 0
  pointer.x = .663
  pointer.y = .48
  function select(i) {
    const next = (i+count)%count
    if (next === selected) return
    selected = next
    drag = 0
    dx = dy = 0
    layout()
    invalidate()
  }
  function layout() {
    const mobile = w < h*1.1
    const fw = w*(mobile?.91:.578), fh = Math.min(fw*(mobile?.978:.699),h*(mobile?.514:.755))
    dim = {x:w*(mobile?.045:.381),y:h*(mobile?.63:.49)-fh*.5,w:fw,h:fh}
    strip.style.left = dim.x+'px'
    strip.style.width = fw+'px'
    strip.style.top = (dim.y+fh)+'px'
    heading.textContent = titles[selected] || titles[0] || ''
    description.textContent = notes[selected] || ''
    dots.forEach((v,i)=>v.setAttribute('aria-pressed',String(selected===i)))
    const scale = Math.min(dpr,1000/fw,830/fh)
    const rw = work.width = result.width = Math.max(1,Math.round(fw*scale))
    const rh = work.height = result.height = Math.max(1,Math.round(fh*scale))
    sourceCtx.fillStyle = colors[1] || '#15372d'
    sourceCtx.fillRect(0,0,rw,rh)
    cover(sourceCtx,photos[selected],0,0,rw,rh)
    pixels = new Uint32Array(sourceCtx.getImageData(0,0,rw,rh).data.buffer)
    frame = resultCtx.createImageData(rw,rh)
    output = new Uint32Array(frame.data.buffer)
    field = new Float32Array(rw*rh)

    // A low-resolution brightness map refines the near slope without moving the skyline.
    const coarse = doc.createElement('canvas')
    coarse.width = 48
    coarse.height = 36
    const map = coarse.getContext('2d')
    map.drawImage(work,0,0,48,36)
    const data = map.getImageData(0,0,48,36).data
    const luma = (x,y) => {
      const k = (y*48+x)*4
      return (data[k]*.23+data[k+1]*.67+data[k+2]*.1)/255
    }
    for(let y=0;y<rh;y++) {
      const cy = y/rh*35, t = Math.floor(cy), v = cy-t
      const base = clamp((y/rh-horizon)/(1-horizon))
      for(let x=0;x<rw;x++) {
        const cx = x/rw*47, i = Math.floor(cx), u = cx-i
        const a = luma(i,t)*(1-u)+luma(i+1,t)*u
        const b = luma(i,t+1)*(1-u)+luma(i+1,t+1)*u
        const shade = .5-(a*(1-v)+b*v)
        field[y*rw+x] = base*(1+shade*(1-base)*.74)-.19
      }
    }
  }

  function press() {}
  listen(stage,'pointerdown',event=>{
    if (event.target !== canvas || !event.isPrimary) return
    if (pointer.x*w>=dim.x && pointer.x*w<=dim.x+dim.w && pointer.y*h>=dim.y && pointer.y*h<=dim.y+dim.h) fromX=event.clientX
  })
  listen(stage,'pointermove',event=>{
    if (fromX!==null && event.isPrimary) drag=clamp((event.clientX-fromX)/dim.w,-1,1)
  })
  listen(stage,'pointerup',event=>{
    if (event.target.closest?.("button,input,select,a,textarea") && activeId === null) return
    if (!event.isPrimary) return
    if (Math.abs(drag)>.22) select(selected+(drag<0?1:-1))
    fromX=null
    invalidate()
  })
  listen(stage,'pointercancel',()=>{fromX=null})
  function handleKey(event) {
    if (['Enter',' ','PageDown','PageUp'].includes(event.key)) {
      select(selected+(event.key==='PageUp'||event.shiftKey ? -1 : 1))
      return true
    }
    return false
  }
  function draw(dt,reduced) {
    const {x,y,w:fw,h:fh} = dim
    const tx = pointer.inside ? clamp((pointer.x*w-x)/fw*2-1,-1,1) : 0
    const ty = pointer.inside ? clamp((pointer.y*h-y)/fh*2-1,-1,1) : 0
    const t = reduced || speed===0 ? 1 : 1-Math.exp(-response*dt*speed)
    dx += (tx-dx)*t
    dy += (ty-dy)*t
    if (fromX===null) drag *= 1-t
    const rw = result.width, rh = result.height
    const moveX = dx*amplitude*rw, moveY = dy*amplitude*rh*.77
    const inset = amplitude*1.05
    for (let j=0;j<rh;j++) {
      const sy = j+(rh-2*j)*inset
      for (let i=0;i<rw;i++) {
        const k = j*rw+i
        const u = Math.min(rw-1,Math.max(0,Math.floor(i+(rw-2*i)*inset+field[k]*moveX)))
        const v = Math.min(rh-1,Math.max(0,Math.floor(sy+field[k]*moveY)))
        output[k] = pixels[v*rw+u]
      }
    }
    resultCtx.putImageData(frame,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.save()
    ctx.beginPath()
    ctx.rect(x,y,fw,fh)
    ctx.clip()
    const shift = drag*fw
    ctx.drawImage(result,x+shift,y,fw,fh)
    if (Math.abs(shift)>.25) {
      const side = shift<0 ? 1 : -1
      cover(ctx,photos[(selected+side+count)%count],x+shift+side*fw,y,fw,fh,1/(1-inset*2))
    }
    ctx.restore()
    return Math.abs(tx-dx)+Math.abs(ty-dy)>.001 || (fromX===null && Math.abs(drag)>.001)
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
