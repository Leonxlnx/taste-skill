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
  const shell = el('div', 'collection-variants', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#f4ede2')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#371b2d')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#953256')
  shell.style.setProperty('--mat', win.CSS.supports('color', options.mat || '') ? options.mat : '#decabd')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 390
  shell.style.setProperty('--duration', duration + 'ms')
  const looks = Array.isArray(options.looks) ? options.looks.filter(x => x?.front && x?.side) : []
  if (!looks.length) return () => shell.remove()
  const viewport = el('div', 'viewport', shell)
  const head = el('div', 'head', viewport)
  image('', head, options.banner)
  el('h2', '', head, options.title)
  const layout = el('div', 'layout', viewport)
  const list = el('div', 'rail', layout)
  const feature = el('div', 'feature', layout)
  const crop = el('div', 'crop', feature)
  const story = el('div', 'story', feature)
  const name = el('h3', '', story)
  const material = el('p', '', story)
  const alternate = button('alternate', story)
  let featured = clamp(Math.floor(options.initial || 0), 0, looks.length - 1), reverse = false
  let pinned = -1
  const showFeature = () => {
    const look = looks[featured]
    const img = image('', crop, reverse ? look.side : look.front, look.name)
    const previous = img.previousElementSibling
    if (previous) previous.remove()
    img.style.objectPosition = '50% ' + clamp(look.position ?? 50, 0, 100) + '%'
    name.textContent = look.name
    material.textContent = look.material + ' · ' + look.date
    alternate.textContent = reverse ? 'Front view' : 'Another view'
    if (!reduce.matches) img.animate([{ opacity: .46, scale: '1.05' }, { opacity: 1, scale: '1' }], { duration, easing: 'ease-out' })
  }
  const setOpen = index => {
    entries.forEach((card, i) => {
      const open = i === index
      card.box.classList.toggle('open', open)
      card.toggle.setAttribute('aria-expanded', String(open))
      card.controls.inert = !open
      card.controls.setAttribute('aria-hidden', String(!open))
      card.side.style.opacity = open && card.back ? '1' : '0'
      card.backButton.setAttribute('aria-pressed', String(card.back))
      card.frontButton.setAttribute('aria-pressed', String(!card.back))
    })
  }
  const entries = looks.map((look, i) => {
    const box = el('div', 'box', list)
    const toggle = button('toggle', box, 'Inspect ' + look.name)
    const pictures = el('span', 'pictures', toggle)
    image('front', pictures, look.front, look.name)
    const side = image('side', pictures, look.side, look.alt)
    const tag = el('span', 'tag', toggle)
    el('small', '', tag, look.date)
    el('strong', '', tag, look.name)
    el('span', 'mark', tag)
    const controls = el('div', 'options', box)
    const views = el('div', 'views', controls)
    const frontButton = button('swatch', views, 'Front view of ' + look.name)
    image('', frontButton, look.front)
    const backButton = button('swatch', views, 'Alternate view of ' + look.name)
    image('', backButton, look.side)
    const featureButton = button('open-feature', controls, '', 'See details')
    const entry = { box, toggle, controls, side, frontButton, backButton, back: true }
    listen(box, 'pointerenter', e => {
      if (e.pointerType === 'mouse') {
        entry.back = true
        setOpen(i)
      }
    })
    listen(box, 'pointerleave', e => {
      if (e.pointerType === 'mouse' && !box.contains(doc.activeElement)) setOpen(pinned)
    })
    listen(toggle, 'click', () => {
      pinned = pinned === i ? -1 : i
      setOpen(pinned)
    })
    listen(box, 'focusin', e => {
      if (e.target.matches(':focus-visible')) setOpen(i)
    })
    listen(box, 'focusout', e => { if (!box.contains(e.relatedTarget)) setOpen(pinned) })
    listen(box, 'keydown', e => {
      if (e.key === 'Escape') {
        toggle.focus({ preventScroll: true })
        pinned = -1
        setOpen(-1)
      }
    })
    for (const [b, back] of [[frontButton, false], [backButton, true]]) {
      listen(b, 'click', () => { entry.back = back; pinned = i; setOpen(i) })
    }
    listen(featureButton, 'click', () => {
      featured = i
      reverse = entry.back
      pinned = i
      showFeature()
      alternate.focus({ preventScroll: true })
      const y = feature.offsetTop + feature.offsetHeight - viewport.clientHeight
      viewport.scrollTo({ top: Math.max(0, y), behavior: reduce.matches ? 'instant' : 'smooth' })
    })
    return entry
  })
  listen(alternate, 'click', () => { reverse = !reverse; showFeature() })
  setOpen(-1)
  showFeature()
  return () => {
    events.abort()
    shell.remove()
  }
}
