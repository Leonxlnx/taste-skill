export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const canvas = doc.createElement('canvas')
  canvas.className = 'contour-field'
  canvas.setAttribute('aria-hidden', 'true')
  root.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const lifetime = new win.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, {signal: lifetime.signal})
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
  const number = (x, initial, a, b) => Number.isFinite(x) ? clamp(x, a, b) : initial
  const color = (value, fallback) => typeof value === 'string' && win.CSS.supports('color', value) ? value : fallback
  const seed = Math.floor(number(options.seed, 39, 0, 4294967295))
  const speed = number(options.speed, 0, 0, 4)
  const scale = number(options.scale, 1, 0.45, 3.8)
  const grain = number(options.grain, 0, 0, 1)
  const tau = 2 * Math.PI
  function sequence(start) {
    let n = start >>> 0
    return () => {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0
      return n / 4294967296
    }
  }
  let w = 0, h = 0, dpr = 1, elapsed = 0, last = 0, frame = 0
  let alive = true, visible = true

  function paperGrain() {
    const tile = doc.createElement('canvas')
    tile.width = tile.height = 383
    const g = tile.getContext('2d')
    const pixels = g.createImageData(383, 383)
    const random = sequence(seed ^ 0x2cabf95)
    for (let i=0; i<pixels.data.length; i+=4) {
      const n = (random()+random()+random()) * 84.9
      pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = n
      pixels.data[i+3] = 255
    }
    g.putImageData(pixels, 0, 0)
    return ctx.createPattern(tile, 'repeat')
  }
  const texture = grain ? paperGrain() : null
  function finish(strength) {
    if (!texture) return
    ctx.save()
    ctx.setTransform(1,0,0,1,0,0)
    ctx.globalAlpha = grain * strength
    ctx.fillStyle = texture
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.restore()
  }

  const paper = color(options.paper, '#7171ad')
  const ink = color(options.ink, '#d4ccff')
  const opacity = number(options.opacity, .19, 0, 1)
  const lineWidth = number(options.lineWidth, 10.5, .45, 54)
  const spacing = number(options.spacing, 1, .52, 2.8)
  const warp = number(options.warp, 1, 0, 2.3)
  const sheet = doc.createElement('canvas')
  const g = sheet.getContext('2d')
  const random = sequence(seed)
  const phases = Array.from({length: 9}, () => tau * random())
  let nx, ny, dx, dy, stroke, cols, rows, values, textures
  function layout() {
    sheet.width = canvas.width
    sheet.height = canvas.height
    const factor = Math.min(1.35,Math.max(.58,Math.sqrt(w*h)/958))
    stroke = lineWidth * factor
    cols = Math.max(1,Math.round(w/(660 * factor * scale * spacing)))
    rows = Math.max(1,Math.round(h/(840 * factor * scale * spacing)))
    const step = Math.max(1.75,Math.min(4.5,stroke*.43,Math.sqrt(w*h)/223))
    nx = clamp(Math.ceil(w/step),36,710)
    ny = clamp(Math.ceil(h/step),36,710)
    dx = w / nx
    dy = h / ny
    values = new Float32Array(nx*ny)
    textures = new Float32Array(nx*ny)
  }

  // All phases complete an integer number of turns across each edge.
  // The zero set, surface tangent and brush width all wrap together.
  function field(t) {
    const phase = t * .16
    const [a,b,c,d,e,f,g,h,i] = phases
    for (let y=0; y<ny; y++) {
      const nyPhase = y * tau / ny
      for (let x=0; x<nx; x++) {
        const nxPhase = x * tau / nx
        const u = nxPhase*cols + warp*.44*Math.cos(nxPhase-nyPhase+a)
        const v = nyPhase*rows + warp*.42*Math.sin(nxPhase+nyPhase+c)
        const k = x + y*nx
        const curl = .78 * Math.sin(u - v + a + phase) + .42 * Math.sin(2*u + v + b)
          + .19 * Math.cos(3*v - u + c - phase) + .12 * Math.sin(4*u+2*v+d)
        const brush = .68 * Math.sin(2*u-3*v+e) + .31 * Math.cos(5*u+4*v+f)
        const edge = .022 * Math.sin(9*u+4*v+a) + .012 * Math.cos(11*v-8*u+h)
          + .006 * Math.sin(21*u+15*v+e) + .004*Math.cos(22*v-14*u+c)
        const curve = u+v + g + phase + warp*(curl+edge)
        values[k] = Math.sin(curve) + warp*(.545 * Math.cos(u-2*v+f+brush-phase*.54)
          + .159*Math.sin(2*u+3*v+d+phase) + .126*Math.sin(3*u-v+i)) + .07
        textures[k] = .86 + .24*brush + .12*Math.cos(3*u+v+b) + .043*Math.sin(12*u+9*v+h)
      }
    }
  }

  function paint(t) {
    ctx.fillStyle = paper
    ctx.fillRect(0,0,w,h)
    field(t)
    g.setTransform(dpr,0,0,dpr,0,0)
    g.clearRect(0,0,w,h)
    const paths = Array.from({length: 24}, () => new win.Path2D())
    const padding = Math.ceil(stroke / Math.min(dx, dy)) + 1
    const mod = (x, n) => ((x % n) + n) % n
    for (let j=-padding; j<ny+padding; j++) {
      const row = mod(j,ny)*nx, next = mod(j+1,ny)*nx
      for (let i=-padding; i<nx+padding; i++) {
        const l = mod(i,nx), r = mod(i+1,nx)
        const a = values[row+l], b = values[row+r], c = values[next+r], d = values[next+l]
        const mask = (a>0?1:0) | (b>0?2:0) | (c>0?4:0) | (d>0?8:0)
        if (!mask || mask===15) continue
        const index = clamp(Math.round((textures[row+l]-.45)*26),0,23)
        const path = paths[index]
        const x = i * dx, y = j * dy
        const edges = []
        if ((a>0)!==(b>0)) edges.push([x+dx*a/(a-b),y])
        if ((b>0)!==(c>0)) edges.push([x+dx,y+dy*b/(b-c)])
        if ((c>0)!==(d>0)) edges.push([x+dx*d/(d-c),y+dy])
        if ((d>0)!==(a>0)) edges.push([x,y+dy*a/(a-d)])
        if (edges.length===4 && a*c < b*d) edges.unshift(edges.pop())
        for(let k=0;k<edges.length;k+=2) {
          path.moveTo(edges[k][0],edges[k][1])
          path.lineTo(edges[k+1][0],edges[k+1][1])
        }
      }
    }
    g.lineCap='round'
    g.strokeStyle=ink
    paths.forEach((path,index)=>{
      g.lineWidth=stroke*(.45+index/26)
      g.stroke(path)
    })
    ctx.globalAlpha=opacity
    ctx.drawImage(sheet,0,0,w,h)
    ctx.globalAlpha=1
    finish(.087)
  }

  function render(now) {
    frame = 0
    if (!alive || !visible || doc.hidden || !w || !h) return
    const animate = speed > 0 && !reduced.matches
    if (animate && last && now - last < 58.24) { invalidate(); return }
    if (animate && last) elapsed += Math.min(.13, (now - last) / 1000) * speed
    last = animate ? now : 0
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    ctx.save()
    paint(elapsed)
    ctx.restore()
    if (animate) invalidate()
  }
  function invalidate() {
    if (alive && visible && w && h && !frame && !doc.hidden) frame = win.requestAnimationFrame(render)
  }
  function resize() {
    if (!alive) return
    const width = root.clientWidth
    const height = root.clientHeight
    if (!width || !height) { w = h = 0; return }
    const ratio = Math.min(win.devicePixelRatio || 1, 2.5, Math.sqrt(3400000 / (width * height)))
    if (width === w && height === h && dpr === ratio) return
    w = width
    h = height
    dpr = ratio
    canvas.width = Math.max(1, Math.round(w * dpr))
    canvas.height = Math.max(1, Math.round(h * dpr))
    layout()
    invalidate()
  }
  function resume() { last = 0; invalidate() }
  listen(reduced, 'change', resume)
  listen(doc, 'visibilitychange', resume)
  const dimensions = new win.ResizeObserver(resize)
  const intersection = new win.IntersectionObserver(entries => {
    const next = entries[entries.length - 1].isIntersecting
    if (visible === next) return
    visible = next
    resume()
  })
  dimensions.observe(root)
  intersection.observe(root)
  resize()

  return () => {
    if (!alive) return
    alive = false
    dimensions.disconnect()
    intersection.disconnect()
    lifetime.abort()
    win.cancelAnimationFrame(frame)
    canvas.remove()
  }
}
