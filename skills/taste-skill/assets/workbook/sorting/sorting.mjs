const active = new WeakMap()

export function mount(root, options = {}) {
  active.get(root)?.()
  const { locale = 'en-GB', currency = 'GBP', duration = 500 } = options
  const doc = root.ownerDocument
  const motion = doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)')
  const format = new Intl.NumberFormat(locale, {
    style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2
  })
  const money = n => format.format(n / 100)
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' })
  const get = sel => root.querySelector(sel)
  const all = sel => [...root.querySelectorAll(sel)]
  const body = get('[data-records]')
  const preview = get('[data-preview]')
  const copy = get('[data-copy]')
  const fallback = get('[data-csv]')
  const filters = all('[data-filter]')
  const sorts = all('[data-sort]')
  const pins = new Map()
  const make = (name, value = '') => {
    const node = doc.createElement(name)
    node.textContent = value
    return node
  }
  const rows = [...body.rows].map(tr => {
    const pin = tr.querySelector('[data-pin]')
    const item = tr.querySelector('[data-item]').textContent.trim()
    const time = tr.querySelector('time').dateTime
    const { status, cents } = tr.dataset
    const cost = Number(cents)
    const li = make('li')
    const button = make('button')
    const index = make('span')
    const bar = make('i')
    button.type = 'button'
    button.setAttribute('aria-label', 'Pin ' + item + ', ' + money(cost))
    button.append(index, make('span', item), make('span', money(cost)), bar)
    li.append(button)
    const row = { tr, li, item, time, status, cost, index, pin, button, bar }
    pins.set(pin, row)
    pins.set(button, row)
    return row
  })
  const peak = Math.max(1, ...rows.map(r => r.cost))
  for (const r of rows) r.bar.style.width = (100 * r.cost / peak) + '%'
  const pressed = button => button.getAttribute('aria-pressed') === 'true'
  const initialPin = rows.find(r => pressed(r.pin)) || rows[0]
  const initialFilter = filters.find(pressed)?.dataset.filter || ''
  const initialSort = sorts.find(b => b.parentElement.hasAttribute('aria-sort'))
  const initialDir = initialSort?.parentElement.getAttribute('aria-sort') === 'descending' ? -1 : 1
  const running = new Map()
  let shown, pinned, filter, key, dir, revision = 0, closed = false

  function stop() {
    for (const [node, animation] of running) {
      animation.cancel()
      if (node.hasAttribute('data-leaving')) {
        node.hidden = true
        node.inert = false
        node.removeAttribute('data-leaving')
      }
    }
    running.clear()
  }

  function updatePin() {
    revision++
    fallback.hidden = true
    get('[data-message]').textContent = ''
    for (const r of rows) {
      const current = r === pinned
      r.tr.toggleAttribute('data-selected', current)
      r.li.toggleAttribute('data-selected', current)
      r.pin.setAttribute('aria-pressed', String(current))
      r.button.setAttribute('aria-pressed', String(current))
    }
    const position = shown.indexOf(pinned) + 1
    get('[data-pinned]').textContent = pinned.item
    get('[data-position]').textContent = position ? 'Row ' + position + ' of ' + shown.length : 'Outside filter'
  }

  function render(animate) {
    const moving = animate && !motion.matches && body.animate && duration > 0
    const before = new Map()
    const lists = [[body, 'tr'], [preview, 'li']]
    if (moving) {
      for (const [list] of lists) {
        const top = list.getBoundingClientRect().top
        for (const node of list.children) {
          if (!node.hidden) before.set(node, {
            y: node.getBoundingClientRect().top - top,
            opacity: doc.defaultView.getComputedStyle(node).opacity
          })
        }
      }
    }
    stop()
    for (const b of filters) b.setAttribute('aria-pressed', String(b.dataset.filter === filter))
    for (const b of sorts) {
      if (b.dataset.sort === key) b.parentElement.setAttribute('aria-sort', dir > 0 ? 'ascending' : 'descending')
      else b.parentElement.removeAttribute('aria-sort')
    }
    shown = rows.filter(r => !filter || r.status === filter)
    if (key) shown.sort((a, b) => dir * (key === 'cost' ? a.cost - b.cost : collator.compare(a[key], b[key])))
    const total = records => money(records.reduce((sum, r) => sum + r.cost, 0))
    get('[data-total]').textContent = total(shown)
    get('[data-count]').textContent = shown.length + (shown.length === 1 ? ' cost' : ' costs')
    for (const out of all('[data-subtotal]')) {
      out.textContent = total(shown.filter(r => r.status === out.dataset.subtotal))
    }
    copy.disabled = !shown.length
    updatePin()
    const order = new Map(shown.map((r, i) => [r, i + 1]))
    for (const r of rows) {
      r.index.textContent = String(order.get(r) || 0).padStart(2, '0')
      for (const node of [r.tr, r.li]) {
        const removed = !order.has(r)
        const leaving = removed && before.has(node)
        node.hidden = removed && !leaving
        node.inert = leaving
        node.toggleAttribute('data-leaving', leaving)
      }
    }
    for (const [list, field] of lists) list.append(...shown.map(r => r[field]))
    if (!moving) return

    const moves = []
    for (const [list] of lists) {
      const top = list.getBoundingClientRect().top
      for (const node of list.children) {
        if (node.hidden) continue
        const old = before.get(node)
        const dy = old ? old.y - (node.getBoundingClientRect().top - top) : 14
        if (!node.inert && old?.opacity === '1' && Math.abs(dy) < 0.1) continue
        moves.push({ node, old, dy })
      }
    }
    for (const { node, old, dy } of moves) {
      const exit = node.inert
      const factor = exit ? .32 : !old ? .66 : node.hasAttribute('data-selected') ? 1.12 : 1
      const shift = y => 'translateY(' + y + 'px)'
      const animation = node.animate([
        { transform: shift(dy), opacity: old?.opacity ?? 0 },
        { transform: shift(exit ? dy - 7 : 0), opacity: exit ? 0 : 1 }
      ], { duration: duration * factor, easing: exit ? 'ease-out' : 'cubic-bezier(.22,.75,.22,1)', fill: 'both' })
      running.set(node, animation)
      animation.onfinish = () => {
        if (running.get(node) !== animation) return
        if (exit) {
          node.hidden = true
          node.inert = false
          node.removeAttribute('data-leaving')
        }
        animation.cancel()
        running.delete(node)
      }
    }
  }

  async function copyCSV() {
    const stamp = ++revision
    const quote = value => '"' + String(value).replace(/^[\s]*[=+@-]/, "'$&").replaceAll('"', '""') + '"'
    const csv = [
      ['Time', 'Item', 'Status', currency, 'Pinned'],
      ...shown.map(r => [r.time, r.item, r.status, (r.cost / 100).toFixed(2), r === pinned ? 'Yes' : 'No'])
    ].map(fields => fields.map(quote).join(',')).join('\r\n')
    try {
      await doc.defaultView.navigator.clipboard.writeText(csv)
      if (revision === stamp) get('[data-message]').textContent = 'Copied'
    } catch {
      if (revision !== stamp) return
      fallback.hidden = false
      fallback.value = csv
      fallback.focus()
      fallback.select()
      get('[data-message]').textContent = 'Ready to copy'
    }
  }

  function restore(animate) {
    pinned = initialPin
    filter = initialFilter
    key = initialSort?.dataset.sort
    dir = initialDir
    render(animate)
  }

  function click(event) {
    const b = event.target.closest('button')
    if (!b) return
    if (pins.has(b)) {
      pinned = pins.get(b)
      updatePin()
    } else if (filters.includes(b)) {
      filter = b.dataset.filter
      render(true)
    } else if (sorts.includes(b)) {
      dir = key === b.dataset.sort ? -dir : b.dataset.sort === 'cost' ? -1 : 1
      key = b.dataset.sort
      render(true)
    } else if (b.hasAttribute('data-restore')) restore(true)
    else if (b === copy) copyCSV()
  }

  function cleanup() {
    if (closed) return
    closed = true
    root.removeEventListener('click', click)
    motion.removeEventListener('change', stop)
    restore(false)
    body.append(...rows.map(r => r.tr))
    for (const r of rows) {
      r.tr.hidden = false
      r.tr.removeAttribute('data-selected')
      r.li.remove()
    }
    active.delete(root)
  }

  restore(false)
  root.addEventListener('click', click)
  motion.addEventListener('change', stop)
  active.set(root, cleanup)
  return cleanup
}
