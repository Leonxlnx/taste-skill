const active = new WeakMap()

export function mount(root, options = {}) {
  active.get(root)?.()
  const originals = [...root.childNodes]
  const art = [...root.children]
  if (art.length !== 2 || art.some(el => !el.matches('img,svg'))) {
    throw new TypeError('Provide two aligned images or SVGs')
  }

  const { labels = ['Source', 'Edited'], levels = [2, 4, 8] } = options
  if (labels.length !== 2 || !levels.length || levels.some(n => !Number.isFinite(n) || n <= 0)) {
    throw new TypeError('Provide two version labels and positive zoom levels')
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = n => Math.min(1, Math.max(0, n))
  let x, y, version, drag, moved, frame, width, height, diameter
  let zoom = levels.includes(options.zoom) ? options.zoom : levels[0]
  let shown = zoom

  const board = root.ownerDocument.createElement('div')
  board.className = 'wb-compare'
  function add(parent, name, tag = 'div') {
    const node = board.ownerDocument.createElement(tag)
    node.className = 'wb-compare-' + name
    if (tag === 'button') node.type = 'button'
    parent.append(node)
    return node
  }
  const proof = add(board, 'proof', 'button')
  const inspector = add(board, 'inspector')
  const lens = add(inspector, 'lens', 'button')
  const layers = [proof, lens].map(view => {
    const copies = art.map(item => {
      const layer = add(view, 'layer', 'span')
      const image = item.cloneNode(true)
      image.removeAttribute('hidden')
      image.removeAttribute('id')
      image.setAttribute('aria-hidden', 'true')
      image.setAttribute('draggable', 'false')
      const target = view === lens ? add(layer, 'pan', 'span') : layer
      target.append(image)
      return layer
    })
    return copies[1]
  })
  const ring = add(proof, 'ring', 'span')
  const controls = add(inspector, 'controls')
  function group(label, texts, choose) {
    const row = add(controls, 'group')
    row.setAttribute('role', 'group')
    row.setAttribute('aria-label', label)
    return texts.map((text, i) => {
      const button = add(row, 'option', 'button')
      button.textContent = text
      button.onclick = () => choose(i)
      return button
    })
  }
  const versions = group(options.versionLabel || 'Version', labels, select)
  const scales = group(options.zoomLabel || 'Magnification', levels.map(n => n + '×'), scale)
  const press = (buttons, i) => buttons.forEach((b, j) => b.setAttribute('aria-pressed', j === i))

  function place(u, v) {
    x = clamp(u)
    y = clamp(v)
    board.style.setProperty('--cx', x * 100 + '%')
    board.style.setProperty('--cy', y * 100 + '%')
  }

  function select(index) {
    if (version === index) return
    const animate = version != null && !motion.matches
    version = index
    press(versions, index)
    const alt = art[index].getAttribute('alt') || art[index].getAttribute('aria-label') || labels[index]
    proof.setAttribute('aria-label', alt + '. ' + (options.moveLabel || 'Arrow keys move the detail. Activate to center.'))
    lens.setAttribute('aria-label', labels[index] + '. ' + (options.swapLabel || 'Switch version. Arrow keys pan.'))
    layers.forEach((layer, i) => {
      layer.style.clipPath = index ? 'none' : 'circle(0%)'
      if (!animate || !layer.animate) return
      const playing = layer.getAnimations()[0]
      if (playing) return playing.reverse()
      const origin = i ? '50% 50%' : x * 100 + '% ' + y * 100 + '%'
      const radius = i ? 51 : 143 * Math.hypot(width * Math.max(x, 1-x), height * Math.max(y, 1-y)) / (Math.hypot(width, height) || 1)
      const circle = r => ({ clipPath: 'circle(' + r + '% at ' + origin + ')' })
      layer.animate([circle(0), circle(radius)], {
        duration: 460, easing: 'cubic-bezier(.36,0,.24,1)', direction: index ? 'normal' : 'reverse'
      })
    })
  }

  function draw() {
    ring.style.width = diameter / shown + 'px'
    lens.style.setProperty('--scale', shown / zoom)
  }
  function measure() {
    ({width, height} = proof.getBoundingClientRect())
    diameter = lens.getBoundingClientRect().width
    lens.style.setProperty('--size', width * zoom + 'px')
    draw()
  }
  function settle() {
    cancelAnimationFrame(frame)
    shown = zoom
    draw()
    layers.forEach(layer => layer.getAnimations?.().forEach(a => a.cancel()))
  }
  function scale(index) {
    cancelAnimationFrame(frame)
    const start = shown
    zoom = levels[index]
    press(scales, index)
    measure()
    if (motion.matches || shown === zoom) {
      shown = zoom
      draw()
      return
    }
    const time = performance.now()
    function step(now) {
      const t = clamp((now - time) / 320)
      shown = start * (zoom / start) ** (1 - (1 - t) ** 3)
      if (t === 1) shown = zoom
      draw()
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  }

  function point(event) {
    if (drag?.id !== event.pointerId) return
    const dx = event.clientX - drag.left
    const dy = event.clientY - drag.top
    if (event.currentTarget === proof) {
      const box = proof.getBoundingClientRect()
      place((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height)
    } else if (moved || Math.hypot(dx, dy) > 4) {
      moved = true
      place(drag.x - dx / (width * shown), drag.y - dy / (height * shown))
    }
  }

  for (const view of [proof, lens]) {
    view.onpointerdown = e => {
      if (drag || !e.isPrimary || e.button !== 0) return
      moved = false
      drag = { id: e.pointerId, left: e.clientX, top: e.clientY, x, y }
      view.setPointerCapture(e.pointerId)
      point(e)
    }
    view.onpointermove = view.onpointerup = point
    view.onlostpointercapture = e => {
      if (e.pointerId === drag?.id) drag = null
    }
    view.onkeydown = e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const delta = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[e.key]
      if (!delta) return
      e.preventDefault()
      const step = (e.shiftKey ? 72 : 14) / shown
      place(x + delta[0] * step / width, y + delta[1] * step / height)
    }
  }
  proof.onclick = e => { if (!e.detail) place(.5, .5) }
  lens.onclick = e => { if (!e.detail || !moved) select(1 - version) }
  root.replaceChildren(board)
  place(options.x ?? .5, options.y ?? .5)
  select(options.edited === false ? 0 : 1)
  scale(levels.indexOf(zoom))
  const observer = new ResizeObserver(measure)
  observer.observe(proof)
  observer.observe(lens)
  motion.addEventListener('change', settle)

  function cleanup() {
    if (active.get(root) !== cleanup) return
    active.delete(root)
    motion.removeEventListener('change', settle)
    observer.disconnect()
    settle()
    if (board.parentNode === root) board.replaceWith(...originals)
  }
  active.set(root, cleanup)
  return cleanup
}
