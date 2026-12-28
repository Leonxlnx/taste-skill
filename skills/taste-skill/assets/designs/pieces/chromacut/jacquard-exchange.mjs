export const meta = {
  id: 'jacquard-exchange', title: 'Jacquard exchange', kind: 'transition',
  tags: ['woven', 'textile', 'interlace'],
  use: 'Tie two collections together with a brief full-frame woven pattern.',
  interaction: 'Tapes travel over and under one another before slipping out through the opposite edges.',
  ratio: 1.53,
  defaults: {
    paper: '#fff3de', ink: '#241734', accent: '#e5f462',
    poppy: '#f45146', iris: '#b28ada', duration: 1410
  }
}

export function mount(root, p, api) {
  const { from, to } = api
  from.style.zIndex = '0'
  to.style.zIndex = '0'
  api.css('.tape{position:absolute;inset:0;pointer-events:none;z-index:1}')
  function tape(color, thread, axis) {
    const el = api.el('div', { class: 'tape', 'aria-hidden': 'true' }, root)
    el.style.backgroundColor = color
    el.style.backgroundImage = 'linear-gradient(to ' + axis + ', transparent 7%, ' +
      thread + ' 7% 9%, transparent 9% 12%, ' + thread + ' 12% 13%, transparent 13%)'
    return el
  }
  const warp = Array.from({ length: 7 }, (_, i) =>
    tape([p.ink, p.iris, p.poppy][i % 3], p.paper, 'right'))
  const weft = Array.from({ length: 6 }, (_, i) =>
    tape([p.accent, p.paper, p.ink][i % 3], i % 3 === 2 ? p.iris : p.ink, 'bottom'))
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)
  let progress = 0, width = 1, height = 1, columns = 5, rows = 3

  function strip(i, count, vertical, t) {
    if (i >= count) return null
    const order = ((i * 3 + (vertical ? 0 : 1)) % 7) / 6
    const delay = 0.116 * order + (vertical ? 0 : 0.038)
    const enter = ease((t - delay) / 0.317)
    const leave = ease((t - 0.523 - (0.154 - delay)) / 0.323)
    if (enter === 0 || leave === 1) return null
    const length = vertical ? height : width
    const span = (vertical ? width : height) / count
    const gap = span * 0.15 * (1 - enter + leave) - 0.67
    const a = i * span + gap, b = (i + 1) * span - gap
    const start = (i & 1 ? 1 - enter : leave) * length - 1
    const end = (i & 1 ? 1 - leave : enter) * length + 1
    return vertical ? [a, start, b, end] : [start, a, end, b]
  }

  function paint(el, bounds, holes = '') {
    el.style.visibility = bounds ? 'visible' : 'hidden'
    if (!bounds) {
      el.style.clipPath = 'none'
      return
    }
    const [x, y, r, b] = bounds
    el.style.clipPath = 'path("M' + x + ' ' + y + 'H' + r + 'V' + b + 'H' + x + 'Z' + holes + '")'
  }

  function seek(t) {
    progress = t
    from.inert = t >= 0.5
    to.inert = t < 0.5
    from.style.visibility = t >= 0.5 ? 'hidden' : 'visible'
    to.style.visibility = t >= 0.5 ? 'visible' : 'hidden'
    const verticals = warp.map((ribbon, i) => {
      const area = strip(i, columns, true, t)
      paint(ribbon, area)
      return area
    })
    weft.forEach((ribbon, i) => {
      const area = strip(i, rows, false, t)
      let holes = ''
      if (area) {
        // Counter-wound cutouts exist only where two moving tapes touch.
        // Each intersection alternates which one passes underneath.
        verticals.forEach((other, j) => {
          if (!other || (i + j) % 2) return
          const x = Math.max(other[0], area[0]), y = Math.max(other[1], area[1])
          const r = Math.min(other[2], area[2]), b = Math.min(other[3], area[3])
          if (r > x && b > y) holes += 'M' + x + ' ' + y + 'V' + b + 'H' + r + 'V' + y + 'Z'
        })
      }
      paint(ribbon, area, holes)
    })
  }
  api.resize((w, h) => {
    width = Math.max(1, w)
    height = Math.max(1, h)
    columns = Math.min(7, Math.max(3, Math.round(3.35 * width / height)))
    rows = Math.min(6, Math.max(3, Math.round(4.6 * height / width)))
    warp.forEach(el => { el.style.backgroundSize = 100 / columns + '% 100%' })
    weft.forEach(el => { el.style.backgroundSize = '100% ' + 100 / rows + '%' })
    seek(progress)
  })
  seek(0)
  return { seek, play: () => api.tween(p.duration, seek) }
}
