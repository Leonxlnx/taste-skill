export const meta = {
  id: 'lacquer-bridge', title: 'Lacquer bridge', kind: 'transition',
  tags: ['liquid', 'metaballs', 'organic'],
  use: 'Pool separate details of a new composition into one continuous field.',
  interaction: 'Three puddles lift, form narrow liquid bridges and run out to the edges.',
  ratio: 1.56,
  defaults: {
    paper: '#fff1cb', ink: '#321032', accent: '#ff5364', duration: 1540
  }
}

export function mount(root, p, api) {
  const { from, to } = api
  api.css('.pool{position:absolute;inset:0;pointer-events:none;z-index:1}')
  from.style.zIndex = '0'
  to.style.zIndex = '2'
  const rims = [p.ink, p.accent, p.paper].map(color => {
    const rim = api.el('div', { class: 'pool', 'aria-hidden': 'true' }, root)
    rim.style.backgroundColor = color
    return rim
  })

  // Two extra samples beyond every edge close even a partially cropped pool.
  const nx = 62, ny = 44, cols = nx + 5, rows = ny + 5
  const values = new Float32Array(cols * rows)
  const first = new Int32Array(values.length * 2)
  const second = new Int32Array(first.length)
  const edges = []
  let width = 1, height = 1, progress = 0
  const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u)
  const sq = n => n * n
  const blend = (a, b) => Math.min(a, b) - sq(Math.max(0, 0.172 - Math.abs(a - b))) / 0.688

  function field(t) {
    const ratio = Math.min(1.8, Math.max(0.70, width / height))
    const pull = ease(t)
    const pour = ease((t - 0.53) / 0.47)
    const swell = (Math.hypot(ratio, 1) * 0.51 - 0.16) * pour
    const a = 0.307 * ease(t / 0.55) + swell
    const b = 0.278 * ease((t - 0.095) / 0.436) + swell
    const c = 0.286 * ease((t - 0.052) / 0.52) + swell
    const ax = ratio * (0.13 + 0.25 * pull), ay = 0.736 - 0.307 * pull
    const bx = ratio * (0.562 - 0.073 * pull), by = 0.176 + 0.30 * pull
    const cx = ratio * (0.885 - 0.25 * pull), cy = 0.80 - 0.224 * pull
    for (let row = 0; row < rows; row++) {
      const y = (row - 2) / ny
      for (let col = 0; col < cols; col++) {
        const k = row * cols + col
        if (!row || !col || row === rows - 1 || col === cols - 1) {
          values[k] = 2
          continue
        }
        const x = (col - 2) * ratio / nx
        const d1 = Math.sqrt(sq(x - ax) + sq(y - ay)) - a
        const d2 = Math.sqrt(sq(x - bx) + sq(y - by)) - b
        const d3 = Math.sqrt(sq(x - cx) + sq(y - cy)) - c
        values[k] = blend(blend(d1, d2), d3)
      }
    }
  }

  // Trace each level of the distance field once. Horizontal edge 2k and
  // vertical edge 2k+1 share their origin at grid point k.
  function join(a, b) {
    if (first[a] === -1) { first[a] = b; edges.push(a) } else second[a] = b
    if (first[b] === -1) { first[b] = a; edges.push(b) } else second[b] = a
  }

  function contour(level) {
    first.fill(-1)
    edges.length = 0
    for (let row = 0; row < rows - 1; row++) {
      for (let col = 0; col < cols - 1; col++) {
        const i = row * cols + col
        const code = (values[i] < level ? 1 : 0) | (values[i + 1] < level ? 2 : 0)
          | (values[i + cols + 1] < level ? 4 : 0) | (values[i + cols] < level ? 8 : 0)
        if (!code || code === 15) continue
        const n = i * 2, e = n + 3, s = n + 2 * cols, w = n + 1
        switch (code) {
          case 1: case 14: join(w, n); break
          case 2: case 13: join(n, e); break
          case 3: case 12: join(w, e); break
          case 4: case 11: join(e, s); break
          case 6: case 9: join(n, s); break
          case 7: case 8: join(w, s); break
          default: {
            const inside = values[i] + values[i + 1] + values[i + cols] + values[i + cols + 1] < 4 * level
            if ((code === 5) === inside) { join(n, e); join(s, w) }
            else { join(n, w); join(s, e) }
          }
        }
      }
    }
    let d = ''
    for (const start of edges) {
      if (first[start] < 0) continue
      let v = start, prev = -1
      d += 'M'
      do {
        const i = v >> 1, vertical = v & 1
        const end = i + (vertical ? cols : 1)
        const f = (level - values[i]) / (values[end] - values[i])
        const x = (i % cols - 2 + (vertical ? 0 : f)) * width / nx
        const y = (Math.floor(i / cols) - 2 + (vertical ? f : 0)) * height / ny
        d += x.toFixed(2) + ' ' + y.toFixed(2) + ' '
        const next = first[v] === prev ? second[v] : first[v]
        first[v] = -2
        prev = v
        v = next
      } while (v !== start)
      d += 'Z'
    }
    return d
  }

  function seek(t) {
    progress = t
    from.inert = t >= 0.5
    to.inert = t < 0.5
    from.style.visibility = t >= 1 ? 'hidden' : 'visible'
    const active = t > 0 && t < 1
    if (active) field(t)
    function coat(plane, level) {
      const path = active ? contour(level) : ''
      plane.style.visibility = path || (plane === to && t >= 1) ? 'visible' : 'hidden'
      plane.style.clipPath = path ? 'path(evenodd, "' + path + '")' : 'none'
    }
    coat(rims[0], 0)
    coat(rims[1], -0.014)
    coat(rims[2], -0.058)
    coat(to, -0.072)
  }
  api.resize((w, h) => {
    width = w
    height = h
    seek(progress)
  })
  seek(0)
  return { seek, play: () => api.tween(p.duration, seek) }
}
