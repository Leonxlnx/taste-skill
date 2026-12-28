export const meta = {
  id: 'risograph-drift', title: 'Risograph drift', kind: 'transition',
  tags: ['halftone', 'misregistration', 'screen print'],
  use: 'Move between print editions through a band of out-of-register ink dots.',
  interaction: 'Three offset screens gain ink diagonally until their dots join into the new page.',
  ratio: 1.57,
  defaults: {
    ink: '#141341', accent: '#ff3062', paper: '#04d5d5', duration: 1230
  }
}

export function mount(root, p, api) {
  const { from, to } = api
  api.css('.screen{position:absolute;inset:0;pointer-events:none;z-index:1}')
  from.style.zIndex = '0'
  to.style.zIndex = '2'
  const plates = [p.accent, p.paper, p.ink].map(color => {
    const plate = api.el('div', { class: 'screen', 'aria-hidden': 'true' }, root)
    plate.style.backgroundColor = color
    return plate
  })
  let progress = 0, width = 1, height = 1, pitch = 1
  const slant = 0.32
  const fix = n => +n.toFixed(2)

  // A solid back fills the fully inked portion. Only the small active band
  // needs individual circular subpaths. Clockwise winding joins overlaps.
  function screen(front, dx, dy) {
    const tail = front - 6.1 * pitch
    const left = Math.min(-2, tail - slant * height - 2)
    let d = 'M' + left + ' 0H' + tail + 'L' + (tail - slant * height) + ' ' + height + 'H' + left + 'Z'
    const rise = pitch * Math.sqrt(3) / 2
    for (let row = -1; row <= Math.ceil(height / rise) + 1; row++) {
      const y = fix(row * rise + dy * pitch)
      const edge = front - slant * y
      const shift = (dx + 0.5 * (row & 1)) * pitch
      const last = Math.floor((edge - shift) / pitch)
      for (let col = last; col >= last - 7; col--) {
        const x = col * pitch + shift
        if (x < -pitch || x > width + pitch) continue
        const age = Math.min(1, (edge - x) / (4.25 * pitch))
        const r = fix(pitch * 0.715 * age * age * (3 - 2 * age))
        if (r <= 0) continue
        const arc = 'a' + r + ' ' + r + ' 0 1 1 '
        d += 'M' + fix(x - r) + ' ' + y + arc + fix(2 * r) + ' 0' + arc + fix(-2 * r) + ' 0Z'
      }
    }
    return 'path("' + d + '")'
  }

  function seek(t) {
    progress = t
    const q = t * (0.46 + 0.54 * t * (3 - 2 * t))
    const edge = -0.75 * pitch + q * (width + slant * height + 8.3 * pitch)
    from.inert = t >= 0.5
    to.inert = t < 0.5
    from.style.visibility = t >= 1 ? 'hidden' : 'visible'
    to.style.visibility = t <= 0 ? 'hidden' : 'visible'
    const active = t > 0 && t < 1
    for (const plate of plates) plate.style.visibility = active ? 'visible' : 'hidden'
    plates[0].style.clipPath = active ? screen(edge, 0.13, -0.08) : 'none'
    plates[1].style.clipPath = active ? screen(edge - pitch * 0.43, -0.12, 0.06) : 'none'
    plates[2].style.clipPath = active ? screen(edge - pitch * 0.99, 0.04, 0.04) : 'none'
    to.style.clipPath = active ? screen(edge - pitch * 1.74, 0, 0) : 'none'
  }
  api.resize((w, h) => {
    width = Math.max(1, w)
    height = Math.max(1, h)
    pitch = Math.max(width / 22, height / 15)
    seek(progress)
  })
  seek(0)
  return { seek, play: () => api.tween(p.duration, seek) }
}
