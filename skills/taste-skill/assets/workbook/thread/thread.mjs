const owners = new WeakMap()
let serial = 0

export function mount(root, options = {}) {
  owners.get(root)?.()
  const doc = root.ownerDocument, win = doc.defaultView
  const stop = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: stop.signal })
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const passages = new Map()
  const duration = 530

  function make(tag, cls, text) {
    const node = doc.createElement(tag)
    node.className = 'wt-' + cls
    if (text != null) node.textContent = text
    if (tag === 'button') node.type = 'button'
    return node
  }

  // Group adjacent words only while both ends of their journey share a line.
  function flights(source, target, shell) {
    const range = doc.createRange()
    function bounds(node, start, end) {
      range.setStart(node.firstChild, start)
      range.setEnd(node.firstChild, end)
      return range.getBoundingClientRect()
    }
    const text = source.textContent
    const runs = []
    const leading = parseFloat(win.getComputedStyle(source).lineHeight) || 0
    for (const word of text.matchAll(/\S+/gu)) {
      const start = word.index, end = start + word[0].length
      const a = bounds(source, start, end), b = bounds(target, start, end)
      if (leading && Math.max(a.height, b.height) > leading * 1.5) return []
      const prev = runs.at(-1)
      if (prev && a.top === prev.a.top && b.top === prev.b.top) prev.end = end
      else runs.push({ start, end, a, b })
    }
    for (const run of runs) {
      const strip = make('span', 'strip')
      strip.setAttribute('aria-hidden', 'true')
      run.ink = make('mark', 'ink', text.slice(run.start, run.end))
      strip.append(run.ink)
      shell.append(strip)
    }
    if (!runs.length) return []
    // Separate the lines vertically before changing their wrap, so strips never cross.
    const top = runs[0].a.top
    const step = Math.max(leading, runs[0].a.height + 4)
    const travel = runs.at(-1).b.top - top - (runs.length - 1) * step
    return runs.map(({ a, b, ink }, i) => {
      const origin = ink.getBoundingClientRect()
      const x = a.left - origin.left, y = a.top - origin.top
      const u = b.left - origin.left, v = b.top - origin.top
      const row = k => top + i * step + k * travel - origin.top
      const move = (dx, dy) => 'translate(' + dx + 'px,' + dy + 'px)'
      return [ink.parentElement, [
        { transform: move(x, y) },
        { transform: move(x, row(.14)), offset: .16 },
        { transform: move((x + u) / 2, row(.5)) + ' rotate(-.6deg)' },
        { transform: move(u, row(.86)), offset: .84 },
        { transform: move(u, v) }
      ]]
    })
  }

  function attach(p, source, start, saved = {}) {
    const local = new win.AbortController()
    const bind = (node, type, fn) => node.addEventListener(type, fn, { signal: local.signal })
    const quote = source.textContent
    if (saved.quote && saved.quote !== quote) saved = {}
    const notes = [...(saved.notes || [])]
    let resolved = !!saved.resolved, open = false, running
    const shell = make('div', 'shell')
    const pin = make('button', 'pin')
    const count = make('span', 'count')
    const sheet = make('div', 'sheet')
    const clip = make('div', 'clip')
    const panel = make('section', 'panel')
    const head = make('div', 'head')
    const cited = make('blockquote', 'quote')
    const ink = make('mark', 'ink', quote)
    const tools = make('div', 'actions')
    const state = make('button', 'change')
    const close = make('button', 'close', '×')
    const log = make('ol', 'log')
    const form = make('form', 'form')
    const input = make('textarea', 'input')
    const submit = make('button', 'post', 'Post')

    sheet.id = 'wb-thread-' + ++serial
    pin.setAttribute('aria-controls', sheet.id)
    pin.append(count)
    panel.setAttribute('aria-label', 'Discussion')
    close.setAttribute('aria-label', 'Close discussion')
    log.setAttribute('aria-live', 'polite')
    input.setAttribute('aria-keyshortcuts', 'Control+Enter Meta+Enter')
    input.rows = 2
    input.placeholder = 'Add a note…'
    input.setAttribute('aria-label', 'Add a note')
    submit.type = 'submit'
    submit.disabled = true
    form.append(input, submit)
    cited.append(ink)
    tools.append(state, close)
    head.append(cited, tools)
    panel.append(head, log, form)
    clip.append(panel)
    sheet.append(clip)
    shell.append(pin, sheet)
    p.after(shell)

    function append({ name, text }) {
      const item = make('li', 'note')
      const initials = name.trim().split(/\s+/).slice(0, 2).map(s => Array.from(s)[0]).join('')
      const avatar = make('span', 'avatar', initials.toUpperCase())
      avatar.setAttribute('aria-hidden', 'true')
      const copy = make('div', 'copy')
      copy.append(make('strong', 'name', name), doc.createTextNode(text))
      item.append(avatar, copy)
      log.append(item)
    }
    notes.forEach(append)

    function save() {
      options.onChange?.(p.id, { start, quote, notes: notes.slice(), resolved })
    }

    function update() {
      const n = notes.length
      count.textContent = resolved ? '✓' : n || '+'
      pin.setAttribute('aria-label', (resolved ? 'Resolved, ' : '') +
        n + (n === 1 ? ' note on ' : ' notes on ') + quote)
      pin.setAttribute('aria-expanded', String(open))
      pin.classList.toggle('wt-done', resolved)
      source.classList.toggle('wt-done', resolved)
      source.classList.toggle('wt-away', open || !!running)
      sheet.inert = !open
      if (!running) {
        sheet.classList.toggle('wt-open', open)
        state.textContent = resolved ? 'Reopen' : 'Resolve'
        state.hidden = !n
        form.hidden = resolved
      }
    }

    function position() {
      const r = source.getClientRects()[0]
      if (r) pin.style.top = r.top + r.height / 2 - shell.getBoundingClientRect().top + 'px'
    }

    function finish() {
      running?.forEach(a => a.cancel())
      running = null
      shell.querySelectorAll('.wt-strip').forEach(el => el.remove())
      ink.style.visibility = ''
      update()
      position()
      if (!open && start != null && !notes.length && !input.value.trim()) {
        const returnFocus = doc.activeElement === pin
        passages.get(p).remove()
        if (returnFocus) {
          const old = p.getAttribute('tabindex')
          p.tabIndex = -1
          p.focus({ preventScroll: true })
          if (old == null) p.removeAttribute('tabindex')
          else p.setAttribute('tabindex', old)
        }
      }
    }

    function toggle(next) {
      if (open === next) return
      open = next
      if (!open) pin.focus({ preventScroll: true })
      const instant = reduced.matches || !sheet.animate || (running &&
        (open ? running[0].currentTime >= duration : running[0].currentTime <= 0))
      if (!instant && !running) {
        // The clipped panel keeps its final line breaks even when collapsed.
        const tracks = flights(source, ink, shell)
        ink.style.visibility = 'hidden'
        sheet.classList.add('wt-open')
        tracks.push([sheet, [{ gridTemplateRows: '0fr' }, { gridTemplateRows: '1fr' }]],
          [panel, [{ opacity: 0 }, { opacity: 0.1, offset: .24 }, { opacity: 1 }]])
        running = tracks.map(([node, frames]) => node.animate(frames, {
          duration, fill: 'both', easing: 'cubic-bezier(.36,0,.19,1)'
        }))
        if (!open) running.forEach(a => { a.currentTime = duration })
        const first = running[0]
        first.onfinish = () => {
          if (running?.[0] === first && first.playState === 'finished') finish()
        }
      }
      if (instant) finish()
      else {
        update()
        running.forEach(a => {
          a.playbackRate = open ? 1 : -1
          a.play()
        })
      }
      if (open && shell.getBoundingClientRect().top + panel.offsetHeight > win.innerHeight) {
        source.scrollIntoView({ block: 'start', behavior: instant ? 'instant' : 'smooth' })
      } else if (!open && source.isConnected) {
        source.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      }
    }

    bind(pin, 'click', () => toggle(!open))
    bind(source, 'click', () => {
      if (doc.getSelection()?.isCollapsed) {
        pin.focus({ preventScroll: true })
        toggle(!open)
      }
    })
    bind(close, 'click', () => toggle(false))
    bind(shell, 'keydown', e => {
      if (e.key === 'Escape' && open) {
        e.preventDefault()
        toggle(false)
      }
      if (e.target === input && (e.ctrlKey || e.metaKey) && e.key === 'Enter' && !e.isComposing) {
        e.preventDefault()
        form.requestSubmit()
      }
    })
    bind(state, 'click', () => {
      resolved = !resolved
      if (resolved) toggle(false)
      else {
        finish()
        input.focus()
      }
      save()
    })
    bind(input, 'input', () => { submit.disabled = !input.value.trim() })
    bind(form, 'submit', e => {
      e.preventDefault()
      const text = input.value.trim()
      if (resolved || !text || !open) return
      const note = { name: options.author || 'You', text }
      notes.push(note)
      append(note)
      input.value = ''
      submit.disabled = true
      finish()
      input.focus()
      save()
    })

    update()
    position()
    let width = p.offsetWidth
    const observer = win.ResizeObserver && new win.ResizeObserver(() => {
      if (running && p.offsetWidth !== width) finish()
      else position()
      width = p.offsetWidth
    })
    observer?.observe(p)
    passages.set(p, {
      refresh: finish,
      activate() { toggle(true); input.focus({ preventScroll: true }) },
      remove() {
        local.abort()
        passages.delete(p)
        observer?.disconnect()
        running?.forEach(a => a.cancel())
        source.classList.remove('wt-away', 'wt-done')
        if (source.className === '') source.removeAttribute('class')
        shell.remove()
        if (start != null) {
          source.replaceWith(...source.childNodes)
          p.normalize()
        }
      }
    })
  }

  const pick = make('button', 'pick', '+')
  pick.setAttribute('aria-label', 'Comment on selection')
  pick.setAttribute('aria-keyshortcuts', 'Control+Enter Meta+Enter')
  let pending
  const plain = p => p.childNodes.length === 1 && p.firstChild.nodeType === 3
  function select(p, start, quote, saved) {
    const range = doc.createRange()
    range.setStart(p.firstChild, start)
    range.setEnd(p.firstChild, start + quote.length)
    const source = doc.createElement('mark')
    range.surroundContents(source)
    attach(p, source, start, saved)
  }
  for (const p of root.querySelectorAll(':scope > p[id]')) {
    const saved = options.threads?.[p.id]
    const source = p.querySelector(':scope > mark')
    if (source && source.childNodes.length === 1 && source.firstChild.nodeType === 3) {
      attach(p, source, null, saved)
    } else if (plain(p) && saved?.quote && Number.isInteger(saved.start) &&
               saved.start >= 0 && p.textContent.startsWith(saved.quote, saved.start)) {
      select(p, saved.start, saved.quote, saved)
    }
  }

  function positionPick(range) {
    const r = range?.getClientRects()[0]
    if (r) pick.style.top = r.top - root.getBoundingClientRect().top + r.height / 2 + 'px'
  }
  listen(doc, 'selectionchange', () => {
    if (doc.activeElement === pick) return
    const s = doc.getSelection()
    const p = s?.anchorNode?.parentElement
    pending = null
    pick.remove()
    if (!p?.id || p.parentElement !== root || p.tagName !== 'P' || !plain(p) ||
        s.anchorNode !== s.focusNode || s.isCollapsed) return
    const range = s.getRangeAt(0)
    const quote = range.toString()
    if (!quote.trim()) return
    pending = { p, start: range.startOffset, quote }
    p.after(pick)
    positionPick(range)
  })
  listen(doc, 'keydown', e => {
    if (pending && e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.isComposing) {
      e.preventDefault()
      pick.click()
    }
  })
  listen(pick, 'mousedown', e => e.preventDefault())
  listen(pick, 'click', () => {
    if (!pending) return
    const { p, start, quote } = pending
    pending = null
    pick.remove()
    if (p.parentElement !== root || !plain(p) || !p.textContent.startsWith(quote, start)) return
    doc.getSelection().removeAllRanges()
    select(p, start, quote)
    passages.get(p).activate()
  })
  function refresh() {
    const selection = doc.getSelection()
    if (pending && selection.rangeCount) positionPick(selection.getRangeAt(0))
    passages.forEach(thread => thread.refresh())
  }
  listen(win, 'resize', refresh)
  listen(reduced, 'change', refresh)
  if (doc.fonts) listen(doc.fonts, 'loadingdone', refresh)
  function cleanup() {
    if (stop.signal.aborted) return
    stop.abort()
    pick.remove()
    passages.forEach(thread => thread.remove())
    owners.delete(root)
  }
  owners.set(root, cleanup)
  return cleanup
}
