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
  const shell = el('div', 'look-ledger', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#dce3eb')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#15181b')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#1450ca')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 485
  shell.style.setProperty('--duration', duration + 'ms')
  const looks = (options.looks || []).filter(item => item?.src)
  if (!looks.length) return () => shell.remove()
  const page = el('div','viewport',shell)
  const intro = el('div','intro',page)
  el('h2','',intro,options.title)
  el('p','',intro,options.note)
  const grid = el('div','grid',page)
  const modal = el('div','modal',shell)
  modal.hidden = true
  modal.setAttribute('role','dialog')
  modal.setAttribute('aria-modal','true')
  const exit = button('exit',modal,'Close collection','×')
  const footer = el('div','footer',modal)
  const gallery = button('gallery',footer,'',options.returnText || 'All collections')
  const prev = button('prev',footer,'Previous set','←')
  const position = el('span','position',footer)
  const next = button('next',footer,'Next set','→')
  let current = 0, opener
  const spread = looks.map((look,i) => {
    const tile = button('tile',grid,look.name)
    const photo = el('span','photo',tile)
    image('',photo,look.src,look.name)
    el('span','tag',tile,look.name)
    listen(tile,'click',() => {
      opener = tile
      modal.hidden = false
      page.inert = true
      show(i)
      exit.focus({preventScroll:true})
    })
    const article = el('div','spread',modal)
    modal.insertBefore(article,footer)
    const large = button('large',article,'See the whole set')
    const full = image('',large,look.src,look.name)
    const info = el('div','info',article)
    el('h3','',info,look.name)
    el('p','',info,look.summary)
    const strip = el('div','strip',info)
    const details = el('div','details',info)
    details.setAttribute('aria-live','polite')
    const subjects = (look.pieces || []).map((piece,i) => {
      const item = button('piece',strip,piece.name)
      const crop = el('span','crop',item)
      const detail = image('',crop,look.src)
      const x = clamp(Number(piece.x) || 0,0,100), y = clamp(Number(piece.y) || 0,0,100)
      const scale = clamp(Number(piece.scale) || 2.5,1,6)
      const point = x + '% ' + y + '%'
      const shift = p => clamp(50 - p, -(100-p)*(scale-1), p*(scale-1))
      const cropStyle = 'translate(' + shift(x) + '%, ' + shift(y) + '%) scale(' + scale + ')'
      detail.style.objectPosition = point
      detail.style.transformOrigin = point
      detail.style.transform = cropStyle
      el('span','',item,piece.name)
      listen(item,'click',() => select(item.getAttribute('aria-pressed') === 'true' ? -1 : i))
      return { item, point, piece, cropStyle }
    })
    function select(index) {
      for (const [j, s] of subjects.entries()) s.item.setAttribute('aria-pressed',String(j === index))
      const selection = subjects[index]
      large.disabled = !selection
      full.style.objectPosition = selection?.point || 'center'
      full.style.transformOrigin = selection?.point || 'center'
      full.style.transform = selection?.cropStyle || 'scale(1)'
      details.textContent = selection?.piece.note || ''
    }
    listen(large,'click',() => select(-1))
    elementState(false)
    function elementState(on) {
      article.hidden = !on
      if (on) select(-1)
    }
    return { article, elementState }
  })
  function show(index) {
    current = (index + looks.length) % looks.length
    spread.forEach((s,i) => s.elementState(i === current))
    position.textContent = (current + 1) + ' / ' + looks.length
    modal.setAttribute('aria-label',looks[current].name)
    if (!reduce.matches) spread[current].article.animate([
      {opacity:.25, transform:'translateX(1.7%)'}, {opacity:1,transform:'none'}
    ],{duration,easing:'ease-out'})
  }
  function close() {
    modal.hidden = true
    page.inert = false
    opener?.focus({preventScroll:true})
  }
  listen(exit,'click',close)
  listen(gallery,'click',close)
  prev.hidden = next.hidden = looks.length < 2
  listen(prev,'click',() => show(current - 1))
  listen(next,'click',() => show(current + 1))
  listen(modal,'keydown',e => {
    if (e.key === 'Escape') close()
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      show(current + (e.key === 'ArrowLeft' ? -1 : 1))
      exit.focus({preventScroll:true})
    }
    if (e.key === 'Tab' && e.shiftKey && e.target === exit) {e.preventDefault(); (next.hidden ? gallery : next).focus()}
    if (e.key === 'Tab' && !e.shiftKey && e.target === (next.hidden ? gallery : next)) {e.preventDefault(); exit.focus()}
  })

  return () => {
    events.abort()
    shell.remove()
  }
}
