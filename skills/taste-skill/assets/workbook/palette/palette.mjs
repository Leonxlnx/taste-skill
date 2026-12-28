export function mount(root, options = {}) {
  const find = name => root.querySelector('.wbp-' + name)
  const panel = find('panel'), input = find('query'), trigger = find('open')
  const undo = find('undo'), empty = find('empty'), status = find('status')
  const rows = [...panel.querySelectorAll('[data-command]')]
  const view = root.ownerDocument.defaultView
  const reduce = view.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new view.AbortController()
  const history = []
  let passage = root.querySelector('[data-initial]') || root.querySelector('[data-passage]')
  let shown = false, previous, range, backwards, active, flight, fade

  function setPassage(next) {
    if (passage === next) return
    passage.removeAttribute('data-current')
    passage = next
    range = null
  }

  function remember() {
    const selection = view.getSelection()
    if (selection?.rangeCount && passage.contains(selection.anchorNode) &&
        passage.contains(selection.focusNode)) {
      range = selection.getRangeAt(0).cloneRange()
      backwards = selection.anchorNode !== range.startContainer || selection.anchorOffset !== range.startOffset
    }
  }

  function restore(node) {
    if (!node || !root.contains(node)) return
    node.focus()
    if (node !== passage || !range || !passage.contains(range.commonAncestorContainer)) return
    const selection = view.getSelection()
    if (backwards && selection.setBaseAndExtent) {
      selection.setBaseAndExtent(range.endContainer, range.endOffset, range.startContainer, range.startOffset)
    } else {
      selection.removeAllRanges()
      selection.addRange(range)
    }
  }

  function settle() {
    flight?.cancel()
    fade?.cancel()
    flight = fade = null
    panel.hidden = !shown
  }

  // Capture an interrupted flight before measuring the untransformed sheet.
  function move(land = false, prior) {
    const style = view.getComputedStyle(panel)
    const start = flight ? { transform: style.transform, opacity: style.opacity,
      backgroundColor: style.backgroundColor } : null
    const alpha = flight ? view.getComputedStyle(panel.firstElementChild).opacity : 1
    flight?.cancel()
    fade?.cancel()
    panel.hidden = false
    panel.inert = !shown
    if (reduce.matches || !panel.animate) return settle()
    if (start && prior) {
      const now = panel.getBoundingClientRect()
      const x = prior.left - now.left + (prior.width - now.width) / 2
      const y = prior.top - now.top + (prior.height - now.height) / 2
      start.transform = 'translate(' + x + 'px,' + y + 'px) scale(' +
        prior.width / (now.width || 1) + ',' + prior.height / (now.height || 1) + ')'
    }
    const resting = { transform: 'none', opacity: 1 }
    const tucked = { transform: 'translateY(-8px) scale(.96)', opacity: 0 }
    let frames = shown ? [start || tucked, resting] : [start || resting, tucked]
    let duration = shown ? 190 : 130
    if (land) {
      const a = panel.getBoundingClientRect(), b = passage.getBoundingClientRect()
      const x = b.left - a.left + (b.width - a.width) / 2
      const y = b.top - a.top + (b.height - a.height) / 2
      const color = style.getPropertyValue('--wbp-landing').trim() || style.backgroundColor
      const dest = 'translate(' + x + 'px,' + y + 'px) scale(' +
        b.width / (a.width || 1) + ',' + b.height / (a.height || 1) + ')'
      frames = [start || resting,
        { offset: .24, opacity: 1, backgroundColor: color,
          transform: 'translate(' + x * .19 + 'px,' + y * .19 + 'px) scale(.96,.72)' },
        { offset: .8, opacity: .48, backgroundColor: color, transform: dest },
        { opacity: 0, backgroundColor: color, transform: dest }]
      duration = 420
    }
    const timing = { duration, easing: 'cubic-bezier(.27,.05,.22,1)', fill: 'both' }
    fade = panel.firstElementChild.animate(
      [{ opacity: alpha }, { opacity: shown ? 1 : 0 }], { ...timing, duration: land ? 96 : duration })
    const animation = flight = panel.animate(frames, timing)
    animation.onfinish = () => { if (flight === animation) settle() }
  }

  function select(row) {
    active = row
    for (const item of rows) item.setAttribute('aria-selected', String(item === row))
    if (row) input.setAttribute('aria-activedescendant', row.id)
    else input.removeAttribute('aria-activedescendant')
  }

  function filter() {
    const terms = input.value.toLowerCase().trim().split(/\s+/)
    for (const row of rows) {
      const text = (row.getAttribute('aria-label') + ' ' + (row.dataset.search || '')).toLowerCase()
      row.hidden = !terms.every(term => text.includes(term))
    }
    select(rows.find(row => !row.hidden))
    empty.hidden = !!active
  }

  function expand(value) {
    shown = value
    trigger.setAttribute('aria-expanded', String(value))
    input.setAttribute('aria-expanded', String(value))
    passage.toggleAttribute('data-current', value)
  }

  function open() {
    previous = root.ownerDocument.activeElement
    if (!root.contains(previous)) previous = trigger
    remember()
    const prior = flight && panel.getBoundingClientRect()
    expand(true)
    input.value = ''
    filter()
    move(false, prior)
    input.focus()
  }

  function close(node, land = false) {
    const visible = shown
    expand(false)
    restore(node)
    if (visible) move(land)
  }

  function apply(row) {
    if (!row) return
    if (!shown) remember()
    const revert = options.actions[row.dataset.command](passage)
    history.push({ passage, revert })
    if (history.length > 100) history.shift()
    undo.disabled = false
    if (status) status.textContent = row.getAttribute('aria-label') + ' changed'
    close(passage, true)
  }

  function reverse() {
    const change = history.pop()
    if (!change) return
    setPassage(change.passage)
    change.revert()
    undo.disabled = !history.length
    if (status) status.textContent = 'Change undone'
    close(passage)
  }

  function on(type, handler) {
    root.addEventListener(type, handler, { signal: events.signal })
  }
  on('focusin', e => {
    const line = e.target.closest('[data-passage]')
    if (line) setPassage(line)
  })
  on('focusout', e => {
    if (passage.contains(e.target)) remember()
    if (shown && !panel.contains(e.relatedTarget) && e.relatedTarget !== trigger &&
        e.relatedTarget !== undo) close()
  })
  on('input', e => {
    if (e.target === input) filter()
    if (e.target.closest('[data-passage]')) {
      history.length = 0
      undo.disabled = true
    }
  })
  on('mousedown', e => {
    if (panel.contains(e.target) && !e.target.closest('button, input')) e.preventDefault()
  })
  on('pointermove', e => {
    const row = e.target.closest('[data-command]')
    if (shown && row && e.pointerType === 'mouse' && active !== row) select(row)
  })
  on('click', e => {
    const row = e.target.closest('[data-command]')
    if (trigger.contains(e.target)) shown ? close(previous) : open()
    else if (undo.contains(e.target)) reverse()
    else if (shown && row && !row.hidden) apply(row)
    else if (shown && e.target.closest('.wbp-close')) close(previous)
  })
  on('keydown', e => {
    if (e.isComposing || e.defaultPrevented || e.altKey || e.shiftKey) return
    const key = e.key.toLowerCase()
    let action
    if (e.metaKey || e.ctrlKey) {
      const row = rows.find(item => item.dataset.key === key)
      if (key === 'k') action = () => shown ? close(previous) : open()
      else if (key === 'z' && (!shown || !input.value) && history.length) action = reverse
      else if (row) action = () => apply(row)
    } else if (shown) {
      if (key === 'escape') action = () => close(previous)
      else if (e.target === input && key === 'enter') action = () => apply(active)
      else if (e.target === input && (key === 'arrowdown' || key === 'arrowup')) {
        const list = rows.filter(item => !item.hidden)
        const i = list.indexOf(active) + (key === 'arrowdown' ? 1 : -1)
        action = () => select(list[(i + list.length) % list.length])
      }
    }
    if (action) {
      e.preventDefault()
      if (!e.repeat || key.startsWith('arrow')) action()
    }
  })

  reduce.addEventListener('change', settle, { signal: events.signal })
  const resize = view.ResizeObserver && new view.ResizeObserver(() => {
    if (!shown && flight) settle()
  })
  resize?.observe(root)
  undo.disabled = true
  expand(false)
  settle()
  if (options.open) open()
  return () => {
    events.abort()
    resize?.disconnect()
    expand(false)
    settle()
    panel.inert = false
    undo.disabled = true
    input.value = ''
    select(null)
    for (const row of rows) row.hidden = false
    empty.hidden = true
    if (status) status.textContent = ''
  }
}
