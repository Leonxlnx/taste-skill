export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const panel = doc.createElement('div')
  panel.className = 'headline-fit'
  panel.style.setProperty('--hf-paper', options.paper || '#352035')
  panel.style.setProperty('--hf-rule', options.rule || '#f6d395')
  root.append(panel)
  function make(tag, parent, name) {
    const node = doc.createElement(tag)
    node.className = name
    parent.append(node)
    return node
  }
  const input = make('input', panel, 'hf-input')
  input.type = 'text'
  input.value = options.text ?? 'Overture'
  input.setAttribute('aria-label', 'Headline')
  input.spellcheck = false
  const space = make('div', panel, 'hf-space')
  const box = make('div', space, 'hf-box')
  const canvas = make('canvas', box, 'hf-canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const grip = make('button', box, 'hf-grip')
  grip.type = 'button'
  grip.setAttribute('role', 'slider')
  grip.setAttribute('aria-label', 'Headline width')
  grip.setAttribute('aria-valuemin', '12')
  grip.setAttribute('aria-valuemax', '100')
  const context = canvas.getContext('2d')
  const face = (options.weight || 860) + ' 240px "' + (options.family || 'Bodoni Moda') + '", serif'
  let width, closed = false, pointer = null
  function render() {
    if (closed) return
    const pixels = Math.min(2, win.devicePixelRatio || 1)
    const w = canvas.clientWidth, h = canvas.clientHeight
    canvas.width = Math.round(w * pixels)
    canvas.height = Math.round(h * pixels)
    if (!input.value.trim() || !w || !h) return
    context.font = face
    context.textBaseline = 'alphabetic'
    context.letterSpacing = '-7px'
    const metric = context.measureText(input.value)
    const run = metric.actualBoundingBoxLeft + metric.actualBoundingBoxRight
    const tall = metric.actualBoundingBoxAscent + metric.actualBoundingBoxDescent
    context.scale(w * pixels / Math.max(1, run), h * pixels / Math.max(1, tall))
    context.fillStyle = options.ink || '#ffbf52'
    context.fillText(input.value, metric.actualBoundingBoxLeft, metric.actualBoundingBoxAscent)
  }
  function size(next) {
    width = Math.min(100, Math.max(12, Math.round(next)))
    box.style.width = width + '%'
    grip.setAttribute('aria-valuenow', String(width))
    grip.setAttribute('aria-valuetext', width + '%')
  }
  grip.addEventListener('keydown', event => {
    const step = event.shiftKey ? 10 : 1
    const moves = { ArrowRight: width + step, ArrowUp: width + step, ArrowLeft: width - step,
      ArrowDown: width - step, Home: 12, End: 100 }
    if (!Object.hasOwn(moves, event.key)) return
    event.preventDefault()
    size(moves[event.key])
  })
  grip.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    pointer = { x: event.clientX, width }
    grip.setPointerCapture(event.pointerId)
  })
  grip.addEventListener('pointermove', event => {
    if (!pointer || !grip.hasPointerCapture(event.pointerId)) return
    size(pointer.width + 100 * (event.clientX - pointer.x) / Math.max(1, space.getBoundingClientRect().width))
  })
  grip.addEventListener('lostpointercapture', () => { pointer = null })
  input.addEventListener('input', render)
  size(options.extent ?? 91)
  const observer = new win.ResizeObserver(render)
  observer.observe(canvas)
  doc.fonts.load(face).then(render, render)
  return () => {
    closed = true
    observer.disconnect()
    panel.remove()
  }
}
