export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
  const el = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const button = (cls, parent, label, caption) => {
    const node = el('button', cls, parent, caption)
    node.type = 'button'
    if (label) node.setAttribute('aria-label', label)
    return node
  }
  const image = (cls, parent, source, alt = '') => {
    const node = el('img', cls, parent)
    node.alt = alt
    node.draggable = false
    if (typeof source !== 'string' || !source.trim()) return node
    try {
      const url = new URL(source, doc.baseURI)
      if ((['http:', 'https:', 'blob:'].includes(url.protocol) && !url.username && !url.password) ||
        /^data:image\/(?:png|webp|avif|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(source)) node.src = url.href
    } catch {}
    return node
  }
  const shell = el('div', 'panorama-box', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#3c2426')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#fffdf0')
  shell.style.setProperty('--stage', win.CSS.supports('color', options.stage || '') ? options.stage : '#00625f')
  shell.style.setProperty('--band', win.CSS.supports('color', options.band || '') ? options.band : '#e64d32')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 910
  shell.style.setProperty('--duration', duration + 'ms')
  const viewport = el('div','viewport',shell)
  viewport.tabIndex = 0
  viewport.setAttribute('role','region')
  viewport.setAttribute('aria-label',options.description || 'Scroll to open the box')
  const track = el('div','track',viewport)
  const pin = el('div','pin',track)
  const wash = el('div','wash',pin)
  const scene = button('box',pin,'Open box')
  const insert = el('span','insert',scene)
  image('',insert,options.inside,options.insideTitle)
  const title = el('div','title',pin)
  const byline = el('p','',title)
  const headline = el('h2','',title)
  const halves = ['left','right'].map(side => {
    const half = el('span','half ' + side,scene)
    image('print',half,options.panorama,options.panoramaTitle)
    return half
  })
  const sleeve = el('span','sleeve',scene)
  const wrapper = el('span','wrapper',sleeve)
  image('',wrapper,options.cover,options.coverTitle)
  const label = el('span','label',sleeve)
  el('span','kind',label,options.series)
  el('span','name',label,options.coverTitle)
  const edges = ['before','after'].map(side => {
    const edge = el('span','edge ' + side,pin)
    image('',edge,options.cover)
    return edge
  })
  let frame
  function update() {
    const t = clamp(viewport.scrollTop / Math.max(1,viewport.scrollHeight - viewport.clientHeight),0,1)
    const stage = (a,b) => {
      if (reduce.matches) return +(t > (a+b)/2)
      const n = clamp((t-a)/(b-a),0,1)
      return n*n*(3-2*n)
    }
    const slide = stage(0,.24)
    const lift = stage(.16,.54)
    const split = stage(.52,.98)
    const mobile = pin.clientWidth < pin.clientHeight
    const scale = mobile ? 1 - split*.28 : 1 - split*.16
    const angle = -8 + slide*2 + split*6
    wash.style.clipPath = 'circle(' + slide*90 + '% at 50% 50%)'
    scene.style.transform = 'translate(-50%,-50%) rotate(' + angle + 'deg) scale(' + scale + ')'
    for (let i=0; i<2; i++) {
      const dir = i*2 - 1
      edges[i].style.transform = 'translate(-50%, -50%) rotate(-8deg) translate(' + (dir * (107 + slide*170)) + '%)'
      halves[i].style.transform = 'translateX(' + dir*split*61 + '%) rotate(' + dir*split*3.5 + 'deg)'
    }
    sleeve.style.transform = 'translateY(' + (-143 * lift) + '%) rotate(' + lift*6 + 'deg)'
    sleeve.style.opacity = 1 - stage(.37,.49)
    insert.style.opacity = stage(.46,.61)
    title.style.opacity = stage(.26,.51)
    const next = t < .76 ? options.panoramaTitle : options.insideTitle
    if (headline.textContent !== next) {
      headline.textContent = next || ''
      byline.textContent = (t < .76 ? options.panoramaBy : options.insideBy) || ''
    }
    scene.setAttribute('aria-label',t < .25 ? 'Remove sleeve' : t < .75 ? 'Separate the prints' : 'Close box')
    scene.setAttribute('aria-expanded',String(t >= .75))
  }
  function advance() {
    win.cancelAnimationFrame(frame)
    const max = viewport.scrollHeight - viewport.clientHeight
    const start = win.performance.now(), from = viewport.scrollTop
    const to = from < max*.25 ? max*.52 : from < max*.75 ? max : 0
    if (reduce.matches || !duration) {
      viewport.scrollTop = to
      return
    }
    const step = time => {
      const t = clamp((time-start) / duration,0,1)
      viewport.scrollTop = from + (to-from)*t
      if (t < 1) frame = win.requestAnimationFrame(step)
    }
    frame = win.requestAnimationFrame(step)
  }
  for(const type of ['wheel','pointerdown','keydown']) listen(viewport,type,() => win.cancelAnimationFrame(frame))
  events.signal.addEventListener('abort',() => win.cancelAnimationFrame(frame))
  const observer = new win.ResizeObserver(update)
  observer.observe(viewport)
  listen(viewport,'scroll',update)
  listen(reduce,'change',update)
  listen(scene,'click',advance)
  update()

  return () => {
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
