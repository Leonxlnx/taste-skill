const mounted = new WeakMap()

export function mount(root, options = {}) {
  mounted.get(root)?.()
  const reader = root.querySelector('[data-excerpt-reader]')
  if (!reader) throw new TypeError('Expected a data-excerpt-reader')
  const quotes = new Map(Array.from(reader.querySelectorAll('[id]'), n => [n.id, n]))
  const pairs = Array.from(root.querySelectorAll('button[data-excerpt-cite]'), button => ({
    button, quote: quotes.get(button.getAttribute('aria-controls')),
    pressed: button.getAttribute('aria-pressed')
  })).filter(p => p.quote)
  const status = root.querySelector('[data-excerpt-status]')
  const original = status?.textContent
  const win = root.ownerDocument.defaultView
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  const align = Number.isFinite(options.align) ? Math.min(1, Math.max(0, options.align)) : .38

  let current, bookmark, frame, finish, trace, placed, disposed
  const top = () => reader.getBoundingClientRect().top + reader.clientTop
  const position = rect => reader.scrollTop + rect.top - top()
  const target = () => {
    const rect = current.quote.getBoundingClientRect()
    return position(rect) - Math.max(0, reader.clientHeight - rect.height) * align
  }

  // Remember a point on the visible paragraph so a reflow keeps the reader's place.
  function remember() {
    const y = reader.scrollTop
    if (!y) return () => 0
    const line = top()
    const block = Array.from(reader.querySelectorAll('p,li,figure,h1,h2,h3,blockquote'))
      .find(node => node.getBoundingClientRect().bottom > line)
    if (!block) return () => y
    const rect = block.getBoundingClientRect()
    const fraction = (line - rect.top) / (rect.height || 1)
    return () => {
      if (!reader.contains(block)) return y
      const now = block.getBoundingClientRect()
      return position(now) + fraction * now.height
    }
  }

  function place(y) {
    reader.scrollTop = y
    placed = reader.scrollTop
  }

  function stop() {
    if (frame) win.cancelAnimationFrame(frame)
    frame = finish = null
    trace?.cancel()
    trace = null
  }

  function select(pair) {
    stop()
    if (current) {
      current.button.setAttribute('aria-pressed', 'false')
      current.quote.removeAttribute('data-excerpt-current')
    }
    current = pair
    if (pair) pair.button.setAttribute('aria-pressed', 'true')
    if (status) status.textContent = pair?.quote.textContent.trim() || ''
  }

  function travel(destination, arrived) {
    const start = reader.scrollTop
    const end = Math.max(0, Math.min(destination(), reader.scrollHeight - reader.clientHeight))
    const distance = end - start
    const duration = Math.min(460, 180 + Math.abs(distance) * .19)
    const begin = win.performance.now()
    finish = () => {
      stop()
      place(destination())
      arrived()
    }
    if (reduce.matches || Math.abs(distance) < 2) return finish()
    const tick = time => {
      const t = Math.max(0, (time - begin) / duration)
      if (t >= 1) return finish()
      place(start + distance * (1 - (1 - t) ** 3))
      frame = win.requestAnimationFrame(tick)
    }
    frame = win.requestAnimationFrame(tick)
  }

  function mark() {
    const { quote } = current
    quote.setAttribute('data-excerpt-current', '')
    if (reduce.matches || !quote.animate) return
    // A sliced inline background travels across real, selectable line fragments.
    trace = quote.animate([
      { backgroundSize: '0% 96%', easing: 'ease-out' },
      { backgroundSize: '100% 96%', offset: .42 },
      { backgroundSize: '100% 96%', offset: .77, easing: 'ease-in-out' },
      { backgroundSize: '100% .14em' }
    ], 1120)
  }

  function restore() {
    select(null)
    travel(bookmark, () => { bookmark = null })
  }

  function release() {
    if (!bookmark) return
    select(null)
    bookmark = null
  }

  for (const pair of pairs) {
    pair.button.setAttribute('aria-pressed', 'false')
    listen(pair.button, 'click', () => {
      if (current === pair) return restore()
      bookmark ||= remember()
      select(pair)
      travel(target, mark)
    })
  }
  listen(root, 'keydown', e => {
    if (e.key === 'Escape' && current && !e.defaultPrevented) {
      e.preventDefault()
      restore()
    }
  })
  // Direct reading takes priority, including during a long jump.
  for (const type of ['pointerdown', 'wheel', 'touchmove']) {
    reader.addEventListener(type, () => { if (frame) release() }, {
      signal: events.signal, passive: true
    })
  }
  listen(reader, 'keydown', e => {
    if (frame && ['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)) release()
  })
  listen(reader, 'scroll', () => {
    if (!frame && Math.abs(placed - reader.scrollTop) > 1) release()
  })
  listen(reduce, 'change', () => {
    if (!reduce.matches) return
    finish?.()
    trace?.cancel()
  })
  const resize = () => {
    if (current && !frame) place(target())
  }
  const observer = win.ResizeObserver && new win.ResizeObserver(resize)
  observer?.observe(reader)
  if (reader.firstElementChild) observer?.observe(reader.firstElementChild)
  listen(win, 'resize', resize)
  if (root.ownerDocument.fonts) listen(root.ownerDocument.fonts, 'loadingdone', resize)

  function cleanup() {
    if (disposed) return
    disposed = true
    events.abort()
    observer?.disconnect()
    select(null)
    if (status) status.textContent = original
    for (const { button, pressed } of pairs) {
      if (pressed == null) button.removeAttribute('aria-pressed')
      else button.setAttribute('aria-pressed', pressed)
    }
    mounted.delete(root)
  }
  mounted.set(root, cleanup)
  return cleanup
}
