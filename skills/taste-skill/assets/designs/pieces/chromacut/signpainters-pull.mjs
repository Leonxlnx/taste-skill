export const meta = {
  id: 'signpainters-pull', title: 'Sign painter’s pull', kind: 'transition',
  tags: ['brush', 'hand painted', 'gouache'],
  use: 'Turn a mural or an editorial plate with three broad pulls of a loaded brush.',
  interaction: 'The brush changes direction after each stroke, leaving a broken two-color edge.',
  ratio: 1.67,
  defaults: {
    paper: '#fff1d2', ink: '#082755', accent: '#ff542e', duration: 1410
  }
}

export function mount(root, p, api) {
  const { from, to } = api
  from.style.zIndex = '0'
  to.style.zIndex = '2'
  api.css('.paint{position:absolute;inset:0;pointer-events:none;z-index:1}')
  const paint = [p.accent, p.paper, p.ink].map(color => {
    const wash = api.el('div', { class: 'paint', 'aria-hidden': 'true' }, root)
    wash.style.backgroundColor = color
    return wash
  })
  let progress = 0, width = 1, height = 1
  // [start, finish, direction, upper edge, lower edge, rake]
  const passes = [
    [0, 0.466, 1, -0.18, 0.392, -0.15],
    [0.246, 0.775, -1, 0.292, 0.725, 0.225],
    [0.533, 1, 1, 0.642, 1.18, -0.088]
  ]
  const nib = [
    -0.75, -0.43, -0.39, -0.42, -0.19, -0.16, -0.14, 0, -0.02, 0.34,
    0.04, 0.02, 0.14, 0.11, 0.12, -0.08, 0.25, 0.26, 0.27, 0.44,
    0.21, 0.28, 0.23, 0.31, 0.17, 0.63, 0.16, 0.21, 0.22, 0.1,
    0.15, 0.09, -0.58, 0.05, 0.12, 0.02, -0.08, 0, -0.2, -0.46, -0.85
  ]
  const position = (x, y) => +(width * x).toFixed(2) + ' ' + +(height * y).toFixed(2)

  function stroke(pass, index, t, lag, tooth) {
    const [start, end, dir, top, bottom, rake] = pass
    if (t <= start) return ''
    const u = Math.min(1, (t - start) / (end - start))
    const pull = u * (1.42 - 0.42 * u)
    const head = -0.163 + 1.54 * pull - lag
    const tail = dir === 1 ? -0.5 : 1.5
    const bend = x => (0.5 - x) * 0.175 + 0.023 * Math.sin(x * 4.7 + index * 0.82)
    const edge = (x, v) => position(x, top + (bottom - top) * v + bend(x))
    const points = [edge(tail, 0)]
    const neck = dir === 1 ? head - rake / 2 : 1 - head + rake / 2
    for (let j = 8; j >= 1; j--) points.push(edge(neck + (tail - neck) * j / 9, 0))
    const n = nib.length - 1
    for (let i = 0; i <= n; i++) {
      const v = i / n
      const grit = nib[(i + tooth + 13 * index) % nib.length]
      const bristle = head + 0.073 * grit + rake * (v - 0.5) + 0.026 * Math.sin(Math.PI * v)
      points.push(edge(dir === 1 ? bristle : 1 - bristle, v))
    }
    // A few points return along the bowed trailing edge of the brush.
    const tip = dir === 1 ? head + rake / 2 : 1 - head - rake / 2
    for (let j = 1; j <= 9; j++) points.push(edge(tip + (tail - tip) * j / 9, 1))
    // Equal winding lets overlapping strokes blend without cutting holes.
    if (dir < 0) points.reverse()
    return 'M' + points.join('L') + 'Z'
  }

  function seek(t) {
    progress = t
    from.style.visibility = t >= 1 ? 'hidden' : 'visible'
    from.inert = t >= 0.5
    to.inert = t < 0.5
    function apply(layer, lag, tooth) {
      const active = t > 0 && t < 1
      const d = active ? passes.map((pass, i) => stroke(pass, i, t, lag, tooth)).join('') : ''
      layer.style.visibility = d || (t >= 1 && layer === to) ? 'visible' : 'hidden'
      layer.style.clipPath = d ? 'path("' + d + '")' : 'none'
    }
    apply(paint[0], 0, 0)
    apply(paint[1], 0.049, 2)
    apply(paint[2], 0.068, 1)
    apply(to, 0.118, 0)
  }
  api.resize((w, h) => {
    width = w
    height = h
    seek(progress)
  })
  seek(0)
  return { seek, play: () => api.tween(p.duration, seek) }
}
