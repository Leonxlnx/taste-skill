"use client"

import {
  memo,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react"
import "./foundry.css"

type Triple = readonly [number, number, number]
type Finish = {
  name: string
  ink: Triple
  shade: Triple
  light: Triple
  glint: Triple
  metal: number
}

const finishes = {
  iris: {
    name: "Iris blue",
    ink: [60, 75, 235], shade: [13, 15, 87], light: [132, 150, 255],
    glint: [206, 232, 255], metal: 0.18,
  },
  jade: {
    name: "Jade",
    ink: [5, 147, 119], shade: [2, 44, 49], light: [100, 242, 188],
    glint: [188, 255, 242], metal: 0.12,
  },
  berry: {
    name: "Raspberry",
    ink: [212, 40, 100], shade: [77, 5, 45], light: [255, 129, 165],
    glint: [255, 218, 227], metal: 0.1,
  },
  silver: {
    name: "Palladium",
    ink: [127, 139, 158], shade: [35, 40, 50], light: [228, 235, 244],
    glint: [248, 253, 255], metal: 1,
  },
} as const satisfies Record<string, Finish>

export type FoundryFinish = keyof typeof finishes
export type FoundryView = "vector" | "relief" | "imprint"

export type FoundryDesign = Readonly<{
  petals: number
  curl: number
  depth: number
  finish: FoundryFinish
}>

export const initialFoundryDesign: FoundryDesign = {
  petals: 6, curl: 0.74, depth: 0.57, finish: "iris",
}

export type FoundryProps = {
  value?: FoundryDesign
  onChange?: (design: FoundryDesign) => void
  view?: FoundryView
  onViewChange?: (view: FoundryView) => void
  className?: string
}

const TAU = Math.PI * 2
const ANGLE = -1.87
const START = -0.46
const SWEEP = 2.08
const INNER = 0.144
const HALF = (1 - INNER) / 2
const SCALE = 2.68
const DEFAULT_POSE = { pitch: 0.58, yaw: -0.28 }
const MODES = { vector: 0, relief: 1, imprint: -1 }
const ALL_FINISHES = Object.keys(finishes) as FoundryFinish[]
const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x))
const mix = (x: number, y: number, t: number) => x + (y - x) * t
const rgb = (color: Triple) => `rgb(${color.join(",")})`
const round = (n: number) => Math.round(n * 1000) / 1000

function normalize(d: FoundryDesign): FoundryDesign {
  return {
    petals: Number.isFinite(d.petals) ? clamp(Math.round(d.petals), 3, 9) : 6,
    depth: Number.isFinite(d.depth) ? clamp(d.depth) : initialFoundryDesign.depth,
    curl: Number.isFinite(d.curl) ? clamp(d.curl) : initialFoundryDesign.curl,
    finish: Object.prototype.hasOwnProperty.call(finishes, d.finish) ? d.finish : "iris",
  }
}

type Pose = typeof DEFAULT_POSE
type Point = { x: number; y: number }
type Profile = { radius: number; height: number; occlusion: number }
type Projection = ReturnType<typeof projectFrame>

// Work in units of one outer radius with +Y down and +Z towards the viewer.
// The inverse recovers the angle in exactly the plane of the selected rim.
function projectFrame(d: FoundryDesign, pose: Pose, mode: number) {
  const relief = Math.max(0, mode)
  const press = Math.max(0, -mode)
  const sy = Math.sin(pose.yaw * relief)
  const cy = Math.cos(pose.yaw * relief)
  const sx = Math.sin(pose.pitch * relief)
  const cx = Math.cos(pose.pitch * relief)
  const height = (0.105 + d.depth * 0.297) * relief - (0.029 + d.depth * 0.095) * press
  const middle = Math.max(0, height) * 0.5
  const rim = height * (mode < 0 ? 0 : 0.628)

  function project(x: number, y: number, z: number) {
    const h = z - middle
    return {
      x: x * cy + h * sy,
      y: y * cx - (h * cy - x * sy) * sx,
    }
  }

  function rimAngle(x: number, y: number) {
    const h = rim - middle
    const u = (x - sy * h) / cy
    return Math.atan2((y + sx * (cy * h - sy * u)) / cx, u)
  }

  return { sy, cy, sx, cx, height, middle, rim, project, rimAngle, relief, press }
}

// Map a disk into a curved sector of an annulus. At a fixed radius each copy
// has the same twist, so its neighbours keep their gaps at every setting.
function bladeGeometry(d: FoundryDesign) {
  const step = TAU / d.petals
  const width = step * 0.453
  const twist = START + SWEEP * d.curl
  return function blade(index: number, u: number, v: number) {
    const r = INNER + (1 + u) * HALF
    const phi = ANGLE + step * index + twist * (0.5 + u * 0.5 + 0.103 * (1 - u * u))
      + width * v * (1 - 0.16 * u)
    const a = Math.cos(phi)
    const b = Math.sin(phi)
    const du = r * (twist * (0.5 - 0.206 * u) - width * v * 0.16)
    const dv = r * width * (1 - 0.16 * u)
    return {
      x: r * a, y: r * b,
      xu: HALF * a - du * b, yu: HALF * b + du * a,
      xv: -dv * b, yv: dv * a,
    }
  }
}

// Piecewise cubic Hermite curves use the analytic tangent of the very same
// surface as the mesh. The SVG stays small and editable after export.
function pathFor(
  d: FoundryDesign, mapPoint: (x: number, y: number) => Point,
  count = d.petals, radius = 1,
) {
  const at = bladeGeometry(d)
  const segment = TAU / 20
  let path = ""
  function pair(x: number, y: number) {
    const p = mapPoint(x, y)
    return `${round(p.x)} ${round(p.y)}`
  }
  for (let k = 0; k < count; k++) {
    let c1 = ""
    for (let i = 0; i <= 20; i++) {
      const u = radius * Math.cos(i * segment)
      const v = radius * Math.sin(i * segment)
      const p = at(k, u, v)
      const tx = (p.xv * u - p.xu * v) * segment / 3
      const ty = (p.yv * u - p.yu * v) * segment / 3
      const point = pair(p.x, p.y)
      if (i === 0) path += `M${point}`
      else path += `C${c1} ${pair(p.x - tx, p.y - ty)} ${point}`
      c1 = pair(p.x + tx, p.y + ty)
    }
    path += "Z"
  }
  return path
}

function vectorPath(d: FoundryDesign) {
  return pathFor(d, (x, y) => ({ x: 256 + 244 * x, y: 256 + 244 * y }))
}

/** Portable flat vector output. The studio camera and lighting stay out of it. */
export function foundrySVG(value: FoundryDesign) {
  const d = normalize(value)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><path fill="${rgb(finishes[d.finish].ink)}" d="${vectorPath(d)}"/></svg>`
}

/** Actual-size flat artwork. Build it on the client after mount or at download time. */
export function foundryPixels(value: FoundryDesign, size: number): ImageData {
  if (!Number.isInteger(size) || size < 1 || size > 2048) {
    throw new RangeError("Choose an integer pixel size between 1 and 2048.")
  }
  const design = normalize(value)
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) throw new Error("Cannot draw the icon in this browser.")
  context.scale(size / 512, size / 512)
  context.fillStyle = rgb(finishes[design.finish].ink)
  context.fill(new Path2D(vectorPath(design)))
  return context.getImageData(0, 0, size, size)
}

/** Put a live copy in a header, an app preview or a downstream design step. */
export function FoundryMark({
  value, className, label,
}: { value: FoundryDesign; className?: string; label?: string }) {
  const d = normalize(value)
  return (
    <svg viewBox="0 0 512 512" width="32" height="32" className={className}
      role={label ? "img" : undefined} aria-label={label} aria-hidden={!label}>
      <path d={vectorPath(d)} fill={rgb(finishes[d.finish].ink)} />
    </svg>
  )
}

// A small normal-indexed lighting table keeps the scan converter cheap. The
// area lights stay in the studio as the object turns. Only the normals move.
const MAP = 384
const maps = new Map<string, Uint8ClampedArray>()

function lightTable(finish: FoundryFinish, paper: boolean) {
  const key = paper ? "paper" : finish
  const existing = maps.get(key)
  if (existing) return existing
  const table = new Uint8ClampedArray(MAP * MAP * 3)
  const mat = finishes[finish]
  const m = mat.metal
  const panel = (u: number, v: number) => Math.exp(-(u * u * u * u + v * v * v * v))
  for (let y = 0; y < MAP; y++) {
    for (let x = 0; x < MAP; x++) {
      const offset = (y * MAP + x) * 3
      const nx = (x + 0.5) * 2 / MAP - 1
      const ny = (y + 0.5) * 2 / MAP - 1
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))
      const facing = -0.5 * nx - 0.698 * ny + 0.512 * nz
      if (paper) {
        const shade = (facing - 0.512) * 91 + (1 - nz) * 12
        table[offset] = 234 + shade
        table[offset + 1] = 238 + shade
        table[offset + 2] = 245 + shade
        continue
      }

      // Rectangular key, two grazing softboxes and a bounce from the floor.
      const u = nx + 0.33
      const v = ny + 0.692 - u * 0.245
      const keyLight = panel(u / 0.59, v / (0.036 + 0.025 * m))
      const keyBloom = panel(u / 0.65, v / 0.137)
      const left = panel((nx + 0.827 - 0.07 * ny) / 0.047, (ny + 0.065) / 0.446)
      const right = panel((nx - 0.609 + ny * 0.374) / (0.069 + 0.1 * m), (ny - 0.17) / 0.438)
      const low = panel(nx / 0.79, (ny - 0.72 + nx * 0.17) / 0.057)
      const rim = (1 - nz) ** 2.8
      const bounce = clamp(ny * 0.74 + 0.08) ** 2
      const diffuse = clamp(0.26 + 0.76 * facing - m * Math.max(0, ny + 0.16) * 0.82)
      const luminous = clamp((facing - 0.78) * 4.1) ** 2 * (0.41 + 0.34 * m)
      const bands = m * (0.16 + 0.12 * Math.cos(ny * 12 + nx * 4.4))
      const haze = clamp(0.19 * keyBloom + 0.37 * rim + 0.49 * bounce + bands)
      const highlights = clamp(0.73 * keyLight + 0.7 * left + 0.61 * right + 0.36 * low)
      for (let c = 0; c < 3; c++) {
        const pigment = mix(mat.shade[c], mat.ink[c], diffuse)
        const surface = mix(mix(pigment, mat.light[c], luminous), mat.glint[c], haze)
        table[offset + c] = mix(surface, 255, highlights)
      }
    }
  }
  maps.set(key, table)
  return table
}

// Meridian of the rounded crown, shoulder, straight wall and lower fillet.
// In paper the outer lip instead meets the plane, with an inward-facing wall.
function profile(frame: Projection, quick: boolean) {
  const result: Profile[] = []
  const ring = (radius: number, z: number, occlusion: number) => {
    result.push({ radius, height: z * frame.height, occlusion })
  }
  const detail = quick ? 7 : 12
  for (let i = 0; i <= detail; i++) {
    const r = 0.736 * i / detail
    ring(r, 1 - 0.155 * r * r, frame.press ? 0.984 - r * r * 0.064 : 1)
  }
  if (frame.press) {
    for (let i = 1; i <= detail; i++) {
      const t = i / detail
      const ease = t * t * (3 - 2 * t)
      ring(0.736 + 0.264 * t, 0.916 * (1 - ease), 0.95 - 0.075 * Math.sin(t * Math.PI) + 0.05 * t)
    }
  } else {
    for (let i = 1; i <= detail; i++) {
      const a = i / detail * Math.PI / 2
      const r = 0.736 + Math.sin(a) * 0.264
      ring(r, 0.628 + (0.288 - 0.228 * (r - 0.736)) * Math.cos(a), 1 - 0.065 * (i / detail) ** 2)
    }
    ring(1, 0.37, 0.866)
    ring(1, 0.16, 0.745)
    for (let i = 1; i <= detail; i++) {
      const a = i / detail * Math.PI / 2
      ring(0.86 + 0.14 * Math.cos(a), 0.16 * (1 - Math.sin(a)), 0.745 - 0.36 * Math.sin(a))
    }
  }
  return result
}

type Surface = {
  side: number
  depth: Float32Array
  pixels: ImageData
  layer: CanvasRenderingContext2D
}

function makeSurface(side: number): Surface | undefined {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = side
  const layer = canvas.getContext("2d")
  if (!layer) return
  return {
    side, layer, depth: new Float32Array(side * side), pixels: layer.createImageData(side, side),
  }
}

const STRIDE = 6

function shadeMesh(target: Surface, d: FoundryDesign, f: Projection, quick: boolean) {
  const { side, depth, pixels } = target
  const pixel = pixels.data
  const scale = side / SCALE
  const center = side / 2
  const paper = f.press > 0
  const table = lightTable(d.finish, paper)
  // For bilinear sampling the first texel centre sits at coordinate zero.
  const mapOrigin = quick ? MAP / 2 : MAP / 2 - 0.5
  const ink = finishes[d.finish].ink
  const amount = Math.sqrt(f.relief + f.press) * (paper ? 0.946 : 1)
  const red = ink[0] * (1 - amount)
  const green = ink[1] * (1 - amount)
  const blue = ink[2] * (1 - amount)
  const grain = paper ? 0.026 : 0.011
  const slices = quick ? 72 : 148
  const rings = profile(f, quick)
  const span = (slices + 1) * STRIDE
  const vertices = new Float32Array(span * rings.length)
  const at = bladeGeometry(d)
  depth.fill(-Infinity)
  pixel.fill(0)

  // Orthographic barycentric interpolation. Cull back faces, bound every
  // raster box to the viewport and resolve overlapping petals per pixel.
  function triangle(a: number, b: number, c: number) {
    const ax = vertices[a], ay = vertices[a + 1]
    const bx = vertices[b] - ax, by = vertices[b + 1] - ay
    const cx = vertices[c] - ax, cy = vertices[c + 1] - ay
    const area = bx * cy - by * cx
    if (area < 0.00001) return
    const x0 = Math.max(0, Math.ceil(ax + Math.min(0, bx, cx)))
    const x1 = Math.min(side - 1, Math.floor(ax + Math.max(0, bx, cx)))
    const y0 = Math.max(0, Math.ceil(ay + Math.min(0, by, cy)))
    const y1 = Math.min(side - 1, Math.floor(ay + Math.max(0, by, cy)))
    if (x1 < x0 || y1 < y0) return
    const uStep = cy / area, vStep = -by / area
    const z = vertices[a + 2], zu = vertices[b + 2] - z, zv = vertices[c + 2] - z
    const nx = vertices[a + 3], nu = vertices[b + 3] - nx, nv = vertices[c + 3] - nx
    const ny = vertices[a + 4], mu = vertices[b + 4] - ny, mv = vertices[c + 4] - ny
    const ao = vertices[a + 5], ou = vertices[b + 5] - ao, ov = vertices[c + 5] - ao
    for (let y = y0; y <= y1; y++) {
      let u = (x0 - ax) * uStep - (y - ay) * cx / area
      let v = (x0 - ax) * vStep + (y - ay) * bx / area
      let pos = y * side + x0
      for (let x = x0; x <= x1; x++, pos++, u += uStep, v += vStep) {
        if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue
        const distance = z + u * zu + v * zv
        if (distance <= depth[pos]) continue
        depth[pos] = distance
        const tx = nx + u * nu + v * nv
        const ty = ny + u * mu + v * mv
        const mx = tx | 0, my = ty | 0
        const index = (my * MAP + mx) * 3
        const p = pos * 4
        const light = (ao + u * ou + v * ov) * amount
        const grainValue = ((((x * 37813) ^ (y * 89137) ^ (pos * 451)) * 5317 >>> 11) & 255) - 128
        const noise = grain * grainValue * amount
        if (quick) {
          pixel[p] = red + table[index] * light + noise
          pixel[p + 1] = green + table[index + 1] * light + noise
          pixel[p + 2] = blue + table[index + 2] * light + noise
        } else {
          const dx = tx - mx, dy = ty - my
          const below = index + MAP * 3
          const w00 = light * (1 - dy) * (1 - dx), w10 = light * (1 - dy) * dx
          const w01 = light * dy * (1 - dx), w11 = light * dy * dx
          pixel[p] = red + noise + table[index] * w00 + table[index + 3] * w10
            + table[below] * w01 + table[below + 3] * w11
          pixel[p + 1] = green + noise + table[index + 1] * w00 + table[index + 4] * w10
            + table[below + 1] * w01 + table[below + 4] * w11
          pixel[p + 2] = blue + noise + table[index + 2] * w00 + table[index + 5] * w10
            + table[below + 2] * w01 + table[below + 5] * w11
        }
        pixel[p + 3] = 255
      }
    }
  }

  for (let k = 0; k < d.petals; k++) {
    for (let j = 0; j < rings.length; j++) {
      const row = rings[j]
      const prev = rings[Math.max(0, j - 1)]
      const next = rings[Math.min(rings.length - 1, j + 1)]
      const dr = next.radius - prev.radius
      const dz = !j || (paper && j === rings.length - 1) ? 0 : next.height - prev.height
      const h = row.height - f.middle
      for (let i = 0; i <= slices; i++) {
        const angle = TAU * i / slices
        const cos = Math.cos(angle), sin = Math.sin(angle)
        const u = row.radius * cos, v = row.radius * sin
        const p = at(k, u, v)
        // Tangents around and across a ring give the object-space normal.
        const tx = p.xv * cos - p.xu * sin
        const ty = p.yv * cos - p.yu * sin
        const nx = -dz * ty
        const ny = dz * tx
        const nz = dr * (p.xu * p.yv - p.xv * p.yu)
        const norm = (MAP / 2 - 0.501) / Math.sqrt(nx * nx + ny * ny + nz * nz)
        const w = f.cy * h - f.sy * p.x
        const eyeY = f.cx * p.y - f.sx * w
        const ptr = j * span + i * STRIDE
        vertices[ptr] = center - 0.5 + scale * (f.cy * p.x + f.sy * h)
        vertices[ptr + 1] = center - 0.5 + scale * eyeY
        vertices[ptr + 2] = f.sx * p.y + f.cx * w
        vertices[ptr + 3] = mapOrigin + norm * (f.cy * nx + f.sy * nz)
        vertices[ptr + 4] = mapOrigin + norm * (f.cx * ny - f.sx * (f.cy * nz - f.sy * nx))
        const pocket = (1 - u) ** 3
        vertices[ptr + 5] = row.occlusion * (paper ? 1 : 1 - 0.022 * pocket - 0.063 * eyeY - 0.029 * p.x)
        if (j && i) {
          triangle(ptr - span - STRIDE, ptr - STRIDE, ptr)
          if (j > 1) triangle(ptr - span - STRIDE, ptr, ptr - span)
        }
      }
    }
  }
  target.layer.putImageData(pixels, 0, 0)
}

function paint(
  ctx: CanvasRenderingContext2D, d: FoundryDesign, f: Projection,
  side: number, quick: boolean, mesh?: Surface,
) {
  const scale = side / SCALE
  const mid = side / 2
  const floor = (x: number, y: number) => {
    const p = f.project(x, y, 0)
    return { x: mid + p.x * scale, y: mid + p.y * scale }
  }
  ctx.clearRect(0, 0, side, side)
  if (!mesh || !(f.press || f.relief)) {
    ctx.fillStyle = rgb(finishes[d.finish].ink)
    ctx.fill(new Path2D(pathFor(d, floor)))
    return
  }
  shadeMesh(mesh, d, f, quick)
  if (f.relief > 0) {
    const base = new Path2D(pathFor(d, floor, d.petals, 0.858))
    const length = scale * f.height
    // Both casts originate on the contact patch. Project the light onto the
    // ground first, so that a tilt also turns and shortens its shadow.
    const cast = f.project(0.52 * f.height, 0.705 * f.height, 0)
    const zero = f.project(0, 0, 0)
    ctx.save()
    ctx.fillStyle = "#18203d"
    ctx.shadowColor = `rgba(25,36,72,${0.235 * f.relief})`
    ctx.shadowOffsetX = scale * (cast.x - zero.x)
    ctx.shadowOffsetY = scale * (cast.y - zero.y)
    ctx.shadowBlur = 0.52 * length
    ctx.fill(base)
    ctx.shadowColor = `rgba(13,16,42,${0.53 * f.relief})`
    ctx.shadowOffsetX *= 0.21
    ctx.shadowOffsetY *= 0.21
    ctx.shadowBlur = 0.135 * length
    ctx.fill(base)
    ctx.restore()
  }
  ctx.drawImage(mesh.layer.canvas, 0, 0)
}

type Camera = Pose & { level: number }

function useCamera(view: FoundryView, pose: Pose, direct: boolean) {
  const start = useRef<Camera>({ ...pose, level: MODES[view] })
  const [camera, update] = useState(start.current)
  const [reduced, setReduced] = useState(false)
  const level = MODES[view]
  const { pitch, yaw } = pose

  useLayoutEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const changed = () => setReduced(query.matches)
    changed()
    query.addEventListener("change", changed)
    return () => query.removeEventListener("change", changed)
  }, [])

  useLayoutEffect(() => {
    const from = start.current
    if (level === from.level && pitch === from.pitch && yaw === from.yaw) return
    const to = { level, pitch, yaw }
    const apply = (c: Camera) => {
      start.current = c
      update(c)
    }
    if (direct || reduced || (!level && from.level === 0)) {
      apply(to)
      return
    }
    const duration = level === from.level ? 325 : 420 + 100 * Math.abs(level - from.level)
    const time = performance.now()
    let id = 0
    const tick = (now: number) => {
      const t = clamp((now - time) / duration)
      if (t >= 1) {
        apply(to)
        return
      }
      const ease = t * t * (3 - 2 * t)
      apply({
        pitch: mix(from.pitch, pitch, ease),
        yaw: mix(from.yaw, yaw, ease),
        level: mix(from.level, level, ease),
      })
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [direct, reduced, pitch, yaw, level])

  return {
    camera,
    moving: camera.level !== level || camera.pitch !== pitch || camera.yaw !== yaw,
  }
}

const Render = memo(function Render(
  props: FoundryDesign & Camera & { quick: boolean },
) {
  const surface = useRef<Surface | undefined>(undefined)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState(0)
  useLayoutEffect(() => {
    const node = canvas.current
    if (!node) return
    const measure = () => setSize(Math.round(node.getBoundingClientRect().width))
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    measure()
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const node = canvas.current
    const ctx = node?.getContext("2d")
    if (!node || !ctx || !size || typeof Path2D === "undefined") return
    const side = props.quick
      ? clamp(Math.round(size * 0.89), 450, 768)
      : clamp(Math.round(size * Math.max(1.7, window.devicePixelRatio)), 800, 1920)
    if (node.width !== side) node.width = node.height = side
    if (props.level && surface.current?.side !== side) surface.current = makeSurface(side)
    paint(ctx, props, projectFrame(props, props, props.level), side, props.quick, surface.current)
    node.dataset.drawn = "true"
  }, [size, props])
  return (
    <>
      <canvas className="fdy-render" ref={canvas} aria-hidden="true" />
      <FoundryMark value={props} className="fdy-fallback" />
    </>
  )
})

async function saveIcon(d: FoundryDesign, view: FoundryView, pose: Pose) {
  const flat = view === "vector"
  let blob: Blob
  if (flat) {
    blob = new Blob([foundrySVG(d)], { type: "image/svg+xml;charset=utf-8" })
  } else {
    const side = 2048
    const node = document.createElement("canvas")
    node.width = node.height = side
    const ctx = node.getContext("2d")
    const surface = makeSurface(side)
    if (!ctx || !surface) throw new Error("Canvas unavailable")
    paint(ctx, d, projectFrame(d, pose, MODES[view]), side, false, surface)
    const file = await new Promise<Blob | null>(resolve => node.toBlob(resolve, "image/png"))
    if (!file) throw new Error("Image encoding failed")
    blob = file
  }
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.download = `iris-${view}.${flat ? "svg" : "png"}`
  link.href = url
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const icons = {
  vector: <><path d="M5 17C5 10 10 5 17 5"/><path d="M3 16h4v4H3zm13-13h4v4h-4z"/></>,
  relief: <><path d="m12 2.6 8.6 4.9v9L12 21.4l-8.6-4.9v-9z"/><path d="M3.4 7.5 12 12.4l8.6-4.9M12 12.4v9"/></>,
  imprint: <><path d="M4 20.1h16M4 16.7v-1.6c0-1.6 1-2.9 2.8-3.1l1.5-.2c1.4-.2 1.8-1 1.5-2.2l-.9-3A3.1 3.1 0 0 1 12 2.5a3.1 3.1 0 0 1 3.1 4.1l-.9 3c-.3 1.2.1 2 1.5 2.2l1.5.2c1.8.2 2.8 1.5 2.8 3.1v1.6z"/></>,
  reset: <><path d="M4.6 9A8 8 0 1 1 5 16"/><path d="M4 3.8v5.7h5.7"/></>,
  download: <path d="M12 3.5v11m-4.4-4.3 4.4 4.4 4.4-4.4M4 15v3.2c0 1.3.8 2 2 2h12c1.2 0 2-.7 2-2V15"/>,
  more: <path d="M5 12h14M12 5v14"/>,
  less: <path d="M5 12h14"/>,
}

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
      stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7">
      {icons[name]}
    </svg>
  )
}

const viewLabels: Record<FoundryView, string> = {
  vector: "Vector", relief: "3D", imprint: "Imprint",
}
const viewOrder: FoundryView[] = ["vector", "relief", "imprint"]
const GUIDE = 1000

function guides(d: FoundryDesign, f: Projection) {
  const project = (x: number, y: number) => {
    const p = f.project(x, y, f.rim)
    return { x: GUIDE * (0.5 + p.x / SCALE), y: GUIDE * (0.5 + p.y / SCALE) }
  }
  const at = bladeGeometry(d)
  const points = [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2].map(angle => {
    const p = at(0, Math.cos(angle), Math.sin(angle))
    return project(p.x, p.y)
  })
  const arc = (v: number, r: number) => {
    const theta = ANGLE + START + SWEEP * v
    const p = project(r * Math.cos(theta), r * Math.sin(theta))
    return `${round(p.x)} ${round(p.y)}`
  }
  const route = Array.from({ length: 65 }, (_, i) => arc(i / 64, 1.105))
  const ticks = [0, 1].map(x => `M${arc(x, 1.073)}L${arc(x, 1.137)}`).join("")
  return {
    points, contour: pathFor(d, project, 1), track: `M${route.join("L")}`,
    ticks, leader: `M${arc(d.curl, 1)}L${arc(d.curl, 1.105)}`,
  }
}

type Gesture = {
  id: number
  capture: Element
  box: DOMRect
  x: number
  y: number
} & (
  | { kind: "orbit"; pose: Pose }
  | { kind: "curl"; start: number; initial: number; angle: number; frame: Projection }
)

function angleAt(e: PointerEvent, box: DOMRect, f: Projection) {
  return f.rimAngle(
    ((e.clientX - box.left) / box.width - 0.5) * SCALE,
    ((e.clientY - box.top) / box.height - 0.5) * SCALE,
  )
}

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const limitPose = (pitch: number, yaw: number) => ({
  pitch: clamp(pitch, -0.75, 0.93), yaw: clamp(yaw, -0.8, 0.8),
})

/** An editable radial icon with vector, coated relief and paper proof views. */
export function Foundry({ value, onChange, view, onViewChange, className }: FoundryProps) {
  const [own, setOwn] = useState(initialFoundryDesign)
  const [ownView, setOwnView] = useState<FoundryView>("relief")
  const [pose, setPose] = useState(DEFAULT_POSE)
  const [held, setHeld] = useState<Gesture["kind"] | null>(null)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const scene = useRef<HTMLDivElement>(null)
  const thumb = useRef<HTMLDivElement>(null)
  const gesture = useRef<Gesture | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const hasDragged = useRef(false)
  const help = useId()
  const keyHelp = useId()
  const d = normalize(value ?? own)
  const mode = view ?? ownView
  const { camera, moving } = useCamera(mode, pose, held !== null)
  const f = projectFrame(d, camera, camera.level)
  const lines = guides(d, f)
  const tip = lines.points[0]
  const isFlat = mode === "vector"
  const isRaised = mode === "relief"
  const frontal = Math.abs(pose.yaw) + Math.abs(pose.pitch) < 0.001
  const format = isFlat ? "SVG" : "PNG"
  const parameter = isFlat ? "curl" : "depth"
  const rangeValue = Math.round(d[parameter] * 100)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function change(patch: Partial<FoundryDesign>) {
    const next = normalize({ ...d, ...patch })
    if (next.curl === d.curl && next.petals === d.petals && next.depth === d.depth && next.finish === d.finish) return
    if (value === undefined) setOwn(next)
    onChange?.(next)
    setEditing(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setEditing(false), 120)
  }

  function selectView(next: FoundryView) {
    if (next === mode) return
    endGesture()
    if (view === undefined) setOwnView(next)
    onViewChange?.(next)
    setSaveError(false)
  }

  function reset() {
    endGesture()
    change(initialFoundryDesign)
    setPose(DEFAULT_POSE)
    selectView("relief")
    setSaveError(false)
  }

  async function save() {
    if (saving) return
    setSaving(true)
    setSaveError(false)
    try {
      await saveIcon(d, mode, pose)
    } catch {
      setSaveError(true)
    } finally {
      setSaving(false)
    }
  }

  function begin(e: PointerEvent<Element>, kind: Gesture["kind"], track = false) {
    if (gesture.current || !e.isPrimary || e.button !== 0 || !scene.current) return
    const box = scene.current.getBoundingClientRect()
    const base = { id: e.pointerId, capture: e.currentTarget, box, x: e.clientX, y: e.clientY }
    if (kind === "orbit") {
      if (e.currentTarget instanceof HTMLButtonElement) e.currentTarget.focus({ preventScroll: true })
      hasDragged.current = false
      gesture.current = { ...base, kind, pose }
    } else {
      e.preventDefault()
      thumb.current?.focus({ preventScroll: true })
      const frame = moving ? projectFrame(d, pose, MODES[mode]) : f
      const angle = angleAt(e, box, frame)
      const start = track ? clamp(wrap(angle - ANGLE - START) / SWEEP) : d.curl
      if (track) change({ curl: round(start) })
      gesture.current = { ...base, kind, start, initial: d.curl, angle, frame }
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    setHeld(kind)
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current
    if (!g || g.id !== e.pointerId) return
    if (g.kind === "curl") {
      const angle = angleAt(e, g.box, g.frame)
      change({ curl: round(g.start + wrap(angle - g.angle) / SWEEP) })
    } else {
      const dx = e.clientX - g.x, dy = e.clientY - g.y
      if (!hasDragged.current && Math.hypot(dx, dy) <= 3) return
      hasDragged.current = true
      const speed = 3.2 / g.box.width
      setPose(limitPose(g.pose.pitch - (e.pointerType === "touch" ? 0 : dy * speed), g.pose.yaw + dx * speed))
    }
  }

  function endGesture(e?: PointerEvent<HTMLDivElement>) {
    const g = gesture.current
    if (!g || (e && g.id !== e.pointerId)) return
    gesture.current = null
    if (!e && g.capture.hasPointerCapture(g.id)) g.capture.releasePointerCapture(g.id)
    setHeld(null)
  }

  function cancel(e: KeyboardEvent) {
    const g = gesture.current
    if (!g || e.key !== "Escape") return
    e.preventDefault()
    if (g.kind === "orbit") {
      hasDragged.current = true
      setPose(g.pose)
    } else change({ curl: g.initial })
    endGesture()
  }

  function curlKeys(e: KeyboardEvent) {
    const step = e.shiftKey ? 0.1 : 0.01
    let curl = d.curl
    switch (e.key) {
      case "ArrowRight": case "ArrowUp": curl += step; break
      case "ArrowLeft": case "ArrowDown": curl -= step; break
      case "PageUp": curl += 0.1; break
      case "PageDown": curl -= 0.1; break
      case "Home": curl = 0; break
      case "End": curl = 1; break
      default: return
    }
    e.preventDefault()
    change({ curl: round(curl) })
  }

  function orbitKeys(e: KeyboardEvent) {
    const step = e.shiftKey ? 0.25 : 0.09
    let { pitch, yaw } = pose
    switch (e.key) {
      case "ArrowLeft": yaw -= step; break
      case "ArrowRight": yaw += step; break
      case "ArrowDown": pitch -= step; break
      case "ArrowUp": pitch += step; break
      case "Home": pitch = DEFAULT_POSE.pitch; yaw = DEFAULT_POSE.yaw; break
      case "End": pitch = yaw = 0; break
      default: return
    }
    e.preventDefault()
    setPose(limitPose(pitch, yaw))
  }

  return (
    <section className={`fdy ${className ?? ""}`} aria-label="Iris icon editor"
      data-view={mode} data-held={held ?? undefined} onKeyDown={cancel}
      style={{ "--fdy-accent": rgb(finishes[d.finish].ink) } as CSSProperties}>
      <header className="fdy-top">
        <div className="fdy-name">
          <FoundryMark value={d} />
          <span>Iris</span>
        </div>
        <div role="group" aria-label="Preview" className="fdy-modes">
          {viewOrder.map(next => (
            <button type="button" key={next} data-view-option={next}
              onClick={() => selectView(next)} aria-pressed={mode === next}>
              <Icon name={next} />
              {viewLabels[next]}
            </button>
          ))}
        </div>
        <button type="button" className="fdy-save" onClick={save}
          aria-label={`Download ${viewLabels[mode]} as ${format}`}
          title={`Download ${format}`} aria-busy={saving} disabled={saving}>
          <Icon name="download" />
          <span>{format}</span>
        </button>
      </header>

      <div className="fdy-stage">
        <div className="fdy-scene" ref={scene} onPointerMove={move}
          onPointerUp={endGesture} onPointerCancel={endGesture} onLostPointerCapture={endGesture}>
          <div className="fdy-art" role="img"
            aria-label={`${viewLabels[mode]} preview of an iris with ${d.petals} petals in ${finishes[d.finish].name.toLowerCase()}`}>
            <Render {...d} {...camera} quick={moving || held !== null || editing} />
          </div>
          {isRaised && (
            <button type="button" className="fdy-orbit" aria-describedby={help}
              aria-label={`${frontal ? "Restore angle" : "View from above"}. Use arrow keys to tilt`}
              onPointerDown={e => begin(e, "orbit")} onKeyDown={orbitKeys}
              onClick={e => {
                if (e.detail && hasDragged.current) return
                setPose(frontal ? DEFAULT_POSE : { pitch: 0, yaw: 0 })
              }} />
          )}
          <svg className="fdy-guides" viewBox={`0 0 ${GUIDE} ${GUIDE}`} aria-hidden="true">
            <g className="fdy-trace">
              <path className="fdy-trace-edge" d={lines.contour} />
              <path className="fdy-trace-path" d={lines.contour} />
              {lines.points.slice(1).map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="5" />
              ))}
            </g>
            <path className="fdy-rail" d={lines.track} />
            <path className="fdy-marks" d={lines.ticks + lines.leader} />
            <path className="fdy-hit" d={lines.track} onPointerDown={e => begin(e, "curl", true)} />
          </svg>
          <div className="fdy-point" data-control="curl" ref={thumb} tabIndex={0}
            role="slider" aria-label="Petal curl" aria-describedby={`${help} ${keyHelp}`}
            aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(100 * d.curl)}
            aria-valuetext={`${Math.round(100 * d.curl)} percent`}
            onKeyDown={curlKeys} onPointerDown={e => begin(e, "curl")}
            style={{ left: `${tip.x / 10}%`, top: `${tip.y / 10}%` }}>
            <span />
          </div>
        </div>
      </div>

      <div className="fdy-bottom">
        {saveError && <p className="fdy-error" role="alert">Couldn’t save the file. Try the vector view.</p>}
        <p className="fdy-hint" id={help}>
          Drag the point to curl every petal.{isRaised && (
            <span> <span className="fdy-drag-word">Drag</span><span className="fdy-swipe-word">Swipe</span> the icon to tilt.</span>
          )}
        </p>
        <span id={keyHelp} hidden>
          Use arrow keys to change curl. Hold Shift for larger steps. Home and End reach the limits.
        </span>
        <div className="fdy-tools">
          <div role="group" aria-label="Finish" className="fdy-finishes">
            {ALL_FINISHES.map(name => {
              const finish = finishes[name]
              return (
                <button key={name} type="button" data-finish={name} title={finish.name}
                  aria-label={finish.name} aria-pressed={d.finish === name}
                  onClick={() => change({ finish: name })}>
                  <span style={{
                    "--fdy-ink": rgb(finish.ink),
                    "--fdy-light": rgb(finish.light),
                    "--fdy-dark": rgb(finish.shade),
                  } as CSSProperties} />
                </button>
              )
            })}
          </div>
          <label className="fdy-depth">
            <span>{isFlat ? "Curl" : "Depth"}</span>
            <input type="range" min={0} max={100} step={1} value={rangeValue}
              aria-valuetext={`${rangeValue} percent`} data-parameter={parameter}
              onChange={e => change({ [parameter]: e.currentTarget.valueAsNumber / 100 })}
              style={{ "--fdy-progress": `${rangeValue}%` } as CSSProperties} />
          </label>
          <div role="group" aria-label="Number of petals" className="fdy-count">
            <button type="button" aria-label="Remove a petal" disabled={d.petals === 3}
              onClick={() => change({ petals: d.petals - 1 })}>
              <Icon name="less" />
            </button>
            <span aria-live="polite" aria-atomic="true">{d.petals} petals</span>
            <button type="button" aria-label="Add a petal" disabled={d.petals === 9}
              onClick={() => change({ petals: d.petals + 1 })}>
              <Icon name="more" />
            </button>
          </div>
          <button type="button" className="fdy-reset" aria-label="Reset icon" title="Reset icon" onClick={reset}>
            <Icon name="reset" />
          </button>
        </div>
      </div>
    </section>
  )
}
