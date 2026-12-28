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
  const shell = el('div', 'photo-honeycomb', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#122c36')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#f3eedc')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#f2bc57')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 390
  shell.style.setProperty('--duration', duration + 'ms')
  const prints = Array.isArray(options.prints) ? options.prints.filter(p => p?.image).slice(0, 12) : []
  if (!prints.length) return () => shell.remove()
  const side = Number.isFinite(options.side) ? clamp(options.side, 1, 200) : 14
  const cells = new Map(), nodes = new Map()
  const start = () => {
    cells.clear()
    for (const cell of options.layout || []) {
      if (!Number.isInteger(cell?.q) || !Number.isInteger(cell?.r)) continue
      cells.set(cell.q + ':' + cell.r, Math.abs(cell.print || 0) % prints.length)
    }
    if (!cells.size) cells.set('0:0', 0)
  }
  start()
  let preview = false, picked = '', next = cells.size % prints.length
  image('room', shell, options.room)
  const status = el('div', 'summary', shell)
  el('strong', '', status, options.title)
  const count = el('span', '', status)
  count.setAttribute('aria-live', 'polite')
  const reset = button('reset', shell, '', 'Reset')
  const stage = el('div', 'stage', shell)
  const width = el('div', 'ruler horizontal', shell)
  const height = el('div', 'ruler vertical', shell)
  const modes = el('div', 'modes', shell)
  const design = button('mode', modes, '', 'Arrange')
  const view = button('mode', modes, '', 'On wall')
  view.hidden = !options.room
  const sheet = el('div', 'shade', shell)
  const wheel = el('div', 'wheel', sheet)
  wheel.setAttribute('role', 'dialog')
  wheel.setAttribute('aria-label', 'Choose a print')
  wheel.setAttribute('aria-modal', 'true')
  sheet.hidden = true
  const swatches = prints.map((print, i) => {
    const b = button('swatch', wheel, print.name)
    b.dataset.index = String(i)
    const a = (i / Math.max(1, prints.length - 1) - .5) * 4.54
    b.style.left = 50 + 39 * Math.sin(a) + '%'
    b.style.top = 50 - 39 * Math.cos(a) + '%'
    image('', b, print.image)
    return b
  })
  const sample = el('div', 'sample', wheel)
  const title = el('strong', '', wheel)
  const remove = button('remove', wheel, '', 'Remove')
  const close = button('done', wheel, 'Close print picker', '×')

  // Flat-topped hexagons use axial coordinates. Keep existing nodes to animate the reflow.
  const neighbors = [[0, 1], [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1]]
  const point = key => {
    const [q, r] = key.split(':').map(Number)
    return [1.5 * q, Math.sqrt(3) * (r + q / 2)]
  }
  const metrics = () => {
    const points = [...cells.keys()].map(point)
    const x = points.map(v => v[0]), y = points.map(v => v[1])
    const w = Math.max(...x) - Math.min(...x) + 2
    const h = Math.max(...y) - Math.min(...y) + Math.sqrt(3)
    const cx = (Math.max(...x) + Math.min(...x)) / 2
    const cy = (Math.max(...y) + Math.min(...y)) / 2
    const W = shell.clientWidth, H = shell.clientHeight
    const scale = preview ? Math.min(W * .6 / w, H * .34 / h) :
      Math.max(1, Math.min((W - (W < 620 ? 30 : 80)) / (w + 3), H * .69 / (h + 3.47), Math.min(W, H * 1.65) * .066))
    for (const [key, b] of nodes) {
      const [x, y] = point(key)
      b.style.left = (x - cx) * scale + 'px'
      b.style.top = (y - cy) * scale + 'px'
    }
    stage.style.setProperty('--diameter', scale * 2 + 'px')
    width.style.width = w * scale + 'px'
    height.style.width = h * scale + 'px'
    width.textContent = Math.round(w * side * 10) / 10 + ' cm'
    height.textContent = Math.round(h * side * 10) / 10 + ' cm'
    if (picked) placeWheel()
  }
  const draw = () => {
    const keys = new Set(cells.keys())
    if (!preview) for (const key of cells.keys()) {
      const [q, r] = key.split(':').map(Number)
      for (const [dx, dy] of neighbors) keys.add((q + dx) + ':' + (r + dy))
    }
    for (const [key, b] of nodes) if (!keys.has(key)) {
      b.remove()
      nodes.delete(key)
    }
    for (const key of keys) {
      const filled = cells.has(key), i = filled ? cells.get(key) : next
      let tile = nodes.get(key)
      if (!tile) {
        tile = button('tile', stage)
        tile.dataset.key = key
        nodes.set(key, tile)
      }
      tile.classList.toggle('empty', !filled)
      tile.disabled = preview
      tile.setAttribute('aria-label', (filled ? 'Change ' : 'Add ') + prints[i].name)
      if (tile.dataset.image !== String(i)) {
        tile.dataset.image = String(i)
        tile.replaceChildren()
        image('', tile, prints[i].image)
      }
    }
    count.textContent = cells.size + (cells.size === 1 ? ' print' : ' prints')
    shell.classList.toggle('preview', preview)
    width.hidden = height.hidden = reset.hidden = preview
    design.setAttribute('aria-pressed', String(!preview))
    view.setAttribute('aria-pressed', String(preview))
    metrics()
  }
  const placeWheel = () => {
    const s = shell.getBoundingClientRect()
    const c = nodes.get(picked).getBoundingClientRect()
    const r = wheel.offsetWidth / 2 + 5
    wheel.style.left = clamp(c.left - s.left + c.width / 2, r, s.width - r) + 'px'
    wheel.style.top = clamp(c.top - s.top + c.height / 2, r, s.height - r) + 'px'
  }
  const focus = node => node?.focus({ preventScroll: true })
  const dismiss = () => {
    sheet.hidden = true
    for (const n of [stage, modes, reset]) n.inert = false
    const target = nodes.get(picked)
    picked = ''
    focus(target || design)
  }
  const inspect = i => {
    sample.replaceChildren()
    image('', sample, prints[i].image)
    title.textContent = prints[i].name
  }
  listen(stage, 'click', e => {
    const b = e.target.closest('button')
    if (!b || preview) return
    const key = b.dataset.key
    if (!cells.has(key)) {
      cells.set(key, next)
      next = (next + 1) % prints.length
      draw()
      if (!reduce.matches) b.animate([{ scale: '.74' }, { scale: '1' }], { duration, easing: 'ease-out' })
    } else {
      picked = key
      const i = cells.get(key)
      swatches.forEach((s, j) => s.setAttribute('aria-pressed', String(j === i)))
      inspect(i)
      remove.hidden = cells.size === 1
      sheet.hidden = false
      for (const n of [stage, modes, reset]) n.inert = true
      placeWheel()
      focus(swatches[i])
      if (!reduce.matches) wheel.animate([{ opacity: 0, scale: '.64' }, { opacity: 1, scale: '1' }], { duration, easing: 'cubic-bezier(.15,.83,.3,1)' })
    }
  })
  for (const [i, node] of swatches.entries()) {
    listen(node, 'pointerenter', () => inspect(i))
    listen(node, 'focus', () => inspect(i))
    listen(node, 'click', () => {
      cells.set(picked, i)
      next = i
      dismiss()
      draw()
    })
  }
  listen(remove, 'click', () => {
    if (cells.size < 2) return
    cells.delete(picked)
    dismiss()
    draw()
    focus(nodes.get(cells.keys().next().value))
  })
  listen(close, 'click', dismiss)
  listen(sheet, 'click', e => { if (e.target === sheet) dismiss() })
  listen(wheel, 'keydown', e => {
    if (e.key === 'Escape') dismiss()
    if (e.key === 'Tab') {
      if (e.shiftKey && e.target === swatches[0]) { e.preventDefault(); focus(close) }
      if (!e.shiftKey && e.target === close) { e.preventDefault(); focus(swatches[0]) }
    }
    const i = swatches.indexOf(e.target)
    if (i !== -1 && e.key.startsWith('Arrow')) {
      e.preventDefault()
      focus(swatches[(i + (/Right|Down/.test(e.key) ? 1 : -1) + swatches.length) % swatches.length])
    }
  })
  listen(reset, 'click', () => { start(); next = cells.size % prints.length; draw() })
  listen(design, 'click', () => { preview = false; draw() })
  listen(view, 'click', () => { preview = true; draw() })
  const observer = new win.ResizeObserver(metrics)
  draw()
  observer.observe(shell)
  return () => {
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
