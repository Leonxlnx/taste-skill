const owners = new WeakMap()

export function mount(root, options = {}) {
  owners.get(root)?.()
  const win = root.ownerDocument.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const index = root.querySelector('[data-index]')
  const duration = Math.max(0, options.duration ?? 760)
  const wasInert = index.inert
  const focus = button => button.focus({ preventScroll: true })
  let work, effects = [], generation = 0

  function finish() {
    generation++
    for (const effect of effects) effect.cancel()
    effects = []
    if (!work || work.expanded) return
    const { slot, scene, button, back, copy } = work
    const restore = scene.contains(root.ownerDocument.activeElement)
    copy.hidden = back.hidden = true
    button.hidden = false
    slot.append(scene)
    index.inert = wasInert
    work = null
    if (restore) focus(button)
  }

  function measure() {
    const { scene, art, title } = work
    return [scene, art, title].map(el => el.getBoundingClientRect())
  }

  function play(small, large) {
    const { scene, art, title, back, copy, expanded } = work
    const a = small[0], b = large[0]
    if (!(b.width && b.height && a.width && a.height)) return finish()
    const x = scene.offsetWidth / b.width, y = scene.offsetHeight / b.height
    const inset = [(a.top - b.top) * y, (b.right - a.right) * x,
      (b.bottom - a.bottom) * y, (a.left - b.left) * x].join('px ')
    const animate = (el, frames) => effects.push(el.animate(frames, {
      duration, fill: 'both', easing: 'cubic-bezier(.68,0,.16,1)',
      direction: expanded ? 'normal' : 'reverse'
    }))
    animate(scene, { clipPath: ['inset(' + inset + 'px)', 'inset(0px)'] })
    for (const [i, el] of [[1, art], [2, title]]) {
      const start = small[i], end = large[i]
      if (!end.width || !end.height) continue
      const dx = (start.left - end.left) * x, dy = (start.top - end.top) * y
      animate(el, { transform: [
        'translate(' + dx + 'px,' + dy + 'px) scale(' +
          start.width / end.width + ',' + start.height / end.height + ')', 'none'
      ] })
    }
    for (const el of [copy, back]) {
      animate(el, [{ opacity: 0 }, { opacity: 0, offset: .62 }, { opacity: 1 }])
    }
    const id = ++generation
    Promise.all(effects.map(a => a.finished)).then(() => {
      if (id === generation) finish()
    }, () => {
      if (id === generation) finish()
    })
  }

  function change(expanded) {
    if (expanded === work.expanded) return
    const { scene, slot, button, back, copy } = work
    work.expanded = expanded
    button.hidden = expanded
    back.hidden = !expanded
    if (effects.length) {
      for (const effect of effects) effect.reverse()
      focus(expanded ? back : button)
      return
    }
    const motion = duration && !reduced.matches && scene.animate
    if (!expanded && !motion) {
      focus(button)
      return finish()
    }
    // Read the live slot on return. A font, zoom or layout change may have moved it.
    const scroll = expanded ? 0 : scene.scrollTop
    if (!expanded) {
      slot.append(scene)
      copy.hidden = true
    }
    const small = motion && measure()
    root.append(scene)
    index.inert = true
    copy.hidden = false
    scene.scrollTop = scroll
    focus(expanded ? back : button)
    if (motion) play(small, measure())
  }

  function click(event) {
    const trigger = event.target.closest('[data-open], [data-close]')
    if (!trigger || trigger.closest('[data-wb-folio]') !== root) return
    const scene = trigger.closest('[data-scene]')
    if (work && work.scene !== scene) return
    if (!work) {
      const find = name => scene.querySelector('[data-' + name + ']')
      work = {
        slot: scene.parentElement, scene, button: find('open'), back: find('close'),
        art: find('art'), title: find('heading'), copy: find('copy'), expanded: false
      }
    }
    change(trigger.hasAttribute('data-open'))
  }

  function key(event) {
    if (event.key === 'Escape' && work && !event.defaultPrevented) {
      event.preventDefault()
      change(false)
    }
  }

  const resize = win.ResizeObserver && new win.ResizeObserver(() => {
    if (effects.length) finish()
  })
  resize?.observe(root)
  reduced.addEventListener('change', finish)
  root.addEventListener('click', click)
  root.addEventListener('keydown', key)
  function cleanup() {
    if (owners.get(root) !== cleanup) return
    owners.delete(root)
    root.removeEventListener('click', click)
    root.removeEventListener('keydown', key)
    reduced.removeEventListener('change', finish)
    resize?.disconnect()
    if (work) work.expanded = false
    finish()
  }
  owners.set(root, cleanup)
  return cleanup
}
