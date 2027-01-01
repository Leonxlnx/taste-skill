import { mount as mountFraction } from '../focal-fraction/index.mjs'

export function mount(root, options) {
  const d = root.ownerDocument, w = d.defaultView
  const life = new w.AbortController()
  const reduced = w.matchMedia('(prefers-reduced-motion: reduce)')
  const { dial } = options
  const listen = (element, type, fn) => element.addEventListener(type, fn, {signal:life.signal})
  const number = (v, base, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : base))
  const wrap = (i, n) => (i % n + n) % n
  const add = (parent, tag, name, text) => {
    const node = d.createElement(tag)
    node.className = name
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const action = (parent, name, text, press) => {
    const node = add(parent, 'button', name, text)
    node.type = 'button'
    listen(node, 'click', press)
    return node
  }
  const focus = node => node?.focus({preventScroll:true})
  const position = p => number(p.focusX, 50, 0, 100) + '% ' + number(p.focusY, 50, 0, 100) + '%'
  const scale = p => String(number(p.zoom, 1, 1, 2.5))
  function source(s) {
    if (typeof s !== 'string' || !s.trim()) return ''
    if (/^data:image\/(png|webp|jpeg|avif);base64,[A-Za-z0-9+/]+=*$/i.test(s)) return s
    try {
      const url = new URL(s, d.baseURI)
      if (!url.username && !url.password && (['https:', 'http:', 'blob:'].includes(url.protocol) ||
         (url.protocol === 'file:' && d.location.protocol === 'file:'))) return url.href
    } catch {}
    return ''
  }

  // A photograph belongs to its first study. The grid and the statistic use the same records.
  const collection = [], seen = new Set(), groups = []
  for (const study of options.studies) {
    const entries = []
    for (const photo of study.photos) {
      const url = source(photo.src)
      if (!url || seen.has(url)) continue
      seen.add(url)
      const entry = {photo, url, key:collection.length, group:groups.length}
      entries.push(entry)
      collection.push(entry)
    }
    if (entries.length) groups.push({study, entries})
  }
  const total = collection.length
  const page = add(root, 'article', 'xt-l13')
  page.setAttribute('aria-label', options.label)
  page.style.fontFamily = options.font
  page.style.color = dial.ink
  const style = (k, v) => page.style.setProperty('--l13-' + k, v)
  style('display', options.textFont)
  style('weight', number(options.titleWeight, 510, 100, 950))
  style('panel', options.gallery)
  style('shade', dial.shade)
  style('accent', dial.highlight)
  style('time', number(options.imageDuration, 700, 0, 2500) + 'ms')
  const report = add(page, 'div', 'l13-report')
  const scenery = add(report, 'div', 'l13-scenery')
  const mast = add(report, 'header', 'l13-mast')
  add(mast, 'strong', 'l13-name', options.name)
  const open = action(mast, 'l13-index-link', options.indexLabel, () => index(open))
  add(open, 'span', 'l13-grid-icon').setAttribute('aria-hidden', 'true')
  open.hidden = !total
  const meter = add(report, 'div', 'l13-meter')
  const bottom = add(report, 'footer', 'l13-foot')
  const copy = add(bottom, 'div', 'l13-copy')
  copy.setAttribute('aria-live', 'polite')
  copy.setAttribute('aria-atomic', 'true')
  const nav = add(bottom, 'nav', 'l13-choices')
  nav.setAttribute('aria-label', options.studiesLabel)
  nav.hidden = groups.length < 2
  let current = -1, painted = -1, releaseMeter = null, compact = false
  let points = []

  function expose(i) {
    if (current !== i || painted === i) return
    groups.forEach(({cover}, k) => {
      cover.style.transition = painted < 0 && k === i ? 'none' : ''
      cover.classList.toggle('l13-before', k === painted)
      cover.classList.toggle('l13-shown', k === i)
    })
    painted = i
  }
  groups.forEach((g, i) => {
    const {photo, url} = g.entries[0]
    const portrait = {...photo, ...photo.compact}
    const image = g.cover = add(scenery, 'img', 'l13-cover')
    image.alt = ''
    image.draggable = false
    image.style.setProperty('--crop', position(photo))
    image.style.setProperty('--crop-small', position(portrait))
    image.style.setProperty('--zoom', scale(photo))
    image.style.setProperty('--zoom-small', scale(portrait))
    listen(image, 'load', () => expose(i))
    image.src = url
    g.choice = action(nav, 'l13-study', g.study.tab, () => select(i))
  })

  function movePoint(i, putFocus) {
    points.forEach((point, k) => {point.tabIndex = i === k ? 0 : -1})
    if (putFocus) focus(points[i])
  }
  listen(meter, 'focusin', e => {
    const i = points.indexOf(e.target)
    if (i !== -1) movePoint(i, false)
  })
  listen(meter, 'click', e => {
    if (points.includes(e.target)) inspect(Number(e.target.dataset.photo), e.target)
  })
  function draw(previous = -1) {
    const {study, entries} = groups[current]
    const count = entries.length
    const focused = points.indexOf(d.activeElement)
    const origin = points.indexOf(returnTo)
    releaseMeter?.()
    points = []
    // Keep this a measured fraction. Opening a point never changes the number of filled marks.
    releaseMeter = mountFraction(meter, {
      ...dial, label:study.title, value:count, total, interactive:false,
      radius:compact ? options.compactRadius : dial.radius,
      items:[{title:options.unit, src:''}]
    })
    const host = meter.firstElementChild
    const marks = [...host.querySelectorAll('.ff-mark')]
    if (!marks.length) return
    const rays = [...host.querySelectorAll('.ff-spoke')]
    const order = [...entries.slice(1), entries[0], ...collection.filter(e => e.group !== current)]
    host.setAttribute('role','group')
    const animate = previous >= 0 && previous !== count && !reduced.matches && dial.duration > 0
    if (animate) host.classList.add('l13-preparing')
    marks.forEach((mark, i) => {
      const entry = order[i]
      const point = add(mark, 'button', 'l13-point')
      point.type = 'button'
      point.dataset.photo = entry.key
      const name = entry.photo.title + ' · ' + groups[entry.group].study.tab
      point.setAttribute('aria-label', name)
      point.title = name
      if (origin === i) returnTo = point
      points.push(point)
      if (!animate) return
      for (const el of [mark, rays[i]]) {
        el.classList.toggle('ff-on', i < previous)
        el.classList.toggle('ff-active', i === previous - 1)
      }
    })
    const cursor = focused < 0 ? count - 1 : Math.min(focused, points.length - 1)
    movePoint(cursor, focused !== -1)
    if (!animate) return
    // Carry the settled spokes across the remount, then animate only the changed range.
    void host.offsetWidth
    host.classList.remove('l13-preparing')
    const span = Math.max(1, Math.abs(count - previous) - 1)
    marks.forEach((mark, i) => {
      const on = i < count, changed = on !== (i < previous)
      const k = count > previous ? i - previous : previous - i - 1
      const delay = changed ? Math.max(0, k) * dial.duration * .36 / span : 0
      for (const el of [mark, rays[i]]) {
        const finish = el === mark && changed && on ? dial.duration * .47 : 0
        el.style.setProperty('--ff-delay', (delay + finish) + 'ms')
        el.classList.toggle('ff-on', on)
        el.classList.toggle('ff-active', i === count - 1)
      }
    })
  }
  function select(index, fromKeys = false) {
    const i = wrap(index, groups.length)
    if (current === i) return
    const previous = groups[current]?.entries.length ?? -1
    current = i
    const {study, cover, entries, choice} = groups[i]
    if (cover.complete && cover.naturalWidth) expose(i)
    for (const g of groups) {
      g.choice.setAttribute('aria-pressed', String(g.choice === choice))
      g.choice.tabIndex = g.choice === choice ? 0 : -1
    }
    const sentence = study.description.replaceAll('{count}', String(entries.length)).replaceAll('{total}', String(total))
    copy.replaceChildren()
    const block = add(copy, 'div', 'l13-chapter')
    add(block, 'h2', 'l13-title', study.title)
    add(block, 'p', 'l13-text', sentence)
    report.classList.toggle('l13-changed', previous >= 0)
    draw(previous)
    if (fromKeys) focus(choice)
    if (previous !== -1) options.onChange?.(study, i)
  }

  // The index and the full-size view share one dialog. Close returns to the study.
  const dialog = add(page, 'section', 'l13-dialog')
  dialog.hidden = true
  dialog.setAttribute('role','dialog')
  dialog.setAttribute('aria-modal','true')
  dialog.setAttribute('aria-label',options.indexLabel)
  const bar = add(dialog, 'header', 'l13-bar')
  const back = action(bar, 'l13-back', options.indexLabel, () => index())
  const heading = add(bar, 'h2', 'l13-grid-title', options.indexLabel)
  const close = action(bar, 'l13-close', options.closeLabel, dismiss)
  add(close, 'span', 'l13-x').setAttribute('aria-hidden','true')
  // A swipe may end without a click. A touch tap can move focus after pointerup.
  const keepFocus = () => {
    if (!dialog.hidden && !dialog.contains(d.activeElement)) focus(close)
  }
  listen(dialog, 'pointerup', keepFocus)
  listen(dialog, 'click', keepFocus)
  const grid = add(dialog, 'div', 'l13-grid')
  const view = add(dialog, 'div', 'l13-view')
  const photoBox = add(view, 'div', 'l13-frame')
  const info = add(view, 'div', 'l13-info')
  const legend = add(info, 'div', 'l13-legend')
  legend.setAttribute('aria-live','polite')
  legend.setAttribute('aria-atomic','true')
  const controls = add(info, 'div', 'l13-arrows')
  const prev = action(controls, 'l13-prev', '', () => inspect(active - 1))
  const counter = add(controls, 'span', 'l13-counter')
  const next = action(controls, 'l13-next', '', () => inspect(active + 1))
  prev.setAttribute('aria-label',options.previousLabel)
  next.setAttribute('aria-label',options.nextLabel)
  controls.hidden = total < 2
  let active = 0, returnTo = null, fromIndex = false
  const thumbs = []
  function display(detail, origin) {
    if (origin && dialog.hidden) returnTo = origin
    report.inert = true
    dialog.hidden = false
    back.hidden = !detail
    heading.hidden = detail
    grid.hidden = detail
    view.hidden = !detail
  }
  function focusTile(tile) {
    focus(tile)
    const outer = grid.getBoundingClientRect(), inner = tile.getBoundingClientRect()
    if (inner.top < outer.top + 8) grid.scrollTop += inner.top - outer.top - 8
    else if (inner.bottom > outer.bottom - 8) grid.scrollTop += inner.bottom - outer.bottom + 8
  }
  function index(origin) {
    display(false, origin)
    if (!thumbs.length) {
      for (const {key, photo, url} of collection) {
        const tile = action(grid, 'l13-thumb', '', () => inspect(key, tile))
        const thumb = add(tile, 'img', 'l13-preview')
        thumb.alt = ''
        thumb.draggable = false
        thumb.style.objectPosition = position(photo)
        thumb.src = url
        add(tile, 'span', 'l13-thumb-title', photo.title)
        thumbs.push(tile)
      }
    }
    if (origin) {
      grid.scrollTop = 0
      focus(close)
    } else {
      focusTile(thumbs[active])
    }
  }
  function inspect(number, origin) {
    const entering = dialog.hidden || !grid.hidden
    if (entering) fromIndex = !dialog.hidden
    display(true, origin)
    active = wrap(number, total)
    const item = collection[active], {url, photo} = item
    const image = item.image ??= d.createElement('img')
    if (!image.src) {
      image.alt = photo.alt
      image.className = 'l13-original'
      image.draggable = false
      image.src = url
    }
    const show = () => {
      if (life.signal.aborted || dialog.hidden || view.hidden || active !== item.key) return
      if (photoBox.firstChild === image) return
      photoBox.replaceChildren(image)
      legend.replaceChildren()
      add(legend, 'strong', 'l13-caption', photo.title)
      if (photo.credit) add(legend, 'span', 'l13-credit', [options.creditLabel, photo.credit].filter(Boolean).join(' '))
      counter.textContent = (active + 1) + ' / ' + total
    }
    if (entering || image.complete) show()
    else image.decode().then(show, show)
    if (entering) focus(close)
    options.onPhotograph?.(photo, active)
  }
  function dismiss() {
    report.inert = false
    dialog.hidden = true
    photoBox.replaceChildren()
    focus(returnTo?.isConnected ? returnTo : open)
    returnTo = null
  }

  listen(page, 'keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return
    if (!dialog.hidden) {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (!view.hidden && fromIndex) index()
        else dismiss()
        return
      }
      if (e.key === 'Tab') {
        const stops = [...dialog.querySelectorAll('button')].filter(el => el.getClientRects().length)
        const edge = e.shiftKey ? 0 : stops.length - 1
        if (d.activeElement === stops[edge]) {
          e.preventDefault()
          const target = stops[stops.length - 1 - edge]
          if (grid.contains(target)) focusTile(target)
          else focus(target)
        }
        return
      }
    }
    const point = points.indexOf(e.target)
    const menu = dialog.hidden && point < 0
    const length = menu ? groups.length : dialog.hidden ? points.length : total
    if (length < 2) return
    const thumb = thumbs.indexOf(e.target)
    const position = menu ? current : dialog.hidden ? point : grid.hidden ? active : Math.max(0,thumb)
    let target = {Home:0,End:length-1,ArrowRight:position+1,ArrowLeft:position-1}[e.key]
    if (point >= 0 && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) target = position + (e.key === 'ArrowDown' ? 1 : -1)
    if (typeof target !== 'number') return
    e.preventDefault()
    if (menu) select(target,true)
    else if (dialog.hidden) movePoint(wrap(target,length),true)
    else if (!grid.hidden) focusTile(thumbs[wrap(target,length)])
    else inspect(target)
  })
  function swipe(node, change) {
    let drag
    listen(node, 'pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || e.target.closest('button')) return
      node.setPointerCapture(e.pointerId)
      drag = {id:e.pointerId,x:e.clientX,y:e.clientY}
    })
    // A native fling can swallow the next tap. Only claim deliberate horizontal drags.
    node.addEventListener('touchmove', e => {
      if (!drag || !e.cancelable || e.touches.length !== 1) return
      const finger = e.touches[0]
      const dx = Math.abs(finger.clientX - drag.x), dy = Math.abs(finger.clientY - drag.y)
      if (dx > Math.max(12, dy * 1.5)) e.preventDefault()
    }, {passive:false, signal:life.signal})
    listen(node, 'pointerup', e => {
      if (e.pointerId !== drag?.id) return
      const dx = e.clientX-drag.x, dy = e.clientY-drag.y
      drag = null
      if (Math.abs(dx) > Math.max(42,Math.abs(dy)*1.5)) change(dx < 0 ? 1 : -1)
    })
    listen(node, 'lostpointercapture', () => {drag = null})
  }
  if (groups.length > 1) swipe(report, step => select(current + step))
  if (total > 1) swipe(photoBox, step => inspect(active + step))
  const isCompact = () => page.clientWidth <= 720 && page.clientWidth < page.clientHeight
  compact = isCompact()
  if (total) select(Math.trunc(number(options.start, 0, 0, groups.length - 1)))
  const observer = new w.ResizeObserver(() => {
    const narrow = isCompact()
    if (narrow === compact || current < 0 || !page.clientWidth) return
    compact = narrow
    draw()
  })
  observer.observe(page)
  return () => {
    life.abort()
    observer.disconnect()
    releaseMeter?.()
    page.remove()
  }
}
