export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const canvas = doc.createElement('canvas')
  canvas.className = 'relief-terrace'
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
  const colors = ["#6d9fc6","#eeffd7","#3141bd","#58ebee"]
    .map((fallback, i) => rgb(supplied[i % supplied.length], fallback))
  const paper = rgb(options.background, '#080a22')
  const scale = number(options.scale, 1, .55, 2.6)
  const strength = number(options.strength, 1, 0, 1.7)
  const speed = number(options.speed, 0.42, 0, 4)
  const seed = Math.round(number(options.seed, 41, 0, 4294967295))
  let w = 0, h = 0, pixel = 1
  const blend = (from, to, u) => from.map((a, k) => a + (to[k] - a) * u)
  const ink = (channels, alpha = 1) => 'rgba(' + channels.map(c => Math.round(clamp(c, 0, 255))).join(',') + ',' + clamp(alpha) + ')'

  const vertical = false
  const initialPosition = .5 + number(options.angle, 12, -180, 180) / 360
  const elevation = number(options.elevation, 27, 16, 72) * tau / 360
  const depth = number(options.depth, 1.09, 0, 2)
  const columns = Math.round(number(options.columns, 5, 3, 12))
  const curves = number(options.curves, .28, 0, 1)
  const bevel = number(options.bevel, 1, 0, 3)
  const grain = number(options.grain, .21, 0, 1)
  const [capShade, capLight, wall, reflection] = colors
  const contrast = strength < 1 ? strength : 1 + (strength - 1) * .46
  const color = (a, alpha = 1) => ink(blend(paper, a, contrast), alpha)
  const edgeLight = blend(capLight, [255, 255, 255], .76)
  const square = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]
  const motifs = []
  // Replace one corner of the square with a tangent quarter-circle.
  for (const r of [.67, 1]) {
    const curve = [[-.5, -.5], [.5, -.5]]
    if (r < 1) curve.push([.5, .5 - r])
    for (let n = 1; n <= 40; n++) {
      const t = tau * n / 160
      curve.push([.5 - r + Math.cos(t) * r, .5 - r + Math.sin(t) * r])
    }
    if (r < 1) curve.push([-.5, .5])
    for (let k = 0; k < 4; k++) {
      motifs.push(curve.map(([x, y]) => [[x,y], [-y,x], [-x,-y], [y,-x]][k]))
    }
  }

  let pitch, hair, finish, shade
  const cells = new Map()
  function cell(i, j) {
    const key = i * 8192 + j
    if (cells.has(key)) return cells.get(key)
    // Each address has its own random sequence, independent of the visible bounds.
    const input = seed ^ Math.imul(i, 0x7f4a7c15) ^ Math.imul(j, 0x52dce729)
    const rand = random(Math.imul(input ^ input >>> 16, 0x45d9f3b))
    const turn = Math.floor(rand() * 4)
    const shape = rand() < curves ? motifs[turn + (rand() > .36 ? 4 : 0)] : square
    const level = .81 + Math.cos(1.47 * j + .83 * i + .47) * .31 +
      Math.sin(1.77 * i - .31 * j) * .13 + .396 * (rand() - .5)
    const ridge = .62 * Math.exp(-.6 * (j + .58 * i + .03) ** 2 - .09 * i * i)
    const entry = {
      i, j, shape, level: level + ridge + (shape === square ? 0 : .169),
      offset: rand() * .128, phase: rand() * tau, recess: .44 + rand() * .49
    }
    cells.set(key, entry)
    return entry
  }
  function layout() {
    pitch = Math.max(Math.max(w, h) / 22, Math.min(Math.max(w, h) / columns, w / 3, h * .61) * scale ** .74)
    hair = Math.max(.65 * pixel, pitch * .0057) * bevel
    shade = ctx.createRadialGradient(w * .59, h * .48, 0, w * .59, h * .48, Math.hypot(w, h) * .65)
    shade.addColorStop(0, ink(paper, 0))
    shade.addColorStop(.52, ink(paper, .032))
    shade.addColorStop(1, ink(paper, .38))
    if (!grain) return
    const tile = doc.createElement('canvas')
    tile.width = tile.height = 193
    const brush = tile.getContext('2d')
    const noise = brush.createImageData(193, 193)
    const rand = random(seed)
    for (let p = 0; p < noise.data.length; p += 4) {
      const gray = 127.5 * (rand() + rand())
      noise.data[p] = noise.data[p + 1] = noise.data[p + 2] = gray
      noise.data[p + 3] = 255
    }
    brush.putImageData(noise, 0, 0)
    finish = ctx.createPattern(tile, 'repeat')
  }

  function paint(time, position) {
    const yaw = (position - .5) * tau + .119 * Math.sin(time * .31)
    const pitchAngle = elevation + .068 * Math.sin(time * .46)
    const s = Math.sin(yaw), c = Math.cos(yaw)
    const tilt = Math.sin(pitchAngle), lift = Math.cos(pitchAngle)
    const base = h * .526 + 1.26 * pitch * lift * depth
    const tiles = []
    const horizontal = .5 * w / pitch + 1.25
    const vertical = (.5 * h / pitch + depth * 1.72) / tilt + 1.3
    const nx = Math.ceil(Math.abs(c) * horizontal + Math.abs(s) * vertical)
    const ny = Math.ceil(Math.abs(s) * horizontal + Math.abs(c) * vertical)

    function height(tile) {
      return depth * (.33 + tile.level + .116 * Math.sin(time * .74 + tile.phase) +
        .134 * Math.sin(time * .54 + .82 * tile.j - .73 * tile.i))
    }

    for (let i = -nx; i <= nx; i++) {
      for (let j = -ny; j <= ny; j++) {
        const u = i + .11, v = j - .08
        const across = u * c - v * s, away = u * s + v * c
        if (Math.abs(across) > horizontal || Math.abs(away) > vertical) continue
        const tile = cell(i, j)
        const z = height(tile)
        const x = w * .5 + across * pitch, y = base + away * pitch * tilt
        if (y < -pitch || y - z * pitch * lift > h + pitch) continue
        tiles.push({tile, x, y, z, away})
      }
    }
    tiles.sort((a, b) => a.away - b.away)
    ctx.fillStyle = ink(paper)
    ctx.fillRect(0, 0, w, h)
    ctx.lineJoin = 'round'

    // A convex cap has one visible chain of perimeter edges. Track it in
    // screen order and interpolate a reflected light strip across its normals.
    function block(item, shape, bottom, top) {
      const {x, y, tile} = item
      const topY = y - pitch * top * lift
      const drop = (top - bottom) * pitch * lift
      const pts = shape.map(([u, v]) => [x + (u * c - v * s) * pitch, topY + (u * s + v * c) * pitch * tilt])
      const count = pts.length
      if (drop > .001) {
        const chain = []
        for (let n = 0; n < count; n++) {
          const a = pts[n], b = pts[(n + 1) % count]
          const dx = a[0] - b[0]
          if (dx <= .00001) continue
          const dy = (b[1] - a[1]) / tilt
          const length = Math.hypot(dx, dy)
          const side = dy / length, facing = dx / length
          const gleam = .91 * Math.exp(-(((side - .59) / .252) ** 2)) +
            .59 * Math.exp(-(((side + .78) / .185) ** 2))
          const flat = blend(paper, wall, .29 + .68 * facing ** 1.18)
          const surface = blend(flat, reflection, gleam)
          const baseDrop = length > .09 * pitch ? top * pitch * lift : drop
          chain.push({a, b, surface, length, side, facing, baseDrop})
        }
        chain.sort((l, r) => l.b[0] - r.b[0])
        const left = chain[0].b[0], right = chain[chain.length - 1].a[0]
        const gloss = ctx.createLinearGradient(left, 0, right, 0)
        ctx.beginPath()
        ctx.moveTo(...chain[0].b)
        for (const side of chain) {
          ctx.lineTo(...side.a)
          const col = color(side.surface)
          const start = (side.b[0] - left) / (right - left)
          const end = (side.a[0] - left) / (right - left)
          if (side.length > .09 * pitch) {
            gloss.addColorStop(clamp(start), col)
            gloss.addColorStop(clamp(end), col)
          } else gloss.addColorStop(clamp((start + end) / 2), col)
        }
        for (let q = chain.length - 1; q >= 0; q--) {
          const edge = chain[q]
          ctx.lineTo(edge.a[0], edge.a[1] + edge.baseDrop)
          ctx.lineTo(edge.b[0], edge.b[1] + edge.baseDrop)
        }
        ctx.closePath()
        ctx.fillStyle = gloss
        ctx.fill()
        const floor = ctx.createLinearGradient(0, topY + pitch * tilt * .23, 0, topY + top * pitch * lift + pitch * tilt * .5)
        floor.addColorStop(0, ink(paper, .03))
        floor.addColorStop(.64, ink(paper, .51))
        floor.addColorStop(1, ink(paper, .89))
        ctx.fillStyle = floor
        ctx.fill()
        if (hair > 0) {
          ctx.lineWidth = hair * .69
          ctx.strokeStyle = color(reflection, .52)
          ctx.beginPath()
          for (let n = 0; n < chain.length; n++) {
            const side = chain[n], prev = chain[n - 1]
            if (prev && prev.side * side.side + prev.facing * side.facing > .95) continue
            ctx.moveTo(...side.b)
            ctx.lineTo(side.b[0], side.b[1] + side.baseDrop)
          }
          ctx.stroke()
        }
      }

      ctx.beginPath()
      ctx.moveTo(...pts[0])
      for (let n = 1; n < count; n++) ctx.lineTo(...pts[n])
      ctx.closePath()
      const light = clamp(.15 + .39 * x / w + .14 * topY / h + .19 * top - tile.offset)
      const cap = ctx.createLinearGradient(x - pitch * .4, topY - pitch * .34, x + pitch * .41, topY + pitch * .41)
      cap.addColorStop(0, color(blend(capShade, capLight, clamp(light - .15))))
      cap.addColorStop(1, color(blend(capShade, capLight, clamp(light + .16))))
      ctx.fillStyle = cap
      ctx.fill()

      // Neighbor heights determine the soft contact shadows on the upper face.
      ctx.save()
      ctx.clip()
      for (const [di, dj] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const delta = height(cell(tile.i + di, tile.j + dj)) - top
        if (delta < .08) continue
        const ux = di * c - dj * s, uy = (di * s + dj * c) / tilt
        const length = ux * ux + uy * uy
        const a = x + ux * pitch * .5 / length, b = topY + uy * pitch * .5 / length
        const size = pitch * Math.min(.38, .08 + .23 * delta) / length
        const shadow = ctx.createLinearGradient(a, b, a - ux * size, b - uy * size)
        shadow.addColorStop(0, ink(paper, Math.min(.32, delta * .34)))
        shadow.addColorStop(.42, ink(paper, Math.min(.10, delta * .115)))
        shadow.addColorStop(1, ink(paper, 0))
        ctx.fillStyle = shadow
        ctx.fillRect(x - pitch, topY - pitch, 2 * pitch, 2 * pitch)
      }
      ctx.restore()
      if (hair > 0) {
        const trim = ctx.createLinearGradient(x - pitch * .34, topY - pitch * .33, x + pitch * .18, topY + pitch * .36)
        trim.addColorStop(0, ink(paper, .42))
        trim.addColorStop(.48, color(capLight, .41))
        trim.addColorStop(1, color(edgeLight, .97))
        ctx.strokeStyle = trim
        ctx.lineWidth = hair
        ctx.stroke()
      }
    }

    for (const item of tiles) {
      const {tile, z} = item
      if (tile.shape === square) block(item, square, 0, z)
      else {
        const ledge = Math.max(.12 * depth, z - depth * tile.recess)
        block(item, square, 0, ledge)
        block(item, tile.shape, ledge, z)
      }
    }
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, w, h)
    if (finish) {
      ctx.save()
      ctx.globalCompositeOperation = 'overlay'
      ctx.globalAlpha = grain * .26
      ctx.fillStyle = finish
      ctx.fillRect(0, 0, w, h)
      ctx.restore()
    }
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
    canvas.setAttribute('aria-label', 'Camera rotation over the relief')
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
