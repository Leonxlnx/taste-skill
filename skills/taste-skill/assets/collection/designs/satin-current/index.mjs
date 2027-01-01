export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const canvas = doc.createElement('canvas')
  canvas.className = 'satin-current'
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
  const colors = ["#d4cfff","#9476ff","#1346ee","#acffd4","#12cbb7"]
    .map((fallback, i) => rgb(supplied[i % supplied.length], fallback))
  const paper = rgb(options.background, '#fffefd')
  const scale = number(options.scale, 1, .55, 2.6)
  const strength = number(options.strength, 1, 0, 1.7)
  const speed = number(options.speed, 0.5, 0, 4)
  const seed = Math.round(number(options.seed, 49, 0, 4294967295))
  let w = 0, h = 0, pixel = 1
  const blend = (from, to, u) => from.map((a, k) => a + (to[k] - a) * u)

  const vertical = false
  const initialPosition = number(options.centerX, .5, 0, 1)
  const bend = number(options.bend, 1, .2, 1.8)
  const fold = number(options.fold, 1, .24, 1.8)
  const fibers = Math.round(number(options.fibers, 235, 0, 800))
  const grain = number(options.grain, .27, 0, 1)
  const mirror = options.mirror === true
  const [outside, lower, body, light, rear] = colors
  const white = [255, 255, 255]
  const rand = random(seed)
  const drift = (rand() - .5) * .095
  const skew = (rand() - .5) * .18
  const phase = tau * rand()
  const samples = 4096
  const join = .423
  const dust = new Float32Array(65536)
  for (let i = 0; i < dust.length; i++) dust[i] = (rand() + rand() - 1) * grain * 17

  // Two dye profiles describe each sheet at the top and the bottom. Interpolate
  // in material coordinates so a thread stays on the same curve as it flexes.
  function ramp(stops, density, amount) {
    const table = new Float32Array(samples * 6)
    const thread = new Float32Array(samples)
    if (fibers) {
      for (const [frequency, gain] of [[.28, 2.7], [1, 5.1], [2.4, 3.4], [4.1, 1.9]]) {
        const n = Math.round(density * fibers * frequency)
        const knots = Array.from({length: n + 2}, () => rand() * 2 - 1)
        for (let j = 0; j < samples; j++) {
          const u = j / (samples - 1) * n
          const a = Math.floor(u), f = u - a
          thread[j] += (knots[a] + (knots[a + 1] - knots[a]) * f * f * (3 - 2 * f)) * gain
        }
      }
    }
    let index = 0
    for (let j = 0; j < samples; j++) {
      const t = j / (samples - 1)
      while (index < stops.length - 2 && t > stops[index + 1][0]) index++
      const a = stops[index], b = stops[index + 1]
      const f = (t - a[0]) / (b[0] - a[0])
      const u = f * (.52 + .48 * f * (3 - 2 * f))
      const weight = amount * (.62 + .38 * Math.sin(Math.PI * t))
      for (let c = 0; c < 3; c++) {
        const top = a[1][c] + (b[1][c] - a[1][c]) * u
        const base = a[2][c] + (b[2][c] - a[2][c]) * u
        table[j * 6 + c] = top - paper[c] + thread[j] * weight
        table[j * 6 + c + 3] = base - top - .38 * thread[j] * weight
      }
    }
    return table
  }
  const main = ramp([
    [0, blend(outside, white, .39), blend(lower, light, .18)],
    [.07, outside, lower],
    [.26, blend(outside, lower, .68), blend(lower, outside, .28)],
    [.374, blend(lower, body, .38), lower],
    [.407, blend(body, lower, .48), blend(lower, body, .64)],
    [.419, blend(lower, outside, .53), blend(lower, light, .41)],
    [join, blend(outside, light, .56), blend(outside, white, .48)],
    [.431, blend(body, outside, .27), blend(body, lower, .42)],
    [.46, body, body],
    [.63, blend(body, rear, .16), blend(body, rear, .54)],
    [.782, blend(body, rear, .52), rear],
    [.914, rear, blend(rear, light, .61)],
    [1, blend(rear, light, .58), blend(rear, white, .37)]
  ], 1, 1)
  const lip = ramp([
    [0, blend(light, white, .56), blend(body, lower, .44)],
    [.023, blend(light, rear, .21), blend(body, rear, .47)],
    [.074, rear, rear],
    [.25, blend(rear, light, .32), blend(rear, light, .6)],
    [.54, light, blend(light, white, .21)],
    [.69, blend(light, white, .33), light],
    [.74, blend(light, white, .7), blend(light, white, .62)],
    [.78, blend(light, outside, .16), blend(light, outside, .26)],
    [.97, blend(outside, rear, .3), blend(rear, body, .62)],
    [1, blend(outside, white, .36), blend(body, outside, .36)]
  ], .51, .56)

  let frameData, pixels, background, rows
  const blank = new Uint32Array(new Uint8ClampedArray([...paper, 255]).buffer)[0]
  function layout() {
    frameData = ctx.createImageData(w, h)
    pixels = frameData.data
    background = new Uint32Array(pixels.buffer)
    rows = Array.from({length: h}, (_, j) => {
      const v = (j + .5) / h
      const a = 1 - v, b = 3 * a * a * v, c = 3 * a * v * v
      const curve = (x, y, z, t) => a ** 3 * x + b * y + c * z + v ** 3 * t
      const taper = .47 + .375 * v
      const bow = (bend - 1) * .19 * Math.sin(Math.PI * v)
      const leading = curve(-.034 + drift, .143 - bow, .464 + skew, .688)
      const seam = curve(.252 + drift, .318 - bow, .774 + skew * .26, .949)
      const trailing = curve(.63 + drift, .838 + skew, .915, 1.23)
      const left = curve(.46 - drift, .729 + bow, .873 + skew * .28, .818)
      const right = curve(.803 + drift, .905 + bow * .48, .928, .87)
      return { v, taper, leading, seam, trailing, left, right }
    })
  }
  function paint(time, centerX) {
    background.fill(blank)
    if (!strength) { ctx.putImageData(frameData, 0, 0); return }
    const size = scale ** .67
    const direction = mirror ? -1 : 1
    const offset = (centerX - .5) * direction
    const feather = Math.max(.94 * pixel, .0028 * w)
    const max = samples - 1
    const [red, green, blue] = paper
    for (let j = 0; j < h; j++) {
      const {v, taper, leading, seam, trailing, left, right} = rows[j]
      const phaseY = phase + v * 3.69
      const motion = .047 * (Math.cos(phaseY + .61 * time) - Math.cos(phaseY))
      const flutter = .037 * (Math.sin(phaseY + .88 * time) - Math.sin(phaseY))
      const at = x => w * (taper + offset + size * (x - taper))
      const a = at(leading + motion * .7)
      const b = at(seam + motion + .27 * flutter)
      const c = at(trailing + .39 * flutter)
      const d = at(left + .59 * motion - .19 * flutter)
      const e = d + w * size * Math.max(.021, (right - left) * fold + .25 * flutter)
      const u = Math.max(.01, Math.min(.99, v + .092 * Math.sin(v * Math.PI + .34 * time)))
      const row = j * w + (mirror ? w - 1 : 0)
      const input = (j & 255) * 256
      for (let layer = 0; layer < 2; layer++) {
        const dye = layer ? lip : main
        const start = layer ? d : a, end = layer ? e : c
        const first = Math.max(0, Math.floor(start))
        const last = Math.min(w, Math.ceil(end))
        const blur = layer ? Math.max(.8, feather * .48) : feather * (1.72 - .92 * v)
        const k1 = max * (layer ? 1 / (end - start) : join / (b - a))
        const k2 = max * (1 - join) / (c - b)
        const opacity = 1 / blur
        for (let i = first; i < last; i++) {
          const x = i + .5
          const z = layer || x < b ? (x - start) * k1 : join * max + (x - b) * k2
          const f = 6 * Math.min(max, Math.max(0, (z + .5) | 0))
          const at = (row + direction * i) * 4
          const grit = dust[input + (i & 255)]
          const r = red + strength * (dye[f] + dye[f + 3] * u + grit)
          const g = green + strength * (dye[f + 1] + dye[f + 4] * u + grit)
          const b0 = blue + strength * (dye[f + 2] + dye[f + 5] * u + grit)
          if (x > start + blur && x < end - blur) {
            pixels[at] = r
            pixels[at + 1] = g
            pixels[at + 2] = b0
          } else {
            const alpha = clamp(Math.min(x - start, end - x) * opacity + .15)
            pixels[at] += (r - pixels[at]) * alpha
            pixels[at + 1] += (g - pixels[at + 1]) * alpha
            pixels[at + 2] += (b0 - pixels[at + 2]) * alpha
          }
        }
      }
    }
    ctx.putImageData(frameData, 0, 0)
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
    canvas.setAttribute('aria-label', 'Horizontal position of the ribbon')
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
