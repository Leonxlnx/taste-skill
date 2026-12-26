const instances = new WeakMap()
const clamp = n => Math.max(0, Math.min(128, Math.round(n) || 0))

export function mount(root, options = {}) {
  instances.get(root)?.()
  const grid = root.querySelector(':scope > [data-measure-grid]')
  if (!grid || grid.children.length < 2) throw Error('A grid with at least two items is required')
  const doc = root.ownerDocument, win = doc.defaultView
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const de = /^de/i.test(root.closest('[lang]')?.lang)
  const t = (en, german) => de ? german : en
  const base = clamp(options.gap ?? 16)
  let draft = clamp(options.proposal ?? base), saved = !!options.saved, before = false
  let drag, frame, current = draft, disposed = false
  const wasActive = root.hasAttribute('data-wb-measure')
  const oldGap = grid.style.getPropertyValue('--wm-gap')
  if (!wasActive) root.setAttribute('data-wb-measure', '')

  function node(tag, name, text = '') {
    const el = doc.createElement(tag)
    el.className = 'wm-' + name
    el.textContent = text
    return el
  }
  function button(name, handler) {
    const b = node('button', name)
    b.type = 'button'
    b.onclick = handler
    return b
  }

  const gap = t('Grid gap', 'Abstand')
  const seam = node('div', 'seam')
  seam.setAttribute('role', 'slider')
  seam.setAttribute('aria-label', gap)
  seam.setAttribute('aria-valuemin', '0')
  seam.setAttribute('aria-valuemax', '128')
  seam.tabIndex = 0
  const handle = node('span', 'handle')
  seam.append(handle)

  const bar = node('div', 'bar')
  bar.setAttribute('role', 'group')
  bar.setAttribute('aria-label', t('Spacing review', 'Abstand prüfen'))
  const status = node('span', 'status')
  status.setAttribute('role', 'status')
  const reading = node('output', 'reading')
  reading.setAttribute('aria-live', 'off')
  const less = button('step', () => change(draft - 8))
  const more = button('step', () => change(draft + 8))
  less.textContent = '−'
  more.textContent = '+'
  less.setAttribute('aria-label', t('Decrease gap', 'Abstand verkleinern'))
  more.setAttribute('aria-label', t('Increase gap', 'Abstand vergrößern'))
  const compare = button('compare', () => {
    before = !before
    update()
  })
  const save = button('save', () => {
    saved = !saved
    update()
    if (saved) options.onSave?.(draft)
  })
  bar.append(status, less, reading, more, compare, save)
  grid.append(seam)
  root.append(bar)

  function draw(px) {
    current = px
    grid.style.setProperty('--wm-gap', px + 'px')
    reading.textContent = handle.textContent = Math.round(px) + ' px'
  }
  function move(exact) {
    win.cancelAnimationFrame(frame)
    const start = win.performance.now(), from = current, end = before ? base : draft
    function tick(now) {
      if (disposed) return
      const u = Math.min(1, Math.max(0, (now - start) / 360))
      if (exact || motion.matches || from === end || u === 1) {
        draw(end)
        seam.hidden = before || saved
        return
      }
      draw(end + (from - end) * (1 - u) ** 3)
      frame = win.requestAnimationFrame(tick)
    }
    tick(start)
  }
  function update() {
    drag = null
    if (!before && !saved) seam.hidden = false
    seam.inert = before || saved
    status.textContent = before ? 'Original' : saved ? t('Saved', 'Gespeichert') : gap
    less.hidden = more.hidden = saved
    compare.textContent = before ? t('Proposal', 'Entwurf') : 'Original'
    save.disabled = before
    save.textContent = saved ? t('Edit gap', 'Ändern') : t('Save edit', 'Speichern')
    reflect()
  }
  function reflect(exact) {
    less.disabled = before || !draft
    more.disabled = before || draft === 128
    seam.setAttribute('aria-valuenow', draft)
    seam.setAttribute('aria-valuetext', draft + ' px')
    move(exact)
  }
  function change(n, exact = false) {
    if (saved || before) return
    draft = clamp(n)
    reflect(exact)
  }

  let vertical
  function orient() {
    const next = win.getComputedStyle(seam).cursor === 'ns-resize'
    if (next !== vertical) {
      drag = null
      vertical = next
      seam.setAttribute('aria-orientation', next ? 'vertical' : 'horizontal')
    }
  }
  const resize = new win.ResizeObserver(orient)
  resize.observe(root)
  orient()
  seam.onpointerdown = e => {
    if (e.button || drag || seam.inert) return
    seam.setPointerCapture(e.pointerId)
    seam.focus({ preventScroll: true })
    change(current, true)
    drag = {id:e.pointerId, x:e.clientX, y:e.clientY, gap:current}
  }
  seam.onpointermove = e => {
    if (e.pointerId === drag?.id)
      change(drag.gap + (vertical ? e.clientY - drag.y : 2 * (e.clientX - drag.x)), true)
  }
  seam.onpointercancel = e => {
    if (drag?.id === e.pointerId) change(drag.gap, true)
  }
  seam.onlostpointercapture = e => {
    if (drag?.id === e.pointerId) drag = null
  }
  seam.onkeydown = e => {
    if (e.key === 'Escape' && drag) {
      change(drag.gap)
      drag = null
      return
    }
    const step = e.shiftKey ? 8 : 1
    const n = {Home:0, End:128, ArrowLeft:draft-step, ArrowDown:draft-step,
      ArrowRight:draft+step, ArrowUp:draft+step}[e.key]
    if (typeof n === 'number') {
      e.preventDefault()
      change(n)
    }
  }
  function settle() { if (motion.matches) move(true) }
  motion.addEventListener('change', settle)
  update()

  function cleanup() {
    if (disposed) return
    disposed = true
    win.cancelAnimationFrame(frame)
    resize.disconnect()
    motion.removeEventListener('change', settle)
    bar.remove()
    seam.remove()
    grid.style.setProperty('--wm-gap', oldGap)
    if (!wasActive) root.removeAttribute('data-wb-measure')
    instances.delete(root)
  }
  instances.set(root, cleanup)
  return cleanup
}
