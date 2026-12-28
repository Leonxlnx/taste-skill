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
  const shell = el('div', 'counter-display', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#062e28')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#f6f7ed')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 640
  shell.style.setProperty('--duration', duration + 'ms')
  const catalog = (options.prints || []).filter(p => p?.src)
  if (!catalog.length) return () => shell.remove()
  const viewport = el('div', 'viewport', shell)
  const intro = el('div', 'intro', viewport)
  el('h2','',intro,options.title)
  el('p','',intro,options.description)
  const bank = el('div', 'bank', viewport)
  const counter = el('div', 'counter', bank)
  counter.style.setProperty('--count', catalog.length)
  const shelf = el('div', 'shelf', counter)
  let active = null
  const buttons = catalog.map((item,i) => {
    const stand = button('stand', shelf, item.name)
    const board = el('span','board',stand)
    image('print',board,item.src,item.name)
    el('span','glint',board)
    el('span','tag',stand,item.name)
    if (!reduce.matches) board.animate([
      {transform:'translateY(-28%) rotateY(-83deg) rotateZ(9deg)',opacity:0},
      {transform:'translateY(0) rotateY(3deg) rotateZ(1deg)',opacity:1,offset:.77},
      {transform:'none',opacity:1}
    ],{duration, delay:i*65,fill:'backwards',easing:'cubic-bezier(.15,.83,.3,1)'})
    const tilt = delta => {
      if (reduce.matches) return
      board.style.setProperty('--angle',delta * 33 + 'deg')
      board.style.setProperty('--glint',50 + delta * 43 + '%')
    }
    listen(stand,'pointermove',e => {
      const r = stand.getBoundingClientRect()
      tilt(clamp((e.clientX-r.left) / r.width * 2 - 1,-1,1))
    })
    listen(stand,'pointerleave',() => tilt(0))
    listen(stand,'focus',() => tilt(.5))
    listen(stand,'blur',() => tilt(0))
    listen(stand,'click',() => open(i))
    return stand
  })
  const focus = el('div','focus',shell)
  focus.hidden = true
  focus.setAttribute('role','dialog')
  focus.setAttribute('aria-modal','true')
  const poster = el('div','poster',focus)
  const caption = el('p','',focus)
  const exit = button('exit',focus,'Return to display','×')
  function open(i) {
    active = i
    const item = catalog[i]
    focus.setAttribute('aria-label',item.name)
    poster.replaceChildren()
    const detail = image('',poster,item.src,item.name)
    caption.textContent = item.caption
    focus.hidden = false
    viewport.inert = true
    if (!reduce.matches) {
      const from = buttons[i].querySelector('img').getBoundingClientRect()
      const to = poster.getBoundingClientRect()
      const x = from.left + from.width / 2 - to.left - to.width / 2
      const y = from.top + from.height / 2 - to.top - to.height / 2
      detail.animate([{transform:'translate('+x+'px,'+y+'px) scale('+(from.height / to.height)+') rotateY(-25deg)'},{transform:'none'}],{duration,easing:'cubic-bezier(.15,.83,.3,1)'})
    }
    exit.focus({preventScroll:true})
  }
  function close() {
    focus.hidden = true
    viewport.inert = false
    buttons[active]?.focus({preventScroll:true})
  }
  listen(exit,'click',close)
  listen(focus,'click',e => { if (e.target === focus) close() })
  listen(focus,'keydown',e => {
    if (e.key === 'Escape') close()
    if (e.key === 'Tab') e.preventDefault()
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const index = (active + (e.key === 'ArrowLeft' ? -1 : 1) + catalog.length) % catalog.length
      const item = buttons[index]
      const a = item.getBoundingClientRect(), b = bank.getBoundingClientRect()
      bank.scrollLeft += a.left - b.left + (a.width - b.width) / 2
      open(index)
    }
  })

  return () => {
    events.abort()
    shell.remove()
  }
}
