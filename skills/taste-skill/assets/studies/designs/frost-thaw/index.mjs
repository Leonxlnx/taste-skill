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
  const stage = make('div', 'frost-thaw', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 2.6))) * 100 + '%'
  const scene = make('div', 'scene', track)
  stage.style.setProperty('--ink', options.ink || '#fffbef')
  stage.style.setProperty('--shade', options.shade || '#152936')
  stage.style.setProperty('--warmth', options.warmth || '#f8a05b')
  const before = make('div','fill landscape',scene)
  picture(before, options.before)
  const after = make('div','fill landscape',scene)
  picture(after,options.after)
  const ice = make('div','fill ice',scene)
  const icePhoto = picture(ice,options.crystals)
  const sun = make('div','fill amber',ice)
  const mist = make('div','fill mist',scene)
  const words = make('div','fill words',scene)
  const start = make('h2','place',words,options.heading)
  const verse = make('div','verse',words,options.firstLine)
  const next = make('div','verse',words,options.secondLine || options.firstLine)
  const end = make('h2','place',words,options.ending)
  const text = [start,verse,next,end]

  function draw(scroll) {
    const p = reduce.matches ? [0,.34,.52,1][Math.min(3,Math.floor(scroll*4))] : scroll
    const freeze = ease((p-.025)/.29)
    const thaw = ease((p-.49)/.50)
    const coat = freeze * (1-thaw)
    const warmth = ease((p-.32)/.43)
    // Keep the new horizon behind the crystals until the glass clears.
    after.hidden = p < .41
    before.hidden = p >= .41
    ice.hidden = coat === 0
    const radius = 101 - 140 * coat
    const centerY = 44 + 9 * warmth
    ice.style.maskImage = 'radial-gradient(ellipse farthest-corner at 47% ' + centerY + '%, transparent ' + radius + '%, #000 ' + (radius+32) + '%)'
    icePhoto.style.transform = 'scale(' + (1.1 + (1-coat)*.18) + ')'
    sun.style.opacity = String(.78 * warmth)
    mist.style.opacity = String(Math.min(1,3*coat))
    const levels = [
      1-ease(p/.2),
      ease((p-.16)/.1) * (1-ease((p-.38)/.08)),
      ease((p-.45)/.09) * (1-ease((p-.59)/.13)),
      ease((p-.80)/.18)
    ]
    text.forEach((element,i) => {
      element.style.opacity = String(levels[i])
      element.setAttribute('aria-hidden', String(levels[i] < .45))
    })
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
