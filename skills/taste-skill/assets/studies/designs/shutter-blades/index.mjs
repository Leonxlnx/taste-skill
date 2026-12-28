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
  const stage = make('div', 'shutter-blades', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 890) || 0)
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
  stage.style.setProperty('--paper', options.paper || '#172e31')
  stage.style.setProperty('--ink', options.ink || '#f9f4e3')
  const cover = make('div', 'fill cover', stage)
  const pictureLayer = make('div', 'fill', cover)
  picture(pictureLayer, options.cover)
  const title = make('div', 'title', cover)
  if (options.lead) make('div', 'lead', title, options.lead)
  make('h2', 'heading', title, options.heading)
  const enter = make('button', 'action', title, options.action || options.title)
  const inside = make('div', 'fill spread', stage)
  const exit = make('button', 'action', inside, '← ' + (options.back || options.heading || 'Back'))
  make('h2', 'heading', inside, options.title)
  const strip = make('div', 'strip', inside)
  function plate(src, caption) {
    const figure = make('figure', 'plate', strip)
    picture(figure, src, caption)
    if (caption) make('figcaption', '', figure, caption)
  }
  plate(options.leftImage, options.leftCaption)
  plate(options.rightImage, options.rightCaption)
  const canvas = make('canvas', 'fill shutter', stage)
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  listen(enter, 'click', () => go(1 - target))
  listen(exit, 'click', () => go(1 - target))
  listen(stage, 'keydown', e => { if (e.key === 'Escape') go(0) })

  let side = false
  function draw(p) {
    const next = p >= .5
    const focused = stage.contains(doc.activeElement)
    inside.hidden = !next
    cover.hidden = next
    if (side !== next && focused) (next ? exit : enter).focus({preventScroll:true})
    side = next
    canvas.hidden = p === 0 || p === 1
    if (!ctx || canvas.hidden) return
    const w = stage.clientWidth, h = stage.clientHeight
    const dpr = Math.min(2,win.devicePixelRatio || 1)
    if (canvas.width !== Math.round(w*dpr)) canvas.width = Math.round(w*dpr)
    if (canvas.height !== Math.round(h*dpr)) canvas.height = Math.round(h*dpr)
    ctx.setTransform(dpr,0,0,dpr,w*dpr/2,h*dpr/2)
    ctx.clearRect(-w/2,-h/2,w,h)
    const span = Math.hypot(w,h)
    const closed = ease(Math.min(p,1-p) / .446)
    const radius = (1-closed) * span * .57
    const angle = Math.PI * 2 / 7
    const first = -.25 + .83 * ease(p)
    // Each seam is the continuation of an edge of the rotating heptagon.
    ctx.beginPath()
    ctx.rect(-w/2,-h/2,w,h)
    for (let i = 0; i < 7; i++) {
      const t = first + i*angle
      const x = radius * Math.cos(t), y = radius * Math.sin(t)
      if (!i) ctx.moveTo(x,y)
      else ctx.lineTo(x,y)
    }
    ctx.closePath()
    ctx.fillStyle = options.blade || '#eee6ce'
    ctx.fill('evenodd')
    ctx.strokeStyle = options.seam || '#4a544c'
    ctx.lineWidth = Math.max(1,span/1250)
    ctx.beginPath()
    for (let i = 0; i < 7; i++) {
      const t = first + i*angle
      const dir = t-angle/2+Math.PI/2
      const x = radius * Math.cos(t), y = radius * Math.sin(t)
      ctx.moveTo(x,y)
      ctx.lineTo(x + span*Math.cos(dir), y + span*Math.sin(dir))
    }
    ctx.stroke()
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
