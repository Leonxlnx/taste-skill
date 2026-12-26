const instances = new WeakMap()
let serial = 0

export function mount(root, options = {}) {
  const {
    title = 'GET /invoices/741.pdf',
    setup = [['Authenticate', 72]],
    input = ['Read invoice', 248],
    source = ['Load font', 728, 24],
    finish = [['Render PDF', 232], ['Compress PDF', 64], ['Send response', 104]],
    choices = ['Remote font', 'Bundled font'],
    group = 'Font source', waitText = 'wait', savedText = 'saved',
    locale = 'en', optimized = false,
    describe = ({ wait, saved, start }) =>
      `${start} ms to start ${finish[0][0]}. ${wait} ms ${waitText}, ${saved} ms ${savedText}.`
  } = options
  const [, original, faster] = source
  const sum = rows => rows.reduce((a, [, ms]) => a + ms, 0)
  const fork = sum(setup), ready = fork + input[1]
  const scale = fork + original + sum(finish)
  if (!finish.length || choices.length !== 2 || original <= faster || original < input[1] ||
      !Number.isSafeInteger(scale) || ![...setup, input, source, ...finish, ['', faster]]
        .every(([, ms]) => Number.isSafeInteger(ms) && ms > 0)) {
    throw new RangeError('Check span durations, choices and finish stages')
  }

  const number = new Intl.NumberFormat(locale).format
  const pct = ms => (ms / scale * 100) + '%'
  const doc = root.ownerDocument, win = doc.defaultView
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  function add(parent, tag, cls, text) {
    const el = doc.createElement(tag)
    if (cls) el.className = 'wf-' + cls
    if (text != null) el.textContent = text
    parent.append(el)
    return el
  }
  instances.get(root)?.()
  const box = add(root, 'section')
  box.dataset.wbWaterfall = ''
  box.lang = locale
  const header = add(box, 'header')
  add(header, 'h2', '', title)
  const total = add(header, 'p')
  const digits = add(total, 'span')
  add(total, 'small', '', ' ms')

  const plot = add(box, 'div', 'plot')
  const axis = add(plot, 'div', 'axis')
  axis.setAttribute('aria-hidden', 'true')
  for (let i = 0; i <= 6; i++) {
    const ms = Math.round(i * scale / 6)
    add(axis, 'span', '', number(ms) + (i === 6 ? ' ms' : '')).style.left = pct(ms)
  }
  const list = add(plot, 'ul')
  function span([name, ms], offset) {
    const row = add(list, 'li')
    add(row, 'span', '', name)
    const track = add(row, 'span', 'track')
    track.setAttribute('aria-hidden', 'true')
    const bar = add(track, 'span', 'bar')
    const value = add(row, 'span', 'value')
    const duration = add(value, 'span')
    value.append(' ms')
    const range = add(value, 'span', 'sr')
    let previous
    function draw(at, length = ms, end = true) {
      bar.style.transform = `translateX(${pct(at)}) scaleX(${length / scale})`
      if (previous !== length) duration.textContent = number(length)
      previous = length
      if (end) range.textContent = ` (${number(at)}–${number(at + length)} ms)`
    }
    draw(offset)
    return { track, row, draw }
  }

  let at = 0
  for (const stage of setup) {
    span(stage, at)
    at += stage[1]
  }
  const fixed = span(input, fork)
  const variable = span(source, fork)
  const tail = finish.map(stage => {
    const item = span(stage, at + original)
    at += stage[1]
    return item
  })
  function band(track, label) {
    const strip = add(track, 'span', 'band')
    const text = add(strip, 'span')
    return (left, ms) => {
      strip.style.left = pct(left)
      strip.style.width = pct(ms)
      text.textContent = number(ms) + ' ms ' + label
    }
  }
  const waiting = band(tail[0].track, waitText)
  const saving = band(tail.at(-1).track, savedText)

  const foot = add(box, 'footer')
  const controls = add(foot, 'div', 'controls')
  controls.setAttribute('role', 'radiogroup')
  controls.setAttribute('aria-label', group)
  const summary = add(foot, 'p')
  summary.setAttribute('role', 'status')
  const name = 'wb-waterfall-' + ++serial
  let target = optimized ? faster : original, current, frame
  choices.forEach((text, i) => {
    const label = add(controls, 'label')
    const radio = add(label, 'input')
    radio.type = 'radio'
    radio.name = name
    radio.checked = i === Number(Boolean(optimized))
    add(label, 'span', '', text)
    radio.onchange = () => {
      target = i ? faster : original
      choose()
    }
  })

  function paint(ms, end) {
    current = ms
    const start = Math.max(ready, fork + ms)
    const wait = start - ready, saved = original + fork - start
    digits.textContent = number(scale - saved)
    fixed.row.classList.toggle('wf-gate', ms < input[1])
    variable.row.classList.toggle('wf-gate', ms >= input[1])
    variable.draw(fork, ms, end)
    waiting(ready, wait)
    saving(scale - saved, saved)
    let offset = start
    tail.forEach((stage, i) => {
      stage.draw(offset, undefined, end)
      offset += finish[i][1]
    })
    if (end) {
      const stats = { start, ready, wait, saved, total: offset, earlier: original - ms }
      summary.textContent = describe(stats)
      box.removeAttribute('aria-busy')
    }
  }
  function choose() {
    win.cancelAnimationFrame(frame)
    if (motion.matches || current === target) return paint(target, true)
    box.setAttribute('aria-busy', 'true')
    const from = current, began = win.performance.now()
    const duration = 720 * Math.sqrt(Math.abs(from - target) / (original - faster))
    function tick(now) {
      const t = Math.max(0, Math.min(1, (now - began) / duration))
      const ms = Math.round(from + (target - from) * t * t * (3 - 2 * t))
      if (ms !== current || t === 1) paint(ms, t === 1)
      if (t < 1) frame = win.requestAnimationFrame(tick)
    }
    frame = win.requestAnimationFrame(tick)
  }
  const reduce = () => { if (motion.matches) choose() }
  paint(target, true)
  motion.addEventListener('change', reduce)
  function cleanup() {
    if (instances.get(root) !== cleanup) return
    instances.delete(root)
    win.cancelAnimationFrame(frame)
    motion.removeEventListener('change', reduce)
    box.remove()
  }
  instances.set(root, cleanup)
  return cleanup
}
