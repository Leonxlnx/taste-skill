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
  const stage = make('div', 'carriage-window', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 1760) || 0)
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
  stage.style.setProperty('--paper', options.paper || '#ce9643')
  stage.style.setProperty('--ink', options.ink || '#312315')
  stage.style.setProperty('--light', options.light || '#fff4d8')
  const travel = make('button','travel',stage)
  const street = picture(travel,options.outside)
  const view = make('span','fill view',travel)
  const seat = picture(view,options.inside)
  const mark = make('span','mark',travel)
  const opening = options.opening || {}
  const fraction = (n,fallback) => Math.min(.98,Math.max(.02,Number.isFinite(n) ? n : fallback))
  const x = fraction(opening.x,.5), y = fraction(opening.y,.5)
  const portW = fraction(opening.width,.16), portH = fraction(opening.height,.22)
  // Matching the crop to the passage centre places that particular pixel
  // at x% and y% of the viewport, regardless of cover's scale factor.
  street.style.objectPosition = street.style.transformOrigin = (x*100)+'% '+(y*100)+'%'
  listen(street,'load',() => draw(progress))
  listen(travel,'click',() => go(1-target))
  listen(travel,'keydown',e => { if (e.key==='Escape') go(0) })
  function draw(p) {
    const w=travel.clientWidth, h=travel.clientHeight
    const a=street.naturalWidth/Math.max(1,street.naturalHeight) || 1.5
    const glassW = Math.max(w,h*a)*portW
    const glassH = Math.max(h,w/a)*portH
    const zoom = ease((p-.025)/.92)
    const end = Math.max(w/Math.max(1,glassW),h/Math.max(1,glassH),1)*1.12
    const scale = Math.exp(Math.log(end)*zoom)
    const approach = ease(p/.76)
    const cx = w*(x+(.5-x)*approach), cy = h*(y+(.5-y)*approach)
    const rx = glassW/2*scale, ry = glassH/2*scale
    street.style.transform = 'translate('+(cx-w*x)+'px,'+(cy-h*y)+'px) scale('+scale+')'
    const values = [cy-ry,w-cx-rx,h-cy-ry,cx-rx]
    const radius = Math.max(0,Math.min(rx,ry)*.18*(1-zoom))
    view.style.clipPath = p===1 ? 'none' : 'inset('+values.map(value=>value.toFixed(2)+'px').join(' ')+' round '+radius+'px)'
    view.style.opacity = String(ease((p-.18)/.21))
    seat.style.transform = 'scale('+(1.28-.28*zoom)+')'
    mark.hidden = p>.14 && p<.85
    mark.textContent = p<.5 ? (options.enterLabel || 'Enter') : '×'
    mark.style.left = (p<.5 ? cx : w/2)+'px'
    mark.style.top = (p<.5 ? cy : Math.max(32,h*.079))+'px'
    mark.style.opacity = String(1-ease(p/.14)+ease((p-.85)/.15))
    travel.setAttribute('aria-label',(p<.5 ? options.enterLabel : options.exitLabel) || 'Change view')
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
