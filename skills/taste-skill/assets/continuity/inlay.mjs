// Inlay · a camera and a raised detail, both cut from one existing image.
const mounts = new WeakMap()
const compactWidth = 610
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const mix = (x, y, t) => x + (y - x) * t
const ease = t => t * t * (3 - 2 * t)

function rectangle(r, [x, y, w, h], name) {
  if (!Array.isArray(r) || r.length !== 4 || !Array.from(r).every(Number.isFinite) ||
      r[2] < 1 || r[3] < 1 || r[0] < x || r[1] < y || r[0] + r[2] > x + w || r[1] + r[3] > y + h)
    throw new RangeError('Check ' + name + ' [x, y, width, height] in source pixels.')
  return r.slice()
}

function shot(scene, full, compact) {
  const s = compact ? { ...scene, ...scene.compact } : scene
  const crop = rectangle(s.crop ?? full, full, 'crop')
  const lift = s.lift == null ? null : rectangle(s.lift, crop, 'lift inside crop')
  const focus = s.focus == null ? lift || crop : rectangle(s.focus, full, 'focus')
  const gain = s.gain ?? 1.14
  if (!Number.isFinite(gain) || gain < 1 || gain > 2.5) throw new RangeError('Use a gain from 1 to 2.5.')
  // Reserve just the overhang on the tighter side of each axis.
  const margin = [0, 1].map(i => {
    if (!lift) return 0
    const gap = lift[i] - crop[i], span = crop[i + 2], size = lift[i + 2]
    return Math.max(0, size * (gain - 1) - 2 * Math.min(gap, span - gap - size)) / span
  })
  return { crop, lift, focus, gain, margin, amount: lift ? 1 : 0 }
}

// Dock the old slice before moving. Interpolate all four edges with the
// same parameter to stay inside the source, even on steep changes of scale.
function move(a, b, t) {
  if (!a || t >= 1) return b
  if (t <= 0) return a
  const start = a.lift ? .2 : 0, end = b.lift ? .8 : 1
  if (t < start) return { ...a, amount: a.amount * ease(1 - t / start) }
  if (t > end) return { ...b, amount: ease((t - end) / (1 - end)) }
  const u = ease((t - start) / (end - start))
  const ratio = Math.max(b.crop[2], b.crop[3]) / Math.max(a.crop[2], a.crop[3])
  const p = Math.abs(ratio - 1) < .001 ? u : Math.expm1(Math.log(ratio) * u) / (ratio - 1)
  return { ...b, lift: null, amount: 0, crop: a.crop.map((x, i) => mix(x, b.crop[i], p)),
    margin: a.margin.map((x, i) => mix(x, b.margin[i], u)) }
}

function place({ crop, lift, focus, gain, margin, amount }, width, height) {
  const [x, y, w, h] = crop
  const pad = Math.min(24, width * .045, height * .08)
  const scale = Math.min(2.5, (width - 2 * pad) / (w * (1 + margin[0])),
    (height - 2 * pad) / (h * (1 + margin[1])))
  const l = (width - w * scale) / 2, t = (height - h * scale) / 2
  const base = [l, t, w * scale, h * scale]
  let raised = null
  if (lift) {
    const [u, v, a, b] = lift, k = (gain - 1) * amount
    raised = [l + (u - x - a * k / 2) * scale, t + (v - y - b * k / 2) * scale,
      a * (1 + k) * scale, b * (1 + k) * scale]
  }
  return { crop, focus, base, lift, raised, amount }
}

/** Preview a shot without a DOM. Source pixels in, stage CSS pixels out. */
export function inlayFrame(scene, [w, h], [width, height], { from, progress = 1 } = {}) {
  if (![w, h, width, height].every(n => Number.isFinite(n) && n > 0) || !Number.isFinite(progress))
    throw new RangeError('Use positive image and stage sizes and finite progress.')
  const prepare = s => shot(s, [0, 0, w, h], width < compactWidth)
  return place(move(from && prepare(from), prepare(scene), progress), width, height)
}

const styles = `
:host { display:block; width:100%; min-width:0; max-width:100%; container-type:inline-size; color:inherit; font:inherit;
  --mark:var(--inlay-accent,currentColor); --line:color-mix(in srgb,currentColor 22%,transparent) }
* { box-sizing:border-box; min-width:0 }
button { background:none; border:0; color:inherit; font:inherit; padding:0; cursor:pointer;
  min-height:44px; touch-action:manipulation; overflow-wrap:anywhere }
button:focus-visible,.pan:focus-visible { outline:2px solid currentColor; outline-offset:-3px }
.story { display:grid; align-items:center; gap:1rem }
.copy { display:grid; overflow-wrap:anywhere }
.copy:empty { display:none }
.copy > div { grid-area:1/1; align-self:center }
.copy [aria-hidden=true] { visibility:hidden }
strong { display:block; font-size:clamp(1.7rem,5cqw,4rem); line-height:1.04; letter-spacing:-.045em;
  font-weight:600; text-wrap:balance }
p { line-height:1.5; margin:0; text-wrap:pretty; color:var(--inlay-muted,inherit) }
strong + p { margin-top:.85em }
.stage { display:block; position:relative; isolation:isolate; width:100%; cursor:zoom-in; touch-action:pan-y pinch-zoom;
  user-select:none; -webkit-user-select:none; font-size:.875rem; line-height:2.4 }
.stage::before { content:""; position:absolute; inset:0; z-index:-1; opacity:.2;
  background:radial-gradient(currentColor .7px, transparent .95px) center / 16px 16px;
  mask-image:radial-gradient(ellipse closest-side,#000 35%,transparent) }
canvas { display:block; width:100%; height:var(--inlay-height,clamp(13rem,62cqw,38rem)); pointer-events:none }
.steps { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(7rem,100%),1fr));
  gap:.5rem 1rem; margin-top:1rem }
.steps button { border-top:2px solid var(--line); padding:.6rem .25rem; text-align:start;
  font-size:.94rem; line-height:1.25 }
.steps b { font:500 .8em ui-monospace,monospace; margin-inline-end:.65em }
.steps [aria-current] { border-color:var(--mark); font-weight:600 }
@media(hover:hover) { button:hover { text-decoration:underline; text-underline-offset:.25em } }
@container(min-width:46rem) {
  .story:has(.copy:not(:empty)) { grid-template-columns:1fr 2fr; gap:3cqw }
  .copy:not(:empty) + .stage canvas { height:var(--inlay-height,clamp(18rem,39cqw,36rem)) }
}
dialog { padding:0; border:0; margin:auto; width:100%; height:100dvh; max-width:100%; max-height:100dvh;
  overflow:hidden; overscroll-behavior:contain; color-scheme:inherit; font:inherit;
  background:var(--inlay-paper,Canvas); color:var(--inlay-ink,CanvasText) }
dialog::backdrop { background:var(--inlay-paper,Canvas) }
dialog[open] { display:grid; grid-template-rows:auto minmax(0,1fr) }
.tools { display:flex; flex-wrap:wrap; align-items:center; justify-content:center;
  padding:max(.3rem, env(safe-area-inset-top)) .3rem .3rem; border-bottom:1px solid var(--line);
  font-size:.875rem; max-height:48dvh; overflow:auto; overscroll-behavior:contain }
.tools button { min-width:44px; padding:0 .5rem }
.tools button:disabled { opacity:.4; cursor:default }
output { min-width:5ch; text-align:center; font-variant-numeric:tabular-nums }
.pan { display:flex; overflow:auto; overscroll-behavior:contain; overflow-anchor:none; cursor:grab;
  touch-action:pan-x pan-y pinch-zoom; min-height:0; direction:ltr; scroll-behavior:auto }
.pan:active { cursor:grabbing }
.pan img { flex:none; margin:auto; max-width:none; max-height:none; user-select:none;
  width:var(--w) !important; height:var(--h) !important }
`

function populate(root, words) {
  function add(host, tag, name, attrs = {}, text) {
    const node = host.ownerDocument.createElement(tag)
    if (name) node.className = name
    if (tag === 'button') node.type = 'button'
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, v)
    if (text) node.textContent = text
    host.append(node)
    return node
  }
  add(root, 'style', '', {}, styles)
  const story = add(root, 'div', 'story')
  add(story, 'div', 'copy', { 'aria-live': 'polite', 'aria-atomic': 'true' })
  const stage = add(story, 'button', 'stage', { 'aria-haspopup': 'dialog' })
  add(stage, 'canvas', '', { 'aria-hidden': 'true' })
  stage.append(words.inspect)
  add(root, 'div', 'steps', { role: 'group', 'aria-label': words.select })
  const dialog = add(root, 'dialog', '', { 'aria-label': words.dialog })
  const tools = add(dialog, 'div', 'tools')
  add(tools, 'button', 'fit', {}, words.fit)
  add(tools, 'button', 'detail', {}, words.detail)
  add(tools, 'button', 'minus', { 'aria-label': words.out }, '−')
  add(tools, 'output')
  add(tools, 'button', 'plus', { 'aria-label': words.in }, '+')
  add(tools, 'button', 'close', { autofocus: '' }, words.close)
  add(dialog, 'div', 'pan', { tabindex: '0', role: 'region', 'aria-label': words.pan })
}

const controls = {
  inspect: 'Inspect detail', select: 'Select detail', dialog: 'Inspect image',
  fit: 'Fit', detail: 'Detail', out: 'Zoom out', in: 'Zoom in', close: 'Close',
  pan: 'Scroll or drag to pan'
}

// Keep native touch momentum, scrollbars, page pinch zoom and dialog focus.
// The original image lives in this pane while mounted, including when closed.
function inspector(get, on, w, h, current) {
  const box = get('dialog'), pane = get('.pan')
  const minus = get('.minus'), plus = get('.plus')
  let mode = 'fit', scale, x, y, left, top, drag
  function show(kind, factor = 1, point) {
    if (!box.open || !pane.offsetWidth || !pane.offsetHeight) return
    mode = kind
    const W = pane.offsetWidth, H = pane.offsetHeight
    const fit = Math.min(1, W / w, H / h)
    if (kind === 'fit') {
      scale = fit
      x = w / 2
      y = h / 2
    } else if (kind === 'detail') {
      const [l, t, a, b] = current().focus
      scale = Math.min((W - 28) / a, (H - 28) / b)
      x = l + a / 2
      y = t + b / 2
    } else if (point) {
      scale = 1
      x = point[0]
      y = point[1]
    } else scale *= factor
    scale = clamp(scale, fit, 3)
    pane.style.setProperty('--w', w * scale + 'px')
    pane.style.setProperty('--h', h * scale + 'px')
    pane.scrollLeft = x * scale - pane.clientWidth / 2
    pane.scrollTop = y * scale - pane.clientHeight / 2
    left = pane.scrollLeft
    top = pane.scrollTop
    get('output').textContent = Math.round(scale * 100) + '%'
    plus.disabled = scale >= 3
    minus.disabled = scale <= fit
  }
  on(pane, 'scroll', () => {
    if (!box.open || (pane.scrollLeft === left && pane.scrollTop === top)) return
    mode = 'manual'
    if (w * scale > pane.clientWidth) x = (pane.scrollLeft + pane.clientWidth / 2) / scale
    if (h * scale > pane.clientHeight) y = (pane.scrollTop + pane.clientHeight / 2) / scale
    left = pane.scrollLeft
    top = pane.scrollTop
  })
  on(pane, 'dragstart', e => e.preventDefault())
  on(pane, 'pointerdown', e => {
    if (e.pointerType === 'touch' || e.button || !e.isPrimary) return
    drag = [e.pointerId, pane.scrollLeft + e.clientX, pane.scrollTop + e.clientY]
    pane.setPointerCapture(e.pointerId)
  })
  on(pane, 'pointermove', e => {
    if (drag?.[0] !== e.pointerId) return
    pane.scrollLeft = drag[1] - e.clientX
    pane.scrollTop = drag[2] - e.clientY
  })
  on(pane, 'lostpointercapture', () => { drag = null })
  on(get('.close'), 'click', () => box.close())
  on(get('.fit'), 'click', () => show('fit'))
  on(get('.detail'), 'click', () => show('detail'))
  on(minus, 'click', () => show('manual', 1 / 1.5))
  on(plus, 'click', () => show('manual', 1.5))
  on(box, 'keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === '0') show('fit')
    else if (e.key === '-') show('manual', 1 / 1.5)
    else if (e.key === '+' || e.key === '=') show('manual', 1.5)
    else return
    e.preventDefault()
  })
  return {
    open(full, point) {
      if (!box.isConnected) return
      if (!box.open) box.showModal()
      show(full ? 'fit' : point ? 'manual' : 'detail', 1, point)
    },
    resize() { show(mode) }
  }
}

function paint(ctx, image, frame, ratio) {
  const { base, crop, raised, lift, amount } = frame
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.clearRect(0, 0, ctx.canvas.width / ratio, ctx.canvas.height / ratio)
  ctx.imageSmoothingQuality = 'high'
  function cut(source, dest, front) {
    const radius = Math.min(18, Math.min(dest[2], dest[3]) * .075)
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(...dest, radius)
    ctx.shadowColor = front ? '#0009' : '#0004'
    ctx.shadowBlur = ratio * (front ? 12 : 16)
    ctx.shadowOffsetY = ratio * (front ? 6 : 8)
    ctx.fillStyle = '#171717'
    ctx.fill()
    ctx.shadowColor = 'transparent'
    ctx.clip()
    ctx.drawImage(image, ...source, ...dest)
    if (!front && amount) {
      ctx.fillStyle = 'rgba(0,0,0,' + amount * .33 + ')'
      ctx.fillRect(...dest)
    }
    ctx.strokeStyle = front ? '#ffffff66' : '#80808055'
    ctx.stroke()
    ctx.restore()
  }
  cut(crop, base, false)
  if (raised && amount) {
    ctx.globalAlpha = Math.min(1, amount * 4)
    cut(lift, raised, true)
    ctx.globalAlpha = 1
  }
}

/** Mount on a dedicated wrapper containing a single local fallback image. */
export function inlay(root, { scenes, initial = 0, label = 'Screenshot details', labels = {} } = {}) {
  const doc = root?.ownerDocument, win = doc?.defaultView
  if (!win) return null
  if (!Array.isArray(scenes) || scenes.length < 2 ||
    Array.from(scenes).some(s => typeof s?.label !== 'string' || !s.label.trim()))
    throw new TypeError('Give at least two scenes a short label each.')
  const last = scenes.length - 1
  function check(index) {
    if (!Number.isInteger(index) || index < 0 || index > last) throw new RangeError('Unknown scene.')
  }
  check(initial)
  mounts.get(root)?.destroy()
  const image = root.querySelector('img')
  if (!image?.alt?.trim() || image.closest('picture') || image.hasAttribute('srcset'))
    throw new TypeError('Supply one fixed-source img with descriptive alt text.')

  let index = initial, disposed = false, error = null, settle, select, inspect, cleanup
  const api = {
    ready: new Promise(done => { settle = done }),
    get error() { return error },
    get index() { return index },
    go(i, { animate = true } = {}) {
      if (disposed) return
      check(i)
      const changed = index !== i
      index = i
      if (changed || !animate) select?.(animate)
    },
    inspect({ full = false } = {}) { if (!disposed) inspect?.(full) },
    destroy() {
      if (disposed) return
      disposed = true
      mounts.delete(root)
      settle(false)
      cleanup?.()
      cleanup = select = inspect = null
    }
  }
  mounts.set(root, api)

  async function mount() {
    await image.decode()
    if (disposed) return
    if (!root.contains(image)) return api.destroy()
    const w = image.naturalWidth, h = image.naturalHeight
    if (!w || !h) throw new Error('Empty image.')
    const full = [0, 0, w, h]
    // Validate both layouts before touching the fallback.
    const wide = scenes.map(s => shot(s, full, false))
    const compact = scenes.map(s => shot(s, full, true))
    const host = doc.createElement('div')
    host.setAttribute('role', 'region')
    host.setAttribute('aria-label', label)
    const shadow = host.attachShadow({ mode: 'open' })
    const words = { ...controls }
    for (const key of Object.keys(controls)) {
      if (typeof labels?.[key] === 'string' && labels[key].trim()) words[key] = labels[key]
    }
    populate(shadow, words)
    const get = selector => shadow.querySelector(selector)
    const stage = get('.stage'), canvas = get('canvas'), ctx = canvas.getContext('2d')
    const box = get('dialog'), pane = get('.pan'), steps = get('.steps'), copy = get('.copy')
    if (!ctx?.roundRect || !box.showModal) throw new Error('Canvas roundRect and native dialog required.')
    const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
    const events = new win.AbortController()
    const on = (el, type, fn) => el.addEventListener(type, fn, { signal: events.signal })
    const fallback = doc.createDocumentFragment(), marker = doc.createComment('image')
    let width = 0, height = 0, ratio = 1, frame = 0, pose, observer
    const current = () => (width < compactWidth ? compact : wide)[index]
    const zoom = inspector(get, on, w, h, current)
    cleanup = () => {
      const focused = doc.activeElement === host
      events.abort()
      observer?.disconnect()
      win.cancelAnimationFrame(frame)
      if (box.open) box.close()
      marker.replaceWith(image)
      if (host.parentNode === root) host.replaceWith(fallback)
      if (focused) root.querySelector('a,button')?.focus({ preventScroll: true })
    }
    const captions = []
    const buttons = scenes.map((s, i) => {
      if (s.title || s.body) {
        const caption = doc.createElement('div')
        for (const [tag, value] of [['strong', s.title], ['p', s.body]]) {
          if (!value) continue
          const el = doc.createElement(tag)
          el.textContent = value
          caption.append(el)
        }
        captions[i] = caption
        copy.append(caption)
      }
      const button = doc.createElement('button'), number = doc.createElement('b')
      number.textContent = String(i + 1).padStart(2, '0')
      number.setAttribute('aria-hidden', 'true')
      button.type = 'button'
      button.append(number, s.label)
      on(button, 'click', () => api.go(i))
      steps.append(button)
      return button
    })
    function draw(next) {
      pose = next
      if (width && height) paint(ctx, image, place(pose, width, height), ratio)
    }
    function finish() {
      win.cancelAnimationFrame(frame)
      frame = 0
      draw(current())
    }
    function layout() {
      if (disposed) return
      const W = canvas.clientWidth, H = canvas.clientHeight
      const r = Math.min(win.devicePixelRatio || 1, 2, 4096 / Math.max(1, W, H),
        Math.sqrt(3200000 / Math.max(1, W * H)))
      if (W !== width || H !== height || r !== ratio) {
        width = W
        height = H
        ratio = r
        canvas.width = Math.max(1, Math.round(W * r))
        canvas.height = Math.max(1, Math.round(H * r))
        finish()
      }
      zoom.resize()
    }
    select = animate => {
      buttons.forEach((button, i) => {
        if (i === index) button.setAttribute('aria-current', 'step')
        else button.removeAttribute('aria-current')
        captions[i]?.setAttribute('aria-hidden', String(i !== index))
      })
      stage.setAttribute('aria-label', words.inspect + (labels?.inspect ? ' · ' : ' for ') + scenes[index].label + '. ' + image.alt)
      if (box.open) zoom.open(false)
      if (!animate || motion.matches || doc.hidden || box.open || !width) return finish()
      win.cancelAnimationFrame(frame)
      const from = pose, start = win.performance.now()
      function tick(now) {
        const t = (now - start) / 620
        if (t >= 1) return finish()
        draw(move(from, current(), t))
        frame = win.requestAnimationFrame(tick)
      }
      frame = win.requestAnimationFrame(tick)
    }
    inspect = (full, point) => {
      if (frame) finish()
      zoom.open(full, point)
    }
    on(shadow, 'keydown', e => {
      if (box.open || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
      const keys = { Home: 0, End: last, ArrowLeft: index - 1, ArrowRight: index + 1 }
      if (!Object.hasOwn(keys, e.key)) return
      e.preventDefault()
      api.go(clamp(keys[e.key], 0, last))
      if (steps.contains(e.target)) buttons[index].focus()
    })
    let drag, blocked = false
    on(stage, 'pointerdown', e => {
      if (!e.isPrimary) { drag = null; blocked = true; return }
      if (e.button) return
      blocked = false
      drag = [e.pointerId, e.clientX, e.clientY]
      stage.setPointerCapture(e.pointerId)
    })
    on(stage, 'pointerup', e => {
      if (drag?.[0] !== e.pointerId) return
      const dx = drag[1] - e.clientX, dy = Math.abs(drag[2] - e.clientY)
      drag = null
      blocked = Math.max(Math.abs(dx), dy) > 9
      if (Math.abs(dx) > Math.max(dy, clamp(width * .12, 30, 72)))
        api.go(clamp(index + Math.sign(dx), 0, last))
    })
    const cancel = e => { if (drag?.[0] === e.pointerId) { drag = null; blocked = true } }
    on(stage, 'pointercancel', cancel)
    on(stage, 'lostpointercapture', cancel)
    on(stage, 'click', e => {
      if (blocked && e.detail) return
      const crop = current().crop
      if (e.detail && !frame && crop[2] === w && crop[3] === h && width && height) {
        const rect = canvas.getBoundingClientRect()
        const [l, t, a, b] = place(current(), width, height).base
        const x = ((e.clientX - rect.left) * width / rect.width - l) / a
        const y = ((e.clientY - rect.top) * height / rect.height - t) / b
        if (x >= 0 && x <= 1 && y >= 0 && y <= 1) return inspect(false, [x * w, y * h])
      }
      inspect(false)
    })
    on(motion, 'change', finish)
    on(doc, 'visibilitychange', () => { if (doc.hidden) finish() })
    on(win, 'resize', layout)
    observer = new win.ResizeObserver(layout)
    observer.observe(canvas)
    observer.observe(pane, { box: 'border-box' })
    const focused = root.contains(doc.activeElement)
    image.replaceWith(marker)
    fallback.append(...root.childNodes)
    pane.append(image)
    root.append(host)
    select(false)
    layout()
    if (focused) stage.focus({ preventScroll: true })
    settle(true)
  }
  mount().catch(reason => {
    if (!disposed) { error = reason; api.destroy() }
  })
  return api
}
