// Each part is a rigid cutout. Paint once per resolution, then pose back to front.
export function random(seed) {
  let value = seed >>> 0
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0
    return value / 4294967296
  }
}

function context(canvas) {
  const c = canvas.getContext('2d')
  if (!c) throw new Error('Paper Hinge needs a 2D canvas')
  return c
}

export function stock(create, seed = 11623) {
  const side = 336
  const tile = create(side, side)
  const c = context(tile)
  const r = random(seed)
  const pixels = c.createImageData(side, side)
  const p = pixels.data
  for (let i = 0; i < p.length; i += 4) {
    const tone = r()
    p[i] = tone > .53 ? 255 : 48
    p[i + 1] = tone > .53 ? 250 : 36
    p[i + 2] = tone > .53 ? 215 : 29
    p[i + 3] = 4 + 56 * Math.pow(r(), 2.8)
  }
  c.putImageData(pixels, 0, 0)
  for (let j = 0; j < 1080; j++) {
    const x = r() * side, y = r() * side, lean = (r() - .5) * 7
    c.strokeStyle = r() > .5 ? '#fffbe950' : '#28160633'
    c.lineWidth = .4 + r()
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x + 2 + r(), y + lean * .7, x + 3 + r() * 5, y + lean)
    c.stroke()
  }
  return tile
}

const positive = n => Number.isFinite(n) && n > 0
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

function validate({ width, height, parts }) {
  if (!positive(width) || !positive(height) || !Array.isArray(parts)) {
    throw new TypeError('Expected positive design dimensions and a parts array')
  }
  for (const { box, paint, pose, lift = 0, grain = .82 } of parts) {
    if (!Array.isArray(box) || box.length !== 4 || !box.every(Number.isFinite) ||
        !positive(box[2]) || !positive(box[3]) || !Number.isFinite(lift) || lift < 0 ||
        !Number.isFinite(grain) || grain < 0 || grain > 1 || typeof paint !== 'function' ||
        (pose != null && typeof pose !== 'function')) {
      throw new TypeError('Check part box [x, y, width, height], paint, pose, lift and grain')
    }
  }
}

// Fit every backing store, including the temporary copy for a lifted piece.
function fit(design, requested) {
  if (!positive(requested)) throw new RangeError('Expected a positive render width')
  const limit = 4096
  function plan(width) {
    const scale = width / design.width
    const height = Math.max(1, Math.round(design.height * scale))
    if (!positive(scale) || height > limit) return
    let pixels = width * height, extra = 0
    const pieces = []
    for (const part of design.parts) {
      const [x, y, w, h] = part.box
      const lift = (part.lift ?? 0) * scale
      const pad = lift ? Math.ceil(4 * lift) + 2 : 0
      const sw = Math.ceil(w * scale) + 2 * pad
      const sh = Math.ceil(h * scale) + 2 * pad
      if (!positive(sw) || !positive(sh) || sw > limit || sh > limit ||
          !Number.isFinite(x * scale) || !Number.isFinite(y * scale)) return
      pixels += sw * sh
      if (lift) extra = Math.max(extra, sw * sh)
      if (pixels + extra > 12000000) return
      pieces.push({ part, x, y, w, h, lift, pad, sw, sh })
    }
    if (pixels <= 12000000) return { width, height, scale, pieces }
  }
  let lo = 1, hi = Math.min(limit, Math.ceil(requested))
  const full = plan(hi)
  if (full) return full
  let best
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    const candidate = plan(mid)
    if (candidate) { best = candidate; lo = mid + 1 }
    else hi = mid - 1
  }
  if (!best) throw new RangeError('Design cannot fit the canvas limits')
  return best
}

export function render(canvas, design, create, width, texture) {
  validate(design)
  const layout = fit(design, width)
  const { scale, pieces } = layout
  canvas.width = layout.width
  canvas.height = layout.height
  const out = context(canvas)
  for (const piece of pieces) {
    const { part, x, y, w, h, lift, pad, sw, sh } = piece
    const sheet = create(sw, sh)
    const c = context(sheet)
    c.save()
    c.setTransform(scale, 0, 0, scale, pad - x * scale, pad - y * scale)
    c.beginPath()
    c.rect(x, y, w, h)
    c.clip()
    c.beginPath()
    part.paint(c)
    c.restore()
    if (part.grain !== 0) {
      texture ??= stock(create)
      c.globalCompositeOperation = 'source-atop'
      c.globalAlpha = part.grain ?? .82
      c.fillStyle = c.createPattern(texture, 'repeat')
      c.fillRect(0, 0, sw, sh)
    }
    if (lift) {
      piece.slab = create(sw, sh)
      const shadow = context(piece.slab)
      shadow.shadowOffsetX = -.28 * lift
      shadow.shadowOffsetY = lift
      shadow.shadowColor = '#291b0f69'
      shadow.shadowBlur = 1.65 * lift
      shadow.drawImage(sheet, 0, 0)
      sheet.width = 0
    } else piece.slab = sheet
  }

  function draw(progress) {
    if (!pieces.length) return
    out.resetTransform()
    out.clearRect(0, 0, canvas.width, canvas.height)
    out.scale(scale, scale)
    for (const { part, slab, x, y, pad, sw, sh } of pieces) {
      out.save()
      out.beginPath()
      try {
        part.pose?.(out, progress)
        out.drawImage(slab, x - pad / scale, y - pad / scale, sw / scale, sh / scale)
      } finally {
        out.restore()
      }
    }
  }
  draw.destroy = () => {
    for (const { slab } of pieces) slab.width = 0
    pieces.length = 0
  }
  return draw
}

export function mount(canvas, design, options = {}) {
  validate(design)
  const doc = canvas.ownerDocument, win = doc.defaultView
  const grip = options.grip ?? canvas, control = options.button ?? grip
  const media = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (node, type, fn, capture = false) =>
    node.addEventListener(type, fn, { signal: events.signal, capture })
  const create = (width, height) => {
    const sheet = doc.createElement('canvas')
    sheet.width = width
    sheet.height = height
    return sheet
  }
  let tile, draw, size = 0, timer, tick = null, last
  let t = 0, target = 0, v = 0, drag, skipClick = false
  let seen = false, dead = false
  const visible = () => seen && !doc.hidden && !dead
  const texture = () => tile ??= stock(create, options.seed)
  const withGrain = design.parts.some(part => part.grain !== 0)

  function resize(force = false) {
    if (!visible()) return
    const width = Math.min(1480, Math.ceil(canvas.clientWidth * Math.min(2, win.devicePixelRatio || 1)))
    if (!width) return
    if (size !== width) {
      draw?.destroy()
      draw = render(canvas, design, create, width, withGrain ? texture() : undefined)
      size = width
    } else if (!force) return
    draw(t)
  }
  function scheduleResize() {
    if (!visible()) return
    win.clearTimeout(timer)
    timer = win.setTimeout(resize, 105)
  }
  function stop() {
    if (tick !== null) win.cancelAnimationFrame(tick)
    tick = null
    last = undefined
  }
  function finishDrag() {
    if (!drag) return
    const { id } = drag
    drag = undefined
    grip.classList.remove('is-pulling')
    if (grip.hasPointerCapture(id)) grip.releasePointerCapture(id)
  }
  function settle() {
    finishDrag()
    stop()
    v = 0
    t = target
    if (visible()) draw?.(t)
  }

  // Closed-form spring preserves velocity on reversal. It stops at rest.
  function frame(stamp) {
    tick = null
    if (!visible() || media.matches) return settle()
    const dt = last == null ? 1 / 60 : Math.min((stamp - last) / 1000, .05)
    last = stamp
    const a = 9.5, b = 6.3, decay = Math.exp(-a * dt)
    const x = t - target, q = (v + a * x) / b
    const co = Math.cos(b * dt), si = Math.sin(b * dt)
    const y = decay * (x * co + q * si)
    v = decay * b * (q * co - x * si) - a * y
    t = target + y
    if (Math.abs(y) < .0005 && Math.abs(v) < .009) return settle()
    draw?.(t)
    if (visible()) tick = win.requestAnimationFrame(frame)
  }

  // A native button handles keyboard, touch and assistive activation via click.
  const custom = control.tagName !== 'BUTTON'
  const before = ['role', 'tabindex', 'aria-pressed'].map(key => [key, control.getAttribute(key)])
  const pressed = custom || control.hasAttribute('aria-pressed')
  function announce() {
    if (pressed) control.setAttribute('aria-pressed', String(!!target))
    options.onChange?.(!!target)
  }
  function fold(folded) {
    if (dead) return
    if (drag) { finishDrag(); stop() }
    const changed = !!target !== !!folded
    target = folded ? 1 : 0
    if (!visible() || media.matches || !draw || (t === target && v === 0)) settle()
    else if (tick === null) tick = win.requestAnimationFrame(frame)
    if (changed) announce()
  }
  const toggle = () => fold(!target)
  const disabled = () => control.disabled || control.getAttribute('aria-disabled') === 'true'
  function activate() { if (!disabled()) toggle() }
  function down(e) {
    if (!e.isPrimary || e.button !== 0 || drag) return
    skipClick = false
    if (!visible() || media.matches || disabled()) return
    if (control !== grip && grip.contains(control) && control.contains(e.target)) return
    try { grip.setPointerCapture(e.pointerId) } catch { return }
    stop()
    v = 0
    drag = { id: e.pointerId, x: e.clientX, start: t, moved: false,
      span: Math.max(100, canvas.clientWidth * .42), stamp: e.timeStamp }
    grip.classList.add('is-pulling')
  }
  function move(e) {
    if (drag?.id !== e.pointerId) return
    const dx = e.clientX - drag.x
    if (!drag.moved && Math.abs(dx) < 5) return
    drag.moved = true
    const next = clamp(drag.start + dx / drag.span, 0, 1)
    v = clamp((next - t) * 1000 / Math.max(8, e.timeStamp - drag.stamp), -3, 3)
    drag.stamp = e.timeStamp
    t = next
    if (tick === null) tick = win.requestAnimationFrame(() => {
      tick = null
      if (visible()) draw?.(t)
    })
  }
  function up(e) {
    if (drag?.id !== e.pointerId) return
    skipClick = drag.moved
    if (e.timeStamp - drag.stamp > 90) v = 0
    const released = e.type === 'pointerup' && drag.moved && !disabled()
    fold(released ? t + .09 * v >= .5 : !!target)
  }

  const sizes = win.ResizeObserver && new win.ResizeObserver(scheduleResize)
  function refresh() {
    if (dead) return
    win.clearTimeout(timer)
    if (!visible()) {
      sizes?.disconnect()
      settle()
    } else {
      resize(true)
      sizes?.observe(canvas)
    }
  }
  function visibility(next) {
    if (seen === next) return
    seen = next
    refresh()
  }
  const observer = win.IntersectionObserver && new win.IntersectionObserver(entries => {
    const entry = entries[entries.length - 1]
    visibility(entry.isIntersecting && entry.intersectionRatio > 0)
  }, { threshold: [0, .000001] })
  function measure() {
    const r = canvas.getBoundingClientRect()
    visibility(r.bottom > 0 && r.right > 0 && r.top < win.innerHeight && r.left < win.innerWidth)
  }

  function destroy() {
    if (dead) return
    dead = true
    events.abort()
    observer?.disconnect()
    sizes?.disconnect()
    win.clearTimeout(timer)
    finishDrag()
    stop()
    draw?.destroy()
    draw = undefined
    for (const [key, value] of before) {
      if (!custom && (key !== 'aria-pressed' || !pressed)) continue
      if (value == null) control.removeAttribute(key)
      else control.setAttribute(key, value)
    }
  }
  try {
    if (custom) {
      control.setAttribute('role', 'button')
      control.setAttribute('tabindex', '0')
      listen(control, 'keydown', e => {
        if (e.key !== 'Enter' && e.key !== ' ') return
        e.preventDefault()
        if (!e.repeat) activate()
      })
    }
    listen(grip, 'pointerdown', down)
    listen(grip, 'pointermove', move)
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(grip, type, up)
    listen(grip, 'click', e => {
      if (skipClick && e.detail > 0) { skipClick = false; return }
      activate()
    })
    if (control !== grip && !grip.contains(control)) {
      listen(control, 'click', e => { if (!grip.contains(e.target)) activate() })
    }
    listen(media, 'change', settle)
    listen(doc, 'visibilitychange', refresh)
    listen(win, 'resize', scheduleResize)
    if (observer) observer.observe(canvas)
    else {
      listen(win, 'scroll', measure, true)
      listen(win, 'resize', measure)
      measure()
    }
    announce()
  } catch (error) {
    destroy()
    throw error
  }
  return { fold, toggle, destroy, get progress() { return t }, get texture() { return texture() } }
}
