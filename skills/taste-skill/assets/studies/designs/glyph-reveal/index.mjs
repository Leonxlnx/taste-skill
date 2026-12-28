const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
const number = (x, fallback, lo, hi) => Number.isFinite(x) ? clamp(x, lo, hi) : fallback

function localMedia(doc, value) {
  if (typeof value !== 'string' || !value.trim()) return ''
  try {
    if (/^data:image\/(?:png|jpeg|webp|avif);base64,[A-Za-z0-9+/]+=*$/.test(value)) return value
    const url = new URL(value, doc.baseURI)
    return ['https:', 'http:', 'blob:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''
  } catch { return '' }
}

// The observed opening grows slowly, then passes through the bowl of the numeral.
// Interpolate its measured scale in log space to keep a continuous rate of change.
function magnification(progress, finalScale) {
  const x = [0, .411, .691, .9, 1]
  const y = [0, .18, 1.185, 2.359, Math.log(finalScale)]
  const slope = [0, 1.18, 4.65, 6.62, 8]
  let i = 0
  while (i < 3 && progress > x[i + 1]) i++
  const dx = x[i + 1] - x[i]
  const t = (progress - x[i]) / dx
  const u = 1 - t
  return Math.exp(y[i] * u*u*(1+2*t) + y[i+1] * t*t*(1+2*u)
    + dx * t * u * (u * slope[i] - t * slope[i+1]))
}

// Find ink close to the preferred pivot so letters with counters also open fully.
// This small one-time probe measures only our typesetting, never the photograph.
function findPivot(doc, width, height, preferredY, write) {
  const k = 240 / Math.max(width, height)
  const probe = doc.createElement('canvas')
  const w = probe.width = Math.max(2, Math.ceil(width * k))
  const h = probe.height = Math.max(2, Math.ceil(height * k))
  const ctx = probe.getContext('2d', { willReadFrequently: true })
  ctx.scale(k, k)
  write(ctx)
  const pixels = ctx.getImageData(0, 0, w, h).data
  const field = new Uint16Array(w * h)
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      if (pixels[i*4+3] >= 180) {
        field[i] = 1 + Math.min(field[i-1], field[i-w-1], field[i-w], field[i-w+1])
      }
    }
  }
  let best = -Infinity, cx = w / 2, cy = h / 2, radius = 1
  for (let y = h - 2; y > 0; y--) {
    for (let x = w - 2; x > 0; x--) {
      const i = y * w + x
      if (!field[i]) continue
      field[i] = Math.min(field[i], 1 + Math.min(field[i+1], field[i+w-1], field[i+w], field[i+w+1]))
      const score = Math.min(9, field[i]) - .09 * Math.hypot(x - w/2, y - preferredY*h)
      if (score > best) {
        best = score
        cx = x + .5
        cy = y + .5
        radius = field[i]
      }
    }
  }
  const span = Math.max(cx, w - cx, cy, h - cy)
  return { x: cx / k, y: cy / k, end: clamp(span / Math.max(1, radius - 1), 21.21, 100) }
}

export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const events = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  const create = (tag, cls, parent) => {
    const node = doc.createElement(tag)
    node.className = cls
    parent.append(node)
    return node
  }
  const shell = create('div', 'glyph-reveal', root)
  const surround = win.CSS.supports('color', options.surround || '') ? options.surround : '#2b2b2b'
  shell.style.setProperty('--gr-ground', surround)
  shell.style.setProperty('--gr-control', win.CSS.supports('color', options.control || '') ? options.control : '#ffffff')
  const port = create('div', 'gr-port', shell)
  port.tabIndex = 0
  port.setAttribute('role', 'region')
  port.setAttribute('aria-label', options.label || options.alt || 'Reveal image')
  const track = create('div', 'gr-track', port)
  const travel = number(options.travel, 1, .5, 4)
  track.style.height = (100 * (1 + travel)) + '%'
  const camera = create('div', 'gr-camera', track)
  camera.style.height = (100 / (1 + travel)) + '%'
  const image = create('img', 'gr-pan', camera)
  image.alt = options.alt || ''
  image.draggable = false
  const video = create('video', '', camera)
  video.playsInline = true
  video.muted = true
  video.loop = true
  video.hidden = true
  video.setAttribute('aria-hidden', 'true')
  const canvas = create('canvas', '', camera)
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  const button = (cls, label) => {
    const b = create('button', 'gr-button ' + cls, camera)
    b.type = 'button'
    b.setAttribute('aria-label', label)
    return b
  }
  const more = button('gr-more', options.showLabel || 'Reveal image')
  const motion = button('gr-motion', options.pauseLabel || 'Pause motion')
  motion.hidden = true
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const letter = Array.from(String(options.glyph || '').trim())[0] || 'S'
  const font = number(options.weight, 400, 100, 900) + ' 240px ' + (options.font || 'Arial, sans-serif')
  let width = 0, height = 0, dpr = 1, frame = 0, write, pivot
  let portrait, paused = false, clip = '', visible = true

  function playback() {
    const play = !paused && !reduce.matches && visible
    shell.style.setProperty('--gr-play', play ? 'running' : 'paused')
    motion.classList.toggle('gr-paused', paused)
    motion.setAttribute('aria-label', paused ? options.playLabel || 'Play motion' : options.pauseLabel || 'Pause motion')
    if (play && clip) {
      video.play().catch(() => {
        if (!events.signal.aborted && !reduce.matches && !paused && visible) {
          video.hidden = true
          image.classList.add('gr-pan')
        }
      })
    } else video.pause()
  }

  function media() {
    const source = localMedia(doc, portrait && options.phoneImage) || localMedia(doc, options.image)
    if (source && image.src !== source) image.src = source
    const focus = number(portrait ? options.phoneFocus : options.focus, 50, 0, 100)
    image.style.objectPosition = video.style.objectPosition = focus + '% 50%'
    const duration = number(portrait ? options.phoneSeconds : options.seconds, 7.2, 1, 120)
    shell.style.setProperty('--gr-duration', duration + 's')
    const next = localMedia(doc, portrait && options.phoneVideo) || localMedia(doc, options.video)
    if (next !== clip) {
      clip = next
      video.hidden = true
      image.classList.toggle('gr-pan', !clip)
      if (clip) {
        video.poster = source
        video.src = clip
      } else {
        video.removeAttribute('src')
        video.load()
      }
    }
    playback()
  }

  function render() {
    frame = 0
    if (!write || !width || !height) return
    const range = Math.max(1, port.scrollHeight - port.clientHeight)
    const p = clamp(port.scrollTop / range, 0, 1)
    const progress = reduce.matches ? Number(p > .5) : p
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width + 1, height + 1)
    if (progress < 1) {
      const z = magnification(progress, pivot.end)
      ctx.save()
      ctx.fillStyle = surround
      ctx.fillRect(0, 0, width + 1, height + 1)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.translate(pivot.x, pivot.y)
      ctx.scale(z, z)
      ctx.translate(-pivot.x, -pivot.y)
      write(ctx)
      ctx.restore()
    }
    if ((p > .13 && doc.activeElement === more) || (p < .85 && doc.activeElement === motion)) {
      port.focus({ preventScroll: true })
    }
    more.hidden = p > .13
    motion.hidden = reduce.matches || p < .85
  }

  function measure() {
    width = port.clientWidth
    height = port.clientHeight
    if (!width || !height) return
    const small = width <= height
    if (portrait !== small) {
      portrait = small
      media()
    }
    dpr = Math.min(2, win.devicePixelRatio || 1, 3200 / Math.max(width, height))
    canvas.width = Math.ceil(width * dpr)
    canvas.height = Math.ceil(height * dpr)
    ctx.font = font
    const m = ctx.measureText(letter)
    const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight || m.width || 1
    const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 170
    // Match the narrow silhouette of the source without distorting wide glyphs.
    const sx = Math.min(width * (small ? .77 : .64) / w, height * (small ? .56 : .7) / h)
    const sy = Math.min(sx * 1.18, height * (small ? .56 : .7) / h)
    const x = width / 2 + sx * (m.actualBoundingBoxLeft - w / 2)
    const y = height * (small ? .54 : .515) + sy * (h / 2 - m.actualBoundingBoxDescent)
    write = pen => {
      pen.save()
      pen.translate(x, y)
      pen.scale(sx, sy)
      pen.font = font
      pen.fillStyle = '#000'
      pen.fillText(letter, 0, 0)
      pen.restore()
    }
    const target = number(small ? options.phonePivot : options.pivot, 50, 0, 100)
    pivot = findPivot(doc, width, height, target / 100, write)
    if (frame) win.cancelAnimationFrame(frame)
    render()
  }

  listen(video, 'playing', () => {
    video.hidden = false
    image.classList.remove('gr-pan')
  })
  listen(video, 'error', () => { video.hidden = true; image.classList.add('gr-pan') })
  listen(more, 'click', () => {
    port.focus({ preventScroll: true })
    port.scrollTo({ top: port.scrollHeight, behavior: reduce.matches ? 'instant' : 'smooth' })
  })
  listen(motion, 'click', () => { paused = !paused; playback() })
  listen(port, 'scroll', () => {
    if (!frame) frame = win.requestAnimationFrame(render)
  })
  listen(reduce, 'change', () => { playback(); measure() })
  const resize = new win.ResizeObserver(measure)
  resize.observe(port)
  const intersection = new win.IntersectionObserver(entries => {
    if (events.signal.aborted) return
    visible = entries[0].isIntersecting
    playback()
  })
  intersection.observe(port)
  measure()
  doc.fonts?.ready.then(() => { if (!events.signal.aborted) measure() })
  return () => {
    events.abort()
    resize.disconnect()
    intersection.disconnect()
    win.cancelAnimationFrame(frame)
    video.pause()
    if (clip) { video.removeAttribute('src'); video.load() }
    shell.remove()
  }
}
