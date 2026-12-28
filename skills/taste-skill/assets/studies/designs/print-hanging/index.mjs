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
  const shell = el('div', 'print-hanging', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#27352f')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#f3ead4')
  shell.style.setProperty('--mat', win.CSS.supports('color', options.mat || '') ? options.mat : '#405145')
  shell.style.setProperty('--wood', win.CSS.supports('color', options.wood || '') ? options.wood : '#937250')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 300
  shell.style.setProperty('--duration', duration + 'ms')
  const prints = Array.isArray(options.prints) ? options.prints.filter(p => p?.image) : []
  const rooms = Array.isArray(options.rooms) ? options.rooms.filter(r => r?.image) : []
  if (!prints.length) return () => shell.remove()
  const catalogue = el('div', 'catalogue', shell)
  el('h2', '', catalogue, options.title)
  const gallery = el('div', 'gallery', catalogue)
  const studio = el('div', 'studio', shell)
  const wall = el('div', 'wall', studio)
  const backgrounds = rooms.map(room => {
    const photo = image('room', wall, room.image, room.alt)
    if (room.mirror) photo.style.transform = 'scaleX(-1)'
    photo.style.objectPosition = '50% ' + clamp(room.position ?? 50, 0, 100) + '%'
    return photo
  })
  const toolbar = el('div', 'tools', studio)
  const change = button('', toolbar, '', 'Change room')
  const clear = button('', toolbar, '', 'Clear wall')
  const reset = button('', toolbar, '', 'Reset')
  change.hidden = rooms.length < 2
  const menu = el('div', 'edit', wall)
  const smaller = button('', menu, 'Smaller print', '−')
  const larger = button('', menu, 'Larger print', '+')
  const finish = button('', menu, 'Change frame', 'Frame')
  const remove = button('', menu, 'Remove print', 'Remove')
  const frames = new Map()
  let selected = null, room = 0, layer = 1, drag
  const applyRoom = () => {
    backgrounds.forEach((photo, i) => { photo.style.opacity = i === room ? '1' : '0' })
  }
  const positionMenu = () => {
    menu.hidden = !selected
    if (!selected) return
    const node = selected.node
    const left = node.offsetLeft - menu.offsetWidth / 2
    const below = node.offsetTop + node.offsetHeight / 2 + 8
    menu.style.left = clamp(left, 4, wall.clientWidth - menu.offsetWidth - 4) + 'px'
    menu.style.top = (below + menu.offsetHeight > wall.clientHeight ? node.offsetTop - node.offsetHeight / 2 - menu.offsetHeight - 8 : below) + 'px'
    finish.setAttribute('aria-pressed', String(selected.dark))
    smaller.disabled = selected.height <= .13
    larger.disabled = selected.height >= .53
    menu.style.zIndex = String(layer + 1)
  }
  const place = frame => {
    const { node, picture } = frame
    const ratio = picture.naturalWidth / (picture.naturalHeight || 1) || 1
    const h = Math.min(frame.height * Math.min(wall.clientHeight, wall.clientWidth), wall.clientWidth * .66 / ratio)
    node.style.width = h * ratio + 'px'
    node.style.height = h + 'px'
    node.classList.toggle('dark', frame.dark)
    const x = h * ratio / Math.max(2, 2 * wall.clientWidth) + .008
    const y = h / Math.max(2, 2 * wall.clientHeight) + .008
    if (picture.naturalWidth) {
      frame.x = clamp(frame.x, x, 1 - x)
      frame.y = clamp(frame.y, y, 1 - y)
    }
    node.style.left = frame.x * 100 + '%'
    node.style.top = frame.y * 100 + '%'
    if (frame === selected) positionMenu()
  }
  const choose = frame => {
    if (selected) selected.node.setAttribute('aria-pressed', 'false')
    selected = frame
    if (frame) {
      frame.node.after(menu)
      frame.node.style.zIndex = String(++layer)
      frame.node.setAttribute('aria-pressed', 'true')
    }
    positionMenu()
  }
  const drop = frame => {
    if (!frame) return
    const target = frame.index
    choose(null)
    frame.picture.onload = null
    frames.delete(frame.node)
    frame.node.remove()
    gallery.children[target]?.focus({ preventScroll: true })
  }
  const hang = (i, start) => {
    const p = prints[i]
    if (!p) return
    const node = button('print', wall, p.name)
    const picture = image('', node, p.image, p.name)
    const frame = {
      node, picture, index: i,
      x: (start?.x ?? 50) / 100, y: (start?.y ?? 39) / 100,
      height: clamp((start?.height ?? 28) / 100, .13, .53), dark: !!start?.dark
    }
    frames.set(node, frame)
    node.setAttribute('aria-pressed', 'false')
    picture.onload = () => { if (node.isConnected) place(frame) }
    place(frame)
    if (!start) {
      choose(frame)
      node.focus({ preventScroll: true })
      if (!reduce.matches) node.animate([{ opacity: 0, scale: '.74' }, { opacity: 1, scale: '1' }], { duration, easing: 'ease-out' })
    }
  }
  const empty = () => {
    choose(null)
    frames.forEach(frame => { frame.picture.onload = null; frame.node.remove() })
    frames.clear()
  }
  const arrange = () => {
    empty()
    room = 0
    applyRoom()
    for (const print of options.layout || []) hang(print.index, print)
  }
  prints.forEach((p, i) => {
    const item = button('option', gallery, 'Add ' + p.name)
    const art = el('span', 'art', item)
    image('', art, p.image)
    el('span', 'add', art, '+ Add to wall')
    el('span', 'name', item, p.name)
    el('span', 'artist', item, p.artist)
    listen(item, 'click', () => hang(i))
  })
  listen(wall, 'pointerdown', e => {
    if (menu.contains(e.target) || !e.isPrimary || e.button !== 0) return
    const node = e.target.closest('.print')
    const frame = frames.get(node)
    choose(frame || null)
    if (!frame) return
    drag = { id: e.pointerId, frame, x: e.clientX, y: e.clientY, u: frame.x, v: frame.y }
    node.setPointerCapture(e.pointerId)
    node.classList.add('moving')
  })
  listen(wall, 'pointermove', e => {
    if (drag?.id !== e.pointerId) return
    drag.frame.x = drag.u + (e.clientX - drag.x) / wall.clientWidth
    drag.frame.y = drag.v + (e.clientY - drag.y) / wall.clientHeight
    place(drag.frame)
  })
  const stop = e => {
    if (drag?.id !== e.pointerId) return
    drag.frame.node.classList.remove('moving')
    drag = null
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(wall, type, stop)
  listen(wall, 'click', e => {
    const frame = frames.get(e.target.closest('.print'))
    if (frame) choose(frame)
  })
  listen(wall, 'keydown', e => {
    const frame = frames.get(e.target)
    if (e.key === 'Escape') { selected?.node.focus({ preventScroll: true }); choose(null); return }
    if (!frame) return
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); drop(frame); return }
    if (!e.key.startsWith('Arrow')) return
    choose(frame)
    e.preventDefault()
    const step = e.shiftKey ? .05 : .01
    if (e.key === 'ArrowLeft') frame.x -= step
    if (e.key === 'ArrowRight') frame.x += step
    if (e.key === 'ArrowUp') frame.y -= step
    if (e.key === 'ArrowDown') frame.y += step
    place(frame)
  })
  for (const [node, delta] of [[smaller, -.05], [larger, .05]]) listen(node, 'click', () => {
    if (!selected) return
    selected.height = clamp(selected.height + delta, .13, .53)
    place(selected)
  })
  listen(finish, 'click', () => { if (selected) { selected.dark = !selected.dark; place(selected) } })
  listen(remove, 'click', () => drop(selected))
  listen(change, 'click', () => { choose(null); room = (room + 1) % rooms.length; applyRoom() })
  listen(reset, 'click', arrange)
  listen(clear, 'click', empty)
  const observer = new win.ResizeObserver(() => frames.forEach(place))
  observer.observe(wall)
  arrange()
  return () => {
    empty()
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
