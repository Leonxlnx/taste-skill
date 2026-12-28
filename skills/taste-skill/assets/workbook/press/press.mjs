const mounts = new WeakMap()

export function mount(root, options = {}) {
  mounts.get(root)?.()
  const win = root.ownerDocument.defaultView
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const range = root.querySelector('[data-press-range]')
  const layers = root.querySelectorAll('[data-press-layer]')
  const buttons = [...root.querySelectorAll('[data-press-stop]')]
  const notes = root.querySelectorAll('[data-press-note]')
  if (!range || layers.length !== 2 || buttons.length !== 3) {
    throw new TypeError('Expected a range, two ink layers and three stops')
  }

  const events = new win.AbortController()
  const listen = (target, type, fn) =>
    target.addEventListener(type, fn, { signal: events.signal })
  const undo = []
  function keepAttribute(el, key) {
    const old = el.getAttribute(key)
    undo.push(() => old === null ? el.removeAttribute(key) : el.setAttribute(key, old))
  }
  keepAttribute(range, 'aria-valuetext')
  buttons.forEach(el => keepAttribute(el, 'aria-pressed'))
  notes.forEach(el => keepAttribute(el, 'aria-hidden'))
  layers.forEach(el => {
    const initial = el.style.clipPath
    undo.push(() => { el.style.clipPath = initial })
  })

  const labels = buttons.map(el => el.getAttribute('aria-label') || el.textContent.trim())
  const duration = Math.max(0, options.duration ?? 680)
  const initial = range.value
  let frame = null
  let target = range.valueAsNumber
  let currentNote = -1

  function paint(value) {
    range.value = String(value)
    const p = range.valueAsNumber
    const a = Math.min(100, 200 - p)
    const b = Math.min(100, p)
    layers[0].style.clipPath = 'inset(' + (100 - a) + '% 0 0)'
    layers[1].style.clipPath = 'inset(0 0 ' + (100 - b) + '%)'
    range.setAttribute('aria-valuetext', labels[0] + ' ' + a + '%, ' + labels[2] + ' ' + b + '%')
    const index = Math.round(p / 100)
    if (index !== currentNote) {
      notes.forEach((note, i) => note.setAttribute('aria-hidden', String(i !== index)))
      currentNote = index
    }
    buttons.forEach((el, i) => {
      const active = String(i * 100 === p)
      if (el.getAttribute('aria-pressed') !== active) el.setAttribute('aria-pressed', active)
    })
  }
  function stop() {
    if (frame !== null) win.cancelAnimationFrame(frame)
    frame = null
  }
  function pull(to) {
    stop()
    target = to
    const from = range.valueAsNumber
    const time = duration * Math.sqrt(Math.abs(to - from) / 100)
    if (!time || motion.matches) return paint(to)
    const start = win.performance.now()
    function step(now) {
      const t = Math.max(0, Math.min(1, (now - start) / time))
      paint(from + (to - from) * t * t * (3 - 2 * t))
      frame = t < 1 ? win.requestAnimationFrame(step) : null
    }
    frame = win.requestAnimationFrame(step)
  }

  buttons.forEach((button, i) => listen(button, 'click', () => pull(i * 100)))
  listen(range, 'pointerdown', stop)
  listen(range, 'input', () => {
    stop()
    paint(range.valueAsNumber)
  })
  listen(motion, 'change', () => {
    if (motion.matches && frame !== null) {
      stop()
      paint(target)
    }
  })
  paint(target)

  function cleanup() {
    if (events.signal.aborted) return
    stop()
    events.abort()
    mounts.delete(root)
    range.value = initial
    undo.forEach(fn => fn())
  }
  mounts.set(root, cleanup)
  return cleanup
}
