export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const cap = (v, base, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : base))
  const unit = (v, base = 0) => cap(v, base, 0, 1)
  const hex = (v, base) => /^#[0-9a-f]{6}$/i.test(v || '') ? v : base
  const colors = {
    ink:hex(options.ink, '#fbfbf6'), background:hex(options.background, '#08091b'),
    deep:hex(options.deep, '#342bb4'), light:hex(options.light, '#9affec'), wash:hex(options.wash, '#009e91')
  }
  const lines = (options.lines || []).slice(0, 16)
  const diameter = cap(options.diameter, 0.32, 0.12, 0.7)
  const refraction = cap(options.refraction, 0.125, 0, 0.42)
  const dispersion = cap(options.dispersion, 0.017, 0, 0.055)
  const grain = cap(options.grain, 0.075, 0, 0.24)
  const breath = cap(options.speed, 0.62, 0, 4)
  const duration = cap(options.transition, 600, 0, 3500)
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (target, key, handler, passive = true) => {
    target.addEventListener(key, handler, { signal:events.signal, passive })
  }
  const el = (tag, cls, parent) => {
    const node = doc.createElement(tag)
    node.className = cls
    parent.append(node)
    return node
  }
  const host = el('div', 'bilingual-glass', root)
  const view = el('button', 'bg-glass', host)
  host.style.backgroundColor = colors.background
  host.style.color = colors.ink
  view.type = 'button'
  view.setAttribute('aria-pressed', 'false')
  const copies = ['text', 'translation'].map((key, index) => {
    const node = el('span', 'bg-copy', view)
    node.lang = (index ? options.translationLanguage : options.language) || ''
    node.textContent = lines.map(line => line[key]).join(' ')
    node.dir = 'auto'
    const direction = win.getComputedStyle(node).direction
    const settings = (index ? options.translated : options.original) || {}
    const family = settings.font || 'Arial, sans-serif'
    const weight = cap(settings.weight, 440, 100, 1000)
    const style = settings.italic ? 'italic ' : ''
    const tracking = cap(settings.tracking, -0.035, -0.12, 0.2)
    const sheet = doc.createElement('canvas')
    const ctx = sheet.getContext('2d')
    const font = size => style + weight + ' ' + size + 'px ' + family
    const typeset = px => {
      ctx.font = font(px)
      ctx.textAlign = 'center'
      ctx.direction = direction === 'rtl' ? 'rtl' : 'ltr'
      ctx.letterSpacing = (tracking * px) + 'px'
    }
    function measure() {
      typeset(200)
      return lines.map(line => {
        const word = String(line[key] || '')
        const m = ctx.measureText(word)
        const offset = cap(line.offset, 0, -0.3, 0.3)
        return {
          word, offset,
          width:(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 200 || m.width / 200,
          high:(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 200,
          dx:(m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 400,
          dy:(m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 400
        }
      })
    }
    return { sheet, ctx, typeset, measure, font:font(200), copy:node.textContent }
  })
  let width = 0, height = 0, radius = 0, renderer
  let mx = unit(options.startX, 0.57), my = unit(options.startY, 0.48)
  let x = mx, y = my, time = 0, frame = 0, last = 0
  let destination = 0, expansion = 0, alive = true, visible = true

  // Each alphabet gets its own font metrics and spacing. Pair corresponding
  // lines by optical center so ascenders and descenders can differ.
  function layout() {
    if (!alive || !host.clientWidth || !host.clientHeight) return
    const ratio = Math.min(win.devicePixelRatio || 1, 2, 3072 / Math.max(host.clientWidth, host.clientHeight))
    width = Math.max(1, Math.round(host.clientWidth * ratio))
    height = Math.max(1, Math.round(host.clientHeight * ratio))
    const size = cap(options.size, 0.84, 0.68, 0.96)
    const linePitch = cap(options.leading, 0.965, 0.8, 1.65)
    const blocks = copies.map(({measure}) => measure())
    const ems = blocks.map(block => {
      const high = Math.max(0.7, ...block.map(t => t.high))
      const fitY = size * height / (Math.max(0, lines.length - 1) * linePitch + high)
      return Math.min(fitY, ...block.map(t => (size - 2 * Math.abs(t.offset)) * width / Math.max(0.1, t.width)))
    })
    ems[1] = Math.min(ems[1], ems[0] * cap(options.translationScale, 1, 0.5, 1.5))
    const pitch = Math.max(...ems) * linePitch
    copies.forEach(({sheet, ctx, typeset}, i) => {
      sheet.width = width
      sheet.height = height
      typeset(ems[i])
      ctx.fillStyle = colors.ink
      blocks[i].forEach((t, j) => {
        const cx = width * (0.5 + t.offset)
        const cy = height / 2 + pitch * (j - (lines.length - 1) / 2)
        ctx.fillText(t.word, cx + t.dx * ems[i], cy + t.dy * ems[i])
      })
    })
    radius = diameter * Math.min(width, height * 2.12) / 2
    renderer.resize()
    draw()
    schedule()
  }

  // The fragment only reads transparent type sheets. The paint field and
  // its refracted copy use the same coordinates on each frame.
  function glass(canvas) {
    const gl = canvas.getContext('webgl2', { alpha:false, antialias:false, depth:false, stencil:false, powerPreference:'low-power' })
    if (!gl) return null
    const vertex = `#version 300 es
      out vec2 uv;
      void main() {
        vec2 v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
        uv = vec2(v.x, 1.0-v.y);
        gl_Position = vec4(v*2.0-1.0,0.0,1.0);
      }`
    const fragment = `#version 300 es
      precision highp float;
      in vec2 uv;
      out vec4 paint;
      uniform sampler2D firstText, nextText;
      uniform vec2 size, center;
      uniform vec3 ink, background, deep, light, wash;
      uniform float clock, radius, bend, fringe, textureAmount, opening;

      vec3 field(vec2 q) {
        float t = clock*0.52;
        float x = q.x;
        float y = q.y;
        float a = y-0.8 + 0.21*sin(4.0*x+0.9+t) + 0.09*sin(7.5*x-0.55*t)
                   + 0.105*cos(4.8*y+5.0*x-t) + 0.13*sin(0.8*t);
        float b = 0.03-y-0.19*sin(4.75*x+1.6-0.7*t) + 0.07*cos(9.0*x-3.0*y+t);
        float d = max(a,b);
        float spread = 0.91 + 0.21*cos(4.2*x-3.0*y+0.6*t);
        d /= spread;
        vec3 c = mix(background,deep,smoothstep(-0.25,-0.01,d));
        c = mix(c,light,smoothstep(-0.075,0.07,d));
        c = mix(c,wash,smoothstep(0.045,0.18,d));
        c = mix(c,background,smoothstep(0.18,0.49,d));
        float shade = 0.66 * (1.0-smoothstep(0.08,0.5,abs(y-0.5)));
        return mix(c,background,shade);
      }

      void main() {
        vec2 n = (uv-center)*size/radius;
        float r = length(n);
        float inside = 1.0-smoothstep(1.0-1.0/radius,1.0+1.0/radius,r);
        float alpha = texture(firstText,uv).a;
        vec3 color = mix(field(uv),ink,alpha);
        if(inside>0.0) {
          float power = 1.0-opening;
          float z = sqrt(max(0.0,1.0-r*r));
          vec2 offset = uv-center;
          vec2 q = uv - offset*bend*power*(1.12*z-0.12);
          vec2 split = offset*fringe*power*pow(r,2.4);
          vec3 mask = vec3(texture(nextText,q-split).a,texture(nextText,q).a,texture(nextText,q+split).a);
          vec3 below = field(q)*(1.0-0.12*power);
          float angle = max(0.0,dot(n,vec2(-0.76,0.65)));
          float flash = pow(angle,4.0);
          float edge = exp(-abs(r-0.974)*radius*0.68);
          float fresnel = pow(1.0-z,2.5);
          float reflection = (0.028+0.31*flash)*fresnel+(0.055+0.60*flash)*edge;
          below += power*(reflection+0.024*pow(max(0.0,-n.y),5.0));
          vec3 lens = mix(below,ink,mask);
          color = mix(color,lens,inside);
        }
        vec3 noise = fract(gl_FragCoord.xyx*vec3(0.1031,0.1030,0.0973));
        noise += dot(noise,noise.yzx+33.33);
        float dust = fract((noise.x+noise.y)*noise.z)-0.5;
        paint = vec4(color + dust * textureAmount,1.0);
      }`
    const program = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program)
      return null
    }
    gl.useProgram(program)
    const locate = name => gl.getUniformLocation(program, name)
    const floats = ['clock', 'radius', 'opening', 'bend', 'fringe', 'textureAmount']
    const u = Object.fromEntries([...floats, 'center', 'size'].map(name => [name, locate(name)]))
    const textures = copies.map((_, i) => {
      const tex = gl.createTexture()
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.uniform1i(locate(i ? 'nextText' : 'firstText'), i)
      return tex
    })
    for (const [name, value] of Object.entries(colors)) {
      gl.uniform3fv(locate(name), value.slice(1).match(/../g).map(s => parseInt(s, 16) / 255))
    }
    gl.uniform1f(u.bend, refraction)
    gl.uniform1f(u.fringe, dispersion)
    gl.uniform1f(u.textureAmount, grain)
    function resize() {
      canvas.width = width
      canvas.height = height
      gl.viewport(0, 0, width, height)
      gl.uniform2f(u.size, width, height)
      textures.forEach((tex,i) => {
        gl.activeTexture(gl.TEXTURE0 + i)
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, copies[i].sheet)
      })
    }
    function paint(r, amount) {
      gl.uniform1f(u.clock, time)
      gl.uniform1f(u.radius, r)
      gl.uniform1f(u.opening, amount)
      gl.uniform2f(u.center, x, y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    function remove() {
      for (const tex of textures) gl.deleteTexture(tex)
      gl.useProgram(null)
      gl.deleteProgram(program)
      if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    }
    return { resize, paint, remove }
  }

  // Keep the text, geometry and controls usable in software-only contexts.
  function flat(canvas) {
    const ctx = canvas.getContext('2d')
    function resize() { canvas.width = width; canvas.height = height }
    function backdrop() {
      const d = 0.09 * Math.sin(time * 0.32) * height
      const g = ctx.createLinearGradient(0, -0.2 * height + d, width * 0.29, height * 1.15 + d)
      for (const [stop, name] of [[0,'wash'],[0.07,'light'],[0.16,'deep'],[0.29,'background'],[0.57,'background'],[0.76,'deep'],[0.84,'light'],[0.93,'wash'],[1,'background']]) {
        g.addColorStop(stop, colors[name])
      }
      ctx.fillStyle = g
      ctx.fillRect(0, 0, width, height)
    }
    function paint(r, amount) {
      const cx = x * width, cy = y * height
      backdrop()
      ctx.drawImage(copies[0].sheet, 0, 0)
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.clip()
      backdrop()
      ctx.save()
      ctx.translate(cx, cy)
      const scale = 1 + refraction * (1 - amount)
      ctx.scale(scale, scale)
      ctx.drawImage(copies[1].sheet, -cx, -cy)
      ctx.restore()
      const light = ctx.createRadialGradient(cx, cy, r * 0.83, cx, cy, r)
      light.addColorStop(0, 'rgba(255,255,255,0)')
      light.addColorStop(0.94, 'rgba(255,255,255,.1)')
      light.addColorStop(1, 'rgba(255,255,255,.46)')
      ctx.fillStyle = light
      ctx.fillRect(0, 0, width, height)
      ctx.restore()
    }
    return { resize, paint, remove:() => canvas.remove() }
  }
  function surface() {
    const canvas = el('canvas', 'bg-surface', view)
    canvas.setAttribute('aria-hidden', 'true')
    return canvas
  }
  const canvas = surface()
  renderer = glass(canvas)
  function fallback() {
    if (!alive) return
    renderer?.remove()
    canvas.remove()
    renderer = flat(surface())
    layout()
  }
  if (renderer) listen(canvas, 'webglcontextlost', fallback)
  else fallback()

  function draw() {
    if (!alive || !radius) return
    const edge = Math.hypot(Math.max(x, 1 - x) * width, Math.max(y, 1 - y) * height) + 4
    const t = expansion * expansion * (3 - 2 * expansion)
    renderer.paint(radius + (edge - radius) * t, t)
  }
  function schedule() {
    if (!frame && alive && visible && !doc.hidden) frame = win.requestAnimationFrame(tick)
  }
  function tick(now) {
    frame = 0
    if (!alive || !visible || doc.hidden) return
    const dt = last ? Math.min(64, now - last) : 16
    last = now
    const factor = reduced.matches ? 1 : 1 - Math.exp(-dt / 46)
    x += (mx - x) * factor
    y += (my - y) * factor
    const step = reduced.matches || !duration ? 1 : dt / duration
    expansion += cap(destination - expansion, 0, -step, step)
    if (!reduced.matches) time += dt * breath / 1000
    draw()
    if ((!reduced.matches && breath) || Math.abs(mx - x) + Math.abs(my - y) > 0.00015 || expansion !== destination) schedule()
    else last = 0
  }
  const resizeObserver = new win.ResizeObserver(layout)
  const visibility = new win.IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    last = 0
    schedule()
  })
  resizeObserver.observe(host)
  visibility.observe(host)
  listen(doc, 'visibilitychange', () => { last = 0; schedule() })
  listen(reduced, 'change', schedule)
  function move(clientX, clientY) {
    const rect = view.getBoundingClientRect()
    mx = unit((clientX - rect.left) / rect.width)
    my = unit((clientY - rect.top) / rect.height)
    schedule()
  }
  function open(amount) {
    destination = amount
    view.setAttribute('aria-pressed', String(amount === 1))
    schedule()
  }
  let start = null, dragged = false
  listen(view, 'pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    start = [e.clientX, e.clientY]
    dragged = false
    if (e.pointerType !== 'mouse') view.setPointerCapture(e.pointerId)
    if (!destination) move(e.clientX, e.clientY)
  })
  listen(view, 'pointermove', e => {
    if (!e.isPrimary || destination) return
    if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 7) dragged = true
    move(e.clientX, e.clientY)
  })
  listen(view, 'pointerup', () => { start = null })
  listen(view, 'pointercancel', () => { start = null; dragged = false })
  listen(view, 'click', e => {
    if (!dragged || !e.detail) {
      if (destination) { mx = 1; my = 0 }
      open(1 - destination)
    }
    dragged = false
    start = null
  })
  listen(view, 'keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'Escape') { mx = 1; my = 0; open(0); return }
    const keys = { ArrowRight:[1,0], ArrowLeft:[-1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }
    if (!Object.hasOwn(keys, e.key)) return
    e.preventDefault()
    const [dx,dy] = keys[e.key]
    mx = unit(mx + dx * radius * 0.42 / width)
    my = unit(my + dy * radius * 0.42 / height)
    open(0)
  }, false)
  layout()
  if (doc.fonts) Promise.all(copies.map(c => doc.fonts.load(c.font, c.copy))).then(layout).catch(() => {})
  return () => {
    if (!alive) return
    alive = false
    events.abort()
    resizeObserver.disconnect()
    visibility.disconnect()
    win.cancelAnimationFrame(frame)
    renderer.remove()
    host.remove()
  }
}
