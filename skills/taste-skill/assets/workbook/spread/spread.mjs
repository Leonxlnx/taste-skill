const active = new WeakMap()

export function mount(root, options = {}) {
  active.get(root)?.()
  const doc = root.ownerDocument
  const win = doc.defaultView
  const find = selector => root.querySelector(selector)
  const make = tag => doc.createElement(tag)
  const capacity = options.capacity ?? 3
  const money = new Intl.NumberFormat(options.locale ?? 'en-US', {
    style: 'currency', currency: options.currency ?? 'USD',
    minimumFractionDigits: 2, maximumFractionDigits: 2
  })
  const price = cents => money.format(cents / 100)
  const items = [...root.querySelectorAll('button[data-item]')]
  const box = find('[data-box]')
  const lines = find('[data-lines]')
  const undo = find('[data-undo]')
  const review = find('[data-review]')
  const edit = find('[data-edit]')
  const count = find('[data-count]')
  const totals = [...root.querySelectorAll('[data-total]')]
  const status = find('[data-status]')
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const history = []
  const flights = new Map()
  const amounts = new Map()
  let zoom, total, reviewing = false

  const slots = Array.from({ length: capacity }, (_, i) => {
    const cell = make('li')
    const remove = make('button')
    const label = make('span')
    label.textContent = i + 1
    label.setAttribute('aria-hidden', 'true')
    remove.type = 'button'
    remove.hidden = true
    remove.textContent = '×'
    cell.append(label, remove)
    box.append(cell)
    return { cell, remove, item: null, art: new Map() }
  })

  for (const item of items) {
    const cents = Number(item.dataset.cents)
    amounts.set(item, cents)
    item.querySelector('[data-price]').textContent = price(cents)
  }

  function paint() {
    const picked = slots.filter(s => s.item)
    const full = picked.length === capacity
    total = picked.reduce((sum, s) => sum + amounts.get(s.item), 0)
    count.textContent = picked.length + ' of ' + capacity
    for (const value of totals) value.textContent = price(total)
    for (const item of items) item.setAttribute('aria-disabled', full)
    review.setAttribute('aria-disabled', !full)
    undo.setAttribute('aria-disabled', !history.length)
    slots.forEach(({ cell, remove, item }, i) => {
      remove.hidden = !item
      if (item) remove.setAttribute('aria-label', 'Remove ' + item.dataset.item + ' from slot ' + (i + 1))
      cell.firstElementChild.hidden = !!item
    })
  }

  function delta(from, to) {
    const x = from.left - to.left + (from.width - to.width) / 2
    const y = from.top - to.top + (from.height - to.height) / 2
    return 'translate(' + x + 'px,' + y + 'px) scale(' + from.width / to.width + ',' + from.height / to.height + ')'
  }

  function settle() {
    for (const land of flights.values()) land()
    zoom?.cancel()
  }

  // Each (slot, product) owns its print until the return flight lands.
  function transfer(slot, item) {
    const existing = slot.art.get(item)
    const art = existing ?? item.querySelector('[data-wrap]').cloneNode(true)
    if (flights.has(art)) {
      flights.get(art).animation.reverse()
      return
    }
    const adding = slot.item === item
    if (!existing) {
      slot.art.set(item, art)
      slot.cell.append(art)
    }
    let animation
    function land() {
      flights.delete(art)
      animation?.cancel()
      if (slot.item !== item) {
        art.remove()
        slot.art.delete(item)
      }
    }
    const from = item.querySelector('[data-wrap]').getBoundingClientRect()
    const to = slot.cell.getBoundingClientRect()
    if (reduced.matches || !art.animate || !from.width || !to.width) return land()
    const tilt = from.left < to.left ? 8 : -8
    const start = delta(from, to) + ' rotate(0deg)'
    const end = 'translate(0px,0px) scale(1,1) rotate(0deg)'
    const mid = {
      left: (from.left + to.left) / 2,
      top: (from.top + to.top) / 2 - Math.min(54, from.height / 6),
      width: (from.width + to.width) / 2,
      height: (from.height + to.height) / 2
    }
    const arc = delta(mid, to) + ' rotate(' + tilt + 'deg)'
    animation = art.animate([
      { transform: start, zIndex: 5 }, { transform: arc, zIndex: 5 },
      { transform: end, zIndex: 5 }
    ], {
      direction: adding ? 'normal' : 'reverse', duration: 540,
      easing: 'cubic-bezier(.42,0,.24,1)', fill: 'both'
    })
    land.animation = animation
    flights.set(art, land)
    animation.onfinish = () => {
      if (animation.playState === 'finished') land()
    }
  }

  function change(slot, item, restore = false) {
    zoom?.cancel()
    if (!restore) history.push([slot, slot.item])
    const moving = item ?? slot.item
    if (doc.activeElement === slot.remove) moving.focus()
    slot.item = item
    paint()
    transfer(slot, moving)
    if (status) status.textContent = moving.dataset.item + (item ? ' added. ' : ' removed. ') +
      count.textContent + '. ' + price(total) + '.'
  }

  function show(next) {
    const before = box.getBoundingClientRect()
    settle()
    reviewing = next
    root.toggleAttribute('data-reviewed', next)
    const selected = slots.map(s => s.item)
    if (next) {
      lines.replaceChildren()
      for (const item of new Set(selected)) {
        const n = selected.filter(product => product === item).length
        const row = make('li')
        const amount = make('span')
        amount.textContent = price(n * amounts.get(item))
        row.append(n + ' × ' + item.dataset.item, amount)
        lines.append(row)
      }
    }
    ;(next ? edit : review).focus()
    const after = box.getBoundingClientRect()
    if (!reduced.matches && box.animate && before.width && after.width) {
      zoom = box.animate([{ transform: delta(before, after) }, { transform: 'none' }],
        { duration: 490, easing: 'cubic-bezier(.2,.72,.24,1)' })
    }
    if (next) options.onReview?.(selected.map(item => item.dataset.item), total)
  }

  function click(event) {
    const button = event.target.closest('button')
    if (!button || button.getAttribute('aria-disabled') === 'true') return
    if (reviewing) {
      if (button === edit) show(false)
    } else if (button === review) show(true)
    else if (button === undo) change(...history.pop(), true)
    else if (amounts.has(button)) change(slots.find(s => !s.item), button)
    else {
      const slot = slots.find(s => s.remove === button)
      if (slot?.item) change(slot, null)
    }
  }

  const observer = win.ResizeObserver && new win.ResizeObserver(() => {
    for (const land of flights.values()) land()
  })
  observer?.observe(box)
  for (const item of items) observer?.observe(item)
  reduced.addEventListener('change', settle)
  root.addEventListener('click', click)
  root.addEventListener('scroll', settle, true)
  paint()

  function cleanup() {
    if (active.get(root) !== cleanup) return
    active.delete(root)
    root.removeEventListener('click', click)
    root.removeEventListener('scroll', settle, true)
    reduced.removeEventListener('change', settle)
    observer?.disconnect()
    settle()
    root.removeAttribute('data-reviewed')
    for (const slot of slots) slot.cell.remove()
    for (const button of [...items, undo, review]) button.removeAttribute('aria-disabled')
    for (const el of [lines, count, ...totals, status, ...items.map(i => i.querySelector('[data-price]'))]) {
      el?.replaceChildren()
    }
  }
  active.set(root, cleanup)
  return cleanup
}
