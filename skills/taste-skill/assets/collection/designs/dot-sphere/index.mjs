export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const limit = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
  const num = (x, fallback, lo, hi) => limit(Number.isFinite(x) ? x : fallback, lo, hi)
  const hex = (x, fallback) => typeof x === 'string' && /^#[\da-f]{6}$/i.test(x) ? x : fallback
  const add = (parent, tag, cls, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, {signal: events.signal})
  const host = add(root, 'div', 'dot-sphere')
  const interactive = options.interactive !== false
  const scene = add(host, 'canvas', 'ds-cloud')
  const ctx = scene.getContext('2d')
  scene.setAttribute('aria-hidden', 'true')
  const background = hex(options.background, '#b7bde4')
  const haze = hex(options.haze, '#f6cddd')
  const shadow = hex(options.shadow, '#4810b2')
  const mid = hex(options.mid, '#b347f6')
  const light = hex(options.light, '#ffa0c3')
  const core = hex(options.core, '#fff5f1')
  const spark = hex(options.spark, '#fffdfa')
  const n = Math.round(num(options.count, 11500, 500, 26000))
  const roughness = num(options.roughness, .82, 0, 1.7)
  const openness = num(options.openness, .72, 0, 1)
  const speed = num(options.speed, .52, 0, 3)
  const turbulence = num(options.turbulence, .75, 0, 1.7)
  const glow = num(options.glow, .87, 0, 1.8)
  const scale = num(options.scale, .82, .25, 1.36)
  const dot = num(options.dotSize, 1, .42, 2.4) * .028 * Math.pow(11500 / n, .34)
  const yaw = num(options.yaw, .14, -6.29, 6.29)
  const pitch = num(options.pitch, -.19, -6.29, 6.29)
  const roll = num(options.roll, .13, -6.29, 6.29)
  const tau = 2 * Math.PI
  let rng = Math.round(num(options.seed, 42, 0, 2147483647))
  const rand = () => {
    rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0
    return rng / 4294967296
  }
  host.style.setProperty('--ds-ink', shadow)
  host.style.background = 'radial-gradient(ellipse at 29% 15%,' + haze + '85,transparent 58%),' +
    'radial-gradient(ellipse at 83% 92%,' + mid + '29,transparent 71%),' + background
  host.setAttribute('role', interactive ? 'group' : 'img')
  host.setAttribute('aria-label', options.alt || 'Particle sphere')
  if (interactive) {
    host.tabIndex = 0
    host.setAttribute('aria-keyshortcuts', 'ArrowUp ArrowDown ArrowLeft ArrowRight Home Space')
  }

  // Pre-shade one strip of bead sprites. Size and color are independent.
  const cells = 56, tile = 30
  const atlas = doc.createElement('canvas')
  atlas.width = cells * tile
  atlas.height = tile
  const palette = atlas.getContext('2d')
  const rgb = color => [1,3,5].map(i => parseInt(color.slice(i,i+2),16))
  const tones = [shadow,mid,light,core,spark].map(rgb)
  const mix = (a,b,f) => a.map((v,i) => v + (b[i] - v) * f)
  const paint = (rgb,alpha = 1) => 'rgba(' + rgb.map(c => Math.round(limit(c,0,255))).join(',') + ',' + alpha + ')'
  const white = [255,255,255]
  for (let i=0; i<cells; i++) {
    const value = i / (cells-1)
    const p = value * 4, stop = Math.min(3, Math.floor(p))
    const color = mix(tones[stop],tones[stop+1],p-stop)
    const cx = (i+.5) * tile, cy = tile*.5, radius = tile*.394
    const lens = palette.createRadialGradient(cx-radius*.32,cy-radius*.48,0,cx,cy,radius)
    lens.addColorStop(0, paint(mix(color,white,.78)))
    lens.addColorStop(.21, paint(mix(color,white,.26)))
    lens.addColorStop(.54, paint(color))
    lens.addColorStop(.93, paint(mix(color,tones[0],.25 * (1-value)),.92))
    lens.addColorStop(1, paint(color,.16))
    palette.fillStyle = lens
    palette.beginPath()
    palette.arc(cx,cy,radius,0,tau)
    palette.fill()
  }

  // Sample a hollow volume in object space. Its seam has a narrow hinge
  // on the right, with a second opening through the lower hemisphere.
  const points = new Float32Array(n*7)
  const screen = new Float32Array(n*4)
  const bins = new Int32Array(64), next = new Int32Array(n)
  let i = 0
  while (i<n) {
    const v = 2*rand()-1, theta = tau*rand()
    const radial = Math.sqrt(1-v*v)
    const u = Math.cos(theta) * radial, w = Math.sin(theta) * radial
    const seam = -.168 - .121 * Math.sin(2.1*u+.18) - w*.095
    const width = openness * (.21 - u*.153 + .07 * (rand()-.5))
    const split = Math.abs(v-seam) < width && u < .47 + .16*w
    const eye = Math.hypot((u-.041)*1.57,v-.56) < openness * (.31 + rand()*.084)
    const stray = rand() < .019 * roughness
    if ((split || eye) && !stray) continue
    const body = .73 + .24 * rand() ** .56 + roughness * .035 * (rand()+rand()-1)
    const ripple = .03 * roughness * Math.sin(4*theta+v*5)
    const radius = body + ripple + (stray ? .4 * rand() ** 2 * roughness : 0)
    const offset = i*7
    points[offset] = u * radius
    points[offset+1] = v * radius * 1.035
    points[offset+2] = w * radius
    points[offset+3] = .45 + 1.02 * rand() ** 1.25
    points[offset+4] = (rand()+rand()-1)*.24
    points[offset+5] = rand() * tau
    points[offset+6] = rand() < .044 ? 1 : 0
    i++
  }

  let width = 0, height = 0, radius = 0, time = 0
  let xTurn = 0, yTurn = 0, drag = null, paused = false
  let frame = 0, previous = 0, visible = true, disposed = false
  function draw() {
    if (!radius || disposed) return
    const spin = yaw + xTurn + .39 * Math.sin(time*.49)
    const tilt = pitch + yTurn + .063 * Math.sin(time*.61)
    const lean = roll + .073 * Math.sin(time*.46)
    const sy = Math.sin(spin), cy = Math.cos(spin)
    const sx = Math.sin(tilt), cx = Math.cos(tilt)
    const sz = Math.sin(lean), cz = Math.cos(lean)
    const centerX = width*.5, centerY = height*.5 + Math.sin(time*.9)*radius*.023
    ctx.clearRect(0,0,width,height)
    bins.fill(-1)
    for (let i=0; i<n; i++) {
      const o = 7*i, s = 4*i
      const phase = points[o+5], lit = points[o+6]
      const a = points[o], b = points[o+1], c = points[o+2]
      const flow = Math.sin(time * 1.54 + phase + 2.3*b) * turbulence * .023
      const x = a*cy + c*sy + b*flow
      const d = c*cy - a*sy
      const y = b*cx - d*sx + Math.sin(time*1.12 + phase + c)*.017*turbulence
      const z = b*sx + d*cx + flow
      const dx = (x*cz - y*sz), dy = (y*cz + x*sz)
      const perspective = 1 / (1 - z*.163)
      const brilliance = Math.max(0, 1 - (dx*dx + (dy-.14)*(dy-.14)) * 1.28)
      const shimmer = Math.sin(phase*4 + time*2.7 + x*4)
      let shade = .094 + (dy+.8)*.076 + .48*brilliance*brilliance + points[o+4] +
        .036*shimmer - .028*z
      if (lit) shade = .88 + shimmer*.121
      const px = Math.max(1.05, dot * radius * perspective * points[o+3] * (1 + lit * .11 * shimmer))
      screen[s] = centerX + radius * dx * perspective - px/2
      screen[s+1] = centerY + radius * dy * perspective - px/2
      screen[s+2] = px
      screen[s+3] = Math.floor(limit(shade,0,1) * (cells-1)) * tile
      const bin = limit(Math.floor((z+1.25)*25),0,63)
      next[i] = bins[bin]
      bins[bin] = i
    }
    const aura = (r, alpha) => {
      if (!glow) return
      const x = centerX - .027 * radius, y = centerY + .15 * radius
      const gradient = ctx.createRadialGradient(x,y,0,x,y,r*radius)
      gradient.addColorStop(0, paint(tones[3],limit(alpha*glow,0,1)))
      gradient.addColorStop(.46, paint(tones[2],limit(alpha*glow*.54,0,1)))
      gradient.addColorStop(1, paint(tones[1],0))
      ctx.fillStyle = gradient
      ctx.fillRect(x-r*radius,y-r*radius,2*r*radius,2*r*radius)
    }
    aura(1,.38)
    for (let b=0;b<bins.length;b++) {
      for (let k=bins[b]; k!==-1; k=next[k]) {
        const s = 4*k, size = screen[s+2]
        ctx.drawImage(atlas,screen[s+3],0,tile,tile,screen[s],screen[s+1],size,size)
      }
    }
    ctx.globalCompositeOperation = 'screen'
    aura(.92,.56)
    ctx.globalCompositeOperation = 'source-over'
  }
  function resize() {
    if (disposed || !host.clientWidth || !host.clientHeight) return
    const w=host.clientWidth, h=host.clientHeight
    const density = Math.min(limit(win.devicePixelRatio || 1,1.35,2.4),3200/Math.max(w,h))
    const nextWidth = Math.max(1,Math.round(w*density))
    const nextHeight = Math.max(1,Math.round(h*density))
    if (nextWidth === width && nextHeight === height) return
    width = scene.width = nextWidth
    height = scene.height = nextHeight
    radius = Math.min(width,height) * scale / 2
    draw()
  }
  function run(now) {
    // resize() and refresh() already draw the current pose. Start the clock without drawing it again.
    if (!previous) previous = now
    else if (now - previous >= 1000/32) {
      time += Math.min(68,now-previous)*speed/1000
      previous = now
      draw()
    }
    frame = win.requestAnimationFrame(run)
  }
  function sync() {
    win.cancelAnimationFrame(frame)
    frame = previous = 0
    if (disposed || !visible || doc.hidden || motion.matches || paused || !speed || drag) return
    frame = win.requestAnimationFrame(run)
  }
  let redraw = 0
  function refresh() {
    if (redraw) return
    redraw = win.requestAnimationFrame(() => { redraw = 0; draw() })
  }
  if (interactive) {
    listen(host, 'pointerdown', event => {
      if (event.button || !event.isPrimary) return
      drag = {x:event.clientX, y:event.clientY, a:xTurn, b:yTurn, id:event.pointerId}
      host.setPointerCapture(event.pointerId)
      sync()
    })
    listen(host, 'pointermove', event => {
      if (event.pointerId !== drag?.id) return
      const unit = Math.PI / Math.max(1, Math.min(host.clientWidth,host.clientHeight))
      xTurn = drag.a + (event.clientX - drag.x)*unit
      yTurn = drag.b - (event.clientY - drag.y)*unit
      refresh()
    })
    const release = event => {
      if (event.pointerId !== drag?.id) return
      if (event.type === 'pointerup' && Math.hypot(event.clientX-drag.x, event.clientY-drag.y)<4) paused = !paused
      drag = null
      if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId)
      sync()
    }
    listen(host,'pointerup',release)
    listen(host,'pointercancel',release)
    listen(host,'lostpointercapture',release)
    listen(host,'keydown',event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return
      if (event.key === 'ArrowLeft') xTurn -= .16
      else if (event.key === 'ArrowRight') xTurn += .16
      else if (event.key === 'ArrowUp') yTurn += .16
      else if (event.key === 'ArrowDown') yTurn -= .16
      else if (event.key === 'Home') xTurn = yTurn = time = 0
      else if (event.key === ' ') paused = !paused
      else return
      event.preventDefault()
      refresh()
      sync()
    })
  }
  const observer = new win.ResizeObserver(resize)
  observer.observe(host)
  const io = new win.IntersectionObserver(entries => {
    const nextVisible = entries[entries.length-1].isIntersecting
    if (visible === nextVisible) return
    visible = nextVisible
    sync()
  })
  io.observe(host)
  listen(doc, 'visibilitychange', sync)
  listen(motion,'change',sync)
  resize()
  sync()
  return () => {
    if (disposed) return
    disposed = true
    events.abort()
    observer.disconnect()
    io.disconnect()
    if (drag && host.hasPointerCapture(drag.id)) host.releasePointerCapture(drag.id)
    win.cancelAnimationFrame(frame)
    win.cancelAnimationFrame(redraw)
    atlas.width = scene.width = 1
    host.remove()
  }
}
