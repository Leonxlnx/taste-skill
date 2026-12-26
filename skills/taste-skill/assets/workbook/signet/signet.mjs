const mounts = new WeakMap()

export function mount(root, options = {}) {
  const view = root.ownerDocument.defaultView
  mounts.get(root)?.()
  if (!root.animate || !view?.matchMedia || !view.KeyframeEffect ||
      !('composite' in view.KeyframeEffect.prototype)) return () => {}

  const travel = options.travel > 0 && Number.isFinite(options.travel) ? options.travel : 220
  const stagger = options.stagger >= 0 && Number.isFinite(options.stagger) ? options.stagger : 32
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new view.AbortController()
  let clips = []
  let hovered = false
  let focused = false
  let engaged = false
  let span = 0

  function stop() {
    for (const clip of clips) clip.cancel()
    clips = []
  }

  function expose() {
    // Read the current artwork on each entry, including responsive CSS changes.
    const parts = []
    for (const node of root.querySelectorAll('[data-signet-part]')) {
      const pose = view.getComputedStyle(node).getPropertyValue('--signet-out').trim()
      if (pose && pose !== 'none' && view.CSS.supports('transform', pose)) {
        parts.push({ node, pose })
      }
    }
    if (!parts.length) return

    // A shared timeline lets every blade retrace its own arc on early exit.
    span = 2 * (travel + stagger * (parts.length - 1)) + 70
    clips = parts.map(({ node, pose }, index) => {
      const start = index * stagger / span
      const peak = start + travel / span
      return node.animate([
        { offset: 0, transform: 'none' },
        { offset: start, transform: 'none', easing: 'cubic-bezier(.27,0,.16,1)' },
        { offset: peak, transform: pose },
        { offset: 1 - peak, transform: pose, easing: 'cubic-bezier(.42,0,.22,1)' },
        { offset: 1 - start, transform: 'none' },
        { offset: 1, transform: 'none' }
      ], { duration: span, composite: 'add' })
    })
    const lead = clips[0]
    lead.onfinish = () => {
      if (lead === clips[0]) clips = []
    }
  }

  function sync() {
    const next = hovered || focused
    if (engaged === next) return
    engaged = next
    if (reduced.matches) return
    const lead = clips[0]
    if (!lead || lead.playState === 'finished' || !lead.currentTime) {
      stop()
      if (next) expose()
      return
    }
    // Move toward the open pose on re-entry, or the nearest rest pose on exit.
    const beforePeak = lead.currentTime < span / 2
    for (const clip of clips) clip.playbackRate = next === beforePeak ? 1 : -1
  }

  function listen(target, type, fn) {
    target.addEventListener(type, fn, { signal: events.signal })
  }
  listen(root, 'pointerenter', event => {
    if (event.pointerType === 'mouse' && !event.buttons) {
      hovered = true
      sync()
    }
  })
  function leave(event) {
    if (event.pointerType !== 'mouse') return
    hovered = false
    sync()
  }
  listen(root, 'pointerleave', leave)
  listen(root, 'pointercancel', leave)
  listen(root, 'focus', () => {
    focused = root.matches(':focus-visible')
    sync()
  })
  listen(root, 'blur', () => {
    focused = false
    sync()
  })
  listen(root, 'click', stop)
  listen(reduced, 'change', stop)

  function cleanup() {
    if (events.signal.aborted) return
    events.abort()
    stop()
    mounts.delete(root)
  }
  mounts.set(root, cleanup)
  return cleanup
}
