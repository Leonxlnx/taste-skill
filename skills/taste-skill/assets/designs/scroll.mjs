// Bind a design to ordinary scrolling. The host can keep its own inputs and events.
// Use two unpadded wrappers. The stage must already have a measurable height.
const installed = new WeakMap()

export function bindScroll(track, stage, controller, options = {}) {
  const { root, travel = 1.5, inset = 0, still = 1, onProgress } = options
  const doc = track?.ownerDocument
  const win = doc?.defaultView
  if (!win || stage?.parentElement !== track || !track.style || !stage.style)
    throw new TypeError('Place a measurable stage directly inside the scroll track')
  if (root && (root === track || !root.contains?.(track) || root.ownerDocument !== doc))
    throw new TypeError('The scroll container must contain the track')
  if (!controller || typeof controller.seek !== 'function')
    throw new TypeError('Expected a design with seek(progress)')
  if (!(Number.isFinite(travel) && travel > 0) || !(Number.isFinite(inset) && inset >= 0))
    throw new RangeError('Set travel in stage heights and inset in non-negative pixels')
  if (!(Number.isFinite(still) && still >= 0 && still <= 1))
    throw new RangeError('Choose a still frame between zero and one')
  if (onProgress != null && typeof onProgress !== 'function')
    throw new TypeError('Expected an onProgress function')

  installed.get(track)?.destroy()
  const events = new win.AbortController()
  const media = win.matchMedia('(prefers-reduced-motion: reduce)')
  const cleanups = []
  let frame = 0, closed = false, measuring = true, last = -1
  let distance = 0, length = 0, stationary = false

  // Restore inline declarations on cleanup, including any earlier priority.
  function property(node, key) {
    const css = node.style
    const original = css.getPropertyValue(key)
    const priority = css.getPropertyPriority(key)
    let written
    function reset() {
      if (written === undefined) return
      if (css.getPropertyValue(key) === written && css.getPropertyPriority(key) === 'important') {
        if (original) css.setProperty(key, original, priority)
        else css.removeProperty(key)
      }
      written = undefined
    }
    cleanups.push(reset)
    return value => {
      if (value == null) return reset()
      if (value !== written) {
        // The contract owns only these three pinning declarations until teardown.
        css.setProperty(key, value, 'important')
        written = css.getPropertyValue(key)
      }
    }
  }

  const height = property(track, 'height')
  const position = property(stage, 'position')
  const top = property(stage, 'top')

  function measure() {
    const size = stage.offsetHeight
    const available = (root ? root.clientHeight : win.innerHeight) - inset
    stationary = !!(media.matches || controller.reduced)
    // A taller-than-viewport stage should stay readable, never stranded below a pin.
    const pin = !stationary && size > 0 && size <= available + 1
    length = pin ? Math.max(1, Math.round(size * travel)) : 0
    position(pin ? 'sticky' : null)
    top(pin ? inset + 'px' : null)
    height(pin ? (size + length) + 'px' : null)
    measuring = false
  }

  function tick() {
    frame = 0
    if (closed) return
    const force = measuring
    if (measuring) measure()
    const origin = root ? root.getBoundingClientRect().top + root.clientTop : 0
    const view = root || doc.scrollingElement || doc.documentElement
    const y = root ? root.scrollTop : win.scrollY
    // A heading may be above the first pin, or a short stage can close the page.
    // Fit its start and finish to the space the reader can actually scroll.
    const top = track.getBoundingClientRect().top - origin + y - inset
    const start = Math.max(0, top)
    const limit = Math.max(0, view.scrollHeight - view.clientHeight)
    const end = Math.min(limit, top + length)
    distance = Math.max(0, end - start)
    const value = stationary || !distance ? still : Math.max(0, Math.min(1, (y - start) / distance))
    if (force || Math.abs(value - last) > 1e-6) {
      last = value
      controller.seek(value)
      onProgress?.(value)
    }
  }

  function schedule() {
    if (!closed && !frame) frame = win.requestAnimationFrame(tick)
  }

  function refresh() {
    measuring = true
    schedule()
  }

  function destroy() {
    if (closed) return
    closed = true
    events.abort()
    if (frame) win.cancelAnimationFrame(frame)
    for (const fn of cleanups) fn()
    if (installed.get(track) === binding) installed.delete(track)
  }

  const binding = { refresh, destroy, get progress() { return last }, get distance() { return distance } }
  installed.set(track, binding)

  try {
    const opts = { passive: true, signal: events.signal }
    const scroller = root || win
    scroller.addEventListener('scroll', schedule, opts)
    win.addEventListener('resize', refresh, opts)
    win.addEventListener('pageshow', refresh, opts)
    // Late images and metadata can move the track without resizing its contents.
    const eventsRoot = root || doc
    eventsRoot.addEventListener('load', schedule, {...opts, capture: true})
    eventsRoot.addEventListener('loadedmetadata', schedule, {...opts, capture: true})
    doc.fonts?.addEventListener?.('loadingdone', schedule, opts)
    media.addEventListener('change', refresh, opts)
    if (win.ResizeObserver) {
      const resize = new win.ResizeObserver(refresh)
      resize.observe(stage)
      resize.observe(root || doc.documentElement)
      if (!root && doc.body) resize.observe(doc.body)
      cleanups.push(() => resize.disconnect())
    }
    if (win.IntersectionObserver) {
      const entry = new win.IntersectionObserver(schedule, {root: root || null})
      entry.observe(track)
      cleanups.push(() => entry.disconnect())
    }
    doc.fonts?.ready.then(schedule)
    tick()
  } catch (error) {
    destroy()
    throw error
  }
  return binding
}
