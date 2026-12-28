const mounts = new WeakMap()

/** Turn a grid of native disclosures into a single, reversible programme. */
export function mount(root, options = {}) {
  mounts.get(root)?.()

  const shows = [...root.querySelectorAll(':scope > * > details')]
  const original = shows.map(d => [d.open, d.hasAttribute('inert')])
  const media = root.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)')
  const runs = new Set()
  let current = null

  function stop() {
    for (const run of runs) run.cancel()
    runs.clear()
  }

  function state(next) {
    current = next
    shows.forEach((show, i) => {
      show.open = show === next
      show.toggleAttribute('inert', original[i][1] || (!!next && show !== next))
    })
  }

  function toggle(show) {
    const next = current === show ? null : show
    const duration = Math.max(0, options.duration ?? 480)
    const parts = duration && !media.matches && show.animate
      ? [...show.querySelectorAll('[data-wb-travel]')] : []

    // Sample the frame on screen, even during a previous journey.
    const before = parts.map(part => part.getBoundingClientRect())
    stop()
    state(next)
    show.querySelector('summary').focus({ preventScroll: true })
    const after = parts.map(part => part.getBoundingClientRect())

    parts.forEach((part, i) => {
      const a = before[i], b = after[i]
      if (!a.width || !a.height || !b.width || !b.height) return
      const transform = `translate(${a.left-b.left}px, ${a.top-b.top}px) scale(${a.width/b.width}, ${a.height/b.height})`
      const run = part.animate([
        { transformOrigin: '0 0', transform },
        { transformOrigin: '0 0', transform: 'none' }
      ], { duration, easing: 'cubic-bezier(.22,.74,.19,1)' })
      runs.add(run)
      run.onfinish = run.oncancel = () => runs.delete(run)
    })
    options.onChange?.(next)
  }

  function click(event) {
    if (event.defaultPrevented) return
    const target = event.target.closest('summary, [data-wb-back]')
    const show = target?.closest('details')
    if (!shows.includes(show) || (current && show !== current)) return
    event.preventDefault()
    toggle(show)
  }

  function key(event) {
    if (current && event.key === 'Escape' && !event.defaultPrevented) {
      event.preventDefault()
      toggle(current)
    }
  }

  root.setAttribute('data-wb-mounted', '')
  state(null)
  root.addEventListener('click', click)
  root.addEventListener('keydown', key)
  media.addEventListener('change', stop)
  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(stop) : null
  resize?.observe(root)
  const fonts = root.ownerDocument.fonts
  fonts?.addEventListener('loadingdone', stop)

  function cleanup() {
    if (mounts.get(root) !== cleanup) return
    mounts.delete(root)
    stop()
    root.removeEventListener('click', click)
    root.removeEventListener('keydown', key)
    media.removeEventListener('change', stop)
    resize?.disconnect()
    fonts?.removeEventListener('loadingdone', stop)
    root.removeAttribute('data-wb-mounted')
    shows.forEach((show, i) => {
      show.open = original[i][0]
      show.toggleAttribute('inert', original[i][1])
    })
  }
  mounts.set(root, cleanup)
  return cleanup
}
