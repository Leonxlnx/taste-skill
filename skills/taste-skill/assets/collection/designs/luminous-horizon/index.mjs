export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const canvas = doc.createElement('canvas')
  canvas.className = 'luminous-horizon'
  root.appendChild(canvas)
  const ctx = canvas.getContext('2d', { alpha: false })
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
  const number = (x, fallback, a, b) => Number.isFinite(x) ? clamp(x, a, b) : fallback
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
  const colors = ["#dc4ec0","#fff3b7","#ffe4f2"]
    .map((fallback, i) => rgb(supplied[i % supplied.length], fallback))
  const paper = rgb(options.background, '#4125c2')
  const scale = number(options.scale, 1, .55, 2.6)
  const strength = number(options.strength, 1, 0, 1.7)
  const speed = number(options.speed, 0, 0, 4)
  const seed = Math.round(number(options.seed, 231, 0, 4294967295))
  let w = 0, h = 0, pixel = 1
  const blend = (from, to, u) => from.map((a, k) => a + (to[k] - a) * u)
  const ink = (channels, alpha = 1) => 'rgba(' + channels.map(c => Math.round(clamp(c, 0, 255))).join(',') + ',' + clamp(alpha) + ')'

  const edge = ['top', 'left', 'right'].includes(options.edge) ? options.edge : 'bottom'
  const vertical = edge === 'left' || edge === 'right'
  const initialPosition = number(options.position, .5, 0, 1)
  const spread = number(options.spread, 1, .2, 2.8)
  const rise = number(options.rise, 1, .12, 2.6)
  const columns = Math.round(number(options.columns, 246, 30, 600))
  const texture = number(options.texture, .54, 0, 1)
  const grain = number(options.grain, .19, 0, 1)
  const matrix = doc.createElement('canvas')
  const rows = matrix.getContext('2d')
  const [halo, core, etched] = colors
  const bloom = (color, opacity) => ink(blend(paper, color, Math.min(1, opacity * strength)))
  let span, depth, width, height, finish

  function layout() {
    span = vertical ? h : w
    depth = vertical ? w : h
    width = Math.min(span * .44, depth * 1.53) * spread * Math.sqrt(scale)
    height = Math.min(depth * .714, span * .91) * rise * Math.sqrt(scale)
    const rand = random(seed)
    matrix.width = span
    matrix.height = depth
    if (texture > 0) {
      // Discrete cuts sit on a stable lattice. Only the light moves.
      const dx = Math.max(3.2 * pixel, Math.max(span, depth * .95) / columns)
      const dy = dx * 1.55
      const weight = Math.max(.74 * pixel, dx * .19)
      rows.fillStyle = ink(etched)
      for (let y = depth - dy * .64; y > 0; y -= dy) {
        const gain = Math.pow(y / depth, 1.24)
        for (let x = dx * .5; x < span; x += dx) {
          const margin = clamp(9 * Math.min(x, span - x) / span)
          const light = (.15 + rand() * .85) * gain * margin * margin * (3 - 2 * margin)
          const cut = (.25 + .34 * rand()) * dx
          const a = Math.round(x - .5 * weight)
          const b = Math.round(y - .5 * cut)
          rows.globalAlpha = light
          if (rand() > .83) {
            rows.fillRect(a, b, weight, cut * .34)
            rows.fillRect(a, b + cut * .7, weight, cut * .3)
          } else rows.fillRect(a, b, weight, cut)
        }
      }
    }
    if (!grain) return
    const tile = doc.createElement('canvas')
    tile.width = tile.height = 191
    const brush = tile.getContext('2d')
    const noise = brush.createImageData(191, 191)
    for (let i = 0; i < noise.data.length; i += 4) {
      const grey = 127.5 * (rand() + rand())
      noise.data[i] = noise.data[i + 1] = noise.data[i + 2] = grey
      noise.data[i + 3] = 255
    }
    brush.putImageData(noise, 0, 0)
    finish = ctx.createPattern(tile, 'repeat')
  }

  function paint(time, position) {
    ctx.save()
    if (edge === 'top') ctx.transform(1, 0, 0, -1, 0, h)
    if (edge === 'left') ctx.transform(0, -1, -1, 0, w, h)
    if (edge === 'right') ctx.transform(0, -1, 1, 0, 0, h)
    const center = span * (position + .126 * Math.sin(time * .34))
    const lift = height * (1 + .069 * Math.sin(time * .57))
    ctx.fillStyle = ink(paper)
    ctx.fillRect(0, 0, span, depth)
    ctx.save()
    ctx.translate(center, depth + lift * .135)
    ctx.scale(width, lift)
    // The light source sits below the visible edge. Stop spacing sets its rolloff.
    const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.52)
    pool.addColorStop(0, bloom(core, 1))
    pool.addColorStop(.094, bloom(core, .995))
    pool.addColorStop(.154, bloom(blend(core, halo, .115), .992))
    pool.addColorStop(.219, bloom(blend(core, halo, .45), .98))
    pool.addColorStop(.281, bloom(blend(core, halo, .85), .96))
    pool.addColorStop(.354, bloom(halo, .795))
    pool.addColorStop(.46, bloom(halo, .436))
    pool.addColorStop(.596, bloom(halo, .19))
    pool.addColorStop(.765, bloom(halo, .062))
    pool.addColorStop(1, ink(paper))
    ctx.fillStyle = pool
    ctx.fillRect(-1.53, -1.53, 3.06, 3.06)
    ctx.restore()
    if (texture) {
      ctx.globalAlpha = clamp(texture * .94 * strength)
      ctx.drawImage(matrix, 0, 0)
    }
    if (grain) {
      ctx.globalCompositeOperation = 'overlay'
      ctx.globalAlpha = grain * .22
      ctx.fillStyle = finish
      ctx.fillRect(0, 0, span, depth)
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
    canvas.setAttribute('aria-label', 'Light position along the chosen edge')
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
