const intent = [
  'pointerdown', 'touchstart', 'mousedown', 'focusin', 'keydown', 'click',
  'beforeinput', 'input', 'change', 'paste', 'dragenter', 'contextmenu'
]

// The host already shows "before". Only write two local preview states.
// A captured interaction hands the current state to the visitor unchanged.
export function liveResult(root, { before, change, result, show, readMs = 960, inspectMs = 1340 }) {
  const page = root.ownerDocument
  const view = page.defaultView
  let disposed = false
  let cancel = () => {}

  function play() {
    const motion = view?.matchMedia?.('screen and (prefers-reduced-motion: no-preference)')
    if (!motion?.matches || !motion.addEventListener || !view.IntersectionObserver || !view.AbortController) return

    const controller = new view.AbortController()
    const { signal } = controller
    let visible = false, changed = false, started = 0, remaining = readMs, timer = null

    function pause() {
      if (timer === null) return
      view.clearTimeout(timer)
      timer = null
      remaining = Math.max(0, remaining - (view.performance.now() - started))
    }

    function stop() {
      pause()
      watch.disconnect()
      controller.abort()
    }

    function sync() {
      if (signal.aborted) return
      if (!motion.matches || !root.isConnected) return stop()
      if (!visible || page.visibilityState !== 'visible') return pause()
      if (timer !== null) return
      started = view.performance.now()
      timer = view.setTimeout(() => {
        timer = null
        if (signal.aborted || !visible || page.visibilityState !== 'visible' ||
            !motion.matches || !root.isConnected) return sync()
        if (changed) {
          stop()
          show(result)
        } else {
          changed = true
          remaining = inspectMs
          show(change)
          sync()
        }
      }, remaining)
    }

    const watch = new view.IntersectionObserver(entries => {
      const entry = entries[entries.length - 1]
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.45
      sync()
    }, { threshold: 0.45 })

    cancel = stop
    for (const type of intent) root.addEventListener(type, stop, { signal, capture: true, passive: true })
    page.addEventListener('visibilitychange', sync, { signal })
    motion.addEventListener('change', stop, { signal })
    watch.observe(root)
  }

  if (!root.contains(page.activeElement)) play()
  return {
    stop() { cancel() },
    reset() { cancel(); if (!disposed) show(before) },
    replay() { cancel(); if (!disposed) { show(before); play() } },
    dispose() { disposed = true; cancel() }
  }
}
