export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
  const num = (x, fallback, a, b) => Number.isFinite(x) ? clamp(x, a, b) : fallback
  const hex = (s, fallback) => typeof s === 'string' && /^#[\da-f]{6}$/i.test(s) ? s : fallback
  const rgb = s => [1,3,5].map(i => parseInt(s.slice(i, i + 2), 16))
  const tau = Math.PI * 2, rad = Math.PI / 180
  const host = doc.createElement('div')
  host.className = 'city-marks'
  const interactive = options.interactive !== false
  const stage = doc.createElement(interactive ? 'button' : 'div')
  stage.className = 'field'
  if (interactive) stage.type = 'button'
  else stage.setAttribute('role', 'img')
  const canvas = doc.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  stage.append(canvas)
  host.append(stage)
  root.append(host)
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const subscriptions = []
  function on(el, event, fn) {
    el.addEventListener(event, fn)
    subscriptions.push(() => el.removeEventListener(event, fn))
  }
  let w = 0, h = 0, ratio = 1, cx = 0, cy = 0, r = 0
  let alive = true, visible = true, paused = false
  let frame = 0, last = 0, elapsed = 0
  const speed = num(options.speed, 1, 0, 5)
  function animate(now) {
    frame = 0
    if (!alive || !visible || !w || !h || paused || !speed || reduce.matches || doc.hidden) return
    if (!last || now - last >= 1000 / 40 - 1) {
      const dt = last ? Math.min(.075, (now - last) / 1000) * speed : 0
      elapsed += dt
      last = now
      advance(dt)
      paint()
    }
    frame = win.requestAnimationFrame(animate)
  }
  function refresh() {
    win.cancelAnimationFrame(frame)
    last = frame = 0
    if (!alive || !w || !h || !visible || doc.hidden) return
    paint()
    if (!paused && speed && !reduce.matches) frame = win.requestAnimationFrame(animate)
  }
  function resize() {
    if (!alive) return
    const width = host.clientWidth, height = host.clientHeight
    const dpr = Math.min(win.devicePixelRatio || 1, 2, 6500 / Math.max(width, height, 1),
      Math.sqrt(5600000 / Math.max(1, width * height)))
    if (w === width && h === height && dpr === ratio) return
    w = width
    h = height
    ratio = dpr
    if (w && h) {
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      layout()
    }
    refresh()
  }

  function source(value) {
    if (typeof value !== 'string' || !value.trim()) return ''
    if (/^data:image\/(?:jpeg|png|webp|avif);base64,/i.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (/^(https?|blob):$/.test(url.protocol) || (url.protocol === 'file:' && doc.location.protocol === 'file:')) return url.href
    } catch {}
    return ''
  }

  // A north-up 2:1 raster. White marks land, black or transparent pixels mark sea.
  const mask = doc.createElement('img')
  mask.alt = ''
  mask.hidden = true
  host.append(mask)
  function readLand(width) {
    const plate = doc.createElement('canvas')
    plate.width = width
    plate.height = width / 2
    const brush = plate.getContext('2d', { willReadFrequently: true, alpha: false })
    brush.imageSmoothingQuality = 'high'
    brush.drawImage(mask, 0, 0, width, width / 2)
    try {
      const pixels = brush.getImageData(0, 0, width, width / 2).data
      const values = new Uint8Array(width * width / 2)
      for (let i = 0; i < values.length; i++) values[i] = pixels[4*i]
      return values
    } catch {
      return null
    }
  }
  const url = source(options.landMask)
  if (url) {
    on(mask, 'load', () => { if (alive) { sampleLand(); refresh() } })
    if (/^https?:/i.test(url)) mask.crossOrigin = 'anonymous'
    mask.src = url
  }

  const initialLon = num(options.longitude, -26, -180, 180)
  const initialLat = num(options.latitude, 15, -85, 85)
  const roll = num(options.roll, -9, -180, 180) * rad
  const ca = Math.cos(roll), sa = Math.sin(roll)
  const wrap = a => a - 360 * Math.floor((a + 180) / 360)
  let lon = initialLon, lat = initialLat
  function vector(longitude, latitude) {
    const a = longitude * rad, b = latitude * rad, ring = Math.cos(b)
    return [Math.sin(a) * ring, Math.sin(b), Math.cos(a) * ring]
  }
  function basis() {
    const u = Math.cos(lon * rad), v = Math.sin(lon * rad)
    const p = Math.cos(lat * rad), q = Math.sin(lat * rad)
    return [
      ca*u - sa*q*v, sa*p, -ca*v - sa*q*u,
      sa*u + ca*q*v, -ca*p, -sa*v + ca*q*u,
      p*v, q, p*u
    ]
  }
  function project([x,y,z], m) {
    return [
      (m[0]*x + m[1]*y + m[2]*z) * r + cx,
      (m[3]*x + m[4]*y + m[5]*z) * r + cy,
      m[6]*x + m[7]*y + m[8]*z
    ]
  }

  // Lift a spherical interpolation above the coast. The tangent also handles antipodes.
  function path(a, b, height) {
    const dot = clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2], -1, 1)
    const angle = Math.acos(dot)
    if (angle < 1e-5) return []
    let tangent = b.map((x, i) => x - dot*a[i])
    let length = Math.hypot(...tangent)
    if (length < 1e-6) {
      tangent = Math.abs(a[1]) < .9 ? [a[2],0,-a[0]] : [0,-a[2],a[1]]
      length = Math.hypot(...tangent)
    }
    const steps = Math.ceil(32 + 28*angle)
    return Array.from({length: steps+1}, (_, i) => {
      const t = i / steps, radius = 1 + height * Math.sin(Math.PI * t)
      const u = Math.cos(angle*t), v = Math.sin(angle*t) / length
      return a.map((x, j) => radius * (u*x + v*tangent[j]))
    })
  }
  const visibleAt = ([x,y,z]) => z >= 0 || (x-cx)*(x-cx) + (y-cy)*(y-cy) > r*r
  function trace(points) {
    // Bisect every visibility change to meet the limb within a fraction of a pixel.
    ctx.beginPath()
    let last = null, drawing = false
    for (const point of points) {
      const shown = visibleAt(point)
      if (last && shown !== drawing) {
        let a = last, b = point
        for (let k=0;k<8;k++) {
          const mid = [(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5]
          if (visibleAt(mid) === drawing) a = mid
          else b = mid
        }
        if (shown) ctx.moveTo(b[0],b[1])
        else ctx.lineTo(a[0],a[1])
      }
      if (shown) ctx.lineTo(point[0],point[1])
      drawing = shown
      last = point
    }
  }

  const colors = {
    paper: hex(options.paper, '#fffefa'),
    seaTop: hex(options.seaTop, '#fff6ee'),
    seaBottom: hex(options.seaBottom, '#e9e9fe'),
    landTop: hex(options.landTop, '#ffd27b'),
    landBottom: hex(options.landBottom, '#dc72aa'),
    link: hex(options.link, '#6d57b1'),
    tile: hex(options.tile, '#ffffff'),
    ink: hex(options.ink, '#13121e')
  }
  host.style.backgroundColor = colors.paper
  host.style.setProperty('--focus', colors.link)
  host.style.setProperty('--ink', colors.ink)
  host.style.setProperty('--tile', colors.tile)
  const scale = num(options.scale, 1, .35, 1.65)
  const markScale = num(options.markScale, 1, .55, 1.85)
  const sway = num(options.sway, 3.5, 0, 60)
  const cycle = num(options.cycle, 34, 3, 240)
  const maxMarks = Math.round(num(options.maxMarks, 16, 1, 60))
  const width = 2304
  const disk = doc.createElement('canvas'), surface = disk.getContext('2d')
  const base = doc.createElement('canvas')
  let data, cell, addresses, lastYaw, side
  function sampleLand() {
    // Store two copies side by side to permit interpolation across the date line.
    const texture = readLand(width)
    if (!texture) return
    data = new Uint8Array(width*width)
    for (let y=0;y<width/2;y++) {
      const row = texture.subarray(y*width,(y+1)*width)
      data.set(row,2*y*width)
      data.set(row,(2*y+1)*width)
    }
    lastYaw = null
  }
  function prepare() {
    // Invert the orthographic projection only on layout. Yaw then becomes one texture offset.
    const p = Math.cos(lat*rad), q = Math.sin(lat*rad)
    const high = rgb(colors.landTop), low = rgb(colors.landBottom)
    side = Math.max(2, Math.min(1400, Math.ceil(r*ratio*2.35)))
    disk.width = disk.height = side
    cell = surface.createImageData(side,side)
    addresses = new Int32Array(side*side)
    addresses.fill(-1)
    lastYaw = null
    for (let j=0,i=0; j<side; j++) {
      const y = (j+.5)*2/side - 1
      for (let k=0;k<side;k++,i++) {
        const x = (k+.5)*2/side - 1, d = x*x + y*y
        if (d >= 1) continue
        const z = Math.sqrt(1-d), u = x*ca+y*sa, v = x*sa-y*ca
        const row = clamp(Math.floor(width*(.25 - Math.asin(clamp(p*v+q*z,-1,1))/tau)),0,width/2-1)
        const col = width * (.5 + Math.atan2(u, p*z-q*v)/tau)
        addresses[i] = Math.floor((2*row*width + col)*16)
        const t = clamp(.51 + .49*y + .11*x - .056*z)
        const edge = (1-z)**3 * .20
        for (let c=0;c<3;c++) {
          const shade = high[c] + (low[c]-high[c])*t
          cell.data[i*4+c] = shade + (255-shade)*edge
        }
      }
    }
  }
  function geography() {
    if (!data) return
    const yaw = Math.floor((lon+360) % 360 * width * 16/360)
    if (yaw !== lastYaw) {
      const pixels = cell.data
      for (let i=0; i<addresses.length; i++) {
        const address = addresses[i]
        if (address < 0) continue
        const n = address+yaw, index = n>>4, f = n&15
        pixels[i*4+3] = data[index] + (data[index+1]-data[index])*f/16
      }
      surface.putImageData(cell,0,0)
      lastYaw = yaw
    }
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx,cy,r,0,tau)
    ctx.clip()
    ctx.drawImage(disk,cx-r,cy-r,r*2,r*2)
    ctx.restore()
  }
  function layout() {
    r = .466 * Math.min(h,w*1.06) * scale
    cx = w/2 + Math.min(w,h) * Math.min(1,(h/w)**2) * (num(options.centerX, .307, 0, 1)-.5)
    cy = h * num(options.centerY, .5, 0, 1)
    base.width = canvas.width
    base.height = canvas.height
    const brush = base.getContext('2d')
    brush.setTransform(ratio,0,0,ratio,0,0)
    brush.fillStyle = colors.paper
    brush.fillRect(0,0,w,h)
    const sea = brush.createLinearGradient(cx+r*.2,cy-r,cx-r*.2,cy+r)
    sea.addColorStop(0,colors.seaTop)
    sea.addColorStop(1,colors.seaBottom)
    brush.fillStyle = sea
    brush.shadowColor = colors.link + '25'
    brush.shadowBlur = r*.084*ratio
    brush.shadowOffsetY = r*.013*ratio
    brush.beginPath()
    brush.arc(cx,cy,r,0,tau)
    brush.fill()
    prepare()
    measure()
  }

  const marks = [], indexed = new Map()
  let selected = null, preview = null
  function select(entry) {
    selected = selected === entry ? null : entry
    preview = null
    for (const mark of marks) mark.tag.setAttribute('aria-pressed', String(mark === selected))
    if (selected) paused = true
    describe()
    refresh()
    options.onSelect?.(selected?.input || null)
  }
  for (const input of (options.marks || []).slice(0,120)) {
    if (!input || !input.name || !Number.isFinite(input.latitude) || !Number.isFinite(input.longitude)) continue
    const tag = doc.createElement(interactive ? 'button' : 'div')
    tag.className = 'mark'
    const word = doc.createElement('span')
    word.textContent = input.wordmark || input.name
    word.style.fontFamily = input.font || 'Inter Tight'
    word.style.fontWeight = String(num(input.weight,700,100,1000))
    word.style.fontStyle = input.italic ? 'italic' : 'normal'
    word.style.letterSpacing = num(input.tracking,-.035,-.09,.35) + 'em'
    tag.append(word)
    const url = source(input.src)
    if (url) {
      const image = doc.createElement('img')
      image.alt = ''
      image.draggable = false
      on(image,'load',() => tag.classList.add('has-image'))
      tag.append(image)
      image.src = url
    }
    host.append(tag)
    const mark = {
      tag, word, input, point:vector(wrap(input.longitude),clamp(input.latitude,-90,90)),
      width:num(input.width,1,.6,1.8), dx:num(input.offsetX,0,-.55,.55), dy:num(input.offsetY,0,-.55,.55)
    }
    marks.push(mark)
    indexed.set(input.name,mark)
    if (!interactive) continue
    tag.type = 'button'
    tag.setAttribute('aria-label',input.name)
    tag.setAttribute('aria-pressed','false')
    on(tag,'pointerenter',e => { if (e.pointerType !== 'touch') { preview = mark; refresh() } })
    on(tag,'pointerleave',() => { if (preview === mark) { preview = null; refresh() } })
    on(tag,'focus',() => { if (tag.matches(':focus-visible')) { preview = mark; refresh() } })
    on(tag,'blur',() => { if (preview === mark) { preview = null; refresh() } })
    on(tag,'click',() => select(mark))
  }
  function measure() {
    const size = clamp(Math.min(r*.391,w*.181),88,176) * markScale
    for (const entry of marks) {
      const {word,tag} = entry
      entry.w = Math.min(size*entry.width, w*.62)
      entry.h = Math.min(size*.398,h*.23)
      tag.style.width = entry.w + 'px'
      tag.style.height = entry.h + 'px'
    }
    for (const entry of marks) {
      const factor = Math.min(entry.w*.71/Math.max(1,entry.word.offsetWidth),
        entry.h*.50/Math.max(1,entry.word.offsetHeight))
      entry.word.style.transform = 'translate(-50%,-50%) scale(' + factor + ')'
    }
  }
  doc.fonts.ready.then(() => { if (alive) { measure(); refresh() } })
  on(doc.fonts, 'loadingdone', () => { if (alive) { measure(); refresh() } })
  if (interactive) {
    on(host, 'keydown', e => {
      if (e.key === 'Escape' && selected) select(null)
    })
    on(stage, 'pointerdown', () => { if (selected) select(null) })
  }
  const joins = []
  for (const entry of (options.links || []).slice(0,72)) {
    const a = indexed.get(entry?.from), b = indexed.get(entry?.to)
    if (!a || !b || a === b) continue
    const points = path(a.point, b.point, num(entry.lift, .21, 0, .7))
    if (points.length) joins.push({a,b,points})
  }
  function arrange(m) {
    // Keep the first marks in reading order closest to their requested offsets.
    const placed = []
    const pad = Math.max(4,Math.min(w,h)*.014)
    const gap = clamp(r*.031,4.5,13)
    for (const mark of marks) {
      const [x,y,z] = project(mark.point,m)
      const scale = .745 + .255*Math.sqrt(Math.max(0,z))
      const halfW = mark.w*scale/2, halfH = mark.h*scale/2
      const extra = .045 + .21 * (1-z)**2
      const tx = x + (x-cx)*extra + mark.dx*r
      const ty = y + (y-cy)*extra + mark.dy*r
      mark.box = null
      if (z < .018 || tx < -halfW*.16 || tx > w+halfW*.16 ||
          ty < -halfH || ty > h+halfH || placed.length >= maxMarks) continue
      const boundX = t => clamp(t, halfW+pad, w-halfW-pad)
      const boundY = t => clamp(t, halfH+pad, h-halfH-pad)
      const xs = [boundX(tx)], ys = [boundY(ty)]
      for (const other of placed) {
        const dx = halfW + other.halfW + gap, dy = halfH + other.halfH + gap
        xs.push(boundX(other.x+dx),boundX(other.x-dx))
        ys.push(boundY(other.y+dy),boundY(other.y-dy))
      }
      let score = (r*.33 + halfH)**2
      for (const u of xs) for (const v of ys) {
        const cost = (u-tx)**2 + (v-ty)**2
        if (cost >= score) continue
        if (placed.some(b => Math.abs(b.x-u)<halfW+b.halfW+gap-.1 && Math.abs(b.y-v)<halfH+b.halfH+gap-.1)) continue
        score = cost
        mark.box = {x:u,y:v,halfW,halfH,scale,px:x,py:y,z}
      }
      if (mark.box) placed.push(mark.box)
    }
  }
  function labels(m) {
    arrange(m)
    const focus = preview || selected
    const connected = new Set()
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.strokeStyle = ctx.fillStyle = colors.link
    for (const {a,b,points} of joins) {
      if (!a.box && !b.box) continue
      const active = a === focus || b === focus
      if (active) { connected.add(a); connected.add(b) }
      ctx.globalAlpha = active ? .96 : focus ? .16 : .58
      ctx.lineWidth = clamp(r*.0026,.72,1.5) * (active ? 1.7 : 1)
      trace(points.map(vertex=>project(vertex,m)))
      ctx.stroke()
    }
    for (const mark of marks) {
      const {tag,box} = mark
      if (!box) {
        if (tag.style.visibility !== 'hidden') tag.style.visibility = 'hidden'
        continue
      }
      const active = mark === focus, muted = focus && !active && !connected.has(mark)
      const {x,y,px,py,scale,z} = box
      const opacity = (.62 + .38 * clamp(z*3.2)) * (muted ? .62 : 1)
      tag.style.visibility = 'visible'
      tag.style.opacity = String(active ? 1 : opacity)
      tag.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) scale(' + scale + ')'
      tag.classList.toggle('highlight',active)
      ctx.globalAlpha = (active ? 1 : .40) * opacity
      ctx.lineWidth = active ? 1.4 : .82
      ctx.beginPath()
      ctx.moveTo(x,y)
      ctx.lineTo(px,py)
      ctx.stroke()
      ctx.globalAlpha = (active ? 1 : .72) * opacity
      ctx.beginPath()
      ctx.arc(px,py,active ? 3.3 : 1.9,0,tau)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }
  function advance(dt) {
    const phase = tau/cycle
    lon = wrap(lon + sway * (Math.sin(elapsed*phase) - Math.sin((elapsed-dt)*phase)))
  }
  function paint() {
    ctx.drawImage(base,0,0,w,h)
    geography()
    labels(basis())
  }

  const label = options.label || 'Globe with city wordmarks'
  function describe() {
    if (!interactive) {
      stage.setAttribute('aria-label', label)
      return
    }
    const still = !speed || reduce.matches
    stage.setAttribute('aria-label', label + (still ? '. Turn east' : '. Pause motion'))
    stage.setAttribute('aria-description', 'Drag to rotate. Arrow keys turn the globe. Home restores the initial view.')
    if (still) stage.removeAttribute('aria-pressed')
    else stage.setAttribute('aria-pressed', String(paused))
  }
  on(reduce, 'change', () => { describe(); refresh() })
  describe()
  if (interactive) {
    let drag = null, moved = false
    const stop = () => { paused = true; describe(); refresh() }
    on(stage, 'pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || !r) return
      const bounds = stage.getBoundingClientRect()
      moved = false
      drag = { id:e.pointerId, x:e.clientX, y:e.clientY, lon, lat, sx:w/bounds.width, sy:h/bounds.height }
      stage.setPointerCapture(e.pointerId)
    })
    on(stage, 'pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return
      const dx = (e.clientX - drag.x) * drag.sx, dy = (e.clientY - drag.y) * drag.sy
      if (!moved && Math.abs(dx) + Math.abs(dy) < 4) return
      moved = true
      lon = wrap(drag.lon - dx * 62 / r)
      stop()
    })
    on(stage, 'lostpointercapture', () => { drag = null })
    on(stage, 'click', e => {
      if (moved && e.detail) { moved = false; return }
      if (!speed || reduce.matches) lon = wrap(lon + 15)
      else paused = !paused
      describe()
      refresh()
    })
    on(stage, 'keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const delta = e.shiftKey ? 30 : 10
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') lon = wrap(lon - delta)
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') lon = wrap(lon + delta)
      else if (e.key === 'Home') { lon = initialLon; lat = initialLat; elapsed = 0 }
      else return
      e.preventDefault()
      if (selected) select(null)
      stop()
    })
  }

  const resizeObserver = new win.ResizeObserver(resize)
  const visibility = new win.IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    refresh()
  })
  on(doc, 'visibilitychange', refresh)
  on(win, 'resize', resize)
  visibility.observe(host)
  resizeObserver.observe(host)
  resize()
  return () => {
    if (!alive) return
    alive = false
    win.cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    visibility.disconnect()
    for (const unsubscribe of subscriptions.splice(0)) unsubscribe()
    host.remove()
  }
}
