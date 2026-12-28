export const meta = {
  id: 'sprout-spectrum', title: 'Sprout spectrum', kind: 'transition',
  tags: ['arch', 'concentric', 'rainbow'],
  use: 'Carry a palette across the fold as an oversized circular rainbow.',
  interaction: 'Six arcs rise together from below the page, opening the next view at their center.',
  ratio: 1.78,
  defaults: {
    paper: '#ffffff', ink: '#0c0c0c', accent: '#5be839',
    lime: '#c9ef8a', pine: '#1e492d', duration: 1280
  }
}

export function mount(root, p, api) {
  const { from, to } = api
  from.style.zIndex = '0'
  to.style.zIndex = '2'
  api.css('.arch{position:absolute;inset:0;z-index:1;pointer-events:none}')
  const rings = [p.ink, p.lime, p.paper, p.pine, p.lime, p.accent].map(color => {
    const disc = api.el('div', { class: 'arch', 'aria-hidden': 'true' }, root)
    disc.style.backgroundColor = color
    return disc
  })
  const fronts = [...rings, to]
  let progress = 0, reach = 1, step = 0.1
  function seek(t) {
    progress = t
    const travel = (reach + step * rings.length) * (0.5 - 0.5 * Math.cos(Math.PI * t))
    from.inert = t >= 0.55
    to.inert = t < 0.55
    from.style.visibility = t >= 1 ? 'hidden' : 'visible'
    fronts.forEach((layer, i) => {
      const radius = travel - i * step
      const off = radius <= 0 || (layer !== to && t >= 1)
      layer.style.visibility = off ? 'hidden' : 'visible'
      layer.style.clipPath = off || t >= 1 || radius >= reach ? 'none' :
        'circle(' + radius + 'px at 50% 100%)'
    })
  }
  api.resize((w, h) => {
    // All rings share a moving radius, so their widths stay optically even.
    reach = Math.hypot(w / 2, h) + 1
    step = Math.min(h * 0.127, 0.16 * Math.sqrt(w * h))
    seek(progress)
  })
  seek(0)
  return { seek, play: () => api.tween(p.duration, seek) }
}
