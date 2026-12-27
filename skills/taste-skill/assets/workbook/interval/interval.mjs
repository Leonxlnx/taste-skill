export function mount(root, options = {}) {
  const { points, start = 0, end = points?.length - 1, marker = Math.floor((start + end) / 2),
    format = String, ticks = [], strides = [], labels = {} } = options
  const n = points?.length
  if (!n || ![start, end, marker].every(Number.isInteger) || start < 0 || start >= end ||
      end >= n || marker < start || marker > end ||
      !strides.every(x => Number.isSafeInteger(x) && x > 0) ||
      !ticks.every(x => Number.isFinite(x) && x >= 0) ||
      points.some(p => !p?.label || !Number.isFinite(p.value) || p.value < 0))
    throw new RangeError('Check points, interval indices, nonnegative ticks and positive integer strides')

  const ceiling = Math.max(...ticks, ...points.map(p => p.value)) || 1
  const el = (parent, tag, name, text) => {
    const node = root.ownerDocument.createElement(tag)
    if (name) node.className = 'wbiv-' + name
    if (text != null) node.textContent = text
    if (tag === 'button') node.type = 'button'
    parent.append(node)
    return node
  }
  const pct = x => 100 * x + '%'
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
  const wrap = el(root, 'section')
  wrap.setAttribute('data-wb-interval', '')
  const head = el(wrap, 'header', 'head')
  const dates = el(head, 'h2')
  const toggle = el(head, 'button', 'zoom')
  const plot = el(wrap, 'div', 'plot')
  const view = el(plot, 'div', 'view')
  view.setAttribute('aria-hidden', 'true')
  const strip = el(view, 'div', 'strip')
  strip.style.gridTemplateColumns = 'repeat(' + n + ',minmax(0,1fr))'
  const axis = el(plot, 'div', 'axis')
  axis.setAttribute('aria-hidden', 'true')
  const bars = points.map(p => {
    const bar = el(strip, 'div')
    bar.style.height = pct(p.value / ceiling)
    return bar
  })
  for (const tick of ticks) {
    const tag = el(plot, 'span', 'tick', (options.scale || format)(tick))
    tag.style.bottom = pct(tick / ceiling)
  }

  let lo = start, hi = end, pin = marker, detail = false, drag
  let first, count, low, high, marked
  const line = el(plot, 'div', 'line')
  const stopMotion = () => wrap.removeAttribute('data-motion')
  const handles = [labels.start || 'Range start', labels.end || 'Range end', labels.marker || 'Marker'].map((name, k) => {
    const h = el(plot, 'div', k === 2 ? 'pin' : 'handle')
    h.setAttribute('role', 'slider')
    h.setAttribute('aria-label', name)
    h.tabIndex = 0
    h.onkeydown = e => {
      const now = [lo, hi, pin][k]
      const next = { ArrowRight: now+1, ArrowUp: now+1, ArrowLeft: now-1, ArrowDown: now-1,
        PageUp: now+10, PageDown: now-10, Home: 0, End: n-1 }[e.key]
      if (!Number.isInteger(next) || e.altKey || e.ctrlKey || e.metaKey) return
      e.preventDefault()
      update(k, next)
    }
    return h
  })
  const pinDate = el(handles[2], 'span')
  const pinValue = el(handles[2], 'strong')
  const foot = el(wrap, 'div', 'extremes')
  const jumps = [labels.low || 'Low', labels.high || 'High'].map((text, k) => {
    const jump = el(foot, 'button')
    el(jump, 'span', '', text)
    const date = el(jump, 'span')
    const value = el(jump, 'strong')
    jump.onclick = () => update(2, k ? high : low)
    return i => {
      date.textContent = points[i].label
      value.textContent = format(points[i].value)
    }
  })

  // The domain changes horizontally. Heights keep the same zero and ceiling.
  function layout() {
    const w = plot.clientWidth || 1
    wrap.toggleAttribute('data-tight', w * (hi-lo+1) / n < 54)
    const gap = Math.ceil(82 * count / w)
    const step = strides.find(x => x >= gap) || gap
    axis.replaceChildren()
    const height = plot.clientHeight
    if (detail && w / count >= 18) {
      for (let j = 0; j < count; j++) {
        const p = points[first + j]
        if (height * p.value / ceiling < 72) continue
        const tag = el(axis, 'span', 'value', (options.scale || format)(p.value))
        tag.style.left = pct((j + .5) / count)
      }
    }
    for (let j = 0; j < count; j += step) {
      const x = (j + .5) / count
      const point = points[first + j]
      const tag = el(axis, 'span', '', options.tick ? options.tick(point, step) : point.label)
      tag.style.left = pct(x)
      tag.style.transform = 'translateX(' + pct(-x) + ')'
    }
  }

  function paint(range = true) {
    pin = clamp(pin, lo, hi)
    if (range) {
      first = detail ? lo : 0
      count = detail ? hi-lo+1 : n
      dates.textContent = points[lo].label + ' – ' + points[hi].label
      toggle.disabled = hi-lo+1 === n
      toggle.textContent = detail ? labels.back || 'Full series' : labels.expand || 'Expand range'
      wrap.toggleAttribute('data-detail', detail)
      strip.style.transform = 'translateX(' + pct(-first/count) + ') scaleX(' + n/count + ')'
      low = high = lo
      bars.forEach((bar, i) => {
        const inside = i >= lo && i <= hi
        bar.toggleAttribute('data-in', inside)
        if (!inside) return
        if (points[i].value < points[low].value) low = i
        if (points[i].value > points[high].value) high = i
      })
      jumps[0](low)
      jumps[1](high)
      layout()
    }
    if (marked !== pin) {
      bars[marked]?.removeAttribute('data-mark')
      bars[pin].setAttribute('data-mark', '')
      marked = pin
    }
    handles.forEach((h, k) => {
      const i = [lo, hi, pin][k]
      const x = (i - first + [0, 1, .5][k]) / count
      const p = points[i]
      h.style.left = pct(x)
      h.tabIndex = detail && k < 2 ? -1 : 0
      h.setAttribute('aria-hidden', String(h.tabIndex < 0))
      h.setAttribute('aria-valuemin', [0, lo+1, lo][k])
      h.setAttribute('aria-valuemax', [hi-1, n-1, hi][k])
      h.setAttribute('aria-valuenow', i)
      h.setAttribute('aria-valuetext', p.label + ', ' + format(p.value))
      if (k === 2) {
        h.style.transform = 'translateX(' + pct(-x) + ')'
        pinDate.textContent = p.label
        pinValue.textContent = format(p.value)
        line.style.left = pct(x)
        line.style.bottom = pct(p.value / ceiling)
      }
    })
  }
  function update(k, i) {
    stopMotion()
    if (k === 0) lo = clamp(i, 0, hi - 1)
    if (k === 1) hi = clamp(i, lo + 1, n - 1)
    if (k === 2) pin = i
    paint(k !== 2)
  }
  toggle.onclick = () => {
    drag = null
    toggle.focus({preventScroll: true})
    wrap.setAttribute('data-motion', '')
    detail = !detail
    paint()
  }
  plot.onpointerdown = e => {
    if (!e.isPrimary || e.button || drag) return
    stopMotion()
    let k = handles.indexOf(e.target.closest('[role=slider]'))
    if (k < 0 && Math.abs(e.clientX - line.getBoundingClientRect().left) < 7) k = 2
    if (k >= 0) handles[k].focus({preventScroll: true})
    const rect = strip.getBoundingClientRect()
    // Keep the grab offset even when the visible grip spans many samples.
    const unit = rect.width / n
    const index = clamp(Math.floor((e.clientX - rect.left) / unit), 0, n-1)
    drag = { id: e.pointerId, x: e.clientX, unit, k, index, at: [lo, hi, pin][k], pin }
    plot.setPointerCapture(e.pointerId)
  }
  plot.onpointermove = e => {
    if (drag?.id !== e.pointerId) return
    const { k, unit, x, at, index } = drag
    const dx = e.clientX - x
    const offset = Math.round(dx / unit)
    if (k >= 0) {
      if (k < 2) pin = drag.pin
      return update(k, at + offset)
    }
    if (detail) {
      drag.brush = true
      return update(2, index + offset)
    }
    if (Math.abs(dx) < 5 && !drag.brush) return
    drag.brush = true
    const last = clamp(index + offset, 0, n-1)
    lo = Math.min(index, last, n-2)
    hi = Math.max(index, last, lo+1)
    pin = drag.pin
    paint()
  }
  plot.onpointerup = e => {
    if (drag?.id !== e.pointerId) return
    const { k, index, brush } = drag
    drag = null
    if (k >= 0 || brush) return
    if (!detail) {
      lo = Math.min(lo, index)
      hi = Math.max(hi, index)
    }
    pin = index
    paint()
  }
  plot.onlostpointercapture = plot.onpointercancel = () => { drag = null }
  paint()
  const observer = new ResizeObserver(layout)
  observer.observe(plot)
  return () => {
    observer.disconnect()
    wrap.remove()
  }
}
