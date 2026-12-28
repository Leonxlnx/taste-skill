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
  const stage = make('div', 'light-threshold', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 2450) || 0)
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
  stage.style.setProperty('--ink', options.ink || '#fffae9')
  stage.style.setProperty('--light', options.light || '#ffefca')
  stage.style.setProperty('--paper', options.dark || '#221721')
  const film = make('div','fill film',stage)
  const before = picture(film,options.before)
  const after = picture(film,options.after)
  const flare = make('div','fill flare',film)
  const grain = make('canvas','fill emulsion',film)
  const print = make('div','fill print',stage)
  const heading = make('h2','heading',print,options.heading)
  const expose = make('button','expose',print)
  const icon = make('span','symbol',expose,'→')
  icon.setAttribute('aria-hidden','true')
  const pen = grain.getContext('2d')
  grain.setAttribute('aria-hidden','true')
  // Seed the emulsion once. It passes through the same contrast curve as the photograph.
  if (pen) {
    grain.width = 700
    grain.height = 485
    const noise = pen.createImageData(grain.width,grain.height)
    let seed = 3961
    for (let n=0; n<noise.data.length; n+=4) {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0
      const value = seed >>> 24
      noise.data[n] = noise.data[n+1] = noise.data[n+2] = value
      noise.data[n+3] = 255
    }
    pen.putImageData(noise,0,0)
  }
  listen(expose,'click',() => go(1-target))
  listen(expose,'keydown',e => { if (e.key === 'Escape') go(0) })
  function draw(p) {
    const next = p >= .425
    const zoom = ease(p/.35), appear = ease((p-.73)/.27)
    const develop = ease((p-.425)/.36)
    const process = ease((p-.23)/.17) * (1-appear)
    const exposure = next ? .48 + .34*develop + .18*appear : 1 + .26*zoom
    const inversion = next ? (1-ease((p-.425)/.13)) : 0
    const blur = next ? 0 : 13 * ease((p-.12)/.28)
    before.hidden = next
    after.hidden = !next
    film.style.transform = 'scale('+(next ? 1+.17*(1-appear) : 1+.62*zoom)+')'
    // The added light pushes highlights through a steep monochrome threshold first.
    film.style.filter = p===0 || p===1 ? 'none' :
      'blur('+blur+'px) grayscale('+process+') brightness('+exposure+') contrast('+(1+process*11)+') invert('+inversion+')'
    flare.style.opacity = String(next ? .42*(1-appear) : ease((p-.02)/.29))
    flare.style.transform = 'scale('+(next ? .45+develop*.89 : .6+zoom*1.55)+')'
    grain.style.opacity = String(.34*process)
    const show = 1-ease(p/.16) + ease((p-.83)/.17)
    heading.style.opacity = String(show)
    heading.textContent = next ? options.ending : options.heading
    icon.textContent = next ? '←' : '→'
    expose.style.setProperty('--turn',p*360+'deg')
    expose.style.opacity = String(.55+.45*show)
    expose.setAttribute('aria-label',(next ? options.back || options.heading : options.action) || 'Change image')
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
