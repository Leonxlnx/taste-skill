export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const controller = new win.AbortController()
  const listen = (element, type, fn, config = {}) =>
    element.addEventListener(type, fn, { ...config, signal: controller.signal })

  function make(tag, className, parent, label) {
    const node = doc.createElement(tag)
    node.className = className
    if (tag === 'button') node.type = 'button'
    if (label != null) node.textContent = label
    parent.append(node)
    return node
  }
  function picture(image, src) {
    if (typeof src !== 'string' || !src.trim()) return
    try {
      const url = new win.URL(src, doc.baseURI)
      if (url.origin === win.location.origin && /^(https?|blob|file):$/.test(url.protocol)) {
        image.src = url.href
      } else if (/^data:image\/(?:png|webp|jpeg|avif);base64,/i.test(src)) {
        image.src = src
      }
    } catch { image.removeAttribute('src') }
  }
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const stage = make('section', 'atlas-mosaic', root)
  listen(motion, 'change', () => {
    if (motion.matches)
      stage.getAnimations({subtree:true}).forEach(animation => animation.cancel())
  })
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 460))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const groups = (options.groups || []).filter(group => group?.images?.length)
  const title = options.title || ''
  const index = make('div', 'index', stage)
  const preview = make('div', 'preview', stage)
  const label = make('button', 'title', stage, title)
  stage.setAttribute('aria-label', title)
  label.tabIndex = -1
  label.disabled = true
  const cells = []
  const slots = []
  let current = null
  let pinned = false
  let columns = 7
  let ignoreFocus = false

  const name = item => item.group.title + ' · ' + (item.imageIndex + 1)
  const longest = Math.max(0, ...groups.map(group => group.images.length))
  const plates = Array.from({length: Math.min(5, longest)}, (_, i) => {
    const plate = make('button', 'plate', preview)
    plate.tabIndex = -1
    const image = make('img', '', plate)
    image.alt = ''
    listen(plate, 'click', () => {
      if (!current) return
      if (i === 0) return close(true)
      choose(slots[i])
    })
    return { plate, image }
  })

  function show(item) {
    if (item === current) return
    current = item
    const group = item?.group
    stage.classList.toggle('viewing', !!item)
    label.textContent = group?.title || title
    cells.forEach(cell => cell.node.classList.toggle('anchor', item === cell))
    if (!item) return
    const related = cells.filter(cell => cell.group === group)
    plates.forEach(({plate,image}, i) => {
      plate.hidden = i >= related.length
      if (plate.hidden) return
      const cell = related[(item.imageIndex + i) % related.length]
      slots[i] = cell
      picture(image, cell.src)
      plate.setAttribute('aria-label', i ? name(cell) : title)
      if (!motion.matches) {
        image.getAnimations().forEach(animation => animation.cancel())
        image.animate([
          { transform: 'scale(1.13)', opacity: .46 },
          { transform: 'scale(1)', opacity: 1 }
        ], { duration, easing: 'cubic-bezier(.16,.76,.26,1)' })
      }
    })
  }
  function choose(item) {
    if (!item) return
    show(item)
    const entering = !pinned
    pinned = true
    stage.classList.add('pinned')
    index.inert = true
    label.disabled = false
    label.tabIndex = 0
    label.setAttribute('aria-label', title)
    plates.forEach(({plate}, i) => { plate.tabIndex = i ? 0 : -1 })
    if (entering) label.focus({preventScroll:true})
    options.onSelect?.(item.group, item.imageIndex)
  }
  function close(restore) {
    const previous = current
    pinned = false
    stage.classList.remove('pinned')
    index.inert = false
    label.disabled = true
    label.tabIndex = -1
    label.removeAttribute('aria-label')
    plates.forEach(({plate}) => { plate.tabIndex = -1 })
    show(null)
    if (restore && previous) {
      ignoreFocus = true
      previous.node.focus({preventScroll:true})
      ignoreFocus = false
    }
  }
  for (let imageIndex = 0; imageIndex < longest; imageIndex++) {
    groups.forEach((group, i) => {
      const entry = groups[(i + imageIndex) % groups.length]
      const src = entry.images[imageIndex]
      if (!src) return
      const node = make('button', 'tile', index)
      const image = make('img', '', node)
      picture(image, src)
      image.alt = ''
      const item = { node, group:entry, imageIndex, src }
      cells.push(item)
      node.setAttribute('aria-label',name(item))
      listen(node, 'pointerenter', event => {
        if (!pinned && event.pointerType !== 'touch') show(item)
      })
      listen(node, 'pointerleave', event => {
        if (!pinned && event.pointerType !== 'touch' && item === current) show(null)
      })
      listen(node, 'focus', () => {
        if (!ignoreFocus && !pinned && node.matches(':focus-visible')) show(item)
      })
      listen(node, 'click', () => choose(item))
    })
  }
  function layout() {
    const narrow = stage.clientWidth < stage.clientHeight * .85
    columns = narrow ? 3 : 7
    const plan = narrow
      ? ['111','111','101','101','010','000','101','111','111','111','101']
      : ['1000011','1101111','1010001','1000001','1100100','1011010','1001001']
    // Reserve the center line for the title when more series are supplied.
    while (plan.join('').split('1').length - 1 < cells.length)
      plan.push('1'.repeat(columns))
    let i = 0
    index.style.gridTemplateColumns = 'repeat(' + columns + ', 1fr)'
    index.style.gridTemplateRows = 'repeat(' + plan.length + ', 1fr)'
    plan.forEach((line, row) => [...line].forEach((value, col) => {
      if (value !== '1' || i >= cells.length) return
      const cell = cells[i++]
      cell.node.style.gridArea = (row+1) + ' / ' + (col+1)
      cell.row = row
      cell.col = col
    }))
  }
  layout()
  const observer = new win.ResizeObserver(layout)
  observer.observe(stage)
  listen(label, 'click', () => close(true))
  listen(stage, 'keydown', event => {
    const {key} = event
    if (key === 'Escape') { close(true); return }
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(key) || !cells.length) return
    event.preventDefault()
    const previous = key === 'ArrowLeft' || key === 'ArrowUp'
    if (pinned) {
      const members = cells.filter(cell => cell.group === current.group)
      const i = current.imageIndex + (previous ? -1 : 1)
      return choose(members[key === 'Home' ? 0 : key === 'End' ? members.length-1 : (i+members.length)%members.length])
    }
    const here = cells.findIndex(cell => cell.node === event.target)
    if (here < 0) return
    let next = cells[(here+(previous ? -1 : 1)+cells.length)%cells.length]
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      const from = cells[here]
      const score = cell => Math.abs(cell.row-from.row)*columns + Math.abs(cell.col-from.col)
      const choices = cells.filter(c => previous ? c.row < from.row : c.row > from.row)
      next = choices.sort((a,b) => score(a)-score(b))[0] || next
    }
    if (key === 'Home') next = cells[0]
    if (key === 'End') next = cells[cells.length-1]
    next.node.focus({preventScroll:true})
  })
  listen(index, 'focusout', event => {
    if (!index.contains(event.relatedTarget) && !pinned) show(null)
  })
  return () => {
    controller.abort()
    observer.disconnect()
    stage.remove()
  }
}
