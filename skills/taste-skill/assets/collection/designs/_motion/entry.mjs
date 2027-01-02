// The exported component can sit far below the fold. Spend its one
// entrance only when both the media and a visible part of the frame exist.
export function firstView(node, pictures = []) {
  const doc = node.ownerDocument, win = doc.defaultView
  const reduce = win.matchMedia?.('(prefers-reduced-motion: reduce)')
  if (!win.IntersectionObserver || reduce?.matches) return () => {}

  const pending = new win.AbortController()
  const lifetime = new win.AbortController()
  let visible = false
  const observer = new win.IntersectionObserver(records => {
    const last = records[records.length - 1]
    const { width, height } = last.boundingClientRect
    // A tall story can exceed five screens. Its full area is never visible.
    const viewport = last.rootBounds
    const cap = viewport && width && height
      ? Math.min(1, viewport.width / width) * Math.min(1, viewport.height / height)
      : 1
    visible = last.isIntersecting && width > 0 && height > 0 && last.intersectionRatio >= .18 * cap
    start()
  }, { threshold: [0, .025, .05, .09, .13, .18] })

  function stopWaiting() {
    observer.disconnect()
    pending.abort()
  }
  function finish() {
    stopWaiting()
    lifetime.abort()
    delete node.dataset.arrival
  }
  function start() {
    if (pending.signal.aborted || !visible || doc.hidden) return
    if (pictures.some(img => img.hasAttribute('src') && !img.complete)) return
    stopWaiting()
    node.dataset.arrival = 'playing'
  }

  const wait = { signal: pending.signal }
  const untilDone = { signal: lifetime.signal }
  for (const img of pictures) {
    if (img.complete) continue
    img.addEventListener('load', start, wait)
    img.addEventListener('error', start, wait)
  }
  doc.addEventListener('visibilitychange', start, wait)
  // Switching back to normal motion must not restart a settled entrance.
  reduce?.addEventListener('change', finish, untilDone)
  // A finger can start a vertical scroll over an image. Only real focus
  // inside the composition needs to skip the entrance.
  node.addEventListener('focusin', finish, untilDone)
  node.dataset.arrival = 'pending'
  observer.observe(node)
  return finish
}
