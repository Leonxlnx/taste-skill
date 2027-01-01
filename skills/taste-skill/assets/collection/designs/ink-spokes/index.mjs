export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
  const num = (v, base, low, high) => clamp(Number.isFinite(v) ? v : base, low, high)
  const make = (parent, tag, cls) => {
    const node = doc.createElement(tag)
    node.className = cls
    parent.append(node)
    return node
  }
  const life = new win.AbortController()
  const listen = (element, type, cb) => element.addEventListener(type, cb, { signal: life.signal })
  const media = win.matchMedia('(prefers-reduced-motion: reduce)')
  const turn = Math.PI * 2
  const duration = num(options.duration, 360, 0, 1700)
  const rough = num(options.roughness, 1, 0, 2.5)
  const weight = num(options.stroke, 1, .6, 1.65)
  const spacing = num(options.halftone, 1, .55, 2.4)
  const paper = options.paper || '#fffaf0', ink = options.ink || '#161b27', accent = options.accent || '#f45639'
  const host = make(root, 'div', 'ink-spokes')
  host.style.setProperty('--is-ink', ink)
  host.style.setProperty('--is-duration', duration + 'ms')
  host.style.backgroundColor = paper
  host.setAttribute('role','group')
  host.setAttribute('aria-label', options.label || 'Connections')
  const links = make(host, 'canvas', 'is-links')
  links.setAttribute('aria-hidden', 'true')
  const pen = links.getContext('2d')
  const interactive = options.interactive === true
  const items = Array.isArray(options.items) ? options.items : []
  const count = items.length
  let selected = null, active = null, frame = 0, size = null

  // Sample the pen centreline at near-uniform distances. Tuples specify a straight
  // segment, a quadratic or a cubic. Geometry lives in the symbol's 100-unit square.
  function sample(commands) {
    const path = [commands[0]]
    for (let i=1; i<commands.length; i++) {
      const row = commands[i], start = path.at(-1), controls = [start]
      for (let k=0; k<row.length; k+=2) controls.push([row[k],row[k+1]])
      let length = 0
      for (let k=1; k<controls.length; k++) {
        length += Math.hypot(controls[k][0]-controls[k-1][0],controls[k][1]-controls[k-1][1])
      }
      const steps = Math.max(1,Math.ceil(length))
      for (let j=1; j<=steps; j++) {
        const t = j/steps, a = 1-t
        const src = controls.map(p => [...p])
        for (let k=1; k<src.length; k++) {
          for (let s=0; s<src.length-k; s++) {
            src[s][0] = src[s][0]*a + src[s+1][0]*t
            src[s][1] = src[s][1]*a + src[s+1][1]*t
          }
        }
        path.push(src[0])
      }
    }
    return path
  }
  // Draw a variable-pressure nib along the samples. Low-frequency normal
  // displacement is repeatable, so marks stay still when their host changes size.
  function brush(c, points, width, color, phase, taper = 0) {
    if (points.length < 2) return
    const a = [], b = []
    const length = points.length - 1
    for (let i=0; i<=length; i++) {
      const prev = points[Math.max(0,i-1)], next = points[Math.min(length,i+1)]
      const dx = next[0] - prev[0], dy = next[1] - prev[1]
      const d = Math.hypot(dx,dy) || 1, nx = -dy / d, ny = dx / d
      const t = i/length
      const drift = rough * width * (.065*Math.sin(i*.128+phase) + .034*Math.cos(i*.236-phase))
      const [x,y] = points[i]
      const load = 1 + .14*Math.sin(i*.107+phase) + .058*Math.cos(i*.231-phase)
      const r = width*.5*load*(1 - taper * Math.abs(2*t-1)**3)
      a.push([x + nx*(drift+r), y + ny*(drift+r)])
      b.push([x + nx*(drift-r), y + ny*(drift-r)])
    }
    c.beginPath()
    c.moveTo(...a[0])
    for (let i=1; i<=length; i++) c.lineTo(...a[i])
    for (let i=length; i>=0; i--) c.lineTo(...b[i])
    c.closePath()
    c.fillStyle = color
    c.fill()
    for (const i of [0,length]) {
      c.beginPath()
      c.arc(points[i][0], points[i][1], width*.45*(1-taper), 0, turn)
      c.fill()
    }
  }
  function drawIcon(node, spec, seed) {
    const canvas = doc.createElement('canvas')
    canvas.setAttribute('aria-hidden','true')
    canvas.width = canvas.height = 320
    const c = canvas.getContext('2d')
    c.scale(3.2,3.2)
    const fill = ({ ink, accent, paper, dots:'dots' })[spec.fill] || paper
    let phase = seed * 3.63
    const loop = (x,y,w,h=w) => [[x-w,y],[x-w,y-h*.6,x-w*.54,y-h,x,y-h],
      [x+w*.59,y-h,x+w,y-h*.52,x+w,y],[x+w,y+h*.54,x+w*.53,y+h,x,y+h],
      [x-w*.6,y+h,x-w,y+h*.53,x-w,y]]
    const paint = (commands, color, width = 4.7) => {
      const points = sample([...commands, commands[0]])
      c.beginPath()
      c.moveTo(...points[0])
      for (const p of points) c.lineTo(...p)
      c.closePath()
      c.fillStyle = color === 'dots' ? paper : color
      c.fill()
      if (color === 'dots') {
        c.save()
        c.clip()
        c.fillStyle = ink
        const pitch = 5.2 * spacing
        for (let y=0, row=0; y<102; y+=pitch*.88,row++) {
          for (let x=(row%2)*pitch*.5; x<102; x+=pitch) {
            c.beginPath()
            c.arc(x + rough*.13*Math.sin(y), y, pitch*.225, 0, turn)
            c.fill()
          }
        }
        c.restore()
      }
      if (width > 0) brush(c,points,width*weight,ink,++phase)
    }
    const stroke = (path, width = 4.6, color = ink, taper = .47) => {
      brush(c,sample(path),width*weight,color,++phase,taper)
    }
    const lineColor = fill === ink ? paper : ink
    const spot = (x,y,r,color) => paint(loop(x,y,r),color,0)
    const symbols = {
      tape() {
        paint([[8,21],[14,17,25,18],[86,18],[94,18,94,27],[93,74],[93,81,85,81],
          [13,82],[5,82,6,74],[6,26],[6,21,8,21]],fill,5.3)
        paint([[13,27],[86,26],[86,56],[14,58]],paper,2.4)
        paint([[14,28],[85,27],[85,36],[14,37]],accent,0)
        paint([[31,37],[68,36],[83,37,82,58,68,58],[32,59],[16,60,14,39,31,37]],ink,0)
        for (const x of [31,68]) {
          spot(x,47.5,6.45,paper)
          spot(x,47.5,2.8,ink)
        }
        paint([[24,81],[29,67],[70,66],[77,80]],'dots',3.3)
        spot(35,74,2.75,ink)
        spot(65,73,2.75,ink)
        for (const x of [13,86]) spot(x,73,1.9,lineColor)
      },
      mic() {
        paint([[30,25],[31,2,68,3,69,26],[69,43],[70,68,31,68,30,44]],fill,5.4)
        stroke([[17,34],[13,89,85,87,82,32]],6,ink,.12)
        stroke([[49,77],[48,91]],8,ink,.1)
        stroke([[26,92],[49,89,73,92]],6.8,ink,.22)
        stroke([[31,27],[47,26]],4.6,lineColor,.08)
        stroke([[31,37],[48,36]],4.4,lineColor,.16)
        stroke([[32,46],[44,46]],4,lineColor,.3)
        spot(78,61,6.3,accent)
      },
      record() {
        paint(loop(49.5,49,42,41),fill,5.2)
        stroke([[17,46],[19,27,39,19]],3.6,lineColor,.52)
        stroke([[23,54],[23,40,31,34]],2.25,lineColor)
        stroke([[81,50],[78,72,57,79]],3.1,lineColor)
        stroke([[74,52],[72,64,61,69]],2.4,lineColor)
        paint(loop(49,49,17,16),accent,2.8)
        spot(49,49,5,paper)
      },
      bolt() {
        paint([[46,8],[77,10],[55,41],[84,42],[30,92],[42,56],[17,57]],fill,5.1)
        stroke([[42,41],[51,26]],3.4,lineColor)
      },
      keys() {
        paint([[8,24],[90,21],[93,76],[9,79]],fill,5.3)
        paint([[10,24],[88,21],[89,31],[10,33]],accent,0)
        stroke([[9,33],[92,31]],4,ink,.08)
        for (let i=1; i<6; i++) {
          const x = 9+13.6*i, y=33-i*.34
          stroke([[x,y],[x+1,78-i*.36]],2.5,lineColor,.1)
          if (i !== 3) paint([[x-4,y],[x+4,y],[x+4,56],[x-3,56]],lineColor,0)
        }
      },
      speaker() {
        paint([[18,9],[79,8],[82,90],[20,91]],fill,5)
        paint(loop(49,29,10.5),accent,4)
        paint(loop(50,62,20.5,21),paper,4.8)
        spot(50,62,10.8,ink)
        stroke([[34,62],[36,54,41,52]],2.3)
      },
      note() {
        paint([[31,61],[32,26],[82,12],[82,63],[81,76,53,85,50,71],
          [47,58,64,55,72,56],[72,32],[41,41],[41,74],
          [40,90,9,97,9,81],[9,70,21,62,31,65]],fill,5.3)
        stroke([[16,81],[21,74,26,74]],2.7,paper)
      },
      wave() {
        stroke([[6,53],[20,52],[27,28],[34,71],[44,13],[53,88],[64,29],[71,66],[79,44],[83,54],[94,53]],7,fill === 'dots' || fill === paper ? ink : fill,.59)
      },
      phones() {
        stroke([[13,61],[1,1,92,-8,87,58]],9.4,ink,.07)
        stroke([[19,53],[14,14,79,8,80,54]],3)
        paint([[10,52],[22,49],[35,80],[21,86],[6,76,10,52]],fill,4.9)
        paint([[77,47],[91,54],[94,77,80,84],[66,78]],fill,4.9)
        stroke([[24,48],[38,81]],7.4,ink,.1)
        stroke([[76,47],[63,79]],7.2,ink,.1)
      },
      pick() {
        paint([[15,25],[29,2,76,9,85,24],[95,41,63,90,48,90],
          [31,89,5,45,15,25]],fill,5.4)
        stroke([[27,38],[26,28,47,24]],4.5,lineColor,.47)
        spot(51,46,6,lineColor)
      }
    }
    const name = Object.hasOwn(symbols,spec.icon) ? spec.icon : 'wave'
    symbols[name]()
    return canvas
  }
  function safeImage(input) {
    if (typeof input !== 'string' || !input.trim()) return ''
    if (/^data:image\/(?:png|webp|jpeg|avif);base64,[A-Za-z0-9+/]+=*$/i.test(input)) return input
    try {
      const url = new URL(input, doc.baseURI)
      if (/^(https?|blob):$/.test(url.protocol) || (url.protocol === 'file:' && doc.location.protocol === 'file:')) return url.href
    } catch {}
    return ''
  }
  function symbol(spec, i) {
    const button = i >= 0 && interactive
    const node = make(host, button ? 'button' : 'div', 'is-mark')
    const tilt = num(spec.tilt,0,-3600,3600)
    node.style.setProperty('--is-tilt', tilt + 'deg')
    node.setAttribute('aria-label', spec.title || spec.icon || options.label || 'Symbol')
    if (!button) node.setAttribute('role','img')
    const canvas = drawIcon(node, spec, i + 2)
    const output = make(node,'canvas','')
    output.setAttribute('aria-hidden','true')
    const mark = {node, spec, tilt, canvas, output, image:null, x:0, y:0, width:100}
    const src = safeImage(spec.image)
    if (src) {
      const image = make(node, 'img', '')
      image.alt = ''
      image.draggable = false
      image.hidden = true
      listen(image,'load',() => {
        mark.image = image
        image.hidden = false
        output.hidden = true
        layout()
      })
      listen(image,'error',() => image.remove())
      image.src = src
    }
    if (button) {
      node.type = 'button'
      node.setAttribute('aria-pressed','false')
      listen(node,'pointerenter',e => { if (e.pointerType === 'mouse') highlight(i) })
      listen(node,'pointerleave',e => { if (e.pointerType === 'mouse') highlight(selected) })
      listen(node,'focus',() => { if (node.matches(':focus-visible')) highlight(i) })
      listen(node,'blur',() => highlight(selected))
      listen(node,'click',() => select(selected === i ? null : i))
      listen(node,'keydown',e => {
        const to = { ArrowRight:i+1, ArrowDown:i+1, ArrowUp:i-1, ArrowLeft:i-1, Home:0, End:count-1 }[e.key]
        if (typeof to !== 'number' || e.ctrlKey || e.metaKey || e.altKey) return
        e.preventDefault()
        nodes[(to+count)%count].node.focus({preventScroll:true})
      })
    }
    return mark
  }
  const hub = symbol(options.center || {icon:'tape',fill:'paper'},-1)
  const nodes = items.map(symbol)
  if (interactive) listen(host, 'keydown',e => { if (e.key === 'Escape') select(null) })
  function select(index) {
    selected = index
    nodes.forEach((s,i) => s.node.setAttribute('aria-pressed',String(i === index)))
    highlight(index)
    options.onSelect?.(index == null ? null : items[index], index)
  }
  function highlight(index) {
    if (active === index || life.signal.aborted) return
    active = index
    nodes.forEach((s,i) => s.node.classList.toggle('is-selected',i === active))
    win.cancelAnimationFrame(frame)
    if (active == null || !duration || media.matches || doc.hidden) return paint()
    const begin = win.performance.now()
    const tick = now => {
      if (life.signal.aborted) return
      const t = media.matches || doc.hidden ? 1 : clamp((now-begin)/duration,0,1)
      paint(1-(1-t)**2)
      if (t < 1) frame = win.requestAnimationFrame(tick)
    }
    frame = win.requestAnimationFrame(tick)
  }
  // Trim a connector against the actual rotated silhouette. Read only the
  // locally generated masks. Externally supplied images use a configurable inset.
  function contact(mark, angle) {
    if (mark.image) return mark.width * num(mark.spec.contact,.37,0,.68)
    const c = mark.canvas.getContext('2d')
    const n = mark.canvas.width
    const a = angle - mark.tilt*Math.PI/180
    const dx = Math.cos(a), dy = Math.sin(a)
    if (!mark.mask) mark.mask = c.getImageData(0,0,n,n).data
    for (let r=Math.ceil(n*.71); r>0; r--) {
      const x = Math.round(n/2 + r*dx), y = Math.round(n/2 + r*dy)
      if (x>=0 && y>=0 && x<n && y<n && mark.mask[(y*n+x)*4+3]>100) return r/n*mark.width
    }
    return mark.width*.2
  }
  function paint(progress = 1) {
    if (!size) return
    const {w,h,cx,cy,scale} = size
    pen.setTransform(links.width/w,0,0,links.height/h,0,0)
    pen.clearRect(0,0,w,h)
    pen.translate(cx,cy)
    pen.scale(scale,scale)
    nodes.forEach((mark,i) => {
      const {path} = mark
      if (active !== i || progress < 1) brush(pen,path,5.4*weight,ink,i*2,.65)
      if (active === i) {
        const draw = progress < 1 ? path.slice(0, Math.ceil(path.length * progress)) : path
        brush(pen,draw,6.1*weight,accent,i*2,.52)
      }
    })
  }
  function layout() {
    const w=host.clientWidth, h=host.clientHeight
    if (!w || !h || life.signal.aborted) return
    const aspect = num(options.aspect,1.13,.64,1.64)
    const span = 182 * num(options.spread,1,.75,1.65)
    const start = num(options.angle,-90,-3600,3600) * Math.PI/180
    const margin = Math.min(w,h) * num(options.margin,.074,.02,.28)
    const ratio = Math.min(2.5, win.devicePixelRatio || 1, 8192 / Math.max(w,h))
    links.width = Math.max(1,Math.round(w*ratio))
    links.height = Math.max(1,Math.round(h*ratio))
    for (let i=0; i<count; i++) {
      const n = nodes[i]
      const angle = start + (i + num(n.spec.shift,0,-.3,.3))*turn/count
      const r = span * num(n.spec.reach,1,.78,1.38)
      n.x = r * Math.cos(angle) * aspect
      n.y = r * Math.sin(angle)
      n.distance = Math.hypot(n.x,n.y)
    }
    const nearest = nodes.reduce((d,n) => Math.min(d,n.distance), Infinity)
    hub.width = Math.min(100*num(hub.spec.scale,1.22,.55,2), nearest*.93)
    let x1=-hub.width/2, y1=x1, x2=-x1, y2=-x1
    for (let i=0; i<count; i++) {
      const n = nodes[i]
      const gap = nodes.reduce((d,m) => m === n ? d : Math.min(d,Math.hypot(n.x-m.x,n.y-m.y)),Infinity)
      n.width = Math.min(100*num(n.spec.scale,1,.48,1.68),gap*.95,n.distance*.72)
      const r = n.width*.5
      x1 = Math.min(x1,n.x-r)
      x2 = Math.max(x2,n.x+r)
      y1 = Math.min(y1,n.y-r)
      y2 = Math.max(y2,n.y+r)
      const direction = Math.atan2(n.y,n.x)
      const begin = Math.max(hub.width*.44, contact(hub,direction)+12)
      const stop = n.distance - contact(n,direction+Math.PI) + 2
      const dx = n.x/n.distance, dy = n.y/n.distance
      const skew = Math.sin(i*12.3+.9)*3*rough
      const mid = (begin+stop)*.5
      n.path = sample([[dx*begin,dy*begin],
        [dx*mid-skew*dy,dy*mid+skew*dx,dx*stop,dy*stop]])
    }
    const scale = Math.min((w-margin*2)/(x2-x1),(h-margin*2)/(y2-y1))
    const cx = w/2 - (x1+x2)*scale/2, cy = h/2 - (y1+y2)*scale/2
    for (const mark of [hub,...nodes]) {
      const side = Math.max(1,Math.min(320,Math.ceil(mark.width*scale*ratio*1.35)))
      if (!mark.image && (mark.output.width !== side || mark.output.height !== side)) {
        mark.output.width = mark.output.height = side
        const thumb = mark.output.getContext('2d')
        thumb.imageSmoothingEnabled = true
        thumb.imageSmoothingQuality = 'high'
        thumb.drawImage(mark.canvas,0,0,side,side)
      }
      Object.assign(mark.node.style,{
        width: mark.width*scale+'px', height: mark.width*scale+'px',
        left:cx + mark.x*scale+'px', top:cy + mark.y*scale+'px'
      })
    }
    size = {w,h,cx,cy,scale}
    paint()
  }
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  layout()
  return () => {
    life.abort()
    observer.disconnect()
    win.cancelAnimationFrame(frame)
    host.remove()
  }
}
