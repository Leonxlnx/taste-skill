const mounted = new WeakMap()

export function mount(root, options={}) {
  const {shows, initial = [], festival = 'Festival', date, onSave} = options
  if (!shows?.length || new Set(shows.map(s => s.id)).size !== shows.length)
    throw new TypeError('Provide a lineup with unique show IDs')
  mounted.get(root)?.()

  const doc = root.ownerDocument, win = doc.defaultView
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const el = (tag, cls, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    return node
  }
  function button(cls, text, click) {
    const b = el('button', cls, text)
    b.type = 'button'
    b.onclick = click
    return b
  }

  const ui = el('section', '')
  ui.dataset.wbProcession = ''
  ui.ariaLabel = festival
  const head = el('header', 'p-head'), nav = el('nav', '')
  const line = button('', 'Lineup', () => view(false))
  const night = button('', '', () => view(true))
  const tray = el('span', 'p-tray'), count = el('span', '')
  tray.ariaHidden = 'true'
  night.append(tray, count)
  nav.append(line, night)
  head.append(el('strong', '', festival), el('span', '', date), nav)

  const scene = el('div', 'p-scene'), empty = el('p', '', 'Your night is empty')
  const foot = el('footer', ''), speak = el('span', 'p-live')
  speak.setAttribute('role', 'status')
  const prev = button('p-prev', '', () => shift(-1))
  const next = button('p-next', '', () => shift(1))
  prev.ariaLabel = 'Previous show'
  next.ariaLabel = 'Next show'
  const add = button('p-action', '', () => toggle(index))
  const back = button('', '', () => {
    draft = new Set(saved)
    view(false)
  })
  const save = button('p-action', 'Save night', () => {
    const ids = picks()
    saved = new Set(ids)
    view(false)
    speak.textContent = 'Night saved. ' + ids.length + ' shows.'
    onSave?.(ids)
  })
  foot.append(prev, add, next, back, save)
  scene.append(empty)
  ui.append(head, scene, foot, speak)

  // Each print has two lines of type and one of three cut-paper patterns.
  function print(show, i) {
    const art = el('span', 'p-print')
    art.ariaHidden = 'true'
    art.style.setProperty('--paper', show.paper)
    art.style.setProperty('--ink', show.ink)
    const detail = el('span', 'p-detail')
    detail.append(el('b', '', show.time), el('b', '', show.stage))
    const shape = el('span', 'p-motif p-' + ['coil', 'eye', 'turn'][i % 3])
    if (i % 6 >= 3) shape.classList.add('p-cut')
    for (let k = 0; k < 12; k++) {
      const strip = el('i', '')
      strip.style.setProperty('--i', k)
      shape.append(strip)
    }
    const svg = tag => doc.createElementNS('http://www.w3.org/2000/svg', tag)
    const type = svg('svg')
    type.setAttribute('viewBox', '0 0 100 130')
    show.lines.forEach((word, n) => {
      const text = svg('text')
      text.setAttribute('x', 3)
      text.setAttribute('y', [[92,125],[44,125],[44,77]][i % 3][n])
      text.setAttribute('textLength', 93)
      text.setAttribute('lengthAdjust', 'spacingAndGlyphs')
      text.textContent = word.toUpperCase()
      type.append(text)
    })
    art.append(detail, shape, type)
    return art
  }

  let index = Math.max(0, shows.findIndex(s => s.id === options.startAt))
  let wall = false, saved = new Set(shows.filter(s => initial.includes(s.id)).map(s => s.id))
  let draft = new Set(saved)
  const wrap = n => (n + shows.length) % shows.length
  const cards = shows.map((s, i) => {
    const tile = button('p-tile', '', event => {
      if (event.detail && swiped) return
      if (wall || index === i) toggle(i)
      else shift(tile.dataset.place === 'left' ? -1 : 1)
    })
    const thumb = el('span', 'p-thumb')
    const caption = el('span', 'p-caption', s.time)
    const art = print(s, i)
    tile.append(art, caption)
    thumb.append(art.cloneNode(true))
    return {tile, thumb, i, s, name:s.lines.join(' ')}
  })
  const ordered = [...cards].sort((a,b) => a.s.time.localeCompare(b.s.time))
  const picks = () => ordered.filter(c => draft.has(c.s.id)).map(c => c.s.id)
  for (const {tile, thumb} of ordered) {
    scene.append(tile)
    tray.append(thumb)
  }

  // Read live geometry before cancelling, including any interrupted departures.
  const playing = new Set()
  function stop() {
    for (const a of playing) a.cancel()
    playing.clear()
  }
  function read(node) {
    const {x,y,width} = node.getBoundingClientRect()
    const style = win.getComputedStyle(node)
    return {x,y,width, opacity:style.visibility === 'hidden' ? 0 : +style.opacity}
  }
  const measure = () => cards.map(c => [read(c.tile),read(c.thumb)])
  function fly(node, start, end, target, duration) {
    if (!target.width || !start.width || !end.width) return
    const frame = r => ({
      visibility: 'visible', opacity: r.opacity,
      transform: `translate(${r.x-target.x}px,${r.y-target.y}px) scale(${r.width/target.width})`
    })
    const a = node.animate([frame(start),frame(end)], {
      duration, easing:'cubic-bezier(.22,.74,.18,1)'
    })
    playing.add(a)
    a.onfinish = () => playing.delete(a)
  }
  function reflow(old, direction) {
    const now = measure()
    cards.forEach(({tile,thumb}, i) => {
      let [a,t] = old[i], [b,u] = now[i]
      const move = (r,d) => ({...r, x:r.x+d*r.width, opacity:0})
      if (a.opacity || b.opacity) {
        const from = a.opacity ? a : !direction && t.opacity ? t : move(b,direction || .18)
        const to = b.opacity ? b : !direction && u.opacity ? u : move(a,-direction || -.18)
        if (from.x !== to.x || from.y !== to.y || from.width !== to.width || from.opacity !== to.opacity)
          fly(tile, from, to, b, direction ? 470 : 550)
      }
      if (!wall && !direction && a.opacity && b.opacity) {
        if (u.opacity && (!t.opacity || t.x !== u.x))
          fly(thumb, t.opacity ? t : a, u, u, 510)
        if (!u.opacity && t.opacity) fly(thumb, t, b, u, 410)
      }
    })
  }

  function draw(direction=0, animate=true) {
    const old = animate && !motion.matches && ui.animate && measure()
    stop()
    scene.style.transform = ''
    ui.classList.toggle('p-wall',wall)
    scene.style.setProperty('--n', Math.max(1,draft.size))
    line.setAttribute('aria-pressed',!wall)
    night.setAttribute('aria-pressed',wall)
    const dirty = saved.size !== draft.size || picks().some(id => !saved.has(id))
    count.textContent = 'My night (' + draft.size + ')'
    prev.hidden = next.hidden = wall || cards.length < 2
    add.hidden = wall
    save.hidden = !wall || !dirty
    back.hidden = !wall
    back.textContent = dirty ? 'Cancel changes' : 'Back to lineup'
    empty.hidden = !wall || draft.size > 0
    add.textContent = draft.has(shows[index].id) ? '− Remove from night' : '+ Add to my night'

    for (const {s,i,tile,thumb,name} of cards) {
      const yes = draft.has(s.id)
      const place = wall ? (yes ? 'wall' : 'off') :
        i === index ? 'front' : i === wrap(index+1) ? 'right' :
          i === wrap(index-1) ? 'left' : 'off'
      tile.dataset.place = place
      tile.inert = place === 'off'
      tile.tabIndex = place === 'front' || place === 'wall' ? 0 : -1
      tile.classList.toggle('p-chosen',yes)
      thumb.classList.toggle('p-away',!yes || wall)
      const verb = !wall && i !== index ? 'Show ' : yes ? 'Remove ' : 'Add '
      tile.ariaLabel = verb + name + ', ' + s.time + ', ' + s.stage
    }
    if (old) reflow(old,direction)
  }

  function view(showWall) {
    if (showWall === wall) return
    wall = showWall
    draw()
    const target = wall ? night : line
    target.focus()
  }
  function shift(step) {
    if (wall || cards.length < 2) return
    const follow = scene.contains(doc.activeElement)
    index = wrap(index + step)
    draw(step)
    if (follow) cards[index].tile.focus({preventScroll:true})
    const {name,s} = cards[index]
    speak.textContent = name + ', ' + s.time + ', ' + s.stage
  }
  function toggle(i) {
    const {name,s,tile} = cards[i]
    const before = picks().indexOf(s.id)
    if (before < 0) draft.add(s.id)
    else draft.delete(s.id)
    const follow = wall && doc.activeElement === tile
    draw()
    speak.textContent = name + (before < 0 ? ' added. ' : ' removed. ') + draft.size + ' selected.'
    if (follow) {
      const rest = ordered.filter(c => draft.has(c.s.id))
      const nextTile = (rest[before] || rest.at(-1))?.tile || back
      nextTile.focus()
    }
  }
  ui.onkeydown = e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (wall && e.key === 'Escape') back.click()
    else if (!wall && ['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault()
      shift(e.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  let drag, swiped = false
  scene.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return
    swiped = false
    if (wall || cards.length < 2) return
    drag = e
    e.target.setPointerCapture?.(e.pointerId)
  }
  scene.onpointermove = e => {
    if (drag?.pointerId !== e.pointerId) return
    const dx = e.clientX-drag.clientX
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY-drag.clientY)) swiped = true
    if (swiped && !motion.matches)
      scene.style.transform = 'translateX(' + Math.max(-100,Math.min(100,dx*.55)) + 'px)'
  }
  scene.onpointerup = scene.onpointercancel = e => {
    if (drag?.pointerId !== e.pointerId) return
    const dx = e.clientX-drag.clientX
    if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(e.clientY-drag.clientY)) swiped = true
    drag = null
    if (swiped && e.type === 'pointerup' && Math.abs(dx) > 32) shift(dx < 0 ? 1 : -1)
    else if (swiped) draw()
  }

  root.append(ui)
  draw(0,false)
  motion.addEventListener('change',stop)
  win.addEventListener('resize',stop)
  let width = ui.clientWidth
  const observer = new win.ResizeObserver(() => {
    if (width !== ui.clientWidth) stop()
    width = ui.clientWidth
  })
  observer.observe(ui)
  function cleanup() {
    if (mounted.get(root) !== cleanup) return
    mounted.delete(root)
    motion.removeEventListener('change',stop)
    win.removeEventListener('resize',stop)
    observer.disconnect()
    stop()
    ui.remove()
  }
  mounted.set(root,cleanup)
  return cleanup
}
