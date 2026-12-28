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
  const stage = make('div', 'card-profile', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 820) || 0)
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
  stage.style.setProperty('--ink', options.ink || '#28251f')
  stage.style.setProperty('--paper', options.paper || '#f4f3ec')
  const listing = make('div','fill listing',stage)
  make('h2','index-heading',listing,options.heading)
  const grid = make('div','grid',listing)
  const wash = make('div','fill wash',stage)
  const article = make('article','article',stage)
  const top = make('div','top',article)
  const heading = make('h2','heading',top)
  const author = make('div','author',top)
  const text = make('p','copy',article)
  const portrait = make('div','portrait',stage)
  const crop = make('div','fill',portrait)
  const caption = make('div','tag',portrait)
  const close = make('button','close',stage,options.closeLabel || 'Close')
  let selected, thumb, photo
  for (const entry of entries) {
    const tile = make('button','tile',grid)
    tile.style.setProperty('--tint',entry.paper || options.paper || '#dad8d1')
    const box = make('span','preview',tile)
    const img = picture(box,entry.image)
    make('span','tag',box,entry.subject)
    make('span','name',tile,entry.title)
    listen(tile,'click',() => {
      selected = tile
      photo = img
      thumb = box
      crop.replaceChildren()
      picture(crop,entry.image,entry.title)
      caption.textContent = entry.subject
      heading.textContent = entry.heading
      author.textContent = entry.author
      text.textContent = entry.body
      article.style.setProperty('--tint',entry.paper || options.paper || '#dad8d1')
      article.scrollTop = 0
      go(1)
      close.hidden = false
      close.focus({preventScroll:true})
    })
  }
  listen(close,'click',() => go(1-target))
  listen(stage,'keydown', e => { if (e.key === 'Escape') go(0) })

  function draw(p) {
    const open = p > 0 || target === 1
    listing.inert = open
    for (const element of [wash,portrait,close,article]) element.hidden = !open
    if (!selected) return
    photo.style.visibility = open ? 'hidden' : ''
    if (!open) {
      selected.focus({preventScroll:true})
      selected = null
      return
    }
    const bounds = stage.getBoundingClientRect()
    const source = thumb.getBoundingClientRect()
    const vertical = bounds.width < bounds.height * .84
    const t = ease(p/.93), slide = ease((p-.14)/.86)
    const w = vertical ? bounds.width : bounds.width*.515
    const h = vertical ? bounds.height*.465 : bounds.height
    const portion = (first, last) => first + (last-first)*t
    portrait.style.left = portion(source.left-bounds.left,0) + 'px'
    portrait.style.top = portion(source.top-bounds.top,0) + 'px'
    portrait.style.width = portion(source.width,w) + 'px'
    portrait.style.height = portion(source.height,h) + 'px'
    article.style.transform = 'translateY(' + 100*(1-slide) + '%)'
    wash.style.opacity = String(ease(p/.85))
    close.style.opacity = String(.25+.75*ease(p/.5))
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
