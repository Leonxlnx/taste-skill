const mounted = new WeakMap()

export function mount(root, options = {}) {
  const rows = options.records.map(row => ({ ...row }))
  const values = key => [...new Set(rows.map(row => row[key]))]
  const days = values('day'), sites = values('habitat'), species = values('species')
  const ids = rows.map(r => [days.indexOf(r.day), sites.indexOf(r.habitat), species.indexOf(r.species)].join(''))
  if (days.length !== 3 || sites.length !== 3 || species.length > 3 ||
      rows.length !== 9 * species.length || new Set(ids).size !== rows.length) {
    throw new RangeError('Provide one observation per species, day and habitat, with three days and three habitats.')
  }

  mounted.get(root)?.()
  const $ = selector => root.querySelector(selector)
  const plot = $('[data-plot]')
  const form = $('form')
  const input = form.querySelector('input[type=number]')
  const review = $('[data-review]')
  const controls = [...root.querySelectorAll('[data-by]')]
  const events = new AbortController()
  const listen = (el, type, fn) => el.addEventListener(type, fn, { signal: events.signal })
  const element = (parent, tag, name) => {
    const node = root.ownerDocument.createElement(tag)
    node.className = name
    parent.append(node)
    return node
  }
  let by = 'day'
  let active = rows[options.start] || rows.find(r => r.count == null) || rows[0]
  const axis = () => by === 'day' ? days : sites
  const group = r => axis().indexOf(r[by])
  const slot = r => (by === 'day' ? sites.indexOf(r.habitat) : days.indexOf(r.day)) *
    species.length + species.indexOf(r.species)
  const pending = r => r.count == null || (r.tally != null && r.count !== r.tally)
  const other = () => rows.find(r => r !== active && pending(r))
  const track = element(plot, 'div', 'fw-track')
  const reduced = root.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')
  // Changing the preference also has to end in-flight moves and visibility delays.
  function stopMotion() {
    if (!reduced?.matches) return
    for (const transition of track.getAnimations?.({ subtree: true }) || []) {
      if (transition.transitionProperty) transition.cancel()
    }
  }
  if (reduced) listen(reduced, 'change', stopMotion)
  const hubs = days.map((_, i) => {
    const hub = element(track, 'div', 'fw-hub')
    hub.style.setProperty('--fw-i', i)
    return [element(hub, 'b', 'fw-total'), element(hub, 'span', 'fw-label')]
  })
  const marks = rows.map(r => {
    const arm = element(track, 'div', 'fw-arm')
    arm.style.setProperty('--fw-fill', 'var(--fw-' + species.indexOf(r.species) + ',currentColor)')
    const key = element(arm, 'button', 'fw-key')
    key.type = 'button'
    listen(key, 'click', () => select(r))
    return { arm, key, tip: element(key, 'span', 'fw-tip') }
  })

  function select(row, saved = false) {
    active = row
    input.value = row.count ?? ''
    track.style.setProperty('--fw-pos', group(row))
    marks.forEach(({ arm, key }, i) => {
      const current = rows[i] === row
      arm.toggleAttribute('data-visible', group(rows[i]) === group(row))
      arm.toggleAttribute('data-picked', current)
      key.tabIndex = current ? 0 : -1
      key.setAttribute('aria-pressed', String(current))
    })
    const next = other()
    if (review) review.hidden = !next
    options.onSelect?.({ ...row }, { saved, next: next && { ...next }, by })
  }

  function draw() {
    const max = Math.max(1, options.scale || 0, ...rows.map(r => r.count))
    controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.by === by)))
    hubs.forEach(([total, label], i) => {
      total.textContent = rows.reduce((sum, r) => sum + (group(r) === i ? r.count || 0 : 0), 0)
      label.textContent = axis()[i]
    })
    marks.forEach(({ arm, key, tip }, i) => {
      const r = rows[i]
      arm.style.setProperty('--fw-i', group(r))
      arm.style.setProperty('--fw-a', (slot(r) * 120 / species.length) + 'deg')
      key.style.setProperty('--fw-value', (r.count || 0) / max)
      tip.textContent = r.count ?? '+'
      key.title = [r.species, r.day, r.habitat, r.count ?? 'Uncounted'].join(', ')
      key.setAttribute('aria-label', key.title)
    })
    stopMotion()
  }

  function move(dx, dy, focus) {
    const size = 3 * species.length
    const i = (group(active) + dy + 3) % 3
    const j = (slot(active) + dx + size) % size
    const index = rows.findIndex(r => group(r) === i && slot(r) === j)
    select(rows[index])
    if (focus) marks[index].key.focus({ preventScroll: true })
  }

  controls.forEach(button => listen(button, 'click', () => {
    if (by === button.dataset.by) return
    const draft = input.value
    by = button.dataset.by
    draw()
    select(active)
    input.value = draft
  }))
  for (const button of root.querySelectorAll('[data-step]')) {
    listen(button, 'click', () => move(0, Number(button.dataset.step), false))
  }
  if (review) listen(review, 'click', () => {
    if (other()) select(other())
    input.focus()
    input.select()
  })
  listen(track, 'keydown', e => {
    const delta = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]
    if (!delta || e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    move(...delta, true)
  })
  listen(form, 'submit', e => {
    e.preventDefault()
    const n = input.valueAsNumber
    if (!Number.isSafeInteger(n) || n < 0) return
    active.count = n
    draw()
    select(active, true)
  })

  function cleanup() {
    if (events.signal.aborted) return
    events.abort()
    track.remove()
    mounted.delete(root)
  }
  mounted.set(root, cleanup)
  draw()
  select(active)
  return cleanup
}
