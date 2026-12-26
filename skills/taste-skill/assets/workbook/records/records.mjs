// Rules match the complete evidence literal. Earlier rules own overlapping text.
export function extract(text, schema) {
  const claimed = []
  return Object.entries(schema).map(([name, rule]) => {
    const { pattern, read = s => s } = rule
    const re = new RegExp(pattern.source, pattern.flags + (pattern.global ? '' : 'g'))
    const hits = []
    let ordinal = 0
    for (const match of text.matchAll(re)) {
      const raw = match[0], start = match.index, end = start + raw.length
      const index = ordinal++
      if (!raw || claimed.some(h => h.start < end && h.end > start)) continue
      const value = read(raw)
      if (!['string', 'boolean'].includes(typeof value) && !Number.isFinite(value)) continue
      const hit = { raw, start, end, value, index }
      claimed.push(hit)
      hits.push(hit)
    }
    return { name, hits }
  })
}

const mounted = new WeakMap()

export function mount(root, options = {}) {
  mounted.get(root)?.()
  const { text = '', schema = {}, active, choices, onChange } = options
  const fields = extract(text, schema)
  const doc = root.ownerDocument, win = doc.defaultView
  const source = root.querySelector('[data-source]')
  const result = root.querySelector('[data-result]')
  const proof = root.querySelector('[data-proof]')
  if (!source || !result || !proof) throw Error('Missing records slots')
  const saved = [source, result, proof].map(el => [el, [...el.childNodes]])
  for (const [el] of saved) el.replaceChildren()
  const events = new win.AbortController()
  const listen = (el, type, fn) => el?.addEventListener(type, fn, { signal: events.signal })
  const media = win.matchMedia('(prefers-reduced-motion: reduce)')
  let current, activeMark, flight, scrollTop
  const stop = () => {
    const old = flight
    flight = null
    if (!old) return
    for (const animation of old.getAnimations()) animation.cancel()
    old.remove()
  }
  listen(media, 'change', stop)
  listen(win, 'resize', stop)
  listen(source, 'scroll', () => { if (source.scrollTop !== scrollTop) stop() })
  listen(doc.fonts, 'loadingdone', stop)
  const observer = win.ResizeObserver && new win.ResizeObserver(stop)
  observer?.observe(root)

  function make(tag, label, cls, click) {
    const el = doc.createElement(tag)
    el.className = 'rec-' + cls
    el.textContent = label
    if (click) {
      el.type = 'button'
      listen(el, 'click', click)
    }
    return el
  }

  // A transient copy crosses the split. Both real endpoints keep their layout and focus.
  function project(from, to) {
    if (media.matches || !to?.animate || !from) return
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect()
    const frame = root.getBoundingClientRect()
    if (!a.width || !b.width || !frame.width ||
        Math.min(a.top, b.top) < 0 || Math.max(a.bottom, b.bottom) > win.innerHeight) return
    const k = root.offsetWidth / frame.width
    const tx = k * (a.left - b.left + (a.width - b.width) / 2)
    const ty = k * (a.top - b.top + (a.height - b.height) / 2)
    scrollTop = source.scrollTop
    const style = win.getComputedStyle(to)
    const token = flight = make('span', to.textContent, 'flight')
    token.setAttribute('aria-hidden', 'true')
    Object.assign(token.style, {
      font: style.font || [style.fontStyle, style.fontWeight, style.fontSize + '/' + style.lineHeight, style.fontFamily].join(' '),
      letterSpacing: style.letterSpacing,
      left: k * (b.left - frame.left) + root.scrollLeft - root.clientLeft + 'px',
      top: k * (b.top - frame.top) + root.scrollTop - root.clientTop + 'px',
      width: k * b.width + 'px', height: k * b.height + 'px'
    })
    root.append(token)
    const scale = Math.min(1.25, a.width / b.width, a.height / b.height)
    const motion = token.animate([
      { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')', opacity: 0 },
      { opacity: 1, offset: .14 },
      { opacity: 1, offset: .9 },
      { transform: 'none', opacity: 0 }
    ], { duration: 460, easing: 'cubic-bezier(.27,.74,.18,1)' })
    motion.onfinish = motion.oncancel = () => { if (flight === token) stop() }
  }

  const status = make('output', '', 'status')
  const step = n => pick(current, current.at + n, 'result')
  const prev = make('button', '‹', 'prev', () => step(-1))
  const next = make('button', '›', 'next', () => step(1))
  const count = make('span', '', 'count')
  prev.setAttribute('aria-label', 'Previous match')
  next.setAttribute('aria-label', 'Next match')
  proof.append(status, prev, count, next)

  const q = JSON.stringify
  const marks = []
  result.append('{')
  fields.forEach((f, i) => {
    const index = typeof choices === 'function' ? choices(f.name, f.hits) : choices?.[f.name]
    f.at = Math.max(0, f.hits.findIndex(h => h.index === index))
    const selected = f.hits[f.at]
    f.value = make('span', q(selected?.value ?? null), 'value')
    f.row = make('button', '', 'row', () => pick(f, f.at, 'result'))
    f.row.setAttribute('aria-pressed', 'false')
    f.row.dataset.name = f.name
    f.row.dataset.type = selected ? typeof selected.value : 'null'
    f.row.append(make('span', q(f.name), 'key'), ': ', f.value, i < fields.length - 1 ? ',' : '')
    result.append(f.row)
    f.marks = f.hits.map((hit, index) => {
      const mark = make('button', hit.raw, 'mark', () => pick(f, index, 'source'))
      mark.dataset.name = f.name
      mark.setAttribute('aria-label', hit.raw + ', ' + f.name)
      mark.setAttribute('aria-pressed', 'false')
      marks.push({ start: hit.start, end: hit.end, mark })
      return mark
    })
  })
  result.append('}')
  let offset = 0
  for (const {start, end, mark} of marks.sort((a,b) => a.start - b.start)) {
    source.append(text.slice(offset, start), mark)
    offset = end
  }
  source.append(text.slice(offset))

  function pick(f, at, origin) {
    stop()
    const n = f.hits.length
    f.at = n ? (at + n) % n : 0
    const hit = f.hits[f.at], mark = f.marks[f.at]
    current?.row.setAttribute('aria-pressed', 'false')
    activeMark?.setAttribute('aria-pressed', 'false')
    current = f
    activeMark = mark
    f.row.setAttribute('aria-pressed', 'true')
    mark?.setAttribute('aria-pressed', 'true')
    f.value.textContent = q(hit?.value ?? null)
    f.row.dataset.type = hit ? typeof hit.value : 'null'
    prev.hidden = next.hidden = count.hidden = n < 2
    count.textContent = (f.at + 1) + ' of ' + n
    if (hit) {
      const lines = text.slice(0, hit.start).split('\n')
      const col = lines.at(-1).length + 1
      status.textContent = 'Line ' + lines.length + ', col ' + col
    } else {
      status.textContent = 'No match for ' + f.name
    }
    const detail = hit ? '. ' + f.name + ', ' + hit.raw + '. ' + (n > 1 ? count.textContent : '') : ''
    status.append(make('span', detail, 'spoken'))
    const values = Object.fromEntries(fields.map(x => [x.name, x.hits[x.at]?.value ?? null]))
    onChange?.({ values, name: f.name, hit, count: n })
    if (!mark || events.signal.aborted) return
    const box = source.getBoundingClientRect(), rect = mark.getBoundingClientRect()
    if (rect.top < box.top || rect.bottom > box.bottom) {
      source.scrollTop += rect.top - box.top - (box.height - rect.height) / 2
    }
    if (origin === 'result') project(f.value, mark)
    if (origin === 'source') project(mark, f.value)
  }

  function cleanup() {
    if (events.signal.aborted) return
    events.abort()
    observer?.disconnect()
    stop()
    for (const [el, nodes] of saved) el.replaceChildren(...nodes)
    mounted.delete(root)
  }
  mounted.set(root, cleanup)
  const first = fields.find(f => f.name === active) || fields.find(f => f.hits.length) || fields[0]
  if (first) pick(first, first.at)
  else {
    prev.hidden = next.hidden = count.hidden = true
    status.textContent = 'No fields'
  }
  return cleanup
}
