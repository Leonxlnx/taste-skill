export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const stage = doc.createElement('div')
  stage.className = 'ripple-basin'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', 'Ripple basin. Hold Space and use arrows over the water, the sphere, or the area outside to rotate.')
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
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false })
    if (!gl) {
      const g = canvas.getContext('2d')
      return {
        draw() {
          g.setTransform(dpr, 0, 0, dpr, 0, 0)
          g.fillStyle = mat
          g.fillRect(0, 0, w, h)
          g.fillStyle = waterColor
          g.beginPath()
          for (const [x, z] of [[-1,-1],[1,-1],[1,1],[-1,1]]) g.lineTo(...project(x, 0, z))
          g.closePath()
          g.fill()
          const [u, v] = project(pearl.x, pearl.y, pearl.z)
          const r = radius * scale
          const pearlPaint = g.createRadialGradient(u - .4 * r, v - .5 * r, 0, u, v, r)
          pearlPaint.addColorStop(0, tileColor)
          pearlPaint.addColorStop(.51, sphereColor)
          pearlPaint.addColorStop(1, waterColor)
          g.fillStyle = pearlPaint
          g.beginPath()
          g.arc(u, v, r, 0, Math.PI * 2)
          g.fill()
          g.strokeStyle = tileColor
          g.globalAlpha = .58
          for (let z = 0; z < n; z += 4) {
            g.beginPath()
            for (let x = 0; x < n; x++) g.lineTo(...project(2 * x / n - 1, current[x + z * n] * 1.8, 2 * z / n - 1))
            g.stroke()
          }
          g.globalAlpha = 1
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
      attribute vec2 point;
      varying vec2 uv;
      void main() {
        uv = point;
        gl_Position = vec4(point, 0., 1.);
      }
    `)
    compile(gl.FRAGMENT_SHADER, `
      precision highp float;
      varying vec2 uv;
      uniform vec2 span;
      uniform vec3 right, up, back;
      uniform vec3 water, tiles, ground, amber;
      uniform vec4 sphere;
      uniform sampler2D field;
      uniform float t;

      vec2 bounds(vec3 o, vec3 ray) {
        vec3 a = (vec3(-1.,-.74,-1.)-o)/ray;
        vec3 b = (vec3( 1., .16, 1.)-o)/ray;
        vec3 u = min(a,b), v = max(a,b);
        return vec2(max(max(u.x,u.y),u.z), min(min(v.x,v.y),v.z));
      }

      float shimmer(vec2 p) {
        vec2 q = p * 13.;
        q += vec2(sin(q.y*.7+t*.54),cos(q.x*.68-t*.41))*.8;
        float a = sin(q.x + sin(q.y*1.7 + t*.6)) + cos(q.y + cos(q.x*.86 - t*.49));
        float b = cos(q.x*1.53-q.y*.61+t*.38) + sin(q.y*1.47+q.x*.46-t*.38);
        float c = min(abs(a+.28*b),abs(b-.44*a));
        return .54 * exp(-c*10.) + .11 * exp(-c*2.);
      }

      vec3 surface(vec3 hit, vec3 ray, float lens) {
        bool floorTile = hit.y < -.737;
        vec2 coords = floorTile ? hit.xz : (abs(hit.z)>.998 ? hit.xy : hit.zy);
        vec2 f = abs(fract(10. * coords) - .5);
        float grout = smoothstep(.44, .49, max(f.x, f.y));
        float speck = fract(sin(dot(floor(coords*10.), vec2(42.4,19.1)))*8456.29);
        vec3 glaze = tiles * (1. + .07 * (speck-.5)) * (1.-.33*grout);
        if (hit.y > 0.) return glaze;
        float light = shimmer(hit.xz + hit.y * vec2(.32,.23));
        float shadow = smoothstep(.08, .45, distance(hit.xz, sphere.xz + vec2(.06,.05)));
        float border = 1. - smoothstep(.78,1.,max(abs(hit.x),abs(hit.z)));
        vec3 color = mix(water,glaze,.26 + .14*border) * (.78+.22*shadow);
        color += vec3(.68,1.,.75) * light * (.23 + .66 * shadow);
        color *= .9 + .35 * lens;
        if (!floorTile) color *= .78;
        return color;
      }

      void main() {
        vec3 origin = vec3(0.,-.24,0.) + uv.x * span.x * right + uv.y * span.y * up + 4. * back;
        vec3 ray = -back + vec3(.000013,.000023,-.000031);
        vec2 clip = bounds(origin,ray);
        if (clip.x > clip.y) {
          vec3 p = origin + (-.82-origin.y)/ray.y*ray;
          vec2 d = max(abs(p.xz-vec2(.04,.04)) - 1., 0.);
          float shade = .28 * exp(-7.3 * length(d));
          gl_FragColor = vec4(ground*(1.-shade),1.);
          return;
        }

        vec3 entry = origin + clip.x * ray;
        vec3 hit = origin + clip.y * ray;
        float at = -origin.y/ray.y;
        bool throughWater = at > clip.x && at < clip.y;
        vec3 start = throughWater ? origin + at*ray : entry;
        vec3 fieldValue = texture2D(field,start.xz*.5+.5).rgb-.5;
        vec2 ripple = .36 * fieldValue.rg;
        ripple += .017 * vec2(sin(start.z * 28.+t),cos(start.x * 23.-t*.72));
        vec3 N = normalize(vec3(ripple.x,1.,ripple.y));
        vec3 dir = throughWater ? refract(ray,N,.751) : ray;
        vec2 spanWater = bounds(start,dir);
        hit = start + max(0.,spanWater.y)*dir;
        vec3 color = surface(hit,dir,fieldValue.z);

        vec3 delta = start - sphere.xyz;
        float parallel = dot(delta,dir);
        float discr = parallel * parallel - dot(delta,delta) + sphere.w*sphere.w;
        if (discr > 0.) {
          float s = -parallel - sqrt(discr);
          if (s > 0. && s < spanWater.y) {
            vec3 pos = start + dir*s;
            vec3 normal = normalize(pos - sphere.xyz);
            vec3 L = normalize(vec3(-.6,.9,-.28));
            float diffuse = max(dot(normal,L),0.);
            float rim = pow(1.-max(dot(-dir,normal),0.),3.);
            float specular = pow(max(dot(normal,normalize(L-dir)),0.),36.);
            color = amber*(.44 + diffuse*.63) + vec3(.97,.89,.54)*specular;
            color += vec3(.91,.97,.68) * (.61*shimmer(pos.xz+pos.y*.2)+rim*.25);
            color = mix(color,water,.14);
          }
        }
        if (throughWater) {
          vec3 reflected = reflect(ray,N);
          float glint = pow(max(0.,dot(reflected,normalize(vec3(.32,.75,-.53)))),12.);
          float sky = .085 + .37 * pow(1.-max(dot(-ray,N),0.),3.);
          color = mix(color,vec3(.75,.95,.89),sky);
          color += glint*.32 + vec3(.76,.98,.89)*max(0.,fieldValue.b)*.6;
          float lip = smoothstep(.978,1.,max(abs(start.x),abs(start.z)));
          color = mix(color,tiles,.58*lip);
        } else if (entry.y < 0.) {
          vec2 coords = abs(entry.z)>.998 ? entry.xy : entry.zy;
          vec2 f = abs(fract(coords*10.)-.5);
          float grout = smoothstep(.455,.49,max(f.x,f.y));
          color = mix(color,water,.42) * (.77-.18*grout);
          color += vec3(.19,.35,.29)*shimmer(coords);
        }
        gl_FragColor = vec4(color,1.);
      }
    `)
    gl.linkProgram(program)
    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW)
    const point = gl.getAttribLocation(program, 'point')
    gl.enableVertexAttribArray(point)
    gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0)
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    const slot = name => gl.getUniformLocation(program, name)
    const uniforms = ['span','right','up','back','sphere','t'].map(slot)
    const swatch = doc.createElement('canvas').getContext('2d')
    for (const [name,color] of [['ground',mat],['water',waterColor],['tiles',tileColor],['amber',sphereColor]]) {
      swatch.fillStyle = color
      swatch.fillRect(0,0,1,1)
      gl.uniform3fv(slot(name), Array.from(swatch.getImageData(0,0,1,1).data.slice(0,3), c => c/255))
    }
    return {
      draw() {
        const [span,right,up,back,sphere,time] = uniforms
        const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(tilt), d = Math.sin(tilt)
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.uniform2f(span, w / (2 * scale), h / (2 * scale))
        gl.uniform3f(right, a, 0, -b)
        gl.uniform3f(up, -b * d, c, -a * d)
        gl.uniform3f(back, b * c, d, a * c)
        gl.uniform4f(sphere, pearl.x, pearl.y, pearl.z, radius)
        gl.uniform1f(time, clock)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, texels)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      },
      destroy() {
        gl.deleteTexture(texture)
        gl.deleteBuffer(buffer)
        gl.deleteProgram(program)
        gl.getExtension('WEBGL_lose_context')?.loseContext()
      }
    }
  }

  const mat = options.mat || '#e9dfcf'
  const waterColor = options.water || '#156658'
  const tileColor = options.tile || '#c5d0ba'
  const sphereColor = options.sphere || '#ea8f38'
  const size = number(options.diameter, .5, .28, .76)
  const strength = number(options.strength, 1, .2, 2)
  const radius = size / 2
  const n = 136
  let current = new Float32Array(n * n), past = new Float32Array(n * n)
  const texels = new Uint8Array(n * n * 4)
  const pearl = { x: .15, y: -.72 + radius, z: .14 }
  const renderer = createRenderer()
  let yaw = -.46, tilt = .63, scale = 1, action = 'wave', lastX = .5, lastY = .5, age = 0
  let fromX = 0, fromZ = 0, stepBudget = 0
  stage.style.backgroundColor = mat
  function layout() { scale = Math.min(w / 3.35, h / 2.92) }

  function project(x, y, z) {
    const horizontal = x * Math.cos(yaw) - z * Math.sin(yaw)
    const vertical = (y + .24) * Math.cos(tilt) - (x * Math.sin(yaw) + z * Math.cos(yaw)) * Math.sin(tilt)
    return [w / 2 + scale * horizontal, h / 2 - scale * vertical]
  }

  function plane(height) {
    const u = (pointer.x - .5) * w / scale
    const v = ((height + .24) * Math.cos(tilt) + (pointer.y - .5) * h / scale) / Math.sin(tilt)
    return [u * Math.cos(yaw) + v * Math.sin(yaw), -u * Math.sin(yaw) + v * Math.cos(yaw)]
  }

  function splash(x, z, amount) {
    const cx = (x + 1) * .5 * n, cy = (z + 1) * .5 * n
    for (let y = Math.max(1, Math.floor(cy - 11)); y <= Math.min(n - 2, cy + 11); y++) {
      for (let col = Math.max(1, Math.floor(cx - 11)); col <= Math.min(n - 2, cx + 11); col++) {
        const d = (col - cx) ** 2 + (y - cy) ** 2
        const value = amount * strength * (Math.exp(-d / 14) - .42 * Math.exp(-d / 38))
        const i = y * n + col
        current[i] += value
        past[i] += value
      }
    }
  }

  function press() {
    const [x, z] = plane(0)
    const [ax, ay] = project(pearl.x, pearl.y, pearl.z)
    const hit = Math.hypot(ax - pointer.x * w, ay - pointer.y * h) < radius * scale * 1.28
    action = hit ? 'pearl' : Math.max(Math.abs(x), Math.abs(z)) < .99 ? 'wave' : 'orbit'
    lastX = pointer.x
    lastY = pointer.y
    fromX = x
    fromZ = z
    if (action === 'wave') splash(x, z, -.35)
    if (action === 'pearl') splash(pearl.x, pearl.z, .34)
    stage.style.cursor = action === 'wave' ? 'crosshair' : 'grabbing'
  }

  function manipulate() {
    if (!pointer.down) {
      const [x, z] = plane(0)
      stage.style.cursor = Math.max(Math.abs(x), Math.abs(z)) < 1 ? 'crosshair' : 'grab'
      return
    }
    if (action === 'orbit') {
      yaw -= (pointer.x - lastX) * 4.2
      tilt = clamp(tilt + (pointer.y - lastY) * 2.8, .26, 1.38)
    } else if (action === 'pearl') {
      if (pointer.x !== lastX || pointer.y !== lastY) {
        const [x, z] = plane(pearl.y)
        pearl.x = clamp(x, -1 + radius, 1 - radius)
        pearl.z = clamp(z, -1 + radius, 1 - radius)
        splash(pearl.x, pearl.z, .12)
      }
    } else {
      const [x, z] = plane(0)
      const d = Math.hypot(x - fromX, z - fromZ)
      if (d > .005) {
        const count = Math.min(20, Math.ceil(d / .065))
        for (let j = 1; j <= count; j++) {
          splash(fromX + (x - fromX) * j / count, fromZ + (z - fromZ) * j / count, -.12)
        }
        fromX = x
        fromZ = z
      }
    }
    lastX = pointer.x
    lastY = pointer.y
  }

  function propagate() {
    for (let y = 1; y < n - 1; y++) {
      for (let x = 1; x < n - 1; x++) {
        const i = y * n + x
        const laplacian = current[i - 1] + current[i + 1] + current[i - n] + current[i + n] - 4 * current[i]
        past[i] = current[i] + .988 * (current[i] - past[i]) + .36 * laplacian
      }
    }
    const old = past
    past = current
    current = old
  }

  function encode() {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const i = x + n * y
        const left = current[i - (x > 0 ? 1 : 0)], right = current[i + (x < n - 1 ? 1 : 0)]
        const up = current[i - (y > 0 ? n : 0)], down = current[i + (y < n - 1 ? n : 0)]
        texels[4 * i] = clamp(128 + (left - right) * 1200, 0, 255)
        texels[4 * i + 1] = clamp(128 + (up - down) * 1200, 0, 255)
        texels[4 * i + 2] = clamp(128 + (left + right + up + down - current[i] * 4) * 2600, 0, 255)
        texels[4 * i + 3] = 255
      }
    }
  }

  splash(-.26, -.28, .7)
  for (let i = 0; i < 39; i++) propagate()
  splash(.33, .29, -.48)
  for (let i = 0; i < 16; i++) propagate()

  function draw(dt, reduced) {
    manipulate()
    if (!reduced) {
      age += dt * speed
      if (age > 3.6 && !pointer.down) {
        age = 0
        splash(.53 * Math.sin(clock * .37), .49 * Math.cos(clock * .81), -.3)
      }
      stepBudget += dt * speed * 77
      while (stepBudget >= 1) {
        stepBudget--
        propagate()
      }
    }
    encode()
    renderer.draw()
    return false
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
    const width = stage.clientWidth, height = stage.clientHeight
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
    const rect = stage.getBoundingClientRect()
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
