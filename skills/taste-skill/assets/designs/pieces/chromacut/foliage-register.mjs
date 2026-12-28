export const meta = {
  id: 'foliage-register', title: 'Foliage register', kind: 'transition',
  tags: ['frames', 'corner', 'stagger'],
  use: 'Introduce a photo spread with five nested fields of brand color.',
  interaction: 'Each sheet grows from the lower left and settles against the far corner.',
  ratio: 1.28,
  defaults: {
    paper: '#f4f3eb', ink: '#182321', accent: '#67f02a',
    leaf: '#236b3c', citron: '#caff6c', duration: 1160
  }
}

export function mount(root, p, api) {
  const { from, to } = api
  api.css('.folio{position:absolute;inset:0;pointer-events:none;z-index:1}')
  from.style.zIndex = '0'
  to.style.zIndex = '2'
  const sheets = [p.accent, p.paper, p.leaf, p.citron, p.ink].map(color => {
    const sheet = api.el('div', { class: 'folio', 'aria-hidden': 'true' }, root)
    sheet.style.backgroundColor = color
    return sheet
  })
  // Each rectangle follows the same braking curve. Its offset from the
  // next one contracts as it approaches the top right of the page.
  const stack = [...sheets, to]
  function seek(t) {
    from.style.visibility = t >= 1 ? 'hidden' : 'visible'
    from.inert = t >= 0.5
    to.inert = t < 0.5
    stack.forEach((plane, index) => {
      const u = Math.max(0, Math.min(1, (t - 0.064 * index) / 0.68))
      const margin = 100 * (1 - u) ** 3 * (1 + 3 * u)
      const off = u <= 0 || (plane !== to && t >= 1)
      plane.style.visibility = off ? 'hidden' : 'visible'
      plane.style.clipPath = t >= 1 || u >= 1 || off ? 'none' :
        'inset(' + margin + '% ' + margin + '% 0 0)'
    })
  }
  seek(0)
  return { seek, play: () => api.tween(p.duration, seek) }
}
