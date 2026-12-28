// Frames are numbers, dense arrays and plain records with the same keys.
const finite = Number.isFinite
const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key)
const record = value => value && typeof value === 'object' &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)

export function mix(from, to, t) {
  if (finite(t) && finite(from) && finite(to)) {
    if (t === 0 || t === 1) return t ? to : from
    return from + (to - from) * t
  }
  if (Array.isArray(to) && Array.isArray(from) && from.length === to.length) {
    return Array.from(to, (value, i) => mix(from[i], value, t))
  }
  if (record(to) && record(from)) {
    const keys = Object.keys(to)
    if (keys.length === Object.keys(from).length && keys.every(key => own(from, key))) {
      return Object.fromEntries(keys.map(key => [key, mix(from[key], to[key], t)]))
    }
  }
  throw new TypeError('Expected matching frames of finite numbers')
}

export function ease(t, start = 0, end = 1) {
  if (![t, start, end].every(finite)) throw new TypeError('Expected finite times')
  if (start === end) return Number(t >= end)
  const p = Math.min(1, Math.max(0, (t - start) / (end - start)))
  return p * p * (3 - 2 * p)
}

// The viewport must have its own size independent of the animated children.
// Passing texts transfers responsibility for their measurements and disposal.
export function createReflow({
  viewport, initial, layout, render, interpolate = mix, duration = 720, texts = []
}) {
  const doc = viewport?.ownerDocument
  const win = doc?.defaultView
  if (!win || !finite(duration) || ![layout, render, interpolate].every(fn => typeof fn === 'function')) {
    throw new TypeError('Expected a viewport, callbacks and a finite duration')
  }
  const runs = [...new Set(texts)]
  const reduced = win.matchMedia?.('(prefers-reduced-motion: reduce)')
  let state = initial
  let frame, raf, observer, width, height
  let version = 0
  let disposed = false

  function stop() {
    version++
    if (raf != null) win.cancelAnimationFrame(raf)
    raf = null
  }

  function show(next) {
    frame = next
    render(frame)
  }

  function update(next = state, { animate = true } = {}) {
    if (disposed) return
    stop()
    const ticket = version
    state = next
    const box = viewport.getBoundingClientRect()
    const resized = box.width !== width || box.height !== height
    width = box.width
    height = box.height
    if (!(width > 0 && height > 0)) {
      frame = undefined
      return
    }
    if (resized || !animate) for (const run of runs) run.measure()
    const target = layout(state, { width, height })
    if (!animate || resized || reduced?.matches || frame === undefined || duration <= 0) {
      show(target)
      return
    }

    // Always start at the last painted frame, including a partial transition.
    const origin = frame
    const start = win.performance.now()
    function tick(time) {
      if (ticket !== version) return
      raf = null
      const t = Math.max(0, (time - start) / duration)
      if (t >= 1) return show(target)
      show(interpolate(origin, target, t))
      if (ticket === version) raf = win.requestAnimationFrame(tick)
    }
    raf = win.requestAnimationFrame(tick)
  }

  const refresh = () => update(state, { animate: false })
  function resize() {
    if (disposed) return
    const box = viewport.getBoundingClientRect()
    if (box.width !== width || box.height !== height) refresh()
  }

  function destroy() {
    if (disposed) return
    disposed = true
    stop()
    observer?.disconnect()
    win.removeEventListener('resize', resize)
    reduced?.removeEventListener('change', refresh)
    doc.fonts?.removeEventListener('loadingdone', refresh)
    for (const run of runs) run.destroy()
  }

  try {
    refresh()
    if (win.ResizeObserver) {
      observer = new win.ResizeObserver(resize)
      observer.observe(viewport, { box: 'border-box' })
    } else {
      win.addEventListener('resize', resize)
    }
    reduced?.addEventListener('change', refresh)
    if (doc.fonts && runs.length) {
      const pending = doc.fonts.status !== 'loaded'
      doc.fonts.ready.then(() => {
        if (disposed) return
        if (pending) refresh()
        if (!disposed) doc.fonts.addEventListener('loadingdone', refresh)
      })
    }
  } catch (error) {
    destroy()
    throw error
  }
  return { update, refresh, destroy }
}

// Choose a balanced partition for every feasible line count, then fit each
// candidate to both dimensions. Measurements happen outside the animation.
function lineOptions(widths, gap) {
  const count = widths.length
  const prefix = [0]
  for (const width of widths) prefix.push(prefix.at(-1) + width)
  const measure = (a, b) => prefix[b] - prefix[a] + (b - a - 1) * gap
  const choices = []
  let prev = [{ cost: 0, lines: [] }]
  for (let rows = 1; rows <= Math.min(count, 9); rows++) {
    const next = []
    for (let b = rows; b <= count; b++) {
      for (let a = rows - 1; a < b; a++) {
        if (!prev[a]) continue
        const width = measure(a, b)
        const cost = prev[a].cost + width * width
        if (next[b] && next[b].cost <= cost) continue
        next[b] = { cost, lines: [...prev[a].lines, { a, b, width }] }
      }
    }
    choices.push(next[count].lines)
    prev = next
  }
  return choices
}

// Check the whole run before changing a single node. Keep original Text objects
// so destroy can put them back without replacing the inline elements.
const active = new WeakSet()
function tokenize(root) {
  if (!/^(h[1-6]|p|div|span|figcaption|blockquote)$/.test(root?.localName) ||
      root.isContentEditable || root.closest('.word') || root.querySelector('.word')) {
    throw new TypeError('Expected a static text container')
  }
  const pieces = []
  let count = 0, length = 0, joined = false
  function visit(node) {
    if (active.has(node)) throw new Error('Text is already in use')
    for (const child of node.childNodes) {
      if (child.nodeType === 8) continue
      if (child.nodeType === 1 && /^(span|em|strong|i|b)$/.test(child.localName) &&
          !child.matches('[hidden],[contenteditable],[tabindex]')) {
        visit(child)
        continue
      }
      if (child.nodeType !== 3 || (length += child.length) > 512 ||
          /[^\p{Script=Latin}\p{M}\p{P}0-9 \t\r\n]/u.test(child.data)) {
        throw new TypeError('Expected short Latin text with optional inline emphasis')
      }
      const tokens = child.data.match(/\s+|\S+/gu) || []
      for (const token of tokens) {
        const word = !/^\s/u.test(token)
        if (word && joined) throw new TypeError('Keep each word and its punctuation in one text node')
        if (word && ++count > 48) throw new RangeError('Use at most 48 words')
        joined = word
      }
      if (/\S/u.test(child.data)) pieces.push([child, tokens])
    }
  }
  visit(root)
  return pieces
}

function saveSize(node) {
  const size = node.style.getPropertyValue('font-size')
  const priority = node.style.getPropertyPriority('font-size')
  const hadStyle = node.hasAttribute('style')
  return () => {
    node.style.setProperty('font-size', size, priority)
    if (!hadStyle && !node.style.length) node.removeAttribute('style')
  }
}

export function flowingText(node, { gap = .235, leading = 1, cap = .91 } = {}) {
  if (![gap, leading, cap].every(finite) || gap < 0 || leading <= 0 || cap <= 0) {
    throw new RangeError('Expected a nonnegative gap and positive leading and cap')
  }
  const pieces = tokenize(node)
  const doc = node.ownerDocument
  const restoreSize = saveSize(node)
  const words = [], originals = []
  let disposed = false
  let widths, options
  function measure() {
    if (disposed) return
    const restore = saveSize(node)
    try {
      node.style.fontSize = '100px'
      widths = words.map(word => word.getBoundingClientRect().width / 100)
    } finally {
      restore()
    }
    options = widths.every(w => finite(w) && w > 0) ? lineOptions(widths, gap) : []
  }

  function fit(rect, { align = 0, maxSize = Infinity, maxLines = 9 } = {}) {
    if (disposed) throw new Error('Text has been disposed')
    if (!Array.isArray(rect) || rect.length !== 4 || !Array.from(rect).every(finite) ||
        !finite(align) || align < 0 || align > 1 || !Number.isInteger(maxLines) || maxLines < 1 ||
        (!(finite(maxSize) || maxSize === Infinity) || maxSize < 0)) {
      throw new RangeError('Expected a finite rectangle and valid fitting limits')
    }
    const [left, top, width, height] = rect
    if (!options.length || width <= 0 || height <= 0 || maxSize === 0) {
      return { size: 0, positions: words.map(() => [left, top]) }
    }
    let score = -1, size, rows
    for (const lines of options.slice(0, maxLines)) {
      const longest = Math.max(...lines.map(line => line.width))
      const depth = cap + leading * (lines.length - 1)
      const candidate = Math.min(maxSize, width / longest, height / depth)
      const rank = candidate / (1 + .015 * (lines.length - 1))
      if (rank > score) {
        score = rank
        size = candidate
        rows = lines
      }
    }
    const positions = []
    const firstTop = top + (height - (1 + leading * (rows.length - 1)) * size) / 2
    rows.forEach(({ a, b, width: lineWidth }, row) => {
      let x = left + align * (width - lineWidth * size)
      const y = firstTop + row * leading * size
      for (let i = a; i < b; i++) {
        positions.push([x, y])
        x += (widths[i] + gap) * size
      }
    })
    return { size, positions }
  }

  function paint({ size, positions }) {
    if (disposed) return
    if (!finite(size) || size < 0 || !Array.isArray(positions) || positions.length !== words.length ||
        !positions.every(p => Array.isArray(p) && finite(p[0]) && finite(p[1]))) {
      throw new TypeError('Expected a fit for this text')
    }
    node.style.fontSize = size + 'px'
    positions.forEach(([x, y], i) => {
      words[i].style.transform = 'translate(' + x + 'px,' + y + 'px)'
    })
  }

  function destroy() {
    if (disposed) return
    disposed = true
    active.delete(node)
    for (const [source, [first, ...rest]] of originals) {
      first.replaceWith(source)
      for (const part of rest) part.remove()
    }
    restoreSize()
  }

  active.add(node)
  try {
    for (const [source, tokens] of pieces) {
      const parts = tokens.map(token => {
        if (/^\s/u.test(token)) return doc.createTextNode(token)
        const span = doc.createElement('span')
        span.className = 'word'
        span.textContent = token
        words.push(span)
        return span
      })
      source.replaceWith(...parts)
      originals.push([source, parts])
    }
    measure()
  } catch (error) {
    destroy()
    throw error
  }
  return { measure, fit, paint, destroy }
}

// A word leaving a baseline lifts before it travels sideways. A word joining
// a previous baseline does the reverse. All positions are in parent pixels.
export function turnLines(start, end, t) {
  const frame = mix(start, end, t)
  const arc = 4 * t * (1 - t)
  frame.positions.forEach((point, i) => {
    const [x0, y0] = start.positions[i]
    const [x1, y1] = end.positions[i]
    const dx = x1 - x0
    const dy = y1 - y0
    if (dx * dy >= 0) return
    const lift = Math.min(Math.abs(dx) * .28, Math.abs(dy) * .47, frame.size * .5)
    point[0] += lift * arc
    point[1] += lift * arc
  })
  return frame
}
