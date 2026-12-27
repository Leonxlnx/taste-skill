const mountedRunbooks = new WeakMap()

export function mount(root, options = {}) {
  const {
    jobs = ['Build', 'Test', 'Check', 'Package'],
    limits = [160, 192], value = 176, unit = 'KiB',
    source = '', subject = 'Run', label = 'Limit'
  } = options
  if (jobs.length !== 4 || limits.length < 2 || new Set(limits).size !== limits.length ||
      ![...limits, value].every(n => Number.isSafeInteger(n) && n >= 0)) {
    throw new TypeError('Expected four jobs, two or more distinct limits and nonnegative integer quantities.')
  }
  mountedRunbooks.get(root)?.()
  const doc = root.ownerDocument
  const win = doc.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const quantity = n => n + ' ' + unit
  const time = ticks => (ticks / 10).toFixed(1) + ' s'
  function add(parent, tag, name, text = '') {
    const node = doc.createElement(tag)
    if (name) node.className = 'wb-rb-' + name
    node.textContent = text
    parent.append(node)
    return node
  }
  const panel = add(root, 'section')
  panel.setAttribute('data-wb-runbook', '')
  const head = add(panel, 'header', 'head')
  const title = add(head, 'h2', 'title')
  const clock = add(head, 'span', 'clock')
  const info = add(panel, 'div', 'info')
  add(info, 'span', '', source)
  add(info, 'span', '', 'Local simulation')
  const plot = add(panel, 'div', 'plot')
  const axis = add(plot, 'div', 'axis')
  axis.setAttribute('aria-hidden', 'true')
  for (let t = 0; t <= 4; t++) add(axis, 'span', '', t + 's')
  const list = add(plot, 'ol', 'list')
  // Each column is 100 ms. The two middle jobs share a start time.
  const rows = [[0, 10], [10, 14], [10, 18], [28, 12]].map(([start, length], i) => {
    const row = add(list, 'li', 'row')
    const name = add(row, 'div', 'job', jobs[i])
    const status = add(name, 'span', 'status')
    const lane = add(row, 'div', 'lane')
    lane.setAttribute('aria-hidden', 'true')
    const bars = Array.from({ length }, () => add(lane, 'i'))
    bars[0].style.gridColumnStart = start + 1
    return { row, start, length, status, bars }
  })
  const log = add(panel, 'div', 'log')
  log.setAttribute('role', 'status')
  log.setAttribute('aria-atomic', 'true')
  const message = add(log, 'strong', 'message')
  const comparison = add(log, 'span', 'comparison')
  const form = add(panel, 'form', 'controls')
  const settings = add(form, 'div', 'settings')
  add(settings, 'span', '', label)
  const group = add(settings, 'fieldset', 'group')
  group.setAttribute('aria-label', label)
  for (const limit of limits) {
    const choice = add(group, 'label')
    const input = add(choice, 'input')
    input.type = 'radio'
    input.name = 'limit'
    input.value = limit
    input.defaultChecked = limit === limits[0]
    add(choice, 'span', '', quantity(limit))
  }
  const action = add(form, 'button', 'action')
  action.type = 'button'

  let current = limits[0], previous = null, frame = null
  const finish = limit => value > limit ? 28 : 40
  function report(limit, prior, busy) {
    const failed = value > limit
    title.textContent = busy ? 'Running' : subject + (failed ? ' failed' : ' passed')
    const margin = Math.abs(limit - value) + ' ' + unit
    message.textContent = busy ? 'Checking against ' + quantity(limit) + '.' :
      quantity(value) + (value === limit ? ' meets the limit.' :
        ' is ' + margin + (failed ? ' over ' : ' under ') + quantity(limit) + '.')
    comparison.textContent = prior === null ? '' :
      'Previous run ' + (value > prior ? 'failed' : 'passed') +
      ' in ' + time(finish(prior)) + ' at ' + quantity(prior) + '.'
    group.disabled = busy
    action.textContent = busy ? 'Cancel run' : 'Run again'
    action.dataset.busy = busy
  }

  function paint(limit, tick) {
    clock.textContent = time(tick)
    rows.forEach(({ row, start, length, status, bars }, i) => {
      const elapsed = Math.min(tick - start, length)
      const fault = value > limit && tick >= 28
      const state = fault && i === 3 ? 'Blocked' : elapsed < 0 ? 'Waiting' :
        elapsed < length ? 'Running' : fault && i === 2 ? 'Failed' : 'Passed'
      if (row.dataset.state !== state) row.dataset.state = state
      const text = state + (elapsed < 0 || state === 'Blocked' ? '' : ' ' + time(elapsed))
      if (status.textContent !== text) status.textContent = text
      const count = elapsed < 0 || state === 'Blocked' ? 0 : Math.min(length, elapsed + 1)
      bars.forEach((bar, j) => bar.classList.toggle('wb-rb-on', j < count))
    })
  }
  function restore() {
    report(current, previous, false)
    paint(current, finish(current))
  }
  function run() {
    if (frame !== null) {
      win.cancelAnimationFrame(frame)
      frame = null
      restore()
      return
    }
    const limit = Number(group.querySelector(':checked').value)
    const start = win.performance.now()
    let last = -1
    report(limit, current, true)
    function advance(now) {
      const tick = reduced.matches ? finish(limit) : Math.max(0, Math.floor((now - start) / 100))
      if (tick >= finish(limit)) {
        previous = current
        current = limit
        frame = null
        restore()
        return
      }
      if (last !== tick) paint(limit, tick)
      last = tick
      frame = win.requestAnimationFrame(advance)
    }
    advance(start)
  }
  restore()
  action.addEventListener('click', run)
  function dispose() {
    if (mountedRunbooks.get(root) !== dispose) return
    mountedRunbooks.delete(root)
    if (frame !== null) win.cancelAnimationFrame(frame)
    action.removeEventListener('click', run)
    panel.remove()
  }
  mountedRunbooks.set(root, dispose)
  return dispose
}
