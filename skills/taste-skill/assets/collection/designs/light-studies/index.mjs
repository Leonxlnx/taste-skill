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
  function url(src) {
    if (typeof src !== 'string' || !src.trim()) return ''
    if (/^data:image\/(?:png|avif|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/i.test(src)) return src
    try {
      const parsed = new URL(src, doc.baseURI)
      if (['https:', 'http:', 'blob:'].includes(parsed.protocol) ||
          (parsed.protocol === 'file:' && doc.location.protocol === 'file:')) return parsed.href
    } catch {}
    return ''
  }
  const host = add(root, 'div', 'light-studies')
  const interactive = options.interactive !== false
  const items = (Array.isArray(options.items) ? options.items : []).filter(Boolean).slice(0, 20)
  const columns = Math.round(num(options.columns, 4, 1, 10))
  const phoneColumns = Math.round(num(options.phoneColumns, 2, 1, 6))
  const gap = num(options.gap, .058, 0, .35)
  const size = num(options.size, .62, .25, 1)
  const align = num(options.align, .5, 0, 1)
  const spacing = num(options.spacing, 1, .45, 1.65)
  const weight = num(options.weight, 1, .5, 2)
  const glow = num(options.glow, .69, 0, 2)
  const grain = num(options.grain, .12, 0, 1)
  const roughness = num(options.roughness, .16, 0, 1)
  const threshold = num(options.threshold, .42, .04, .98)
  const lamp = hex(options.lamp, '#397ffc')
  const hot = hex(options.hot, '#fffdf8')
  const ink = hex(options.outline, '#626c84')
  const surface = hex(options.surface, '#15171c')
  const rim = hex(options.rim, '#424851')
  const set = (key, value) => host.style.setProperty('--ls-' + key, value)
  host.style.backgroundColor = hex(options.background, '#090a0d')
  host.setAttribute('role', interactive ? 'group' : 'img')
  host.setAttribute('aria-label', options.alt || 'Etched symbols')
  set('surface', surface)
  set('rim', rim)
  set('hot', hot)
  set('lamp', lamp)
  set('timing', num(options.duration, 320, 0, 1400) + 'ms')
  set('glow', glow)
  let disposed = false, selected = -1
  const width = 412
  const rgb = color => [1,3,5].map(i => parseInt(color.slice(i, i+2),16))
  const white = rgb(hot), grey = rgb(ink)
  let seed = 391
  const noise = () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return seed / 4294967296 - .5
  }

  // Squared Euclidean distance to the nearest pixel of the requested class.
  // Lower envelopes of parabolas make each row and column a linear pass.
  function transform(mask, target) {
    const n = width, field = new Float32Array(n*n)
    const line = new Float32Array(n), sites = new Int32Array(n)
    const cuts = new Float32Array(n+1), far = n*n*4
    for (let i=0; i<n*n; i++) field[i] = mask[i] === target ? 0 : far
    function sweep(start, stride) {
      for (let q=0; q<n; q++) line[q] = field[start+q*stride]
      let k=0
      sites[0] = 0
      cuts[0] = -Infinity
      cuts[1] = Infinity
      for (let q=1; q<n; q++) {
        let v = sites[k]
        let t = (line[q] - line[v]) / (2*(q-v)) + (q+v)/2
        while (t <= cuts[k]) {
          v = sites[--k]
          t = (line[q] - line[v]) / (2*(q-v)) + (q+v)/2
        }
        sites[++k] = q
        cuts[k] = t
        cuts[k+1] = Infinity
      }
      k = 0
      for (let q=0; q<n; q++) {
        while (cuts[k+1] < q) k++
        const v=sites[k]
        field[start+q*stride] = (q-v)*(q-v)+line[v]
      }
    }
    for (let i=0; i<n; i++) sweep(i*n,1)
    for (let i=0; i<n; i++) sweep(i,n)
    return field
  }
  function trace(canvas, image, item) {
    if (disposed || !image.naturalWidth) return
    const n = width
    canvas.width = canvas.height = n
    const ctx = canvas.getContext('2d',{willReadFrequently:true})
    const pigment = rgb(hex(item.lamp, lamp))
    const offset = n*.082*spacing
    const sourceSize = n * Math.min(.413, .89 - 4.65 * offset/n)
    const k = sourceSize / Math.max(image.naturalWidth, image.naturalHeight)
    const w = image.naturalWidth*k, h = image.naturalHeight*k
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(image,(n-w)/2,(n-h)/2,w,h)
    let pixels
    try { pixels = ctx.getImageData(0,0,n,n) }
    catch { return }
    const p = pixels.data, mask = new Uint8Array(n*n)
    for (let i=0; i<n*n; i++) {
      let coverage = p[i*4+3]/255
      if (item.mask === 'dark' || item.mask === 'light') {
        const value = (p[i*4]*.2126 + p[i*4+1]*.7152 + p[i*4+2]*.0722)/255
        coverage *= item.mask === 'dark' ? 1-value : value
      }
      mask[i] = coverage >= threshold ? 1 : 0
    }
    const exterior = transform(mask,1), interior = transform(mask,0)
    for (let i=0;i<n*n;i++)
      exterior[i] = mask[i] ? .5-Math.sqrt(interior[i]) : Math.sqrt(exterior[i])-.5
    // A small reconstruction filter smooths pixel stair steps in the mask.
    for (let i=2;i<n*n-2;i++)
      interior[i] = (exterior[i-2] + 4*exterior[i-1] + 6*exterior[i] + 4*exterior[i+1] + exterior[i+2])/16
    const stroke = n*.0093*weight
    const sigma = n*.0175
    for (let i=0;i<n*n;i++) {
      const col = i%n, row = Math.floor(i/n)
      const d = row<2 || row>=n-2 ? exterior[i] :
        (interior[i-2*n] + 4*interior[i-n] + 6*interior[i] + 4*interior[i+n] + interior[i+2*n])/16
      const edge = d + noise()*roughness*1.6
      const a = Math.abs(edge), b = Math.abs(edge-offset), c = Math.abs(edge-offset*2)
      const rim = limit(stroke*.85+.72-c,0,1)*.7
      const line = limit(stroke+.72-b,0,1)
      const wire = limit(stroke+.72-a,0,1)
      const inner = Math.exp(-a*a/(sigma*sigma*1.4))*.45*glow
      const outer = Math.exp(-b*b/(sigma*sigma*2.7))*.84*glow
      const fog = Math.exp(-b*b/(sigma*sigma*29))*.245*glow
      const fade = limit(Math.min(col,row,n-1-col,n-1-row)/(n*.09),0,1)
      const fluctuation = 1 + noise()*roughness*.22
      const alpha = limit((rim + line + wire + inner + outer + fog)*fluctuation,0,1)
      const wireWeight = limit(wire + inner,0,1)
      const blueWeight = limit(line + outer + fog,0,1)
      const k = i*4
      for (let channel=0;channel<3;channel++) {
        const light = pigment[channel], frost = white[channel]
        p[k+channel] = (grey[channel]*rim + light*blueWeight + frost*wireWeight) *
          fluctuation / Math.max(.001,alpha) + (line*.13 + inner*.11)*255
      }
      p[k+3] = 255*alpha*fade
    }
    ctx.putImageData(pixels,0,0)
  }
  const grainCanvas = doc.createElement('canvas')
  if (grain > 0) {
    const dim = 187
    grainCanvas.width = grainCanvas.height = dim
    const grainCtx = grainCanvas.getContext('2d')
    const grainPixels = grainCtx.createImageData(dim,dim)
    for (let i=0; i<grainPixels.data.length; i+=4) {
      const grey = Math.round(127 + noise()*201)
      grainPixels.data[i] = grainPixels.data[i+1] = grainPixels.data[i+2] = grey
      grainPixels.data[i+3] = 255
    }
    grainCtx.putImageData(grainPixels,0,0)
    set('noise','url(' + grainCanvas.toDataURL('image/png') + ')')
    set('grain',grain)
  }
  const cells = items.map((item, index) => {
    const panel = add(host, interactive ? 'button' : 'div', 'ls-panel')
    const pool = add(panel, 'div', 'ls-pool')
    const canvas = add(pool, 'canvas', 'ls-mark')
    const src = url(item.src)
    canvas.setAttribute('aria-hidden','true')
    panel.style.setProperty('--ls-light', hex(item.lamp,lamp))
    canvas.style.transform = 'rotate(' + num(item.angle,0,-360,360) + 'deg)'
    if (src) {
      const image = new win.Image()
      image.decoding = 'async'
      image.src = src
      image.decode().then(() => trace(canvas,image,item), () => {})
    }
    if (interactive) {
      panel.type = 'button'
      panel.setAttribute('aria-label',item.label || 'Symbol ' + (index+1))
      panel.setAttribute('aria-pressed','false')
      listen(panel,'click',() => select(selected === index ? -1 : index))
    }
    return {panel, pool, canvas, item}
  })
  function select(index) {
    selected = index
    for (const [i,{panel}] of cells.entries()) panel.setAttribute('aria-pressed',String(i===index))
    host.classList.toggle('ls-chosen',selected !== -1)
    if (typeof options.onSelect === 'function') options.onSelect(items[index] || null,index)
  }
  if (interactive) listen(host,'keydown',event => {
    if (event.key === 'Escape' && selected !== -1) select(-1)
  })
  function layout() {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h || disposed || !cells.length) return
    const across = Math.min(cells.length,w < 610 ? phoneColumns : columns)
    const rows = Math.ceil(cells.length/across)
    const dim = Math.min(w/across,h/rows)
    const gutter = dim*gap
    host.style.gridTemplateColumns='repeat('+across+', minmax(0, 1fr))'
    host.style.gridTemplateRows='repeat('+rows+', minmax(0, 1fr))'
    host.style.gap = host.style.padding = gutter + 'px'
    const panelWidth = (w-(across+1)*gutter)/across
    const panelHeight = (h-(rows+1)*gutter)/rows
    const side = Math.min(panelWidth,panelHeight)
    set('bend',Math.min(7,side*.025) + 'px')
    for (const {pool,item} of cells) {
      const d = side * size * 1.39 * num(item.scale,1,.4,1.48)
      const x = Math.min(d/2,panelWidth/2)
      pool.style.width = pool.style.height = d+'px'
      pool.style.left = x + (panelWidth-2*x)*align + 'px'
    }
  }
  const observer = new win.ResizeObserver(layout)
  observer.observe(host, { box: 'border-box' })
  layout()
  return () => {
    disposed = true
    observer.disconnect()
    events.abort()
    for (const {canvas} of cells) canvas.width = 1
    host.remove()
  }
}
