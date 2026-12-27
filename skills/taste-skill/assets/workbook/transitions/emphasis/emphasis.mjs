const instances = new WeakMap()

// Keep the hit areas from the start of a gesture. A growing word should never
// steal its neighbour's pointer, even when two words trade half a line of space.
function pressure(boxes, x, y) {
  const ranked = boxes.map(({ left, top, width, height }, index) => {
    const dx = Math.abs(x - left - width / 2)
    const dy = Math.abs(y - top - height / 2)
    const edge = Math.hypot(Math.max(0, dx - width / 2), Math.max(0, dy - height / 2))
    return { index, distance: edge + Math.hypot(dx, dy) * .065, height }
  }).sort((a, b) => a.distance - b.distance)
  const [a, b] = ranked
  const reach = Math.max(16, Math.min(90, .32 * Math.min(a.height, b.height)))
  const share = .5 * Math.max(0, 1 - (b.distance - a.distance) / reach) ** 1.5
  return { index: a.index, other: b.index, share }
}

/**
 * Give intact, author-chosen words or phrases a movable speaking stress.
 * The buttons and their visible text stay in the document throughout.
 */
export function emphasis(root, options = {}) {
  instances.get(root)?.destroy()
  const win = root.ownerDocument.defaultView
  const lines = [...root.querySelectorAll('[data-emphasis-line]')]
  const words = lines.flatMap(line => [...line.querySelectorAll('button[data-emphasis-word]')])
  if (words.length < 2) throw new RangeError('Emphasis needs at least two words.')
  const normalize = i => Number.isFinite(i) ? Math.min(words.length - 1, Math.max(0, Math.round(i))) : 0
  let index = normalize(options.index ?? words.findIndex(word => word.getAttribute('aria-checked') === 'true'))
  const listeners = new win.AbortController()
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0, last = 0, drag = null, disposed = false, focusing = false
  const restore = []
  function remember(node, ...names) {
    for (const name of names) {
      const old = node.getAttribute(name)
      restore.push(() => old === null ? node.removeAttribute(name) : node.setAttribute(name, old))
    }
  }
  function variable(node, name) {
    const old = node.style.getPropertyValue(name)
    const priority = node.style.getPropertyPriority(name)
    restore.push(() => old ? node.style.setProperty(name, old, priority) : node.style.removeProperty(name))
  }
  remember(root, 'role', 'data-emphasis-dragging')
  root.setAttribute('role', 'radiogroup')
  for (const line of lines) variable(line, '--emphasis-fit')
  for (const word of words) {
    remember(word, 'role', 'aria-checked', 'tabindex')
    variable(word, '--emphasis')
    word.setAttribute('role', 'radio')
  }

  const weights = words.map((_, i) => Number(i === index))
  const target = weights.slice()
  const velocity = weights.map(() => 0)
  const ratios = lines.map(() => 1)

  // Measure whole runs with native kerning and shaping. Divide out the last
  // fit, so each frame needs just one batch of reads and one batch of writes.
  function fit() {
    if (disposed) return
    const width = root.getBoundingClientRect().width
    if (!width) return
    const available = width * .91
    const measured = lines.map((line, i) => line.getBoundingClientRect().width / ratios[i])
    lines.forEach((line, i) => {
      const next = Math.min(1, available / Math.max(1, measured[i]))
      if (Math.abs(next - ratios[i]) < .0002 && line.style.getPropertyValue('--emphasis-fit')) return
      ratios[i] = next
      line.style.setProperty('--emphasis-fit', String(next))
    })
  }

  function draw() {
    words.forEach((word, i) => word.style.setProperty('--emphasis', weights[i].toFixed(4)))
    fit()
  }

  // Exact critically damped response. Interrupting a move keeps the velocity
  // of each word. During a press the type follows the finger more closely.
  function advance(now) {
    frame = 0
    const dt = Math.min(.09, Math.max(0, (now - last) / 1000))
    last = now
    const rate = drag ? 46 : 24
    const decay = Math.exp(-rate * dt)
    let moving = false
    weights.forEach((value, i) => {
      const delta = value - target[i]
      const impulse = velocity[i] + rate * delta
      const next = (delta + impulse * dt) * decay
      velocity[i] = (velocity[i] - rate * impulse * dt) * decay
      if (Math.abs(next) < .0008 && Math.abs(velocity[i]) < .025) {
        weights[i] = target[i]
        velocity[i] = 0
      } else {
        weights[i] = Math.min(1, Math.max(0, target[i] + next))
        moving = true
      }
    })
    draw()
    if (moving) frame = win.requestAnimationFrame(advance)
  }

  function animate(immediate = false) {
    if (immediate || motion.matches) {
      win.cancelAnimationFrame(frame)
      frame = 0
      velocity.fill(0)
      weights.splice(0, weights.length, ...target)
      draw()
    } else if (!frame) {
      last = win.performance.now()
      frame = win.requestAnimationFrame(advance)
    }
  }

  function choose(i, { focus = false, immediate = false, other = -1, share = 0 } = {}) {
    if (disposed) return
    const previous = index
    index = normalize(i)
    words.forEach((word, j) => {
      const active = j === index
      if (active || j === previous || immediate) {
        word.tabIndex = active ? 0 : -1
        word.setAttribute('aria-checked', String(active))
      }
      target[j] = active ? 1 - share : j === other ? share : 0
    })
    animate(immediate)
    if (focus && root.ownerDocument.activeElement !== words[index]) {
      focusing = true
      try { words[index].focus({ preventScroll: true }) }
      finally { focusing = false }
    }
    if (index !== previous) options.onChange?.(index, words[index])
  }

  function release() {
    if (!drag) return
    const { pointerId } = drag
    drag = null
    root.removeAttribute('data-emphasis-dragging')
    if (root.hasPointerCapture(pointerId)) root.releasePointerCapture(pointerId)
  }

  function select(i, settings) {
    release()
    choose(i, settings)
  }

  function wordIndex(event) {
    return words.indexOf(event.target.closest('button[data-emphasis-word]'))
  }

  function listen(event, handler, node = root) {
    node.addEventListener(event, handler, { signal: listeners.signal })
  }

  listen('pointerdown', event => {
    const i = wordIndex(event)
    if (drag || i < 0 || !event.isPrimary || event.button !== 0) return
    event.preventDefault()
    drag = {
      pointerId: event.pointerId, before: index,
      boxes: words.map(word => word.getBoundingClientRect())
    }
    root.setPointerCapture(event.pointerId)
    root.setAttribute('data-emphasis-dragging', '')
    choose(i, { focus: true })
  })

  listen('pointermove', event => {
    if (drag?.pointerId !== event.pointerId) return
    const hit = pressure(drag.boxes, event.clientX, event.clientY)
    choose(hit.index, { focus: true, other: hit.other, share: motion.matches ? 0 : hit.share })
  })

  listen('pointerup', event => {
    if (drag?.pointerId !== event.pointerId) return
    select(index, { focus: true })
  })
  function cancel(event) {
    if (drag?.pointerId === event.pointerId) select(drag.before, { focus: true })
  }
  listen('pointercancel', cancel)
  listen('lostpointercapture', cancel)
  listen('focusin', event => {
    const i = wordIndex(event)
    if (!focusing && i >= 0) select(i)
  })
  listen('click', event => {
    // Captured pointer clicks arrive on the group. Keyboard and assistive
    // technology can still activate a word with no prior pointer events.
    const i = wordIndex(event)
    if (i >= 0) select(i, { focus: true })
  })
  listen('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || wordIndex(event) < 0) return
    let next
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown': next = (index + 1) % words.length; break
      case 'ArrowLeft':
      case 'ArrowUp': next = (index + words.length - 1) % words.length; break
      case 'Home': next = 0; break
      case 'End': next = words.length - 1; break
      case 'Escape': if (!drag) return; next = drag.before; break
      default: return
    }
    event.preventDefault()
    select(next, { focus: true })
  })

  listen('change', () => choose(index, { immediate: true }), motion)
  listen('resize', fit, win)
  if (root.ownerDocument.fonts) listen('loadingdone', fit, root.ownerDocument.fonts)
  const observer = new win.ResizeObserver(fit)
  observer.observe(root)
  choose(index, { immediate: true })

  const control = {
    get index() { return index },
    select,
    refresh: fit,
    destroy() {
      if (disposed) return
      disposed = true
      listeners.abort()
      observer.disconnect()
      win.cancelAnimationFrame(frame)
      release()
      for (const reset of restore) reset()
      instances.delete(root)
    },
  }
  instances.set(root, control)
  return control
}
