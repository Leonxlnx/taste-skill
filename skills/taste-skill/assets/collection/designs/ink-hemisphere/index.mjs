export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
  const num = (x, fallback, a, b) => Number.isFinite(x) ? clamp(x, a, b) : fallback
  const hex = (s, fallback) => typeof s === 'string' && /^#[\da-f]{6}$/i.test(s) ? s : fallback
  const tau = Math.PI * 2, rad = Math.PI / 180
  const host = doc.createElement('div')
  host.className = 'ink-hemisphere'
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

  const initialLon = num(options.longitude, 130, -180, 180)
  const initialLat = num(options.latitude, 11, -85, 85)
  const roll = num(options.roll, 16, -180, 180) * rad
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

  const paper = hex(options.paper, '#fffefa')
  const ink = hex(options.ink, '#36586c')
  const wash = hex(options.wash, '#b8dce2')
  const halo = hex(options.halo, '#c6e4ef')
  const density = Math.round(num(options.density, 215, 32, 300))
  const opacity = num(options.opacity, .665, 0, 1)
  const dotScale = num(options.dotScale, 1, .2, 1.85)
  const lineWeight = num(options.lineWeight, 1, .25, 4)
  const sway = num(options.sway, 3.5, 0, 90)
  const cycle = num(options.cycle, 28, 4, 240)
  const scale = num(options.scale, 1, .28, 2.4)
  const plate = doc.createElement('canvas')
  host.style.setProperty('--focus', ink)
  if (!interactive) host.style.pointerEvents = 'none'
  if (!options.transparent) host.style.backgroundColor = paper
  let grains = []
  function sampleLand() {
    // Halve the number of dots around each parallel when its radius halves.
    const width = 1536, values = readLand(width)
    if (!values) return
    const points = []
    for (let row=0; row<density; row++) {
      const t = (row + .5) / density
      const ring = Math.sin(Math.PI * t), y = Math.cos(Math.PI * t)
      const n = Math.round(2 * density * ring)
      const offset = (row % 2) * .5, band = Math.floor(t * width * .5) * width
      for (let col=0; col<n; col++) {
        const f = (col + offset) / n
        if (values[band + Math.floor(f * width)] < 110) continue
        const a = (f - .5) * tau
        points.push(ring*Math.sin(a), y, ring*Math.cos(a))
      }
    }
    grains = new Float32Array(points)
  }
  function layout() {
    cx = w * num(options.centerX, .735, -.25, 1.25)
    cy = h/2 + Math.min(h, w * 1.28) * (num(options.centerY, .78, -.25, 1.25) - .5)
    r = .68 * Math.min(Math.max(w,h), w * 1.1, h * 1.08) * scale
    plate.width = canvas.width
    plate.height = canvas.height
    const c = plate.getContext('2d')
    c.setTransform(ratio,0,0,ratio,0,0)
    if (!options.transparent) {
      c.fillStyle = paper
      c.fillRect(0,0,w,h)
    }
    const aura = c.createRadialGradient(cx, cy, r*.98, cx, cy, r*1.21)
    aura.addColorStop(0,halo+'91')
    aura.addColorStop(.25,halo+'40')
    aura.addColorStop(.58,halo+'10')
    aura.addColorStop(1,halo+'00')
    c.fillStyle = aura
    c.fillRect(0,0,w,h)
    c.beginPath()
    c.arc(cx,cy,r,0,tau)
    c.clip()
    c.fillStyle = paper
    c.fillRect(0,0,w,h)
    const shade = c.createRadialGradient(cx-r*.46, cy-r*.44, r*.12, cx-r*.33, cy-r*.38, r*1.39)
    shade.addColorStop(0,wash+'00')
    shade.addColorStop(.35,wash+'09')
    shade.addColorStop(.64,wash+'48')
    shade.addColorStop(1,wash+'bf')
    c.fillStyle = shade
    c.fillRect(0,0,w,h)
    const lip = c.createRadialGradient(cx,cy,r*.78,cx,cy,r)
    lip.addColorStop(0,paper+'00')
    lip.addColorStop(.88,paper+'55')
    lip.addColorStop(1,paper+'c9')
    c.fillStyle = lip
    c.fillRect(0,0,w,h)
  }
  const buckets = Array.from({length:14}, () => [])
  function halftone(m) {
    for (const list of buckets) list.length = 0
    const base = clamp(Math.PI*r/density, 3.5, 13) * .184 * dotScale
    for (let i=0; i<grains.length; i+=3) {
      const x = grains[i], y = grains[i+1], z = grains[i+2]
      const depth = m[6]*x + m[7]*y + m[8]*z
      if (depth <= .018) continue
      const u = cx + (m[0]*x + m[1]*y + m[2]*z)*r
      const v = cy + (m[3]*x + m[4]*y + m[5]*z)*r
      if (u < -base || v < -base || u > w+base || v > h+base) continue
      const tone = clamp(Math.sqrt(depth) * (.95 + .13 * ((u-cx)+(v-cy))/r))
      buckets[Math.round(tone*13)].push(u,v)
    }
    ctx.fillStyle = ink
    for (let k=0;k<buckets.length;k++) {
      const list = buckets[k], t = k/13
      const radius = base * (.33 + .74*t)
      ctx.globalAlpha = opacity * (.35 + .65*t)
      ctx.beginPath()
      for (let j=0; j<list.length; j+=2) {
        ctx.moveTo(list[j]+radius, list[j+1])
        ctx.arc(list[j],list[j+1],radius,0,tau)
      }
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }
  const links = []
  const place = p => vector(wrap(p.longitude), clamp(p.latitude,-90,90))
  for (const thread of (options.links || []).slice(0, 64)) {
    if (![thread?.from,thread?.to].every(p => p && Number.isFinite(p.latitude) && Number.isFinite(p.longitude))) continue
    const points = path(place(thread.from), place(thread.to), num(thread.lift, .12, 0, .7))
    if (points.length) links.push({points, color:hex(thread.color, ink)})
  }
  function threads(m) {
    const unit = clamp(r/345, .75, 1.65) * lineWeight
    ctx.lineJoin = ctx.lineCap = 'round'
    for (const [i,link] of links.entries()) {
      const points = link.points.map(p => project(p, m))
      ctx.strokeStyle = ctx.fillStyle = link.color
      ctx.lineWidth = unit * .93
      ctx.globalAlpha = .68
      trace(points)
      ctx.stroke()
      const progress = (elapsed / (10+i%6) + .236*i + .2) % 1
      const j = progress * (points.length-1)
      const idx = Math.floor(j)
      const tip = points[idx].map((x,k) => x + (points[idx+1][k]-x) * (j-idx))
      if (visibleAt(tip)) {
        ctx.globalAlpha = .86
        ctx.beginPath()
        ctx.arc(tip[0],tip[1],1.45*unit,0,tau)
        ctx.fill()
      }
      for (const [x,y,z] of [points[0],points[points.length-1]]) {
        if (z <= 0) continue
        ctx.globalAlpha = .27
        ctx.beginPath()
        ctx.arc(x,y,5.75*unit,0,tau)
        ctx.fill()
        ctx.globalAlpha = 1
        ctx.beginPath()
        ctx.arc(x,y,2.95*unit,0,tau)
        ctx.fill()
        ctx.strokeStyle = paper
        ctx.lineWidth = unit
        ctx.stroke()
      }
    }
    ctx.globalAlpha = 1
  }
  function advance(dt) {
    const phase = tau/cycle
    lon = wrap(lon + sway * (Math.sin(elapsed*phase) - Math.sin((elapsed-dt)*phase)))
  }
  function paint() {
    const m = basis()
    if (options.transparent) ctx.clearRect(0,0,w,h)
    ctx.drawImage(plate,0,0,w,h)
    halftone(m)
    threads(m)
  }

  const label = options.label || 'Halftone globe'
  const summary = (options.links || []).slice(0,64)
    .filter(p=>p?.from?.name && p?.to?.name).map(p=>p.from.name+' to '+p.to.name).join(', ')
  stage.setAttribute('aria-description', (interactive ? 'Drag to rotate. Arrow keys turn the globe. Home restores the initial view. ' : '') + summary)
  function describe() {
    if (!interactive) {
      stage.setAttribute('aria-label', label)
      return
    }
    const still = !speed || reduce.matches
    stage.setAttribute('aria-label', label + (still ? '. Turn east' : '. Pause motion'))
    stage.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight ArrowUp ArrowDown Home')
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
      lon = wrap(drag.lon - (dx*ca + dy*sa) * 62 / r)
      lat = clamp(drag.lat + (dy*ca - dx*sa) * 56 / r, -85, 85)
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
      if (e.key === 'ArrowLeft') lon = wrap(lon - delta)
      else if (e.key === 'ArrowRight') lon = wrap(lon + delta)
      else if (e.key === 'ArrowUp') lat = clamp(lat + delta, -85, 85)
      else if (e.key === 'ArrowDown') lat = clamp(lat - delta, -85, 85)
      else if (e.key === 'Home') { lon = initialLon; lat = initialLat; elapsed = 0 }
      else return
      e.preventDefault()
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
