'use client'

import { useEffect, useRef, useState } from "react"
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react"
import "./optics.css"

export interface OpticsProps {
  className?: string
  style?: CSSProperties
  /** Initial aperture sharpness, from 0 to 100. */
  initialFocus?: number
  /** Initial spectral separation, from 0 to 100. */
  initialDispersion?: number
  /** Begin moving when the print becomes visible. Reduced motion takes priority. */
  autoPlay?: boolean
  /** Long edge of the downloaded PNG in pixels, from 1024 to 4096. */
  exportSize?: number
}

interface Exposure {
  x: number
  y: number
  focus: number
  dispersion: number
}

interface Mount {
  width: number
  height: number
  start: number
  end: number
  upright: boolean
  sx: number
  sy: number
}

type Point = [number, number]
type Curve = [Point, Point, Point, Point]
type Source = [number, number, number, number, number]
type Vertex = [number, number, number, number]
interface Triangle {
  a: Vertex
  b: Vertex
  c: Vertex
  cross: Float32Array
  power: Float32Array
}
interface Glass {
  focus: number
  dispersion: number
  blue: Float32Array
  amber: Float32Array
  silver: Float32Array
  white: Float32Array
  veil: Float32Array
}

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max))
const stepValue = (n: number, fallback: number) => Number.isFinite(n) ? clamp(Math.round(n), 0, 100) : fallback
const stop = (value: number) => clamp(value, -1, 1)
const bell = (t: number, p: number, w: number) => Math.exp(-0.5 * ((t - p) / w) ** 2)
const CROSS = 3072
const ALONG = 1024
const FRINGE = 0.24
const LIGHT_X = 181
const LIGHT_Y = 102

// A slice through the caustic of a bevel. The light piles up at the fold,
// falls off on one side, then passes through a finite aperture. Integrating
// the shifted image of the slit over wavelengths keeps the edges continuous.
function disperse(focus: number, dispersion: number): Glass {
  const sigma = 0.00158 + 0.042 * (1 - focus / 100) ** 2
  const offset = (dispersion / 100) * 0.207
  const line = new Float32Array(CROSS * 2 + 1)
  const veil = new Float32Array((CROSS + 1) * 3)
  for (let i = 0; i < line.length; i++) {
    const x = ((i - CROSS / 2) / CROSS) * (1 + FRINGE) - FRINGE
    const d = Math.max(x, 0)
    const profile = 0.029 / Math.sqrt(d + sigma) * Math.exp(-8.2 * d)
      + 0.021 * Math.exp(-3.65 * d) + 0.012 * Math.exp(-2.2 * d)
    const fine = (0.022 / sigma) * Math.exp(-Math.abs(x) / sigma)
    const echo = (0.0015 / sigma) * bell(x, 0.048, sigma * 1.3)
      + (0.00052 / sigma) * bell(x, 0.113, sigma * 1.7)
    line[i] = (profile * (x < 0 ? bell(x, 0, sigma * 1.8) : 1) + fine + echo)
      * clamp((1 - d) * 6, 0, 1)
  }
  for (let i = 0; i <= CROSS; i++) {
    const x = i / CROSS * (1 + FRINGE) - FRINGE
    const p = x < 0 ? bell(x, 0, 0.067) : bell(x, 0, 0.31)
    veil[3 * i] = veil[3 * i + 1] = veil[3 * i + 2] = p * clamp((1 - x) * 6, 0, 1)
  }

  function spectrum(strength: number) {
    const spread = strength * offset
    const steps = Math.max(1, Math.ceil(Math.abs(spread) * 1.5 / sigma))
    const result = new Float32Array((CROSS + 1) * 3)
    let red = 0
    let green = 0
    let blue = 0
    for (let j = 0; j <= steps; j++) {
      const u = j / steps
      const r = bell(u, 0.795, 0.19) + 0.054 * bell(u, 0.027, 0.045)
      const g = 0.72 * bell(u, 0.326, 0.127) + 0.79 * bell(u, 0.641, 0.13)
      const b = bell(u, 0.166, 0.179)
      const delta = CROSS / 2 - Math.round((u - 0.5) * spread * 2 * CROSS / (1 + FRINGE))
      red += r
      green += g
      blue += b
      for (let i = 0, k = 0; i <= CROSS; i++, k += 3) {
        const amount = line[i + delta]
        result[k] += amount * r
        result[k + 1] += amount * g
        result[k + 2] += amount * b
      }
    }
    for (let i = 0; i < result.length; i += 3) {
      result[i] /= red
      result[i + 1] /= green
      result[i + 2] /= blue
    }
    return result
  }
  return {
    focus, dispersion, veil,
    blue: spectrum(1), amber: spectrum(-0.92),
    silver: spectrum(0.193), white: spectrum(-0.042),
  }
}

function between(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

function blend(a: Curve, b: Curve, t: number): Curve {
  return [between(a[0], b[0], t), between(a[1], b[1], t), between(a[2], b[2], t), between(a[3], b[3], t)]
}

function onCurve(path: Curve, t: number): Point {
  const [a, b, c, d] = path
  const s = 1 - t
  const u = s ** 3
  const v = 3 * s * s * t
  const w = 3 * s * t * t
  const z = t ** 3
  return [u * a[0] + v * b[0] + w * c[0] + z * d[0], u * a[1] + v * b[1] + w * c[1] + z * d[1]]
}

function mount(width: number, height: number): Mount {
  const upright = height > width * 1.18
  const start = Math.min(height * 0.18, clamp(width * 0.034, 19, 62) + 53)
  const end = height - Math.min(height * (width <= 570 ? 0.34 : 0.235), clamp(width * 0.034, 19, 62) + (width <= 570 ? 133 : 80))
  const room = end - start
  const sx = upright ? room / 1440 : width / 1560
  const sy = upright ? width / 726 : Math.min(sx * 1.79, room / 696)
  return { width, height, start, end, upright, sx, sy }
}

function projection(exposure: Exposure, glass: Glass, view: Mount) {
  const { sx, sy, width, start, end, upright } = view
  const { x, y } = exposure
  const a = upright ? -y : x
  const b = upright ? x : y
  const triangles: Triangle[] = []
  const centerY = (start + end) / 2
  const sharpness = exposure.focus / 100 - 0.72
  const direction = b * 0.17 + a * 0.082
  const breadth = 1 + a * 0.085 - sharpness * 0.105
  function vertex(p: Point, t: number, v: number): Vertex {
    const u = p[0] - 800
    const w = p[1] - 430
    const xx = sx * (u * (1 + b * 0.07) - direction * w + LIGHT_X * a)
    const yy = sy * (w * breadth + direction * u + LIGHT_Y * b)
    return [width / 2 + (upright ? yy : xx), centerY + (upright ? -xx : yy), t * ALONG, v * CROSS]
  }

  // One strip projects the aperture between two boundaries of a cut.
  // Incident power changes along the cut independently in each channel.
  function surface(edge: Curve, far: Curve, cross: Float32Array, spots: Source[], strength = 1) {
    const power = new Float32Array((ALONG + 1) * 3)
    for (let n = 0; n <= ALONG; n++) {
      const t = n / ALONG
      const index = n * 3
      for (const [position, size, r, g, blue] of spots) {
        const value = bell(t, position, size) * strength
        power[index] += r * value
        power[index + 1] += g * value
        power[index + 2] += blue * value
      }
    }
    const divisions = Math.max(60, Math.min(196, Math.ceil(Math.max(sx, sy) * 87)))
    let left = vertex(between(edge[0], far[0], -FRINGE), 0, 0)
    let right = vertex(far[0], 0, 1)
    for (let k = 1; k <= divisions; k++) {
      const t = k / divisions
      const nearPoint = onCurve(edge, t)
      const farPoint = onCurve(far, t)
      const l = vertex(between(nearPoint, farPoint, -FRINGE), t, 0)
      const r = vertex(farPoint, t, 1)
      triangles.push({ a: left, b: right, c: l, cross, power }, { a: l, b: right, c: r, cross, power })
      left = l
      right = r
    }
  }

  const crown: Point = [1037 + 37 * a - 42 * b, 106 + b * 16]
  const foot: Point = [537 + 54 * b, 748 + 14 * a]
  const left: Curve = [[-205, 654], [342, 771 - b * 110], [411 + a * 127, 198 - 92 * b], crown]
  const under: Curve = [[-143, 831], [639 + a * 175, 817], [893 - b * 95, 370 + 150 * a], crown]
  const blade: Curve = [crown, [855 + b * 84, 106], [502, 475 + 132 * a], foot]
  const face: Curve = [crown, [1147 - a * 106, 387 + b * 106], [857 - b * 123, 717], foot]
  const exit: Curve = [foot, [766 + a * 75, 792], [1108 + b * 125, 266 - 90 * a], [1866, 307]]
  const back: Curve = [foot, [923, 805], [1292 + a * 80, 650 + b * 133], [1883, 475]]
  const rib: Curve = [crown, [966 - a * 64, 280], [762 + b * 129, 618], foot]
  const reflected: Curve = [foot, [788, 675], [1212 - b * 103, 156 + a * 92], [1837, 234]]
  const flicker: Curve = [[-170, 600], [339 - 122 * a, 660], [474, 190 - b * 120], crown]

  const ice: Source[] = [
    [0.439, 0.115, 0.018, 0.063, 0.77],
    [0.654 - 0.064 * a, 0.12, 0.091, 1.05, 4.38],
    [0.797 - b * 0.053, 0.064, 1.45, 2.63, 2.08],
    [0.948, 0.084, 2.68, 0.75, 0.27],
  ]
  const fire: Source[] = [
    [0.039, 0.113, 0.42, 0.034, 0.013],
    [0.285 - b * 0.082, 0.121, 3.5, 0.6, 0.12],
    [0.46 - 0.056 * a, 0.086, 3.12, 2.09, 0.97],
    [0.603, 0.133, 0.54, 0.23, 0.41],
    [0.68, 0.097, 0.038, 0.071, 0.28],
  ]
  const edge: Source[] = [
    [0.077, 0.085, 2.37, 1.53, 0.46],
    [0.276 + a * 0.086, 0.113, 0.72, 1.25, 2.57],
    [0.461, 0.112, 0.062, 0.32, 1.3],
    [0.684 - b * 0.092, 0.089, 2.88, 1.42, 0.76],
    [0.875, 0.088, 0.67, 0.016, 0.048],
  ]
  const glassLine: Source[] = [
    [0.121, 0.148, 0.53, 0.066, 0.023],
    [0.389 + a * 0.17, 0.13, 0.73, 1.46, 1.65],
    [0.653, 0.082, 0.074, 0.21, 0.86],
    [0.86, 0.099, 0.61, 0.16, 0.29],
  ]

  surface(left, under, glass.blue, ice)
  surface(blend(left, under, 0.017), blend(left, under, 0.184), glass.silver, ice, 0.378)
  surface(under, left, glass.amber, [[0.643, 0.125, 0.009, 0.041, 0.31], [0.885, 0.09, 0.16, 0.05, 0.079]])
  surface(flicker, under, glass.veil, ice, 0.012)
  surface(flicker, left, glass.blue, ice, 0.041)
  surface(blade, face, glass.silver, glassLine, 0.67)
  surface(blend(blade, rib, 0.096), rib, glass.white, glassLine, 0.154)
  surface(face, blade, glass.amber, edge, 0.95)
  surface(blend(face, blade, 0.026), blend(face, blade, 0.20), glass.white, edge, 0.32)
  surface(rib, blade, glass.blue, [[0.27, 0.144, 0.052, 0.147, 0.33], [0.73, 0.167, 0.22, 0.082, 0.034]])
  surface(exit, back, glass.amber, fire)
  surface(blend(exit, back, 0.013), blend(exit, back, 0.177), glass.silver, fire, 0.39)
  surface(back, exit, glass.blue, [[0.236, 0.114, 0.119, 0.043, 0.119], [0.49, 0.148, 0.014, 0.062, 0.38]])
  surface(reflected, back, glass.veil, fire, 0.009)
  surface(reflected, exit, glass.amber, fire, 0.071)
  return triangles
}

// Scan-convert the optical surfaces directly into linear, unclamped RGB.
// The same triangles can feed a low resolution bloom pass or a full-size tile.
function expose(triangles: Triangle[], rgb: Float32Array, width: number, top: number, bottom: number, scale: number) {
  for (const tri of triangles) {
    let { a, b, c } = tri
    if (a[1] > b[1]) [a, b] = [b, a]
    if (b[1] > c[1]) [b, c] = [c, b]
    if (a[1] > b[1]) [a, b] = [b, a]
    const y0 = a[1] * scale
    const y2 = c[1] * scale
    const from = Math.max(top, Math.ceil(y0))
    const to = Math.min(bottom, Math.ceil(y2))
    if (from >= to) continue
    const y1 = b[1] * scale
    const x0 = a[0] * scale
    const x1 = b[0] * scale
    const x2 = c[0] * scale
    const dx1 = x1 - x0
    const dx2 = x2 - x0
    const dy1 = y1 - y0
    const dy2 = y2 - y0
    const det = dx1 * dy2 - dx2 * dy1
    if (Math.abs(det) < 0.000001) continue
    const du1 = b[2] - a[2]
    const du2 = c[2] - a[2]
    const dv1 = b[3] - a[3]
    const dv2 = c[3] - a[3]
    const ux = (du1 * dy2 - du2 * dy1) / det
    const uy = (du2 * dx1 - du1 * dx2) / det
    const vx = (dv1 * dy2 - dv2 * dy1) / det
    const vy = (dv2 * dx1 - dv1 * dx2) / det
    const long = dx2 / dy2
    const first = dy1 ? dx1 / dy1 : 0
    const second = y2 > y1 ? (x2 - x1) / (y2 - y1) : 0
    const { cross, power } = tri
    for (let y = from; y < to; y++) {
      const l = x0 + (y - y0) * long
      const r = y < y1 ? x0 + (y - y0) * first : x1 + (y - y1) * second
      const start = Math.max(0, Math.ceil(Math.min(l, r)))
      const end = Math.min(width, Math.ceil(Math.max(l, r)))
      let u = a[2] + (start - x0) * ux + (y - y0) * uy
      let v = a[3] + (start - x0) * vx + (y - y0) * vy
      let k = ((y - top) * width + start) * 3
      for (let x = start; x < end; x++, k += 3) {
        const m = (u | 0) * 3
        const n = (v | 0) * 3
        rgb[k] += cross[n] * power[m]
        rgb[k + 1] += cross[n + 1] * power[m + 1]
        rgb[k + 2] += cross[n + 2] * power[m + 2]
        u += ux
        v += vx
      }
    }
  }
}

function glow(triangles: Triangle[], width: number, height: number) {
  const ratio = Math.min(0.5, 304 / Math.max(width, height))
  const cols = Math.ceil(width * ratio) + 2
  const rows = Math.ceil(height * ratio) + 2
  const field = new Float32Array(cols * rows * 3)
  expose(triangles, field, cols, 0, rows, ratio)
  const temp = new Float32Array(field.length)
  const near = new Float32Array(field.length)
  for (const radius of [1, 1, 5, 5]) {
    const factor = 1 / (2 * radius + 1)
    for (let y = 0; y < rows; y++) {
      for (let c = 0; c < 3; c++) {
        const start = y * cols * 3 + c
        let sum = 0
        for (let x = -radius; x < cols; x++) {
          if (x + radius < cols) sum += field[start + (x + radius) * 3]
          if (x - radius > 0) sum -= field[start + (x - radius - 1) * 3]
          if (x >= 0) temp[start + x * 3] = sum * factor
        }
      }
    }
    const step = cols * 3
    for (let x = 0; x < step; x++) {
      let sum = 0
      for (let y = -radius; y < rows; y++) {
        if (y + radius < rows) sum += temp[(y + radius) * step + x]
        if (y - radius > 0) sum -= temp[(y - radius - 1) * step + x]
        if (y >= 0) field[y * step + x] = sum * factor
      }
    }
    if (radius === 1) near.set(field)
  }
  for (let k = 0; k < field.length; k++) field[k] = field[k] * 0.118 + near[k] * 0.089
  return { field, cols, ratio }
}

function printRenderer() {
  const stock = new Float32Array(32768)
  for (let k = 0; k < stock.length; k++) stock[k] = 248 * (1 - Math.exp(-k / 4096)) ** 0.655
  let glass: Glass | undefined
  return function* print(
    canvas: HTMLCanvasElement,
    view: Mount,
    exposure: Exposure,
    longEdge: number,
  ): Generator<number, void, void> {
    const scale = longEdge / Math.max(view.width, view.height)
    const width = Math.max(1, Math.round(view.width * scale))
    const height = Math.max(1, Math.round(view.height * scale))
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    const context = canvas.getContext("2d", { alpha: false })
    if (!context) throw new Error("Canvas unavailable")
    if (!glass || exposure.focus !== glass.focus || exposure.dispersion !== glass.dispersion) {
      glass = disperse(exposure.focus, exposure.dispersion)
    }
    const triangles = projection(exposure, glass, {
      ...view, width, height, sx: view.sx * scale, sy: view.sy * scale,
      start: view.start * scale, end: view.end * scale,
    })
    yield 0
    const { field, cols, ratio } = glow(triangles, width, height)
    const lines = Math.min(height, Math.max(8, Math.floor(142000 / width)))
    const tile = context.createImageData(width, lines)
    const rgb = new Float32Array(width * lines * 3)
    const out = tile.data
    const stride = 3 * cols
    yield 0
    for (let top = 0; top < height; top += lines) {
      const bottom = Math.min(height, top + lines)
      rgb.fill(0)
      expose(triangles, rgb, width, top, bottom, 1)
      let k = 0
      let p = 0
      for (let y = top; y < bottom; y++) {
        const row = y * ratio
        const row0 = row | 0
        const dy = row - row0
        const offset = row0 * stride
        for (let x = 0; x < width; x++) {
          const col = x * ratio
          const col0 = col | 0
          const dx = col - col0
          let i = offset + col0 * 3
          let seed = Math.imul(x + Math.imul(y, 524287), 0x45d9f3b)
          seed = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b)
          const grain = ((seed >>> 12 & 1023) / 1023 - 0.5) * 4.6
          for (let c = 0; c < 3; c++, i++, k++, p++) {
            const light = (field[i] * (1 - dx) + field[i + 3] * dx) * (1 - dy)
              + (field[i + stride] * (1 - dx) + field[i + stride + 3] * dx) * dy
            const value = stock[Math.min(32767, ((rgb[k] + light) * 4096) | 0)]
            out[p] = value + (c === 2 ? 10 : c + 5.5) + grain * (1 + value * 0.005)
          }
          out[p++] = 255
        }
      }
      context.putImageData(tile, 0, top, 0, 0, width, bottom - top)
      if (bottom < height) yield bottom / height
    }
  }
}

interface Studio {
  base: Exposure
  shown: Exposure
  moving: boolean
  phase: number
  view?: Mount
  invalidate: () => void
  saveId: number
}

function frame(studio: Studio): Exposure {
  const { base, phase } = studio
  if (!studio.moving) return base
  return {
    ...base,
    x: Math.sin(Math.asin(base.x) + 0.52 * Math.sin(phase) + 0.072 * Math.sin(3 * phase)),
    y: Math.sin(Math.asin(base.y) + 0.39 * Math.sin(2 * phase) - 0.15 * Math.sin(phase)),
  }
}

function reach(view: Mount): Point {
  return view.upright ? [LIGHT_Y * view.sy, LIGHT_X * view.sx] : [LIGHT_X * view.sx, LIGHT_Y * view.sy]
}

function Scale({ name, value, onChange }: { name: string, value: number, onChange: (value: number) => void }) {
  return (
    <label className="op-print__scale">
      <span className="op-print__reading">{name}<span aria-hidden="true">{value}%</span></span>
      <span className="op-print__gauge" aria-hidden="true">
        <span className="op-print__marks" />
        <span className="op-print__marks op-print__marks--on" style={{ clipPath: "inset(0 " + (100 - value) + "% 0 0)" }} />
        <span className="op-print__needle" style={{ left: value + "%" }} />
      </span>
      <input type="range" min="0" max="100" step="1" value={value} aria-label={name}
        aria-valuetext={value + "%"} onChange={event => onChange(event.currentTarget.valueAsNumber)} />
    </label>
  )
}

export function Optics({
  className, style, initialFocus = 72, initialDispersion = 64, autoPlay = false, exportSize = 3840,
}: OpticsProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const pin = useRef<HTMLSpanElement>(null)
  const [initial] = useState<Exposure>(() => ({
    x: 0, y: 0,
    focus: stepValue(initialFocus, 72),
    dispersion: stepValue(initialDispersion, 64),
  }))
  const [settings, setSettings] = useState(initial)
  const [playing, setPlaying] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const [dragging, setDragging] = useState(false)
  const studio = useRef<Studio>({
    base: initial, shown: initial, moving: false, phase: 0, invalidate: () => {}, saveId: 0,
  })
  const drag = useRef<{ id: number, origin: Exposure, left: number, top: number, moved: boolean } | null>(null)

  useEffect(() => {
    const surface = canvas.current
    const s = studio.current
    if (!surface) return
    const display = surface.getContext("2d", { alpha: false })
    if (!display) {
      setFailed(true)
      return
    }

    // Keep an incomplete pass off screen. During a drag there is at most
    // one preview in flight. Once input stops, render the settled print.
    const buffer = document.createElement("canvas")
    const render = printRenderer()
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let active = true
    let onScreen = typeof IntersectionObserver === "undefined"
    let raf = 0
    let timer = 0
    let previous = 0
    let budget = 390000
    let dirty = true
    let finalPass = false
    let job: {
      image: ReturnType<typeof render>
      still: boolean
      exposure: Exposure
      cost: number
    } | undefined
    s.moving = autoPlay && !motion.matches
    setPlaying(s.moving)

    function schedule() {
      if (!raf && active && onScreen && !document.hidden && s.view) raf = requestAnimationFrame(paint)
    }
    function invalidate() {
      clearTimeout(timer)
      dirty = true
      finalPass = false
      if (job?.still) job = undefined
      schedule()
    }
    function resize() {
      const { clientWidth: w, clientHeight: h } = surface!
      if (s.view?.width === w && s.view?.height === h) return
      s.view = w && h ? mount(w, h) : undefined
      job = undefined
      invalidate()
    }
    function visibility() {
      if (!onScreen || document.hidden) {
        cancelAnimationFrame(raf)
        clearTimeout(timer)
        raf = previous = 0
        job = undefined
      } else {
        invalidate()
      }
    }
    function reduceMotion() {
      if (motion.matches && s.moving) {
        s.moving = false
        s.base = { ...s.base, x: s.shown.x, y: s.shown.y }
        setPlaying(false)
        invalidate()
      }
    }
    function paint(time: number) {
      raf = 0
      const view = s.view
      if (!active || !view || document.hidden || !onScreen) return
      try {
        if (!job) {
          if (!dirty && !s.moving && !finalPass) return
          const still = finalPass && !s.moving
          if (s.moving && previous) s.phase += Math.min(87, time - previous) * Math.PI / 6200
          previous = s.moving ? time : 0
          const exposure = frame(s)
          const resolution = Math.min(window.devicePixelRatio || 1, 2)
          const pixels = still ? 3200000 : budget
          const ratio = Math.min(resolution, Math.sqrt(pixels / (view.width * view.height)))
          const longEdge = Math.max(1, Math.round(Math.max(view.width, view.height) * ratio))
          job = { image: render(buffer, view, exposure, longEdge), still, exposure, cost: 0 }
          dirty = finalPass = false
        }
        const start = performance.now()
        let result = job.image.next()
        while (!result.done && performance.now() - start < 11) result = job.image.next()
        job.cost += performance.now() - start
        if (!result.done) {
          schedule()
          return
        }
        const { still, exposure, cost } = job
        job = undefined
        if (surface!.width !== buffer.width) surface!.width = buffer.width
        if (surface!.height !== buffer.height) surface!.height = buffer.height
        display!.drawImage(buffer, 0, 0)
        s.shown = exposure
        if (pin.current) {
          const [dx, dy] = reach(view)
          pin.current.style.left = view.width / 2 + exposure.x * dx + "px"
          pin.current.style.top = (view.start + view.end) / 2 + exposure.y * dy + "px"
        }
        if (!still) {
          budget = clamp(budget * clamp(18 / Math.max(1, cost), 0.68, 1.16), 145000, 765000)
        }
        if (dirty || s.moving) {
          schedule()
        } else if (!still) {
          timer = window.setTimeout(() => {
            finalPass = true
            schedule()
          }, 125)
        }
      } catch {
        active = false
        s.moving = false
        setPlaying(false)
        setFailed(true)
      }
    }

    s.invalidate = invalidate
    const size = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(resize)
    const visibilityWatch = typeof IntersectionObserver === "undefined" ? undefined : new IntersectionObserver(entries => {
      onScreen = !!entries[entries.length - 1]?.isIntersecting
      visibility()
    })
    resize()
    size?.observe(surface)
    visibilityWatch?.observe(surface)
    window.addEventListener("resize", resize)
    document.addEventListener("visibilitychange", visibility)
    motion.addEventListener("change", reduceMotion)
    return () => {
      active = false
      s.saveId++
      s.invalidate = () => {}
      s.view = undefined
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      size?.disconnect()
      visibilityWatch?.disconnect()
      window.removeEventListener("resize", resize)
      document.removeEventListener("visibilitychange", visibility)
      motion.removeEventListener("change", reduceMotion)
      buffer.width = buffer.height = 1
    }
  }, [autoPlay])

  function freeze() {
    const s = studio.current
    if (s.moving) {
      s.base = { ...s.base, x: s.shown.x, y: s.shown.y }
      s.moving = false
      setPlaying(false)
      s.invalidate()
    }
  }

  function play() {
    const s = studio.current
    if (s.moving) return freeze()
    s.moving = true
    s.phase = 0
    setPlaying(true)
    s.invalidate()
  }

  function tune(key: "focus" | "dispersion", value: number) {
    const s = studio.current
    s.base = { ...s.base, [key]: value }
    setSettings(s.base)
    s.invalidate()
  }

  function reset() {
    const s = studio.current
    freeze()
    s.base = initial
    setSettings(initial)
    setSaveError(false)
    s.invalidate()
  }

  function move(x: number, y: number) {
    const s = studio.current
    s.base = { ...s.base, x: stop(x), y: stop(y) }
    s.invalidate()
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return
    freeze()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      id: event.pointerId, origin: studio.current.base,
      left: event.clientX, top: event.clientY, moved: false,
    }
    setDragging(true)
  }

  function dragLight(event: PointerEvent<HTMLButtonElement>) {
    const gesture = drag.current
    const view = studio.current.view
    if (!gesture || event.pointerId !== gesture.id || !view) return
    const [dx, dy] = reach(view)
    const x = event.clientX - gesture.left
    const y = event.clientY - gesture.top
    if (Math.abs(x) + Math.abs(y) < 3 && !gesture.moved) return
    gesture.moved = true
    move(gesture.origin.x + x / dx, gesture.origin.y + y / dy)
  }

  function finishDrag(event: PointerEvent<HTMLButtonElement>) {
    const gesture = drag.current
    const view = studio.current.view
    if (!gesture || event.pointerId !== gesture.id) return
    if (!gesture.moved && event.type === "pointerup" && view) {
      const rect = event.currentTarget.getBoundingClientRect()
      const [dx, dy] = reach(view)
      move((event.clientX - rect.left - view.width / 2) / dx, (event.clientY - rect.top - (view.start + view.end) / 2) / dy)
    }
    drag.current = null
    setDragging(false)
  }

  function keyLight(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === " ") {
      event.preventDefault()
      if (!event.repeat) play()
      return
    }
    if (!["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "Home", "Enter"].includes(event.key)) return
    event.preventDefault()
    freeze()
    const { x, y } = studio.current.base
    const step = event.shiftKey ? 0.22 : 0.065
    if (event.key === "ArrowRight") move(x + step, y)
    else if (event.key === "ArrowLeft") move(x - step, y)
    else if (event.key === "ArrowUp") move(x, y - step)
    else if (event.key === "ArrowDown") move(x, y + step)
    else move(0, 0)
  }

  function save() {
    const s = studio.current
    if (saving || !s.view) return
    freeze()
    const id = ++s.saveId
    const size = clamp(Math.round(Number.isFinite(exportSize) ? exportSize : 3840), 1024, 4096)
    const print = document.createElement("canvas")
    const recipe = { ...s.base }
    const task = printRenderer()(print, s.view, recipe, size)
    setSaving(true)
    setSaveError(false)
    function finish(success: boolean) {
      print.width = print.height = 1
      if (id !== s.saveId) return
      setSaving(false)
      setSaveError(!success)
    }
    function download(blob: Blob | null) {
      if (id !== s.saveId) return
      if (!blob) return finish(false)
      try {
        const link = document.createElement("a")
        const url = URL.createObjectURL(blob)
        link.download = "Optics-" + recipe.focus + "-" + recipe.dispersion + ".png"
        link.href = url
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 12000)
        finish(true)
      } catch {
        finish(false)
      }
    }
    function develop() {
      if (id !== s.saveId) return
      try {
        const start = performance.now()
        do {
          if (task.next().done) {
            print.toBlob(download, "image/png")
            return
          }
        } while (performance.now() - start < 12)
        window.setTimeout(develop, 0)
      } catch {
        finish(false)
      }
    }
    window.setTimeout(develop, 0)
  }

  return (
    <section className={["op-print", className].filter(Boolean).join(" ")} style={style} aria-label="Optics light studio">
      <button type="button" className="op-print__art" data-dragging={dragging}
        aria-label="Move the light. Drag or use arrow keys. Enter centers the light. Space toggles playback."
        disabled={failed} onPointerDown={startDrag} onPointerMove={dragLight} onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag} onPointerUp={finishDrag} onKeyDown={keyLight}
        onClick={event => { if (!event.detail) { freeze(); move(0, 0) } }}>
        <canvas aria-hidden="true" ref={canvas} />
        <span className="op-print__pin" aria-hidden="true" ref={pin}>
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.25">
            <path d="M22 5a13.6 13.6 0 0 1 9 9m0 8a13.6 13.6 0 0 1-9 9m-8 0a13.6 13.6 0 0 1-9-9m0-8a13.6 13.6 0 0 1 9-9M18 1v7m0 20v7M1 18h7m20 0h7" />
            <circle cx="18" cy="18" r="1" fill="currentColor" />
          </svg>
        </span>
      </button>
      <div className="op-print__top">
        <span className="op-print__name">
          <svg width="31" height="31" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 24C3 13 10 5 21 3c0 11-7 19-18 21Z" />
            <path d="M7 27C7 16 14 8 25 6c0 11-7 19-18 21Z" />
            <path d="M11 30c0-11 7-19 18-21 0 11-7 19-18 21Z" />
          </svg>
          Optics
        </span>
        <button type="button" className="op-print__save" onClick={save} disabled={saving || failed} aria-busy={saving}>
          <span>{saving ? "Saving…" : "Save print"}</span>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v12m-5-5 5 5 5-5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
          </svg>
        </button>
      </div>
      {failed ? (
        <p className="op-print__error" role="alert">Optics needs a working 2D canvas to render this print.</p>
      ) : (
        <div className="op-print__tools">
          <button type="button" className="op-print__transport" aria-label={playing ? "Pause" : "Play"} onClick={play}>
            <span className="op-print__dial">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                {playing ? <path d="M6 4h4v16H6zm8 0h4v16h-4z" /> : <path d="M6.5 4.65A1.1 1.1 0 0 1 8.16 3.7l12.1 7.36a1.1 1.1 0 0 1 0 1.88L8.16 20.3a1.1 1.1 0 0 1-1.66-.94Z" />}
              </svg>
            </span>
            <span className="op-print__caption">{playing ? "Pause" : "Play"}</span>
          </button>
          <div className="op-print__settings">
            <Scale name="Focus" value={settings.focus} onChange={value => tune("focus", value)} />
            <Scale name="Dispersion" value={settings.dispersion} onChange={value => tune("dispersion", value)} />
          </div>
          <button type="button" className="op-print__transport op-print__reset" aria-label="Reset" onClick={reset}>
            <span className="op-print__dial">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 10a8.2 8.2 0 1 1 .8 6M4 4.7V10h5.3" />
              </svg>
            </span>
            <span className="op-print__caption">Reset</span>
          </button>
        </div>
      )}
      {saveError && <p className="op-print__error op-print__error--save" role="alert">Couldn’t create the PNG. Try saving again.</p>}
    </section>
  )
}
