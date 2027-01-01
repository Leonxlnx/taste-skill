const clamp = (n, fallback, low, high) =>
  Math.max(low, Math.min(high, Number.isFinite(n) ? n : fallback))
const tau = Math.PI * 2

function safeSource(input, doc) {
  if (typeof input !== 'string' || !input.trim()) return ''
  if (/^data:image\/(?:png|jpeg|webp|avif);base64,/i.test(input)) return input
  try {
    const url = new URL(input, doc.baseURI)
    if (/^(https?|blob):$/.test(url.protocol) || (url.protocol === 'file:' && doc.location.protocol === 'file:')) return url.href
  } catch {}
  return ''
}

function pens(p, color) {
  function stroke(ink, alpha = 1, weight = 1) {
    p.globalAlpha = alpha
    p.lineWidth = weight
    p.strokeStyle = ink
    p.stroke()
    p.globalAlpha = 1
  }
  function fill(ink, alpha = 1) {
    p.globalAlpha = alpha
    p.fillStyle = ink
    p.fill()
    p.globalAlpha = 1
  }
  function line(x1, y1, x2, y2, ink = color, alpha = 1, weight = 1) {
    p.beginPath()
    p.moveTo(x1, y1)
    p.lineTo(x2, y2)
    stroke(ink, alpha, weight)
  }
  function box(x, y, w, h, r, ink, alpha = 1, rim = 0) {
    p.beginPath()
    p.roundRect(x, y, w, h, r)
    if (ink) fill(ink, alpha)
    if (rim) stroke(color, rim)
  }
  function circle(x, y, r, ink, alpha = 1, rim = 0) {
    p.beginPath()
    p.arc(x, y, r, 0, tau)
    if (ink) fill(ink, alpha)
    if (rim) stroke(color, rim)
  }
  function arc(x, y, r, start, end, ink, alpha = 1, weight = 1) {
    p.beginPath()
    p.arc(x, y, r, start, end)
    stroke(ink, alpha, weight)
  }
  function bloom(x, y, radius, ink, alpha) {
    const fade = p.createRadialGradient(x, y, 0, x, y, radius)
    fade.addColorStop(0, ink)
    fade.addColorStop(1, 'transparent')
    circle(x, y, radius, fade, alpha)
  }
  function ramp(x, y, x2, y2, first, last = 'transparent') {
    const gradient = p.createLinearGradient(x, y, x2, y2)
    gradient.addColorStop(0, first)
    gradient.addColorStop(1, last)
    return gradient
  }
  return { line, stroke, fill, box, circle, arc, bloom, ramp }
}

// Each illustration shares a 360 by 176 design space and one upper-left key light.
// All paths are calculated for the current state so a still export is exact.
export function paintMiniature(canvas, study, options, progress = 0) {
  const p = canvas.getContext('2d')
  const w = canvas.width, h = canvas.height
  const soft = options.line || '#d9e8e7'
  const active = study.accent || options.accent || '#73dfc1'
  const warm = options.secondary || '#f2ad78'
  const body = options.panel || '#161a1c'
  const ink = options.ink || '#f4f6f7'
  const density = clamp(options.density, 1, 0.6, 1.5)
  const amount = clamp(study.amount, 0.8, 0, 1)
  const t = clamp(progress, 0, 0, 1) * amount
  const scale = Math.min(w / 352, h / 161) * clamp(options.scale, 1, 0.6, 1.4)
  if (!w || !h) return
  const { line, stroke, fill, box, circle, arc, bloom, ramp } = pens(p, soft)
  p.save()
  p.setTransform(1, 0, 0, 1, 0, 0)
  p.clearRect(0, 0, w, h)
  p.translate(w / 2, h / 2)
  p.scale(scale, scale)
  p.translate(-180, -88)
  p.lineJoin = 'round'
  p.lineCap = 'round'
  const metal = (x, y, a, b) => ramp(x, y, x + a, y + b, soft, body)
  const wave = v => Math.exp(-v * v)
  function trim() {
    const left = 96 + t * 38, right = 254 - t * 27
    const base = 92
    box(-18, 38, 396, 108, 8, soft, 0.024, 0.12)
    box(left, 38, right - left, 108, 0, active, 0.095 + 0.04 * t)
    for (let x = 4; x < 364; x += 8)
      line(x, 31, x, x % 40 === 4 ? 25 : 28, soft, 0.24, 0.9)
    line(-20, base, 380, base, soft, 0.16, 0.7)
    const stride = 3.14 / density
    for (let i = 0; i < 394 / stride; i++) {
      const x = i * stride - 14
      const shape = 0.68 * wave((x - 55) / 18) + 1.2 * wave((x - 146) / 21)
        + 0.76 * wave((x - 196) / 29) + 0.95 * wave((x - 283) / 15) + 0.46 * wave((x - 337) / 10)
      const energy = 0.36 + 0.21 * Math.cos(i * 3.28) + 0.36 * Math.sin(i * 2.71) ** 2 + 0.11 * Math.cos(i * 0.6)
      const height = 1.5 + 38 * shape * Math.max(0.12, energy)
      const highlight = x >= left && x <= right
      line(x, base - height, x, base + height * (0.75 + 0.15 * Math.sin(i)), highlight ? active : soft,
        highlight ? 0.9 : 0.29 - t * 0.12, stride * 0.58)
    }
    for (const x of [left, right]) {
      line(x, 38, x, 146, active, 0.93, 1.2)
      const grip = x === left ? x - 5 : x
      box(grip - 2, 78, 9, 28, 2.8, active, 1)
      line(grip + 2.5, 87, grip + 2.5, 97, body, 0.72, 1.5)
    }
  }

  function equalizer() {
    const value = x => 103 + (12 + t * 15) * wave((x - 128) / 34)
      - (43 + 19 * t) * wave((x - 246) / 57) - 13 * wave((x - 55) / 23)
    box(31, 23, 343, 153, 10, metal(25, 30, 130, 130), 0.055, 0.17)
    for (let x = 57; x < 365; x += 33) line(x, 26, x, 168, soft, 0.087)
    for (let y = 44; y < 168; y += 24) line(32, y, 365, y, soft, 0.07)
    for (let i = 0; i < 58 * density; i++) {
      const x = 48 + i * 5.35 / density
      const h = 18 + 34 * wave((x - 112) / 49) + 49 * wave((x - 237) / 58)
      line(x, 168, x, 168 - h * (0.67 + 0.24 * Math.sin(i * 12.21) + 0.18 * Math.cos(i * 4.5)),
        soft, 0.12, 3 / density)
    }
    p.beginPath()
    for (let x = 32; x <= 370; x += 2) p.lineTo(x, value(x))
    stroke(active, 0.88, 1.65)
    p.lineTo(370, 168)
    p.lineTo(32, 168)
    p.closePath()
    fill(ramp(0, 56, 0, 155, active), 0.17)
    for (const x of [57, 128, 246, 334]) {
      const y = value(x)
      if (x === 246) {
        bloom(x, y, 28, active, 0.25)
        circle(x, y, 10.5, active, 0.13)
        circle(x, y, 5.2, active, 1)
      } else {
        circle(x, y, 3.3, body)
        stroke(active, 0.88, 1.4)
      }
    }
  }

  function pan() {
    const x = 180, y = 92, r = 51
    const start = tau * 0.392, end = tau * 1.108
    const hand = tau * (0.652 + 0.243 * t)
    const div = Math.round(density * 44)
    for (let i = 0; i <= div; i++) {
      const a = start + i / div * (end - start), big = i % 4 === 0
      const u = Math.cos(a), v = Math.sin(a)
      const span = big ? 69 : 65
      line(x + 61 * u, y + 61 * v, x + span * u, y + span * v, soft, big ? 0.58 : 0.31, big ? 1.5 : 1)
    }
    for (const side of [-1, 1]) {
      const target = 16 - side * 4 + side * t * 10
      const n = Math.round(25 * density)
      for (let k = 0; k < n; k++) {
        const on = (k / n) * 25 < target
        const hue = on && k / n > 0.76 ? warm : on ? active : soft
        box(x + side * 106 - 7, y + 42 - k * 86 / n, 14, 45 / n, 0.6, hue, on ? 0.51 : 0.095)
      }
      p.fillStyle = soft
      p.font = '600 10px sans-serif'
      p.textAlign = 'center'
      p.globalAlpha = 0.54
      p.fillText(side < 0 ? 'L' : 'R', x + side * 106, 154)
      p.globalAlpha = 1
    }
    circle(x, y + 5, r, '#000', 0.35)
    circle(x, y, r, body, 1, 0.24)
    circle(x, y, r - 5, metal(x - 30, y - 46, 49, 90), 0.19, 0.12)
    arc(x, y, r - 5, 3.82, 5.2, soft, 0.32)
    arc(x, y, r + 4, start, hand, active, 0.95, 2.4)
    const hx = Math.cos(hand), hy = Math.sin(hand)
    bloom(x + hx * 42, y + hy * 42, 17, active, 0.21)
    line(x + hx * 24, y + hy * 24, x + hx * 42, y + hy * 42, active, 1, 3.2)
  }

  function pads() {
    const count = Math.round(7 * density), pitch = 354 / count, size = pitch * 0.83
    const cy = 88 - pitch * 0.22, focus = Math.floor(count / 2)
    for (let j = -1; j <= 2; j++) for (let i = -1; i <= count; i++) {
      const x = 180 + (i - focus) * pitch, y = cy + pitch * j
      const selected = j === 0 && i === focus
      const amount = selected ? 0.75 * (1 - t) : (j === 1 && i === focus + 1 ? t : 0)
      const lit = amount > 0.02
      const shift = amount * 1.45
      const left = x - size / 2, top = y - size / 2 + shift
      if (lit) bloom(x, y, pitch, active, 0.15 * amount)
      box(left, top + 2.5 - shift, size, size, 6, '#050707', 0.5)
      box(left, top, size, size, 6, body)
      box(left, top, size, size, 6, metal(left, top, 3, size * 1.4), 0.125, 0.13)
      if (lit) {
        box(left, top, size, size, 6, active, 0.21 * amount)
        stroke(active, amount * 0.89, 1.18)
      }
      line(left + 8, top + 1, left + size - 8, top + 1, ink, 0.1)
      const seed = i * 5.77 + j * 9.17
      for (let k = -3; k <= 3; k++) {
        const amplitude = 0.024 + Math.abs(Math.sin(seed + k * 8.53)) * 0.19 * wave((k + Math.sin(seed)) * 0.33)
        const a = amplitude * size, px = x + k * size * 0.066
        line(px, y + shift - a, px, y + shift + a, lit ? active : soft,
          lit ? 0.96 : 0.36 + 0.14 * Math.cos(seed), size * 0.038)
      }
    }
  }

  function timing() {
    const start = 58, width = 331
    const columns = Math.max(8, 4 * Math.round(3 * density)), dx = width / columns
    const gridTop = 31, dy = 15
    box(21, gridTop - 8, 370, 163, 8, soft, 0.023, 0.16)
    for (let i = 0; i < columns; i++)
      line(start + i * dx, gridTop - 7, start + i * dx, 182, soft, i % 4 ? 0.07 : 0.21, 0.85)
    for (let j = 0; j < 11; j++) {
      const y = gridTop + j * dy
      const dark = [0, 2, 4, 7, 9].includes(j)
      box(24, y, dark ? 19 : 30, dy - 1.2, 1.4, soft, dark ? 0.13 : 0.31)
      line(start, y, 381, y, soft, 0.09)
      if (dark) box(start, y, width, dy, 0, '#000', 0.12)
    }
    // A distribution of blocks illustrates horizontal snapping. Nothing plays.
    const blocks = [[0, 6, 2], [1, 4, 1], [2, 5, 2], [3, 2, 1], [4, 6, 2],
      [5, 3, 3], [7, 1, 2], [8, 5, 1], [9, 4, 2], [10, 7, 2]]
    for (const [k, j, length] of blocks) {
      const cell = Math.round(k * columns / 12)
      const x = start + (cell + (1 - t) * 0.36 * Math.sin(2.42 * k + 1.3)) * dx + 1
      const y = gridTop + j * dy + 1.5
      const size = Math.max(4, length * width / 12 - 4)
      const lit = j === 3 || j === 1
      const c = lit ? active : soft
      box(x, y, size, dy - 3, 2.8, c, lit ? 0.56 + t * 0.25 : 0.18)
      stroke(c, lit ? 0.86 : 0.36, 0.95)
      line(x + 2.6, y + 3, x + 2.6, y + dy - 6, c, 0.89, 1.5)
    }
    const playhead = start + width * (0.32 + t * 0.23)
    line(playhead, 21, playhead, 168, ink, 0.48)
    p.beginPath()
    p.moveTo(playhead - 4.5, 21)
    p.lineTo(playhead + 4.5, 21)
    p.lineTo(playhead, 27)
    p.closePath()
    fill(ink, 0.87)
  }

  function mixer() {
    const count = Math.round(density * 5), stride = 312 / count
    const selected = Math.floor(count / 2)
    for (let i = 0; i < count; i++) {
      const x = 180 + (i - selected) * stride
      const focus = i === selected
      const value = focus ? 0.43 + t * 0.43 : 0.56 + 0.27 * Math.sin(i * 5.32)
      const y = 144 - value * 116
      line(x, 28, x, 146, '#030404', 0.8, 5)
      line(x + 2, 28, x + 2, 146, soft, 0.11, 0.9)
      for (let j = 0; j <= 10; j++) {
        const yy = j * 11.6 + 28
        for (const sign of [-1, 1])
          line(x + sign * 7, yy, x + sign * (j % 5 === 0 ? 13 : 10), yy, soft, 0.27, 0.92)
      }
      for (let j = 0; j < 24; j++) {
        const lit = j < (value * 0.9 + 0.07) * 24
        const hue = lit && j > 17 ? warm : lit ? active : soft
        box(x + stride * 0.39, 142 - j * 4.97, 3.25, 3.14, 0.57,
          hue, lit ? (focus ? 0.92 : 0.52) : 0.14)
      }
      box(x - 15, y - 11, 30, 30, 4, '#030405', 0.32)
      box(x - 15, y - 15, 30, 30, 4, body, 1)
      box(x - 15, y - 15, 30, 30, 4, metal(x - 8, y - 15, 8, 43), focus ? 0.45 : 0.26, 0.34)
      line(x - 11, y - 13.8, x + 11, y - 13.8, ink, 0.24)
      for (const dy of [-8, -5, 5, 8]) line(x - 9, y + dy, x + 9, y + dy, body, 0.44, 1.15)
      line(x - 13, y, x + 13, y, focus ? active : ink, focus ? 1 : 0.56, 1.75)
      if (focus) bloom(x, y, 22, active, 0.18)
    }
  }

  const scenes = { trim, equalizer, pan, pads, timing, mixer }
  if (Object.hasOwn(scenes, study.kind)) scenes[study.kind]()
  p.setTransform(1, 0, 0, 1, 0, 0)
  p.globalCompositeOperation = 'destination-in'
  const fade = p.createLinearGradient(0, 0, 0, h)
  fade.addColorStop(0, study.kind === 'pads' ? 'transparent' : '#000')
  fade.addColorStop(0.25, '#000')
  fade.addColorStop(0.7, '#000')
  fade.addColorStop(1, 'transparent')
  p.fillStyle = fade
  p.fillRect(0, 0, w, h)
  const sides = p.createLinearGradient(0, 0, w, 0)
  sides.addColorStop(0, 'transparent')
  sides.addColorStop(0.18, '#000')
  sides.addColorStop(0.82, '#000')
  sides.addColorStop(1, 'transparent')
  p.fillStyle = sides
  p.fillRect(0, 0, w, h)
  p.restore()
}

function captionIcon(canvas, kind, color) {
  canvas.width = canvas.height = 72
  const p = canvas.getContext('2d')
  const { line, circle, box, arc } = pens(p, color)
  p.scale(3, 3)
  p.lineCap = 'round'
  const segment = (x, y, x2, y2) => line(x, y, x2, y2, color, 1, 2.15)
  if (kind === 'trim') {
    for (const x of [3, 21]) segment(x, 3, x, 21)
    for (const [x, a] of [[7.5, 4], [12, 7], [16.5, 3]]) segment(x, 12 - a, x, 12 + a)
  } else if (kind === 'equalizer') {
    for (const [x, y] of [[5, 8], [12, 15], [19, 6]]) {
      segment(x, 3, x, 21)
      box(x - 2.5, y - 2.5, 5, 5, 1, color)
    }
  } else if (kind === 'pan') {
    arc(12, 12, 9, 2.28, 7.15, color, 1, 2.2)
    segment(12, 12, 16, 8)
    circle(12, 12, 2, color)
  } else if (kind === 'pads') {
    for (const x of [3, 13.5]) for (const y of [3, 13.5]) box(x, y, 7.5, 7.5, 1.6, color)
  } else if (kind === 'timing') {
    for (const [x, y, w] of [[3, 16, 8], [11, 10, 10], [4, 4, 5]]) box(x, y, w, 4, 1, color)
  } else {
    for (const [x, y] of [[3, 9], [8, 4], [13, 11], [18, 7]]) box(x, y, 3, 21 - y, 1, color)
  }
}

export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const host = doc.createElement('div')
  host.className = 'interface-miniatures'
  host.setAttribute('role', 'group')
  host.setAttribute('aria-label', options.label || 'Interface illustrations')
  root.append(host)
  const color = (value, fallback) => typeof value === 'string' && win.CSS.supports('color', value) ? value : fallback
  host.style.fontFamily = options.font || 'Inter Tight, sans-serif'
  host.style.backgroundColor = color(options.background, '#0a0d0e')
  host.style.color = color(options.ink, '#f4f6f7')
  host.style.setProperty('--im-panel', color(options.panel, '#161a1c'))
  host.style.setProperty('--im-line', color(options.line, '#d9e8e7'))
  host.style.setProperty('--im-muted', color(options.muted, '#adb5b7'))
  host.style.setProperty('--im-accent', color(options.accent, '#73dfc1'))
  const duration = clamp(options.duration, 540, 0, 5000)
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const cleanups = []
  function listen(element, type, fn) {
    element.addEventListener(type, fn)
    cleanups.push(() => element.removeEventListener(type, fn))
  }
  function create(parent, tag, css, text) {
    const node = doc.createElement(tag)
    node.className = css
    if (text) node.textContent = text
    parent.append(node)
    return node
  }
  let alive = true, raf = 0
  function redraw(entry) {
    paintMiniature(entry.canvas, entry.item, options, entry.value)
  }
  function tick(now) {
    raf = 0
    if (!alive) return
    let moving = false
    for (const entry of entries) {
      if (entry.value === entry.to) continue
      const u = reduced.matches || !duration ? 1 : clamp((now - entry.start) / duration, 1, 0, 1)
      entry.value = u >= 1 ? entry.to : entry.to + (entry.from - entry.to) * (1 - u) ** 3
      redraw(entry)
      if (u < 1) moving = true
    }
    if (moving) raf = win.requestAnimationFrame(tick)
  }
  function setTarget(entry, value) {
    if (value === entry.to) return
    entry.start = win.performance.now()
    entry.to = value
    entry.from = entry.value
    if (reduced.matches || !duration) {
      entry.value = value
      redraw(entry)
    } else if (!raf) raf = win.requestAnimationFrame(tick)
  }
  const entries = (options.items || []).map((item, index) => {
    const panel = create(host, options.interactive ? 'button' : 'div', 'im-panel')
    const scene = create(panel, 'span', 'im-scene')
    scene.setAttribute('aria-hidden', 'true')
    const canvas = create(scene, 'canvas', 'im-art')
    const entry = { panel, item, scene, canvas, pressed: false, value: 0, to: 0 }
    if (options.captions !== false) {
      const copy = create(panel, 'span', 'im-copy')
      copy.style.flex = '0 0 auto'
      const src = safeSource(item.src, doc)
      const icon = create(copy, src ? 'img' : 'canvas', 'im-icon')
      icon.setAttribute('aria-hidden', 'true')
      if (src) {
        icon.alt = ''
        icon.src = src
      } else captionIcon(icon, item.icon || item.kind, host.style.color)
      create(copy, 'span', 'im-title', item.title)
      create(copy, 'span', 'im-summary', item.description)
      entry.copy = copy
    } else {
      if (!options.interactive) panel.setAttribute('role', 'img')
      panel.setAttribute('aria-label', [item.title, item.description].filter(Boolean).join('. '))
    }
    if (!options.interactive) return entry
    panel.type = 'button'
    panel.setAttribute('aria-pressed', 'false')
    const preview = () => { if (!entry.pressed && !reduced.matches) setTarget(entry, 0.28) }
    const leave = () => { if (!entry.pressed) setTarget(entry, 0) }
    listen(panel, 'pointerenter', event => { if (event.pointerType === 'mouse') preview() })
    listen(panel, 'pointerleave', leave)
    listen(panel, 'focus', () => { if (panel.matches(':focus-visible')) preview() })
    listen(panel, 'blur', leave)
    listen(panel, 'click', () => {
      entry.pressed = !entry.pressed
      panel.setAttribute('aria-pressed', String(entry.pressed))
      setTarget(entry, entry.pressed ? 1 : 0)
      options.onChange?.(item, index, entry.pressed)
    })
    return entry
  })

  function fit() {
    if (!alive || !host.clientWidth || !entries.length) return
    const width = host.clientWidth, height = host.clientHeight
    const gap = Math.min(clamp(options.gap, 11, 0, 80), width * 0.025)
    const max = Math.round(clamp(options.columns, 3, 1, entries.length))
    const columns = Math.min(max, Math.max(1, Math.floor((width + gap) / (180 + gap))))
    const rows = Math.ceil(entries.length / columns)
    const strip = options.captions !== false && rows > 1 && height / rows < 173
    const tile = strip ? Math.min(width * 0.86, Math.max(238, height * 1.28))
      : (width - gap * (columns - 1)) / columns
    host.classList.toggle('im-narrow', tile < 227)
    host.style.gap = gap + 'px'
    host.style.gridTemplateColumns = strip ? 'repeat(' + entries.length + ', ' + tile + 'px)'
      : 'repeat(' + columns + ', minmax(0, 1fr))'
    host.style.setProperty('--im-radius', Math.min(clamp(options.radius, 16, 0, 100), tile * 0.075) + 'px')
    host.style.setProperty('--im-title', clamp(tile * 0.051, 15, 15, 25) + 'px')
    host.style.setProperty('--im-body', clamp(tile * 0.043, 13, 13, 21) + 'px')
    host.style.setProperty('--im-pad', clamp(tile * 0.071, 13, 13, 40) + 'px')
    const maxText = Math.max(0, ...entries.map(entry => entry.copy?.offsetHeight || 0))
    const minimum = maxText ? maxText + Math.min(tile * 0.35, 108) : 0
    host.style.gridTemplateRows = 'repeat(' + (strip ? 1 : rows) + ', minmax(' + minimum + 'px, 1fr))'
    const ratio = Math.min(2.5, Math.max(1.5, win.devicePixelRatio || 1))
    for (const entry of entries) {
      const { width, height } = entry.scene.getBoundingClientRect()
      if (!width || !height) continue
      entry.canvas.width = Math.min(4096, Math.round(width * ratio))
      entry.canvas.height = Math.min(4096, Math.round(height * ratio))
      redraw(entry)
    }
  }
  listen(reduced, 'change', () => {
    if (!reduced.matches) return
    win.cancelAnimationFrame(raf)
    raf = 0
    for (const entry of entries) {
      entry.value = entry.to = entry.pressed ? 1 : 0
      redraw(entry)
    }
  })
  const observer = new win.ResizeObserver(fit)
  observer.observe(host)
  fit()
  doc.fonts.ready.then(fit)
  return () => {
    if (!alive) return
    alive = false
    win.cancelAnimationFrame(raf)
    observer.disconnect()
    cleanups.splice(0).forEach(release => release())
    host.remove()
  }
}
