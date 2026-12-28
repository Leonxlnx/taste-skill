const instances = new WeakMap()

export function mount(root, options = {}) {
  instances.get(root)?.()
  const summary = root.querySelector('[data-summary]')
  const source = root.querySelector('[data-source]')
  const back = source.querySelector('[data-return]')
  const doc = root.ownerDocument
  const win = doc.defaultView
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const on = (el, type, fn) => el?.addEventListener(type, fn, {signal: events.signal})
  const duration = options.duration ?? 540
  const standalone = win === win.top
  const notes = new Map(Array.from(source.querySelectorAll('mark[id]'), note => [note.id, note]))
  const pairs = Array.from(summary.querySelectorAll('a[href^="#"]'), link =>
    ({link, note: notes.get(fragment(link.hash))})).filter(pair => pair.note)
  let selected, flight, disposed

  function fragment(hash) {
    try { return decodeURIComponent(hash.slice(1)) }
    catch { return hash.slice(1) }
  }

  function finish() {
    if (!flight) return
    const {animations, layer, note} = flight
    flight = null
    for (const animation of animations) animation.cancel()
    layer.remove()
    root.removeAttribute('data-moving')
    if (!selected) note.removeAttribute('data-cited')
  }

  function transfer(pair, forward) {
    const {link, note} = pair
    const start = link.querySelector('[data-phrase]')
    const end = note.querySelector('[data-phrase]')
    if (!start || !end || start.textContent !== end.textContent ||
        start.getClientRects().length !== 1 || end.getClientRects().length !== 1) {
      if (!forward) note.removeAttribute('data-cited')
      return
    }

    // Work in the reader's own coordinate system, including scaled previews.
    const layer = doc.createElement('span')
    layer.className = 'wb-evidence-ink'
    layer.setAttribute('aria-hidden', 'true')
    root.append(layer)
    const bounds = layer.getBoundingClientRect()
    if (!bounds.width || !bounds.height) {
      layer.remove()
      if (!forward) note.removeAttribute('data-cited')
      return
    }
    const sx = layer.offsetWidth / bounds.width, sy = layer.offsetHeight / bounds.height
    const box = r => ({
      x: (r.left - bounds.left) * sx, y: (r.top - bounds.top) * sy,
      w: r.width * sx, h: r.height * sy
    })
    const from = box(start.getBoundingClientRect())
    const to = box(end.getBoundingClientRect())
    const lines = Array.from(note.getClientRects(), box)
    const ink = win.getComputedStyle(start)
    const wash = win.getComputedStyle(note).backgroundColor
    const animations = []
    const run = (el, frames, easing = 'linear') => {
      const a = el.animate(frames, {duration, easing, fill: 'both'})
      if (!forward) {
        a.currentTime = duration
        a.reverse()
      }
      animations.push(a)
    }

    root.setAttribute('data-moving', '')
    run(summary, [{opacity: 1}, {opacity: 0, offset: .33}, {opacity: 0}])
    run(source, [{opacity: 0}, {opacity: 0, offset: .34}, {opacity: 1, offset: .83}, {opacity: 1}])
    run(note, {backgroundColor: ['transparent', 'transparent']})
    for (const word of [start, end]) run(word, {opacity: [0, 0]})

    // Unfold each line away from the words the reader followed.
    for (const line of lines) {
      const stroke = doc.createElement('i')
      stroke.style.transform = 'scaleX(0)'
      const row = Math.round((line.y - to.y) / Math.max(1, to.h))
      const origin = row === 0 ? to.x - line.x + to.w / 2 : row < 0 ? line.w : 0
      Object.assign(stroke.style, {
        left: line.x + 'px', top: line.y + 'px', width: line.w + 'px',
        height: line.h + 'px', background: wash, transformOrigin: origin + 'px 50%'
      })
      layer.append(stroke)
      run(stroke, [
        {transform: 'scaleX(0)', offset: Math.min(.78, .43 + Math.abs(row) * .1)},
        {transform: 'scaleX(1)', offset: Math.min(1, .83 + Math.abs(row) * .08)},
        {transform: 'scaleX(1)'}
      ])
    }

    const word = doc.createElement('span')
    word.textContent = start.textContent
    Object.assign(word.style, {
      font: ink.font, letterSpacing: ink.letterSpacing, color: ink.color,
      lineHeight: from.h + 'px', left: from.x + 'px', top: from.y + 'px'
    })
    layer.append(word)
    const move = 'translate(' + (to.x-from.x) + 'px,' + (to.y-from.y) + 'px)'
    run(word, [
      {transform: 'translate(0,0)', backgroundColor: 'transparent'},
      {backgroundColor: wash, offset: .29},
      {transform: move, backgroundColor: 'transparent', offset: .84},
      {transform: move, backgroundColor: 'transparent'}
    ], 'cubic-bezier(.42,0,.2,1)')

    flight = {animations, layer, note, link}
    animations[0].onfinish = () => {
      if (flight?.animations === animations && animations[0].playState === 'finished') finish()
    }
  }

  function change(next, interactive, focus) {
    if (next?.note === selected?.note) return
    const pair = next || selected
    const forward = !!next
    if (flight && (!interactive || flight.link !== pair.link)) finish()
    if (selected && next) selected.note.removeAttribute('data-cited')
    selected = next
    summary.inert = forward
    source.inert = !forward
    if (forward) pair.note.setAttribute('data-cited', '')
    if (focus) {
      const target = forward ? pair.note : pair.link
      target.focus({preventScroll: true})
      const rect = target.getBoundingClientRect()
      // Scroll only this document, never a page containing the preview.
      if (rect.top < 0 || rect.bottom > win.innerHeight) {
        const top = rect.top < 0 ? rect.top - 12 : rect.bottom - win.innerHeight + 12
        win.scrollBy({top, behavior: 'instant'})
      }
    }
    if (flight) {
      for (const animation of flight.animations) animation.reverse()
    } else if (interactive && duration > 0 && !motion.matches && root.animate) {
      transfer(pair, forward)
    } else if (!forward) {
      pair.note.removeAttribute('data-cited')
    }
  }

  function navigate(next) {
    const hash = (next?.link || back)?.hash || ''
    // Embedded previews must not add entries to their host's history.
    if (standalone && win.location.hash !== hash) {
      const url = new URL(win.location.href)
      url.hash = hash
      try { win.history.pushState(win.history.state, '', url.href) }
      catch { /* Keep the reader usable when history changes are blocked. */ }
    }
    change(next, true, true)
  }

  function restore() {
    const id = fragment(win.location.hash)
    const next = pairs.find(pair => pair.note.id === id)
    const active = doc.activeElement
    // Keep focus on unrelated links and on controls that remount the reader.
    const focus = (next || !id || id === summary.id) && (standalone || doc.hasFocus()) &&
      (!active || active === doc.body || root.contains(active))
    change(next, false, focus)
  }

  root.setAttribute('data-enhanced', '')
  source.inert = true
  restore()
  on(win, 'popstate', restore)
  on(win, 'hashchange', restore)
  on(root, 'click', e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return
    const link = e.target.closest('a[href^="#"]')
    if (!link) return
    if (link === back && selected) {
      e.preventDefault()
      navigate(null)
    } else if (summary.contains(link) && !selected) {
      const pair = pairs.find(pair => pair.link === link)
      if (!pair) return
      e.preventDefault()
      navigate(pair)
    }
  })
  on(root, 'keydown', e => {
    if (selected && e.key === 'Escape' && !e.defaultPrevented) {
      e.preventDefault()
      navigate(null)
    }
  })
  on(win, 'resize', finish)
  on(doc.fonts, 'loadingdone', finish)
  on(motion, 'change', finish)
  const resize = win.ResizeObserver && new win.ResizeObserver(finish)
  resize?.observe(root)

  function cleanup() {
    if (disposed) return
    disposed = true
    events.abort()
    resize?.disconnect()
    finish()
    selected?.note.removeAttribute('data-cited')
    root.removeAttribute('data-enhanced')
    summary.inert = source.inert = false
    instances.delete(root)
  }
  instances.set(root, cleanup)
  return cleanup
}
