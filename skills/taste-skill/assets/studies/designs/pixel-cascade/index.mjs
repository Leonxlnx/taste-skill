export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const listeners = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, {signal:listeners.signal})
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  function make(tag, name, parent, text) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  function picture(parent, path, alt = '') {
    const img = make('img', 'photo', parent)
    img.alt = alt
    img.draggable = false
    if (typeof path === 'string' && path.trim()) {
      try {
        const url = new win.URL(path, doc.baseURI)
        if ((url.origin === win.location.origin && ['http:', 'https:', 'file:', 'blob:'].includes(url.protocol)) ||
            /^data:image\/(?:png|webp|jpeg|gif|avif);base64,/i.test(path)) img.src = url.href
      } catch { /* Leave the fallback color in place for invalid paths. */ }
    }
    return img
  }
  const stage = make('div', 'pixel-cascade', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 1450) || 0)
  function tick(now) {
    frame = 0
    const step = reduce.matches || !duration ? 1 : Math.max(0, now - last) / duration
    last = now
    progress = target > progress ? Math.min(target, progress + step) : Math.max(target, progress - step)
    draw(progress)
    if (progress !== target) frame = win.requestAnimationFrame(tick)
  }
  function go(to) {
    target = to
    if (frame) win.cancelAnimationFrame(frame)
    last = win.performance.now()
    tick(last)
  }
  const entries = Array.isArray(options.entries) ? options.entries : []
  const paper = options.paper || '#f4e3e3'
  stage.style.setProperty('--paper', paper)
  stage.style.setProperty('--ink', options.ink || '#341432')
  const listing = make('div', 'fill listing', stage)
  const head = make('div', 'head', listing)
  make('h2', 'title', head, options.heading)
  if (options.intro) make('p', 'caption', head, options.intro)
  const grid = make('div', 'plates', listing)
  const detail = make('button', 'fill detail', stage)
  const imageBox = make('span', 'enlargement', detail)
  const foot = make('span', 'foot', detail)
  const heading = make('span', 'title', foot)
  const description = make('span', 'caption', foot)
  make('span', 'back', foot, '← ' + (options.backLabel || options.heading || 'Back'))
  const veil = make('canvas', 'fill veil', stage)
  veil.setAttribute('aria-hidden', 'true')
  const ctx = veil.getContext('2d')
  let selected, originX = .5, originY = .5, stamp = '', cells = [], side = false

  for (const entry of entries) {
    const button = make('button', 'plate', grid)
    picture(make('span', 'crop', button), entry.image)
    make('span', 'label', button, entry.title)
    listen(button, 'click', event => {
      if (target === 1) return go(0)
      const box = stage.getBoundingClientRect()
      const place = button.getBoundingClientRect()
      originX = clamp(((event.detail ? event.clientX : place.left + place.width / 2) - box.left) / Math.max(1, box.width))
      originY = clamp(((event.detail ? event.clientY : place.top + place.height / 2) - box.top) / Math.max(1, box.height))
      stamp = ''
      selected = button
      imageBox.replaceChildren()
      picture(imageBox, entry.image)
      heading.textContent = entry.title
      description.textContent = entry.caption
      go(1)
    })
  }
  listen(detail, 'click', () => go(1 - target))
  listen(stage, 'keydown', e => { if (e.key === 'Escape') go(0) })

  // Store two arrival times per tile. The first is radial and the second is vertical.
  function prepare(width, height) {
    if (stamp === width + ':' + height) return
    stamp = width + ':' + height
    veil.width = width
    veil.height = height
    const unit = Math.max(6, Number(options.cellSize) || 13, Math.ceil(Math.max(width,height) / 160))
    const size = Math.round(Math.max(5, Math.min(unit, width / 48)))
    const reach = Math.hypot(width * Math.max(originX, 1-originX), height * Math.max(originY, 1-originY))
    let seed = 41
    const random = () => (seed = Math.imul(48271,seed) >>> 0) / 4294967296
    cells = []
    for (let y = 0; y < height; y += size) {
      for (let x = 0; x < width; x += size) {
        const d = Math.hypot(x - originX * width, y - originY * height) / reach
        const enter = .01 + .29 * d + .096 * random()
        const exit = .48 + .32 * y / height + .17 * random()
        cells.push({x,y,size,enter,exit,line:random() < .61})
      }
    }
  }
  function draw(p) {
    const show = p >= .455
    const hadFocus = stage.contains(doc.activeElement)
    listing.hidden = show
    detail.hidden = !show
    if (show !== side && hadFocus) (show ? detail : selected)?.focus({preventScroll:true})
    side = show
    veil.hidden = p === 0 || p === 1
    if (!ctx || veil.hidden) return
    prepare(Math.max(1, stage.clientWidth), Math.max(1, stage.clientHeight))
    ctx.clearRect(0,0,veil.width,veil.height)
    ctx.fillStyle = paper
    ctx.strokeStyle = options.trace || '#9c1c50'
    ctx.lineWidth = 1.4
    for (const cell of cells) {
      const {x,y,size,enter,exit,line} = cell
      if (p < enter || p > exit) continue
      ctx.fillRect(x,y,size,size)
      if (line && (p < enter + .055 || p > exit - .043)) {
        ctx.strokeRect(x+1.5,y+1.5,size-3,size-3)
      }
    }
  }
  const resize = new win.ResizeObserver(() => draw(progress))
  resize.observe(stage)
  draw(progress)
  return () => {
    listeners.abort()
    resize.disconnect()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
