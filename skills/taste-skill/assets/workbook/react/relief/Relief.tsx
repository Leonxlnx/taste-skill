'use client'

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import './relief.css'

/** Distances follow the trail on the ground. Heights use the same local datum. */
export type ReliefSelection = Readonly<{
  id: string
  name: string
  distanceKm: number
  elevationM: number
}>

export type ReliefProps = {
  onSelect?: (stop: ReliefSelection) => void
}

type Point = { x: number; y: number }
type Size = { width: number; height: number }
type Survey = Readonly<{ east: number; south: number }>
type Sample = Survey & Omit<ReliefSelection, 'name'> & { name?: string }
type Projected = Sample & { map: Point }

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => t * t * (3 - 2 * t)
const metres = (n: number) => Math.round(n).toLocaleString('en-US') + ' m'
const km = (n: number) => (n === 0 ? '0' : n.toFixed(1)) + ' km'

// An invented survey, sampled every kilometre. Columns run east from −4 km
// and rows run south from −8 km. All heights, including lake levels, are metres.
const W = 19
const heights = new Float32Array([
  2260,2470,2750,2470,2350,2210,2580,2720,3090,2840,2370,1850,1720,1920,2250,2660,2970,3120,2620,
  2090,2460,2510,2230,2160,2450,2420,2390,2640,2700,2540,2040,1630,1940,2410,2920,3190,2660,2370,
  2010,2090,2320,2110,2530,2660,2210,1940,2120,2590,2930,2450,1800,1990,2130,2600,2810,2320,2100,
  2240,2070,2020,2410,2780,3010,2680,2140,2260,2700,3150,2830,2280,1840,2120,2490,2890,2760,2450,
  2290,2580,2360,2240,2490,2790,2390,1980,2290,3050,3320,2970,2260,1880,2220,2450,2890,3180,2750,
  2570,2990,2170,1750,2130,2300,1860,1950,2180,2740,3110,3250,2750,2110,2210,2720,2810,2770,2450,
  2920,2450,1870,1630,1590,1850,1820,1870,2080,2300,2540,2820,3040,2420,2290,2770,2580,2100,2310,
  2460,2060,1680,1430,1440,1590,1740,1820,1970,2140,2330,2600,2770,2930,2720,2310,2190,1980,1750,
  1910,1530,1390,1360,1390,1540,1640,1720,1950,2130,2290,2450,2670,2850,3080,2510,2070,1770,1620,
  1690,1530,1420,1420,1540,1660,1700,1940,2210,2360,2250,2470,2600,2440,2600,2220,1770,1580,1810,
  1910,1830,1680,1810,1970,2190,2260,2570,2780,2570,2040,1960,2120,2220,2830,2410,1990,1790,2220,
  2010,2360,2560,2370,2340,2520,2650,3250,2900,2530,1920,1580,1850,2430,2910,3160,2720,2210,2610,
  2510,2750,2960,2530,2190,2360,2820,3090,2840,2290,1930,1620,2060,2510,2820,2930,2440,2680,3010,
  2640,2540,2260,2010,1920,2410,2860,2640,2170,2000,1810,1980,2230,2740,3020,2530,2140,2260,2830,
  2220,2140,1970,2080,2110,2470,2630,2220,1900,1740,1930,2350,2940,3250,2640,2110,1850,1920,2470,
  2100,2270,2540,2660,2250,2130,2060,1920,1760,1830,2160,2830,3150,2840,2170,1860,1670,1820,2010,
  2460,2650,2890,2510,2140,2040,1960,1740,1620,1750,2040,2630,2780,2320,1910,1730,1590,1930,2340,
])

// Keep the shorter elevation diagonal in each quadrangle. This preserves
// the crests and folds of the survey instead of rounding every summit.
function mesh(east: number, south: number) {
  const x = Math.max(0, Math.min(W - 1.001, east + 4))
  const y = Math.max(0, Math.min(heights.length / W - 1.001, south + 8))
  const i = Math.floor(y) * W + Math.floor(x)
  const u = x % 1, v = y % 1
  const a = heights[i], b = heights[i + 1], c = heights[i + W], d = heights[i + W + 1]
  if (Math.abs(a - d) < Math.abs(b - c)) {
    return u > v ? a + u * (b - a) + v * (d - b) : a + v * (c - a) + u * (d - c)
  }
  return u + v < 1 ? a + u * (b - a) + v * (c - a) : d + (1 - u) * (c - d) + (1 - v) * (b - d)
}

const lattice = new Float32Array(65536)
for (let i = 0, seed = 12631; i < lattice.length; i++) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  lattice[i] = seed / 2147483648 - 1
}

function noise(x: number, y: number) {
  const ix = Math.floor(x), iy = Math.floor(y)
  const u = smooth(x - ix), v = smooth(y - iy)
  const a = (iy & 255) << 8, b = ((iy + 1) & 255) << 8
  const left = ix & 255, right = (ix + 1) & 255
  return lerp(lerp(lattice[a + left], lattice[a + right], u),
    lerp(lattice[b + left], lattice[b + right], u), v)
}

// The trail and raster query this exact function. Smaller folds follow the
// main ridge field. The optional buffer holds water depth for the print layer.
function elevation(east: number, south: number, water?: Uint8Array, cell = 0) {
  const a = noise(east * 0.81 + 11, south * 0.81 + 7)
  const b = noise(south * 0.87 - 15, east * 0.87 + 45)
  const c = noise(east * 2.8 + a, south * 2.8 + b)
  const d = noise(south * 3.3 - b, east * 3.3 + a + 23)
  const x = east + 0.31 * a + 0.11 * d
  const y = south + 0.31 * b + 0.11 * c
  const base = mesh(x, y)
  const rock = clamp((base - 1520) / 1150)
  const rough = 0.14 + rock * (0.40 + 0.46 * clamp(Math.abs(south) - 0.6))
  const r = noise(x * 1.7 + 7, y * 1.7 + 21)
  const s = noise((x + y) * 3.1, (x - y) * 3.1)
  const t = noise(10 * x + s, 10 * y + r)
  const u = noise(23 * east + t, 23 * south + s)
  const folds = 230 * (0.34 - Math.abs(r)) + 108 * (0.34 - Math.abs(s)) +
    46 * (0.34 - Math.abs(t)) + 17 * (0.34 - Math.abs(u))
  let h = base + rough * folds

  // The summit has three narrow arêtes. Their common apex is a survey point.
  if (east > 8 && east < 12 && Math.abs(south) < 2) {
    const dx = east - 10
    const ridge = Math.min(
      405 * Math.abs(dx) + 890 * Math.abs(south - dx * 0.25),
      445 * Math.abs(south) + 810 * Math.abs(dx + south * 0.62),
      525 * Math.abs(dx) + 670 * Math.abs(south + dx * 0.77),
    )
    const crown = 3264 - ridge + 0.4 * folds * clamp(ridge / 170)
    const falloff = smooth(clamp((2 - Math.hypot(dx, south)) / 0.65))
    h = lerp(h, Math.max(h, crown), falloff)
  }

  if (east < 1.6 || (east > 3.8 && east < 6.6 && south < 0)) {
    const low = east < 1.6
    const dx = (east + 0.085 * d + 0.035 * t - (low ? -0.84 : 5.13)) / (low ? 0.91 : 0.67)
    const dy = (south + 0.09 * c + 0.033 * u - (low ? -0.91 : -1.32)) / (low ? 1.32 : 0.55)
    const basin = dx * dx + dy * dy
    const level = low ? 1358 : 2087
    if (basin < 1) {
      if (water) water[cell] = 1 + 254 * (1 - basin)
      return level
    }
    if (basin < 2.6) h = lerp(level + (basin - 1) * 110, h, smooth((basin - 1) / 1.6))
  }
  return h
}

// A single path in survey space. Names belong to samples, never screen pixels.
const bends: readonly (readonly [number, number, string?])[] = [
  [0, 0, 'Lake Pier'], [0.24, 0.08], [0.48, 0.07], [0.66, -0.13],
  [0.74, -0.45], [1.01, -0.53], [1.12, -0.28], [1.02, -0.10], [1.25, -0.11],
  [1.46, 0.17], [1.66, 0.08], [1.85, 0.56], [2.12, 0.64], [2.45, 0.31, 'Pine Hut'],
  [2.65, 0.18], [2.49, -0.10], [2.63, -0.31], [2.92, -0.27], [3.05, -0.56],
  [2.92, -0.82], [3.13, -1.03], [3.54, -1.17], [3.72, -1.04], [3.96, -1.18],
  [4.23, -0.88], [4.17, -0.55], [4.53, -0.49], [4.68, -0.68], [4.93, -0.50, 'Glass Tarn'],
  [5.02, -0.18], [5.27, -0.23], [5.49, 0.05], [5.62, 0.65], [5.89, 0.84],
  [6.11, 0.96], [6.48, 0.82], [6.72, 0.89], [6.87, 1.22], [6.96, 0.97],
  [7.28, 1.05], [7.49, 0.56, 'High Col'], [7.68, 0.64], [7.85, 0.49],
  [7.74, 0.22], [7.98, 0.11], [8.14, -0.07], [8.13, -0.29], [8.40, -0.37],
  [8.49, -0.61], [8.69, -0.47], [9, -0.64], [9.18, -0.44], [9.15, -0.13],
  [9.39, -0.27], [9.68, -0.04], [10, 0, 'Summit'],
]

function surveyTrail() {
  const samples: Sample[] = []
  const stops: number[] = []
  let distanceKm = 0
  for (let i = 0; i < bends.length; i++) {
    const [east, south, name] = bends[i]
    const prev = bends[Math.max(i - 1, 0)]
    const next = bends[Math.min(i + 1, bends.length - 1)]
    const after = bends[Math.min(i + 2, bends.length - 1)]
    const count = Math.max(1, Math.ceil(Math.hypot(next[0] - east, next[1] - south) * 24))
    if (name) stops.push(samples.length)
    for (let j = 0; j < count; j++) {
      const t = j / count
      const axis = (k: 0 | 1) => {
        const from = bends[i][k], to = next[k]
        return lerp(from, to, smooth(t)) +
          0.5 * t * (1 - t) * ((1 - t) * (to - prev[k]) - t * (after[k] - from))
      }
      const x = axis(0), y = axis(1)
      const last = samples[samples.length - 1]
      if (last) distanceKm += Math.hypot(x - last.east, y - last.south)
      const sample: Sample = {
        id: 'veyra-' + i + '-' + j, east: x, south: y, distanceKm, elevationM: elevation(x, y),
      }
      if (name && j === 0) sample.name = name
      samples.push(sample)
    }
  }
  // Locate the greatest rise over one kilometre. Use the same endpoints for
  // the transverse marks in both views, including halfway through the lift.
  let from = 0, to = 0, gain = 0, fraction = 0
  for (let i = 0, j = 0; i < samples.length; i++) {
    while (j < samples.length && samples[j].distanceKm < samples[i].distanceKm + 1) j++
    if (j === samples.length) break
    const a = samples[j - 1], b = samples[j]
    const k = (samples[i].distanceKm + 1 - a.distanceKm) / (b.distanceKm - a.distanceKm)
    const rise = lerp(a.elevationM, b.elevationM, k) - samples[i].elevationM
    if (rise > gain) {
      from = i
      to = j
      gain = rise
      fraction = k
    }
  }
  return { samples, stops, from, to, gain, fraction }
}

const trail = surveyTrail()
const landmarks = trail.stops.map(i => {
  const sample = trail.samples[i]
  return { ...sample, name: sample.name! }
})
const start = landmarks[0], summit = landmarks[landmarks.length - 1]
const low = Math.min(...trail.samples.map(p => p.elevationM))
const high = Math.max(...trail.samples.map(p => p.elevationM))
const initial = 2

// The two basis vectors have equal length. Rotating the survey on a tall
// screen keeps the lakes, slopes, scale bar and north arrow in agreement.
function project(size: Size, short: boolean) {
  const { width, height } = size
  const phone = width < 670
  const x0 = Math.max(40, width * (phone ? 0.121 : 0.113))
  const y0 = height * (short ? 0.81 : phone ? 0.69 : 0.733)
  const top = height * (short ? 0.39 : phone ? 0.232 : 0.265)
  const dx = width - 2 * x0, dy = Math.min(y0 - top, dx * 1.55)
  const pxPerKm = Math.hypot(dx, dy) / 10
  const mapPoint = (sample: Survey): Point => ({
    x: x0 + (dx * sample.east + dy * sample.south) / 10,
    y: y0 + (dx * sample.south - dy * sample.east) / 10,
  })
  const samples: Projected[] = trail.samples.map(p => ({ ...p, map: mapPoint(p) }))
  return { ...size, phone, x0, y0, dx, dy, top, pxPerKm, samples, mapPoint }
}

type Projection = ReturnType<typeof project>

// Altitude inks below the snow line, from spruce to grey scree.
const inks = [
  [1200, 97, 143, 132], [1510, 114, 156, 139], [1780, 157, 181, 149],
  [2050, 194, 198, 169], [2250, 189, 189, 172], [2470, 148, 162, 166],
  [2690, 136, 152, 166], [3500, 175, 186, 197],
]

function paintTerrain(canvas: HTMLCanvasElement, view: Projection) {
  const { width, height, x0, y0, dx, dy, pxPerKm } = view
  const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1700000 / (width * height)))
  const w = Math.round(width * scale), h = Math.round(height * scale)
  const key = [w, h, x0, y0, dx, dy].join(',')
  if (canvas.dataset.surface === key) return
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) return
  canvas.width = w
  canvas.height = h
  const image = ctx.createImageData(w, h)
  const pixels = image.data
  const stride = w + 2
  const field = new Float32Array(stride * (h + 2))
  const water = new Uint8Array(field.length)
  const inv = 10 / (dx * dx + dy * dy)
  const step = 1000 / (pxPerKm * scale)
  for (let row = -1; row <= h; row++) {
    const y = (row + 0.5) / scale - y0
    const offset = (row + 1) * stride + 1
    for (let col = -1; col <= w; col++) {
      const x = (col + 0.5) / scale - x0
      const index = offset + col
      field[index] = elevation((x * dx - y * dy) * inv, (x * dy + y * dx) * inv, water, index)
    }
  }

  // Sweep from the upper left. horizon[col - 1] still belongs to the last
  // row, so one line of memory suffices for shadows cast across a valley.
  const horizon = new Float32Array(w + 1)
  let seed = 254
  for (let row = 0; row < h; row++) {
    for (let col = w - 1; col >= 0; col--) {
      const i = (row + 1) * stride + col + 1
      const j = (row * w + col) * 4
      const z = field[i]
      const ray = horizon[col] - 0.86 * step
      horizon[col + 1] = Math.max(ray, z)
      const shadow = clamp((ray - z) / 83)
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const grain = seed / 4294967296 - 0.5
      let red: number, green: number, blue: number
      if (water[i]) {
        const depth = Math.sqrt(water[i] / 255)
        const ripples = noise(col * 0.045, row * 0.53) * 6 + 6 * grain - 31 * shadow
        red = 172 - 142 * depth + ripples
        green = 227 - 86 * depth + ripples
        blue = 215 - 52 * depth + ripples
      } else {
        const gx = (field[i + 1] - field[i - 1]) / (2 * step)
        const gy = (field[i + stride] - field[i - stride]) / (2 * step)
        const slope = Math.sqrt(gx * gx + gy * gy)
        const sun = (0.91 * (gx + gy) + 0.52) / Math.sqrt(1 + 2.31 * slope * slope)
        const edge = (4 * z - field[i - 1] - field[i + 1] - field[i - stride] - field[i + stride]) / step
        const light = 78 * (sun - 0.43) - 52 * shadow + Math.min(14, Math.max(-14, edge * 13))
        const fleck = noise(0.0028 * step * col, 0.0028 * step * row)
        const snow = smooth(clamp((z - 2380 - 165 * slope + 125 * fleck + 28 * grain) / 380))
        const forest = clamp((1930 + fleck * 155 - z) / 310) * clamp(0.63 + fleck + 0.55 * grain)
        let k = 1
        while (k < inks.length - 1 && inks[k][0] < z) k++
        const a = inks[k - 1], b = inks[k]
        const ratio = clamp((z - a[0]) / (b[0] - a[0]))
        const level = Math.round(z / 100)
        const spacing = Math.abs(z - level * 100) / Math.max(0.1, slope * step)
        const major = level % 5 === 0
        const contour = clamp((major ? 0.9 : 0.58) * scale + 0.43 - spacing) * (major ? 0.31 : 0.17)
        const pigment = (1 - contour) * (1 - 0.21 * forest)
        const tooth = grain * (10 + 26 * forest + 7 * slope)
        red = lerp(lerp(a[1], b[1], ratio), 239, snow) * pigment + light * 1.13 + tooth
        green = lerp(lerp(a[2], b[2], ratio), 244, snow) * pigment + light * 0.94 + tooth
        blue = lerp(lerp(a[3], b[3], ratio), 247, snow) * pigment + light * 0.63 + tooth
      }
      pixels[j] = red
      pixels[j + 1] = green
      pixels[j + 2] = blue
      pixels[j + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  canvas.dataset.surface = key
}

type Anchor = Survey & Pick<Sample, 'distanceKm' | 'elevationM'>
type Frame = { amount: number; anchor: Anchor }
type View = 'lift' | 'map' | 'profile'
const between = (a: Point, b: Point, t: number) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) })
const pair = (p: Point) => p.x.toFixed(2) + ',' + p.y.toFixed(2)
const line = (points: Point[]) => 'M' + points.map(pair).join('L')

function layout(view: Projection, frame: Frame, kind: View) {
  const { width, height, phone } = view
  const small = kind === 'profile'
  const t = kind === 'lift' ? frame.amount : Number(small)
  const anchor = frame.anchor
  const pin = view.mapPoint(anchor)
  const margin = small ? Math.max(30, width * 0.075) : phone ? 25 : width * 0.077
  const top = small ? height * 0.165 : phone ? Math.max(148, height * 0.201) : height * 0.222
  const bottom = height * (small ? 0.705 : phone ? 0.702 : 0.755)
  const axis = height * (small ? 0.79 : phone ? 0.742 : 0.795)
  const available = (room: number, span: number) => span > 0 ? room / span : Infinity
  const sx = small ? (width - 2 * margin) / summit.distanceKm : Math.min(
    available(pin.x - margin, anchor.distanceKm),
    available(width - margin - pin.x, summit.distanceKm - anchor.distanceKm),
  )
  const sy = small ? (bottom - top) / (high - low) : Math.min(
    available(pin.y - top, high - anchor.elevationM),
    available(bottom - pin.y, anchor.elevationM - low),
  )
  const yAt = (heightM: number) => small
    ? bottom - (heightM - low) * sy
    : pin.y - (heightM - anchor.elevationM) * sy

  // Both displacements vanish at the pin. The same point stays under the
  // marker at every fraction of the lift, even on a reversed transition.
  const points = view.samples.map(sample => {
    if (t === 0) return sample.map
    if (small) return { x: margin + sample.distanceKm * sx, y: yAt(sample.elevationM) }
    return {
      x: pin.x + lerp(sample.map.x - pin.x, (sample.distanceKm - anchor.distanceKm) * sx, t),
      y: pin.y + lerp(sample.map.y - pin.y, (anchor.elevationM - sample.elevationM) * sy, t),
    }
  })
  const first = points[0], last = points[points.length - 1]
  const path = line(points)
  const area = path + 'L' + last.x + ',' + axis + 'H' + first.x + 'Z'
  const end = between(points[trail.to - 1], points[trail.to], trail.fraction)
  const steep = line(points.slice(trail.from, trail.to)) + 'L' + pair(end)
  return { points, path, area, steep, axis, first, last, yAt, t }
}

const contours = Array.from({ length: Math.floor(high / 100) - Math.floor(low / 100) },
  (_, i) => (Math.floor(low / 100) + i + 1) * 100)

function Section({ view, chart, small }: {
  view: Projection
  chart: ReturnType<typeof layout>
  small: boolean
}) {
  const id = 'veyra-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const { width, height, phone } = view
  const { first, last, axis, area, yAt, points, t } = chart
  const ink = smooth(clamp((t - 0.32) / 0.68))
  const x = first.x, right = last.x
  return (
    <g className="vr-section" opacity={ink}>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1={yAt(high)} y2={axis} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f4f9fa" />
          <stop offset="0.35" stopColor="#9bb6c3" />
          <stop offset="0.72" stopColor="#85a89b" />
          <stop offset="1" stopColor="#537d76" />
        </linearGradient>
        <clipPath id={id + '-cut'}><path d={area} /></clipPath>
      </defs>
      <path d={'M0,0H' + width + 'V' + height + 'H0Z' + area} fillRule="evenodd" fill="#f3f6f3" opacity=".91" />
      <path d={area} fill={'url(#' + id + ')'} opacity={small ? 0.82 : 0.59} />
      <g clipPath={'url(#' + id + '-cut)'}>
        {contours.map(level => (
          <path key={level} d={'M' + x + ',' + yAt(level) + 'H' + right}
            fill="none" stroke="#28454e" opacity={level % 500 === 0 ? 0.34 : 0.14} />
        ))}
      </g>
      {contours.filter(n => n % 500 === 0).map(n => (
        <g key={n}>
          <path d={'M' + x + ',' + yAt(n) + 'H' + right} fill="none" stroke="#294652" strokeDasharray="2 5" opacity=".32" />
          {!phone && <text x={x - 13} y={yAt(n) + 4} textAnchor="end">{metres(n)}</text>}
        </g>
      ))}
      <path d={'M' + x + ',' + axis + 'H' + right} stroke="#254149" opacity=".6" />
      {trail.stops.map(i => (
        <g key={trail.samples[i].id}>
          <path d={'M' + pair(points[i]) + 'V' + (axis + 6)} stroke="#254149" opacity=".65" />
          <text x={points[i].x} y={axis + (small ? 21 : 25)} textAnchor="middle">
            {km(trail.samples[i].distanceKm)}
          </text>
        </g>
      ))}
    </g>
  )
}

function Compass({ view, opacity }: { view: Projection; opacity: number }) {
  const angle = -Math.atan2(view.dy, view.dx) * 180 / Math.PI
  return (
    <div className="vr-compass" aria-hidden="true" style={{ opacity }}>
      <svg viewBox="-45 -45 90 90" fill="none">
        <circle r="28" stroke="currentColor" strokeWidth="0.8" />
        <circle r="24" stroke="currentColor" strokeWidth="3" strokeDasharray=".75 3.02" />
        <g transform={'rotate(' + angle + ')'}>
          <path d="M0 -26 7 11 0 6 -7 11Z" fill="#f5f8f6" stroke="currentColor" strokeWidth="1.4" />
          <path d="M0 -26V6L-7 11Z" fill="currentColor" />
          <text y="-32" fill="currentColor" textAnchor="middle">N</text>
        </g>
      </svg>
      <div className="vr-scale" style={{ width: view.pxPerKm }}>
        <span>0</span><span>1 km</span>
      </div>
    </div>
  )
}

type PullActions = {
  begin: (event: PointerEvent<HTMLButtonElement>, index: number) => void
  move: (event: PointerEvent<HTMLButtonElement>) => void
  end: (event: PointerEvent<HTMLButtonElement>, cancel: boolean) => void
  click: (index: number, detail: number) => void
}

const MAP_LABELS = [[0, 34], [18, 35], [-70, -34], [-34, -34], [0, -34]]
const PHONE_LABELS = [[12, 29], [56, -1], [16, -32], [-56, 1], [-7, -30]]
const SMALL_LABELS = [[8, 27], [10, 28], [-6, -29], [0, 28], [-5, -27]]
const label = (p: ReliefSelection) => p.name + ', ' + km(p.distanceKm) + ' from the start, elevation ' + metres(p.elevationM)

function nextIndex(event: KeyboardEvent, i: number, list = false) {
  if (event.altKey || event.ctrlKey || event.metaKey) return null
  const last = landmarks.length - 1
  switch (event.key) {
    case 'Home': return 0
    case 'End': return last
    case 'ArrowUp': return list ? Math.max(0, i - 1) : Math.min(last, i + 1)
    case 'ArrowRight': return Math.min(last, i + 1)
    case 'ArrowDown': return list ? Math.min(last, i + 1) : Math.max(0, i - 1)
    case 'ArrowLeft': return Math.max(0, i - 1)
    default: return null
  }
}

type StageProps = {
  kind: View
  frame: Frame
  selected: number
  choose: (index: number) => void
  pull?: PullActions
}

function Stage({ kind, frame, selected, choose, pull }: StageProps) {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const [size, setSize] = useState<Size | null>(null)
  useLayoutEffect(() => {
    const element = stage.current!
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = element
      if (!width || !height) return
      setSize(old => old && width === old.width && height === old.height ? old : { width, height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const view = useMemo(() => size && project(size, kind === 'map'), [size, kind])
  useLayoutEffect(() => {
    if (view && canvas.current) paintTerrain(canvas.current, view)
  }, [view])

  const chart = useMemo(() => view && layout(view, frame, kind), [view, frame, kind])
  const small = kind === 'profile'
  const compact = kind === 'map'
  const stopsLabel = small ? 'Elevation profile' : compact ? 'Trail map' : 'Trail landmarks'

  return (
    <div ref={stage} className={'vr-stage vr-' + kind} role="group" aria-label={stopsLabel}>
      {!small && <canvas ref={canvas} aria-hidden="true" />}
      {view && chart && <>
        {!small && <Compass view={view} opacity={1 - chart.t} />}
        <svg className="vr-lines" viewBox={'0 0 ' + view.width + ' ' + view.height} aria-hidden="true">
          {chart.t > 0 && <Section view={view} chart={chart} small={small} />}
          <g strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d={chart.path} className="vr-route-edge" />
            <path d={chart.path} className="vr-route" />
            <path d={line(chart.points.slice(0, trail.stops[selected] + 1))} className="vr-covered" />
          </g>
          <path d={chart.steep} className="vr-grade" />
        </svg>
        {trail.stops.map((sampleIndex, i) => {
          const stop = landmarks[i]
          const p = chart.points[sampleIndex]
          const offsets = compact && view.phone ? SMALL_LABELS : view.phone ? PHONE_LABELS : MAP_LABELS
          const ox = lerp(offsets[i][0], i === 0 ? (view.phone ? 8 : 0) : -12, chart.t)
          const oy = lerp(offsets[i][1], view.phone ? -42 : -49, chart.t)
          const draggable = !!pull && (frame.amount === 0 || selected === i)
          return (
            <button type="button" className="vr-marker" key={stop.id}
              ref={element => { buttons.current[i] = element }}
              style={{ transform: 'translate3d(' + p.x + 'px,' + p.y + 'px,0)' }}
              data-stop={stop.id} data-reached={i <= selected} data-liftable={draggable}
              aria-label={label(stop)} aria-pressed={i === selected}
              aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Home End"
              onClick={event => pull ? pull.click(i, event.detail) : choose(i)}
              onPointerDown={event => pull?.begin(event, i)}
              onPointerMove={pull?.move}
              onPointerUp={event => pull?.end(event, false)}
              onPointerCancel={event => pull?.end(event, true)}
              onLostPointerCapture={event => pull?.end(event, true)}
              onKeyDown={event => {
                const next = nextIndex(event, i)
                if (next === null) return
                event.preventDefault()
                buttons.current[next]?.focus({ preventScroll: true })
                choose(next)
              }}>
              <span className="vr-dot" />
              {!small && <span className="vr-map-name"
                style={{ transform: 'translate(-50%,-50%) translate(' + ox + 'px,' + oy + 'px)' }}>
                {stop.name}
                <span style={{ opacity: smooth(clamp((chart.t - 0.6) / 0.4)) }}>{metres(stop.elevationM)}</span>
              </span>}
            </button>
          )
        })}
      </>}
    </div>
  )
}

const motionQuery = '(prefers-reduced-motion: reduce)'
function listenToMotion(update: () => void) {
  const media = window.matchMedia(motionQuery)
  media.addEventListener('change', update)
  return () => media.removeEventListener('change', update)
}

type Gesture = {
  pointer: number
  button: HTMLButtonElement
  index: number
  prior: number
  origin: number
  anchor: Anchor
  startY: number
  active: boolean
}

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M4 12H20M13 5L20 12 13 19" transform={back ? 'rotate(180 12 12)' : undefined} />
    </svg>
  )
}

function StopList({ selected, choose }: { selected: number; choose: (index: number) => void }) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  return (
    <ol className="vr-stop-list" aria-label="All trail stops">
      {landmarks.map((stop, i) => (
        <li key={stop.id}>
          <button type="button" aria-label={label(stop)} aria-pressed={i === selected} onClick={() => choose(i)}
            ref={element => { buttons.current[i] = element }}
            onKeyDown={event => {
              const next = nextIndex(event, i, true)
              if (next === null) return
              event.preventDefault()
              buttons.current[next]?.focus({ preventScroll: true })
              choose(next)
            }}>
            <strong>{stop.name}</strong><span>{km(stop.distanceKm)}</span><span>{metres(stop.elevationM)}</span>
          </button>
        </li>
      ))}
    </ol>
  )
}

export function Relief({ onSelect }: ReliefProps) {
  const reduced = useSyncExternalStore(listenToMotion, () => window.matchMedia(motionQuery).matches, () => true)
  const [selected, setSelected] = useState(initial)
  const [profile, setProfile] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [frame, setFrame] = useState<Frame>({ amount: 0, anchor: landmarks[initial] })
  const current = useRef(frame)
  const animation = useRef(0)
  const gesture = useRef<Gesture | null>(null)
  const suppressClick = useRef(false)
  const stop = landmarks[selected]
  const showProfile = dragging ? frame.amount >= 0.5 : profile

  function display(next: Frame) {
    current.current = next
    setFrame(next)
  }

  // Only a new lift from the map can change the chart's origin and scales.
  // Keep the same pin when reversing a lift or dragging the profile down.
  function liftAnchor(index: number) {
    const { amount, anchor } = current.current
    return amount === 0 ? landmarks[index] : anchor
  }

  function settle(up: boolean, anchor = current.current.anchor) {
    cancelAnimationFrame(animation.current)
    setProfile(up)
    const from = current.current
    const to = { amount: Number(up), anchor }
    if (reduced || from.amount === to.amount) {
      display(to)
      return
    }
    const duration = Math.max(210, 640 * Math.sqrt(Math.abs(to.amount - from.amount)))
    const startTime = performance.now()
    const draw = (time: number) => {
      const progress = clamp((time - startTime) / duration)
      if (progress === 1) {
        display(to)
        return
      }
      display({ amount: lerp(from.amount, to.amount, smooth(progress)), anchor })
      animation.current = requestAnimationFrame(draw)
    }
    animation.current = requestAnimationFrame(draw)
  }

  useEffect(() => () => cancelAnimationFrame(animation.current), [])
  useEffect(() => {
    if (!reduced) return
    cancelAnimationFrame(animation.current)
    gesture.current = null
    setDragging(false)
    display({ amount: Number(profile), anchor: current.current.anchor })
  }, [reduced, profile])

  function commit(index: number) {
    setSelected(index)
    const { id, name, distanceKm, elevationM } = landmarks[index]
    onSelect?.({ id, name, distanceKm, elevationM })
  }

  function choose(index: number) {
    if (!gesture.current?.active) commit(index)
  }

  function finish(cancel: boolean) {
    const drag = gesture.current
    if (!drag) return
    gesture.current = null
    if (drag.button.hasPointerCapture(drag.pointer)) drag.button.releasePointerCapture(drag.pointer)
    if (!drag.active) return
    suppressClick.current = true
    setDragging(false)
    if (cancel) {
      setSelected(drag.prior)
      settle(profile)
    } else {
      settle(current.current.amount >= 0.5)
      commit(drag.index)
    }
  }

  const pull: PullActions = {
    begin(event, index) {
      suppressClick.current = false
      if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0 ||
          gesture.current || (current.current.amount > 0 && index !== selected)) return
      event.currentTarget.setPointerCapture(event.pointerId)
      gesture.current = {
        pointer: event.pointerId, button: event.currentTarget, index, prior: selected,
        startY: event.clientY, origin: current.current.amount, anchor: liftAnchor(index), active: false,
      }
    },
    move(event) {
      const drag = gesture.current
      if (!drag || drag.pointer !== event.pointerId) return
      const dy = drag.startY - event.clientY
      if (!drag.active) {
        if (Math.abs(dy) < 5 || clamp(drag.origin + dy / 112) === drag.origin) return
        cancelAnimationFrame(animation.current)
        drag.active = true
        setSelected(drag.index)
        setDragging(true)
      }
      display({ amount: clamp(drag.origin + dy / 112), anchor: drag.anchor })
    },
    end(event, cancel) {
      if (event.pointerId === gesture.current?.pointer) finish(cancel)
    },
    click(index, detail) {
      if (!suppressClick.current || !detail) choose(index)
      suppressClick.current = false
    },
  }

  return (
    <section className="vr-relief" aria-label="Mount Veyra trail" data-static={reduced} data-dragging={dragging}
      onKeyDownCapture={event => {
        if (event.key === 'Escape' && gesture.current) {
          event.preventDefault()
          finish(true)
        }
      }}>
      <header className="vr-heading">
        <h2>Mount Veyra</h2>
        <p>{km(summit.distanceKm)} <span>·</span> {metres(summit.elevationM - start.elevationM)} rise <span>·</span> Fictional trail</p>
        <div className="vr-key">
          <svg width="35" height="14" viewBox="0 0 35 14" aria-hidden="true">
            <path d="M1 7H34" stroke="currentColor" strokeWidth="3" />
            <path d="M4 7H34" className="vr-grade" />
          </svg>
          Steepest km gains {metres(trail.gain)}
        </div>
      </header>
      {reduced ? <>
        <Stage kind="map" frame={frame} selected={selected} choose={choose} />
        <Stage kind="profile" frame={frame} selected={selected} choose={choose} />
        <StopList selected={selected} choose={choose} />
      </> : <>
        <Stage kind="lift" frame={frame} selected={selected} choose={choose} pull={pull} />
        <div className="vr-controls">
          <div className="vr-current">
            <button type="button" aria-label="Previous stop" disabled={selected === 0} onClick={() => choose(selected - 1)}>
              <Arrow back />
            </button>
            <output aria-live="polite" aria-atomic="true">
              <strong>{stop.name}</strong>
              <span>{km(stop.distanceKm)} from start <i>·</i> {metres(stop.elevationM)} elevation</span>
            </output>
            <button type="button" aria-label="Next stop" disabled={selected === landmarks.length - 1} onClick={() => choose(selected + 1)}>
              <Arrow />
            </button>
          </div>
          <div className="vr-switch-wrap">
            <div className="vr-switch" role="group" aria-label="Trail view">
              <button type="button" aria-pressed={!showProfile} onClick={() => settle(false)}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2.5 5.5 9 3l6 2.5L21.5 3v15.5L15 21l-6-2.5L2.5 21Z M9 3v15.5M15 5.5V21" />
                </svg>Map
              </button>
              <button type="button" aria-pressed={showProfile} onClick={() => settle(true, liftAnchor(selected))}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2 19h20M2 15l5-6 4 3 6-9 5 9" />
                </svg>Profile
              </button>
            </div>
            <span className="vr-hint" aria-hidden="true">
              {showProfile ? 'Drag the selected stop down to return.' : 'Drag a stop up to lift the trail.'}
            </span>
          </div>
        </div>
      </>}
    </section>
  )
}
