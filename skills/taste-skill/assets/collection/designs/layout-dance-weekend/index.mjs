import { mount as mountPreview, createWipe, cornerMasks } from '../corner-wipe/index.mjs'

const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
const wrap = (index, length) => (index % length + length) % length

export function mount(root, options) {
  const d = root.ownerDocument, w = d.defaultView
  const stop = new w.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: stop.signal })
  const reduced = w.matchMedia('(prefers-reduced-motion: reduce)')
  const add = (parent, tag, name, text) => {
    const node = d.createElement(tag)
    node.className = 'l07-' + name
    if (tag === 'button') node.type = 'button'
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const stage = d.createElement('section')
  stage.className = 'xt-l07'
  stage.setAttribute('aria-label', options.title.replace(/\s+/g, ' '))
  root.append(stage)
  for (const prop of ['ink', 'paper', 'panel', 'activePanel', 'tab', 'muted', 'accent'])
    stage.style.setProperty('--l07-' + prop, options[prop])
  stage.style.fontFamily = options.font + ', sans-serif'
  stage.style.setProperty('--l07-display', options.displayFont + ', sans-serif')
  stage.style.setProperty('--l07-tracking', clamp(options.tracking, -0.07, 0.1) + 'em')
  const days = options.days.map((day, index) => ({ day, index })).filter(item => item.day.shows.length)
  if (!days.length) return () => stage.remove()

  const spread = add(stage, 'div', 'spread')
  const place = add(spread, 'div', 'place')
  add(place, 'span', 'city', options.city)
  add(place, 'span', 'dates', options.dates)
  const rail = add(spread, 'nav', 'days')
  rail.setAttribute('aria-label', options.daysLabel)
  const dayButtons = days.map(({ day }) => {
    const button = add(rail, days.length === 1 ? 'span' : 'button', 'day')
    add(button, 'span', 'weekday', day.name)
    add(button, 'span', 'date', day.date)
    return button
  })
  const poster = add(spread, 'header', 'poster')
  const heading = add(poster, 'h2', 'title', options.title)
  const category = add(poster, 'p', 'category', options.category)
  const foot = add(poster, 'div', 'foot')
  add(foot, 'p', 'intro', options.introduction)
  const next = add(foot, 'button', 'next')
  const teaser = add(next, 'span', 'thumb')
  teaser.setAttribute('aria-hidden', 'true')
  const advance = add(next, 'span', 'advance', options.nextLabel)
  add(advance, 'span', 'arrow', '→').setAttribute('aria-hidden', 'true')

  const photo = add(spread, 'button', 'photo')
  const art = add(photo, 'span', 'art')
  art.setAttribute('aria-hidden', 'true')
  const program = add(spread, 'div', 'program')
  program.setAttribute('role', 'group')
  const status = add(spread, 'div', 'status')
  status.setAttribute('role', 'status')
  status.setAttribute('aria-atomic', 'true')

  const timing = options.wipe
  const duration = clamp(timing.duration, 0, 10000)
  const travel = 1 + timing.colors.length * clamp(timing.stagger, 0, 0.6)
  // Always leave at least half the image in view, even with many optional bands.
  const minimum = 1 - 0.5 ** (1 / clamp(timing.curve, 1, 5)) / travel
  const maximum = 1 - 0.08 ** (1 / clamp(timing.curve, 1, 5)) / travel
  const rest = clamp(timing.progress, minimum, maximum)
  let dayIndex = Math.max(0, days.findIndex(entry => entry.index === options.startDay))
  let showIndex = clamp(Math.trunc(options.startShow) || 0, 0, days[dayIndex].day.shows.length - 1)
  let expanded = false, disposed = false, frame = 0, position = rest
  let controller, shown, releasePreview, showButtons = []

  const showAt = (day, slot) => days[day].day.shows[slot]
  const current = () => showAt(dayIndex, showIndex)
  function neighbor(delta) {
    let day = dayIndex, slot = showIndex + delta
    if (slot < 0) {
      day = wrap(day - 1, days.length)
      slot = days[day].day.shows.length - 1
    } else if (slot >= days[day].day.shows.length) {
      day = wrap(day + 1, days.length)
      slot = 0
    }
    return [day, slot]
  }

  // At rest the photograph is composed inside the last mask. The same
  // subject can then fill the column without clipping its head or feet.
  function aperture(progress) {
    const clip = cornerMasks(Math.max(rest, progress), timing).at(-1)
    const inset = clip.match(/[\d.]+(?=%)/g)
    const padding = inset.map((v, i) => v + (i % 2 ? 'cqw' : 'cqh')).join(' ')
    art.style.setProperty('--l07-crop', padding)
  }
  function bind(show, progress) {
    controller?.destroy()
    position = progress
    controller = createWipe(art, {
      ...timing, images: [shown || show, show], initialIndex: 0, progress, interactive: false
    })
    shown = show
    aperture(progress)
  }
  function seek(value) {
    position = value
    controller.seek(position, 0)
    aperture(position)
  }
  function animate(end, length, done) {
    const from = position
    if (!length || reduced.matches || end === position) {
      seek(end)
      done?.()
      return
    }
    const start = w.performance.now()
    const draw = now => {
      if (disposed) return
      const t = clamp((now - start) / length, 0, 1)
      seek(t === 1 ? end : from + (end - from) * t)
      if (t < 1) frame = w.requestAnimationFrame(draw)
      else {
        frame = 0
        done?.()
      }
    }
    frame = w.requestAnimationFrame(draw)
  }
  function reveal() {
    const item = current(), end = expanded ? 1 : rest
    w.cancelAnimationFrame(frame)
    const action = expanded ? options.frameLabel : options.expandLabel
    photo.setAttribute('aria-label', [action, item.alt].join('. '))
    showButtons[showIndex].setAttribute('aria-description', action)
    photo.setAttribute('aria-expanded', String(expanded))
    photo.classList.toggle('l07-open', expanded)
    if (!shown || reduced.matches || duration === 0) {
      bind(item, end)
    } else if (shown === item) {
      animate(end, duration * Math.abs(position - end))
    } else {
      // Finish the old picture, then reveal the chosen one. This also handles
      // non-adjacent days without passing through unrelated performances.
      animate(1, duration * (1 - position), () => {
        bind(item, 0)
        animate(end, duration * end)
      })
    }
  }

  function expand(value) {
    expanded = value
    reveal()
    options.onExpand?.(value, current())
  }
  function rebuildProgram() {
    const day = days[dayIndex].day
    program.setAttribute('aria-label', day.name + ' ' + options.programLabel)
    program.replaceChildren()
    showButtons = day.shows.map(item => {
      const button = add(program, 'button', 'show')
      const meta = add(button, 'span', 'meta')
      add(meta, 'span', 'time', item.time)
      add(meta, 'span', 'room', item.room)
      add(button, 'span', 'name', item.title)
      add(button, 'span', 'note', item.note)
      return button
    })
    program.scrollTop = program.scrollLeft = 0
  }
  function alignSelection() {
    const date = dayButtons[dayIndex], show = showButtons[showIndex]
    if (rail.scrollWidth > rail.clientWidth) {
      const first = date.offsetLeft, last = first + date.offsetWidth
      if (first < rail.scrollLeft || last > rail.scrollLeft + rail.clientWidth)
        rail.scrollLeft = first - Math.max(0, (rail.clientWidth - date.offsetWidth) / 2)
    }
    if (program.scrollHeight > program.clientHeight) {
      const top = show.offsetTop, bottom = top + show.offsetHeight
      if (top < program.scrollTop || bottom > program.scrollTop + program.clientHeight)
        program.scrollTop = top - Math.max(0, (program.clientHeight - show.offsetHeight) / 2)
    }
  }
  function choose(day, slot, initial = false) {
    const changed = day !== dayIndex
    if (!initial && !changed && slot === showIndex) return
    dayIndex = day
    showIndex = slot
    expanded = false
    if (initial || changed) rebuildProgram()
    const item = current()
    dayButtons.forEach((button, index) => {
      if (dayButtons.length > 1) button.setAttribute('aria-pressed', String(index === day))
      else button.setAttribute('aria-current', 'date')
    })
    showButtons.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(index === slot))
      if (index !== slot) button.removeAttribute('aria-description')
    })
    alignSelection()

    reveal()
    const [following, index] = neighbor(1)
    const upcoming = showAt(following, index)
    next.hidden = day === following && index === slot
    spread.classList.toggle('l07-teaser', !next.hidden)
    releasePreview?.()
    if (!next.hidden) {
      next.setAttribute('aria-label', [options.nextLabel, upcoming.title, days[following].day.name, upcoming.time].join(', '))
      releasePreview = mountPreview(teaser, {
        ...timing, images: [upcoming], initialIndex: 0, progress: 0, interactive: false
      })
    }
    status.textContent = [days[day].day.name, item.title, item.time, item.room].join(', ')
    if (!initial) options.onSelect?.(item, days[day].index, slot)
  }
  function selectButton(group, buttons, fn) {
    listen(group, 'click', event => {
      const index = buttons().indexOf(event.target.closest('button'))
      if (index >= 0) fn(index, event)
    })
  }
  selectButton(rail, () => dayButtons, index => {
    if (index === dayIndex && !showIndex && expanded) expand(false)
    else choose(index, 0)
  })
  selectButton(program, () => showButtons, (index, event) => {
    if (index === showIndex) expand(!expanded)
    else choose(dayIndex, index)
    // Keep the picture in reach on a narrow phone with a long running order.
    if (event.detail && stage.clientWidth <= 650 && stage.scrollTop) {
      const offset = photo.getBoundingClientRect().top - stage.getBoundingClientRect().top - rail.offsetHeight
      if (offset < -photo.clientHeight * 0.35) {
        stage.scrollTo({ top: stage.scrollTop + offset, behavior: reduced.matches ? 'instant' : 'smooth' })
      }
    }
  })
  listen(next, 'click', () => choose(...neighbor(1)))
  listen(rail, 'keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const target = event.key === 'Home' ? 0 : event.key === 'End' ? days.length - 1
      : wrap(dayButtons.indexOf(event.target) + (event.key === 'ArrowRight' ? 1 : -1), days.length)
    choose(target, 0)
    dayButtons[target].focus({ preventScroll: true })
  })
  listen(program, 'keydown', event => {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const delta = event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 1
    const index = showButtons.indexOf(event.target)
    if (event.key === 'Home' || event.key === 'End') choose(dayIndex, event.key === 'Home' ? 0 : showButtons.length - 1)
    else if (index + delta < 0 || index + delta >= showButtons.length) {
      const day = wrap(dayIndex + delta, days.length)
      choose(day, delta === 1 ? 0 : days[day].day.shows.length - 1)
    } else choose(dayIndex, index + delta)
    const button = showButtons[showIndex]
    button.focus({ preventScroll: true })
    const bounds = button.getBoundingClientRect()
    const area = stage.getBoundingClientRect()
    const edge = area.top + (stage.clientWidth <= 650 ? rail.offsetHeight : 0)
    if (bounds.top < edge) stage.scrollTop += bounds.top - edge
    else if (bounds.bottom > area.bottom) stage.scrollTop += bounds.bottom - area.bottom
  })
  listen(stage, 'keydown', event => {
    if (event.key === 'Escape' && expanded) {
      event.preventDefault()
      expand(false)
    }
  })
  listen(photo, 'keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    choose(...neighbor(event.key === 'ArrowRight' ? 1 : -1))
  })
  let drag = null, suppress = false
  listen(photo, 'pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    suppress = false
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY }
    photo.setPointerCapture(event.pointerId)
  })
  listen(photo, 'pointerup', event => {
    if (drag?.id !== event.pointerId) return
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y
    drag = null
    if (Math.abs(dx) < 40 || Math.abs(dy) > Math.abs(dx)) return
    suppress = true
    choose(...neighbor(dx < 0 ? 1 : -1))
  })
  listen(photo, 'lostpointercapture', () => { drag = null })
  listen(photo, 'click', event => {
    if (!(suppress && event.detail)) expand(!expanded)
    suppress = false
  })
  listen(reduced, 'change', reveal)

  const measure = d.createElement('canvas').getContext('2d')
  function fit() {
    if (disposed || !heading.clientWidth) return
    const style = w.getComputedStyle(heading)
    measure.font = style.fontWeight + ' 100px ' + style.fontFamily
    const tracking = clamp(options.tracking, -0.07, 0.1)
    const lines = options.title.toUpperCase().split('\n')
    const widest = Math.max(...lines.map(text => measure.measureText(text).width / 100 + tracking * (text.length - 1)), 1)
    const inset = w.getComputedStyle(poster)
    const room = poster.clientHeight - parseFloat(inset.paddingTop) - parseFloat(inset.paddingBottom)
      - category.offsetHeight - parseFloat(w.getComputedStyle(category).marginTop) - foot.offsetHeight
    const cap = stage.clientWidth <= 650 ? 56 : Math.max(38, Math.min(room - 2, stage.clientHeight * 0.34) / lines.length)
    const size = Math.min(heading.clientWidth / widest * 0.983, cap)
    heading.style.fontSize = size * clamp(options.titleScale, 0.4, 1) + 'px'
  }
  const resize = new w.ResizeObserver(() => { fit(); if (!disposed) alignSelection() })
  resize.observe(stage)
  resize.observe(foot)
  choose(dayIndex, showIndex, true)
  fit()
  d.fonts?.ready.then(() => { fit(); if (!disposed) alignSelection() })
  return () => {
    if (disposed) return
    disposed = true
    w.cancelAnimationFrame(frame)
    resize.disconnect()
    stop.abort()
    controller?.destroy()
    releasePreview?.()
    stage.remove()
  }
}
