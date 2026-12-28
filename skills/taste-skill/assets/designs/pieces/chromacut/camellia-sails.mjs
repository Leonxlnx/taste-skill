export const meta = {
  id: 'camellia-sails', title: 'Camellia sails', kind: 'transition',
  tags: ['pinwheel', 'curves', 'fan'],
  use: 'Join performance or fashion scenes with a three-bladed fabric fan.',
  interaction: 'Curved blades catch at the center, turn, then wind open along separate seams.',
  ratio: 1.46,
  defaults: {
    paper: '#fff2df', ink: '#4b0826', accent: '#e91e36', duration: 1320
  }
}

export function mount(root, p, api) {
  const { from, to } = api
  from.style.zIndex = '0'
  to.style.zIndex = '2'
  api.css('.sail{position:absolute;inset:0;pointer-events:none;z-index:1}')
  const sails = [p.ink, p.accent, p.paper].map(color => {
    const layer = api.el('div', { class: 'sail', 'aria-hidden': 'true' }, root)
    layer.style.backgroundColor = color
    return layer
  })
  let progress = 0, width = 1, height = 1
  const turn = Math.PI * 2 / 3
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : (1 - Math.cos(Math.PI * x)) / 2

  function seek(t) {
    progress = t
    const active = t > 0 && t < 1
    from.style.visibility = t >= 1 ? 'hidden' : 'visible'
    to.style.visibility = t <= 0 ? 'hidden' : 'visible'
    from.inert = t >= 0.5
    to.inert = t < 0.5
    const q = ease(t)
    const x = width * (0.39 + 0.22 * q)
    const y = height * (0.53 - 0.125 * Math.sin(Math.PI * q))
    const r = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 3
    const bend = 0.44 + 0.58 * Math.sin(Math.PI * q)
    const center = x + ' ' + y
    const point = (a, d) => (x + d * Math.cos(a)) + ' ' + (y + d * Math.sin(a))
    const ray = a => point(a + bend, r * 0.46)

    function setFan(layer, delay) {
      let d = '', full = true
      for (let i = 0; i < 3 && active; i++) {
        const opening = ease((t - 0.031 * i - delay) / 0.644)
        if (opening < 1) full = false
        if (opening <= 0) continue
        const start = i * turn - 2.64 + 0.81 * q
        const end = start + turn * opening
        // Both sides use the same bowed ray, in opposite directions.
        // At full aperture each blade fits against its neighbor.
        d += 'M' + center + 'Q' + ray(start) + ' ' + point(start, r)
          + 'A' + r + ' ' + r + ' 0 0 1 ' + point(end, r)
          + 'Q' + ray(end) + ' ' + center + 'Z'
      }
      const show = active ? d.length > 0 : (layer === to && t >= 1)
      layer.style.visibility = show ? 'visible' : 'hidden'
      layer.style.clipPath = !d || full ? 'none' : 'path("' + d + '")'
    }
    setFan(sails[0], 0)
    setFan(sails[1], 0.054)
    setFan(sails[2], 0.238)
    setFan(to, 0.294)
  }
  api.resize((w, h) => {
    width = w
    height = h
    seek(progress)
  })
  seek(0)
  return { seek, play: () => api.tween(p.duration, seek) }
}
