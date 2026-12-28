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
  const shell = el('div', 'address-tiles', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#c0d8f6')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#14234a')
  shell.style.setProperty('--glaze', win.CSS.supports('color', options.glaze || '') ? options.glaze : '#024698')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 315
  shell.style.setProperty('--duration', duration + 'ms')
  const max = clamp(Math.round(Number(options.limit) || 6),1,10)
  const digits = Array.from({length:10},(_,i) => String(i))
  const value = []
  const build = el('div','build',shell)
  const head = el('div','head',build)
  el('h2','',head,options.title)
  el('p','',head,options.note)
  const grid = el('div','grid',build)
  const art = (tile,n) => {
    const pattern = image('pattern',tile,options.texture)
    pattern.style.objectPosition = (n % 5) * 25 + '% ' + Math.floor(n / 5) * 100 + '%'
    el('span','digit',tile,n)
  }
  const keys = digits.map((number,i) => {
    const box = el('div','box',grid)
    const key = button('tile',box,'Add ' + number)
    art(key,i)
    const count = el('span','count',box)
    const undo = button('undo',box,'Remove one ' + number,'×')
    listen(key,'click',() => {
      if (value.length < max) {
        value.push(i)
        update()
        if (!reduce.matches) key.animate([{transform:'scale(.94)'},{transform:'scale(1)'}],{duration,easing:'ease-out'})
      }
    })
    listen(undo,'click',() => {
      remove(value.lastIndexOf(i))
      key.focus({preventScroll:true})
    })
    return {box,key,count,undo}
  })
  const tray = el('div','tray',build)
  const chosen = el('div','chosen',tray)
  const clear = button('clear',tray,'',options.clear || 'Clear')
  const preview = button('preview',tray,'',options.review || 'Review')
  const backdrop = el('div','backdrop',shell)
  backdrop.hidden = true
  const proof = el('div','proof',backdrop)
  proof.setAttribute('role','dialog')
  proof.setAttribute('aria-modal','true')
  proof.setAttribute('aria-label',options.review || 'Review')
  const close = button('close',proof,'Close preview','×')
  const number = el('h3','',proof)
  const result = el('div','result',proof)
  const back = button('back',proof,'',options.back || 'Keep editing')
  function update() {
    const empty = !value.length
    tray.hidden = empty
    keys.forEach(({box,key,count,undo},i) => {
      const quantity = value.filter(n => n === i).length
      count.hidden = undo.hidden = quantity === 0
      count.textContent = String(quantity)
      key.setAttribute('aria-label','Add ' + i + ', ' + quantity + ' selected')
      key.setAttribute('aria-disabled',String(value.length >= max))
      box.classList.toggle('picked',quantity > 0)
    })
    chosen.replaceChildren()
    result.replaceChildren()
    number.textContent = value.join('')
    for (const [index,n] of value.entries()) {
      for (const parent of [chosen,result]) {
        const sample = button('sample',parent,'Remove ' + n + ' at position ' + (index + 1))
        sample.dataset.index = String(index)
        art(sample,n)
        el('span','minus',sample,'×')
      }
    }
    result.style.setProperty('--count',Math.max(1,value.length))
    if (empty && !backdrop.hidden) hide()
  }
  function remove(i) {
    if (i < 0 || i >= value.length) return
    value.splice(i,1)
    update()
  }
  for (const parent of [chosen,result]) {
    listen(parent,'click',e => {
      const tile = e.target.closest('.sample')
      if (!tile) return
      const index = Number(tile.dataset.index)
      const n = value[index]
      remove(index)
      const target = parent.children[Math.min(index,value.length-1)] || keys[n].key
      target.focus({preventScroll:true})
    })
  }
  function hide() {
    backdrop.hidden = true
    build.inert = false
    const target = value.length ? preview : keys[0].key
    target.focus({preventScroll:true})
  }
  listen(clear,'click',() => {
    value.length = 0
    update()
    keys[0].key.focus({preventScroll:true})
  })
  listen(preview,'click',() => {
    backdrop.hidden = false
    build.inert = true
    close.focus({preventScroll:true})
    if (!reduce.matches) proof.animate([{opacity:.1,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration,easing:'ease-out'})
  })
  listen(close,'click',hide)
  listen(back,'click',hide)
  listen(proof,'keydown',e => {
    if (e.key === 'Escape') hide()
    if (e.key === 'Tab' && e.shiftKey && e.target === close) {e.preventDefault();back.focus()}
    if (e.key === 'Tab' && !e.shiftKey && e.target === back) {e.preventDefault();close.focus()}
  })
  update()

  return () => {
    events.abort()
    shell.remove()
  }
}
