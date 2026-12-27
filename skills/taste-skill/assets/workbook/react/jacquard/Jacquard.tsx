'use client'

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import './jacquard.css'

/** Rows run from top to bottom. A 1 lifts the vertical warp over the weft. */
export interface JacquardValue {
  readonly draft: readonly string[]
  readonly warp: string
  readonly weft: string
}

export interface JacquardPattern {
  readonly name: string
  readonly draft: readonly string[]
}

export interface JacquardYarn {
  readonly name: string
  readonly color: string
}

export interface JacquardProps {
  value?: JacquardValue
  defaultValue?: JacquardValue
  onChange?: (next: JacquardValue) => void
  patterns?: readonly JacquardPattern[]
  yarns?: readonly JacquardYarn[]
  /** Thread count per centimetre, assuming a balanced construction. */
  threadsPerCm?: number
  /** Width of a yarn as a fraction of its spacing, from 0.72 to 1. */
  coverage?: number
  /** Relative twist, from -2 to 2. Change the sign to reverse the spin. */
  twist?: number
  brand?: ReactNode
  className?: string
  style?: CSSProperties
}

function repeat(test: (x: number, y: number) => boolean, w = 8, h = 4) {
  return Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => (test(x, y) ? '1' : '0')).join(''),
  )
}

export const jacquardPatterns: readonly JacquardPattern[] = [
  { name: 'Herringbone', draft: repeat((x, y) => (y + (x < 4 ? 8 - x : x - 1)) % 4 < 2) },
  { name: 'Twill', draft: repeat((x, y) => (y + 8 - x) % 4 < 2) },
  { name: 'Plain weave', draft: repeat((x, y) => (x + y) % 2 === 0) },
  { name: 'Basketweave', draft: repeat((x, y) => (x >> 1) % 2 === (y >> 1) % 2) },
  { name: 'Satin', draft: repeat((x, y) => (y * 2) % 5 !== x, 5, 5) },
]

export const jacquardYarns: readonly JacquardYarn[] = [
  { name: 'Cobalt', color: '#214ac6' },
  { name: 'Frost', color: '#d3e4fc' },
  { name: 'Ink', color: '#142139' },
  { name: 'Pine', color: '#126254' },
  { name: 'Lichen', color: '#bed99c' },
  { name: 'Citron', color: '#f2de53' },
  { name: 'Oxblood', color: '#841536' },
  { name: 'Rose', color: '#efb2c5' },
  { name: 'Poppy', color: '#eb382b' },
  { name: 'Linen', color: '#f4efdf' },
  { name: 'Lilac', color: '#b3adf7' },
  { name: 'Graphite', color: '#504e54' },
]

const tau = Math.PI * 2
const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x))
type RGB = [number, number, number]
type Axis = 'warp' | 'weft'
type Camera = { x: number; y: number; z: number }
type Size = { width: number; height: number; dpi: number }
type SurfacePoint = { u: number; v: number; light: number }
type Cloth = { width: number; height: number; pitch: number }
const home: Camera = { x: 0, y: 0, z: 1 }

function rgb(hex: string): RGB {
  const c = parseInt(hex.slice(1), 16)
  return [c >> 16, (c >> 8) & 255, c & 255]
}

function assertDraft(draft: readonly string[]) {
  const n = draft[0]?.length ?? 0
  if (n < 1 || n > 12 || draft.length > 12 ||
      draft.some(row => row.length !== n || !/^[01]+$/.test(row))) {
    throw new Error('Jacquard needs a rectangular draft of 1–12 binary rows and columns.')
  }
}

function generator(start: number) {
  let state = start
  return () => {
    state = Math.imul(state, 1664525) + 1013904223 | 0
    return (state >>> 0) / 4294967296
  }
}

interface Weave {
  key: string
  cols: number
  rows: number
  side: number
  face: Uint8Array
  gain: Float32Array
  sheen: Float32Array
}

// Each centreline bends continuously between the two adjacent lift heights.
// The signed normal of the exposed surface is computed after the depth test,
// so the edge of a long float can cast a shadow on the thread passing below.
function weave(key: string, rowsOfBits: string[], coverage: number, twist: number): Weave {
  const rows = rowsOfBits.length
  const cols = rowsOfBits[0]!.length
  const side = rows * cols > 72 ? 48 : 80
  const width = cols * side
  const height = rows * side
  const count = width * height
  const face = new Uint8Array(count)
  const z = new Float32Array(count)
  const gain = new Float32Array(count)
  const sheen = new Float32Array(count)
  const rand = generator(871)
  const fibres = Float32Array.from({ length: (cols + rows) * 64 }, () => rand() * 2 - 1)

  function centreLines(vertical: boolean) {
    const threads = vertical ? cols : rows
    const length = vertical ? rows : cols
    const samples = length * side
    const lines = new Float32Array(threads * samples * 3)
    const lift = (i: number, j: number) => {
      const bit = vertical ? rowsOfBits[j]![i] : rowsOfBits[i]![j]
      return (bit === '1') === vertical ? 0.218 : -0.218
    }
    for (let i = 0; i < threads; i++) {
      const phase = tau * rand()
      const turns = Math.round(length * 0.69 * twist)
      const dye = 0.995 + 0.083 * (rand() - 0.5)
      for (let j = 0; j < samples; j++) {
        const k = (i * samples + j) * 3
        const t = (j + 0.5) / side - 0.5
        const cell = Math.floor(t)
        const a = lift(i, (cell + length) % length)
        const b = lift(i, (cell + 1) % length)
        const f = tau * (j + 0.5) / samples
        lines[k] = a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * (t - cell)))
        lines[k + 1] = f * turns + phase + 0.26 * Math.sin(2 * f + phase)
        lines[k + 2] = dye + 0.038 * Math.sin(3 * f + phase) + 0.022 * Math.sin(13 * f - phase)
      }
    }
    return lines
  }

  const vertical = centreLines(true)
  const horizontal = centreLines(false)
  const cap = new Float32Array(side)
  const angle = new Float32Array(side)
  for (let i = 0; i < side; i++) {
    const across = (2 * (i + 0.5) / side - 1) / coverage
    cap[i] = Math.abs(across) < 1 ? 0.232 * Math.sqrt(1 - across * across) : -1
    angle[i] = Math.asin(clamp(across, -1, 1))
  }

  function strand(t: number, first: number) {
    const lo = Math.floor(t)
    const a = fibres[first + (lo & 31)]!
    return a + (fibres[first + ((lo + 1) & 31)]! - a) * (t - lo)
  }

  for (let y = 0; y < height; y++) {
    const row = Math.floor(y / side)
    const yy = y % side
    for (let x = 0; x < width; x++) {
      const index = y * width + x
      const column = Math.floor(x / side)
      const xx = x % side
      const w = (column * height + y) * 3
      const f = (row * width + x) * 3
      const warpZ = vertical[w]! + cap[xx]!
      const weftZ = horizontal[f]! + cap[yy]!
      if (Math.max(warpZ, weftZ) < -0.55) {
        face[index] = 2
        z[index] = -0.32
        continue
      }
      const warp = warpZ > weftZ
      const axis = warp ? vertical : horizontal
      const offset = warp ? w : f
      const a = angle[warp ? xx : yy]!
      const phase = axis[offset + 1]!
      const seed = (warp ? column : cols + row) * 64
      const ply = 4.1 * a + phase
      const valley = (Math.cos(ply) * 0.5 + 0.5) ** 4
      const drift = 0.55 * Math.sin(1.8 * a + phase)
      const hair = strand((4.6 * a + phase) * 32 / tau + drift, seed)
      const slub = strand((2.3 * a + phase) * 32 / tau - drift, seed + 32)
      face[index] = warp ? 1 : 0
      z[index] = Math.max(warpZ, weftZ) - 0.022 * valley + hair * 0.0038 + slub * 0.0025
      gain[index] = axis[offset + 2]! - 0.155 * valley + 0.144 * hair + 0.1 * slub + (rand() - 0.5) * 0.16
    }
  }

  const near = Math.round(side * 0.19)
  const far = Math.round(side * 0.48)
  for (let y = 0; y < height; y++) {
    const up = ((y + height - 1) % height) * width
    const down = ((y + 1) % height) * width
    const above = ((y + height - near) % height) * width
    const below = ((y + near) % height) * width
    const behind = ((y + height - far) % height) * width
    const ahead = ((y + far) % height) * width
    const line = y * width
    for (let x = 0; x < width; x++) {
      const pos = line + x
      if (face[pos] === 2) {
        sheen[pos] = 8
        continue
      }
      const h = z[pos]!
      const left = (x + width - 1) % width
      const right = (x + 1) % width
      const nx = clamp((z[line + left]! - z[line + right]!) * side * 0.42, -2.6, 2.6)
      const ny = clamp((z[up + x]! - z[down + x]!) * side * 0.42, -2.6, 2.6)
      const nz = 1 / Math.sqrt(1 + nx * nx + ny * ny)
      const diffuse = Math.max(0, (0.761 - 0.38 * nx - 0.526 * ny) * nz)
      const l = (x + width - near) % width
      const r = (x + near) % width
      const lf = (x + width - far) % width
      const rf = (x + far) % width
      const occlusion =
        Math.max(0, z[line + l]! - h, (z[line + lf]! - h) * 0.65) +
        Math.max(0, z[line + r]! - h, (z[line + rf]! - h) * 0.65) +
        Math.max(0, z[above + x]! - h, (z[behind + x]! - h) * 0.65) +
        Math.max(0, z[below + x]! - h, (z[ahead + x]! - h) * 0.65)
      const shadow = Math.max(0, z[above + l]! - h - 0.061, z[behind + lf]! - h - 0.215)
      const light = 1 / (1 + 1.18 * occlusion + 2.65 * shadow)
      gain[pos] = gain[pos]! * (0.47 + 0.714 * diffuse) * light
      sheen[pos] = (2.1 + 9 * diffuse ** 6 + 7 * (1 - nz)) * light
    }
  }
  return { key, cols, rows, side, face, gain, sheen }
}

// Box-filter the fibre detail before sampling. The extra texel at each end
// wraps the repeat, including its normals and ambient occlusion.
function dye(tile: Weave, warp: RGB, weft: RGB, screenPitch: number) {
  let side = tile.side
  while (side > 16 && side > 2.2 * screenPitch) side /= 2
  const width = tile.cols * side
  const height = tile.rows * side
  const stride = 3 * (width + 1)
  const color = new Float32Array(stride * (height + 1))
  const factor = tile.side / side
  const area = 1 / (factor * factor)
  let k = 0
  for (let y = 0; y < height * factor; y++) {
    const start = Math.floor(y / factor) * stride
    for (let x = 0; x < width * factor; x++, k++) {
      const at = start + Math.floor(x / factor) * 3
      const yarn = tile.face[k] === 1 ? warp : weft
      const shadow = tile.gain[k]! * area
      const glint = tile.sheen[k]! * area
      color[at] = color[at]! + yarn[0] * shadow + glint
      color[at + 1] = color[at + 1]! + yarn[1] * shadow + glint
      color[at + 2] = color[at + 2]! + yarn[2] * shadow + glint
    }
  }
  for (let y = 0; y < height; y++) {
    const start = y * stride
    color.copyWithin(start + stride - 3, start, start + 3)
  }
  color.copyWithin(height * stride, 0, stride)
  return { color, side, width, height, stride }
}

// The folded sheet is evaluated in world space. A camera move therefore
// preserves the position of every crossing, including at the frame edges.
function project(x: number, y: number, cloth: Cloth): SurfacePoint {
  const { width, height, pitch } = cloth
  const scale = 0.67 * width + 0.33 * height
  const a = (x - width * 0.645) / scale
  const b = (y - height * 0.46) / scale
  const t = 0.91 * a - 0.52 * b + 0.056 * Math.sin(4.9 * b + 0.6)
  const peak = Math.exp(-((t / 0.172) ** 2))
  const trough = Math.exp(-(((t - 0.174) / 0.094) ** 2))
  const flank = Math.exp(-(((t + 0.287) / 0.114) ** 2))
  const slope = -5.69 * t * peak + 12.6 * (t - 0.174) * trough + 5.9 * (t + 0.287) * flank
  const sx = slope * 0.91 + 0.135 * Math.cos(9 * a + 3 * b)
  const sy = slope * (-0.52 + 0.274 * Math.cos(4.9 * b + 0.6)) + 0.18 * Math.sin(8.7 * b - 2 * a)
  const direct = Math.max(0, (0.68 + 0.694 * sx + 0.235 * sy) / Math.sqrt(1 + sx * sx + sy * sy))
  const edge = (x / width - 0.61) ** 2 + (y / height - 0.4) ** 2
  const light = (0.439 + 0.781 * direct) * (1 - 0.286 * trough - 0.183 * flank - 0.17 * edge)
  const bend = 0.023 * Math.tanh(14 * (t - 0.105)) + 0.013 * Math.tanh(8 * (t + 0.245))
  const tx = x + scale * (bend + 0.015 * Math.sin(5.8 * b + 0.6 * a))
  const ty = y + scale * (0.037 * peak - 0.018 * trough - 0.021 * flank + 0.013 * Math.sin(7 * a + 2 * b))
  const u = (tx * 0.969 - ty * 0.247) / pitch
  const v = (tx * 0.247 + ty * 0.969) / pitch
  return {
    u: u + 0.034 * Math.sin(u * 1.56 + v * 0.48) + 0.021 * Math.sin(v * 2.9 + u * 0.45),
    v: v + 0.029 * Math.sin(v * 1.69 - u * 0.44) + 0.019 * Math.sin(u * 2.8 + v * 0.39),
    light: light * (1 + 0.035 * Math.sin(u * 2.21 - v * 0.38) + 0.027 * Math.sin(v * 2.64 + u * 0.51)),
  }
}

function nap(
  ctx: CanvasRenderingContext2D,
  cloth: Cloth,
  camera: Camera,
  tile: Weave,
  dpi: number,
  warp: string,
  weft: string,
) {
  const scale = dpi * camera.z
  const gap = cloth.pitch * 0.58
  const x0 = camera.x * cloth.width
  const y0 = camera.y * cloth.height
  const x1 = x0 + cloth.width / camera.z
  const y1 = y0 + cloth.height / camera.z
  const paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D()]
  for (let j = Math.floor(y0 / gap) - 2; j < y1 / gap + 2; j++) {
    const rand = generator(Math.imul(j + 1231, 0x752151ef))
    for (let i = -2; i < x1 / gap + 2; i++) {
      const wx = gap * (i + rand())
      const wy = gap * (j + rand())
      const sign = rand() > 0.5 ? 1 : -1
      const length = (0.22 + 0.76 * rand()) * cloth.pitch * scale * sign
      const curl = (rand() - 0.5) * 0.7
      const tint = rand()
      if (wx < x0 - 2 * gap) continue
      const point = project(wx, wy, cloth)
      const col = point.u - Math.floor(point.u / tile.cols) * tile.cols
      const row = point.v - Math.floor(point.v / tile.rows) * tile.rows
      const face = tile.face[Math.floor(row * tile.side) * tile.cols * tile.side + Math.floor(col * tile.side)]!
      if (face === 2) continue
      const x = (wx - x0) * scale
      const y = (wy - y0) * scale
      const ax = face === 1 ? 0.242 : 0.97
      const ay = face === 1 ? 0.97 : -0.242
      const dx = ax * length
      const dy = ay * length
      const path = paths[tint < 0.25 ? 2 : tint < 0.49 ? 3 : face]!
      path.moveTo(x, y)
      path.bezierCurveTo(
        x + dx * 0.3 - dy * curl, y + dy * 0.3 + dx * curl,
        x + dx * 0.7 - dy * curl * 0.45, y + dy * 0.7 + dx * curl * 0.45,
        x + dx + dy * curl * 0.42, y + dy - dx * curl * 0.42,
      )
    }
  }
  ctx.save()
  ctx.lineWidth = Math.max(0.62, 0.011 * cloth.pitch * scale)
  ctx.lineCap = 'round'
  ;[weft, warp, '#ffffff', '#11152a'].forEach((color, i) => {
    ctx.globalAlpha = i === 2 ? 0.23 : 0.32
    ctx.strokeStyle = color
    ctx.stroke(paths[i]!)
  })
  ctx.restore()
}

function render(
  target: HTMLCanvasElement,
  buffer: HTMLCanvasElement,
  tile: Weave,
  size: Size,
  cloth: Cloth,
  camera: Camera,
  warp: string,
  weft: string,
) {
  const dpi = size.dpi
  const width = Math.round(size.width * dpi)
  const height = Math.round(size.height * dpi)
  if (!width || !height) return
  const context = buffer.getContext('2d', { alpha: false })
  const visible = target.getContext('2d', { alpha: false })
  if (!context || !visible) return
  if (buffer.width !== width || buffer.height !== height) {
    buffer.width = width
    buffer.height = height
  }
  const pixels = context.createImageData(width, height)
  const data = pixels.data
  const screenPitch = cloth.pitch * dpi * camera.z
  const dyed = dye(tile, rgb(warp), rgb(weft), screenPitch)
  const { color, stride, side } = dyed
  const step = clamp(Math.floor(screenPitch * 0.32), 4, 32)
  const count = Math.ceil(width / step)
  function meshRow(y: number) {
    const nodes: SurfacePoint[] = []
    for (let x = 0; x <= count; x++) {
      const p = project(
        camera.x * size.width + (x * step + 0.5) / (camera.z * dpi),
        camera.y * size.height + (y + 0.5) / (camera.z * dpi),
        cloth,
      )
      nodes.push({ u: p.u * side - 0.5, v: p.v * side - 0.5, light: p.light })
    }
    return nodes
  }
  let noise = 7821
  let above = meshRow(0)
  for (let top = 0; top < height; top += step) {
    const below = meshRow(top + step)
    const bottom = Math.min(top + step, height)
    for (let index = 0; index < count; index++) {
      const a = above[index]!
      const b = above[index + 1]!
      const c = below[index]!
      const d = below[index + 1]!
      const left = index * step
      const right = Math.min(width, left + step)
      for (let y = top; y < bottom; y++) {
        const fy = (y - top) / step
        let u = a.u + (c.u - a.u) * fy
        let v = a.v + (c.v - a.v) * fy
        let light = a.light + (c.light - a.light) * fy
        const du = (b.u + (d.u - b.u) * fy - u) / step
        const dv = (b.v + (d.v - b.v) * fy - v) / step
        const dl = (b.light + (d.light - b.light) * fy - light) / step
        u -= Math.floor(u / dyed.width) * dyed.width
        v -= Math.floor(v / dyed.height) * dyed.height
        let pos = (y * width + left) * 4
        for (let x = left; x < right; x++, u += du, v += dv, light += dl) {
          if (u >= dyed.width) u -= dyed.width
          if (v >= dyed.height) v -= dyed.height
          if (u < 0) u += dyed.width
          if (v < 0) v += dyed.height
          const ix = u | 0
          const iy = v | 0
          const dx = u - ix
          const dy = v - iy
          const nw = iy * stride + ix * 3
          const sw = nw + stride
          const w0 = (1 - dx) * (1 - dy)
          const w1 = dx * (1 - dy)
          const w2 = (1 - dx) * dy
          const w3 = dx * dy
          noise = Math.imul(noise, 1664525) + 1013904223 | 0
          const exposure = light * (1 + (noise / 2147483648) * 0.102)
          for (let ch = 0; ch < 3; ch++) {
            const value = color[nw + ch]! * w0 + color[nw + ch + 3]! * w1 +
              color[sw + ch]! * w2 + color[sw + ch + 3]! * w3
            data[pos++] = value * exposure
          }
          data[pos++] = 255
        }
      }
    }
    above = below
  }
  context.putImageData(pixels, 0, 0)
  nap(context, cloth, camera, tile, dpi, warp, weft)
  if (target.width !== width || target.height !== height) {
    target.width = width
    target.height = height
  }
  visible.drawImage(buffer, 0, 0)
}

type Point = { x: number; y: number }
type Gesture = { center: Point; distance: number }

function gesture(points: Map<number, Point>): Gesture {
  const [a, b] = Array.from(points.values())
  if (!a) return { center: { x: 0, y: 0 }, distance: 0 }
  if (!b) return { center: a, distance: 0 }
  return {
    center: { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 },
    distance: Math.hypot(a.x - b.x, a.y - b.y),
  }
}

function constrain(view: Camera) {
  const z = clamp(view.z, 1, 4)
  const edge = 1 - 1 / z
  return z === 1 ? home : { x: clamp(view.x, 0, edge), y: clamp(view.y, 0, edge), z }
}

function position(canvas: HTMLCanvasElement | null, from: Camera, to: Camera, animate: boolean) {
  if (!canvas) return
  const x = (from.x - to.x) * to.z * 100
  const y = (from.y - to.y) * to.z * 100
  canvas.style.transition = animate ? 'transform 425ms cubic-bezier(.2,.72,.21,1)' : 'none'
  canvas.style.transform = 'translate(' + x + '%, ' + y + '%) scale(' + to.z / from.z + ')'
}

function openArea(cloth: Cloth): Point {
  if (cloth.width <= 540 && cloth.height > 470) return { x: 0.5, y: 0.26 }
  return { x: Math.min(0.79, 0.5 + 182 / Math.max(1, cloth.width)), y: 0.46 }
}

// Invert the drape locally to find a *real* occurrence of a draft cell.
function crossing(cloth: Cloth, camera: Camera, index: number, cols: number, rows: number) {
  const center = openArea(cloth)
  const ax = (camera.x + center.x / camera.z) * cloth.width
  const ay = (camera.y + center.y / camera.z) * cloth.height
  const anchor = project(ax, ay, cloth)
  const i = index % cols + 0.5
  const j = Math.floor(index / cols) + 0.5
  const col = i + Math.round((anchor.u - i) / cols) * cols
  const row = j + Math.round((anchor.v - j) / rows) * rows
  let best = { x: ax, y: ay, angle: 0 }
  let score = Infinity
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      let x = ax
      let y = ay
      let angle = 0
      for (let k = 0; k < 5; k++) {
        const p = project(x, y, cloth)
        const right = project(x + 1, y, cloth)
        const below = project(x, y + 1, cloth)
        const u = col + dx * cols - p.u
        const v = row + dy * rows - p.v
        const a = right.u - p.u
        const b = below.u - p.u
        const c = right.v - p.v
        const d = below.v - p.v
        const det = a * d - b * c
        if (Math.abs(det) < 0.00001) break
        x += (d * u - b * v) / det
        y += (a * v - c * u) / det
        angle = Math.atan2(-c, d)
      }
      const penalty = x < 0 || y < 0 || x > cloth.width || y > cloth.height ? 10000 : 0
      const distance = Math.hypot(x - ax, y - ay) + penalty
      if (distance < score) {
        best = { x, y, angle }
        score = distance
      }
    }
  }
  return best
}

function Arrow({ direction }: { direction: 'left' | 'right' | 'down' }) {
  const rotation = direction === 'left' ? 180 : direction === 'down' ? 90 : 0
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="m9 5 7 7-7 7" transform={'rotate(' + rotation + ' 12 12)'} stroke="currentColor"
        strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Measure({ pixelsPerMm }: { pixelsPerMm: number }) {
  const mm = [10, 5, 4, 3, 2, 1, 0.5, 0.25, 0.1].find(n => n * pixelsPerMm <= 106) ?? 0.1
  const length = mm * pixelsPerMm
  return (
    <div className="jacq-measure" title="Approximate scale away from folds">
      <svg width={length + 2} height="17" aria-hidden="true">
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} d={'M' + (1 + i * length / 10) + ' 0v' + (i % 10 === 0 ? 17 : i === 5 ? 13 : 7)}
            stroke="currentColor" strokeWidth={i % 5 === 0 ? 2 : 1.5} />
        ))}
      </svg>
      <span>{mm} mm</span>
    </div>
  )
}

export function Jacquard({
  value, defaultValue, onChange, patterns = jacquardPatterns, yarns = jacquardYarns,
  threadsPerCm = 10, twist = 1, coverage = 1, brand, className = '', style,
}: JacquardProps) {
  const choices = patterns.length > 0 ? patterns : jacquardPatterns
  const shades = yarns.length > 0 ? yarns : jacquardYarns
  const [start] = useState<JacquardValue>(() => value ?? defaultValue ?? {
    draft: choices[0]!.draft,
    warp: shades[0]!.color,
    weft: shades[1]?.color ?? jacquardYarns[1]!.color,
  })
  const [internal, setInternal] = useState(start)
  const sample = value ?? internal
  const { draft, warp, weft } = sample
  assertDraft(draft)
  if (![warp, weft].every(s => /^#[0-9a-f]{6}$/i.test(s))) {
    throw new Error('Jacquard yarn colours must use six-digit hex notation.')
  }
  const rows = draft.length
  const cols = draft[0]!.length
  const [wr, wg, wb] = rgb(warp)
  const [fr, fg, fb] = rgb(weft)
  const similar = Math.hypot(wr - fr, wg - fg, wb - fb) < 82
  const lightYarns = 0.213 * (wr + fr) + 0.715 * (wg + fg) + 0.072 * (wb + fb) > 267
  const draftKey = draft.join('/')
  const patternIndex = choices.findIndex(item => item.draft.join('/') === draftKey)
  const title = choices[patternIndex]?.name ?? 'Custom weave'
  const lastPattern = useRef(Math.max(0, patternIndex))
  const density = clamp(threadsPerCm, 2, 60)
  const fill = clamp(coverage, 0.72, 1)
  const spin = clamp(twist, -2, 2)
  const stockKey = [draftKey, fill, spin].join('|')

  const root = useRef<HTMLDivElement>(null)
  const base = useRef<HTMLCanvasElement>(null)
  const detail = useRef<HTMLCanvasElement>(null)
  const buffer = useRef<HTMLCanvasElement | null>(null)
  const tile = useRef<Weave | null>(null)
  const painted = useRef('')
  const detailOrigin = useRef(home)
  const current = useRef(home)
  const animated = useRef(false)
  const [view, setView] = useState(home)
  const [size, setSize] = useState<Size>({ width: 0, height: 0, dpi: 1 })
  const [dragging, setDragging] = useState(false)
  const points = useRef(new Map<number, Point>())
  const initial = useRef({ ...gesture(new Map()), view: home })
  const cancelTap = useRef(false)
  const [palette, setPalette] = useState<Axis | null>(null)
  const paletteHost = useRef<HTMLDivElement>(null)
  const [tab, setTab] = useState(0)
  const [tracked, setTracked] = useState(-1)
  const markerTimer = useRef<number | undefined>(undefined)
  const uid = useId()
  const { width, height, dpi } = size
  const pitch = clamp((width * 0.016 + height * 0.0075) * 10 / density, 9.5, 35)
  const cloth = { width, height, pitch }
  const dirty = warp !== start.warp || weft !== start.weft || draftKey !== start.draft.join('/')
  const mark = tracked >= 0 && tracked < rows * cols && width && height
    ? crossing(cloth, view, tracked, cols, rows)
    : null

  useLayoutEffect(() => {
    const node = root.current
    if (!node) return
    const update = () => {
      const w = node.clientWidth
      const h = node.clientHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2320000 / Math.max(1, w * h)))
      setSize(old => old.width === w && old.height === h && old.dpi === ratio
        ? old : { width: w, height: h, dpi: ratio })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
      window.clearTimeout(markerTimer.current)
    }
  }, [])

  // Use browser compositing while a hand is moving. Re-sample the geometry
  // once at the destination, never in the pointer-move loop.
  useLayoutEffect(() => {
    if (!width || !height) return
    const signature = [stockKey, width, height, dpi, pitch, warp, weft].join(';')
    const refresh = signature !== painted.current
    const delay = refresh ? 0 : animated.current ? 435 : 105
    let frame = 0
    function paint() {
      const low = base.current
      const high = detail.current
      if (!low || !high) return
      const work = buffer.current ?? (buffer.current = low.ownerDocument.createElement('canvas'))
      if (tile.current?.key !== stockKey) tile.current = weave(stockKey, draftKey.split('/'), fill, spin)
      const geometry = tile.current
      const bounds = { width, height, dpi }
      const sheet = { width, height, pitch }
      if (refresh) {
        render(low, work, geometry, bounds, sheet, home, warp, weft)
        position(low, home, view, false)
        painted.current = signature
      }
      if (view.z > 1) {
        render(high, work, geometry, bounds, sheet, view, warp, weft)
        detailOrigin.current = view
        position(high, view, view, false)
        high.style.visibility = 'visible'
      } else {
        high.style.visibility = 'hidden'
      }
    }
    const timer = window.setTimeout(() => { frame = requestAnimationFrame(paint) }, delay)
    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
  }, [width, height, dpi, view, pitch, warp, weft, draftKey, stockKey, fill, spin])

  useEffect(() => {
    if (patternIndex >= 0) lastPattern.current = patternIndex
  }, [patternIndex])

  useEffect(() => {
    if (!palette) return
    const container = paletteHost.current
    const selected = container?.querySelector<HTMLButtonElement>('[data-shade][aria-pressed="true"]')
    const first = container?.querySelector<HTMLButtonElement>('[data-shade]')
    ;(selected ?? first)?.focus({ preventScroll: true })
    function outside(e: Event) {
      if (e.target instanceof Node && !container?.contains(e.target)) setPalette(null)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [palette])

  function change(next: JacquardValue) {
    if (next.warp === warp && next.weft === weft && next.draft.join('/') === draftKey) return
    if (value === undefined) setInternal(next)
    onChange?.(next)
  }

  function move(next: Camera, smooth: boolean) {
    const camera = constrain(next)
    const previous = current.current
    if (camera.x === previous.x && camera.y === previous.y && camera.z === previous.z) return
    const animate = smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    animated.current = animate
    current.current = camera
    position(base.current, home, camera, animate)
    position(detail.current, detailOrigin.current, camera, animate)
    setView(camera)
  }

  function zoom(z: number, at: Point = openArea(cloth)) {
    const from = current.current
    const delta = 1 / from.z - 1 / z
    move({ x: from.x + at.x * delta, y: from.y + at.y * delta, z }, true)
  }

  function reset() {
    setTracked(-1)
    setPalette(null)
    setTab(0)
    move(home, true)
    change(start)
  }

  function switchPattern(delta: number) {
    const baseIndex = patternIndex < 0 ? lastPattern.current : patternIndex
    const next = (baseIndex + delta + choices.length) % choices.length
    setTracked(-1)
    setTab(0)
    change({ ...sample, draft: choices[next]!.draft })
  }

  function track(index: number, fade = false) {
    window.clearTimeout(markerTimer.current)
    setTracked(index)
    if (fade) markerTimer.current = window.setTimeout(() => setTracked(-1), 1400)
  }

  function flip(index: number) {
    const row = Math.floor(index / cols)
    const col = index % cols
    const bits = draft[row]!
    const next = draft.slice()
    next[row] = bits.slice(0, col) + (bits[col] === '1' ? '0' : '1') + bits.slice(col + 1)
    track(index, true)
    setTab(index)
    if (view.z > 1 && width && height) {
      const p = crossing(cloth, view, index, cols, rows)
      const center = openArea(cloth)
      const x = (p.x / width - view.x) * view.z
      const y = (p.y / height - view.y) * view.z
      if (Math.abs(x - center.x) > 0.23 || Math.abs(y - center.y) > 0.21) {
        move({ x: p.x / width - center.x / view.z, y: p.y / height - center.y / view.z, z: view.z }, true)
      }
    }
    change({ ...sample, draft: next })
  }

  function cellKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const col = index % cols
    const row = Math.floor(index / cols)
    const destination: Record<string, number> = {
      ArrowLeft: row * cols + (col + cols - 1) % cols,
      ArrowRight: row * cols + (col + 1) % cols,
      ArrowUp: ((row + rows - 1) % rows) * cols + col,
      ArrowDown: ((row + 1) % rows) * cols + col,
      Home: row * cols,
      End: row * cols + cols - 1,
    }
    const next = destination[event.key]
    if (next === undefined) return
    event.preventDefault()
    const target = event.currentTarget.parentElement?.children.item(next)
    if (target instanceof HTMLButtonElement) target.focus()
  }

  function closePalette() {
    const button = paletteHost.current?.querySelector<HTMLButtonElement>('[data-axis="' + palette + '"]')
    setPalette(null)
    button?.focus({ preventScroll: true })
  }

  function down(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || points.current.size >= 2) return
    const active = points.current
    cancelTap.current = active.size > 0
    event.currentTarget.setPointerCapture(event.pointerId)
    active.set(event.pointerId, { x: event.clientX, y: event.clientY })
    initial.current = { ...gesture(active), view: current.current }
    track(-1)
  }

  function drag(event: PointerEvent<HTMLButtonElement>) {
    const active = points.current
    if (!active.has(event.pointerId)) return
    active.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const from = initial.current
    const to = gesture(active)
    const dx = to.center.x - from.center.x
    const dy = to.center.y - from.center.y
    if (!cancelTap.current && Math.hypot(dx, dy) < 5) return
    cancelTap.current = true
    const box = event.currentTarget.getBoundingClientRect()
    const startView = from.view
    const z = clamp(startView.z * (from.distance ? to.distance / from.distance : 1), 1, 4)
    const offset = 1 / startView.z - 1 / z
    setDragging(true)
    move({
      z,
      x: startView.x + ((from.center.x - box.left) * offset - dx / z) / box.width,
      y: startView.y + ((from.center.y - box.top) * offset - dy / z) / box.height,
    }, false)
  }

  function up(event: PointerEvent<HTMLButtonElement>) {
    if (!points.current.delete(event.pointerId)) return
    if (points.current.size === 0) setDragging(false)
    else initial.current = { ...gesture(points.current), view: current.current }
  }

  function stageKey(event: KeyboardEvent<HTMLButtonElement>) {
    const step = 0.21 / view.z
    switch (event.key) {
      case 'Home': case 'Escape': move(home, true); break
      case '=': case '+': zoom(Math.min(4, view.z * 2)); break
      case '-': zoom(Math.max(1, view.z / 2)); break
      case 'ArrowLeft': move({ ...view, x: view.x - step }, true); break
      case 'ArrowRight': move({ ...view, x: view.x + step }, true); break
      case 'ArrowUp': move({ ...view, y: view.y - step }, true); break
      case 'ArrowDown': move({ ...view, y: view.y + step }, true); break
      default: return
    }
    event.preventDefault()
  }

  function yarnName(color: string) {
    return shades.find(yarn => yarn.color.toLowerCase() === color.toLowerCase())?.name ?? color
  }

  return (
    <div className={'jacq-root ' + className} style={style} ref={root}>
      <button
        type="button" className="jacq-surface"
        aria-label={title + ', ' + yarnName(warp) + ' warp and ' + yarnName(weft) + ' weft. ' +
          (view.z > 1 ? 'Drag or use arrows to pan. Press to zoom out.' : 'Press to magnify.')}
        data-zoomed={view.z > 1} data-dragging={dragging}
        onPointerDown={down} onPointerMove={drag} onPointerUp={up}
        onPointerCancel={up} onLostPointerCapture={up} onKeyDown={stageKey}
        onClick={event => {
          if (event.detail > 0 && cancelTap.current) return
          const box = event.currentTarget.getBoundingClientRect()
          const anchor = event.detail === 0 ? openArea(cloth) : {
            x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height,
          }
          zoom(view.z > 1 ? 1 : 4, anchor)
        }}
      >
        <canvas aria-hidden="true" ref={base} />
        <canvas aria-hidden="true" ref={detail} className="jacq-detail" />
        {mark && (
          <span aria-hidden="true" className="jacq-marker" style={{
            left: (mark.x - view.x * width) * view.z,
            top: (mark.y - view.y * height) * view.z,
            width: Math.max(24, pitch * view.z * 1.13),
            transform: 'translate(-50%, -50%) rotate(' + mark.angle + 'rad)',
          }} />
        )}
      </button>

      <section className="jacq-label" aria-label="Weave editor">
        <div className="jacq-mast">
          <div className="jacq-brand">{brand ?? 'Jacquard'}</div>
          <button type="button" className="jacq-reset" disabled={!dirty && view.z === 1} onClick={reset}>
            <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3 4v5h5M3 8a7 7 0 1 1 1.4 6.2" stroke="currentColor"
                strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Reset
          </button>
        </div>
        <div className="jacq-pattern">
          <h2 aria-live="polite" title={title}>{title}</h2>
          {choices.length > 1 && <>
            <button type="button" aria-label="Previous weave" onClick={() => switchPattern(-1)}>
              <Arrow direction="left" />
            </button>
            <button type="button" aria-label="Next weave" onClick={() => switchPattern(1)}>
              <Arrow direction="right" />
            </button>
          </>}
        </div>
        <p className="jacq-help" id={uid + '-instructions'}>Tap a square to switch the top yarn.</p>
        <div className="jacq-window">
          <div role="group" aria-label="Weave bindings" aria-describedby={uid + '-instructions'}
            className="jacq-draft"
            data-similar={similar} data-light={lightYarns}
            style={{
              gridTemplateColumns: 'repeat(' + cols + ', minmax(0, 1fr))',
              gridTemplateRows: 'repeat(' + rows + ', minmax(0, 1fr))',
              aspectRatio: cols + ' / ' + rows,
              minWidth: cols * 28, minHeight: rows * 28,
            }}
          >
            {draft.join('').split('').map((bit, index) => {
              const isWarp = bit === '1'
              return (
                <button type="button" key={index}
                  aria-label={'Row ' + (Math.floor(index / cols) + 1) + ', column ' + (index % cols + 1) +
                    (isWarp ? ', warp on top' : ', weft on top')}
                  aria-pressed={isWarp} data-axis={isWarp ? 'warp' : 'weft'}
                  tabIndex={index === Math.min(tab, rows * cols - 1) ? 0 : -1}
                  style={{ backgroundColor: isWarp ? warp : weft }}
                  onFocus={event => {
                    setTab(index)
                    if (event.currentTarget.matches(':focus-visible')) track(index)
                  }}
                  onBlur={() => track(-1)}
                  onPointerEnter={event => { if (event.pointerType === 'mouse') track(index) }}
                  onPointerLeave={event => { if (event.pointerType === 'mouse') track(-1) }}
                  onClick={() => flip(index)}
                  onKeyDown={event => cellKey(event, index)}
                />
              )
            })}
          </div>
        </div>

        <div className="jacq-yarns" ref={paletteHost}
          onKeyDown={event => {
            if (palette && event.key === 'Escape') {
              event.stopPropagation()
              closePalette()
            }
          }}
        >
          {(['warp', 'weft'] as const).map(axis => {
            const label = axis === 'warp' ? 'Warp' : 'Weft'
            return (
              <button type="button" key={axis} data-axis={axis}
                aria-label={label + ' color, ' + yarnName(sample[axis])}
                aria-controls={palette === axis ? uid + '-palette' : undefined}
                aria-expanded={palette === axis}
                onClick={() => setPalette(palette === axis ? null : axis)}
              >
                <span className="jacq-chip" style={{ backgroundColor: sample[axis] }} />
                {label}
                <Arrow direction="down" />
              </button>
            )
          })}
          {palette && (
            <div className="jacq-palette" id={uid + '-palette'} role="group" aria-label={palette + ' colors'}>
              {shades.map(({ color, name }) => (
                <button type="button" key={color} title={name} data-shade=""
                  aria-label={name} aria-pressed={color.toLowerCase() === sample[palette].toLowerCase()}
                  onClick={() => {
                    change({ ...sample, [palette]: color })
                    closePalette()
                  }}
                >
                  <span className="jacq-chip" style={{ backgroundColor: color }} />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <div role="group" aria-label="Fabric zoom" className="jacq-tape">
        <Measure pixelsPerMm={pitch * density * view.z / 10} />
        <button type="button" aria-label="Zoom out" disabled={view.z <= 1}
          onClick={() => zoom(Math.max(1, view.z / 2))}>
          <svg width="21" height="21" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 10h14" stroke="currentColor" strokeWidth="2.2" />
          </svg>
        </button>
        <button type="button" className="jacq-level" aria-label="Reset magnification"
          disabled={view.z === 1} onClick={() => move(home, true)}>
          {Math.round(view.z * 10) / 10}×
        </button>
        <button type="button" aria-label="Zoom in" disabled={view.z >= 4}
          onClick={() => zoom(Math.min(4, view.z * 2))}>
          <svg width="21" height="21" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 10h14M10 3v14" stroke="currentColor" strokeWidth="2.2" />
          </svg>
        </button>
      </div>
    </div>
  )
}
