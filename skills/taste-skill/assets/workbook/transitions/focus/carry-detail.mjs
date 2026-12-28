import { cover, keyframe, path } from './geometry.mjs'

const rect = el => {
  const { x, y, width: w, height: h } = el.getBoundingClientRect()
  return { x, y, w, h }
}
const all = (root, selector) => Array.from(root.querySelectorAll(selector))
const whole = 'inset(0% 0% 0% 0%)'
const visible = (box, view) => box.w > 1 && box.h > 1 &&
  box.x < view.innerWidth && box.x + box.w > 0 &&
  box.y < view.innerHeight && box.y + box.h > 0

function photograph(item, view) {
  const { image, frame } = item
  const crop = rect(frame)
  if (!image.complete || !image.naturalWidth || !visible(crop, view)) return
  const ratio = image.naturalWidth / image.naturalHeight
  const box = rect(image)
  const css = view.getComputedStyle(image)
  let photo = box
  if (css.objectFit === 'cover') {
    const position = css.objectPosition.split(' ')
    if (position.length !== 2 || position.some(v => !v.endsWith('%'))) return
    const [x, y] = position.map(v => parseFloat(v) / 100)
    photo = cover(box, ratio, x, y)
  } else if (Math.abs(box.w - box.h * ratio) > 1) return
  if (box.x > crop.x + 1 || box.y > crop.y + 1 ||
    box.x + box.w < crop.x + crop.w - 1 || box.y + box.h < crop.y + crop.h - 1) return
  return { photo, crop }
}

function spread(root, view) {
  const bounds = rect(root)
  const css = view.getComputedStyle(root)
  const left = parseFloat(css.paddingLeft)
  const right = parseFloat(css.paddingRight)
  const top = Math.max(0, bounds.y + root.clientTop + parseFloat(css.paddingTop))
  const bottom = Math.min(view.innerHeight, bounds.y + root.clientTop +
    root.clientHeight - parseFloat(css.paddingBottom))
  const h = Math.min(bottom - top, .9 * view.innerHeight)
  return {
    x: bounds.x + root.clientLeft + left, w: root.clientWidth - left - right,
    y: (top + bottom - h) / 2, h
  }
}

function withdraw(box, parent, crop) {
  const { x, y, w, h } = box
  const place = {
    left: x - parent.x + 'px', top: y - parent.y + 'px',
    width: w + 'px', height: h + 'px'
  }
  const shut = y + h <= crop.y + 1 ? 'inset(0% 0% 100% 0%)'
    : y >= crop.y + crop.h - 1 ? 'inset(100% 0% 0% 0%)'
    : x < crop.x ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)'
  return [
    { ...place, clipPath: whole, easing: 'cubic-bezier(.5,0,.4,1)' },
    { ...place, clipPath: shut, offset: .4 },
    { ...place, clipPath: shut }
  ]
}

function reveal(index) {
  const start = .565 + .037 * Math.min(index, 5)
  const from = { transform: 'translateY(25px)', clipPath: 'inset(100% 0% 0% 0%)' }
  const to = { transform: 'translateY(0px)', clipPath: whole }
  return [from, { ...from, offset: start, easing: 'cubic-bezier(.19,.8,.25,1)' },
    { ...to, offset: start + .225 }, to]
}

// Each card owns its one photograph, trigger and disclosure for its lifetime.
// The open layout is the animation's coordinate system in both directions.
export function mount(root, { duration = 960 } = {}) {
  const doc = root.ownerDocument
  const view = doc.defaultView
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)')
  const cards = all(root, ':scope > [data-carry-item]').map(card => {
    const button = card.querySelector('[data-carry-open]')
    const frame = button?.querySelector('[data-carry-frame]')
    const image = frame?.querySelector(':scope > img')
    const body = card.querySelector('[data-carry-body]')
    const back = body?.querySelector('[data-carry-back]')
    if (!image || !back) throw new TypeError('Each card needs an image frame and a back button.')
    return { card, button, frame, image, body, back }
  })
  const effects = []
  let departed = []
  let current = null
  let open = false
  let size

  function display(item, expanded) {
    root.toggleAttribute('data-carry-active', expanded)
    item.card.toggleAttribute('data-carry-current', expanded)
    item.body.hidden = !expanded
    // Both directions use the open layout during flight. Announce the
    // reader's choice independently of the layout being measured.
    item.button.setAttribute('aria-expanded', String(open))
  }

  function settle() {
    if (!current) return
    const { button, body, back } = current
    for (const effect of effects.splice(0)) {
      effect.onfinish = null
      effect.cancel()
    }
    for (const { el, inert } of departed) {
      el.removeAttribute('data-carry-away')
      el.inert = inert
    }
    departed = []
    root.removeAttribute('data-carry-moving')
    body.inert = false
    display(current, open)
    if (!open) current = null
    if (doc.activeElement === button) {
      const target = open ? back : button
      target.focus({ preventScroll: true })
      if (!visible(rect(target), view)) target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
  }

  function play(el, frames) {
    const effect = el.animate(frames, { duration, fill: 'both' })
    if (!open) {
      effect.currentTime = duration
      effect.reverse()
    }
    effects.push(effect)
  }

  function change(item, next) {
    if (next === open) return
    open = next
    current = item
    const { image, card, button, body } = item
    button.focus({ preventScroll: true })
    button.setAttribute('aria-expanded', String(open))
    if (effects.length) {
      body.inert = !open
      const time = effects[0].currentTime
      if (open ? time >= duration : time <= 0) return settle()
      for (const effect of effects) effect.reverse()
      return
    }
    if (!Number.isFinite(duration) || duration <= 0 || reduced.matches ||
      typeof image.animate !== 'function') return settle()

    // Remeasure the actual index on return. A breakpoint, loaded font or
    // another card's content may have changed since the reader opened it.
    if (!open) display(item, false)
    const first = photograph(item, view)
    if (!first) return settle()
    const neighbors = [
      ...all(root, ':scope > [data-carry-index], :scope > [data-carry-item]').filter(el => el !== card),
      ...all(card, '[data-carry-caption]')
    ].map(el => ({ el, box: rect(el), inert: el.inert })).filter(({ box }) => visible(box, view))
    display(item, true)
    const sheet = rect(image)
    if (!visible(sheet, view) ||
      Math.abs(sheet.w - sheet.h * image.naturalWidth / image.naturalHeight) > 1) return settle()

    root.setAttribute('data-carry-moving', '')
    body.inert = !open
    departed = neighbors
    for (const { el } of neighbors) {
      el.inert = true
      el.setAttribute('data-carry-away', '')
    }
    const parents = neighbors.map(({ el }) => {
      const p = el.offsetParent || root
      const { x, y } = rect(p)
      return { x: x + p.clientLeft, y: y + p.clientTop }
    })
    const at = path(first, sheet, spread(root, view))
    size = rect(root)
    play(image, Array.from({ length: 51 }, (_, n) => keyframe(at(n / 50), sheet)))
    neighbors.forEach(({ el, box }, i) => play(el, withdraw(box, parents[i], first.crop)))
    const blocks = all(body, '[data-carry-reveal]')
    if (!blocks.length) blocks.push(body)
    blocks.forEach((el, i) => play(el, reveal(i)))
    effects[0].onfinish = settle
  }

  function click(event) {
    const target = event.target.closest('[data-carry-open], [data-carry-back]')
    if (current) {
      if (target === current.back) change(current, false)
      else if (target === current.button) change(current, !open)
      return
    }
    const item = cards.find(c => target === c.button)
    if (item) change(item, true)
  }

  function key(event) {
    if (event.key === 'Tab' && effects.length) settle()
    if (open && event.key === 'Escape' && !event.defaultPrevented) {
      event.preventDefault()
      change(current, false)
    }
  }

  const stop = () => { if (effects.length) settle() }
  const observer = view.ResizeObserver && new view.ResizeObserver(() => {
    if (!effects.length) return
    const now = rect(root)
    if (Math.abs(size.w - now.w) > 1 || Math.abs(size.h - now.h) > 1) settle()
  })
  observer?.observe(root)
  root.addEventListener('click', click)
  root.addEventListener('keydown', key)
  view.addEventListener('resize', stop)
  reduced.addEventListener('change', stop)
  return () => {
    root.removeEventListener('click', click)
    root.removeEventListener('keydown', key)
    view.removeEventListener('resize', stop)
    reduced.removeEventListener('change', stop)
    observer?.disconnect()
    open = false
    settle()
  }
}
