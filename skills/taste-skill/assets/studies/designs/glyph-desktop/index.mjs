export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  function make(tag, host, name, value) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (value != null) node.textContent = value
    host.append(node)
    return node
  }
  const desk = make('div', root, 'glyph-desktop')
  const paper = options.paper || '#f4ecd8'
  const ink = options.ink || '#28251f'
  const palette = options.colors?.length ? options.colors : [ink]
  const families = options.families?.length ? options.families : ['Fraunces']
  const letters = Array.from(options.letters || 'AaBb').filter(s => s.trim())
  desk.style.setProperty('--gd-paper', paper)
  desk.style.setProperty('--gd-ink', ink)
  const menu = make('div', desk, 'gd-menu')
  menu.setAttribute('role', 'group')
  menu.setAttribute('aria-label', 'Edit glyph')
  menu.hidden = true
  const top = make('div', menu, 'gd-top')
  const label = make('span', top, 'gd-family')
  const escape = make('button', top, 'gd-dismiss', '×')
  escape.setAttribute('aria-label', 'Close glyph editor')
  const sizeRow = make('label', menu, 'gd-size', 'Size')
  const size = make('input', sizeRow, 'gd-range')
  size.type = 'range'
  size.min = '54'
  size.max = '180'
  const change = make('button', menu, 'gd-item', 'Change glyph')
  const copy = make('button', menu, 'gd-item', 'Duplicate')
  const remove = make('button', menu, 'gd-item', 'Delete')
  const items = []
  let current = null, level = 1
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
  function position(item) {
    const x = item.node.offsetWidth / 2
    const y = item.node.offsetHeight / 2
    const left = clamp(item.x * desk.clientWidth, x, desk.clientWidth - x)
    const top = clamp(item.y * desk.clientHeight, y, desk.clientHeight - y)
    item.node.style.left = left + 'px'
    item.node.style.top = top + 'px'
  }
  function placeMenu() {
    if (!current) return
    const target = current.node
    const width = menu.offsetWidth, height = menu.offsetHeight
    const right = target.offsetLeft + target.offsetWidth / 2 + 5
    const before = target.offsetLeft - target.offsetWidth / 2 - width - 5
    const stacked = before < 6 && right + width + 6 > desk.clientWidth
    const left = stacked ? target.offsetLeft - width / 2 :
      right + width + 6 < desk.clientWidth ? right : before
    const edge = target.offsetHeight / 2 + 5
    const top = !stacked ? target.offsetTop - target.offsetHeight * .35 :
      target.offsetTop + edge + height < desk.clientHeight ? target.offsetTop + edge :
        target.offsetTop - edge - height
    menu.style.left = clamp(left, 6, desk.clientWidth - width - 6) + 'px'
    menu.style.top = clamp(top, 6, desk.clientHeight - height - 6) + 'px'
  }
  function close(focus) {
    if (!current) return
    current.node.setAttribute('aria-expanded', 'false')
    if (focus) current.node.focus({ preventScroll: true })
    menu.hidden = true
    current = null
  }
  function open(item, focus) {
    close(false)
    current = item
    item.node.setAttribute('aria-expanded', 'true')
    item.node.style.zIndex = String(++level)
    menu.style.zIndex = String(level + 1)
    label.textContent = item.family
    size.value = String(item.size)
    menu.hidden = false
    placeMenu()
    if (focus) size.focus({ preventScroll: true })
  }
  function letter(item, text) {
    item.glyph.textContent = text
    item.node.setAttribute('aria-label', text + ' in ' + item.family)
  }
  function add(text, family, color, scale, i, original) {
    const node = make('button', desk, 'gd-letter')
    node.setAttribute('aria-expanded', 'false')
    const glyph = make('span', node, 'gd-char', text)
    glyph.style.fontFamily = family
    glyph.style.color = color
    glyph.style.fontStyle = original?.glyph.style.fontStyle || (i % 5 === 3 ? 'italic' : 'normal')
    glyph.style.fontWeight = original?.glyph.style.fontWeight || String([790, 390, 540, 860, 670][i % 5])
    node.style.setProperty('--gd-scale', String(scale / 100))
    make('span', node, 'gd-caption', family)
    const item = { node, glyph, family, color, size: scale, i, fixed: Boolean(original), x: 0, y: 0 }
    items.push(item)
    letter(item, text)
    if (original) {
      item.x = original.x + (original.x > .8 ? -.13 : .13)
      item.y = original.y + (original.y > .82 ? -.11 : .11)
      position(item)
    }
    let drag = null, moved = false
    node.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary) return
      close(false)
      node.style.zIndex = String(++level)
      drag = { startX: event.clientX, startY: event.clientY, x: node.offsetLeft, y: node.offsetTop }
      moved = false
      node.setPointerCapture(event.pointerId)
    })
    node.addEventListener('pointermove', event => {
      if (!drag || !node.hasPointerCapture(event.pointerId)) return
      const x = event.clientX - drag.startX, y = event.clientY - drag.startY
      if (!moved && Math.hypot(x, y) < 4) return
      moved = true
      item.fixed = true
      item.x = clamp((drag.x + x) / desk.clientWidth, 0, 1)
      item.y = clamp((drag.y + y) / desk.clientHeight, 0, 1)
      position(item)
    })
    node.addEventListener('lostpointercapture', () => { drag = null })
    node.addEventListener('click', event => {
      if (!moved || event.detail === 0) open(item, event.detail === 0)
      moved = false
    })
    node.addEventListener('keydown', event => {
      const axes = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
      if (!Object.hasOwn(axes, event.key)) return
      event.preventDefault()
      const [x, y] = axes[event.key]
      const step = event.shiftKey ? 30 : 8
      item.fixed = true
      item.x = clamp((node.offsetLeft + x * step) / desk.clientWidth, 0, 1)
      item.y = clamp((node.offsetTop + y * step) / desk.clientHeight, 0, 1)
      position(item)
      placeMenu()
    })
    return item
  }
  letters.forEach((text, i) => add(text, families[i % families.length], palette[(i * 3 + Math.floor(i / 4)) % palette.length],
    clamp(options.size || 100, 54, 180), i))
  function layout() {
    const cols = Math.max(1, Math.ceil(Math.sqrt(letters.length * desk.clientWidth / Math.max(1, desk.clientHeight))))
    const rows = Math.ceil(letters.length / cols)
    const cell = Math.min(desk.clientWidth / cols, desk.clientHeight / rows)
    desk.style.setProperty('--gd-cell', cell + 'px')
    for (const item of items) {
      if (!item.fixed) {
        const { i } = item
        item.x = ((i % cols) + .5 + .13 * Math.sin(i * 5.3)) / cols
        item.y = (Math.floor(i / cols) + .5 + .11 * Math.cos(i * 7.7)) / rows
      }
      position(item)
    }
    placeMenu()
  }
  size.addEventListener('input', () => {
    if (!current) return
    current.size = size.valueAsNumber
    current.node.style.setProperty('--gd-scale', String(current.size / 100))
    position(current)
    placeMenu()
  })
  change.addEventListener('click', () => {
    if (!current) return
    const sequence = Array.from(new Set(letters.concat(Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'))))
    letter(current, sequence[(sequence.indexOf(current.glyph.textContent) + 1) % sequence.length])
  })
  copy.addEventListener('click', () => {
    if (!current) return
    open(add(current.glyph.textContent, current.family, current.color, current.size, current.i, current), true)
  })
  remove.addEventListener('click', () => {
    if (!current) return
    const target = current.node
    items.splice(items.indexOf(current), 1)
    close(false)
    target.remove()
    items[0]?.node.focus({ preventScroll: true })
  })
  escape.addEventListener('click', () => close(true))
  desk.addEventListener('pointerdown', event => { if (event.target === desk) close(false) })
  desk.addEventListener('keydown', event => { if (event.key === 'Escape') close(true) })
  const resize = new win.ResizeObserver(layout)
  resize.observe(desk)
  layout()
  return () => {
    resize.disconnect()
    desk.remove()
  }
}
