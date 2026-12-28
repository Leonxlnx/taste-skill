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
  const stage = make('div', 'split-horizon', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 2.8))) * 100 + '%'
  const scene = make('div', 'scene', track)
  stage.style.setProperty('--ink', options.ink || '#211e1a')
  stage.style.setProperty('--paper', options.paper || '#f4ede2')
  stage.style.setProperty('--arm', options.arm || '#9e4a20')
  const plates = Array.isArray(options.plates) && options.plates.length ? options.plates : [options.before]
  const cover = make('div','fill cover',scene)
  picture(cover,options.before)
  const detail = make('div','inset',scene)
  picture(detail,plates[0])
  const reel = make('div','fill reel',scene)
  reel.setAttribute('aria-hidden','true')
  const shots = Array.from({length:28},(_,index) => {
    const strip = make('div','sliver',reel)
    picture(strip,plates[index%plates.length])
    return strip
  })
  const arrival = make('div','fill arrival',scene)
  picture(arrival, options.after)
  const statement = make('p','statement',scene,options.statement)
  const bar = make('div','fill bar',scene)
  const left = make('div','arm left',bar)
  const right = make('div','arm right',bar)
  const title = make('h2','index',bar,options.heading)
  const one = make('span','label',left,options.left)
  const two = make('span','label',right,options.right)
  function draw(scroll) {
    const p = reduce.matches ? (scroll<.26 ? 0 : scroll<.69 ? .395 : 1) : scroll
    const hide = ease(p/.25)
    const expand = ease((p-.06)/.28)
    const collapse = ease((p-.39)/.27)
    const split = ease((p-.49)/.29)
    const open = ease((p-.64)/.31)
    cover.style.opacity = String((1-.9*hide)*(1-ease((p-.69)/.13)))
    cover.style.transform = 'scale('+(1+.34*hide)+')'
    detail.style.transform = 'translate(-50%,-50%) scaleY(' + (1-hide) + ')'
    const radius = Math.min(scene.clientWidth*.325,scene.clientHeight*.255)
    shots.forEach((card,i) => {
      const angle = 360*i/shots.length + p*240
      const show = ease((p-.035-i*.003)/.146) * (1-ease((p-.562-i*.0037)/.127))
      const face = .14 + .47 * Math.abs(Math.sin(i*1.1 + p*7)) * (1-collapse)
      card.style.transform = 'translate(-50%,-50%) rotate('+angle+'deg) translateY('+
         (-radius*(.54+.46*expand+.39*collapse))+'px) scale('+face*show+','+show+')'
    })
    one.style.opacity = two.style.opacity = String(1-hide)
    const pinch = ease((p-.34)/.16)
    title.style.transform = 'translate(-50%,-50%) scaleX('+(1-pinch)+')'
    title.style.opacity = String(hide*(1-pinch))
    const turn = 8 * Math.sin(split*Math.PI) * (1-open)
    const reach = 42 + 8*pinch - 9*Math.sin(split*Math.PI) + open*59
    const separation = 10*split + 47*open
    left.style.width = right.style.width = reach+'%'
    left.style.top = (50-separation)+'%'
    right.style.top = (50+separation)+'%'
    left.style.transform = 'translateY(-50%) rotate('+turn+'deg)'
    right.style.transform = 'translateY(-50%) rotate('+turn+'deg)'
    statement.style.transform = 'translateY(' + ((1-ease((p-.64)/.29))*91) + 'cqh)'
    const enter = ease((p-.805)/.195)
    arrival.style.clipPath = 'ellipse('+(104*enter)+'% '+(105*enter)+'% at 50% 100%)'
    statement.style.color = p>.91 ? 'var(--paper)' : 'var(--ink)'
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
