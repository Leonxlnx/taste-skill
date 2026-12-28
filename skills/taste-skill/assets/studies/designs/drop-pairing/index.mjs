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
  const shell = el('div', 'drop-pairing', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#261b2b')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#f6f5f2')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#ffc1bc')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 425
  shell.style.setProperty('--duration', duration + 'ms')
  const prints = (options.prints || []).filter(p => p?.src)
  if (prints.length < 2) return () => shell.remove()
  const aside = el('div','aside',shell)
  const title = el('h2','',aside,options.title)
  el('p','',aside,options.note)
  const list = el('div','list',aside)
  const pair = el('div','pair',shell)
  pair.setAttribute('aria-live','polite')
  const plates = [options.first || 'Left',options.second || 'Right'].map((side,i) => {
    const card = el('div','card',pair)
    const photo = el('div','photo',card)
    const details = el('div','details',card)
    const name = el('strong','',details)
    const byline = el('span','',details)
    const action = button('action',details,'',side)
    listen(action,'click',() => focus(i))
    return { card, photo, action, name, byline }
  })
  let drag = null, target = 1
  const indices = [0,1]
  function focus(side) {
    target = side
    plates.forEach((plate,i) => {
      plate.action.setAttribute('aria-pressed',String(i===target))
      plate.card.classList.toggle('selected',i === target)
    })
  }
  function change(index,side) {
    const other = 1 - side
    if (indices[other] === index) indices[other] = indices[side]
    indices[side] = index
    render()
    focus(other)
  }
  function render() {
    plates.forEach((plate,i) => {
      const item = prints[indices[i]]
      if (plate.source === item) return
      plate.source = item
      plate.photo.replaceChildren()
      const photo = image('',plate.photo,item.src,item.name)
      plate.name.textContent = item.name
      plate.byline.textContent = item.author
      if (!reduce.matches) photo.animate([{opacity:.4,transform:'scale(1.055)'},{opacity:1,transform:'none'}],{duration,easing:'ease-out'})
    })
    cards.forEach((el,i) => el.setAttribute('aria-pressed',String(indices.includes(i))))
  }
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return
    const base = shell.getBoundingClientRect()
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (Math.hypot(dx,dy) < 6 && !drag.ghost) return
    if (!drag.ghost) {
      drag.ghost = el('div','ghost',shell)
      drag.ghost.setAttribute('aria-hidden','true')
      image('',drag.ghost,drag.item.src)
      el('strong','',drag.ghost,drag.item.name)
      shell.classList.add('carrying')
    }
    const scaleX = shell.offsetWidth / base.width
    const scaleY = shell.offsetHeight / base.height
    drag.ghost.style.left = (e.clientX - base.left) * scaleX + 'px'
    drag.ghost.style.top = (e.clientY - base.top) * scaleY + 'px'
    drag.side = -1
    plates.forEach(({card},i) => {
      const box = card.getBoundingClientRect()
      const over = e.clientX > box.left && e.clientX < box.right && e.clientY > box.top && e.clientY < box.bottom
      card.classList.toggle('over',over)
      if (over) drag.side = i
    })
  }
  function reset() {
    drag?.ghost?.remove()
    drag = null
    shell.classList.remove('carrying')
    plates.forEach(({card}) => card.classList.remove('over'))
  }
  const cards = prints.map((item,i) => {
    const card = button('sample',list,item.name)
    image('',card,item.src)
    const label = el('span','',card)
    el('strong','',label,item.name)
    el('span','',label,item.author)
    listen(card,'pointerdown',e => {
      if (drag || e.button !== 0) return
      drag = { id:e.pointerId,x:e.clientX,y:e.clientY,item }
      card.setPointerCapture(e.pointerId)
    })
    listen(card,'pointermove',move)
    listen(card,'pointerup',e => {
      if (drag?.id !== e.pointerId) return
      move(e)
      if (!drag.ghost) change(i,target)
      else if (drag.side > -1) change(i,drag.side)
      reset()
    })
    listen(card,'lostpointercapture',() => { if (drag?.item === item) reset() })
    listen(card,'click',e => { if (!e.detail) change(i,target) })
    listen(card,'keydown',e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        change(i,e.key === 'ArrowLeft' ? 0 : 1)
      }
    })
    return card
  })
  listen(shell,'keydown',e => { if (e.key === 'Escape') reset() })
  render()
  focus(target)

  return () => {
    events.abort()
    shell.remove()
  }
}
