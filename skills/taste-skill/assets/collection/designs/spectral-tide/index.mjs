export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const canvas = doc.createElement('canvas')
  canvas.className = 'spectral-tide'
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
  const colors = ["#ffaf45","#d859c4","#08b7c8","#422b90"]
    .map((fallback, i) => rgb(supplied[i % supplied.length], fallback))
  const paper = rgb(options.background, '#fbfbfa')
  const scale = number(options.scale, 1, .55, 2.6)
  const strength = number(options.strength, 1, 0, 1.7)
  const speed = number(options.speed, 0.7, 0, 4)
  const seed = Math.round(number(options.seed, 817, 0, 4294967295))
  let w = 0, h = 0, pixel = 1
  const blend = (from, to, u) => from.map((a, k) => a + (to[k] - a) * u)

  // Pixel spacing is expressed in CSS pixels. A value of one keeps the full optical detail.
  const vertical = false
  const pixelStep = Math.round(number(options.pixelStep, 1, 1, 16))
  const channelCount = 64
  const impulse = new Float32Array(channelCount)
  let gain = 0
  if (pixelStep > 1) canvas.style.imageRendering = 'pixelated'
  const initialPosition = number(options.centerX, .5, 0, 1)
  const centerY = number(options.centerY, .49, 0, 1)
  const opening = number(options.opening, .68, .25, .79)
  const rings = Math.round(number(options.rings, 3, 1, 6))
  const dispersion = number(options.dispersion, 1, .32, 1.65)
  const roughness = number(options.roughness, 1, 0, 2)
  const bursts = Math.round(number(options.bursts, 34, 0, 110))
  const [warm, rose, cool, violet] = colors
  const unit = 4096, span = 6656, levels = 32
  const tint = new Uint32Array(span * levels)
  // Use native byte order when addressing ImageData as packed pixels.
  const bytes = new Uint8ClampedArray(4)
  const packed = new Uint32Array(bytes.buffer)
  function pixelColor(r, g, b) {
    bytes[0] = r; bytes[1] = g; bytes[2] = b; bytes[3] = 255
    return packed[0]
  }
  const blank = pixelColor(...paper)
  let radius, raster, pixels, count, mappedX
  let coordinates, indices, points
  let ripple, grain, peaks, flares, rim, slope, stretch, brightness, shade

  function profile() {
    // Radial optical densities. Inner fringes are sharp, outer fringes broaden.
    const layers = []
    function add(center, width, opacity, color) {
      layers.push([center, Math.max(.54 / radius, width), opacity, color])
    }
    const distance = rings > 1 ? (.876 - opening) / (rings - 1) : 0
    for (let k = 0; k < rings; k++) {
      const r = opening + distance * k
      const width = Math.min(dispersion * (1 + k * .21), distance ? distance / .027 : 1.6)
      const spacing = Math.max(.84 / radius, .00335 * width)
      const gain = k === 0 && rings > 1 ? .36 : .91
      add(r - .017 * width, .016 * width, .032, violet)
      add(r, .009 * width, .076, k % 2 ? rose : cool)
      add(r - spacing, .00183 * width, .87 * gain, k % 2 ? cool : warm)
      add(r, .00149 * width, .84 * gain, rose)
      add(r + spacing, .00172 * width, .97 * gain, k % 2 ? warm : cool)
    }
    add(.998, .047 * dispersion, .105, violet)
    add(.982 - .022 * dispersion, .016 * dispersion, .74, warm)
    add(.982, .009 * dispersion, .92, rose)
    add(.982 + .011 * dispersion, .006 * dispersion, .57, violet)
    add(.982 + .019 * dispersion, .009 * dispersion, .99, cool)
    add(1.031, .012 * dispersion, .17, cool)
    add(1.091, .037 * dispersion, .19, violet)
    add(1.058, .009 * dispersion, .48, warm)
    add(1.073, .005 * dispersion, .33, rose)
    add(1.082, .004 * dispersion, .42, cool)
    add(1.093, .007 * dispersion, .43, violet)
    add(1.129, .013 * dispersion, .08, violet)
    for (let k = 0; k < span; k++) {
      const r = k / unit
      let color = paper
      for (const [center, width, opacity, ink] of layers) {
        const d = (r - center) / width
        if (d * d < 28) color = blend(color, ink, opacity * Math.exp(-.5 * d * d))
      }
      for (let j = 0; j < levels; j++) {
        const f = j / (levels - 1) * strength
        tint[j * span + k] = pixelColor(
          paper[0] + (color[0] - paper[0]) * f,
          paper[1] + (color[1] - paper[1]) * f,
          paper[2] + (color[2] - paper[2]) * f
        )
      }
    }
  }

  function layout() {
    const aspect = clamp((w / h - 1) * 1.8)
    radius = Math.max(1, Math.min(w, h) * (.458 + .079 * aspect) * scale ** .34)
    profile()
    raster = ctx.createImageData(w, h)
    pixels = new Uint32Array(raster.data.buffer)
    const capacity = Math.min(w * h, Math.ceil(radius * 3.26) ** 2)
    coordinates = new Uint32Array(capacity)
    indices = new Uint32Array(capacity)
    mappedX = NaN
    count = Math.round(clamp(tau * radius * 1.66, 720, 15500))
    const rand = random(seed)
    flares = Array.from({length: bursts}, (_, j) => ({
      center: Math.floor((j + rand()) * count / Math.max(1, bursts)),
      width: Math.max(2, (.0025 + rand() * .0073) * count),
      rate: 1.48 + 2.4 * rand(), phase: tau * rand(),
      energy: j % 8 === 1 ? 1.34 : .28 + rand() * .63
    }))
    const field = () => new Float32Array(count)
    ripple = field(); grain = field(); peaks = field()
    rim = field(); slope = field(); stretch = field()
    brightness = field(); shade = field()
    // Periodic correlated offsets break the outer edge into small facets.
    for (const [n, weight] of [[48, .55], [163, .25], [347, .136], [803, .064]]) {
      const stops = Array.from({length: n}, () => rand() * 2 - 1)
      for (let i = 0; i < count; i++) {
        const t = i / count * n, k = Math.floor(t)
        const f = clamp(4 * (t - k) - 1.5)
        ripple[i] += weight * (stops[k] * (1 - f) + stops[(k + 1) % n] * f)
      }
    }
    const rays = Float32Array.from({ length: count }, () => rand())
    for (let i = 0; i < count; i++) {
      grain[i] = .49 * rays[i] + .31 * rays[(i + 1) % count] + .2 * rays[(i + 2) % count]
    }
  }

  // Cache the polar conversion. A frame subsequently needs only one lookup
  // per affected pixel. The clear opening and the inner rings stay still.
  function project(centerX) {
    mappedX = centerX
    points = 0
    pixels.fill(blank)
    const center = w * centerX, middle = h * centerY
    const radiusMax = radius * 1.62
    const start = Math.max(0, Math.floor(center - radiusMax))
    const end = Math.min(w, Math.ceil(center + radiusMax))
    const stop = Math.min(h, Math.ceil(middle + radiusMax))
    for (let row = Math.max(0, Math.floor(middle - radiusMax)); row < stop; row++) {
      const y = row + .5 - middle
      for (let col = start; col < end; col++) {
        const x = col + .5 - center, r = Math.sqrt(x * x + y * y) / radius
        if (r > 1.62 || r < opening - .116) continue
        const at = row * w + col
        const k = Math.round(r * unit)
        if (r < .89) {
          const fade = r > .84 ? 1 : clamp((Math.abs(y) / (r * radius) - .12) * 5.2)
          const light = Math.round((levels - 1) * (.07 + .93 * fade))
          pixels[at] = tint[k + span * light]
        } else {
          const a = Math.floor((Math.atan2(y, x) / tau + .5) * count) % count
          coordinates[points] = (a << 16) | k
          indices[points++] = at
        }
      }
    }
  }

  function refract(t) {
    peaks.fill(0)
    for (const flare of flares) {
      const power = flare.energy * (.11 + .89 * (.5 + .5 * Math.cos(t * flare.rate + flare.phase)) ** 2)
      const n = Math.ceil(flare.width * 2.5)
      const axis = flare.center + Math.round(.24 * flare.width * Math.sin(.39 * t + flare.phase))
      for (let j = -n; j <= n; j++) {
        const i = (axis + count + j) % count
        const d = Math.abs(j) / flare.width
        peaks[i] += power * Math.exp(-1.93 * d * d) * (.14 + grain[i] * .96)
      }
    }
    for (let i = 0; i < count; i++) {
      const angle = tau * i / count
      const wave = .59 * Math.sin(17 * angle + 1.65 * t) + .41 * Math.cos(9 * angle - 2.63 * t)
      const pulse = .5 + .5 * Math.sin(7 * angle + 1.75 * t + ripple[i] * 4)
      const energy = reduced.matches ? 0 : impulse[Math.floor(i * channelCount / count)]
      const spike = peaks[i] + energy * (2.1 + .6 * grain[i])
      const shift = roughness * (.063 * spike + .012 * ripple[i] + .0027 * wave)
      const edge = Math.min(1.47, 1.009 + shift + (reduced.matches ? 0 : .049 * gain))
      rim[i] = edge * unit
      slope[i] = .119 / (edge - .89)
      stretch[i] = 1 / clamp(1 + roughness * (1.55 * spike + .36 * ripple[i] + .11 * wave), .45, 3.1)
      brightness[i] = span * Math.round((levels - 1) * clamp(.901 + roughness * (.09 * wave - .076 * ripple[i])))
      shade[i] = span * Math.round((levels - 1) * clamp(.68 + roughness * (.40 * pulse + .73 * spike - .29)))
    }
  }
  function paint(time, centerX) {
    if (mappedX !== centerX) project(centerX)
    refract(time)
    for (let i = 0; i < points; i++) {
      const entry = coordinates[i], a = entry >>> 16, k = entry & 65535
      const d = k - rim[a]
      const offset = Math.round(1.009 * unit + d * (d < 0 ? slope[a] : stretch[a]))
      let row = offset < 1.029 * unit ? brightness[a] : shade[a]
      if (offset > 1.015 * unit && offset < 1.043 * unit) {
        const fade = (offset / unit - 1.015) / .028
        row = span * Math.round((brightness[a] + (shade[a] - brightness[a]) * fade) / span)
      }
      pixels[indices[i]] = offset >= span ? blank : tint[offset + row]
    }
    ctx.putImageData(raster, 0, 0)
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
    if (!dirty && motion && last && now - last < (w * h > 1800000 ? 46 : 31)) { request(); return }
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
    const ratio = Math.min(pixelStep === 1 ? win.devicePixelRatio || 1 : 1 / pixelStep, 2, Math.sqrt(3400000 / (a * b)), 8192 / Math.max(a, b))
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
  // The host may supply measured amplitudes without granting microphone access.
  // Stop sending events at rest. A final zero restores the original profile.
  listen(root, 'tide:meter', event => {
    const data = event.detail || {}
    gain = number(data.level, 0, 0, 1)
    const source = data.bands
    const n = (Array.isArray(source) || ArrayBuffer.isView(source)) ? (source.length || 0) : 0
    for (let k=0;k<channelCount;k++) {
      const v = n ? source[Math.floor(k * n / channelCount)] : gain
      impulse[k] = number(v,0,0,1)
    }
    if (!reduced.matches) { dirty = true; request() }
  })
  if (options.interactive !== false && !root.closest('a,button,[inert],[aria-hidden="true"]')) {
    canvas.tabIndex = 0
    canvas.setAttribute('role', 'slider')
    canvas.setAttribute('aria-label', 'Horizontal position of the spectral opening')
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
