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
  const shell = el('div', 'secretary-tour', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#093e32')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#c8f4dc')
  shell.style.setProperty('--card', win.CSS.supports('color', options.card || '') ? options.card : '#ffe8a6')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 375
  shell.style.setProperty('--duration', duration + 'ms')
  const views = (options.views || []).filter(v => v?.src)
  if (!views.length) return () => shell.remove()
  const scene = el('div','scene',shell)
  const intro = el('div','intro',scene)
  el('h2','',intro,options.title)
  el('p','',intro,options.period)
  const stage = el('div','stage',scene)
  const surface = button('surface',stage,'Change the view')
  const cover = el('div','cover',shell)
  cover.hidden = true
  const story = el('div','story',cover)
  story.setAttribute('role','dialog')
  story.setAttribute('aria-modal','true')
  const exit = button('exit',story,'Close detail','×')
  const heading = el('h3','',story)
  const copy = el('p','',story)
  const picture = el('div','picture',story)
  let current = 0, opener
  const frames = views.map((view,i) => {
    const photo = image('',surface,view.src,view.name)
    const pins = el('div','pins',stage)
    for (const point of view.points || []) {
      const pin = button('pin' + (point.x > 50 ? ' right' : ''),pins,point.name)
      pin.style.left = clamp(point.x,10,90) + '%'
      pin.style.top = clamp(point.y,5,95) + '%'
      el('span','dot',pin,'+')
      el('span','label',pin,point.name)
      listen(pin,'click',() => {
        opener = pin
        scene.inert = true
        cover.hidden = false
        heading.textContent = point.name
        story.setAttribute('aria-label',point.name)
        copy.textContent = point.note
        picture.replaceChildren()
        image('',picture,point.src,point.name)
        exit.focus({preventScroll:true})
        if (!reduce.matches) story.animate([{opacity:0,transform:'translateY(12%) scale(.97)'},{opacity:1,transform:'none'}],{duration,easing:'cubic-bezier(.15,.83,.3,1)'})
      })
    }
    return {photo,pins}
  })
  function render(index) {
    current = (index + views.length) % views.length
    const name = views[current].name
    surface.setAttribute('aria-label',name + '. Show ' + views[(current + 1) % views.length].name)
    frames.forEach(({photo,pins},i) => {
      photo.style.opacity = i === current ? 1 : 0
      photo.setAttribute('aria-hidden',String(i !== current))
      pins.hidden = i !== current
    })
  }
  function close() {
    scene.inert = false
    cover.hidden = true
    opener?.focus({preventScroll:true})
  }
  listen(exit,'click',close)
  listen(cover,'click',e => { if (e.target === cover) close() })
  listen(cover,'keydown',e => {
    if (e.key === 'Escape') close()
    if (e.key === 'Tab') e.preventDefault()
  })
  listen(scene,'keydown',e => {
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return
    e.preventDefault()
    render(current + (e.key === 'ArrowRight' ? 1 : -1))
    surface.focus({preventScroll:true})
  })
  let drag
  listen(surface,'pointerdown',e => {
    if (drag || e.button !== 0) return
    drag = { id:e.pointerId, start:e.clientX, index:current }
    surface.setPointerCapture(e.pointerId)
  })
  listen(surface,'pointermove',e => {
    if (drag?.id !== e.pointerId) return
    const delta = Math.round((drag.start - e.clientX) / (surface.clientWidth * .42))
    const index = clamp(drag.index + delta,0,views.length-1)
    if (index !== current) render(index)
  })
  listen(surface,'pointerup',e => {
    if (drag?.id !== e.pointerId) return
    if (Math.abs(drag.start - e.clientX) < 6) render(current + 1)
    drag = null
  })
  listen(surface,'lostpointercapture',() => { drag = null })
  listen(surface,'click',e => { if (!e.detail) render(current + 1) })
  render(0)

  return () => {
    events.abort()
    shell.remove()
  }
}
