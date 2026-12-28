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
  const shell = el('div', 'pour-scale', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#351737')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#fefafa')
  shell.style.setProperty('--ground', win.CSS.supports('color', options.ground || '') ? options.ground : '#f7f7f4')
  shell.style.setProperty('--liquid', win.CSS.supports('color', options.liquid || '') ? options.liquid : '#00dddc')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 700
  shell.style.setProperty('--duration', duration + 'ms')
  const contour = (options.contour || []).filter(pair => Array.isArray(pair) && Number.isFinite(pair[0]) && Number.isFinite(pair[1]))
  const y0 = clamp(Number(options.top) || 0,0,99)
  const y1 = clamp(Number(options.bottom) || 100,y0+1,100)
  const text = el('div','text',shell)
  const head = el('div','head',text)
  el('h2','',head,options.title)
  el('strong','',head,options.byline)
  el('p','',text,options.note)
  const stage = el('div','stage',shell)
  const plate = el('div','plate',stage)
  image('object',plate,options.src,options.title)
  const surface = el('div','surface',plate)
  surface.tabIndex = -1
  surface.setAttribute('role','slider')
  surface.setAttribute('aria-orientation','vertical')
  surface.setAttribute('aria-label',options.measure || 'Water depth')
  surface.setAttribute('aria-valuemin','0')
  surface.setAttribute('aria-valuemax','100')
  const cut = el('div','cut',surface)
  if (contour.length >= 3) cut.style.clipPath = 'polygon(' + contour.map(p => clamp(p[0],0,100) + '% ' + clamp(p[1],0,100) + '%').join(',') + ')'
  const fill = el('div','fill',cut)
  const line = el('div','line',surface)
  const left = el('span','left',line)
  const right = el('span','right',line)
  const toggle = button('toggle',stage)
  toggle.hidden = contour.length < 3
  let value = 0, enabled = false
  function set(percent) {
    value = Math.round(clamp(percent,0,100))
    line.style.top = fill.style.top = y1 - (y1 - y0) * value / 100 + '%'
    const labels = options.levels || []
    const index = Math.min(labels.length - 1,Math.floor(value * labels.length / 101))
    left.textContent = labels[index] || ''
    right.textContent = value + '% ' + (options.measure || 'depth')
    surface.setAttribute('aria-valuenow',String(value))
    surface.setAttribute('aria-valuetext',right.textContent)
  }
  const mode = on => {
    enabled = on
    surface.inert = !enabled
    surface.tabIndex = enabled ? 0 : -1
    stage.classList.toggle('open',enabled)
    toggle.setAttribute('aria-pressed',String(enabled))
    toggle.textContent = enabled ? options.close || 'Close section' : options.action || 'Show section'
    if (enabled && !reduce.matches) surface.animate([
      {clipPath:'polygon(0 100%,100% 100%,100% 100%,0 100%)'},
      {clipPath:'polygon(0 40%,100% 0,100% 100%,0 100%)',offset:.65},
      {clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'}
    ],{duration,easing:'ease-out'})
  }
  function follow(e) {
    if (!enabled) return
    const box = surface.getBoundingClientRect()
    set((y1 - (e.clientY - box.top) * 100 / box.height) * 100 / (y1 - y0))
  }
  listen(surface,'pointerdown',e => {
    surface.setPointerCapture(e.pointerId)
    follow(e)
  })
  listen(surface,'pointermove',follow)
  listen(surface,'keydown',e => {
    const values = {ArrowDown:value-1,ArrowUp:value+1,PageDown:value-10,PageUp:value+10,Home:0,End:100}
    if (Object.hasOwn(values,e.key)) {
      e.preventDefault()
      set(values[e.key])
    }
    if (e.key === 'Escape') {
      mode(false)
      toggle.focus({preventScroll:true})
    }
  })
  listen(toggle,'click',() => {
    mode(!enabled)
    if (enabled) surface.focus({preventScroll:true})
  })
  set(Number.isFinite(options.initial) ? options.initial : 50)
  mode(false)

  return () => {
    events.abort()
    shell.remove()
  }
}
