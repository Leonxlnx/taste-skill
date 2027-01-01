import { mount as mountBorder } from '../studio-border/index.mjs'

export function mount(root, options) {
  const d = root.ownerDocument, w = d.defaultView
  const { labels, exercises, border } = options
  if (!exercises?.length) return () => {}
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
  function add(parent, tag, role, text) {
    const child = d.createElement(tag)
    if (role) child.className = 'pc14-' + role
    if (text != null) child.textContent = text
    parent.append(child)
    return child
  }
  function button(parent, role, action, label) {
    const node = add(parent, 'button', role)
    node.type = 'button'
    if (label) node.setAttribute('aria-label', label)
    node.onclick = action
    return node
  }
  function symbol(parent, name) {
    const glyphs = {
      play: 'M6 4Q6 2 8 3L21 11Q23 12 21 13L8 21Q6 22 6 20Z',
      pause: 'M5 4H10V20H5ZM14 4H19V20H14Z',
      reset: 'M4 10a8.3 8.3 0 1 1 .8 6.5M4 4v6h6',
      view: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
      back: 'M20 12H4m7-7-7 7 7 7'
    }
    const ns = 'http://www.w3.org/2000/svg'
    const svg = d.createElementNS(ns, 'svg')
    const shape = d.createElementNS(ns, 'path')
    svg.setAttribute('aria-hidden', 'true')
    svg.setAttribute('viewBox', '0 0 24 24')
    shape.setAttribute('d', glyphs[name])
    if (name === 'pause' || name === 'play') {
      shape.setAttribute('fill', 'currentColor')
      shape.setAttribute('stroke', 'none')
    }
    svg.append(shape)
    parent.append(svg)
  }
  function picture(parent) {
    const img = add(parent, 'img')
    img.draggable = false
    return img
  }
  function source(path) {
    try {
      const url = new URL(path, d.baseURI)
      if (/^(https?|blob):$/.test(url.protocol) ||
          (url.protocol === 'file:' && d.location.protocol === 'file:') ||
          /^data:image\/(png|avif|gif|jpe?g|webp);base64,/i.test(url.href)) return url.href
    } catch {}
    return ''
  }

  const shell = add(root, 'section', 'shell')
  // Keep Escape within the viewer when the poster caption receives a click.
  shell.tabIndex = -1
  shell.setAttribute('aria-label', options.brand)
  shell.style.fontFamily = options.font + ', sans-serif'
  const variable = (key, value) => shell.style.setProperty('--pc14-' + key, value)
  for (const key of ['paper', 'ink', 'muted', 'feature', 'featureInk']) variable(key, options[key])
  variable('face', options.displayFont + ', sans-serif')
  variable('angle', clamp(options.tilt, -9, 9) + 'deg')
  variable('zoom', clamp(options.zoom, 1.1, 4))
  variable('columns', exercises.length)
  const fraction = (v, n) => clamp(v, n / 2, 1 - n / 2) * 100 + '%'
  variable('x', fraction(border.centerX, border.clearWidth))
  variable('y', fraction(border.centerY, border.clearHeight))


  const grid = add(shell, 'div', 'grid')
  const desk = add(grid, 'div', 'desk')
  const field = add(desk, 'div', 'field')
  const lens = button(desk, 'lens', toggleZoom, labels.enlarge)
  const enlargement = picture(lens)
  const clock = add(desk, 'div', 'clock')
  const word = add(clock, 'h2', 'word')
  const time = add(clock, 'span', 'time')
  time.setAttribute('role', 'timer')
  time.setAttribute('aria-label', labels.timer)
  const controls = add(clock, 'div', 'controls')
  const run = button(controls, 'run', toggleTimer)
  const reset = button(controls, 'reset', resetTimer, labels.reset)
  symbol(reset, 'reset')
  const choose = add(grid, 'div', 'choose')
  const tabs = add(choose, 'div', 'tabs')
  tabs.setAttribute('role', 'group')
  tabs.setAttribute('aria-label', labels.exercises)
  const choices = exercises.map((entry, i) => {
    const tab = button(tabs, 'tab', () => select(i))
    add(tab, 'span', 'topic', entry.title)
    add(tab, 'span', 'summary', entry.prompt)
    return tab
  })
  const prompt = add(choose, 'p', 'prompt')
  const feature = add(grid, 'article', 'feature')
  const heading = add(feature, 'h3', 'heading')
  const copy = add(feature, 'p', 'copy')
  const print = button(feature, 'print', openPoster, labels.view)
  const sample = picture(print)
  const steps = add(feature, 'ol', 'steps')
  const toggle = button(feature, 'toggle', () => showing ? closePoster() : openPoster())
  const live = add(shell, 'span', 'live')
  live.setAttribute('role', 'status')

  // Fit the natural width of the loaded wordmark, clock and controls into the child’s opening.
  const fit = new w.ResizeObserver(() => {
    if (showing || !clock.offsetWidth || !clock.offsetHeight) return
    const width = border.clearWidth ? desk.clientWidth * border.clearWidth : desk.clientWidth
    const height = border.clearHeight ? desk.clientHeight * border.clearHeight : desk.clientHeight
    const scale = Math.min(1, width / clock.offsetWidth, height / clock.offsetHeight)
    clock.style.setProperty('--pc14-fit', scale)
  })
  fit.observe(desk)
  fit.observe(clock)

  let current = -1, stopBorder, disposed = false
  let showing = false, zoomed = false, drag = null
  let restoreFocus, savedScroll = 0

  // Only the active exercise runs. Preserve partial seconds across switches.
  const clocks = exercises.map(item => ({
    length: Math.max(1, Math.round(item.seconds)) * 1000,
    phase: 'ready', left: 0
  }))
  let timer = 0, deadline = 0, previousPhase = ''
  const remaining = () => Math.max(0, deadline - Date.now())
  function showTime() {
    const { phase, left } = clocks[current]
    const seconds = Math.ceil(left / 1000)
    const stamp = [Math.floor(seconds / 60), seconds % 60].map(v => String(v).padStart(2, '0')).join(':')
    if (time.textContent !== stamp) time.textContent = stamp
    if (previousPhase === phase) return
    previousPhase = phase
    const ready = phase === 'ready', done = phase === 'done'
    word.hidden = !(ready || done)
    word.textContent = done ? labels.done : options.brand
    time.hidden = !word.hidden
    reset.hidden = ready
    run.replaceChildren()
    symbol(run, phase === 'running' ? 'pause' : 'play')
    const title = ready ? exercises[current].start :
      done ? labels.again : phase === 'running' ? labels.pause : labels.resume
    add(run, 'span', '', title)
    shell.dataset.phase = phase
  }
  function tick() {
    w.clearTimeout(timer)
    if (disposed) return
    const item = clocks[current]
    if (item.phase !== 'running') return
    item.left = remaining()
    if (item.left > 0) {
      showTime()
      timer = w.setTimeout(tick, (item.left % 1000 || 1000) + 10)
      return
    }
    item.phase = 'done'
    showTime()
    live.textContent = labels.done
    options.onComplete?.(exercises[current], current)
  }
  function pause() {
    tick()
    w.clearTimeout(timer)
    if (clocks[current].phase === 'running') clocks[current].phase = 'paused'
  }
  function toggleTimer() {
    const item = clocks[current]
    if (item.phase === 'running') {
      pause()
      showTime()
    } else {
      live.textContent = ''
      deadline = Date.now() + (item.phase === 'paused' ? item.left : item.length)
      item.phase = 'running'
      tick()
    }
  }
  function resetTimer() {
    w.clearTimeout(timer)
    clocks[current].phase = 'ready'
    clocks[current].left = 0
    showTime()
    live.textContent = labels.reset
    run.focus({ preventScroll: true })
  }
  d.addEventListener('visibilitychange', tick)

  function setZoom(active, x = 50, y = 50) {
    zoomed = active
    lens.setAttribute('aria-pressed', String(active))
    lens.setAttribute('aria-label', active ? labels.reduce : labels.enlarge)
    lens.setAttribute('aria-description', active ? labels.pan : exercises[current].alt)
    enlargement.style.transformOrigin = clamp(x, 0, 100) + '% ' + clamp(y, 0, 100) + '%'
  }
  function toggleZoom(e) {
    if (drag?.moved && e.detail) { drag = null; return }
    if (zoomed || !e.detail) { setZoom(!zoomed); return }
    const rect = enlargement.getBoundingClientRect()
    setZoom(true, (e.clientX - rect.x) * 100 / rect.width, (e.clientY - rect.y) * 100 / rect.height)
  }
  const position = () => enlargement.style.transformOrigin.split(' ').map(v => parseFloat(v))
  lens.onpointerdown = e => {
    drag = null
    if (!zoomed || !e.isPrimary || e.button !== 0) return
    const [x, y] = position()
    drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, x, y, moved: false }
    lens.setPointerCapture(e.pointerId)
  }
  lens.onpointermove = e => {
    if (!drag || drag.id !== e.pointerId || !lens.hasPointerCapture(e.pointerId)) return
    const dx = drag.startX - e.clientX, dy = drag.startY - e.clientY
    if (!drag.moved && Math.hypot(dx, dy) < 4) return
    drag.moved = true
    const ratio = 100 / (clamp(options.zoom, 1.1, 4) - 1)
    setZoom(true, drag.x + dx * ratio / enlargement.offsetWidth, drag.y + dy * ratio / enlargement.offsetHeight)
  }
  lens.onpointercancel = () => { drag = null }
  lens.onkeydown = e => {
    const shifts = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }
    if (!zoomed || !Object.hasOwn(shifts, e.key)) return
    e.preventDefault()
    const [x, y] = position(), [dx, dy] = shifts[e.key]
    setZoom(true, x + dx, y + dy)
  }

  function editorial() {
    const item = exercises[current]
    shell.dataset.view = showing ? 'poster' : 'exercises'
    heading.textContent = showing ? item.work : item.heading
    copy.textContent = showing ? item.byline : item.intro
    toggle.setAttribute('aria-expanded', String(showing))
    toggle.replaceChildren()
    if (showing) symbol(toggle, 'back')
    add(toggle, 'span', '', showing ? labels.back : labels.view)
    if (!showing) symbol(toggle, 'view')
    print.hidden = choose.hidden = field.hidden = showing
    lens.hidden = steps.hidden = !showing
    drag = null
    setZoom(false)
  }
  function openPoster() {
    restoreFocus = shell.getRootNode().activeElement
    savedScroll = shell.scrollTop
    showing = true
    editorial()
    shell.scrollTop = 0
    lens.focus({ preventScroll: true })
  }
  function closePoster() {
    showing = false
    editorial()
    shell.scrollTop = savedScroll
    const target = restoreFocus === print ? print : toggle
    target.focus({ preventScroll: true })
  }
  shell.onkeydown = e => {
    if (e.key !== 'Escape' || !showing) return
    e.preventDefault()
    e.stopPropagation()
    if (zoomed) setZoom(false)
    else closePoster()
  }

  function select(index) {
    if (current === index) return
    const first = current === -1
    if (!first) pause()
    current = index
    const item = exercises[index]
    for (const [i, tab] of choices.entries()) tab.setAttribute('aria-pressed', String(index === i))
    prompt.textContent = item.prompt
    const src = source(item.image)
    for (const img of [sample, enlargement]) {
      img.alt = item.alt
      if (src) img.src = src
      else img.removeAttribute('src')
    }
    steps.replaceChildren()
    for (const line of item.steps) add(steps, 'li', '', line)
    stopBorder?.()
    const paper = item.paper || border.paper
    variable('stock', paper)
    stopBorder = mountBorder(field, { ...border, paper, colors: item.colors || border.colors })
    previousPhase = ''
    showTime()
    editorial()
    if (!first) {
      live.textContent = item.prompt
      options.onExercise?.(item, index)
    }
  }
  tabs.onkeydown = e => {
    const index = choices.indexOf(e.target), count = choices.length
    const target = {
      ArrowLeft: (index + count - 1) % count,
      ArrowRight: (index + 1) % count,
      Home: 0, End: count - 1
    }
    if (index < 0 || !Object.hasOwn(target, e.key)) return
    e.preventDefault()
    select(target[e.key])
    choices[current].focus({ preventScroll: true })
  }
  select(clamp(Math.trunc(options.initial) || 0, 0, exercises.length - 1))

  return () => {
    if (disposed) return
    disposed = true
    w.clearTimeout(timer)
    d.removeEventListener('visibilitychange', tick)
    stopBorder?.()
    fit.disconnect()
    shell.remove()
  }
}
