// Chronicle · a mechanical reader for completed local traces. Public times are milliseconds.
const PI = Math.PI, TAU = 2 * PI, ZERO = 2 * PI / 3, SWEEP = 5 * PI / 3
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
const codes = { ok: 'Succeeded', failed: 'Failed', cancelled: 'Cancelled' }
const rates = [0.25, 0.5, 1, 2, 4]
const two = n => String(n).padStart(2, '0')
const num = (n, field) => {
  if (!Number.isFinite(n)) throw new TypeError(field + ' must be a finite number')
  return n
}
const compact = n => String(+n.toPrecision(8))
const durationText = ms => ms < 1000 ? compact(ms) + ' ms' : compact(ms / 1000) + ' s'
const mono = '"SFMono-Regular", Consolas, "Liberation Mono", monospace'

/** Prepare an immutable replay. Row order is outside to inside. */
export function compileTrace(items) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 8)
    throw new RangeError('Provide between one and eight tasks')
  const ids = new Map()
  const raw = Array.from(items, (item, index) => {
    const { id, name = id, start, end, dependency, status } = item ?? {}
    if (typeof id !== 'string' || !id.trim() || ids.has(id)) throw new TypeError('Expected unique nonempty task IDs')
    if (typeof name !== 'string' || !name.trim()) throw new TypeError('Expected a task name')
    if (typeof status !== 'string' || !Object.hasOwn(codes, status)) throw new TypeError('Unknown status for ' + id)
    if (num(start, 'start') > num(end, 'end')) throw new RangeError('Task ends before its start: ' + id)
    ids.set(id, index)
    const parents = dependency == null ? [] : Array.isArray(dependency) ? dependency : [dependency]
    return { id, name, start, end, status, dependency: Object.freeze([...new Set(parents)]), index }
  })
  const origin = Math.min(...raw.map(row => row.start))
  const duration = Math.max(...raw.map(row => row.end)) - origin
  if (!(duration > 0) || !Number.isFinite(duration)) throw new RangeError('Trace duration must be positive and finite')
  const chain = (id, visited = []) => {
    if (typeof id !== 'string' || !ids.has(id)) throw new RangeError('Missing task dependency')
    if (visited.includes(id)) throw new RangeError('Dependency cycle at ' + id)
    return raw[ids.get(id)].dependency.flatMap(d => [d, ...chain(d, [...visited, id])])
  }
  const pitch = 198 / Math.max(5, items.length)
  const rows = raw.map(row => Object.freeze({
    ...row, start: row.start - origin, end: row.end - origin,
    ancestors: Object.freeze([...new Set(chain(row.id))]),
    radius: 363 - (row.index + 0.5) * pitch,
    width: pitch * 0.75
  }))
  const events = [...new Set(rows.flatMap(r => [r.start, r.end]))].sort((a, b) => a - b)
  // Choose divisions in the displayed unit so a minute never reads 0.13333333.
  const [unit, unitName] = duration < 1 ? [0.001, 'MICROSECONDS'] :
    duration < 1000 ? [1, 'MILLISECONDS'] : duration < 60000 ? [1000, 'SECONDS'] :
    duration < 3600000 ? [60000, 'MINUTES'] : duration < 86400000 ? [3600000, 'HOURS'] : [86400000, 'DAYS']
  const target = duration / unit / 9
  const exp = 10 ** Math.floor(Math.log10(target))
  const step = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(x => x * exp >= target) * exp * unit
  // Leave at least half a division for a positive margin, even just below a whole tick.
  const ticks = Math.ceil(duration / step + 0.5 - 1e-10)
  const limit = ticks * step
  if (!Number.isFinite(limit) || !(limit > duration) || !Number.isFinite(limit / unit) || !(step / 20 > 0))
    throw new RangeError('Duration outside the dial range')
  return Object.freeze({ origin, duration, rows: Object.freeze(rows), events: Object.freeze(events),
    step, ticks, limit, unit, unitName })
}

export function statusAt(row, time) {
  return num(time, 'time') < row.start ? 'waiting' : time < row.end ? 'running' : row.status
}

// Tint the inlays without losing their specular edges or the engraved outcome symbols.
function palette(input) {
  const colors = {}
  for (const key of ['ok', 'failed', 'cancelled', 'budget']) {
    const value = input?.[key]
    if (value === undefined) continue
    if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) throw new TypeError('Expected #rrggbb for ' + key)
    const rgb = [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16))
    const shade = k => 'rgb(' + rgb.map(c => Math.round(c + ((k < 0 ? 0 : 255) - c) * Math.abs(k))).join(',') + ')'
    const [r, g, b] = rgb.map(n => (n / 255) ** 2.2)
    colors[key] = { stops: [-0.18, 0.32, 0, -0.15, 0.2].map(shade),
      ink: r * .213 + g * .715 + b * .072 > .18 ? '#101514' : '#fffdf1' }
  }
  return colors
}

const theta = (trace, ms) => ZERO + SWEEP * (ms / trace.limit)
const at = (a, r) => [r * Math.cos(a), r * Math.sin(a)]
const begin = c => c.beginPath()
function paint(c, fill, stroke, w = 1) {
  if (fill) { c.fillStyle = fill; c.fill() }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke() }
}
function disk(c, x, y, r, fill, stroke, w) {
  begin(c); c.arc(x, y, r, 0, TAU); paint(c, fill, stroke, w)
}
function path(c, points, fill, stroke, w, close = !!fill) {
  begin(c)
  points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y))
  if (close) c.closePath()
  paint(c, fill, stroke, w)
}
function band(c, r, width, from, to, fill) {
  if (to <= from) return
  begin(c); c.arc(0, 0, r, from, to); paint(c, null, fill, width)
}
function stops(g, colors) {
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}
const linear = (c, x1, y1, x2, y2, ...colors) => stops(c.createLinearGradient(x1, y1, x2, y2), colors)
const radial = (c, x, y, r, ...colors) => stops(c.createRadialGradient(x, y, 0, x, y, r), colors)
function bevel(c, warm = false) {
  const colors = warm
    ? ['#ae7539', '#ffe8aa', '#bb823b', '#e4bc73', '#805126', '#ffedb3', '#cb8d48', '#ffe6ad', '#ae7539']
    : ['#737978', '#edede3', '#919998', '#a8adab', '#505858', '#d2d7cf', '#727979', '#e9ebe3', '#737978']
  return c.createConicGradient
    ? stops(c.createConicGradient(0.6, 0, 0), colors)
    : linear(c, -310, -310, 310, 310, ...colors)
}
function round(c, x, y, w, h, r, fill, stroke, lineWidth) {
  begin(c); c.roundRect(x, y, w, h, r); paint(c, fill, stroke, lineWidth)
}
function lettering(c, text, x, y, size, color, weight = 600, font = mono) {
  c.fillStyle = color; c.font = weight + ' ' + size + 'px ' + font
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y)
}
function screw(c, x, y, radius, turn, slot = true) {
  c.save(); c.translate(x, y)
  disk(c, 0, 1.2, radius + 1.8, '#111615', '#ffffff33')
  disk(c, 0, 0, radius, linear(c, -radius, -radius, radius, radius, '#fcfff3', '#98a19b', '#555e5c', '#d8d8cb'))
  if (slot) {
    c.rotate(turn)
    const w = radius * 0.76
    path(c, [[-w, 0.95], [w, 0.95]], null, '#e9e9d8', radius * 0.28)
    path(c, [[-w, 0], [w, 0]], null, '#252928', radius * 0.26)
  } else disk(c, 0, 0, radius * 0.44, '#2b302d')
  c.restore()
}
function sheet(doc, pixels, side = 1000) {
  const el = doc.createElement('canvas')
  el.width = el.height = Math.ceil(pixels * side / 1000)
  const c = el.getContext('2d')
  c.scale(el.width / side, el.height / side); c.translate(side / 2, side / 2)
  return [el, c]
}
function cast(c, blur, y, strength = 0.5) {
  const scale = Math.hypot(c.getTransform().a, c.getTransform().b)
  c.shadowBlur = blur * scale; c.shadowOffsetY = y * scale
  c.shadowColor = 'rgba(0, 0, 0, ' + strength + ')'
}
function clearShadow(c) { c.shadowColor = 'transparent' }

function dial(c, t) {
  c.save()
  c.translate(0, 14); c.scale(1.02, 1.015)
  const shade = c.createRadialGradient(0, 0, 410, 0, 0, 478)
  stops(shade, ['#161d1cad', '#161d1c7d', '#161d1c30', '#161d1c0d', '#161d1c00'])
  disk(c, 0, 0, 478, shade)
  c.restore()
  const steel = bevel(c), gilt = bevel(c, true)
  disk(c, 0, 5, 457, '#262d2c')
  disk(c, 0, 0, 457, steel, '#424644', 1)
  disk(c, 0, 0, 452, '#343a38', '#ffffff8c', 1.2)
  disk(c, 0, 0, 449, steel, '#141917', 2)
  for (let i = 0; i < 180; i++) {
    const a = i * TAU / 180
    path(c, [at(a, 440), at(a + 0.005, 448)], null, '#141917ad', 2.2)
    path(c, [at(a + 0.004, 441), at(a + 0.009, 448)], null, '#ffffed70', 1.3)
  }
  disk(c, 0, 0, 439, steel, '#151817', 1)
  disk(c, 0, 0, 431, '#0f1414', '#faf6e5', 1.2)
  disk(c, 0, 0, 425, radial(c, -135, -215, 718, '#39413d', '#242b29', '#1d2221', '#101715'), steel, 1.4)
  disk(c, 0, 0, 419, null, '#e2c89d51')
  disk(c, 0, 0, 372, '#141917', '#fdfbf442', 1.5)
  disk(c, 0, 0, 367, radial(c, -180, -260, 730, '#353d39', '#222a28', '#202523', '#151b19'), '#000a', 2)
  // Deterministic circular turning marks, confined to the stationary face.
  let seed = 134
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  for (let n = 0; n < 1350; n++) {
    const r = 154 + random() * 211, a = random() * TAU
    band(c, r, 0.62, a, a + 0.23 + random(), random() > 0.5 ? '#ffffdc0b' : '#0000001c')
  }
  for (let i = 0; i <= 10 * t.ticks; i++) {
    const a = ZERO + SWEEP * i / (10 * t.ticks)
    const major = i % 10 === 0, mid = i % 5 === 0
    const active = (i / 10) * t.step <= t.duration
    path(c, [at(a, major ? 399 : mid ? 404 : 409), at(a, 416)], null,
      active ? (mid ? '#e5e2ce' : '#c1c4b8') : '#767e78', major ? 3.2 : 1.5)
    if (major) {
      const label = compact(i / 10 * t.step / t.unit)
      lettering(c, label, ...at(a, 385), label.length < 4 ? 23 : 19, active ? '#f0ebda' : '#88928b', 500)
    }
  }
  // An engraved stop at the recorded end, independent of the settable budget.
  c.save(); c.rotate(theta(t, t.duration))
  path(c, [[366, -6], [376, 0], [366, 6]], '#f5ead0')
  path(c, [[363, -10], [363, 10]], null, '#f5ead0', 2)
  c.restore()
  for (const row of t.rows) {
    const { radius: r, width: w, index } = row
    const end = theta(t, t.duration)
    band(c, r, w + 4, ZERO, end, '#414a45')
    band(c, r, w + 2, ZERO, end, '#0b100f')
    band(c, r, w - 3, ZERO, end, '#151b19')
    band(c, r, 1.3, ZERO, end, '#2f3834')
    for (let i = 0; i < t.ticks; i++) {
      const a = theta(t, i * t.step)
      if (a < end) path(c, [at(a, r - 3.5), at(a, r + 3.5)], null, '#6d746a', 1.3)
    }
    const a = ZERO - 25 / r
    lettering(c, two(index + 1), ...at(a, r), 16.5, '#b4b6a9', 500)
  }
  // Window for the gear train and recessed mechanical time register.
  disk(c, 0, 0, 156, steel, '#0c1211', 3)
  disk(c, 0, 0, 151, '#111615', '#f5eedb', 1)
  disk(c, 0, 0, 146, gilt, '#020705', 2)
  disk(c, 0, 0, 143, radial(c, -40, -54, 194, '#424139', '#191f1b', '#0c100e'), '#0009', 3)
  disk(c, 0, 0, 131, null, '#b3986359')
  for (let i = 0; i < 3; i++) {
    const a = PI / 2 + i * TAU / 3
    disk(c, ...at(a, 99), 41, '#0007', '#58574c', 1.5)
    screw(c, ...at(a + PI / 3, 130), 6.4, a + 0.4)
  }
  lettering(c, 'C H R O N I C L E', 0, 221, 12.5, '#d7d2bd', 600, 'Arial, sans-serif')
  round(c, -93, 240, 186, 69, 9, steel, '#090d0b', 3)
  round(c, -89, 244, 178, 61, 6, '#090e0d', '#242925', 2)
  lettering(c, t.unitName.split('').join(' '), 0, 333, 13.5, '#9ca299', 500)
  const reserve = PI / 6 - 0.12
  band(c, 391, 1.5, PI / 2 - reserve, PI / 2 - 0.092, '#aaa78b88')
  band(c, 391, 1.5, PI / 2 + 0.092, PI / 2 + reserve, '#aaa78b88')
  for (const a of [1.32, 1.82]) screw(c, ...at(a, 390), 8, a + 0.8)
  for (const x of [-14, 0, 14])
    path(c, [[x - 5, 397], [x, 384], [x + 5, 397]], null, '#e7daa8', 3.1)
}

function inserts(c, t, selected, colors) {
  const brass = bevel(c, true)
  const satin = stops(c.createLinearGradient(-230, -220, 260, 210),
    ['#ceb27c', '#ecdaab', '#ac8b59', '#e7cc88', '#b49563'])
  const failed = linear(c, -125, -335, 195, 205, '#ba391d', '#fb724a', '#d03c1f', '#9c301d')
  const muted = bevel(c)
  for (const row of t.rows) {
    const { radius: r, width: w, status, id } = row
    const a = theta(t, row.start), b = theta(t, row.end), len = (b - a) * r
    const isFailure = status === 'failed', pinned = selected === id
    const tint = colors[status]
    const metal = tint ? linear(c, -230, -220, 260, 210, ...tint.stops) :
      isFailure ? failed : status === 'cancelled' ? muted : satin
    band(c, r, w + 1, a, b, '#060a09')
    band(c, r, w - 1, a, b, tint ? metal : isFailure ? '#f59971' : status === 'cancelled' ? muted : brass)
    band(c, r, w - 5, a, b, metal)
    band(c, r - w / 2 + 3, 1.5, a, b, '#0000004a')
    band(c, r + w / 2 - 2.7, 1, a, b, '#fffae67a')
    if (len > 4) {
      for (const angle of [a, b])
        path(c, [at(angle, r - w / 2), at(angle, r + w / 2)], null, '#efe8cd', 1.45)
    }
    if (pinned) {
      band(c, r + w / 2 + 2.15, 2.5, a, b, '#f4f4e3')
      band(c, r - w / 2 - 2.15, 2.5, a, b, '#f4f4e3')
      const a0 = ZERO - 25 / r
      disk(c, ...at(a0, r), 12, '#ecead8')
      lettering(c, two(row.index + 1), ...at(a0, r), 16, '#161b19')
    }
    if (len > 48) {
      for (const angle of [a + 11 / r, b - 11 / r])
        screw(c, ...at(angle, r), 3.2, angle, false)
    }
    if (len > (status === 'ok' ? 80 : 132)) {
      const [x, y] = at((a + b) / 2, r)
      lettering(c, two(row.index + 1), x, y, Math.min(18, w - 1), tint?.ink ?? (isFailure ? '#fff1db' : '#31281c'), 700)
    }
    // A pin records a short or zero-length event without changing its duration.
    if (isFailure || status === 'cancelled' || len < 14) {
      const [x, y] = at(len > 48 ? b - 25 / r : len > 25 ? (a + b) / 2 : b, r)
      disk(c, x, y, 9.2, isFailure ? '#a52e18' : '#26302a', '#f4ebce', 1.5)
      const mark = (p, q) => path(c, [[x - 4, y - p], [x + 4, y - q]], null, '#fff3de', 2.2)
      if (isFailure) { mark(-4, 4); mark(4, -4) }
      else if (status === 'cancelled') mark(0, 0)
      else disk(c, x, y, 3.3, '#dabb7d')
    }
  }
}

function gear(c, n, radius, spokes) {
  const part = TAU / n, tooth = 3.65
  const brass = linear(c, -radius, -radius, radius, radius, '#8e612e', '#e5c27d', '#fff1c7', '#b58746', '#edcc8c')
  begin(c)
  for (let i = 0; i < n; i++) {
    for (const [offset, sign] of [[-0.5,-1],[-0.31,-1],[-0.165,1],[0.165,1],[0.31,-1]]) {
      const [x, y] = at((i + offset) * part, radius + sign * tooth)
      if (!i && offset === -0.5) c.moveTo(x, y)
      else c.lineTo(x, y)
    }
  }
  c.closePath()
  const inner = radius * 0.33, outer = radius - 10
  for (let i = 0; i < spokes; i++) {
    const a = i * TAU / spokes, b = (i + 1) * TAU / spokes
    c.moveTo(...at(a + 0.18, inner))
    c.arc(0, 0, inner, a + 0.18, b - 0.18)
    c.arc(0, 0, outer, b - 0.072, a + 0.072, true)
    c.closePath()
  }
  c.fillStyle = brass; c.fill('evenodd'); c.strokeStyle = '#7d5127'; c.lineWidth = 0.95; c.stroke()
  disk(c, 0, 0, radius - 6, null, '#ffeabead', 1.1)
  disk(c, 0, 0, inner - 1, null, '#714924', 1.4)
  disk(c, 0, 0, outer - 1.25, null, '#8e612d8c', 0.7)
}
function movement(c, angle, wheels) {
  for (let i = 0; i < 3; i++) {
    const phi = PI / 2 + i * TAU / 3
    c.save(); c.translate(...at(phi, 99))
    c.save()
    // 18-tooth pinion meshed with the 36-tooth center wheel.
    c.rotate(3 * phi + PI - 2 * angle - PI / 18)
    c.drawImage(wheels[1], -39, -39, 78, 78)
    c.restore()
    disk(c, 0, 0, 10.5, '#46493b', '#e5cb8e', 1.5)
    screw(c, 0, 0, 7, phi, false)
    c.restore()
  }
  c.save(); c.rotate(angle)
  c.drawImage(wheels[0], -72, -72, 144, 144)
  c.restore()
}

function register(c, t, time) {
  const v = time / t.unit, max = t.duration / t.unit
  const places = max < 10 ? 2 : max < 100 ? 1 : 0
  const digits = max.toFixed(places).length
  const label = digits > 6 || max < .01 ? v.toExponential(1) : v.toFixed(places).padStart(digits, '0')
  const width = Math.min(34, 161 / label.length)
  const total = (label.length - 1) * width
  for (let i = 0; i < label.length; i++) {
    const x = i * width - total / 2
    round(c, x - width / 2 + 1, 249, width - 2, 51, 2, linear(c, 0, 249, 0, 300, '#181d1b', '#38413b', '#151b18'))
    lettering(c, label[i], x, 276, Math.min(42, width * 1.38), '#f2efdc', 500)
  }
  path(c, [[-85, 275], [85, 275]], null, '#0005', 1.5)
}

function deadline(c, t, budget, tint) {
  const edge = tint?.ink ?? '#174640'
  const finish = tint?.stops ?? ['#e3ffff', '#9fd5c9', '#64a99d', '#badbd0']
  const angle = theta(t, budget), end = theta(t, t.duration)
  band(c, 423, 4, Math.min(angle, end), Math.max(angle, end), angle < end ? '#ed805c' : '#96cec6')
  c.save(); c.rotate(angle)
  cast(c, 5, 4)
  path(c, [[397, 0], [420, -14], [446, -14], [452, -9], [452, 9], [446, 14], [420, 14]],
    linear(c, 0, -14, 0, 14, ...finish), '#0d2722', 2)
  clearShadow(c)
  for (const x of [431, 436, 441, 446])
    path(c, [[x, -8], [x, 8]], null, edge, 2)
  path(c, [[404, 0], [424, 0]], null, edge, 2.5)
  c.restore()
}

// A damped step in trace time. The indicator tip always stays at the exact
// sample position. Only the hinged follower behind it overshoots.
function rise(ms) {
  if (ms <= 0) return 0
  if (ms > 320) return 1
  const x = ms * 0.029
  return 1 - Math.exp(-x) * (Math.cos(x * 1.17) + Math.sin(x * 1.17) / 1.17)
}
function bridge(c, t, time, animated) {
  c.save(); c.rotate(theta(t, time))
  const steel = linear(c, 0, -7, 0, 30, '#73807c', '#fffff4', '#b7c3be', '#687671', '#d2d7cd', '#66716c')
  const gold = linear(c, 0, -8, 0, 11, '#7b542c', '#ffe4a3', '#dbb270', '#876133')
  cast(c, 9, 6, 0.72)
  path(c, [[-128, -15], [-79, -10], [-65, -5], [0, -5], [146, -3],
    [163, 2], [164, 23], [359, 16], [376, 1], [391, 0], [368, 26], [146, 34],
    [129, 10], [0, 6], [-65, 5], [-80, 10], [-128, 15]],
    steel, '#181d1b', 1.7)
  clearShadow(c)
  path(c, [[167, 28], [366, 21]], null, '#354039', 3)
  path(c, [[31, 0], [146, 2]], null, '#74572f', 3)
  round(c, -128, -11, 42, 22, 6, gold, '#573f26', 1.6)
  screw(c, -112, 0, 7, 0.5, false)
  screw(c, 151, 15, 7.5, -0.8)
  screw(c, 367, 16, 5, 0.6)
  for (const row of t.rows) {
    const x = row.radius, active = statusAt(row, time) === 'running'
    const push = animated ? rise(time - row.start) - rise(time - row.end) : +active
    const failed = row.status === 'failed' && time >= row.end
    const y = 28 - (x - 162) * 0.034
    c.save(); c.translate(x - 7, y)
    c.rotate(-0.02 + push * 0.47)
    path(c, [[-5, 1], [-4, -y + 3], [3, -y - 4], [8, -y - 1], [5, 2]],
      failed ? '#cd492b' : gold, '#261d12', 1.5)
    disk(c, 0, 0, 4.7, '#c6cec5', '#414d48', 1.5)
    disk(c, 0, 0, 1.8, '#323d39')
    c.restore()
    disk(c, x, 0, 5.2, active ? '#f5e5bb' : '#272e2a', '#f0d998', 1.2)
  }
  path(c, [[118, -1.5], [382, -1.5], [401, 0], [382, 1.5], [118, 1.5]], '#f4e9c2', '#1d241e', 0.8)
  path(c, [[372, -6.5], [407, 0], [372, 6.5]], '#e6b869', '#3d3021', 1.2)
  disk(c, 0, 0, 26, steel, '#181916', 2)
  disk(c, 0, 0, 21, gold, '#f5e2a9')
  disk(c, 0, 0, 16, '#323530', '#594228', 1.5)
  screw(c, 0, 0, 11, 0.69)
  c.restore()
}

/**
 * Mount a single responsive square in a width-constrained host. No autoplay.
 * Returns null if a document or Canvas 2D context is unavailable.
 */
export function createChronicle(host, options = {}) {
  const doc = host?.ownerDocument, win = doc?.defaultView
  if (!win) return null
  let trace = compileTrace(options.items)
  let time = clamp(num(options.time ?? 0, 'time'), 0, trace.duration)
  let budget = clamp(num(options.budget ?? trace.duration, 'budget'), 0, trace.limit)
  let selected = options.selected ?? null, rate = options.rate ?? 1
  const verifyId = id => {
    if (id !== null && !trace.rows.some(row => row.id === id)) throw new RangeError('Unknown task')
  }
  verifyId(selected)
  if (!rates.includes(rate)) throw new RangeError('Unsupported rate')
  const colors = palette(options.colors)
  const canvas = doc.createElement('canvas'), c = canvas.getContext('2d')
  if (!c) return null
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  canvas.style.cssText = 'display:block;width:100%;height:auto;aspect-ratio:1;touch-action:pan-y pinch-zoom;cursor:grab;border-radius:50%'
  canvas.tabIndex = 0
  canvas.setAttribute('role', 'slider')
  canvas.setAttribute('aria-label', options.label || 'Trace position')
  canvas.setAttribute('aria-description', 'Arrows move between events. Shift adjusts the deadline. Space plays or pauses. Number keys select tasks. Escape clears selection.')
  canvas.setAttribute('aria-valuemin', '0')
  let base, wheels, frame = null, timer = null, startedAt = null, origin = 0, last = -Infinity
  let playing = false, disposed = false, dragging = null, visible = !win.IntersectionObserver, size = 0
  const state = () => Object.freeze({ trace, time, budget, selected, rate, playing })
  const ready = () => visible && !doc.hidden && size > 0 && !disposed
  const now = () => win.performance.now()

  function draw() {
    if (!ready()) return
    if (!wheels || size !== canvas.width) {
      canvas.width = canvas.height = size
      wheels = [0, 1].map(i => {
        const [image, context] = sheet(doc, size, i ? 78 : 144)
        gear(context, i ? 18 : 36, i ? 33 : 66, i ? 4 : 6)
        return image
      })
      base = null
    }
    if (!base) {
      const [image, fixed] = sheet(doc, size)
      dial(fixed, trace)
      inserts(fixed, trace, selected, colors)
      base = image
    }
    c.setTransform(size / 1000, 0, 0, size / 1000, size / 2, size / 2)
    c.clearRect(-500, -500, 1000, 1000)
    c.drawImage(base, -500, -500, 1000, 1000)
    movement(c, theta(trace, time), wheels)
    register(c, trace, time)
    bridge(c, trace, time, playing && !motion.matches)
    deadline(c, trace, budget, colors.budget)
  }
  function publish() {
    const row = trace.rows.find(r => r.id === selected)
    let text = durationText(time) + ' of ' + durationText(trace.duration) + '. Deadline ' + durationText(budget)
    if (row) text += '. ' + row.name + ', ' + statusAt(row, time) + '. Recorded outcome ' + codes[row.status]
    canvas.setAttribute('aria-valuemax', String(trace.duration))
    canvas.setAttribute('aria-valuenow', String(time))
    canvas.setAttribute('aria-valuetext', text)
    draw()
    options.onChange?.(state())
  }

  // Suspend at the last displayed instant. Never charge time spent in a hidden tab.
  function suspend() {
    if (frame !== null) win.cancelAnimationFrame(frame)
    if (timer !== null) win.clearTimeout(timer)
    frame = timer = startedAt = null
    last = -Infinity
  }
  function schedule() {
    if (!ready() || !playing || frame !== null || timer !== null) return
    if (startedAt === null) { origin = time; startedAt = now() }
    if (motion.matches) timer = win.setTimeout(tick, Math.min(200, (trace.duration - time) / rate))
    else frame = win.requestAnimationFrame(tick)
  }
  function advance(at = now()) {
    if (startedAt === null) return
    time = Math.min(trace.duration, origin + Math.max(0, at - startedAt) * rate)
    if (time >= trace.duration) { playing = false; suspend() }
  }
  function tick() {
    frame = timer = null
    if (!playing || !ready()) { suspend(); return }
    const at = now()
    if (at - last >= 15 || at >= startedAt + (trace.duration - origin) / rate) {
      last = at
      advance(at)
      publish()
    }
    schedule()
  }
  function resize() {
    if (disposed) return
    const width = canvas.getBoundingClientRect().width
    size = width > 0 ? clamp(Math.ceil(width * Math.max(1.65, win.devicePixelRatio || 1)), 480, 1400) : 0
    if (!ready()) { suspend(); release(); return }
    draw()
    schedule()
  }
  function play() {
    if (playing || disposed) return
    if (time >= trace.duration) time = 0
    playing = true
    schedule()
    publish()
  }
  function pause() {
    if (!playing || disposed) return
    advance()
    playing = false
    suspend()
    publish()
  }
  function seek(ms) {
    if (disposed) return
    time = clamp(num(ms, 'time'), 0, trace.duration)
    playing = false
    suspend()
    publish()
  }
  function select(id, jumpToEnd = false) {
    if (disposed) return
    verifyId(id)
    if (selected !== id) { selected = id; base = null }
    if (jumpToEnd && id !== null) seek(trace.rows.find(row => row.id === id).end)
    else publish()
  }
  function setRate(value) {
    if (disposed) return
    if (!rates.includes(value)) throw new RangeError('Supported rates: ' + rates.join(', '))
    advance()
    suspend()
    rate = value
    schedule()
    publish()
  }
  function setBudget(ms) {
    if (disposed) return
    budget = clamp(num(ms, 'budget'), 0, trace.limit)
    publish()
  }
  function setItems(items) {
    if (disposed) return
    const replacement = compileTrace(items)
    release()
    selected = base = null
    trace = replacement
    budget = trace.duration
    seek(0)
  }
  function step(direction) {
    if (disposed) return
    if (direction !== 1 && direction !== -1) throw new RangeError('Step by one event in either direction')
    const forward = direction > 0
    const events = forward ? trace.events : [...trace.events].reverse()
    seek(events.find(t => forward ? t > time : t < time) ?? (forward ? trace.duration : 0))
  }
  function nearest(e) {
    const b = canvas.getBoundingClientRect()
    const x = (e.clientX - b.left) / b.width * 1000 - 500
    const y = (e.clientY - b.top) / b.height * 1000 - 500
    const r = Math.hypot(x, y)
    let angle = (Math.atan2(y, x) - ZERO + TAU) % TAU
    if (dragging) {
      // Unwrap across the lower gap. Dragging past the stop cannot rewind the run.
      if (angle - dragging.angle > PI) angle -= TAU
      if (angle - dragging.angle < -PI) angle += TAU
    } else if (angle > (TAU + SWEEP) / 2) angle -= TAU
    return { r, angle, value: clamp(angle / SWEEP, 0, 1) * trace.limit }
  }
  function drag(e) {
    if (!dragging || dragging.id !== e.pointerId) return
    // Wait for a tap or horizontal intent. A vertical swipe belongs to the page.
    if (dragging.pending && e.type === 'pointermove' && Math.abs(e.clientX - dragging.x) <
      Math.max(4, Math.abs(e.clientY - dragging.y))) return
    const { r, angle, value } = nearest(e)
    if (r < 90) return
    if (dragging.pending) {
      dragging.pending = false
      canvas.focus({ preventScroll: true })
      if (dragging.hit && selected !== dragging.hit.id) { selected = dragging.hit.id; base = null }
    }
    dragging.angle = clamp(angle, 0, SWEEP)
    if (dragging.budget) {
      const q = trace.step / 20
      const next = Math.round(value / q) * q
      setBudget(Math.abs(value - trace.duration) < q / 2 ? trace.duration : +next.toPrecision(14))
    } else seek(value)
  }
  function down(e) {
    if (!e.isPrimary || e.button !== 0 || dragging || !ready()) return
    const { r, angle, value } = nearest(e)
    if (r > 476 || r < 100 || angle < -0.07 || angle > SWEEP + 0.07) return
    const adjusting = r > 407 || (r >= 380 && Math.abs(angle - SWEEP * (budget / trace.limit)) < 0.09)
    const hit = !adjusting && trace.rows.find(row => {
      const margin = trace.limit * (7 / (row.radius * SWEEP))
      return Math.abs(r - row.radius) <= row.width * 0.64 && value >= row.start - margin && value <= row.end + margin
    })
    canvas.setPointerCapture(e.pointerId)
    canvas.style.cursor = 'grabbing'
    dragging = { id: e.pointerId, angle, budget: adjusting, hit, pending: true, x: e.clientX, y: e.clientY }
    if (e.pointerType !== 'touch') drag(e)
  }
  function release(e) {
    if (!dragging || (e && dragging.id !== e.pointerId)) return
    const id = dragging.id
    dragging = null
    canvas.style.cursor = 'grab'
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id)
  }
  function key(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const direction = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 :
      e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0
    if (direction && e.shiftKey) {
      const q = trace.step / 20
      const next = +((Math.floor(direction * budget / q + 1e-9) + 1) * direction * q).toPrecision(14)
      const crosses = direction * (trace.duration - budget) > 0 && direction * (next - trace.duration) >= 0
      setBudget(crosses ? trace.duration : next)
    } else if (direction) step(direction)
    else if (e.key === 'Home') e.shiftKey ? setBudget(0) : seek(0)
    else if (e.key === 'End') e.shiftKey ? setBudget(trace.limit) : seek(trace.duration)
    else if (e.key === ' ') { if (!e.repeat) playing ? pause() : play() }
    else if (e.key === 'Escape' && selected !== null) select(null)
    else if (/^[1-8]$/.test(e.key) && trace.rows[+e.key - 1]) select(trace.rows[+e.key - 1].id, true)
    else return
    e.preventDefault()
  }
  const input = { pointerdown: down, pointermove: drag, pointercancel: release,
    pointerup(e) { if (dragging?.pending) drag(e); release(e) }, lostpointercapture: release, keydown: key }
  const changed = () => { suspend(); resize() }
  const observer = win.ResizeObserver && new win.ResizeObserver(resize)
  const view = win.IntersectionObserver && new win.IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    resize()
  })
  function destroy() {
    if (disposed) return
    disposed = true
    playing = false
    release()
    suspend()
    observer?.disconnect()
    view?.disconnect()
    doc.removeEventListener('visibilitychange', resize)
    motion.removeEventListener('change', changed)
    win.removeEventListener('resize', resize)
    for (const [name, fn] of Object.entries(input)) canvas.removeEventListener(name, fn)
    canvas.remove()
    base = wheels = null
  }
  host.append(canvas)
  try {
    for (const [name, fn] of Object.entries(input)) canvas.addEventListener(name, fn)
    doc.addEventListener('visibilitychange', resize)
    motion.addEventListener('change', changed)
    win.addEventListener('resize', resize)
    observer?.observe(canvas)
    view?.observe(canvas)
    publish()
    if (visible) resize()
  } catch (error) {
    destroy()
    throw error
  }
  return Object.freeze({
    canvas, get state() { return state() },
    play, pause, seek, step, select, setBudget, setItems, setRate, destroy
  })
}
