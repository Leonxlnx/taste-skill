export const meta = {
  id: 'twist-gusset', title: 'Twisted gusset', kind: 'transition',
  tags: ['fold', 'origami', 'paper'],
  use: 'Change a spread along a pinched seam of folded color.',
  interaction: 'The crease travels up the sheet as the upper and lower folds trade angles.',
  ratio: 1.55,
  defaults: {
    paper: '#ffe9d2', ink: '#28125b', accent: '#ff463b',
    blush: '#ffa6b9', violet: '#6534ec', duration: 1050
  }
}

export function mount(root, p, api) {
  const { from, to } = api
  from.style.zIndex = '0'
  to.style.zIndex = '1'
  api.css('.gusset{position:absolute;inset:0;pointer-events:none;z-index:2}')
  const faces = [p.ink, p.violet, p.blush, p.accent, p.paper].map(fill => {
    const facet = api.el('div', { class: 'gusset', 'aria-hidden': 'true' }, root)
    facet.style.backgroundColor = fill
    return facet
  })
  const poly = (...points) => 'polygon(' + points.map(([x, y]) => x + '% ' + y + '%').join(',') + ')'

  function seek(t) {
    const active = t > 0 && t < 1
    from.style.visibility = t >= 1 ? 'hidden' : 'visible'
    to.style.visibility = t <= 0 ? 'hidden' : 'visible'
    from.inert = t >= 0.5
    to.inert = t < 0.5
    for (const face of faces) face.style.visibility = active ? 'visible' : 'hidden'
    if (!active) {
      to.style.clipPath = 'none'
      for (const face of faces) face.style.clipPath = 'none'
      return
    }

    const q = t * t * (3 - 2 * t)
    const x = 100 * q
    const pinch = 89 - 77 * q - 8 * Math.sin(Math.PI * q)
    const span = Math.sin(Math.PI * t)
    const twist = (13 - 21 * Math.cos(Math.PI * t)) * span
    const top = x + twist
    const foot = x - twist
    const n0 = [top - 19 * span, -1]
    const n1 = [top + 14 * span * (1 - 2 * q), -1]
    const n2 = [top + 19 * span, -1]
    const s0 = [foot - 19 * span, 101]
    const s1 = [foot + 12 * span * (1 - 2 * q), 101]
    const s2 = [foot + 19 * span, 101]
    const l = [x - 3.1 * span, pinch]
    const r = [x + 3.1 * span, pinch]

    // The full backing face prevents fine cracks along the diagonal joins.
    to.style.clipPath = poly([-100, -1], [top, -1], [x, pinch], [foot, 101], [-100, 101])
    faces[0].style.clipPath = poly(n0, n2, r, s2, s0, l)
    faces[1].style.clipPath = poly(n0, n1, l)
    faces[2].style.clipPath = poly(n1, n2, r)
    faces[3].style.clipPath = poly(l, r, s1, s0)
    faces[4].style.clipPath = poly(r, s2, s1)
  }
  seek(0)
  return { seek, play: () => api.tween(p.duration, seek) }
}
