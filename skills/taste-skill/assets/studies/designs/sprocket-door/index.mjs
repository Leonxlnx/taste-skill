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
  const stage = make('div', 'sprocket-door', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 2290) || 0)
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
  const stock = options.stock || '#081820'
  const light = options.light || '#c9f9ee'
  stage.style.setProperty('--paper',stock)
  stage.style.setProperty('--light',light)
  stage.style.setProperty('--ink', options.ink || '#fffeec')
  const cover = make('div','fill cover',stage)
  picture(cover,options.cover)
  const opening = make('div','opening',cover)
  make('h2','heading',opening,options.heading)
  const enter = make('button','enter',opening,options.action || options.title)
  const inside = make('div','fill inside',stage)
  picture(inside,options.inside)
  const note = make('div','note',inside)
  make('h2','heading',note,options.title)
  if (options.description) make('p','copy',note,options.description)
  const back = make('button','return',note,options.back || options.heading || 'Back')
  const doors = make('div','fill doors',stage)
  const shutters = ['left','right'].map(name => {
    const half = make('div','door ' + name,doors)
    picture(half,options.doorImage)
    return half
  })
  const film = make('canvas','fill film',stage)
  const pen = film.getContext('2d')
  doors.setAttribute('aria-hidden','true')
  film.setAttribute('aria-hidden','true')
  listen(enter,'click',() => go(1-target))
  listen(back,'click',() => go(1-target))
  listen(stage,'keydown',e => { if (e.key === 'Escape') go(0) })

  // Project the evenly spaced perforations along a gently curved moving baseline.
  function project(p) {
    if (!pen) return
    const w=stage.clientWidth, h=stage.clientHeight
    if (film.width!==w || film.height!==h) { film.width=w; film.height=h }
    pen.clearRect(0,0,w,h)
    const advance = ease(p/.31)
    const approach = Math.pow(advance,2.4)
    const slit = ease((p-.27)/.19)
    const span = Math.max(w,h)
    const pitch = Math.max(19,w*.032) + approach*span*.75
    const width = pitch*.42*(1-slit)+span*.008*slit
    const height = pitch*.75 + approach*span*.72
    const depth = pitch*1.65 + span*.35*approach
    const skew = -.11 + .11*slit
    const top = h*(.76-.26*advance)
    const wave = x => top + (1-advance)*h*.036*Math.sin(x*5/Math.max(1,w)) + x*skew
    const count = Math.ceil(w/pitch)+1
    pen.save()
    pen.translate(w/2,0)
    pen.beginPath()
    for (let i=-count; i<=count; i++) pen.lineTo(pitch*i,wave(pitch*i)-depth/2)
    for (let i=count; i>=-count; i--) pen.lineTo(pitch*i,wave(pitch*i)+depth/2)
    pen.closePath()
    pen.fillStyle=stock
    pen.fill()
    pen.fillStyle=light
    pen.shadowColor=light
    pen.shadowBlur=Math.min(24,pitch*.2)
    const shift = (1-advance)*pitch*2
    for (let i=-count-3; i<=count; i++) {
      const x = i*pitch+shift
      pen.save()
      pen.translate(x,wave(x))
      pen.rotate(Math.atan((wave(x+1)-wave(x-1))/2))
      pen.beginPath()
      pen.roundRect(-width/2,-height/2,width,height,Math.min(width,height)*.13)
      pen.fill()
      pen.restore()
    }
    pen.restore()
  }
  let side = false
  function draw(p) {
    const next = p >= .455
    const focused = stage.contains(doc.activeElement)
    inside.hidden = !next
    cover.hidden = next
    if (side!==next && focused) (next ? back : enter).focus({preventScroll:true})
    side = next
    opening.style.transform = 'translateY(' + (-135*ease(p/.18)) + '%)'
    opening.style.opacity = String(1-ease(p/.165))
    film.hidden = p>=.47
    if (!film.hidden) project(p)
    doors.hidden = p<.45 || p>=1
    if (doors.hidden) return
    const open = ease((p-.6)/.4)
    const lightLevel = .12+.72*ease((p-.45)/.2)
    shutters.forEach((element,i) => {
      element.style.transform = 'rotateY(' + ((i ? 1 : -1)*open*95) + 'deg)'
      element.firstElementChild.style.opacity = String(lightLevel)
    })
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
