export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
  const num = (x, fallback, a, b) => Number.isFinite(x) ? clamp(x, a, b) : fallback
  const hex = (s, fallback) => typeof s === 'string' && /^#[\da-f]{6}$/i.test(s) ? s : fallback
  const rgb = s => [1,3,5].map(i => parseInt(s.slice(i, i + 2), 16))
  const tau = Math.PI * 2, rad = Math.PI / 180
  const host = doc.createElement('div')
  host.className = 'route-sphere'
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

  const initialLon = num(options.longitude, -5, -180, 180)
  const initialLat = num(options.latitude, 24, -85, 85)
  const roll = num(options.roll, -14, -180, 180) * rad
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

  const skin = {
    space: hex(options.space, '#040a14'),
    night: hex(options.night, '#050923'),
    shallows: hex(options.shallows, '#096486'),
    rim: hex(options.rim, '#3ff1e3'),
    land: hex(options.land, '#b9fff0'),
    line: hex(options.line, '#ffad6e'),
    beam: hex(options.beam, '#fff3ce'),
    backlight: hex(options.backlight, '#7b8ade')
  }
  host.style.backgroundColor = skin.space
  host.style.setProperty('--focus', skin.rim)
  const density = Math.round(num(options.density, 156, 35, 285))
  const count = Math.round(4 * density * density / Math.PI)
  const dotScale = num(options.dotScale, 1, .25, 2.2)
  const lineWeight = num(options.lineWeight, 1, .25, 3)
  const rotation = num(options.rotation, 1.65, -35, 35)
  const light = rad * num(options.lightAngle, -49, -360, 360)
  const lx = Math.cos(light), ly = Math.sin(light)
  const scale = num(options.scale, 1, .35, 1.8)
  const nightSky = doc.createElement('canvas')
  let grains = []
  function sampleLand() {
    // A Fibonacci lattice keeps the area represented by one mark constant at the poles.
    const width = 1536, values = readLand(width)
    if (!values) return
    const lattice = [], turn = (Math.sqrt(5) - 1) / 2
    for (let i=0; i<count; i++) {
      const t = (i * turn) % 1, a = (t - .5) * tau
      const y = 1 - 2 * (i + .5) / count, radius = Math.sqrt(1 - y*y)
      const row = Math.floor(Math.acos(y) / tau * width)
      const coverage = values[row * width + Math.floor(t * width)]
      if (coverage >= 110) lattice.push(radius*Math.sin(a), y, radius*Math.cos(a))
    }
    grains = new Float32Array(lattice)
  }
  function atmosphere() {
    // The light and atmosphere stay in camera space as the land turns underneath.
    const ink = rgb(skin.space), shadow = rgb(skin.night), water = rgb(skin.shallows)
    const edge = rgb(skin.rim), bounce = rgb(skin.backlight), pearl = rgb(skin.land)
    const plate = nightSky.getContext('2d')
    const resolution = Math.min(ratio, 1280 / (r * 2))
    const side = Math.max(1, Math.ceil(r * 3.2 * resolution))
    nightSky.width = nightSky.height = side
    const map = plate.createImageData(side, side), bytes = map.data
    const unit = 3.2 / side
    let seed = 75233
    for (let y=0, i=0; y<side; y++) {
      const sy = (y + .5)*unit - 1.6
      for (let x=0; x<side; x++, i+=4) {
        const sx = (x + .5)*unit - 1.6
        const d = Math.sqrt(sx*sx + sy*sy), gap = d - 1
        const key = sx*lx + sy*ly
        const lit = clamp(.45 + key*.59)
        const axis = lit*lit*lit
        const fade = clamp(.5 - gap/unit)
        const air = Math.max(0, gap)
        const glow = (Math.exp(-air*163)*.78 + Math.exp(-air*38)*.27 + Math.exp(-air*8)*.104)
        const aura = glow * (.033 + axis)
        const z = Math.sqrt(Math.max(0, 1 - d*d))
        const scatter = Math.max(0, .34 + key*.49 + z*.16)
        const haze = Math.exp(Math.min(gap, 0)*13) * axis
        const fringe = Math.exp(Math.min(gap, 0)*110)
        const fill = Math.pow(clamp(-sx*.86 + sy*.46), 4) * (.068 + .195*d**8)
        seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
        const grain = (seed / 4294967296 - .5) * (1.3 + lit*3.1)
        for (let j=0;j<3;j++) {
          const outside = ink[j] + edge[j]*aura + pearl[j]*glow*axis*.19
          const inside = shadow[j] + (water[j]-shadow[j])*scatter*scatter
            + edge[j]*(haze*.50 + fringe*(axis*.33+.035))
            + pearl[j]*fringe*(axis*.45+.05) + bounce[j]*fill
          bytes[i+j] = outside + fade * (inside - outside) + grain
        }
        bytes[i+3] = 255
      }
    }
    plate.putImageData(map, 0, 0)
  }
  const sky = doc.createElement('canvas')
  function layout() {
    cx = w * num(options.centerX, .5, 0, 1)
    cy = h * num(options.centerY, .512, 0, 1)
    r = Math.min(w,h) * .374 * scale
    atmosphere()
    sky.width = canvas.width
    sky.height = canvas.height
    const c = sky.getContext('2d')
    c.fillStyle = skin.space
    c.fillRect(0, 0, sky.width, sky.height)
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
    c.drawImage(nightSky, cx - r*1.6, cy - r*1.6, r*3.2, r*3.2)
    const n = Math.round(num(options.stars, 1, 0, 4) * Math.min(720, w * h / 4250))
    let state = 231
    const noise = () => ((state = (Math.imul(state,1664525)+1013904223)>>>0) / 4294967296)
    for (let i=0; i<n; i++) {
      const x = noise()*w, y = noise()*h, value = noise()
      if (Math.hypot(x-cx,y-cy) < r * 1.018) continue
      const size = .32 + .76 * value**7
      c.fillStyle = i % 4 === 0 ? skin.rim : skin.land
      c.globalAlpha = .10 + .68 * value**3
      c.beginPath()
      c.arc(x,y,size,0,tau)
      c.fill()
      if (value > .945) {
        c.globalAlpha = .10
        c.beginPath()
        c.arc(x,y,size*2.35,0,tau)
        c.fill()
      }
    }
  }
  const marks = Array.from({length:16}, (_, k) => {
    const shade = rgb(skin.backlight), face = rgb(skin.land), t = k / 15
    return 'rgb(' + face.map((n,j) => Math.round(shade[j]*.55*(1-t) + n*t)).join(',') + ')'
  })
  const bins = marks.map(() => [])
  function continents(m) {
    for (const list of bins) list.length = 0
    for (let i=0; i<grains.length; i+=3) {
      const x = grains[i], y = grains[i+1], z = grains[i+2]
      const depth = m[6]*x + m[7]*y + m[8]*z
      if (depth < .038) continue
      const u = m[0]*x + m[1]*y + m[2]*z, v = m[3]*x + m[4]*y + m[5]*z
      const strength = clamp(.20 + .36 * depth + .47 * (lx*u + ly*v))
      const weight = clamp((depth - .038) * 3.7)
      const k = Math.round(15 * strength)
      bins[k].push(cx + u*r, cy + v*r, weight)
    }
    const size = clamp(Math.PI*r/density, 3.1, 13) * .167 * dotScale
    for (let k=0;k<bins.length;k++) {
      ctx.fillStyle = marks[k]
      ctx.beginPath()
      const list = bins[k]
      for (let j=0; j<list.length; j+=3) {
        const a = size * (.84 + k*.017) * list[j+2]
        ctx.moveTo(list[j]+a, list[j+1])
        ctx.arc(list[j], list[j+1], a, 0, tau)
      }
      ctx.fill()
    }
  }

  const stations = new Map()
  for (const p of (options.places || []).slice(0, 240)) {
    if (p && p.id && Number.isFinite(p.latitude) && Number.isFinite(p.longitude))
      stations.set(p.id, vector(wrap(p.longitude), clamp(p.latitude,-90,90)))
  }
  const tracks = [], anchors = new Set()
  for (const route of (options.routes || []).slice(0, 128)) {
    const a = stations.get(route?.from), b = stations.get(route?.to)
    if (!a || !b) continue
    const vertices = path(a, b, num(route.lift, .2, 0, 1))
    if (!vertices.length) continue
    tracks.push({ vertices, color:route.bright ? skin.beam : skin.line, bright:route.bright })
    anchors.add(a)
    anchors.add(b)
  }
  function shine(x, y, color, size, alpha) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, size)
    glow.addColorStop(0, color)
    glow.addColorStop(.24, color + '63')
    glow.addColorStop(1, color + '00')
    ctx.globalAlpha = alpha
    ctx.fillStyle = glow
    ctx.fillRect(x-size, y-size, size*2, size*2)
    ctx.globalAlpha = 1
  }
  function flights(m) {
    const weight = clamp(r / 265, .77, 1.75) * lineWeight
    ctx.lineJoin = ctx.lineCap = 'round'
    for (let i=0;i<tracks.length;i++) {
      const {vertices, color, bright} = tracks[i]
      const points = vertices.map(p => project(p, m))
      const step = points.length - 1
      trace(points)
      ctx.lineWidth = weight * 3.5
      ctx.strokeStyle = color + '13'
      ctx.stroke()
      ctx.lineWidth = weight * (bright ? 1.27 : 1.08)
      ctx.strokeStyle = color + (bright ? 'fb' : 'd9')
      ctx.stroke()

      const travel = ((.32 + .618*i + elapsed * (7.5 + i%5) / step) % 1) * step
      const j = Math.floor(travel), t = travel - j
      const tip = points[j].map((x,k) => x + (points[j+1][k]-x) * t)
      if (!visibleAt(tip)) continue
      const extent = Math.floor(step * .12)
      const tail = points[Math.max(0, j-extent)]
      const glow = ctx.createLinearGradient(tail[0],tail[1],tip[0],tip[1])
      glow.addColorStop(0, color + '00')
      glow.addColorStop(1, skin.beam)
      ctx.strokeStyle = glow
      ctx.lineWidth = weight * 1.65
      ctx.beginPath()
      ctx.moveTo(tip[0],tip[1])
      for (let k=j; k>=Math.max(0,j-extent) && visibleAt(points[k]); k--)
        ctx.lineTo(points[k][0], points[k][1])
      ctx.stroke()
      shine(tip[0], tip[1], color, 8*weight, .68)
      ctx.fillStyle = skin.beam
      ctx.beginPath()
      ctx.arc(tip[0],tip[1],1.28*weight,0,tau)
      ctx.fill()
    }
    for (const anchor of anchors) {
      const [x,y,z] = project(anchor,m)
      if (z < 0) continue
      const size = weight * (.85 + .15*z)
      shine(x,y,skin.line,12*size,.84)
      ctx.lineWidth = .8 * weight
      ctx.strokeStyle = skin.beam + '95'
      ctx.beginPath()
      ctx.ellipse(x,y,4.3*size,4.3*size*(.35+.65*z),Math.atan2(y-cy,x-cx)+Math.PI/2,0,tau)
      ctx.stroke()
      ctx.fillStyle = skin.beam
      ctx.beginPath()
      ctx.arc(x,y,2*size,0,tau)
      ctx.fill()
    }
  }
  function advance(dt) { lon = wrap(lon + rotation * dt) }
  function paint() {
    const m = basis()
    ctx.drawImage(sky,0,0,w,h)
    continents(m)
    flights(m)
  }

  const label = options.label || 'Globe with flight paths'
  const routes = (options.routes || []).filter(p => stations.has(p?.from) && stations.has(p?.to))
  const summary = routes.slice(0,128).map(p=>p.from+' to '+p.to).join(', ')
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
