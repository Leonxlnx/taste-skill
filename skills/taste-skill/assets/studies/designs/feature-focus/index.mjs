function mediaUrl(doc, value) {
  if (typeof value !== 'string' || !value.trim()) return ''
  try {
    if (/^data:image\/(?:png|jpeg|webp|avif);base64,[A-Za-z0-9+/]+=*$/.test(value)) return value
    const url = new URL(value, doc.baseURI)
    return ['https:', 'http:', 'blob:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''
  } catch { return '' }
}

const limit = (value, lo, hi) => Math.min(hi, Math.max(lo, value))

export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const abort = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, { signal: abort.signal })
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const data = Array.isArray(options.features) ? options.features : []
  const duration = Number.isFinite(options.duration) ? limit(options.duration, 0, 15000) : 3330
  const el = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const shell = el('div', 'feature-focus', root)
  shell.setAttribute('role', 'group')
  shell.setAttribute('aria-label', options.label || options.alt || 'Feature viewer')
  const colour = (value, fallback) => win.CSS.supports('color', value || '') ? value : fallback
  shell.style.setProperty('--ff-ground', colour(options.background, '#000000'))
  shell.style.setProperty('--ff-panel', colour(options.panel, '#212125'))
  shell.style.setProperty('--ff-ink', colour(options.ink, '#f5f5f7'))
  shell.style.setProperty('--ff-time', duration + 'ms')
  shell.style.setProperty('--ff-font', options.font || 'Arial, sans-serif')
  const scene = el('div', 'ff-scene', shell)
  const photo = (parent, name, url, alt = '') => {
    const img = el('img', name, parent)
    img.draggable = false
    img.alt = alt
    const src = mediaUrl(doc, url)
    if (src) img.src = src
    return img
  }
  const overview = photo(scene, 'ff-overview', options.image, options.alt)
  const list = el('div', 'ff-list', shell)
  const status = el('div', 'ff-status', shell)
  status.setAttribute('role', 'status')
  status.setAttribute('aria-atomic', 'true')
  const control = (parent, type, label) => {
    const button = el('button', type, parent)
    button.type = 'button'
    if (label) button.setAttribute('aria-label', label)
    return button
  }
  const previous = control(shell, 'ff-round ff-prev', options.previousLabel || 'Previous detail')
  const next = control(shell, 'ff-round ff-next', options.nextLabel || 'Next detail')
  const close = control(shell, 'ff-round ff-close', options.closeLabel || 'Close')
  let selected = -1, last = 0, phone = false, dw = 0, dh = 0
  const running = new Set()

  function stop() {
    for (const effect of running) effect.cancel()
    running.clear()
  }
  function animate(target, frames) {
    const effect = target.animate(frames, { duration, easing: 'linear' })
    running.add(effect)
    effect.onfinish = () => running.delete(effect)
  }

  // Set a real crop around the chosen feature. The left third can sit behind
  // the list, but the focal point stays in the clear on both aspect ratios.
  function frame(img, focus, zoom) {
    if (!img || !img.naturalWidth || !dw || !dh) return
    const aspect = img.naturalWidth / img.naturalHeight
    const x = Number.isFinite(focus?.[0]) ? limit(focus[0], 0, 100) / 100 : .5
    const y = Number.isFinite(focus?.[1]) ? limit(focus[1], 0, 100) / 100 : .5
    const scale = Number.isFinite(zoom) ? limit(zoom, 1, 4) : 1
    const w = Math.max(dw * (phone ? 1 : .86), dh * aspect) * scale
    const h = w / aspect
    const left = limit(dw * (phone ? .5 : .665) - x * w, dw - w, phone ? 0 : .14 * dw)
    const top = limit(dh * (phone ? .415 : .5) - y * h, dh - h, 0)
    Object.assign(img.style, {
      width: w + 'px', height: h + 'px', left: left + 'px', top: top + 'px',
      transformOrigin: (x * 100) + '% ' + (y * 100) + '%'
    })
  }
  const rows = data.map((item, index) => {
    const view = el('div', 'ff-view', scene)
    view.setAttribute('aria-hidden', 'true')
    const detail = photo(view, 'ff-photo', item.image, item.alt)
    const opening = item.intro && mediaUrl(doc, item.intro) ? photo(view, 'ff-photo', item.intro) : null
    if (opening) opening.style.opacity = '0'
    const resize = () => {
      frame(detail, item.focus, item.zoom)
      frame(opening, [50, 50], 1.15)
    }
    listen(detail, 'load', resize)
    if (opening) listen(opening, 'load', resize)
    const button = control(list, 'ff-option')
    button.setAttribute('aria-expanded', 'false')
    const label = el('span', 'ff-label', button)
    const plus = el('span', 'ff-plus', label)
    plus.setAttribute('aria-hidden', 'true')
    el('span', 'ff-name', label, item.title)
    const copy = el('span', 'ff-copy', button)
    const title = String(item.title || '').trim()
    el('strong', '', copy, title + (/[.!?]$/.test(title) ? '' : '.'))
    copy.append(doc.createTextNode(' ' + String(item.description || '')))
    listen(button, 'click', e => {
      if (phone && selected < 0 && e.detail) {
        const pos = button.offsetLeft - list.scrollLeft
        if (pos < -2 || pos + button.offsetWidth > dw + 2) {
          centre(button)
          return
        }
      }
      show(selected === index ? -1 : index, e.detail === 0)
    })
    return { button, label, copy, view, detail, opening, resize }
  })

  function centre(button) {
    list.scrollTo({
      left: button.offsetLeft + (button.offsetWidth - list.clientWidth) / 2,
      behavior: motion.matches ? 'instant' : 'smooth'
    })
  }
  function sizeOpen() {
    const row = rows[selected]
    if (!row) return
    const height = Math.ceil(row.copy.offsetHeight)
    row.button.style.setProperty('--ff-height', height + 'px')
    if (phone) list.scrollTop = 0
    else {
      const centreY = row.button.offsetTop + height / 2
      list.scrollTop = Math.max(0, centreY - list.clientHeight / 2)
    }
  }
  function measure() {
    dw = shell.clientWidth
    dh = shell.clientHeight
    if (!dw || !dh) return
    phone = dw <= dh
    rows.forEach(row => {
      row.resize()
      if (row.button.getAttribute('aria-expanded') === 'false' && row.label.offsetWidth) {
        const min = phone || dh > 620 ? 56 : 44
        const title = row.label.lastElementChild
        row.button.style.setProperty('--ff-compact', Math.max(min, title.offsetHeight + 16) + 'px')
      }
    })
    sizeOpen()
  }

  function show(index, focus = false) {
    const prior = selected
    selected = index
    if (index >= 0) last = index
    const opened = selected >= 0
    stop()
    status.textContent = opened && !focus ? rows[index].copy.textContent : ''
    list.classList.toggle('ff-open', opened)
    overview.setAttribute('aria-hidden', String(opened))
    close.hidden = !opened
    previous.hidden = next.hidden = !opened || rows.length < 2
    rows.forEach((row, i) => {
      const active = selected === i
      row.button.setAttribute('aria-expanded', String(active))
      row.copy.setAttribute('aria-hidden', String(!active))
      row.label.setAttribute('aria-hidden', String(active))
      row.view.setAttribute('aria-hidden', String(!active))
      row.view.classList.toggle('ff-active', active)
      if (active) scene.append(row.view)
    })
    if (!opened) {
      const row = rows[last]
      if (phone && prior >= 0 && row) centre(row.button)
      if (focus && row) row.button.focus({ preventScroll: true })
      return
    }
    const row = rows[index]
    sizeOpen()
    if (focus) row.button.focus({ preventScroll: true })
    if (!motion.matches && duration) {
      if (row.opening) {
        animate(row.opening, [
          { opacity: 1, transform: 'scale(1.04)', offset: 0 },
          { opacity: 1, transform: 'scale(1.24)', offset: .37 },
          { opacity: 0, transform: 'scale(1.32)', offset: .6 },
          { opacity: 0, transform: 'scale(1.32)', offset: 1 }
        ])
      }
      animate(row.detail, [
        { transform: 'scale(1.15)', offset: 0 },
        { transform: 'scale(1.12)', offset: .4, easing: 'cubic-bezier(.15,.55,.3,1)' },
        { transform: 'scale(1)', offset: 1 }
      ])
    }
  }
  function advance(delta, focus) {
    if (!rows.length) return
    const index = ((selected < 0 ? last : selected) + delta + rows.length) % rows.length
    show(index, focus)
  }
  listen(previous, 'click', () => advance(-1, false))
  listen(next, 'click', () => advance(1, false))
  listen(close, 'click', () => show(-1, true))
  listen(shell, 'keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !rows.length) return
    const start = rows.findIndex(row => row.button === e.target)
    if (e.key === 'Escape' && selected >= 0) show(-1, true)
    else if (['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
      const i = start >= 0 ? start : Math.max(0, selected)
      const delta = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1
      const value = e.key === 'Home' ? 0 : e.key === 'End' ? rows.length - 1 : (i + delta + rows.length) % rows.length
      if (selected >= 0) show(value, true)
      else {
        const target = rows[value].button
        target.focus()
        if (phone) centre(target)
      }
    } else return
    e.preventDefault()
  })
  let drag
  listen(scene, 'pointerdown', e => {
    if (!phone || selected < 0 || !e.isPrimary || e.button !== 0) return
    drag = e
    scene.setPointerCapture(e.pointerId)
  })
  listen(scene, 'pointerup', e => {
    if (drag?.pointerId !== e.pointerId) return
    const dx = e.clientX - drag.clientX
    if (Math.abs(dx) > Math.max(36, Math.abs(e.clientY - drag.clientY))) advance(dx < 0 ? 1 : -1, false)
    drag = null
  })
  listen(scene, 'lostpointercapture', () => { drag = null })
  listen(motion, 'change', stop)
  const observer = new win.ResizeObserver(measure)
  observer.observe(shell)
  show(-1)
  measure()
  doc.fonts?.ready.then(() => { if (!abort.signal.aborted) measure() })
  return () => {
    abort.abort()
    observer.disconnect()
    stop()
    shell.remove()
  }
}
