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
  const shell = el('div', 'height-markers', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#eeeef0')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#ffffff')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#ffd19e')
  shell.style.setProperty('--stage', win.CSS.supports('color', options.stage || '') ? options.stage : '#281d1b')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 735
  shell.style.setProperty('--duration', duration + 'ms')
  const items = (options.items || []).filter(item => item?.src)
  const viewport = el('div', 'viewport', shell)
  viewport.tabIndex = 0
  viewport.setAttribute('aria-label', options.title || 'Chair collection')
  viewport.setAttribute('role','region')
  const observer = new win.IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('visible', entry.intersectionRatio >= .4)
  }, { root: viewport, threshold: [0,.4,1] })
  for (const item of items) {
    const card = el('article','card',viewport)
    observer.observe(card)
    image('backdrop',card,item.src)
    const photo = el('div','photo',card)
    image('',photo,item.src,item.name)
    const ruler = el('div','ruler',photo)
    ruler.style.top = clamp(Number(item.top) || 5,0,45) + '%'
    ruler.style.bottom = clamp(Number(item.bottom) || 6,0,45) + '%'
    el('span','measure',ruler,item.height + ' cm')
    el('span','floor',ruler,'0 cm')
    el('h2','',card,item.name)
    const id = el('div','id',card)
    el('span','',id,item.country)
    el('span','',id,item.period)
    const panel = el('div','panel',card)
    const note = el('div','note',panel,item.note)
    const dimensions = el('dl','',panel)
    for (const [label,value] of [['Height',item.height],['Width',item.width],['Depth',item.depth]]) {
      el('dt','',dimensions,label)
      el('dd','',dimensions,value + ' cm')
    }
    const expand = button('details',card)
    const caption = el('span','',expand)
    const arrow = el('span','arrow',expand)
    arrow.setAttribute('aria-hidden','true')
    let open = false
    const render = value => {
      open = value
      card.classList.toggle('open', open)
      panel.setAttribute('aria-hidden', String(!open))
      expand.setAttribute('aria-expanded', String(open))
      caption.textContent = open ? options.close || 'Close' : options.action || 'Dimensions'
      arrow.textContent = open ? '×' : '→'
    }
    listen(expand,'click',() => render(!open))
    listen(card,'keydown',e => { if (e.key === 'Escape') render(false) })
    render(false)
  }

  return () => {
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
