export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const limit = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
  const num = (x, fallback, lo, hi) => limit(Number.isFinite(x) ? x : fallback, lo, hi)
  const hex = (x, fallback) => typeof x === 'string' && /^#[\da-f]{6}$/i.test(x) ? x : fallback
  const add = (parent, tag, cls, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, {signal: events.signal})
  function url(src) {
    if (typeof src !== 'string' || !src.trim()) return ''
    if (/^data:image\/(?:png|avif|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/i.test(src)) return src
    try {
      const parsed = new URL(src, doc.baseURI)
      if (['https:', 'http:', 'blob:'].includes(parsed.protocol) ||
          (parsed.protocol === 'file:' && doc.location.protocol === 'file:')) return parsed.href
    } catch {}
    return ''
  }
  const host = add(root, 'div', 'icon-halo')
  const interactive = options.interactive !== false
  const background = hex(options.background, '#030511')
  const center = hex(options.center, '#f4fffe')
  const bloom = hex(options.bloom, '#5feefa')
  const shadow = hex(options.shadow, '#0c1548')
  const core = hex(options.core, '#172566')
  const count = Math.round(num(options.count, 285, 6, 780))
  const aperture = num(options.aperture, .355, .18, .58)
  const scale = num(options.scale, .98, .5, 1.65)
  const mark = num(options.markSize, .81, .3, 1)
  const size = num(options.iconSize, 1, .52, 1.68)
  const depth = num(options.depth, 1, 0, 1.5)
  const scatter = num(options.scatter, .78, 0, 1.5)
  const seed = Math.round(num(options.seed, 83, 0, 2147483647))
  const turn = num(options.turn, 0, -30, 30)
  const coast = num(options.coast, .8, 0, 1)
  const tau = Math.PI * 2
  const art = add(host, 'div', 'ih-art')
  const sea = add(art, 'canvas', 'ih-sea')
  const shoal = add(art, 'canvas', 'ih-shoal')
  const badge = add(art, 'canvas', 'ih-badge')
  art.setAttribute('aria-hidden', 'true')
  host.style.backgroundColor = background
  host.style.setProperty('--ih-ink', bloom)
  host.setAttribute('aria-label', options.alt || 'Icon halo')
  let angle = num(options.orientation, 0, -360, 360)
  let frame = 0, last = 0, inertia = 0, visible = true, drag = null
  let disposed = false, loaded = false, dimension = 0
  if (interactive) {
    host.tabIndex = 0
    host.setAttribute('role','slider')
    host.setAttribute('aria-valuemin','0')
    host.setAttribute('aria-valuemax','359')
    host.setAttribute('aria-roledescription','Rotation')
  } else host.setAttribute('role','img')

  function transform() {
    angle = (angle % 360 + 360) % 360
    shoal.style.transform = 'rotate(' + angle + 'deg)'
    if (interactive) {
      host.setAttribute('aria-valuenow', String(Math.floor(angle)))
      host.setAttribute('aria-valuetext', Math.floor(angle) + '°')
    }
  }
  function randomize(state) {
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0
      return state / 4294967296
    }
  }
  function rgba(c, a) {
    return c + Math.round(limit(a, 0, 1) * 255).toString(16).padStart(2, '0')
  }
  function gradient(ctx, colors) {
    const grad = ctx.createRadialGradient(0,0,0,0,0,1)
    for (const [radius, color] of colors) grad.addColorStop(limit(radius, 0, 1), color)
    ctx.fillStyle = grad
    ctx.fillRect(-1,-1,2,2)
  }

  // Decode each unique source once. The assembled layers rotate as a unit.
  const sourceMap = new Map()
  function load(src) {
    if (sourceMap.has(src)) return sourceMap.get(src)
    const source = url(src)
    if (!source) return Promise.resolve(null)
    const image = new win.Image()
    image.decoding = 'async'
    image.src = source
    const result = image.decode().then(() => image.naturalWidth ? image : null, () => null)
    sourceMap.set(src, result)
    return result
  }
  let symbol, sprites
  const paths = (Array.isArray(options.icons) ? options.icons : []).slice(0, 48)
  Promise.all([load(options.silhouette), ...paths.map(load)]).then(([logo, ...art]) => {
    if (disposed) return
    symbol = logo
    sprites = art.filter(Boolean)
    loaded = true
    render()
    sync()
  })
  function render() {
    if (disposed || !loaded) return
    const length = Math.min(host.clientWidth, host.clientHeight) * scale
    if (!length) return
    art.style.width = art.style.height = length + 'px'
    const pixels = Math.min(2560, Math.ceil(length * limit(win.devicePixelRatio || 1, 1.5, 2.5)))
    if (pixels === dimension) return
    dimension = pixels
    const random = randomize(seed)
    const layer = canvas => {
      canvas.width = canvas.height = pixels
      const ctx = canvas.getContext('2d')
      const r = pixels / 2
      ctx.setTransform(r, 0, 0, r, r, r)
      ctx.imageSmoothingQuality = 'high'
      return ctx
    }
    const back = layer(sea), ring = layer(shoal), front = layer(badge)
    gradient(back, [
      [0,center], [aperture * .815,center],
      [aperture * .985,rgba(center,.99)], [aperture + .07,rgba(bloom,.94)],
      [aperture + .17,rgba(bloom,.6)], [.74,rgba(shadow,.7)], [.94,rgba(shadow,0)]
    ])
    const stamp = (ctx, image, x, y, d, spin, flip = false) => {
      const k = d / Math.max(image.naturalWidth, image.naturalHeight)
      const w = image.naturalWidth * k, h = image.naturalHeight * k
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(spin)
      if (flip) ctx.scale(-1,1)
      ctx.drawImage(image,-w/2,-h/2,w,h)
      ctx.restore()
    }
    if (sprites.length) {
      // The first pass is a submerged, tightly packed reef. A second shoal
      // casts sharper silhouettes at the waterline and breaks the contour.
      const stride = .918 - aperture
      const base = Math.min(.255, Math.sqrt(3.35 * (.88 - aperture ** 2) / count) * 1.62) * size
      const particle = (i, start, n, near) => {
        const u = (i - start + .5) / n
        const t = (i * 2.39996323 + random() * .28 * scatter) % tau
        const d = base * (near ? .64 + .72 * random() : .61 + .55 * random())
        const edge = Math.min(.997 - d * .535, aperture + stride * (near ? .82 : 1))
        const dist = limit(aperture + stride * (1 - u) + (random() - .5) * .112 * scatter,
          Math.min(edge,aperture + d * .34), edge)
        const x = Math.cos(t) * dist, y = Math.sin(t) * dist
        const facing = t + Math.PI / 2 + (random() - .5) * scatter * 2
        const image = sprites[Math.floor(random() * sprites.length)]
        stamp(ring, image, x, y, d, facing, random() > .5)
      }
      const split = Math.max(1, Math.round(count * .72))
      for (let i=0; i<split; i++) particle(i, 0, split, false)
      ring.globalCompositeOperation = 'source-atop'
      gradient(ring, [[0,rgba(bloom,.42 * depth)], [.62,rgba(shadow,.31 * depth)], [.92,rgba(shadow,.58 * depth)]])
      ring.globalCompositeOperation = 'source-over'
      ring.shadowColor = rgba(shadow,.79 * depth)
      ring.shadowBlur = pixels * .008
      ring.shadowOffsetY = pixels * .004
      for (let i=split; i<count; i++) particle(i, split, count-split, true)
      ring.shadowColor = '#00000000'
      ring.globalCompositeOperation = 'source-atop'
      gradient(ring, [
        [0,rgba(center,.84*depth)], [aperture,rgba(bloom,.38*depth)],
        [aperture + .17,rgba(bloom,.025*depth)], [.7,rgba(shadow,.04*depth)],
        [.93,rgba(shadow,.68*depth)], [1,rgba(shadow,.88*depth)]
      ])
    }
    if (symbol) {
      const diameter = 2 * mark * aperture
      if (options.preserveColor || !sprites.length) {
        stamp(front, symbol, 0, 0, diameter, 0)
      } else {
        front.fillStyle = core
        front.fillRect(-aperture,-aperture,aperture*2,aperture*2)
        const side = Math.round(limit(Math.sqrt(count) * .56, 4, 17))
        const step = diameter / side
        for (let row=0; row<side; row++) for (let col=0; col<side; col++) {
          const image = sprites[Math.floor(random()*sprites.length)]
          const x = step * (col + .5 - side/2 + (random() - .5) * .63)
          const y = step * (row + .5 - side/2 + (random() - .5) * .63)
          stamp(front,image,x,y,step*(1 + random()*.83),(random()-.5)*2.8)
        }
        front.globalCompositeOperation = 'source-atop'
        gradient(front, [[0,rgba(core,.32)], [aperture,rgba(core,.86)]])
        front.globalCompositeOperation = 'destination-in'
        stamp(front, symbol, 0, 0, diameter, 0)
      }
    }
    transform()
  }
  function animate(now) {
    frame = 0
    const dt = last ? Math.min((now - last) / 1000, .05) : 0
    last = now
    angle += (turn + inertia) * dt
    inertia *= Math.exp(-dt * (4 + 8 * (1 - coast)))
    if (Math.abs(inertia) < .16) inertia = 0
    transform()
    if (turn || inertia) frame = win.requestAnimationFrame(animate)
  }
  function sync() {
    win.cancelAnimationFrame(frame)
    frame = last = 0
    if (motion.matches) inertia = 0
    if (!disposed && loaded && visible && !doc.hidden && !motion.matches &&
        !drag && (turn || inertia)) frame = win.requestAnimationFrame(animate)
  }
  function point(event) {
    const rect = host.getBoundingClientRect()
    return Math.atan2(event.clientY - rect.top - rect.height / 2, event.clientX - rect.left - rect.width / 2)
  }
  if (interactive) {
    listen(host, 'pointerdown', event => {
      if (!event.isPrimary || event.button) return
      drag = {theta:point(event), id:event.pointerId, time:event.timeStamp}
      host.setPointerCapture(event.pointerId)
      inertia = 0
      sync()
    })
    listen(host, 'pointermove', event => {
      if (event.pointerId !== drag?.id) return
      const theta = point(event)
      const delta = theta - drag.theta
      const degrees = Math.atan2(Math.sin(delta),Math.cos(delta)) * 180 / Math.PI
      const dt = Math.max(8, event.timeStamp - drag.time)
      angle += degrees
      inertia = limit(degrees * 1000 / dt, -210, 210) * coast
      drag.theta = theta
      drag.time = event.timeStamp
      transform()
    })
    const release = event => {
      if (event.pointerId !== drag?.id) return
      if (event.timeStamp - drag.time > 90 || event.type === 'pointercancel') inertia = 0
      drag = null
      if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId)
      sync()
    }
    listen(host, 'pointerup', release)
    listen(host, 'pointercancel', release)
    listen(host, 'lostpointercapture', release)
    listen(host, 'keydown', event => {
      const delta = {ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5,PageDown:-30,PageUp:30}[event.key]
      if (delta == null && event.key !== 'Home' && event.key !== 'End') return
      event.preventDefault()
      angle = event.key === 'Home' ? 0 : event.key === 'End' ? 359 : angle + delta
      inertia = 0
      transform()
      sync()
    })
  }
  const resize = new win.ResizeObserver(render)
  const observer = new win.IntersectionObserver(entries => {
    visible = entries[entries.length-1].isIntersecting
    sync()
  })
  resize.observe(host)
  observer.observe(host)
  listen(doc, 'visibilitychange', sync)
  listen(motion, 'change', sync)
  transform()
  return () => {
    disposed = true
    events.abort()
    if (drag && host.hasPointerCapture(drag.id)) host.releasePointerCapture(drag.id)
    win.cancelAnimationFrame(frame)
    resize.disconnect()
    observer.disconnect()
    host.remove()
    for (const canvas of [sea, shoal, badge]) canvas.width = canvas.height = 1
    sourceMap.clear()
  }
}
