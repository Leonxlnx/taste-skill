// The same cylindrical cross-section drives the bounds, GPU vertices and hit test.
export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const events = new win.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: events.signal })
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
  const num = (n, fallback, low, high) => Number.isFinite(n) ? clamp(n, low, high) : fallback
  const mod = (n, total) => (n % total + total) % total
  const node = (parent, tag, className) => {
    const child = doc.createElement(tag)
    child.className = className
    parent.append(child)
    return child
  }
  function urlFor(value) {
    if (typeof value !== 'string' || !value.trim()) return null
    if (/^data:image\/(?:png|webp|jpeg|avif);base64,[A-Za-z0-9+/]+=*$/.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (['http:', 'https:', 'blob:'].includes(url.protocol) && !url.username && !url.password) return url.href
    } catch {}
    return null
  }
  const pictures = (Array.isArray(options.images) ? options.images : []).flatMap(item => {
    const src = urlFor(item?.src)
    if (!src) return []
    const focus = num(item.x, 50, 0, 100) + '% ' + num(item.y, 50, 0, 100) + '%'
    return [{ ...item, src, focus }]
  })
  const count = pictures.length

  const shell = node(root, 'div', 'print-cylinder')
  shell.setAttribute('role', 'region')
  shell.setAttribute('aria-label', options.label || 'Print carousel')
  shell.tabIndex = count > 1 ? 0 : -1
  shell.style.backgroundColor = typeof options.paper === 'string' && win.CSS.supports('color', options.paper) ? options.paper : '#f4f3ef'
  const canvas = node(shell, 'canvas', 'surface')
  canvas.setAttribute('aria-hidden', 'true')
  const fallback = node(shell, 'div', 'paper-band')
  fallback.setAttribute('aria-hidden', 'true')
  const status = node(shell, 'span', 'description')
  status.setAttribute('aria-live', 'polite')
  status.setAttribute('aria-atomic', 'true')

  const deg = Math.PI / 180
  const depth = num(options.depth, 0.385, 0.08, 0.46)
  const tilt = num(options.tilt, 13, -32, 32) * deg
  const roll = num(options.roll, -8, -32, 32) * deg
  const offset = num(options.offset, -5, -45, 45) * deg
  const span = num(options.span, 92, 40, 98) / 100
  const aspect = num(options.aspect, 0.745, 0.5, 1.6)
  const original = options.fit !== 'cover'
  const settle = num(options.settle, 510, 0, 1800)
  const rear = num(options.reverseLight, 0.9, 0.15, 1)
  const softness = num(options.edgeSoftness, 1.55, 0, 2.4)
  const advance = Math.PI * 2 / Math.max(1, count)
  const arc = Math.min(1.14, advance) * num(options.fill, 0.71, 0.3, 0.93)
  const half = arc * 0.5 / aspect
  const ct = Math.cos(tilt), st = Math.sin(tilt), cr = Math.cos(roll), sr = Math.sin(roll)
  let position = Math.round(num(options.start, 0, 0, Math.max(0, count - 1)))
  let w, h, cx, cy, scale, stride = 1

  function project(angle, height) {
    const x = Math.sin(angle), z = Math.cos(angle)
    const y = height * ct + z * st
    const distance = z * ct - height * st
    const d = 1 - distance * depth
    return [(x * cr - y * sr) / d, (x * sr + y * cr) / d, distance, d]
  }
  // Fit the envelope of a complete turn once. The silhouette stays fixed as gaps rotate.
  const extent = [Infinity, Infinity, -Infinity, -Infinity]
  for (let i = 0; i < 360; i++) {
    for (const height of [-half, half]) {
      const [x, y] = project(i * deg, height)
      extent[0] = Math.min(extent[0], x)
      extent[1] = Math.min(extent[1], y)
      extent[2] = Math.max(extent[2], x)
      extent[3] = Math.max(extent[3], y)
    }
  }

  const prints = pictures.map(item => {
    const print = node(fallback, 'div', 'poster')
    const img = node(print, 'img', 'ink')
    img.style.objectPosition = original ? 'center' : item.focus
    if (original) {
      img.style.objectFit = 'contain'
      print.style.backgroundColor = 'transparent'
    }
    img.draggable = false
    img.alt = ''
    return { item, print, img, texture: null, polygon: [] }
  })
  let context = null, gpu = null, scheduled = 0, disposed = false
  function displayFallback() {
    if (gpu) gpu.release()
    gpu = null
    canvas.hidden = true
    fallback.hidden = false
    if (scale) paint()
  }
  function queuePaint() {
    if (scheduled || disposed) return
    scheduled = win.requestAnimationFrame(() => { scheduled = 0; paint() })
  }
  function initialise() {
    if (count < 2) return displayFallback()
    try {
      context = canvas.getContext('webgl2', { alpha:true, antialias:true, depth:true })
      gpu = context && createRenderer(context, prints, softness)
      if (!gpu) return displayFallback()
      for (const print of prints) if (print.img.naturalWidth) gpu.upload(print)
      canvas.hidden = false
      fallback.hidden = true
      queuePaint()
    } catch { displayFallback() }
  }
  listen(canvas, 'webglcontextlost', event => { event.preventDefault(); displayFallback() })
  listen(canvas, 'webglcontextrestored', initialise)
  initialise()
  for (const entry of prints) {
    listen(entry.img, 'load', async () => {
      if (!gpu || disposed) return
      // WebKit can fire load while another caller is still decoding this image.
      try { await entry.img.decode() } catch {}
      if (!gpu || disposed || entry.texture) return
      try { gpu.upload(entry); queuePaint() } catch { displayFallback() }
    })
    entry.img.src = entry.item.src
  }

  function layout() {
    w = shell.clientWidth
    h = shell.clientHeight
    if (!w || !h || !count) return
    const [left, top, right, bottom] = extent
    scale = Math.min(w * span / (right - left), h * 0.88 / (bottom - top))
    cx = w / 2 - (left + right) * 0.5 * scale
    cy = h / 2 - (top + bottom) * 0.5 * scale
    stride = Math.max(30, scale * Math.min(1.2, advance) / (1 - depth * ct))
    const ratio = Math.min(win.devicePixelRatio || 1, 2, 3600 / Math.max(w, h))
    const cw = Math.round(w * ratio), ch = Math.round(h * ratio)
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw
      canvas.height = ch
    }
    const width = count === 1 ? Math.min(w * span, h * 0.86 * aspect) : scale * arc
    fallback.style.left = (count === 1 ? w / 2 : cx) + 'px'
    fallback.style.top = (count === 1 ? h / 2 : cy) + 'px'
    fallback.style.perspective = scale / depth + 'px'
    fallback.style.setProperty('--pw', width + 'px')
    fallback.style.setProperty('--ph', width / aspect + 'px')
    paint()
  }
  let announced = -1
  function announce() {
    if (!count) return
    const i = mod(Math.round(position), count)
    if (announced === i) return
    announced = i
    const alt = prints[i].item.alt || ''
    status.textContent = (i + 1) + ' / ' + count + ' ' + alt
    root.dispatchEvent(new win.CustomEvent('cylinder:change', { detail: { index: i, count, alt } }))
  }
  function paint() {
    if (!scale || !w || !h) return
    gpu?.begin()
    for (let i = 0; i < count; i++) {
      const tile = prints[i]
      const a = (i - position) * advance + offset
      tile.depth = Math.cos(a) * ct
      tile.slot = Math.round(position + (a - offset - Math.round((a - offset) / (2 * Math.PI)) * 2 * Math.PI) / advance)
      const flipped = options.readableBack !== false && tile.depth < depth
      const light = 1 - (1 - rear) * (1 - Math.cos(a)) * 0.5
      if (!gpu) {
        tile.print.dataset.slot = tile.slot
        if (count === 1) continue
        tile.print.style.transform = 'rotateZ(' + roll + 'rad) rotateX(' + -tilt + 'rad) rotateY(' + a + 'rad) translateZ(' + scale + 'px)'
        tile.img.style.transform = flipped ? 'scaleX(-1)' : ''
        tile.img.style.opacity = light
        continue
      }
      if (!tile.texture) continue
      const data = gpu.vertices, steps = gpu.steps
      const cover = tile.img.naturalWidth / tile.img.naturalHeight
      const sector = original ? arc * Math.min(1, cover / aspect) : arc
      const extentY = original ? half * Math.min(1, aspect / cover) : half
      const cropX = original ? 1 : Math.min(1, aspect / cover)
      const cropY = original ? 1 : Math.min(1, cover / aspect)
      const x0 = (1 - cropX) * num(tile.item.x, 50, 0, 100) / 100
      const y0 = (1 - cropY) * num(tile.item.y, 50, 0, 100) / 100
      let k = 0
      for (let j = 0; j <= steps; j++) {
        const u = j / steps
        for (let v = 0; v <= 1; v++) {
          const [px, py, z, d] = project(a + (u - 0.5) * sector, (2 * v - 1) * extentY)
          const x = px * scale + cx, y = py * scale + cy
          tile.polygon[v ? 2 * steps + 1 - j : j] = [x, y]
          // Keep the homogeneous divisor for perspective-correct texture sampling.
          data[k++] = (2 * x / w - 1) * d
          data[k++] = (1 - 2 * y / h) * d
          data[k++] = -0.2 * z
          data[k++] = d
          data[k++] = x0 + (flipped ? 1 - u : u) * cropX
          data[k++] = y0 + v * cropY
        }
      }
      gpu.draw(tile.texture, light)
    }
  }
  function pick(event) {
    if (!gpu) return event.target.closest('[data-slot]')?.dataset.slot
    const box = shell.getBoundingClientRect()
    const x = (event.clientX - box.left) * w / box.width
    const y = (event.clientY - box.top) * h / box.height
    let best
    for (const tile of prints) {
      if (best && tile.depth <= best.depth) continue
      const poly = tile.polygon
      let inside = false
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [ax, ay] = poly[i], [bx, by] = poly[j]
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside
      }
      if (inside) best = tile
    }
    return best?.slot
  }
  let frame = 0, goal = position
  function stop() {
    win.cancelAnimationFrame(frame)
    frame = 0
  }
  function go(next) {
    stop()
    goal = next
    const from = position, travel = goal - from
    const finish = () => {
      frame = 0
      position = goal
      paint()
      announce()
    }
    if (motion.matches || !settle || Math.abs(travel) < 0.001) return finish()
    const start = win.performance.now()
    const duration = settle * clamp(Math.sqrt(Math.abs(travel)), 0.58, 2.2)
    function tick(now) {
      const t = clamp((now - start) / duration, 0, 1)
      if (t >= 1) return finish()
      position = from + travel * (1 - (1 - t) ** 3)
      paint()
      frame = win.requestAnimationFrame(tick)
    }
    frame = win.requestAnimationFrame(tick)
  }
  listen(motion, 'change', () => { if (frame) go(goal) })
  listen(shell, 'keydown', event => {
    if (pointer || count < 2 || event.ctrlKey || event.metaKey || event.altKey) return
    const anchor = frame ? goal : Math.round(position)
    let target
    if (event.key === 'Home') target = anchor - mod(anchor, count)
    else if (event.key === 'End') target = anchor + count - 1 - mod(anchor, count)
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = anchor + 1
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = anchor - 1
    else return
    event.preventDefault()
    go(target)
  })
  let pointer = null
  // Absolute positions are useful for coupling the ring to an outside list or
  // scroll track. Programmatic input never interrupts an active drag.
  listen(root, 'cylinder:seek', event => {
    const { index, immediate = false, silent = false } = event.detail || {}
    if (pointer || !Number.isFinite(index) || count < 2) return
    if (immediate) {
      stop()
      position = goal = mod(index, count)
      paint()
      if (!silent) announce()
    } else {
      const wrapped = mod(Math.round(index), count)
      const gap = mod(wrapped - position + count * .5, count) - count * .5
      go(position + gap)
    }
  })
  listen(shell, 'pointerdown', event => {
    if (pointer || !event.isPrimary || event.button !== 0 || count < 2) return
    stop()
    pointer = {
      id: event.pointerId, x: event.clientX, y: event.clientY, anchor: position,
      last: event.timeStamp, velocity: 0, moved: false,
      hit: pick(event)
    }
    shell.setPointerCapture(pointer.id)
    shell.classList.add('is-held')
  })
  listen(shell, 'pointermove', event => {
    const p = pointer
    if (p?.id !== event.pointerId) return
    const dx = event.clientX - p.x, dy = event.clientY - p.y
    if (!p.moved && Math.hypot(dx, dy) < 4) return
    p.moved = true
    const next = p.anchor - (dx * cr + dy * sr) / stride
    const elapsed = Math.max(8, event.timeStamp - p.last)
    p.velocity = 0.45 * p.velocity + 0.55 * (next - position) / elapsed
    p.last = event.timeStamp
    position = next
    paint()
  })
  function release(event) {
    const p = pointer
    if (p?.id !== event.pointerId) return
    pointer = null
    shell.classList.remove('is-held')
    const tap = !p.moved && event.type === 'pointerup' && p.hit !== undefined
    const coast = event.type === 'pointerup' && !motion.matches && event.timeStamp - p.last < 100
    const extra = coast ? clamp(125 * p.velocity, -2.35, 2.35) : 0
    go(tap ? Number(p.hit) : Math.round(position + extra))
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(shell, type, release)
  const observer = new win.ResizeObserver(layout)
  observer.observe(shell)
  layout()
  announce()
  return () => {
    if (disposed) return
    disposed = true
    win.cancelAnimationFrame(scheduled)
    events.abort()
    observer.disconnect()
    stop()
    gpu?.release()
    // This canvas is private. Release its context before a rapid remount can evict another surface.
    if (context && !context.isContextLost()) context.getExtension('WEBGL_lose_context')?.loseContext()
    shell.remove()
  }
}

function createRenderer(gl, prints, softness) {
  const { canvas } = gl
  const program = gl.createProgram()
  function attach(type, code) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER, `#version 300 es
    layout(location=0) in vec4 point;
    layout(location=1) in vec2 imageUV;
    out vec2 uv;
    void main() {
      gl_Position = point;
      uv = imageUV;
    }`)
  attach(gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float;
    uniform sampler2D poster;
    uniform float exposure, softness, resolution;
    in vec2 uv;
    out vec4 pixel;
    void main() {
      float edge = smoothstep(0.73, 0.98, gl_FragCoord.x / resolution) * softness;
      vec2 offset = dFdx(uv) * edge * 0.52;
      vec4 c = texture(poster, uv, edge);
      c.r = texture(poster, uv + offset, edge).r;
      c.b = texture(poster, uv - offset, edge).b;
      pixel = vec4(c.rgb * exposure * c.a, c.a);
    }`)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  const steps = 24
  const vertices = new Float32Array((steps + 1) * 2 * 6)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, vertices.byteLength, gl.DYNAMIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.enableVertexAttribArray(1)
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0)
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16)
  const exposure = gl.getUniformLocation(program, 'exposure')
  const resolution = gl.getUniformLocation(program, 'resolution')
  gl.uniform1f(gl.getUniformLocation(program, 'softness'), softness)
  return {
    vertices, steps,
    upload(entry) {
      const texture = gl.createTexture()
      entry.texture = texture
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, entry.img)
      gl.generateMipmap(gl.TEXTURE_2D)
    },
    begin() {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform1f(resolution, canvas.width)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    },
    draw(texture, light) {
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.uniform1f(exposure, light)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertices)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, (steps + 1) * 2)
    },
    release() {
      for (const entry of prints) {
        if (entry.texture) gl.deleteTexture(entry.texture)
        entry.texture = null
      }
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }
}
