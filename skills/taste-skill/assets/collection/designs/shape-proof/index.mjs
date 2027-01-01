export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const clamp = (n,low,high) => Math.min(high,Math.max(low,n))
  const num = (n,base,low,high) => clamp(Number.isFinite(n) ? n : base,low,high)
  const mix = (a,b,t) => a + (b-a)*t
  const angle = degrees => degrees * Math.PI / 180
  const turn = Math.PI * 2
  const make = (parent, tag, cls) => {
    const node = doc.createElement(tag)
    node.className = cls
    parent.append(node)
    return node
  }
  const life = new win.AbortController()
  const listen = (element, type, cb) => element.addEventListener(type, cb, { signal: life.signal })
  const media = win.matchMedia('(prefers-reduced-motion: reduce)')
  const ink = options.ink || '#161e2d', paper = options.paper || '#fffcf4'
  const host = make(root, 'div', 'shape-proof')
  host.setAttribute('role','group')
  host.setAttribute('aria-label', options.label || 'Geometric diagrams')
  host.style.backgroundColor = options.background || 'transparent'
  host.style.setProperty('--sp-ink',ink)
  const interactive = options.interactive === true
  const duration = num(options.duration,460,0,2400)
  const weight = num(options.stroke,1,.6,2.4), grip = num(options.handleSize,1,.6,1.8)
  const gutter = num(options.gutter,.135,0,.6)
  const rootItems = Array.isArray(options.items) ? options.items : []
  const maxColumns = Math.round(num(options.columns,3,1,16))
  function safeImage(input) {
    if (typeof input !== 'string' || !input.trim()) return ''
    if (/^data:image\/(?:png|webp|jpeg|avif);base64,[A-Za-z0-9+/]+=*$/i.test(input)) return input
    try {
      const url = new URL(input, doc.baseURI)
      if (/^(https?|blob):$/.test(url.protocol) || (url.protocol === 'file:' && doc.location.protocol === 'file:')) return url.href
    } catch {}
    return ''
  }

  // All three studies share a unit square, the same pen and the same handle sizes.
  function draw(tile) {
    if (!tile.side || life.signal.aborted) return
    const {ctx:c,canvas,side,item,t} = tile
    c.setTransform(canvas.width,0,0,canvas.height,0,0)
    c.clearRect(0,0,1,1)
    const pen = Math.max(.0045, .82 / side) * weight
    const knob = .024 * grip
    c.lineWidth = pen
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.strokeStyle = ink
    const finish = (fill, stroke = true) => {
      if (fill) {
        c.fillStyle = fill
        c.fill()
      }
      if (stroke) c.stroke()
    }
    const poly = (points, fill) => {
      c.beginPath()
      c.moveTo(...points[0])
      for (let i=1; i<points.length; i++) c.lineTo(...points[i])
      if (fill) c.closePath()
      finish(fill)
    }
    const circle = (center, radius, fill) => {
      c.beginPath()
      c.arc(...center,radius,0,turn)
      finish(fill)
    }
    const anchor = ([x,y], square = false) => {
      if (!square) return circle([x,y],knob,paper)
      c.beginPath()
      c.rect(x-knob,y-knob,2*knob,2*knob)
      finish(paper)
    }
    const cursor = (target, padding = knob+.021) => {
      const spec = item.cursor
      if (!spec || spec.scale === 0) return
      const a = angle(num(spec.angle,45,-3600,3600))
      const size = num(spec.scale,1,.5,1.7)
      const points = [[0,0],[.096,-.045],[.075,0],[.096,.045]].map(([x,y]) => {
        const u = x*size + padding, v = y*size
        return [target[0] + Math.cos(a)*u - Math.sin(a)*v, target[1] + Math.sin(a)*u + Math.cos(a)*v]
      })
      // Keep the entire pointer in the square, even at the outermost handle.
      const factor = Math.min(1,...points.flatMap(point => point.map((v,k) => {
        if (v === target[k]) return 1
        return ((v > target[k] ? .98 : .02) - target[k]) / (v-target[k])
      })))
      poly(points.map(([x,y]) => [mix(target[0],x,factor),mix(target[1],y,factor)]),spec.color || paper)
    }

    function ribbon() {
      const defaults = [[.14,.68],[.7,.74],[.3,.26],[.86,.32]]
      const radius = num(item.thickness,.205,.048,.29)/2
      const pos = defaults.map((p,i) => p.map((v,k) => {
        const letter = k ? 'y' : 'x'
        const pad = i === 0 || i === 3 ? radius + .017 : knob + .02
        const first = num(item.start?.[i]?.[letter],v,pad,1-pad)
        const second = num(item.end?.[i]?.[letter],first,pad,1-pad)
        return mix(first,second,t)
      }))
      const [a,b,d,e] = pos, edgeA = [], edgeB = []
      const curve = u => {
        const v = 1-u
        return a.map((q,k) => q*v**3 + 3*b[k]*v*v*u + 3*d[k]*v*u*u + e[k]*u**3)
      }
      const tangent = u => {
        const v = 1-u
        return a.map((q,k) => (b[k]-q)*v*v + 2*(d[k]-b[k])*v*u + (e[k]-d[k])*u*u)
      }
      // Offset the sampled centerline along its analytic normal. The ends
      // remain perpendicular to their own tangent when the handles move.
      for (let i=0; i<=180; i++) {
        const u = i/180
        const [x,y] = curve(u)
        const [dx,dy] = tangent(u)
        const norm = radius / (Math.hypot(dx,dy) || 1)
        edgeA.push([x-dy*norm,y+dx*norm])
        edgeB.push([x+dy*norm,y-dx*norm])
      }
      poly([...edgeA,...edgeB.reverse()],item.fill)
      poly([a,b])
      poly([d,e])
      anchor(a,true)
      anchor(b)
      anchor(d)
      anchor(e,true)
      cursor(b)
    }
    function repeat() {
      const lobes = Math.round(num(item.lobes,7,3,12))
      const radius = num(item.radius,.354,.22,.426)
      const depth = mix(num(item.depth,.42,.08,.63),num(item.secondDepth,.22,.08,.63),t)
      const rotation = angle(num(item.rotation,-71,-3600,3600) + num(item.rotationChange,28,-360,360)*t)
      const at = phase => {
        const r = radius * (1 - depth * (.5-.5*Math.cos(lobes*phase)))
        return [.5 + r*Math.cos(phase+rotation), .5 + r*Math.sin(phase+rotation)]
      }
      const samples = 72 * lobes
      poly(Array.from({length:samples},(_,i) => at(i*turn/samples)),item.fill)
      const hub = Math.min(radius * .32, radius * (1-depth) - .014)
      circle([.5,.5], hub,item.hub)
      if (tile.image?.naturalWidth) {
        const scale = hub * 1.35 / Math.max(tile.image.naturalWidth,tile.image.naturalHeight)
        const w = tile.image.naturalWidth*scale, h = tile.image.naturalHeight*scale
        c.drawImage(tile.image,.5-w/2,.5-h/2,w,h)
      }
      for (let i=0; i<lobes; i++) anchor(at(turn*i/lobes))
      cursor(at(turn*Math.floor(lobes/3)/lobes))
    }
    function overlap() {
      const radius = num(item.radius,.266,.12,.34)
      const side = num(item.side,.46,.25,.68)
      const corner = side * num(item.rounding,.32,0,.5)
      const space = Math.min(.84-2*radius,.84-side,(radius+side/2)*.75)
      const shift = mix(num(item.offset,.205,-space,space),num(item.secondOffset,.088,-space,space),t)
      const center = .5 - shift/2
      const x = .5 + shift/2 - side/2
      const disc = () => { c.beginPath(); c.arc(center,center,radius,0,turn) }
      const box = () => { c.beginPath(); c.roundRect(x,x,side,side,corner) }
      disc()
      finish(item.fill,false)
      box()
      finish(item.second,false)
      // Clip a third ink to the true common region of the two operands.
      c.save()
      c.clip()
      disc()
      finish(item.intersection,false)
      c.restore()
      disc()
      c.stroke()
      box()
      c.stroke()
      c.strokeRect(x,x,side,side)
      const corners = [[x,x],[x+side,x],[x+side,x+side],[x,x+side]]
      for (const p of corners) anchor(p,true)
      cursor(corners[3])
    }
    if (item.shape === 'repeat') repeat()
    else if (item.shape === 'overlap') overlap()
    else ribbon()
  }

  function move(tile, alternate) {
    win.cancelAnimationFrame(tile.frame)
    const target = alternate ? 1 : 0
    const from = tile.t
    if (from === target) return
    const travelMs = duration * Math.abs(target-from)
    if (!duration || media.matches || doc.hidden) {
      tile.t = target
      return draw(tile)
    }
    const start = win.performance.now()
    const tick = now => {
      if (life.signal.aborted) return
      const t = media.matches || doc.hidden ? 1 : clamp((now-start)/travelMs,0,1)
      tile.t = mix(from,target,t*t*(3-2*t))
      draw(tile)
      if (t < 1) tile.frame = win.requestAnimationFrame(tick)
    }
    tile.frame = win.requestAnimationFrame(tick)
  }
  function select(tile, index, state) {
    tile.chosen = state
    tile.node.setAttribute('aria-pressed',String(state))
    move(tile, state)
    options.onChange?.(tile.item,index,state)
  }
  const tiles = rootItems.map((item,index) => {
    const node = make(host,interactive ? 'button' : 'div','sp-tile')
    node.style.backgroundColor = item.panel || options.panel || '#c7e9e9'
    node.setAttribute('aria-label',item.title || item.shape || 'Shape')
    if (!interactive) node.setAttribute('role','img')
    const canvas = make(node,'canvas','')
    canvas.setAttribute('aria-hidden','true')
    const tile = {node, canvas, ctx:canvas.getContext('2d'),item, image:null, t:0, chosen:false, side:0, frame:0}
    const src = safeImage(item.image)
    if (src) {
      const image = doc.createElement('img')
      listen(image,'load',() => { tile.image=image; draw(tile) })
      image.src = src
    }
    if (!interactive) return tile
    node.type = 'button'
    node.setAttribute('aria-pressed','false')
    listen(node,'pointerenter',e => { if (e.pointerType === 'mouse') move(tile,true) })
    listen(node,'pointerleave',e => { if (e.pointerType === 'mouse') move(tile,tile.chosen) })
    listen(node,'focus',() => { if (node.matches(':focus-visible')) move(tile,true) })
    listen(node,'blur',() => move(tile,tile.chosen))
    listen(node,'click',() => select(tile,index,!tile.chosen))
    listen(node,'keydown',e => { if (e.key === 'Escape') select(tile,index,false) })
    return tile
  })
  function layout() {
    const w=host.clientWidth,h=host.clientHeight
    const total = tiles.length
    if (!w || !h || !total || life.signal.aborted) return
    // Choose the arrangement with the largest undistorted square. Center an incomplete row.
    const span = count => count + gutter*(count-1)
    let side = 0, columns = 1
    for (let n=1; n<=Math.min(maxColumns,total); n++) {
      const possible = Math.min(w / span(n), h / span(Math.ceil(total/n)))
      if (possible >= side) { side = possible; columns = n }
    }
    const rows = Math.ceil(total/columns)
    const pitch = side*(1+gutter)
    const top = (h-side*span(rows))/2
    const pixels = Math.min(2560, Math.ceil(side*Math.max(1.5,win.devicePixelRatio || 1)))
    tiles.forEach((tile,index) => {
      const row = Math.floor(index/columns), col = index%columns
      const n = Math.min(total-row*columns,columns)
      const left = (w-side*span(n))/2
      Object.assign(tile.node.style, {
        width:side+'px',height:side+'px',
        left:left+col*pitch+'px',top:top+row*pitch+'px'
      })
      tile.side = side
      tile.canvas.width = tile.canvas.height = pixels
      draw(tile)
    })
  }
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  layout()
  return () => {
    life.abort()
    observer.disconnect()
    for (const tile of tiles) win.cancelAnimationFrame(tile.frame)
    host.remove()
  }
}
