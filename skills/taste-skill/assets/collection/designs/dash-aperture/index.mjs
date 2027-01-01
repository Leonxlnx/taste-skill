export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const canvas = doc.createElement('canvas')
  canvas.className = 'dash-aperture'
  root.appendChild(canvas)
  const ctx = canvas.getContext('2d', { alpha: false })
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
  const number = (x, fallback, a, b) => Number.isFinite(x) ? clamp(x, a, b) : fallback
  const tau = Math.PI * 2
  function rgb(value, fallback) {
    let v = typeof value === 'string' && /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value) ? value : fallback
    if (v.length === 4) v = '#' + v.slice(1).replace(/./g, c => c + c)
    return [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16))
  }
  function random(start) {
    let n = start >>> 0
    return () => {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0
      return n / 4294967296
    }
  }
  const supplied = Array.isArray(options.colors) ? options.colors : []
  const colors = ["#c10a52","#ffdfb4","#fff4ed"]
    .map((fallback, i) => rgb(supplied[i % supplied.length], fallback))
  const paper = rgb(options.background, '#ff5449')
  const scale = number(options.scale, 1, .55, 2.6)
  const strength = number(options.strength, 1, 0, 1.7)
  const speed = number(options.speed, 0, 0, 4)
  const seed = Math.round(number(options.seed, 157, 0, 4294967295))
  let w = 0, h = 0, pixel = 1
  const blend = (from, to, u) => from.map((a, k) => a + (to[k] - a) * u)
  const ink = (channels, alpha = 1) => 'rgba(' + channels.map(c => Math.round(clamp(c, 0, 255))).join(',') + ',' + clamp(alpha) + ')'

  const vertical = false
  const initialPosition = number(options.centerX, .5, 0, 1)
  const centerY = number(options.centerY, .5, 0, 1)
  const opening = number(options.opening, .56, 0, .92)
  const radius = number(options.radius, 1, .2, 2.4)
  const columns = Math.round(number(options.columns, 18, 6, 48))
  const angle = number(options.angle, 42, -360, 360) * tau / 360
  const amplitude = number(options.amplitude, .066, 0, .18)
  const cycles = number(options.cycles, 2.5, .5, 5)
  const stroke = number(options.stroke, 1, .25, 2.5)
  const dashLength = number(options.dashLength, .42, .08, .9)
  const rand = random(seed)
  const phase = rand() * tau, shift = rand() * 2 - 1
  const tilt = rand() * .28 + .03
  const cos = Math.cos(angle), sin = Math.sin(angle)
  const steps = Math.ceil(16 * cycles)
  let outer, inner, pitch, reach, sky, weight

  function layout() {
    outer = Math.min(w, h) * .456 * radius
    inner = outer * opening
    pitch = Math.max(4 * pixel, 2 * outer * scale / columns)
    weight = Math.max(.69 * pixel, .081 * pitch * stroke)
    // Keep consecutive waves separate even at a vertical stroke angle.
    reach = Math.min(1.33, (.994 - weight / pitch) / Math.max(Math.abs(sin), Math.abs(cos))) * pitch
    sky = ctx.createLinearGradient(w * (.5 + tilt), 0, w * (.5 - tilt), h)
    sky.addColorStop(0, ink(paper))
    sky.addColorStop(.51, ink(blend(paper, colors[0], .37)))
    sky.addColorStop(1, ink(colors[0]))
  }
  function paint(time, centerX) {
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)
    if (!strength) return
    const x = w * centerX, y = h * centerY
    const drift = phase + 1.15 * time
    const wave = []
    for (let k = 0; k <= steps; k++) {
      const t = k / steps
      const u = (t - .5) * reach
      const v = Math.sin(t * cycles * tau + drift) * pitch * amplitude
      wave.push([cos * u - sin * v, sin * u + cos * v])
    }
    const dx = cos * pitch * dashLength / 2, dy = sin * pitch * dashLength / 2
    const limit = Math.ceil(outer / pitch) + 2
    ctx.save()
    ctx.translate(x, y)
    ctx.beginPath()
    ctx.arc(0, 0, outer, 0, tau)
    if (inner > 0) { ctx.moveTo(inner, 0); ctx.arc(0, 0, inner, 0, tau) }
    ctx.clip('evenodd')
    ctx.lineWidth = weight
    ctx.lineJoin = 'round'
    // One path for each ink. The two sets share a pitch and the same cutout.
    for (let kind = 0; kind < 2; kind++) {
      ctx.strokeStyle = ink(colors[kind + 1], strength * (kind ? .82 : .75))
      ctx.lineCap = kind ? 'butt' : 'round'
      ctx.beginPath()
      for (let i = -limit; i <= limit; i++) {
        if ((i & 1) !== kind) continue
        const a = (i + shift) * pitch
        for (let j = -limit; j <= limit; j++) {
          const b = (j + shift * .5 + kind * .17) * pitch
          const d = Math.hypot(a, b)
          if (d < inner - pitch || d > outer + pitch) continue
          if (kind) {
            ctx.moveTo(a - dx, b - dy)
            ctx.lineTo(a + dx, b + dy)
          } else {
            ctx.moveTo(a + wave[0][0], b + wave[0][1])
            for (let k = 1; k < wave.length; k++) ctx.lineTo(a + wave[k][0], b + wave[k][1])
          }
        }
      }
      ctx.stroke()
    }
    ctx.restore()
  }

  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const lifetime = new win.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: lifetime.signal })
  let active = true, visible = true, dirty = false
  let frame = 0, last = 0, elapsed = 0, pointer = null
  let position = initialPosition
  const canPlay = () => speed > 0 && !reduced.matches
  function request() {
    if (active && w && h && !frame && !doc.hidden && visible) frame = win.requestAnimationFrame(update)
  }
  function update(now) {
    frame = 0
    if (!active || !visible || doc.hidden || !w || !h) return
    const motion = canPlay()
    if (!dirty && motion && last && now - last < (w * h > 1800000 ? 31 : 15)) { request(); return }
    if (motion && last) elapsed += Math.min(.09, (now - last) * .001) * speed
    last = motion ? now : 0
    if (dirty || motion) paint(reduced.matches ? 0 : elapsed, position)
    dirty = false
    if (motion) request()
  }
  function resume() {
    if (frame) win.cancelAnimationFrame(frame)
    last = frame = 0
    dirty = true
    request()
  }
  function resize() {
    if (!active) return
    const a = root.clientWidth, b = root.clientHeight
    if (!a || !b) { w = h = 0; last = 0; return }
    const ratio = Math.min(win.devicePixelRatio || 1, 2, Math.sqrt(3400000 / (a * b)), 8192 / Math.max(a, b))
    const x = Math.max(1, Math.round(a * ratio)), y = Math.max(1, Math.round(b * ratio))
    if (x === w && y === h && pixel === ratio) return
    pixel = ratio
    canvas.width = w = x
    canvas.height = h = y
    layout()
    // Draw synchronously, including hidden export mounts.
    paint(reduced.matches ? 0 : elapsed, position)
    last = 0
    dirty = false
    if (canPlay()) request()
  }
  if (options.interactive !== false && !root.closest('a,button,[inert],[aria-hidden="true"]')) {
    canvas.tabIndex = 0
    canvas.setAttribute('role', 'slider')
    canvas.setAttribute('aria-label', 'Horizontal position of the patterned opening')
    canvas.setAttribute('aria-valuemin', '0')
    canvas.setAttribute('aria-valuemax', '100')
    canvas.setAttribute('aria-orientation', vertical ? 'vertical' : 'horizontal')
    function setPosition(value) {
      position = clamp(value)
      canvas.setAttribute('aria-valuenow', String(Math.round(position * 100)))
      dirty = true
      request()
    }
    const readPointer = event => {
      if (event.pointerId !== pointer) return
      const box = canvas.getBoundingClientRect()
      if (box.width && box.height) setPosition(vertical ? 1 - (event.clientY - box.top) / box.height : (event.clientX - box.left) / box.width)
    }
    function release() {
      if (pointer != null && canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer)
      pointer = null
    }
    canvas.setAttribute('aria-valuenow', String(Math.round(position * 100)))
    listen(canvas, 'pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || pointer !== null) return
      pointer = event.pointerId
      canvas.setPointerCapture(pointer)
      readPointer(event)
    })
    listen(canvas, 'pointermove', readPointer)
    listen(canvas, 'pointerup', event => { if (pointer === event.pointerId) { readPointer(event); release() } })
    for (const type of ['pointercancel', 'lostpointercapture']) {
      listen(canvas, type, event => { if (pointer === event.pointerId) release() })
    }
    listen(canvas, 'keydown', event => {
      if (event.ctrlKey || event.altKey || event.metaKey) return
      const step = event.shiftKey ? .1 : .025
      const values = {
        ArrowLeft: position - step, ArrowRight: position + step,
        ArrowUp: position + step, ArrowDown: position - step,
        Home: 0, End: 1, Escape: initialPosition
      }
      if (!Object.hasOwn(values, event.key)) return
      event.preventDefault()
      setPosition(values[event.key])
    })
    lifetime.signal.addEventListener('abort', release, { once: true })
  } else {
    canvas.setAttribute('aria-hidden', 'true')
  }
  const sizeObserver = new win.ResizeObserver(resize)
  const visibility = new win.IntersectionObserver(entries => {
    const next = entries[entries.length - 1].isIntersecting
    if (visible === next) return
    visible = next
    resume()
  })
  sizeObserver.observe(root)
  visibility.observe(canvas)
  listen(doc, 'visibilitychange', resume)
  listen(win, 'resize', resize)
  listen(reduced, 'change', resume)
  resize()

  return () => {
    if (!active) return
    active = false
    visibility.disconnect()
    sizeObserver.disconnect()
    lifetime.abort()
    win.cancelAnimationFrame(frame)
    canvas.remove()
    canvas.width = canvas.height = 1
  }
}
