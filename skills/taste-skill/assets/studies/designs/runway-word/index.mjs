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
  const stage = make('div', 'runway-word', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 2.45))) * 100 + '%'
  const scene = make('div', 'scene', track)
  stage.style.setProperty('--ink', options.ink || '#17313a')
  stage.style.setProperty('--paper', options.paper || '#d3e755')
  stage.style.setProperty('--horizon', options.horizon || '#13292d')
  const road = make('div','runway',scene)
  const intro = make('div','intro',road)
  make('div','lead',intro,options.lead)
  if (options.note) make('div','note',intro,options.note)
  const letters = make('h2','word',road,options.heading)
  const bend = make('div','bend',road)
  const plate = make('div','plate',road)
  picture(plate,options.photo)
  if(options.portrait) {
    plate.classList.add('alternate')
    picture(plate,options.portrait)
  }
  const sign = make('div','sign',scene)
  const marker = make('div','marker',sign,options.marker)
  make('div','caption',sign,options.caption)
  const depth = 14
  marker.style.textShadow = Array.from({length:depth},(_,i) =>
    (i+1)*.067+'cqw '+(i+1)*.053+'cqw 0 var(--ink)').join(',')
  listen(doc.fonts,'loadingdone',queue)
  function draw(scroll) {
    const p = reduce.matches ? (scroll<.48 ? 0 : 1) : scroll
    const width = scene.clientWidth, height = scene.clientHeight
    const tilt = ease((p-.04)/.39)
    const drop = ease((p-.215)/.27)
    const rise = ease((p-.44)/.56)
    // Keep the near edge in place. The projected width at the horizon
    // is about one quarter of the near width on a landscape viewport.
    const short = width < height
    const vanishingWidth = short ? .47 : .245
    const angle = Math.atan((1-vanishingWidth)*1.14) * tilt
    road.style.transform = 'perspective('+Math.max(1,height*1.14)+'px) rotateX('+angle+'rad)'
    const sx = width*.76 / Math.max(1,letters.offsetWidth)
    const sy = height*(short ? .45 : .65) / 72
    letters.style.transform = 'translate(-50%,'+(drop*.27*height)+'px) scale('+sx+','+sy+')'
    letters.style.opacity = String(1-drop)
    intro.style.opacity = String(1-ease(p/.25))
    bend.style.transform = 'translateY('+ease(p/.23)*68+'%)'
    plate.style.transform = 'translate(-50%,'+(124-132*rise)+'%)'
    const enter = ease((p-.32)/.34)
    sign.style.transform = 'translate(-50%,'+((1-enter)*85-18*rise)+'cqh)'
    sign.style.opacity = String(enter)
    marker.style.transform = 'perspective(65cqw) rotateY('+((1-rise)*-48)+'deg) rotateZ('+((1-rise)*24)+'deg)'
    sign.lastElementChild.style.opacity = String(ease((p-.72)/.25))
  }
  let frame = 0
  function redraw() {
    frame = 0
    const p = clamp(reader.scrollTop / Math.max(1,reader.scrollHeight - reader.clientHeight))
    draw(p)
  }
  function queue() {
    if (!frame) frame = win.requestAnimationFrame(redraw)
  }
  listen(reader, 'scroll', queue)
  listen(reduce, 'change', queue)
  const resize = new win.ResizeObserver(queue)
  resize.observe(stage)
  draw(0)
  return () => {
    resize.disconnect()
    listeners.abort()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
