function element(parent, name, text, svg = false) {
  const doc = parent.ownerDocument
  const el = svg ? doc.createElementNS('http://www.w3.org/2000/svg', name) : doc.createElement(name)
  if (text != null) el.textContent = text
  parent.append(el)
  return el
}

function chair(parent, type, number) {
  const svg = element(parent, 'svg', null, true)
  svg.setAttribute('viewBox', '0 0 48 48')
  svg.setAttribute('aria-hidden', 'true')
  const path = (d, kind) => {
    const p = element(svg, 'path', null, true)
    p.setAttribute('d', d)
    if (kind) p.setAttribute('class', kind)
  }
  if (type === 'W') {
    path('M7 6H2V42H46V6H41V37H7Z')
    path('M8 9l4 4 5-8', 'wheel check')
    path('M22 5a4 4 0 1 0 .1 0M22 14l2 10h8l4 8 4-2M24 18h6M18 18a8 8 0 1 0 10 11', 'wheel')
  } else {
    path('M9 10Q9 5 15 5H33Q39 5 39 10V27Q39 30 36 31Q24 34 12 31Q9 30 9 27Z', 'pad')
    path('M7 30Q1 30 1 25V17a3 3 0 0 1 6 0ZM41 30Q47 30 47 25V17a3 3 0 0 0-6 0Z')
    path('M3 35Q3 31 8 32Q24 37 40 32Q45 31 45 35V37Q45 40 41 41Q24 46 7 41Q3 40 3 37Z', 'back')
    if (type === '#') path('M19 13l10 10M29 13L19 23', 'cut')
    else {
      const t = element(svg, 'text', number, true)
      t.setAttribute('x', 24)
      t.setAttribute('y', 23)
      path('M16 18l6 6 10-12', 'cut check')
    }
  }
}

export function mount(root, options = {}) {
  const { rows = [], formatPrice = String, initial = [], onChange, stage = 'Stage' } = options
  const el = root.ownerDocument.createElement('div')
  el.dataset.wbSeating = ''
  const plan = element(el, 'div')
  plan.className = 'plan'
  plan.setAttribute('role', 'group')
  plan.setAttribute('aria-label', options.label ?? 'Seats. Use arrow keys to move between seats.')
  const beam = element(plan, 'div')
  beam.className = 'beam'
  const front = element(plan, 'div')
  front.className = 'front'
  element(front, 'span', stage)

  const unit = 84 / Math.max(8, ...rows.map(row => row.seats.length))
  const height = 13 + unit * (1.7 + 1.14 * Math.max(0, rows.length - 1))
  plan.style.aspectRatio = '100 / ' + height
  plan.style.setProperty('--seat', unit + '%')
  front.style.height = 1300 / height + '%'
  const seats = new Map()
  const byRow = []
  const selected = new Set()

  rows.forEach(({ label, seats: layout, price }, row) => {
    const line = []
    const radius = Math.max(37, 4.4 * unit) + row * unit * 1.14
    const center = 13 + (1.1 + row * 1.14) * unit
    let number = 0
    for (let i = 0; i < layout.length; i++) {
      const type = layout[i]
      if (type === ' ') continue
      const angle = (i - (layout.length - 1) / 2) * unit / radius
      const x = 50 + radius * Math.sin(angle)
      const y = (center + radius * (Math.cos(angle) - 1)) * 100 / height
      const button = element(plan, 'button')
      const id = label + (++number)
      const wheelchair = type === 'W'
      const name = id + (wheelchair ? ', wheelchair space' : '')
      button.type = 'button'
      button.tabIndex = -1
      button.disabled = type === '#'
      button.style.left = x + '%'
      button.style.top = y + '%'
      button.style.setProperty('--angle', -angle + 'rad')
      button.setAttribute('aria-label', name + ', ' + (button.disabled ? 'taken' : formatPrice(price)))
      chair(button, type, number)
      if (!button.disabled) {
        const seat = { button, x, y, row, data: { id, price, wheelchair } }
        if (initial.includes(id)) selected.add(seat)
        button.setAttribute('aria-pressed', selected.has(seat))
        seats.set(button, seat)
        line.push(seat)
      }
    }
    byRow.push(line)
    const edge = (layout.length - 1) * unit / (2 * radius)
    const dx = radius * Math.sin(edge) + unit * .94
    for (const side of [-1, 1]) {
      const mark = element(plan, 'span', side < 0 ? label : formatPrice(price))
      mark.style.left = (50 + side * dx) + '%'
      mark.style.top = (center + radius * (Math.cos(edge) - 1)) * 100 / height + '%'
    }
  })

  const key = element(el, 'div')
  key.className = 'key'
  for (const [type, name] of [['.', 'Available'], ['#', 'Taken'], ['W', 'Wheelchair'], ['+', 'Selected']]) {
    const entry = element(key, 'span')
    entry.dataset.kind = type
    chair(entry, type)
    entry.append(name)
  }

  let active, hover, focused
  function aim() {
    const seat = hover || focused || [...selected].pop()
    beam.hidden = !seat
    if (seat) beam.style.clipPath = 'polygon(24% 0,76% 0,' + seat.x + '% ' + seat.y + '%)'
  }
  function stopAt(seat) {
    if (active) active.button.tabIndex = -1
    active = seat
    if (active) active.button.tabIndex = 0
  }
  function publish() {
    aim()
    const list = [...seats.values()].filter(s => selected.has(s)).map(s => ({ ...s.data }))
    onChange?.({ seats: list, total: list.reduce((sum, s) => sum + s.price, 0) })
  }
  plan.onpointerover = e => {
    if (e.pointerType === 'mouse' && seats.has(e.target)) {
      hover = seats.get(e.target)
      aim()
    }
  }
  plan.onpointerleave = () => { hover = null; aim() }
  function focusIn(e) {
    focused = seats.get(e.target)
    hover = null
    stopAt(focused)
    aim()
  }
  function focusOut() { focused = null; aim() }
  plan.addEventListener('focusin', focusIn)
  plan.addEventListener('focusout', focusOut)
  plan.onclick = e => {
    const seat = seats.get(e.target)
    if (!seat) return
    stopAt(seat)
    if (!selected.delete(seat)) selected.add(seat)
    seat.button.setAttribute('aria-pressed', selected.has(seat))
    publish()
  }
  plan.onkeydown = e => {
    const s = seats.get(e.target)
    if (!s || e.altKey || e.ctrlKey || e.metaKey) return
    const line = byRow[s.row]
    const i = line.indexOf(s)
    let next
    switch (e.key) {
      case 'Home': next = line[0]; break
      case 'End': next = line.at(-1); break
      case 'ArrowLeft': next = line[i-1]; break
      case 'ArrowRight': next = line[i+1]; break
      case 'ArrowUp':
      case 'ArrowDown': {
        const step = e.key === 'ArrowUp' ? -1 : 1
        let r = s.row + step
        while (byRow[r] && !byRow[r].length) r += step
        next = byRow[r]?.reduce((a,b) => Math.abs(a.x - s.x) <= Math.abs(b.x - s.x) ? a : b)
        break
      }
      default: return
    }
    e.preventDefault()
    next?.button.focus()
  }
  stopAt([...selected].pop() || seats.values().next().value)
  root.append(el)
  publish()
  function dispose() {
    el.remove()
    plan.removeEventListener('focusin', focusIn)
    plan.removeEventListener('focusout', focusOut)
    plan.onpointerover = plan.onpointerleave = plan.onclick = plan.onkeydown = null
  }
  dispose.clear = () => {
    if (!el.parentNode) return
    for (const s of selected) s.button.setAttribute('aria-pressed', 'false')
    selected.clear()
    publish()
  }
  return dispose
}
