export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  function make(tag, host, name, value) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (value != null) node.textContent = value
    host.append(node)
    return node
  }
  const panel = make('div', root, 'pitch-shift')
  panel.style.setProperty('--pft-paper', options.paper || '#f4e8d2')
  panel.style.setProperty('--pft-ink', options.ink || '#291e15')
  panel.style.setProperty('--pft-accent', options.accent || '#8b3a23')
  const lines = (options.lines?.length ? options.lines : ['WIDE AS', 'THE WIND']).slice(0, 3)
  const stage = make('button', panel, 'pft-stage')
  stage.setAttribute('aria-label', lines.join(' ') + '. Toggle motion or use the arrow keys to step between natural and fixed pitch.')
  const piece = make('span', stage, 'pft-piece')
  const labels = make('span', piece, 'pft-labels')
  make('span', labels, 'pft-name', options.labels?.[0] || 'Proportional')
  const track = make('span', labels, 'pft-track')
  const marker = make('span', track, 'pft-marker')
  make('span', labels, 'pft-name', options.labels?.[1] || 'Fixed pitch')
  const title = make('span', piece, 'pft-title')
  const letters = lines.map(line => {
    const row = make('span', title, 'pft-row')
    return Array.from(String(line), ch => {
      const cell = make('span', row, 'pft-cell')
      const face = make('span', cell, 'pft-letter', ch)
      return { cell, face, width: .66 }
    })
  })
  make('p', panel, 'pft-passage', options.passage ||
    'A loose latch at the landing. A hairline under the door. The wind gets into every room and lifts the curtains.')
  let live = true
  const pen = doc.createElement('canvas').getContext('2d')
  function measure() {
    if (!live) return
    pen.font = '530 100px Fraunces,serif'
    let longest = 1
    for (const row of letters) {
      let lineWidth = 0
      for (const item of row) {
        item.width = pen.measureText(item.face.textContent).width / 100
        lineWidth += item.width
      }
      longest = Math.max(longest, lineWidth, row.length * .69)
    }
    const size = Math.min(stage.clientWidth * .84 / longest, stage.clientHeight * .74 / lines.length)
    title.style.fontSize = size + 'px'
    draw(phase)
  }
  function draw(phase) {
    const t = .5 - .5 * Math.cos(phase * Math.PI * 2)
    const blend = t * t * (3 - 2 * t)
    marker.style.left = (blend * 100) + '%'
    for (const row of letters) for (const item of row) {
      const width = item.width + (.69 - item.width) * blend
      item.cell.style.width = width + 'em'
      item.face.style.transform = 'scaleX(' + Math.min(1 + .21 * blend, width / item.width) + ')'
    }
  }
  const resize = new win.ResizeObserver(measure)
  resize.observe(stage)
  doc.fonts.load('530 100px Fraunces', lines.join(' ')).then(measure, measure)
  let phase = 0.1, frame = 0, last = 0, visible = true
  let playing = options.motion !== false && !reduced.matches
  const duration = Math.max(420, options.duration || 6500)
  function tick(now) {
    if (!playing || !visible) return
    const elapsed = now - last
    if (elapsed >= 1000 / 26 - 1) {
      phase = (phase + Math.min(elapsed, 160) / duration) % 1
      draw(phase)
      last = now
    }
    frame = win.requestAnimationFrame(tick)
  }
  function sync() {
    win.cancelAnimationFrame(frame)
    stage.setAttribute('aria-pressed', String(playing))
    draw(phase)
    last = win.performance.now()
    if (playing && visible) frame = win.requestAnimationFrame(tick)
  }
  function preference() {
    playing = !reduced.matches && options.motion !== false
    sync()
  }
  stage.addEventListener('click', () => { playing = !playing; sync() })
  stage.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return
    event.preventDefault()
    playing = false
    phase = event.key === 'Home' ? 0 : (phase + (event.key === 'ArrowLeft' ? -.05 : .05) + 1) % 1
    sync()
  })
  const observer = new win.IntersectionObserver(entries => {
    visible = entries[0].isIntersecting
    sync()
  })
  observer.observe(panel)
  reduced.addEventListener('change', preference)
  sync()
  return () => {
    live = visible = playing = false
    resize.disconnect()
    observer.disconnect()
    win.cancelAnimationFrame(frame)
    reduced.removeEventListener('change', preference)
    panel.remove()
  }
}
