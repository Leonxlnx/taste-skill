const mounted = new WeakMap()

// Each track contains opaque, overlapping alternatives for one visual region.
function track(node) {
  const panels = Array.from(node.children)
  let current, from, to, pair
  function settle() {
    if (pair) {
      for (const animation of pair) {
        animation.onfinish = null
        animation.cancel()
      }
      pair = null
    }
    for (const panel of panels) panel.hidden = panel !== current
  }
  function show(key, backward, instant) {
    const next = panels.find(p => p.dataset.syncPanel === key)
    if (!next || next === current) return
    const old = current
    current = next
    for (const panel of panels) panel.inert = panel !== current
    if (!old || instant || !next.animate) return settle()
    if (pair && (next === from || next === to)) {
      for (const animation of pair) animation.reverse()
      return
    }
    settle()
    from = old
    to = next
    old.hidden = false
    const offset = y => ({ transform: 'translateY(' + y + '%)' })
    const dy = backward ? -100 : 100
    const timing = {duration: 520, easing: 'cubic-bezier(.68,0,.16,1)', fill: 'both'}
    pair = [
      old.animate([offset(0), offset(-dy)], timing),
      next.animate([offset(dy), offset(0)], timing)
    ]
    pair[1].onfinish = settle
  }
  return {show, settle}
}

export function mount(root, options = {}) {
  mounted.get(root)?.()
  const {render, reduce, history = [options.initial], limit = 80} = options
  const states = history.slice(-Math.max(2, limit))
  let index = states.length - 1
  const all = selector => Array.from(root.querySelectorAll(selector))
  const tracks = all('[data-sync-track]').map(track)
  const undo = all('[data-sync-action="undo"]')
  const redo = all('[data-sync-action="redo"]')
  const motion = root.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)')
  const settle = () => tracks.forEach(t => t.settle())
  function update(old, direction) {
    const key = render(states[index], old, direction)
    for (const button of undo) button.setAttribute('aria-disabled', String(!index))
    for (const button of redo) button.setAttribute('aria-disabled', String(index === states.length - 1))
    for (const t of tracks) t.show(key, direction === 'undo', motion.matches)
  }
  function dispatch(action, control) {
    const old = states[index]
    if (action === 'undo') {
      if (!index) return
      index--
    } else if (action === 'redo') {
      if (index >= states.length - 1) return
      index++
    } else {
      const next = reduce(old, action, control)
      if (Object.is(next, old)) return
      states.splice(index + 1, Infinity, next)
      if (states.length > Math.max(2, limit)) states.shift()
      index = states.length - 1
    }
    update(old, action)
  }
  function input(event) {
    const target = event.target.closest('[data-sync-action]')
    if (!target || target.closest('[data-wb-sync]') !== root ||
        target.matches('[aria-disabled="true"],:disabled')) return
    const click = target.matches('button')
    if ((event.type === 'click') === click) dispatch(target.dataset.syncAction, target)
  }
  function shortcuts(event) {
    const {target, ctrlKey, metaKey, altKey, shiftKey} = event
    if (event.defaultPrevented || (!ctrlKey && !metaKey) || altKey ||
        target.isContentEditable || target.matches('input,textarea') ||
        target.closest('[data-wb-sync]') !== root) return
    const key = event.key.toLowerCase()
    if (key !== 'z' && key !== 'y') return
    event.preventDefault()
    dispatch(key === 'y' || shiftKey ? 'redo' : 'undo')
  }
  function cleanup() {
    if (mounted.get(root) !== cleanup) return
    mounted.delete(root)
    root.removeEventListener('keydown', shortcuts)
    root.removeEventListener('click', input)
    root.removeEventListener('change', input)
    motion.removeEventListener('change', settle)
    settle()
  }
  update(states[index - 1] ?? states[index], 'init')
  motion.addEventListener('change', settle)
  root.addEventListener('click', input)
  root.addEventListener('change', input)
  root.addEventListener('keydown', shortcuts)
  mounted.set(root, cleanup)
  return cleanup
}
