export const meta = {
  id: 'negative-carrier', title: 'Negative carrier', kind: 'transition',
  tags: ['film', 'sprockets', 'aperture'],
  use: 'Load a photographic still, then move through its aperture into the live page.',
  interaction: 'The perforated strip feeds in on a slant, finds the gate, then levels out and enlarges.',
  ratio: 1.67,
  defaults: {
    paper: '#fff1cf', ink: '#161d1b', accent: '#fa4b2a', duration: 1440
  }
}

export function mount(root, p, api) {
  const { from, to } = api
  from.style.zIndex = '0'
  to.style.zIndex = '2'
  api.css('.stock{position:absolute;inset:0;pointer-events:none;z-index:1}')
  function band(color) {
    const strip = api.el('div', { class: 'stock', 'aria-hidden': 'true' }, root)
    strip.style.backgroundColor = color
    return strip
  }
  const carrier = band(p.ink)
  const leader = band(p.paper)
  const rules = band(p.accent)
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : (1 - Math.cos(Math.PI * x)) / 2
  let progress = 0, width = 1, height = 1

  function seek(t) {
    progress = t
    from.style.visibility = t >= 1 ? 'hidden' : 'visible'
    to.style.visibility = t <= 0 ? 'hidden' : 'visible'
    from.inert = t >= 0.54
    to.inert = t < 0.54
    const active = t > 0 && t < 1
    for (const layer of [carrier, leader, rules]) {
      layer.style.visibility = active ? 'visible' : 'hidden'
      if (!active) layer.style.clipPath = 'none'
    }
    if (!active) {
      to.style.clipPath = 'none'
      return
    }

    const w = width, h = height
    const feed = ease(t / 0.581)
    const enlarge = ease((t - 0.462) / 0.538)
    const tilt = Math.min(0.163, 0.27 * h / w, 0.20 * w / h) * (1 - enlarge)
    const cx = w * (0.5 - 1.44 * (1 - feed))
    const cy = h * (0.5 + 0.18 * (1 - feed))
    const c = Math.cos(tilt), s = Math.sin(tilt)
    const point = (x, y) => (cx + x * c + y * s).toFixed(2) + ' ' + (cy - x * s + y * c).toFixed(2)
    function rect(x, y, a, b, r = 0) {
      if (!r) return 'M' + point(x, y) + 'L' + point(a, y) + 'L' + point(a, b) + 'L' + point(x, b) + 'Z'
      return 'M' + point(x + r, y)
        + 'L' + point(a - r, y) + 'Q' + point(a, y) + ' ' + point(a, y + r)
        + 'L' + point(a, b - r) + 'Q' + point(a, b) + ' ' + point(a - r, b)
        + 'L' + point(x + r, b) + 'Q' + point(x, b) + ' ' + point(x, b - r)
        + 'L' + point(x, y + r) + 'Q' + point(x, y) + ' ' + point(x + r, y) + 'Z'
    }

    const halfW = w * (0.36 + 0.157 * enlarge)
    const halfH = h * (0.294 + 0.224 * enlarge)
    const rim = h * (0.115 + 0.044 * enlarge)
    const edge = halfH + rim
    const radius = Math.min(w, h) * 0.018
    const aperture = rect(-halfW, -halfH, halfW, halfH, radius)
    let stock = rect(-1.06 * w, -edge, 0.769 * w, edge)
    let lines = ''
    // Each punched opening looks directly through to the outgoing scene.
    for (const side of [-1, 1]) {
      const rail = side * (halfH + 0.56 * rim)
      const mark = side * (halfH + 0.125 * rim)
      for (let n = -14; n <= 10; n++) {
        const x = n * 0.068 * w
        stock += rect(x - 0.019 * w, rail - 0.215 * rim,
          x + 0.019 * w, rail + 0.215 * rim, Math.min(0.007 * w, 0.068 * rim))
      }
      lines += rect(-1.06 * w, mark, 0.715 * w, mark + 0.029 * rim)
    }
    carrier.style.clipPath = 'path(evenodd, "' + stock + aperture + '")'
    leader.style.clipPath = 'path("' + rect(0.714 * w, -edge, 0.769 * w, edge) + '")'
    rules.style.clipPath = 'path("' + lines + rect(0.724 * w, -edge, 0.754 * w, edge) + '")'
    to.style.clipPath = 'path("' + aperture + '")'
  }
  api.resize((w, h) => {
    width = Math.max(1, w)
    height = Math.max(1, h)
    seek(progress)
  })
  seek(0)
  return { seek, play: () => api.tween(p.duration, seek) }
}
