import { mount as mountFlow } from '../proof-flow/index.mjs'

export function mount(root, options) {
  const { flow } = options
  const photos = flow.proofs.map(photo => ({ ...photo }))
  if (!photos.length) return () => {}
  const doc = root.ownerDocument
  const win = doc.defaultView
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (target, type, listener, capture = false) =>
    target.addEventListener(type, listener, { signal: events.signal, capture })
  function el(parent, tag, name, text) {
    const node = doc.createElement(tag)
    node.className = 'l15-' + name
    if (text !== undefined) node.textContent = text
    parent.append(node)
    return node
  }
  function button(parent, name, label, action) {
    const node = el(parent, 'button', name, label)
    node.type = 'button'
    listen(node, 'click', action)
    return node
  }
  function appear(node) {
    if (motion.matches) return
    node.getAnimations().forEach(animation => animation.cancel())
    node.animate(
      [{ opacity: .23, translate: '0 4px' }, { opacity: 1, translate: '0 0' }],
      { duration: Math.min(flow.duration, 265), easing: 'cubic-bezier(.15,.55,.3,1)' }
    )
  }
  const surface = el(root, 'section', 'surface')
  surface.setAttribute('aria-label', options.brand)
  for (const [key, value] of Object.entries({
    ink: options.ink, muted: options.muted, rule: options.rule, accent: options.accent,
    font: options.font, weight: options.fontWeight, tracking: options.tracking + 'em',
    scale: options.titleScale, paper: flow.paper, base: flow.background, halo: flow.halo,
    approved: flow.approved, review: flow.review, waiting: flow.waiting
  })) surface.style.setProperty('--l15-' + key, value)

  let index = Math.max(0, Math.min(photos.length - 1, Math.floor(flow.initial) || 0))
  let original = false, focusSheet = false, unmountFlow
  const statuses = {
    approved: options.approvedTitle, review: options.flaggedTitle, waiting: options.waitingTitle
  }
  const change = next => {
    index = next
    options.onChange?.({ ...photos[index] }, index)
  }
  function brand(parent) {
    const name = el(parent, 'div', 'brand')
    el(name, 'span', 'mark').setAttribute('aria-hidden', 'true')
    el(name, 'span', 'word', options.brand)
  }

  const hero = el(surface, 'div', 'hero')
  brand(hero)
  const copy = el(hero, 'div', 'copy')
  el(copy, 'h1', 'title', options.title)
  const intro = el(copy, 'p', 'intro')
  el(intro, 'strong', 'lead', options.lead + ' ')
  intro.append(doc.createTextNode(options.body))
  const actions = el(copy, 'div', 'actions')
  const start = button(actions, 'start', options.reviewLabel, () => open(false))
  const next = button(actions, 'next', options.nextLabel, () => {
    const buttons = cloud.querySelectorAll('.pf-deck')
    buttons[(index + 1) % photos.length]?.click()
    next.focus({ preventScroll: true })
  })
  next.hidden = photos.length < 2
  el(next, 'span', 'arrow').setAttribute('aria-hidden', 'true')
  const cloud = el(hero, 'div', 'cloud')
  const active = () => cloud.querySelector('.pf-deck[data-current="true"]')

  // A distant sheet keeps the native flow behavior. The foreground sheet opens its print.
  function syncLabels() {
    cloud.querySelectorAll('.pf-deck').forEach((node, i) => {
      const photo = photos[i]
      const title = i === index ? options.reviewLabel : photo.title
      node.title = title
      node.setAttribute('aria-label', [title, i === index ? photo.title : '', photo.alt,
        statuses[photo.status], photo.note].filter(Boolean).join('. '))
    })
  }
  function renderFlow() {
    unmountFlow?.()
    unmountFlow = mountFlow(cloud, {
      ...flow, initial: index, interactive: true, nextLabel: options.reviewLabel,
      proofs: photos.map(photo => ({ ...photo, heading: statuses[photo.status] })),
      onChange: (_, nextIndex) => {
        change(nextIndex)
        syncLabels()
      }
    })
    syncLabels()
  }
  listen(cloud, 'click', event => {
    const sheet = event.target.closest('.pf-deck')
    if (!sheet || sheet !== active()) return
    event.stopPropagation()
    open(true)
  }, true)
  renderFlow()

  const review = el(surface, 'section', 'reader')
  review.hidden = true
  // Keep the reader's shortcuts available after a click on the photograph.
  review.tabIndex = -1
  review.setAttribute('aria-label', options.reviewLabel)
  const header = el(review, 'div', 'header')
  brand(header)
  const back = button(header, 'back', options.returnLabel, close)
  el(back, 'span', 'close').setAttribute('aria-hidden', 'true')
  const spread = el(review, 'div', 'spread')
  const view = el(spread, 'div', 'view')
  const frame = el(view, 'div', 'frame')
  const picture = el(frame, 'img', 'photograph')
  picture.draggable = false
  const bounds = el(frame, 'span', 'bounds')
  bounds.setAttribute('aria-hidden', 'true')
  let ratio = 1
  // Project the print crop onto the original, in source-image coordinates.
  function positionFrame() {
    const sourceRatio = picture.naturalWidth / picture.naturalHeight
    const showFrame = original && Number.isFinite(sourceRatio)
    frame.style.setProperty('--l15-ratio', String(showFrame ? sourceRatio : ratio))
    bounds.hidden = !showFrame
    if (!showFrame) return
    const photo = photos[index]
    const w = Math.min(1, ratio / sourceRatio), h = Math.min(1, sourceRatio / ratio)
    bounds.style.width = w * 100 + '%'
    bounds.style.height = h * 100 + '%'
    bounds.style.left = (1 - w) * photo.focusX + '%'
    bounds.style.top = (1 - h) * photo.focusY + '%'
  }
  listen(picture, 'load', positionFrame)
  const compare = el(spread, 'div', 'compare')
  const crop = button(compare, 'crop', options.cropLabel, () => comparePhoto(false))
  const source = button(compare, 'source', options.sourceLabel, () => comparePhoto(true))
  const aside = el(spread, 'div', 'aside')
  el(aside, 'p', 'series', flow.collection)
  const name = el(aside, 'h2', 'name')
  name.setAttribute('aria-live', 'polite')
  const credit = el(aside, 'p', 'credit')
  const brief = el(aside, 'div', 'brief')
  el(brief, 'strong', 'label', options.noteLabel)
  const note = el(brief, 'p', 'note')
  const decisions = el(aside, 'div', 'decisions')
  const approve = button(decisions, 'approve', options.approveLabel, () => decide('approved'))
  const flag = button(decisions, 'flag', options.flagLabel, () => decide('review'))
  const strip = el(review, 'div', 'strip')
  strip.setAttribute('role', 'group')
  strip.setAttribute('aria-label', flow.indexTitle)
  strip.hidden = photos.length < 2
  const thumbs = photos.map((photo, i) => {
    const thumb = button(strip, 'thumb', undefined, () => select(i))
    const preview = el(thumb, 'img', 'preview')
    preview.src = photo.src
    preview.alt = ''
    preview.draggable = false
    preview.style.objectPosition = photo.focusX + '% ' + photo.focusY + '%'
    return thumb
  })

  function updateDecision() {
    const photo = photos[index]
    for (const [node, state, idle, chosen] of [
      [approve, 'approved', options.approveLabel, options.approvedLabel],
      [flag, 'review', options.flagLabel, options.flaggedLabel]
    ]) {
      const pressed = state === photo.status
      node.textContent = pressed ? chosen : idle
      node.setAttribute('aria-pressed', String(pressed))
    }
    thumbs.forEach((thumb, i) => {
      const { title, status } = photos[i]
      thumb.setAttribute('aria-label', title + '. ' + statuses[status])
      thumb.title = title
      thumb.dataset.status = status
      if (i === index) thumb.setAttribute('aria-current', 'true')
      else thumb.removeAttribute('aria-current')
    })
  }
  function decide(status) {
    const photo = photos[index]
    photo.status = photo.status === status ? 'waiting' : status
    updateDecision()
    options.onDecision?.({ ...photo }, index)
  }
  function setPhoto() {
    const photo = photos[index]
    if (picture.getAttribute('src') !== photo.src) picture.src = photo.src
    picture.alt = photo.alt
    picture.style.objectPosition = original ? '50% 50%' : photo.focusX + '% ' + photo.focusY + '%'
    picture.dataset.original = String(original)
    positionFrame()
    source.setAttribute('aria-pressed', String(original))
    crop.setAttribute('aria-pressed', String(!original))
    name.textContent = photo.title
    credit.textContent = options.creditLabel + ' ' + photo.creator
    note.textContent = photo.note
    updateDecision()
    appear(frame)
  }
  function comparePhoto(value) {
    if (original === value) return
    original = value
    setPhoto()
    options.onCompare?.({ ...photos[index] }, original)
  }
  function select(nextIndex) {
    const target = (nextIndex + photos.length) % photos.length
    if (target === index) return
    change(target)
    setPhoto()
  }
  function open(fromSheet) {
    focusSheet = fromSheet
    original = false
    // Read the untransformed image box so the large proof shows the same crop.
    const box = active()?.querySelector('.pf-figure')
    if (box?.offsetHeight) ratio = box.offsetWidth / box.offsetHeight
    hero.hidden = true
    review.hidden = false
    setPhoto()
    review.scrollTop = 0
    crop.focus({ preventScroll: true })
    options.onReview?.({ ...photos[index] }, index)
  }
  function close() {
    review.hidden = true
    hero.hidden = false
    renderFlow()
    const previous = focusSheet ? active() : start
    previous?.focus({ preventScroll: true })
  }
  listen(review, 'keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    const keys = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: photos.length - 1 }
    if (!Object.hasOwn(keys, event.key)) return
    event.preventDefault()
    select(keys[event.key])
    if (strip.contains(event.target)) thumbs[index].focus({ preventScroll: true })
  })
  return () => {
    events.abort()
    unmountFlow?.()
    surface.remove()
  }
}
