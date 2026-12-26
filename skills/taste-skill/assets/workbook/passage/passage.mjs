export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const get = (selector, node = root) => node.querySelector(selector)
  const list = get('[data-list]')
  const empty = get('[data-empty]')
  const count = get('[data-count]')
  const toggle = get('[data-toggle]')
  const template = get('template[data-note]')
  const reduced = doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new doc.defaultView.AbortController()
  const listen = (node, type, fn, capture = false) =>
    node.addEventListener(type, fn, { capture, signal: events.signal })
  let flight, flash
  const entries = Array.from(root.querySelectorAll('[data-citation]'), source => {
    const save = get('[data-save]', source)
    const mark = get('mark', source)
    const ref = get('[data-number]', save)
    const note = template.content.firstElementChild.cloneNode(true)
    const quote = get('blockquote', note)
    const index = get('[data-number]', note)
    for (const button of note.querySelectorAll('button')) {
      button.setAttribute('aria-label', button.textContent.trim() + ' ' + ref.textContent)
    }
    index.textContent = ref.textContent
    quote.textContent = mark.textContent
    const saved = save.getAttribute('aria-pressed') === 'true'
    note.hidden = !saved
    list.append(note)
    const entry = { save, mark, note, quote, index, ref, saved }
    listen(save, 'click', () => change(entry))
    listen(get('[data-remove]', note), 'click', () => change(entry))
    listen(get('[data-return]', note), 'click', () => {
      settle()
      toggle.setAttribute('aria-expanded', 'false')
      save.focus({ preventScroll: true })
      mark.scrollIntoView({ block: 'center', behavior: 'instant' })
      if (!reduced.matches) flash = mark.animate?.(
        [{ opacity: .35 }, { opacity: 1 }], { duration: 460, easing: 'ease-out' })
    })
    return entry
  })

  function render() {
    const selected = []
    for (const { save, ref, saved } of entries) {
      save.setAttribute('aria-pressed', String(saved))
      get('[data-action]', save).textContent = saved ? options.saved ?? 'Saved' : options.save ?? 'Save'
      if (saved) selected.push(ref.textContent)
    }
    count.textContent = String(selected.length)
    empty.hidden = selected.length > 0
    return selected
  }

  function settle() {
    flash?.cancel()
    if (!flight) return
    const { entry, layer, tracks } = flight
    flight = null
    tracks.forEach(track => track.cancel())
    layer.remove()
    entry.note.removeAttribute('data-moving')
    entry.mark.removeAttribute('data-moving')
    entry.note.hidden = !entry.saved
    empty.hidden = entries.some(item => item.saved)
  }

  // A run ends wherever either column wraps. This keeps whole words together
  // even when a single source line becomes three lines in the narrower list.
  function runs(from, to) {
    const a = doc.createRange(), b = doc.createRange()
    const result = []
    let run
    for (const word of from.data.matchAll(/\S+/gu)) {
      const start = word.index, end = start + word[0].length
      a.setStart(from, start)
      a.setEnd(from, end)
      b.setStart(to, start)
      b.setEnd(to, end)
      const x = a.getBoundingClientRect(), y = b.getBoundingClientRect()
      if (!run || run.x.top !== x.top || run.y.top !== y.top) {
        run = { start, x, y }
        result.push(run)
      }
      run.text = from.data.slice(run.start, end)
    }
    return result
  }

  function transfer(entry) {
    const { mark, quote, ref, index, note, saved } = entry
    // Measure the neighboring notes in both layouts before starting any track.
    const neighbors = entries.filter(item => item !== entry && item.saved)
    const stack = list.parentElement
    const scroll = stack.scrollTop
    empty.hidden = true
    note.hidden = true
    const tops = neighbors.map(item => item.note.getBoundingClientRect().top)
    note.hidden = false
    stack.scrollTop = scroll
    const sheet = quote.getClientRects().length > 0
    const origin = root.getBoundingClientRect()
    const layer = doc.createElement('div')
    layer.setAttribute('data-flight', '')
    layer.setAttribute('aria-hidden', 'true')
    const tracks = []
    const target = (sheet ? index : count).getBoundingClientRect()
    const duration = sheet ? 620 : 420

    function move(node, frames) {
      const track = node.animate(frames, {
        duration, fill: 'both', easing: 'cubic-bezier(.45,0,.2,1)'
      })
      tracks.push(track)
      if (!saved) {
        track.currentTime = duration
        track.reverse()
      }
    }

    function strip(el, text, x, y, delay, fold) {
      const piece = doc.createElement('span')
      const style = doc.defaultView.getComputedStyle(el)
      piece.textContent = text
      const size = parseFloat(style.fontSize)
      Object.assign(piece.style, {
        fontFamily: style.fontFamily, fontSize: style.fontSize, fontStyle: style.fontStyle,
        fontWeight: style.fontWeight, letterSpacing: style.letterSpacing,
        lineHeight: x.height + 'px', top: x.top - origin.top + 'px',
        left: x.left - origin.left + 'px'
      })
      layer.append(piece)
      const scale = fold ? .12 : y.height / x.height
      const dx = y.left - x.left
      const dy = y.top - x.top + (y.height - x.height * scale) / 2
      const transform = (p, rise) =>
        `translate(${dx * p}px,${dy * p - rise}px) scale(${1 + (scale - 1) * p})`
      move(piece, [
        { transform: transform(0, 0), offset: delay },
        { transform: transform(.48, size * .72), offset: .46 + delay / 2 },
        { transform: transform(1, 0), opacity: fold ? 0 : 1 }
      ])
    }

    const parts = runs(mark.firstChild, sheet ? quote.firstChild : mark.firstChild)
    root.append(layer)
    for (const [i, part] of parts.entries()) {
      strip(mark, part.text, part.x, sheet ? part.y : target, .2 * (i + 1) / parts.length, !sheet)
    }
    strip(ref, ref.textContent, ref.getBoundingClientRect(), target, 0, !sheet)
    if (sheet) for (const control of note.querySelectorAll('button')) {
      move(control, [{ opacity: 0 }, { opacity: 0, offset: .62 }, { opacity: 1 }])
    }
    neighbors.forEach(({ note }, i) => {
      const dy = tops[i] - note.getBoundingClientRect().top
      if (dy) move(note, [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }])
    })
    note.setAttribute('data-moving', '')
    mark.setAttribute('data-moving', '')
    const current = flight = { entry, tracks, layer }
    tracks[0].onfinish = () => { if (flight === current && tracks[0].playState === 'finished') settle() }
  }

  function change(entry) {
    const { note, save } = entry
    if (flight?.entry !== entry) settle()
    entry.saved = !entry.saved
    if (note.contains(doc.activeElement)) {
      const next = entries.find(item => item.saved)
      const control = toggle.offsetWidth ? toggle : next ? get('[data-remove]', next.note) : save
      control.focus({ preventScroll: true })
    }
    note.inert = !entry.saved
    const selected = render()
    if (flight) {
      empty.hidden = true
      flight.tracks.forEach(track => track.reverse())
    } else if (reduced.matches || !root.animate) {
      note.hidden = !entry.saved
    } else {
      transfer(entry)
    }
    options.onChange?.(selected)
  }

  render()
  listen(toggle, 'click', () => {
    settle()
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'))
  })
  listen(reduced, 'change', settle)
  listen(root, 'scroll', () => { if (flight) settle() }, true)
  const observer = new doc.defaultView.ResizeObserver(settle)
  entries.forEach(({ mark }) => observer.observe(mark.parentElement))
  observer.observe(root)
  return () => {
    observer.disconnect()
    events.abort()
    settle()
    entries.forEach(({ note }) => note.remove())
  }
}
