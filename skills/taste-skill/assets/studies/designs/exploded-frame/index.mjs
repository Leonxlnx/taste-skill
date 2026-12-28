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
  const shell = el('div', 'exploded-frame', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#151513')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#eceee5')
  shell.style.setProperty('--frame', win.CSS.supports('color', options.frame || '') ? options.frame : '#da4e2f')
  shell.style.setProperty('--mat', win.CSS.supports('color', options.mat || '') ? options.mat : '#eeebe1')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#ff8a64')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 1150
  shell.style.setProperty('--duration', duration + 'ms')
  const viewport = el('div', 'viewport', shell)
  viewport.tabIndex = 0
  viewport.setAttribute('role', 'region')
  viewport.setAttribute('aria-label', options.description || 'Scroll to separate the layers of the frame')
  const track = el('div', 'track', viewport)
  const pin = el('div', 'pin', track)
  const planes = ['mount','print','mat','glazing','edge']
  const layers = planes.map((name, i) => {
    const panel = el('div', 'plane ' + name, pin)
    if (i === 1) image('work', panel, options.src, options.alt)
    const label = el('span', 'label ' + (i % 2 ? 'south' : 'north'), pin, options.layers?.[i] || name)
    const distance = (2 - i) / 2
    label.style.setProperty('--pos', distance)
    return { panel, label, distance }
  })
  function update() {
    const t = clamp(viewport.scrollTop / Math.max(1, viewport.scrollHeight - viewport.clientHeight), 0, 1)
    const reduced = reduce.matches
    const turn = reduced ? 1 : Math.sin(Math.PI * .5 * clamp(t * 2.8, 0, 1))
    const part = clamp((t - .1) * 1.32, 0, 1)
    const space = reduced ? Number(t > .08) : .5 - .5 * Math.cos(part * Math.PI)
    for (const [i, layer] of layers.entries()) {
      const distance = layer.distance
      const x = space * distance
      const y = x * -.16
      layer.panel.style.transform = 'translate(-50%, -50%) translate(calc(' + x + ' * var(--spread)),calc(' + y + ' * var(--spread))) rotateX(' + turn * 13 + 'deg) rotateY(' + turn * -55 + 'deg) rotateZ(' + turn * -5 + 'deg)'
      const visibility = reduced ? space : clamp((t - .47 - (4 - i) * .063) * 5, 0, 1)
      layer.label.style.opacity = visibility
      layer.label.style.transform = 'translate(-50%,' + (i%2 ? 1 : -1) * (1 - visibility) * 12 + 'px)'
    }
  }
  const action = button('action', pin, '', options.inspect || 'Inside the frame')
  const onScroll = () => {
    update()
    const active = viewport.scrollTop > (viewport.scrollHeight - viewport.clientHeight) * .55
    action.textContent = active ? options.restore || 'Reassemble' : options.inspect || 'Inside the frame'
    action.setAttribute('aria-expanded', String(active))
  }
  let frame
  listen(action, 'click', () => {
    win.cancelAnimationFrame(frame)
    const from = viewport.scrollTop, max = viewport.scrollHeight - viewport.clientHeight
    const to = from > max * .55 ? 0 : max
    if (reduce.matches || !duration) {
      viewport.scrollTop = to
      return
    }
    const start = win.performance.now()
    const step = time => {
      const t = clamp((time - start) / duration, 0, 1)
      viewport.scrollTop = from + (to - from) * (.5 - .5 * Math.cos(Math.PI * t))
      if (t < 1) frame = win.requestAnimationFrame(step)
    }
    frame = win.requestAnimationFrame(step)
  })
  for (const type of ['wheel','pointerdown','keydown']) listen(viewport, type, () => win.cancelAnimationFrame(frame))
  const observer = new win.ResizeObserver(onScroll)
  observer.observe(viewport)
  listen(reduce, 'change', onScroll)
  listen(viewport, 'scroll', onScroll)
  onScroll()

  return () => {
    win.cancelAnimationFrame(frame)
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
