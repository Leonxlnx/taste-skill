const instances = new WeakMap()
const clamp = x => Math.min(1, Math.max(0, x))

/** Two opposing ink passes. Publish only settled choices, never partial drags. */
export function mount(root, options = {}) {
  instances.get(root)?.()
  const inks = [...root.querySelectorAll(':scope > [data-ink]')]
  const tabs = inks.map(ink => ink.querySelector('[data-tab]'))
  if (inks.length !== 2 || tabs.some(tab => !tab) ||
      inks.some(ink => !ink.querySelector('[data-plate]'))) {
    throw new TypeError('Expected two inks, each with a plate and tab')
  }

  const original = tabs.map(tab => tab.getAttribute('aria-pressed'))
  const active = original.map(value => value !== 'false')
  if (!active.some(Boolean)) active.fill(true)
  const controller = new AbortController()
  const listen = (node, type, fn) =>
    node.addEventListener(type, fn, { signal: controller.signal })
  let drag, skipClick

  function paint(levels) {
    inks.forEach((ink, i) => {
      const edge = i ? 1 - levels[i] : levels[i]
      ink.style.setProperty('--wb-edge', edge * 100 + '%')
      ink.style.setProperty('--wb-alone', 1 - levels[1 - i])
    })
  }

  function publish() {
    paint(active.map(Number))
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', active[i]))
    options.onChange?.(inks.filter((_, i) => active[i]).map(ink => ink.dataset.ink))
  }

  function select(i, value) {
    if (active[i] === value) return paint(active.map(Number))
    active[i] = value
    if (!value) active[1 - i] = true
    publish()
  }

  function release() {
    if (!drag) return
    const { id, i, moved } = drag
    drag = null
    if (moved) skipClick = true
    root.removeAttribute('data-wb-drag')
    if (tabs[i].hasPointerCapture(id)) tabs[i].releasePointerCapture(id)
  }

  function cancel() {
    if (!drag) return
    release()
    skipClick = true
    paint(active.map(Number))
  }

  function start(e, i) {
    if (drag || !e.isPrimary || e.button !== 0) return
    skipClick = false
    const vertical = getComputedStyle(root).getPropertyValue('--wb-axis').trim() === 'y'
    const [point, side, size] = vertical
      ? ['clientY', 'top', 'height'] : ['clientX', 'left', 'width']
    const frame = root.getBoundingClientRect()
    if (!frame[size]) return
    // Pick up a moving pass exactly where it is visible.
    const levels = tabs.map((tab, index) => {
      const r = tab.getBoundingClientRect()
      const x = clamp((r[side] + r[size] / 2 - frame[side]) / frame[size])
      return index ? 1 - x : x
    })
    tabs[i].setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, i, point, size, start: e[point], levels, length: frame[size] }
  }

  function move(e) {
    if (drag?.id !== e.pointerId) return
    const { point, size, start, i, levels } = drag
    const distance = e[point] - start
    if (!drag.moved && Math.abs(distance) < 4) return
    const length = root.getBoundingClientRect()[size]
    if (!length || Math.abs(length - drag.length) > 1) return cancel()
    drag.moved = true
    root.setAttribute('data-wb-drag', '')
    const amount = clamp(levels[i] + (i ? -1 : 1) * distance / length)
    drag.amount = amount
    const preview = levels.slice()
    preview[i] = amount
    // A pass lifted from a single-ink print exposes the other ink.
    const goal = amount > levels[i] ? Number(active[1 - i]) : 1
    const span = amount > levels[i] ? 1 - levels[i] : levels[i]
    if (span) preview[1 - i] += (goal - levels[1 - i]) * Math.abs(amount - levels[i]) / span
    paint(preview)
  }

  tabs.forEach((tab, i) => {
    listen(tab, 'pointerdown', e => start(e, i))
    listen(tab, 'pointermove', move)
    listen(tab, 'pointerup', e => {
      if (drag?.id !== e.pointerId) return
      move(e)
      if (!drag) return
      const { moved, amount } = drag
      release()
      if (moved) select(i, amount >= 0.5)
    })
    for (const type of ['lostpointercapture', 'pointercancel']) {
      listen(tab, type, e => { if (drag?.id === e.pointerId) cancel() })
    }
    listen(tab, 'click', e => {
      if (e.detail && skipClick) {
        skipClick = false
        return
      }
      cancel()
      select(i, !active[i])
    })
    listen(tab, 'keydown', e => {
      if (e.key === 'Escape') return cancel()
      if (e.altKey || e.ctrlKey || e.metaKey || !/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return
      e.preventDefault()
      cancel()
      const end = e.key === 'ArrowRight' || e.key === 'ArrowDown'
      select(i, i ? !end : end)
    })
  })

  function cleanup() {
    if (controller.signal.aborted) return
    controller.abort()
    release()
    inks.forEach((ink, i) => {
      ink.style.removeProperty('--wb-edge')
      ink.style.removeProperty('--wb-alone')
      if (original[i] == null) tabs[i].removeAttribute('aria-pressed')
      else tabs[i].setAttribute('aria-pressed', original[i])
    })
    instances.delete(root)
  }
  instances.set(root, cleanup)
  publish()
  return cleanup
}
