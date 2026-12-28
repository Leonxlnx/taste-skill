export const meta = {
  id: 'rubin-interval', title: 'Rubin interval', kind: 'transition',
  tags: ['figure ground', 'silhouette', 'negative space'],
  use: 'Bridge portrait studies with two profiles and a vase in the space between them.',
  interaction: 'Opposing silhouettes lean together for a beat, then part in reverse order.',
  ratio: 1.36,
  defaults: {
    paper: '#fff8d7', ink: '#111f38', accent: '#e83829', duration: 1500
  }
}

export function mount(root, p, api) {
  const { from, to } = api
  from.style.zIndex = '0'
  to.style.zIndex = '0'
  api.css('.profile{position:absolute;inset:0;pointer-events:none}')
  function cutout(color, z) {
    const plane = api.el('div', { class: 'profile', 'aria-hidden': 'true' }, root)
    plane.style.backgroundColor = color
    plane.style.zIndex = String(z)
    return plane
  }
  const left = [cutout(p.paper, 1), cutout(p.ink, 2)]
  const right = [cutout(p.paper, 1), cutout(p.accent, 2)]
  const ease = a => a < 0 ? 0 : a > 1 ? 1 : (1 - Math.cos(Math.PI * a)) / 2
  let width = 1, height = 1, progress = 0

  function profile(pair, side, q) {
    const reach = Math.min(height, width * 1.11)
    const edge = side === -1 ? -2 : width + 2
    pair.forEach((plane, i) => {
      plane.style.visibility = q > 0 ? 'visible' : 'hidden'
      if (q <= 0) {
        plane.style.clipPath = 'none'
        return
      }
      const inset = (1 - q) * (width / 2) - (i ? 0 : q * reach * 0.344)
      const point = (a, b) => (width / 2 + side * (inset + a * reach)) + ' ' + b * height + ' '
      function curve(a, b, c, d, e, f) { return 'C' + point(a, b) + point(c, d) + point(e, f) }
      const contour = 'M' + edge + ' -2L' + point(0.241, -0.01)
        + curve(0.14, 0.024, 0.058, 0.061, 0.063, 0.224)
        + curve(0.063, 0.257, 0.087, 0.267, 0.075, 0.297)
        + curve(0.061, 0.346, 0.021, 0.379, 0.021, 0.399)
        + curve(0.021, 0.418, 0.045, 0.418, 0.061, 0.43)
        + curve(0.077, 0.449, 0.044, 0.461, 0.047, 0.473)
        + curve(0.049, 0.485, 0.063, 0.489, 0.084, 0.488)
        + curve(0.06, 0.491, 0.045, 0.498, 0.052, 0.51)
        + curve(0.081, 0.55, 0.057, 0.553, 0.064, 0.579)
        + curve(0.08, 0.631, 0.174, 0.581, 0.182, 0.642)
        + curve(0.209, 0.824, 0.114, 0.893, 0.029, 1.01)
        + 'L' + edge + ' ' + (height + 2) + 'Z'
      plane.style.clipPath = 'path("' + contour + '")'
    })
  }

  function seek(t) {
    progress = t
    from.inert = t >= 0.5
    to.inert = t < 0.5
    from.style.visibility = t >= 0.5 ? 'hidden' : 'visible'
    to.style.visibility = t >= 0.5 ? 'visible' : 'hidden'
    // The paper linings overlap while the two faces are held in profile.
    profile(left, -1, ease(t / 0.43) * ease((1 - t) / 0.43))
    profile(right, 1, ease((t - 0.042) / 0.43) * ease((0.958 - t) / 0.43))
  }
  api.resize((w, h) => {
    width = w
    height = h
    seek(progress)
  })
  seek(0)
  return { seek, play: () => api.tween(p.duration, seek) }
}
