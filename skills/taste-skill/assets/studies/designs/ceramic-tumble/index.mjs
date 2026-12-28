export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'ceramic-tumble'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Moving ceramics. Aim with the arrow keys and press Enter to push the pieces.')
  const canvas = doc.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  stage.append(canvas)
  root.append(stage)

  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const lifetime = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, { signal: lifetime.signal })
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))
  const number = (v, fallback, min, max) => Number.isFinite(v) ? clamp(v, min, max) : fallback
  const speed = number(options.speed, 1, 0, 4)
  const pointer = { x: .5, y: .5, down: false, inside: false }
  let w = 0, h = 0, dpr = 1, clock = 0, raf = 0, last = 0
  let alive = true, visible = true, activeId = null

  function createRenderer() {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: true, depth: true, preserveDrawingBuffer: false })
    const colorSample = doc.createElement('canvas').getContext('2d')
    const rgb = color => {
      colorSample.fillStyle = color
      colorSample.fillRect(0, 0, 1, 1)
      return Array.from(colorSample.getImageData(0, 0, 1, 1).data.slice(0, 3), v => v / 255)
    }
    const colors = glazes.map(rgb)
    const base = rgb(background)
    const bounds = 7.2
    // A low-power browser can still draw the same pose and palette with
    // perspective-sorted, beveled bands if WebGL is unavailable.
    if (!gl) {
      const ink = canvas.getContext('2d')
      return {
        draw(objects, span) {
          ink.setTransform(dpr, 0, 0, dpr, 0, 0)
          ink.fillStyle = background
          ink.fillRect(0, 0, w, h)
          for (const bead of [...objects].sort((a, b) => a.z - b.z)) {
            const scale = span * bounds / (bounds - bead.z)
            const r = scale * bead.radius
            ink.save()
            ink.translate(w / 2 + bead.x * scale, h / 2 + bead.y * scale)
            ink.rotate(bead.spin)
            ink.scale(1, .53 + Math.abs(Math.cos(bead.tilt)) * .45)
            const col = glazes[bead.color]
            const shade = ink.createRadialGradient(-r * .34, -.48 * r, .01, 0, 0, r * 1.21)
            shade.addColorStop(0, '#fff3d4')
            shade.addColorStop(.31, col)
            shade.addColorStop(.64, col)
            shade.addColorStop(1, '#281e20')
            ink.beginPath()
            for (let i = 0; i <= 76; i++) {
              const t = i * Math.PI / 38
              const rr = r * (.82 + .14 * Math.cos(3 * t))
              ink.lineTo(rr * Math.cos(t), rr * Math.sin(t))
            }
            ink.closePath()
            ink.moveTo(r * .31, 0)
            ink.arc(0, 0, r * .31, 0, 2 * Math.PI)
            ink.fillStyle = shade
            ink.shadowColor = '#1c0c0999'
            ink.shadowBlur = r * .22
            ink.shadowOffsetY = .1 * r
            ink.fill('evenodd')
            ink.restore()
          }
        },
        destroy() {}
      }
    }

    const program = gl.createProgram()
    function compile(kind, code) {
      const shader = gl.createShader(kind)
      gl.shaderSource(shader, code)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    compile(gl.VERTEX_SHADER, `
      attribute vec3 position;
      attribute vec3 normal;
      uniform mat3 rotation;
      uniform vec3 center;
      uniform float radius;
      uniform vec2 projection;
      varying vec3 n;
      varying vec3 p;
      varying float grain;
      void main() {
        p = rotation * position * radius + center;
        n = rotation * normal;
        grain = length(position.xy);
        float depth = 7.2 - p.z;
        gl_Position = vec4(p.xy * projection, depth * 1.1 - 4.0, depth);
      }
    `)
    compile(gl.FRAGMENT_SHADER, `
      precision mediump float;
      uniform vec3 glaze;
      uniform vec3 shade;
      varying vec3 n;
      varying vec3 p;
      varying float grain;
      void main() {
        vec3 N = normalize(n);
        vec3 V = normalize(vec3(0., 0., 7.2) - p);
        vec3 L = normalize(vec3(-.57, -.82, .76));
        vec3 R = reflect(-V, N);
        float diffuse = max(dot(N, L), 0.);
        float edge = pow(1.0 - clamp(dot(N, V), 0., 1.), 3.0);
        float highlight = pow(max(dot(N, normalize(L + V)), 0.), 55.);
        float key = smoothstep(.72, .89, R.z) * smoothstep(.10,.16,-R.y) * (1.-smoothstep(.24,.38,-R.y));
        float ambient = smoothstep(.22, .59, grain);
        vec3 lit = glaze * (.28 + .67 * diffuse + .07 * N.z) * (.58 + ambient * .42);
        lit += vec3(.97,.89,.73) * (.09 * edge + .51 * highlight + key * .18);
        lit += vec3(.10,.18,.18) * clamp(dot(N, normalize(vec3(.8,.42,-.45))), 0., 1.);
        gl_FragColor = vec4(mix(shade, lit, smoothstep(-3.3,1.3,p.z) * .68 + .32), 1.);
      }
    `)
    gl.linkProgram(program)
    gl.useProgram(program)

    // Sweep a closed, rounded pottery profile around a three-lobed rim.
    const path = [[.28,-.19],[.3,-.25],[.38,-.3],[.58,-.32],[.79,-.29],[.93,-.235],[.99,-.14],[1,0],[.99,.14],[.93,.235],[.79,.29],[.58,.32],[.38,.3],[.3,.25],[.28,.19],[.264,0]]
    function point(i, j) {
      const t = i * Math.PI / 32
      const [u, z] = path[(j + path.length) % path.length]
      const r = u * (.83 + .154 * Math.cos(3 * t) * u)
      return [r * Math.cos(t), r * Math.sin(t), z]
    }
    const values = [], triangles = []
    function vector(a, b) { return a.map((v, k) => v - b[k]) }
    for (let i = 0; i < 64; i++) {
      for (let j = 0; j < path.length; j++) {
        const t = vector(point(i + 1, j), point(i - 1, j))
        const q = vector(point(i, j + 1), point(i, j - 1))
        const n = [t[1] * q[2], -t[0] * q[2], t[0] * q[1] - t[1] * q[0]]
        const length = Math.hypot(...n)
        values.push(...point(i, j), ...n.map(v => v / length))
        const a = i * path.length + j, b = (i + 1) % 64 * path.length + j
        const next = j + 1 === path.length ? 1 - path.length : 1
        triangles.push(a, b, b + next, a, b + next, a + next)
      }
    }
    const mesh = gl.createBuffer(), indices = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(triangles), gl.STATIC_DRAW)
    for (const [name, offset] of [['position', 0], ['normal', 12]]) {
      const slot = gl.getAttribLocation(program, name)
      gl.enableVertexAttribArray(slot)
      gl.vertexAttribPointer(slot, 3, gl.FLOAT, false, 24, offset)
    }
    const uniform = name => gl.getUniformLocation(program, name)
    const center = uniform('center'), radius = uniform('radius'), rotation = uniform('rotation')
    const glaze = uniform('glaze'), projection = uniform('projection')
    gl.enable(gl.DEPTH_TEST)
    gl.uniform3fv(uniform('shade'), base)
    gl.clearColor(...base, 1)

    return {
      draw(objects, span) {
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        gl.uniform2f(projection, 2 * bounds * span / w, -2 * bounds * span / h)
        for (const item of objects) {
          const a = Math.cos(item.tilt), b = Math.sin(item.tilt)
          const c = Math.cos(item.spin), s = Math.sin(item.spin)
          const u = Math.cos(item.roll), v = Math.sin(item.roll)
          gl.uniformMatrix3fv(rotation, false, [
            c * u - s * a * v, s * u + c * a * v, b * v,
            -c * v - s * a * u, -s * v + c * a * u, b * u,
            s * b, -c * b, a
          ])
          gl.uniform1f(radius, item.radius)
          gl.uniform3f(center, item.x, item.y, item.z)
          gl.uniform3fv(glaze, colors[item.color])
          gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0)
        }
      },
      destroy() {
        gl.deleteBuffer(mesh)
        gl.deleteBuffer(indices)
        gl.deleteProgram(program)
        gl.getExtension('WEBGL_lose_context')?.loseContext()
      }
    }
  }

  const title = doc.createElement('h2')
  title.textContent = options.title || 'How a handful of clay changes under pressure.'
  stage.prepend(title)
  stage.style.backgroundColor = options.mat || '#f3eddf'
  stage.style.color = options.typeColor || '#21231f'
  const glazes = [options.copper || '#dc643c', options.jade || '#379c8a', options.chalk || '#fff0d3', options.umber || '#86453b']
  const background = options.background || '#162724'
  const count = Math.round(number(options.pieces, 40, 12, 62))
  const renderer = createRenderer()
  const items = []
  let seed = 93742, span = 1, impulse = 0, focusX = 0, focusY = 0
  const uniform = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  for (let i = 0; i < count; i++) {
    const phi = 2.4 * i, r = Math.sqrt((i + .4) / count) * 2.8
    items.push({
      x: Math.cos(phi) * r, y: Math.sin(phi) * r, z: (uniform() - .5) * 3.6,
      vx: 0, vy: 0, vz: 0, spin: uniform() * 6.28, tilt: uniform() * 6.28, roll: uniform() * 6.28,
      rate: (uniform() - .5) * .93, color: i % 4, radius: .59 + .25 * uniform()
    })
  }

  function layout() {
    span = Math.min(Math.max(w, h) / 7.5, Math.min(w, h) / 3.55)
    title.style.fontSize = ''
    if (title.offsetHeight > stage.clientHeight * .17) {
      title.style.fontSize = parseFloat(win.getComputedStyle(title).fontSize) * stage.clientHeight * .17 / title.offsetHeight + 'px'
    }
  }

  function press() {
    impulse = 1
    focusX = (pointer.x - .5) * w / span
    focusY = (pointer.y - .5) * h / span
  }

  // The glazes roll independently. A damped sphere constraint keeps adjacent
  // beads close enough to interlock without passing through their centers.
  function step(dt, influence) {
    const hx = w > h ? 1 : .79
    const hy = h > w ? 1 : .72
    const decay = Math.exp(-dt * 2.4)
    for (const bead of items) {
      const dx = bead.x - focusX, dy = bead.y - focusY
      const radius = Math.max(.22, Math.hypot(dx, dy))
      const force = (influence + 50 * impulse) * Math.max(0, 1 - radius * .53)
      const vx = -.92 * bead.x / hx + 1.15 * bead.z - .28 * bead.y
      const vy = -1.02 * bead.y / hy + .28 * bead.x + .21 * bead.z
      const vz = -1.04 * bead.z - 1.15 * bead.x - .21 * bead.y
      bead.vx = (bead.vx + (vx + dx / radius * force) * dt) * decay
      bead.vy = (bead.vy + (vy + dy / radius * force) * dt) * decay
      bead.vz = (bead.vz + (vz - force * .18) * dt) * decay
      bead.x += bead.vx * dt
      bead.y += bead.vy * dt
      bead.z += bead.vz * dt
      bead.spin += dt * (.21 + bead.rate + .4 * bead.vx)
      bead.tilt += dt * (.36 + .36 * bead.vy + .027 * force)
      bead.roll -= dt * (.39 + bead.rate)
    }
    impulse *= Math.exp(-dt * 8)
    for (let i = 0; i < items.length; i++) {
      const a = items[i]
      for (let j = 0; j < i; j++) {
        const b = items[j]
        const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z
        const d2 = dx * dx + dy * dy + dz * dz
        const separation = (a.radius + b.radius) * .89
        if (d2 >= separation * separation) continue
        const d = Math.max(.001, Math.sqrt(d2))
        const q = .44 * (separation / d - 1)
        a.x += dx * q
        a.y += dy * q
        a.z += dz * q
        b.x -= dx * q
        b.y -= dy * q
        b.z -= dz * q
        const closing = Math.min(0, (a.vx - b.vx) * dx + (a.vy - b.vy) * dy + (a.vz - b.vz) * dz)
        const collision = -.47 * closing / (d * d)
        a.vx += dx * collision
        a.vy += dy * collision
        a.vz += dz * collision
        b.vx -= dx * collision
        b.vy -= dy * collision
        b.vz -= dz * collision
      }
      a.z = clamp(a.z, -3.1, 3.1)
    }
  }

  let settled = false
  function draw(dt, reduced) {
    if (!settled) {
      for (let i = 0; i < 74; i++) step(1 / 60, 0)
      settled = true
    }
    if (pointer.inside) {
      focusX = (pointer.x - .5) * w / span
      focusY = (pointer.y - .5) * h / span
    }
    const force = pointer.inside ? (pointer.down ? 34 : 15) : 0
    if (reduced) {
      if (impulse) {
        for (let i = 0; i < 12; i++) step(1 / 60, force)
        impulse = 0
      }
    } else {
      const delta = Math.min(.055, dt * (speed || (force || impulse > .01 ? 1 : 0)))
      const steps = Math.max(1, Math.ceil(delta * 65))
      for (let i = 0; i < steps; i++) step(delta / steps, force)
    }
    renderer.draw(items, span)
    return force > 0 || impulse > .01
  }

  function render(now) {
    raf = 0
    if (!alive || !visible || !w || !h || doc.hidden) return
    const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60
    last = now
    if (!motion.matches) clock += dt * speed
    const moving = draw(dt, motion.matches)
    if (!motion.matches && (speed > 0 || moving)) invalidate()
  }

  function invalidate() {
    if (alive && visible && !raf && !doc.hidden) raf = win.requestAnimationFrame(render)
  }

  function resize() {
    const width = canvas.clientWidth, height = canvas.clientHeight
    if (!width || !height) { w = h = 0; return }
    w = width
    h = height
    dpr = Math.min(win.devicePixelRatio || 1, 2, Math.sqrt(3200000 / (w * h)))
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    layout()
    invalidate()
  }

  function input(event) {
    if (!event.isPrimary || (activeId !== null && activeId !== event.pointerId)) return
    const rect = canvas.getBoundingClientRect()
    pointer.x = clamp((event.clientX - rect.left) / rect.width)
    pointer.y = clamp((event.clientY - rect.top) / rect.height)
    pointer.inside = true
    if (event.type === 'pointerdown') {
      activeId = event.pointerId
      stage.setPointerCapture(activeId)
      pointer.down = true
      press()
    }
    invalidate()
  }

  function release(event) {
    if (activeId !== event.pointerId) return
    activeId = null
    pointer.down = false
    if (event.pointerType === 'touch' || event.type === 'pointercancel') pointer.inside = false
    invalidate()
  }

  listen(stage, 'pointermove', input)
  listen(stage, 'pointerdown', input)
  listen(stage, 'pointerup', release)
  listen(stage, 'pointercancel', release)
  listen(stage, 'lostpointercapture', release)
  listen(stage, 'pointerleave', () => { if (!pointer.down) pointer.inside = false; invalidate() })
  listen(stage, 'keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    const step = event.shiftKey ? .16 : .055
    switch (event.key) {
      case 'ArrowLeft': pointer.x = clamp(pointer.x - step); break
      case 'ArrowRight': pointer.x = clamp(pointer.x + step); break
      case 'ArrowUp': pointer.y = clamp(pointer.y - step); break
      case 'ArrowDown': pointer.y = clamp(pointer.y + step); break
      case 'Home': pointer.x = pointer.y = .5; break
      case 'Enter':
      case ' ':
        if (!pointer.down) { pointer.down = true; press() }
        break
      default: return
    }
    event.preventDefault()
    pointer.inside = true
    invalidate()
  })
  listen(stage, 'keyup', event => {
    if (event.key === ' ' || event.key === 'Enter') { pointer.down = false; invalidate() }
  })
  listen(stage, 'blur', () => { pointer.down = false; pointer.inside = false; invalidate() })
  listen(motion, 'change', invalidate)
  listen(doc, 'visibilitychange', () => { last = 0; invalidate() })
  const dimensions = new win.ResizeObserver(resize)
  const intersection = new win.IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    last = 0
    invalidate()
  })
  dimensions.observe(stage)
  intersection.observe(stage)
  resize()

  return () => {
    alive = false
    lifetime.abort()
    dimensions.disconnect()
    intersection.disconnect()
    win.cancelAnimationFrame(raf)
    renderer.destroy()
    stage.remove()
  }
}
