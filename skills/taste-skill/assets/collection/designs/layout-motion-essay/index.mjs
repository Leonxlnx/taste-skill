import { mount as mountCover } from '../headline-flock/index.mjs'
import { mount as mountIndex } from '../photo-wreath/index.mjs'

export function mount(root, options) {
  const d = root.ownerDocument, w = d.defaultView
  const life = new w.AbortController()
  const reduced = w.matchMedia('(prefers-reduced-motion: reduce)')
  const listen = (target, type, fn, config = {}) =>
    target.addEventListener(type, fn, { ...config, signal:life.signal })
  const clamp = (value, lo, hi) => Math.min(hi, Math.max(lo, value))
  const number = (value, fallback, lo, hi) => clamp(Number.isFinite(value) ? value : fallback, lo, hi)
  const add = (parent, tag, className, text) => {
    const node = d.createElement(tag)
    node.className = className
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const button = (parent, className, text, action) => {
    const item = add(parent, 'button', className, text)
    item.type = 'button'
    listen(item, 'click', action)
    return item
  }
  function source(value) {
    if (typeof value !== 'string' || !value.trim()) return ''
    if (/^data:image\/(?:png|webp|jpeg|avif);base64,[A-Za-z0-9+/]+=*$/i.test(value)) return value
    try {
      const url = new URL(value, d.baseURI)
      if (!url.username && !url.password && (['https:', 'http:', 'blob:'].includes(url.protocol) ||
        (url.protocol === 'file:' && d.location.protocol === 'file:'))) return url.href
    } catch {}
    return ''
  }
  const { cover, index } = options
  const plates = options.plates.filter(plate => source(plate.image))
  const coverPhotos = plates.slice(0, Math.trunc(number(options.coverCount, 7, 0, 20)))
  const shell = add(root, 'article', 'xt-l08')
  shell.setAttribute('aria-label', options.label)
  shell.style.fontFamily = options.font
  shell.style.backgroundColor = cover.paper
  shell.style.color = cover.ink
  shell.style.setProperty('--l8-display', cover.font)
  shell.style.setProperty('--l8-weight', String(number(cover.weight, 400, 100, 1000)))
  const bar = add(shell, 'header', 'l8-mast')
  const home = button(bar, 'l8-home', options.coverLabel, () => visit(-1))
  home.hidden = true
  add(bar, 'strong', 'l8-name', options.publication)
  const toggle = button(bar, 'l8-toggle', '', () => showIndex(menu.hidden))
  const toggleText = add(toggle, 'span', 'l8-toggle-label', options.indexLabel)
  add(toggle, 'span', 'l8-mark').setAttribute('aria-hidden', 'true')
  toggle.setAttribute('aria-expanded', 'false')
  toggle.hidden = !plates.length

  const reader = add(shell, 'div', 'l8-reader')
  const opening = add(reader, 'div', 'l8-opening')
  const sheet = add(opening, 'div', 'l8-sheet')
  const art = add(sheet, 'div', 'l8-art')
  const releaseCover = mountCover(art, { ...cover, photos:coverPhotos })
  const flight = art.firstElementChild
  const photographButton = flight.querySelector('button')
  flight.querySelectorAll('.hf-photo').forEach((image, i) => {
    if (Number.isFinite(plates[i].layer)) image.style.zIndex = Math.trunc(plates[i].layer)
  })
  const read = button(sheet, 'l8-read', options.readLabel, () => visit(0))
  read.hidden = !plates.length
  const travel = coverPhotos.length ? number(cover.travel, 0.82, 0.25, 6) : 0
  opening.style.height = (1 + travel) * 100 + '%'

  const spreads = plates.map((plate, i) => {
    const page = add(reader, 'section', 'l8-spread')
    const figure = add(page, 'figure', 'l8-figure')
    const ratio = number(plate.fullRatio, 1.5, 0.52, 2.45)
    figure.style.setProperty('--l8-ratio', ratio)
    const photo = add(figure, 'img', 'l8-photo')
    photo.alt = plate.alt
    photo.draggable = false
    if (i >= Math.max(coverPhotos.length, 1)) photo.loading = 'lazy'
    photo.style.objectPosition = number(plate.focusX, 0.5, 0, 1) * 100 + '% ' + number(plate.focusY, 0.5, 0, 1) * 100 + '%'
    photo.src = source(plate.image)
    if (plate.credit) add(figure, 'figcaption', 'l8-credit', [options.creditLabel, plate.credit].filter(Boolean).join(' '))
    const note = add(page, 'div', 'l8-note')
    const title = add(note, 'h2', 'l8-title', plate.title)
    title.tabIndex = -1
    add(note, 'p', 'l8-body', plate.paragraph)
    const next = i + 1 < plates.length ? i + 1 : -1
    const action = button(note, 'l8-next', next === -1 ? options.coverLabel : options.nextLabel, () => visit(next))
    if (next === -1) action.classList.add('l8-return')
    else action.setAttribute('aria-label', options.nextLabel + ' · ' + plates[next].title)
    return { page, title }
  })

  // One scrollport drives both the lift and the essay. Move the child through
  // its native scroll range so the crop positions and delays stay editable.
  let current = -1, pageFrame = 0, ringFrame = 0, releaseIndex = null
  let run = 0, offsets = [], measured = false
  function sync() {
    if (!reader.clientWidth || !reader.clientHeight) return
    const top = reader.scrollTop
    const amount = run ? clamp(top / run, 0, 1) : 0
    const local = Math.round(amount * (flight.scrollHeight - flight.clientHeight))
    if (Math.abs(flight.scrollTop - local) > 0.5) flight.scrollTop = local
    const sightline = top + reader.clientHeight * 0.48
    let visible = -1
    for (let i = 0; i < offsets.length; i++) {
      if (offsets[i] > sightline) break
      visible = i
    }
    if (visible === current) return
    current = visible
    home.hidden = current < 0 && menu.hidden
    options.onChapter?.(plates[current] || null, current)
  }
  function measure() {
    if (!reader.clientWidth || !reader.clientHeight) return
    const old = current
    const oldRun = run
    const top = reader.scrollTop
    run = Math.max(0, opening.offsetHeight - reader.clientHeight)
    const previous = offsets
    offsets = spreads.map(({page}) => page.offsetTop)
    if (!measured) {
      measured = true
      reader.scrollTop = run * number(cover.progress, 0, 0, 1)
    } else if (old >= 0 && previous[old] !== offsets[old]) {
      reader.scrollTop = offsets[old] + Math.max(0, top - previous[old])
    } else if (oldRun > 0 && oldRun !== run && top <= oldRun) {
      reader.scrollTop = run * top / oldRun
    }
    sync()
  }
  function stopPage() {
    w.cancelAnimationFrame(pageFrame)
    pageFrame = 0
  }
  function move(top, duration, focus) {
    stopPage()
    const from = reader.scrollTop
    const start = w.performance.now()
    const time = number(duration, 0, 0, 5000)
    function tick(now) {
      const t = reduced.matches || !time || Math.abs(top - from) < 1 ? 1 : clamp((now - start) / time, 0, 1)
      reader.scrollTop = from + (top - from) * (t * t * (3 - 2 * t))
      sync()
      if (t < 1) pageFrame = w.requestAnimationFrame(tick)
      else {
        pageFrame = 0
        focus?.focus({preventScroll:true})
      }
    }
    tick(start)
  }
  function visit(i) {
    if (i >= spreads.length) return
    if (!menu.hidden) showIndex(false, false)
    const top = i < 0 ? 0 : offsets[i]
    const longJump = Math.abs(reader.scrollTop - top) > 2.25 * reader.clientHeight
    const opener = photographButton.disabled ? read : photographButton
    move(top, longJump ? 0 : options.pageDuration, i < 0 ? opener : spreads[i].title)
  }
  listen(reader, 'scroll', sync, {passive:true})
  listen(reader, 'wheel', stopPage, {passive:true})
  listen(reader, 'pointerdown', stopPage)
  listen(art, 'click', event => {
    if (!run) return
    event.stopPropagation()
    move(reader.scrollTop >= run / 2 ? 0 : run, cover.duration)
  }, {capture:true})
  listen(art, 'keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || !run) return
    const top = reader.scrollTop
    const step = reduced.matches ? run : 0.23 * run
    const target = {Home:0, End:run, PageUp:0, PageDown:run, ArrowDown:top+step, ArrowUp:top-step}[event.key]
    if (typeof target !== 'number') return
    event.stopPropagation()
    event.preventDefault()
    if (top >= run - 1 && (event.key === 'PageDown' || event.key === 'ArrowDown')) visit(0)
    else move(clamp(target, 0, run), Math.min(cover.duration, 340))
  }, {capture:true})
  listen(reader, 'keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return
    if (event.key === 'ArrowRight' && current + 1 < spreads.length) {
      event.preventDefault()
      visit(current + 1)
    } else if (event.key === 'ArrowLeft' && current >= 0) {
      event.preventDefault()
      visit(current - 1)
    }
  })

  const menu = add(shell, 'nav', 'l8-index')
  menu.hidden = true
  menu.setAttribute('aria-label', index.label)
  const gallery = add(menu, 'div', 'l8-orbit')
  gallery.inert = true
  const list = add(menu, 'div', 'l8-list')
  let pieces = []
  const fragments = [], marks = [], angles = []
  let span = 0
  for (const plate of plates) {
    marks.push(fragments.length)
    angles.push(span)
    fragments.push({ ...plate.index, image:plate.image, alt:plate.alt, ratio:plate.ratio, color:cover.paper })
    span += number(plate.index?.gap, 15, 1, 360)
    if (plate.swatch) {
      fragments.push({ ...plate.swatch, image:'', alt:'' })
      span += number(plate.swatch.gap, 15, 1, 360)
    }
  }
  const choices = plates.map((plate, i) => {
    const choice = button(list, 'l8-entry', plate.title, () => visit(i))
    listen(choice, 'focus', () => { if (choice.matches(':focus-visible')) highlight(i) })
    listen(choice, 'pointerover', event => {
      if (event.pointerType === 'touch') return
      if (event.target === choice) highlight(i)
      else if (!ringFrame) spotlight(i)
    })
    return choice
  })
  function focusChoice(i) {
    const entry = choices[i]
    entry.focus({preventScroll:true})
    const area = list.getBoundingClientRect(), item = entry.getBoundingClientRect()
    if (item.top < area.top || item.bottom > area.bottom) {
      list.scrollTop += item.top - area.top + (item.height - area.height) * 0.5
    }
  }
  function spotlight(i) {
    choices.forEach((choice, k) => choice.classList.toggle('l8-picked', k === i))
    pieces.forEach((el, k) => el.classList.toggle('l8-muted', k !== marks[i]))
  }
  // Aim the chosen fragment toward the first position. The second half of the
  // wreath's travel is fully populated, including any optional colour samples.
  function highlight(i, instant = false) {
    const host = gallery.firstElementChild
    if (!host) return
    w.cancelAnimationFrame(ringFrame)
    ringFrame = 0
    spotlight(i)
    if (reduced.matches || !index.travel || !span) return
    const angle = angles[i] * 360 / span
    const turn = index.travel < 0 ? angle : (360 - angle) % 360
    const aim = clamp(index.start + turn / Math.abs(index.travel), 0.5, 1)
    const from = host.scrollTop
    const to = aim * (host.scrollHeight - host.clientHeight)
    const time = number(options.indexDuration, 0, 0, 2400)
    const started = w.performance.now()
    function rotate(now) {
      const t = instant || !time || reduced.matches ? 1 : clamp((now - started) / time, 0, 1)
      host.scrollTop = from + (to - from) * (1 - (1 - t) ** 3)
      ringFrame = t < 1 ? w.requestAnimationFrame(rotate) : 0
    }
    rotate(started)
  }
  function showIndex(open, restore = true) {
    if (!choices.length) return
    stopPage()
    w.cancelAnimationFrame(ringFrame)
    ringFrame = 0
    menu.hidden = !open
    reader.inert = open
    toggle.setAttribute('aria-expanded', String(open))
    toggleText.textContent = open ? options.closeLabel : options.indexLabel
    home.hidden = !open && current < 0
    if (!open) {
      pieces.forEach(piece => piece.remove())
      pieces = []
      releaseIndex?.()
      releaseIndex = null
      if (restore) toggle.focus({preventScroll:true})
      return
    }
    releaseIndex = mountIndex(gallery, { ...index, items:fragments, background:cover.paper,
      font:cover.font, captionFont:options.font, ink:cover.ink, weight:cover.weight,
      chapter:'', lead:'', emphasis:'', ending:'' })
    // Each index photo and its text share one native button. The mounted ring
    // retains the image references and continues to position them as it turns.
    pieces = [...gallery.querySelectorAll('.pw-piece')]
    choices.forEach((el, i) => {
      const photo = pieces[marks[i]]
      if (photo) {
        photo.alt = ''
        el.append(photo)
      }
      if (i === current) el.setAttribute('aria-current', 'location')
      else el.removeAttribute('aria-current')
    })
    const active = Math.max(0, current)
    focusChoice(active)
    highlight(active, true)
  }
  listen(shell, 'keydown', event => {
    if (menu.hidden || event.ctrlKey || event.altKey || event.metaKey) return
    if (event.key === 'Escape') {
      event.preventDefault()
      showIndex(false)
      return
    }
    const i = choices.indexOf(event.target)
    if (i < 0) return
    const target = {ArrowDown:i+1, ArrowUp:i-1, Home:0, End:choices.length-1}[event.key]
    if (typeof target !== 'number') return
    event.preventDefault()
    focusChoice((target + choices.length) % choices.length)
  })
  const observer = new w.ResizeObserver(measure)
  observer.observe(reader)
  for (const {page} of spreads) observer.observe(page)
  measure()
  return () => {
    life.abort()
    observer.disconnect()
    stopPage()
    w.cancelAnimationFrame(ringFrame)
    releaseIndex?.()
    releaseCover()
    shell.remove()
  }
}
