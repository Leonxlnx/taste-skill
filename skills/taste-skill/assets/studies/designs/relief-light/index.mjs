export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'relief-light'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Move the light with arrows. Press Space to switch lamps.')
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

  const colors = words(options.lamps, ['#ffda84','#fff8e2','#8eeee7'])
  const names = words(options.labels, ['Golden','Raking','Cool'])
  const ambient = number(options.ambient, .17, .03, .76)
  const strength = number(options.depth, 4.3, .35, 12)
  const width = number(options.radius, .38, .11, .96)
  const brilliance = number(options.sparkle, .38, 0, 1.4)
  const paper = options.background || '#140f11', ink = options.ink || '#f9ebce'
  stage.style.backgroundColor = paper
  stage.style.color = ink
  stage.style.setProperty('--lamp-background',paper)
  stage.style.setProperty('--lamp-foreground',ink)
  const bar = node('div','light-bar',stage)
  node('h2','',bar,options.title || 'Light on thread')
  const choices = node('div','light-modes',bar)
  let mode = Math.round(number(options.start,0,0,2))
  const sample = doc.createElement('canvas').getContext('2d')
  const lights = Array.from({length:3},(_,i)=>{
    sample.fillStyle = ['#ffda84','#fff8e2','#8eeee7'][i]
    if (colors[i]) sample.fillStyle = colors[i]
    sample.fillRect(0,0,1,1)
    return Array.from(sample.getImageData(0,0,1,1).data.slice(0,3),v=>v/255)
  })
  const switches = lights.map((v,i)=>{
    const button = node('button','',choices,names[i] || String(i+1))
    button.type = 'button'
    listen(button,'click',()=>select(i))
    return button
  })
  function select(i) {
    mode = i
    switches.forEach((v,k)=>v.setAttribute('aria-pressed',String(k===i)))
    invalidate()
  }
  const field = doc.createElement('canvas'), g = field.getContext('2d',{willReadFrequently:true})
  let face, values, normals, lx = .43, ly = .56, y0 = 0, pad = 0
  pointer.x = lx
  pointer.y = ly
  function layout() {
    const ratio = w/h
    pad = ratio<1 ? w*.05 : w*.067
    y0 = ratio<1 ? h*.231 : h*.176
    const fw = Math.max(1,w-pad*2), fh = Math.max(1,h-y0-h*.069)
    const scale = Math.min(dpr,1080/fw,1080/fh,Math.sqrt(515000/(fw*fh)))
    const nx = field.width = Math.max(1,Math.floor(fw*scale))
    const ny = field.height = Math.max(1,Math.floor(fh*scale))
    g.fillStyle = ink
    g.fillRect(0,0,nx,ny)
    if (photo.naturalWidth) {
      const k = Math.max(nx/photo.naturalWidth,ny/photo.naturalHeight)
      g.drawImage(photo,(nx-photo.naturalWidth*k)*.5,(ny-photo.naturalHeight*k)*.5,photo.naturalWidth*k,photo.naturalHeight*k)
    }
    face = g.createImageData(nx,ny)
    values = g.getImageData(0,0,nx,ny).data
    const depth = new Float32Array(nx*ny)
    normals = new Float32Array(nx*ny*3)
    for(let i=0;i<depth.length;i++) {
      const j = i*4
      depth[i] = (values[j]*.25 + values[j+1]*.66 + values[j+2]*.09)/255
    }
    const height = (x,y)=>depth[clamp(y,0,ny-1)*nx+clamp(x,0,nx-1)]
    // Neighboring brightness at two scales gives both fine stitches and broader folds.
    for(let y=0;y<ny;y++) for(let x=0;x<nx;x++) {
      const j = 3*(y*nx+x)
      const tx = (height(x-1,y)-height(x+1,y))*.62+(height(x-3,y)-height(x+3,y))*.38
      const ty = (height(x,y-1)-height(x,y+1))*.62+(height(x,y-3)-height(x,y+3))*.38
      const inv = 1/Math.sqrt(1+strength*strength*(tx*tx+ty*ty))
      normals[j] = tx*strength*inv
      normals[j+1] = ty*strength*inv
      normals[j+2] = inv
    }
    select(mode)
  }
  function press() {}
  function handleKey(event) {
    if (!['Enter',' '].includes(event.key)) return false
    select((mode+1)%3)
    return true
  }
  function draw(dt,reduced) {
    const nx = field.width, ny = field.height
    const follow = reduced || speed===0 ? 1 : 1-Math.exp(-dt*speed*16)
    const tx = pointer.inside ? pointer.x : lx, ty = pointer.inside ? pointer.y : ly
    lx += (tx-lx)*follow
    ly += (ty-ly)*follow
    const fw = w-pad*2, fh = h-y0-h*.069
    const centerX = clamp((lx*w-pad)/fw)*nx, centerY = clamp((ly*h-y0)/fh)*ny
    const radius = Math.max(1,Math.min(nx,ny)*width*(pointer.down?1.26:1))
    const z = radius * (mode===1?.37:mode===2?1.22:.94)
    const spot = 1/(radius*radius)
    const pix = face.data, tint = lights[mode]
    for(let y=0;y<ny;y++) {
      const dy = centerY-y
      for(let x=0;x<nx;x++) {
        const px = y*nx+x, k = px*3, t=px*4
        const dx = centerX-x
        const distance2 = dx*dx+dy*dy
        const inv = 1/Math.sqrt(distance2+z*z)
        const normalZ = normals[k+2]
        const diffuse = Math.max(0,(dx*normals[k]+dy*normals[k+1]+z*normalZ)*inv)
        const reflected = Math.max(0,2*diffuse*normalZ-z*inv)
        const shine = reflected*reflected*reflected*reflected
        const falloff = 1/(1+distance2*spot)
        const strength = (diffuse*1.95+.19)*falloff
        const glint = shine*shine*shine*brilliance*210*falloff
        pix[t] = values[t]*(ambient+strength*tint[0])+glint*tint[0]
        pix[t+1] = values[t+1]*(ambient+strength*tint[1])+glint*tint[1]
        pix[t+2] = values[t+2]*(ambient+strength*tint[2])+glint*tint[2]
        pix[t+3] = 255
      }
    }
    g.putImageData(face,0,0)
    ctx.drawImage(field,pad,y0,fw,fh)
    return Math.abs(tx-lx)+Math.abs(ty-ly)>.0009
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
