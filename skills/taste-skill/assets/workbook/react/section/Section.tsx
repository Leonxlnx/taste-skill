'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import './section.css'

// Coordinates are in metres. The saws run along Y, with the front at Y = 0.
export type SectionPoint = [x: number, y: number, z: number]
type P = SectionPoint

/** Positions and sizes use metres. Use positive tones for grey, negative for blue. */
export type SectionPrimitives = {
  box(x: number, y: number, z: number, X: number, Y: number, Z: number, tone?: number, pen?: number): void
  loft(a: P[], b: P[], tone: number, pen?: number): void
  beam(a: P, b: P, width: number, height: number, tone?: number, pen?: number): void
  post(x: number, y: number, z: number, top: number, width: number, tone?: number): void
  pipe(a: P, b: P, radius: number, tone: number, sides?: number, endRadius?: number): void
  pane(a: P, b: P, c: P, d: P): void
  line(a: P, b: P, pen?: number, opacity?: number): void
  railing(a: P, b: P, tone?: number): void
  table(x: number, y: number, z: number, width: number, depth: number, height: number): void
  chair(x: number, y: number, z: number, side: -1 | 1, tone: number): void
  visitor(x: number, y: number, z: number, angle: number, stride: number, shirt: number, scale?: number): void
  group(layer: 'structure' | 'contents' | 'site', draw: () => void): void
}

export type SectionModelBuilder = (draw: SectionPrimitives) => void

type Facet = { points: P[]; normal: P; tone: number }
type Solid = {
  facets: Facet[]
  front: number
  back: number
  fixed: boolean
  section: boolean
  glass: boolean
}
type Stroke = { a: P; b: P; pen: number; opacity: number; fixed: boolean }
type Model = { solids: Solid[]; strokes: Stroke[] }

const END = 13.6
const START = 4.4
const DECK = 3.82
const BACK = 14.4
const EAVE = 7.25
const RIDGE = 9.65
const GROUND = -0.36
const CUT = 512
const BLUE = -246
const STEEL = 64
const WHITE = 248
const GLASS = -1000

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(n, max))
}

function plus(a: P, b: P): P {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

function minus(a: P, b: P): P {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

function times(a: P, n: number): P {
  return [a[0] * n, a[1] * n, a[2] * n]
}

function cross(a: P, b: P): P {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}

function dot(a: P, b: P) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

function unit(a: P): P {
  return times(a, 1 / (Math.hypot(...a) || 1))
}

function onPlane(a: P, b: P, cut: number): P {
  const u = (cut - a[1]) / (b[1] - a[1])
  return [a[0] + (b[0] - a[0]) * u, cut, a[2] + (b[2] - a[2]) * u]
}

// A negative value denotes blue enamel. Storing the face light separately
// from its final colour lets the same mesh receive shadows after each cut.
function face(points: P[], centre: P, paint: number): Facet {
  let normal = unit(cross(minus(points[1], points[0]), minus(points[2], points[0])))
  if (dot(normal, minus(points[0], centre)) < 0) normal = times(normal, -1)
  const [nx, ny, nz] = normal
  const diffuse = 0.79 + nz * 0.115 + 0.163 * Math.max(0, -nx * 0.42 - ny * 0.8 + nz * 0.66)
  const value = clamp(Math.round(Math.abs(paint) * diffuse), 1, 255)
  return { points, normal, tone: paint < 0 ? 256 + value : value }
}

function makeModel(build?: SectionModelBuilder): Model {
  const solids: Solid[] = []
  const strokes: Stroke[] = []
  let fixed = false
  let section = true
  let seed = 629
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }

  function line(a: P, b: P, pen = 0.55, opacity = 0.65) {
    strokes.push({ a, b, pen, opacity, fixed })
  }

  // Convex prisms, including tapered ones, can be sectioned on every face.
  function loft(a: P[], b: P[], paint: number, pen = 0.45) {
    const points = a.concat(b)
    const centre = times(points.reduce(plus), 1 / points.length)
    const facets = [face(a, centre, paint), face(b, centre, paint)]
    let front = Infinity
    let back = -Infinity
    for (const p of points) {
      front = Math.min(front, p[1])
      back = Math.max(back, p[1])
    }
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length
      facets.push(face([a[i], a[j], b[j], b[i]], centre, paint))
      if (pen) {
        line(a[i], a[j], pen)
        line(b[i], b[j], pen)
        line(a[i], b[i], pen)
      }
    }
    solids.push({ facets, front, back, section, fixed, glass: false })
  }

  function box(x: number, y: number, z: number, X: number, Y: number, Z: number, tone = WHITE, pen = 0.45) {
    loft(
      [[x, y, z], [X, y, z], [X, Y, z], [x, Y, z]],
      [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]],
      tone, pen,
    )
  }

  function pane(a: P, b: P, c: P, d: P) {
    solids.push({
      facets: [face([a, b, c, d], a, GLASS)],
      front: Math.min(a[1], b[1], c[1], d[1]), back: Math.max(a[1], b[1], c[1], d[1]),
      fixed, section: false, glass: true,
    })
  }

  function beam(a: P, b: P, width: number, height: number, tone = STEEL, pen = 0) {
    const axis = unit(minus(b, a))
    const u = Math.abs(axis[2]) > 0.999 ? [1, 0, 0] as P : unit([-axis[1], axis[0], 0])
    const v = cross(axis, u)
    const l = times(u, width / 2)
    const m = times(v, height / 2)
    const corner = (p: P) => [plus(plus(p, l), m), minus(plus(p, l), m), minus(minus(p, l), m), plus(minus(p, l), m)]
    loft(corner(a), corner(b), tone, pen)
  }

  function pipe(a: P, b: P, r: number, tone: number, sides = 10, end = r) {
    const axis = unit(minus(b, a))
    const u: P = Math.abs(axis[2]) > 0.999 ? [1, 0, 0] : unit([-axis[1], axis[0], 0])
    const v = cross(axis, u)
    const aRing: P[] = []
    const bRing: P[] = []
    for (let i = 0; i < sides; i++) {
      const t = i * Math.PI * 2 / sides
      const offset = plus(times(u, Math.cos(t)), times(v, Math.sin(t)))
      aRing.push(plus(a, times(offset, r)))
      bRing.push(plus(b, times(offset, end)))
    }
    loft(aRing, bRing, tone, 0)
  }

  function post(x: number, y: number, z: number, Z: number, size: number, tone = STEEL) {
    const r = size / 2
    box(x - r, y - r, z, x + r, y + r, Z, tone, 0)
  }

  function railing(a: P, b: P, tone = STEEL) {
    const span = minus(b, a)
    const n = Math.ceil(Math.hypot(...span) / 1.15)
    for (let i = 0; i <= n; i++) {
      const p = plus(a, times(span, i / n))
      post(p[0], p[1], p[2], p[2] + 1.03, 0.046, tone)
    }
    for (const z of [0.23, 0.47, 0.71]) {
      line(plus(a, [0, 0, z]), plus(b, [0, 0, z]), 0.72, 0.87)
    }
    beam(plus(a, [0, 0, 1.03]), plus(b, [0, 0, 1.03]), 0.058, 0.062, tone)
  }

  if (build) {
    build({
      box, loft, beam, post, pipe, pane, line, railing, table, chair, visitor,
      group(layer, draw) {
        const previousFixed = fixed, previousSection = section
        fixed = layer === 'site'
        section = layer === 'structure'
        try {
          draw()
        } finally {
          fixed = previousFixed
          section = previousSection
        }
      },
    })
    return { solids, strokes }
  }

  // A low masonry bindery adjoins a steel-framed, three-bay press hall.
  box(0, 1.9, GROUND, 7.67, 11.6, 0, 236, 0.85)
  box(7.5, 0, GROUND, 28.5, BACK, 0, 236, 0.85)
  box(0, 1.9, 0, 0.3, 11.6, 3.88)
  box(0.3, 11.32, 0, 7.5, 11.6, 3.88)
  box(0, 1.9, 0, 1.05, 2.16, 3.88)
  box(6.6, 1.9, 0, 7.5, 2.16, 3.88)
  box(1.05, 1.9, 3.33, 6.6, 2.16, 3.88)
  for (let i = 0; i <= 6; i++) post(1.06 + i * 0.92, 2, 0, 3.35, 0.075)
  pane([1.05, 2, 0], [6.6, 2, 0], [6.6, 2, 3.34], [1.05, 2, 3.34])
  box(1.03, 1.96, 2.43, 6.6, 2.05, 2.51, STEEL, 0)
  box(0, 1.9, 3.76, 7.6, 11.6, 4.04, WHITE, 0.75)
  for (const x of [0.03, 7.34]) box(x, 1.92, 4.04, x + 0.17, 11.57, 4.32)
  for (const y of [1.93, 11.38]) box(0, y, 4.04, 7.5, y + 0.17, 4.32)
  for (let k = 0; k < 21; k++) {
    const z = 0.18 + k * 0.17
    line([0.3, 11.31, z], [7.5, 11.31, z], 0.42, 0.28)
    line([0.31, 2.1, z], [0.31, 11.3, z], 0.4, 0.23)
    line([-0.01, 2.1, z], [-0.01, 11.3, z], 0.4, 0.24)
  }
  // Roof lanterns with a raised curb and folded glazing.
  for (const x of [1.28, 3.67]) {
    box(x, 3.02, 4.04, x + 1.48, 9.72, 4.3, 218)
    box(x + 0.05, 3.08, 4.29, x + 1.43, 9.65, 4.34, 96, 0)
    for (const dx of [0, 1.48]) {
      pane([x + dx, 3.02, 4.3], [x + 0.74, 3.02, 4.65], [x + 0.74, 9.72, 4.65], [x + dx, 9.72, 4.3])
      for (let i = 0; i <= 6; i++) {
        const y = 3.02 + i * 6.7 / 6
        beam([x + dx, y, 4.3], [x + 0.74, y, 4.65], 0.06, 0.06, 231)
      }
      beam([x + dx, 3.02, 4.32], [x + dx, 9.72, 4.32], 0.095, 0.08, WHITE)
    }
    beam([x + 0.74, 3.02, 4.65], [x + 0.74, 9.72, 4.65], 0.09, 0.08, WHITE)
  }
  for (const y of [5.65, 7.35, 9.05]) {
    pipe([6.32, y, 4.04], [6.32, y, 4.7], 0.32, 188, 16)
    pipe([6.32, y, 4.65], [6.32, y, 4.77], 0.41, 101, 16)
    pipe([6.32, y, 4.76], [6.32, y, 4.94], 0.46, 247, 16, 0.16)
  }

  // Thick party wall and the two gallery floors. The bridge at the back is
  // a separate slab, leaving a true full-height opening over the staircase.
  box(7.42, 0, 0, 7.72, 3.04, EAVE)
  box(7.42, 3.04, 3.34, 7.72, 8.86, EAVE)
  box(7.42, 8.86, 0, 7.72, BACK, EAVE)
  box(7.56, 0.04, DECK - 0.28, 14.5, BACK, DECK, 245, 0.82)
  box(21.5, 0.04, DECK - 0.28, 28.47, BACK, DECK, 245, 0.82)
  box(14.5, 10.97, DECK - 0.28, 21.5, BACK, DECK, 245, 0.82)
  box(7.7, 14.12, 0, 28.5, BACK, 1.02, 232)
  box(7.7, 14.1, 3.38, 28.5, BACK, 4.39, 232)
  box(7.7, 14.1, 6.85, 28.5, BACK, EAVE, 232)
  for (const y of [0.12, 14.22]) {
    if (y < 1) {
      box(7.66, 0, 0, 14.4, 0.27, 0.67, 228)
      box(21.6, 0, 0, 28.48, 0.27, 0.67, 228)
      box(7.66, 0, 3.38, 28.48, 0.27, 3.94, 237)
      box(7.66, 0, 6.85, 28.48, 0.27, EAVE, 237)
      box(14.5, -0.63, 3.29, 21.5, 0.2, 3.45, 193)
      box(16, 0.04, 2.72, 20, 0.17, 2.84, 37, 0)
    }
    pane([7.65, y, 0.1], [28.45, y, 0.1], [28.45, y, 6.95], [7.65, y, 6.95])
    for (let i = 0; i <= 18; i++) {
      post(7.5 + 7 * i / 6, y, 0.02, EAVE, i % 6 === 0 ? 0.15 : 0.065)
    }
    for (const z of [1, 2.68, 3.36, 4.38, 6.15, 6.84]) {
      if (z !== 1 || y > 1) box(7.61, y - 0.05, z, 28.42, y + 0.05, z + 0.059, STEEL, 0)
    }
  }
  // A deep exterior reveal, ribbed spandrels and closely spaced steel
  // casements make the end wall read differently from the open section.
  for (const [bottom, top] of [[0, 0.74], [3.36, 4.26], [6.84, EAVE]]) {
    box(28.21, 0, bottom, 28.51, BACK, top, 246, 0.66)
    box(28.18, 0, top, 28.63, BACK, top + 0.077, 235)
    for (let i = 0; i <= 72; i++) {
      const y = 0.05 + i * 0.198
      line([28.515, y, bottom], [28.515, y, top], 0.54, 0.4)
    }
  }
  for (const [bottom, top] of [[0.78, 3.36], [4.3, 6.84]]) {
    pane([28.3, 0, bottom], [28.3, BACK, bottom], [28.3, BACK, top], [28.3, 0, top])
    for (let i = 0; i <= 16; i++) {
      const y = i * 0.9
      const r = i % 4 === 0 ? 0.073 : 0.033
      box(28.23, y - r, bottom, 28.45, y + r, top, STEEL, 0)
    }
    for (const z of [bottom, top - 0.65, top - 0.064]) {
      box(28.26, 0, z, 28.42, BACK, z + 0.064, STEEL, 0)
    }
    box(28.23, 0, top - 0.11, 28.81, BACK, top - 0.035, 218)
  }

  for (let bay = 0; bay < 3; bay++) {
    const x = 7.5 + bay * 7
    const X = x + 7
    const pitch = (dx: number) => EAVE + dx * (RIDGE - EAVE) / 7
    const end = (y: number): P[] => [
      [x - 0.05, y, EAVE - 0.03], [X + 0.12, y, RIDGE + 0.03],
      [X + 0.12, y, RIDGE + 0.26], [x - 0.05, y, EAVE + 0.2],
    ]
    loft(end(-0.15), end(BACK + 0.15), 252, 0.76)
    for (let k = 0; k < 14; k++) {
      const dx = 0.29 + k * 0.5
      const z = pitch(dx) + 0.244
      beam([x + dx, -0.13, z], [x + dx, BACK + 0.13, z], 0.033, 0.045, 215)
      line([x + dx, -0.13, z + 0.02], [x + dx, BACK + 0.13, z + 0.02], 0.44, 0.45)
    }
    box(X - 0.075, -0.16, RIDGE + 0.21, X + 0.19, BACK + 0.16, RIDGE + 0.31, 239)
    box(X - 0.1, -0.1, EAVE, X + 0.15, BACK + 0.1, EAVE + 0.24, 200)
    // North-facing clerestories, complete with intermediate rails.
    pane([X, 0, EAVE + 0.18], [X, BACK, EAVE + 0.18], [X, BACK, RIDGE], [X, 0, RIDGE])
    for (let k = 0; k < 17; k++) {
      post(X, k * 0.9, EAVE + 0.18, RIDGE + 0.06, k % 4 === 0 ? 0.121 : 0.064, 80)
    }
    for (const z of [EAVE + 0.23, RIDGE - 0.76, RIDGE - 0.04]) {
      box(X - 0.05, 0, z, X + 0.05, BACK, z + 0.066, 76, 0)
    }
    for (const y of [0.02, BACK - 0.17]) {
      const cheek = (dy: number): P[] => [[x, dy, EAVE], [X, dy, EAVE], [X, dy, RIDGE]]
      loft(cheek(y), cheek(y + 0.15), 245)
    }
    for (let k = 0; k <= 4; k++) {
      const y = k * 3.55 + 0.1
      // Five real triangular roof trusses per bay. The chord does not fill
      // the triangle, so the sky and adjacent truss remain visible through it.
      beam([x, y, EAVE - 0.12], [X, y, RIDGE - 0.12], 0.16, 0.19, 194, 0.44)
      beam([x, y, EAVE - 0.13], [X, y, EAVE - 0.13], 0.15, 0.17, 155, 0.42)
      for (let j = 1; j <= 5; j++) {
        const u = j * 1.4
        beam([x + u, y, EAVE - 0.1], [x + u, y, pitch(u) - 0.12], 0.079, 0.09, 154)
        if (j > 1) beam([x + u - 1.4, y, EAVE - 0.12], [x + u, y, pitch(u) - 0.17], 0.081, 0.09, 154)
      }
      const w = k === 0 || k === 4 ? 0.15 : 0.19
      box(X - w, y - 0.094, 0, X, y + 0.094, EAVE, 158, 0.42)
      for (const side of [-1, 1]) {
        box(X - w - 0.04, y + side * 0.094 - 0.018, 0, X + 0.03, y + side * 0.094 + 0.018, EAVE, 208, 0.32)
      }
      box(X - 0.32, y - 0.18, EAVE - 0.3, X + 0.04, y + 0.18, EAVE - 0.15, 202)
      if (bay !== 1) beam([x, y, DECK - 0.39], [X, y, DECK - 0.39], 0.16, 0.23, 166)
    }
    for (const dx of [1.4, 2.8, 4.2, 5.6]) {
      const z = pitch(dx) - 0.078
      beam([x + dx, 0, z], [x + dx, BACK, z], 0.11, 0.14, 176)
    }
  }
  // Twin flues, with lap joints, flashing and a weather collar.
  for (const [x, y, top] of [[9.02, 11.64, 10.96], [9.86, 11.64, 10.35]]) {
    box(x - 0.39, y - 0.41, 7.48, x + 0.39, y + 0.41, 8.47, 213)
    pipe([x, y, 8.44], [x, y, top], 0.244, 216, 18)
    for (let z = 8.51; z < top - 0.1; z += 0.58) {
      pipe([x, y, z], [x, y, z + 0.055], 0.264, 158, 16)
    }
    pipe([x, y, top - 0.12], [x, y, top], 0.28, 242, 18)
    pipe([x, y, top], [x, y, top + 0.009], 0.209, 54, 18)
  }
  // Cobalt folded-plate stair. Both stringers, the treads, the nosings,
  // handrails, balusters and landing are cut independently.
  const first = 14.52
  const stairY = 6.08
  const run = 6.47 / 22
  const rise = DECK / 22
  for (let i = 0; i < 22; i++) {
    const x = first + i * run
    const z = (i + 1) * rise
    box(x, stairY, z - 0.072, x + run + 0.016, stairY + 1.78, z, BLUE, 0.42)
    box(x, stairY + 0.04, z - rise, x + 0.043, stairY + 1.74, z - 0.06, -201, 0)
    line([x, stairY, z], [x, stairY + 1.78, z], 0.48)
  }
  for (const y of [stairY, stairY + 1.78]) {
    beam([first, y, 0.01], [first + 6.47, y, DECK - 0.08], 0.091, 0.246, BLUE, 0.49)
    railing([first, y, 0.11], [first + 6.47, y, DECK + 0.06], BLUE)
    railing([21, y, DECK], [21.5, y, DECK], BLUE)
  }
  box(20.96, stairY, DECK - 0.23, 21.54, stairY + 1.78, DECK, BLUE, 0.48)
  railing([14.44, 0.24, DECK], [14.44, 11, DECK])
  railing([14.47, 11, DECK], [21.52, 11, DECK])
  railing([21.56, 0.24, DECK], [21.56, stairY, DECK])
  railing([21.56, stairY + 1.78, DECK], [21.56, 11, DECK])

  section = false
  function pendant(x: number, y: number, z: number, top: number) {
    line([x, y, z + 0.26], [x, y, top], 0.89, 0.9)
    pipe([x, y, z], [x, y, z + 0.21], 0.29, 106, 10, 0.091)
    pipe([x, y, z + 0.21], [x, y, z + 0.29], 0.066, 72)
    pipe([x, y, z - 0.022], [x, y, z], 0.28, 255)
  }

  function chair(x: number, y: number, z: number, side: number, paint: number) {
    for (const dx of [-1, 1]) {
      for (const dy of [-1, 1]) {
        beam([x + dx * 0.21, y + dy * 0.2, z], [x + dx * 0.17, y + dy * 0.15, z + 0.44], 0.033, 0.033, STEEL)
      }
      beam([x + dx * 0.18, y + side * 0.17, z + 0.44], [x + dx * 0.18, y + side * 0.24, z + 0.82], 0.029, 0.033, STEEL)
    }
    box(x - 0.23, y - 0.21, z + 0.42, x + 0.23, y + 0.21, z + 0.48, paint, 0.22)
    const Y = y + side * 0.22
    box(x - 0.235, Y - 0.025, z + 0.65, x + 0.235, Y + 0.025, z + 0.86, paint, 0.22)
  }

  function table(x: number, y: number, z: number, w: number, d: number, height: number) {
    for (const dx of [0.11, w - 0.11]) {
      for (const dy of [0.11, d - 0.11]) post(x + dx, y + dy, z, z + height, 0.066)
      beam([x + dx, y + 0.11, z + 0.19], [x + dx, y + d - 0.11, z + 0.19], 0.045, 0.05)
    }
    box(x, y, z + height - 0.09, x + w, y + d, z + height, 236, 0.46)
    box(x + 0.08, y + 0.12, z + height - 0.17, x + w - 0.08, y + d - 0.12, z + height - 0.09, 150, 0)
  }

  function papers(x: number, y: number, z: number) {
    box(x, y, z, x + 0.58, y + 0.43, z + 0.061, 254, 0.34)
    box(x + 0.03, y + 0.06, z + 0.062, x + 0.47, y + 0.38, z + 0.08, random() > 0.54 ? BLUE : 158, 0)
  }

  function archive(x: number, y: number, z: number, count: number) {
    for (let i = 0; i < count; i++) {
      const u = x + i * 1.3
      box(u, y, z, u + 1.27, y + 0.76, z + 1.08, 201)
      for (let j = 0; j < 8; j++) {
        const h = z + 0.14 + j * 0.115
        line([u + 0.035, y - 0.005, h], [u + 1.24, y - 0.005, h], 0.55, 0.7)
        line([u + 0.48, y - 0.01, h + 0.059], [u + 0.78, y - 0.01, h + 0.059], 1.36, 0.88)
      }
    }
    box(x - 0.03, y - 0.03, z + 1.07, x + 1.3 * count, y + 0.78, z + 1.16, 247)
  }

  function stacks(x: number, y: number, z: number, n: number, rows: number) {
    box(x, y + 0.38, z, x + n * 1.04, y + 0.43, z + rows * 0.38, 99, 0)
    for (let i = 0; i <= n; i++) box(x + i * 1.04, y, z, x + i * 1.04 + 0.049, y + 0.42, z + rows * 0.38 + 0.04, 223, 0)
    for (let j = 0; j <= rows; j++) {
      const h = z + 0.38 * j
      box(x, y, h, x + n * 1.04, y + 0.42, h + 0.04, 236, 0.23)
      if (j === rows) break
      for (let k = 0; k < n; k++) {
        let u = x + k * 1.04 + 0.064
        for (let i = 0; i < 4; i++) {
          const w = 0.13 + random() * 0.103
          const dy = y + 0.02 + random() * 0.068
          const top = h + 0.258 + random() * 0.102
          const tone = random() > 0.92 ? -207 : 94 + random() * 150
          box(u, dy, h + 0.041, u + w, y + 0.35, top, tone, 0)
          line([u + w / 2, dy - 0.005, h + 0.055], [u + w / 2, dy - 0.005, top], 0.45, 0.42)
          u += w + 0.018
        }
      }
    }
  }

  function wheel(x: number, y: number, z: number, r: number, spokes: number) {
    const rim = (t: number): P => [x + r * Math.cos(t), y, z + r * Math.sin(t)]
    for (let i = 0; i < 24; i++) {
      line(rim(i * Math.PI / 12), rim((i + 1) * Math.PI / 12), 1.64, 0.92)
    }
    for (let i = 0; i < spokes; i++) line([x, y, z], rim(i * Math.PI * 2 / spokes), spokes > 8 ? 0.39 : 1.08, 0.86)
    pipe([x, y - 0.034, z], [x, y + 0.036, z], r * 0.12, STEEL)
  }

  function press(x: number, y: number) {
    table(x - 1.75, y, 0.02, 3.5, 1.17, 0.88)
    box(x - 1.81, y - 0.02, 0.92, x + 1.84, y + 1.22, 0.988, 215)
    for (const dy of [0, 1.16]) {
      const Y = y + dy
      box(x - 0.59, Y - 0.081, 0, x + 0.59, Y + 0.073, 0.82, 98)
      for (const dx of [-0.31, 0.31]) {
        post(x + dx, Y, 0.7, 1.65, 0.144, BLUE)
        pipe([x + dx, Y, 1.65], [x + dx, Y, 1.83], 0.046, STEEL)
        beam([x + dx - 0.12, Y, 1.81], [x + dx + 0.12, Y, 1.81], 0.04, 0.04)
      }
      box(x - 0.42, Y - 0.084, 1.53, x + 0.42, Y + 0.084, 1.66, BLUE)
    }
    pipe([x, y - 0.23, 1.22], [x, y + 1.27, 1.22], 0.213, 203, 16)
    wheel(x, y - 0.26, 1.22, 0.49, 6)
    papers(x + 0.89, y + 0.32, 0.991)
  }

  // The bindery, print room, public reading gallery and drawing studio.
  archive(0.65, 10.36, 0, 5)
  stacks(0.7, 10.83, 1.16, 6, 4)
  press(3.71, 6.36)
  table(0.79, 3.08, 0, 3.6, 1.24, 0.91)
  for (const y of [3.7, 6.61, 9.35]) pendant(3.76, y, 2.92, 3.79)
  for (let i = 0; i < 9; i++) {
    const x = 0.78 + (i % 3) * 0.27
    const y = 7.79 + Math.floor(i / 3) * 0.27
    const z = 1.13 + random() * 0.66
    pipe([x, y, 0], [x, y, z], 0.12, 244)
    pipe([x, y, z], [x, y, z + 0.005], 0.052, 89)
  }
  archive(8.05, 12.62, 0, 4)
  press(10.98, 9.45)
  press(10.98, 5.79)
  for (const y of [2.4, 5.86, 9.59, 12.98]) pendant(11, y, 2.68, DECK - 0.26)
  stacks(7.99, 11.41, DECK, 6, 7)
  for (const y of [1.32, 6.29]) {
    table(8.76, y, DECK, 4.77, 1.37, 0.77)
    for (const x of [9.44, 10.99, 12.54]) {
      chair(x, y - 0.28, DECK, -1, BLUE)
      chair(x, y + 1.65, DECK, 1, 116)
      papers(x - 0.18, y + 0.24, DECK + 0.78)
      pendant(x, y + 0.68, DECK + 2.13, EAVE - 0.05)
    }
  }
  table(15.56, 1.34, 0, 4.53, 1.73, 0.95)
  for (const x of [16.12, 17.68, 19.24]) {
    chair(x, 3.34, 0, 1, 102)
    papers(x - 0.1, 2, 0.954)
  }
  archive(15.18, 12.96, 0, 4)
  for (const x of [15.82, 18.06, 20.3]) {
    pendant(x, 9.97, 5.32, EAVE - 0.05)
    pendant(x, 3.48, 5.32, EAVE - 0.05)
  }
  stacks(21.86, 11.99, 0, 6, 6)
  archive(22.78, 8.44, 0, 3)
  for (const x of [22.96, 24.27, 25.55]) {
    papers(x, 8.66, 1.17)
    pendant(x + 0.37, 8.73, 2.57, DECK - 0.26)
  }
  for (const y of [1.27, 5.67]) {
    table(22.84, y, 0, 4.26, 1.29, 0.92)
    for (const x of [23.49, 24.76, 26.11]) {
      chair(x, y - 0.26, 0, -1, 114)
      papers(x - 0.32, y + 0.42, 0.93)
    }
  }
  archive(22.24, 12.09, DECK, 4)
  for (const y of [1.8, 5.96, 9.57]) {
    for (const x of [23.17, 25.85]) {
      table(x - 0.86, y, DECK, 1.72, 0.87, 0.86)
      // Inclined drawing boards and parallel rulers.
      beam([x, y - 0.04, DECK + 0.89], [x, y + 0.95, DECK + 1.31], 1.75, 0.061, 254, 0.52)
      beam([x - 0.85, y + 0.21, DECK + 1.04], [x + 0.85, y + 0.21, DECK + 1.04], 0.084, 0.04, 111)
      chair(x, y - 0.44, DECK, -1, BLUE)
      pendant(x, y + 0.37, DECK + 2.29, EAVE - 0.05)
    }
  }
  for (const x of [8.14, 14.54, 21.44, 27.91]) {
    line([x, 0.39, 0.008], [x, 14.06, 0.008], 0.44, 0.32)
  }
  for (let i = 0; i < 9; i++) {
    const y = i * 1.6
    line([7.75, y, 0.008], [28.2, y, 0.008], 0.43, 0.31)
    for (const x of [7.85, 21.69]) line([x, y, DECK + 0.008], [x + 6.35, y, DECK + 0.008], 0.47, 0.32)
  }

  // Scale figures. Each pose has a bearing, a stride and a slight lean.
  function visitor(x: number, y: number, z: number, angle: number, gait: number, shirt: number, height = 1) {
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    const p = (a: number, b: number, h: number): P => [
      x + height * (a * c - b * s), y + height * (a * s + b * c), z + h * height,
    ]
    for (const side of [-1, 1]) {
      const l = side * 0.089
      const foot = side * gait
      const knee = side * gait * 0.43 + 0.05
      pipe(p(foot, l, 0.084), p(foot + 0.134, l, 0.065), 0.062, 38, 6, 0.055)
      pipe(p(foot, l, 0.11), p(knee, l, 0.52), 0.055, 61, 7, 0.081)
      pipe(p(knee, l, 0.5), p(0, l, 0.93), 0.081, 62, 7, 0.096)
      pipe(p(0.021, l * 2, 1.39), p(-foot * 0.48, l * 2.3, 1.09), 0.063, shirt, 7, 0.055)
      pipe(p(-foot * 0.48, l * 2.3, 1.1), p(0.055 - foot, l * 2.22, 0.83), 0.053, 111, 6, 0.041)
    }
    pipe(p(0, 0, 0.84), p(0.032, 0, 1.39), 0.158, shirt, 9, 0.199)
    pipe(p(0.032, 0, 1.39), p(0.037, 0, 1.475), 0.192, shirt, 9, 0.094)
    pipe(p(0.037, 0, 1.46), p(0.075, 0, 1.57), 0.069, 128, 7)
    pipe(p(0.069, 0, 1.52), p(0.067, 0, 1.665), 0.078, 138, 8, 0.104)
    pipe(p(0.044, 0, 1.63), p(0.041, 0, 1.749), 0.118, 47, 9, 0.077)
  }
  visitor(5.89, 6.32, 0, 2.76, 0.074, 108)
  visitor(12.94, 8.32, 0, 4.38, 0.17, 211, 0.98)
  visitor(13.13, 9.85, DECK, 1.94, 0.122, 70, 0.94)
  visitor(17.91, 12.48, DECK, -0.22, 0.26, 95)
  visitor(19.62, 9.73, 0, 3.63, 0.21, 166)
  visitor(23.62, 8.29, DECK, 0.21, 0.12, 112)
  visitor(26.63, 7.86, 0, 1.76, 0.085, 77, 0.96)
  visitor(16.08, 0.92, 0, -0.25, 0.21, 67, 1.02)

  // The forecourt stays in place, giving the section a ground datum.
  fixed = true
  for (const [x, y, X, Y] of [[0, 1.9, 7.52, 11.6], [7.5, 0, 28.5, BACK]]) {
    line([x, y, GROUND], [X, y, GROUND], 0.82, 0.38)
    line([x, y, GROUND], [x, Y, GROUND], 0.82, 0.38)
    line([X, y, GROUND], [X, Y, GROUND], 0.82, 0.38)
    line([x + 0.24, y + 0.23, GROUND], [X - 0.24, y + 0.23, GROUND], 0.51, 0.27)
  }
  for (const x of [7.5, 14.5, 21.5, 28.5]) {
    for (let i = 0; i < 4; i++) {
      const y = 0.1 + i * 3.55
      box(x - 0.087, y - 0.087, GROUND - 0.01, x + 0.087, y + 0.087, GROUND + 0.006, 211, 0.25)
    }
  }
  for (let i = 0; i < 3; i++) {
    box(14.55, -1.02 + i * 0.34, GROUND, 21.45, -0.68 + i * 0.34, GROUND + 0.12 * (i + 1), 239)
    box(1.05, 0.88 + i * 0.34, GROUND, 6.63, 1.22 + i * 0.34, GROUND + 0.12 * (i + 1), 239)
  }
  function bicycle(x: number, y: number) {
    const at = (u: number, z: number): P => [x + u, y, GROUND + z]
    for (const u of [0, 1.08]) wheel(x + u, y, GROUND + 0.344, 0.344, 10)
    for (const [u, z, v, Z] of [
      [0, 0.34, 0.38, 0.85], [0.38, 0.85, 0.52, 0.35], [0, 0.34, 0.52, 0.35],
      [0.52, 0.35, 0.91, 0.86], [0.38, 0.85, 0.91, 0.86], [0.87, 1.02, 1.08, 0.34],
      [0.87, 1.02, 1.01, 1.06], [0.38, 0.85, 0.33, 1],
    ]) line(at(u, z), at(v, Z), 1.45, 0.92)
    beam(at(0.25, 1), at(0.47, 1), 0.1, 0.058, STEEL)
    beam([x + 1.01, y - 0.26, GROUND + 1.06], [x + 1.01, y + 0.26, GROUND + 1.06], 0.036, 0.036, STEEL)
  }
  bicycle(1.38, 0.46)
  bicycle(2.15, -0.15)
  visitor(5.56, 0.24, GROUND, -0.15, 0.25, 100)
  visitor(13.24, -0.44, GROUND, 0.41, 0.29, 132, 0.97)
  // Fine, irregular branches keep the small plane tree distinct from steel.
  const treeBase: P = [-0.64, 2.43, GROUND]
  const fork: P = [-0.56, 2.4, 1.16]
  pipe(treeBase, fork, 0.094, 112, 7, 0.061)
  for (let i = 0; i < 15; i++) {
    const angle = 2.4 * i
    const r = 0.37 + random() * 1.01
    const crown: P = [-0.56 + r * Math.cos(angle), 2.4 + r * Math.sin(angle), 3.95 - r * 0.93 + 0.72 * random()]
    const knee = plus(plus(times(fork, 0.59), times(crown, 0.41)), [random() * 0.21 - 0.11, random() * 0.18, 0.24])
    line(fork, knee, 1.43, 0.72)
    line(knee, crown, 0.89, 0.73)
    for (let j = 0; j < 9; j++) {
      const tip = plus(crown, [random() - 0.5, random() - 0.5, random() * 0.79 - 0.22])
      line(plus(times(knee, 0.35), times(crown, 0.65)), tip, 0.61, 0.54)
      for (let k = 0; k < 7; k++) {
        const p = plus(tip, [random() * 0.38 - 0.19, random() * 0.38 - 0.19, random() * 0.35 - 0.18])
        line(p, plus(p, [random() * 0.21 - 0.1, random() * 0.23 - 0.11, random() * 0.14]), 1.1 + random() * 2.8, 0.12 + random() * 0.28)
      }
    }
  }

  return { solids, strokes }
}

const SUN_X = 0.39
const SUN_Y = 0.51
const FAR = -32768
const AXIS = 30.23

// The same orthographic projection drives the drawing, its drag target and
// the pointer's conversion back from CSS pixels to metres.
function framing(width: number, height: number, elevation: number) {
  const portrait = clamp((1.38 - width / height) / 0.85, 0, 1)
  const angle = (30 + portrait * 24) * (1 - elevation) * Math.PI / 180
  const tilt = (24 + portrait * 18) * (1 - elevation) * Math.PI / 180
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const h = Math.sin(tilt)
  const g = Math.cos(tilt)
  const bounds = [
    [-2.32, 1.04, 4], [0, 11.6, 4.36], [1.01, -0.5, GROUND], [7.46, 14.54, 7.65],
    [8.72, 11.95, 10.96], [14.7, 14.58, 9.97], [28.7, 14.58, 9.97], [28.9, -0.17, GROUND],
    [AXIS, 0, GROUND], [AXIS, END, GROUND], [21.45, -1.04, GROUND],
  ]
  let l = Infinity
  let r = -Infinity
  let t = Infinity
  let b = -Infinity
  for (const [x, y, z] of bounds) {
    const u = c * x + s * y
    const v = (s * x - c * y) * h - z * g
    l = Math.min(l, u)
    r = Math.max(r, u)
    t = Math.min(t, v)
    b = Math.max(b, v)
  }
  const gutter = clamp(width * 0.037, 15, 76)
  const top = Math.max(height * 0.052, 17) + portrait * Math.min(height * 0.18, 139)
  const bottom = Math.max(height * 0.063, 25) + portrait * Math.min(height * 0.094, 96)
  const scale = Math.min((width - 2 * gutter - 7) / (r - l), (height - top - bottom) / (b - t))
  const ox = (width - 7 - (l + r) * scale) / 2
  const oy = (height + top - bottom - (t + b) * scale) / 2
  const at = (x: number, y: number, z: number): [number, number] => [
    ox + (x * c + y * s) * scale, oy + ((x * s - y * c) * h - z * g) * scale,
  ]
  return { c, s, h, g, scale, ox, oy, at }
}

type Frame = ReturnType<typeof framing>

// Scan-convert a triangle into a depth buffer. The sun and the glass use
// depth-only buffers. The opaque pass also remembers the visible material.
function triangle(
  depth: Float32Array, shades: Uint16Array | null, w: number, h: number, tone: number,
  ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number,
) {
  let tmp: number
  if (by < ay) {
    tmp = ax; ax = bx; bx = tmp
    tmp = ay; ay = by; by = tmp
    tmp = az; az = bz; bz = tmp
  }
  if (cy < by) {
    tmp = bx; bx = cx; cx = tmp
    tmp = by; by = cy; cy = tmp
    tmp = bz; bz = cz; cz = tmp
  }
  if (by < ay) {
    tmp = ax; ax = bx; bx = tmp
    tmp = ay; ay = by; by = tmp
    tmp = az; az = bz; bz = tmp
  }
  const start = Math.max(0, Math.ceil(ay))
  const end = Math.min(h, Math.ceil(cy))
  if (start >= end) return
  const slope = (cx - ax) / (cy - ay)
  const dz = (cz - az) / (cy - ay)
  const split = bx - ax - (by - ay) * slope
  if (Math.abs(split) < 0.00001) return
  const dd = (bz - az - (by - ay) * dz) / split
  const first = by === ay ? 0 : (bx - ax) / (by - ay)
  const last = cy === by ? 0 : (cx - bx) / (cy - by)
  for (let y = start; y < end; y++) {
    const a = ax + (y - ay) * slope
    const b = y < by ? ax + (y - ay) * first : bx + (y - by) * last
    const x = Math.max(0, Math.ceil(Math.min(a, b)))
    const X = Math.min(w, Math.ceil(Math.max(a, b)))
    let d = az + (y - ay) * dz + (x - a) * dd
    const right = y * w + X
    for (let i = y * w + x; i < right; i++, d += dd) {
      if (d > depth[i]) {
        depth[i] = d
        if (shades) shades[i] = tone
      }
    }
  }
}

function hollow(a: number, b: number, d: number, strength: number) {
  return Math.abs(a - d) > 1.25 || Math.abs(b - d) > 1.25
    ? 0 : Math.min(1, Math.max(0, (a + b - 2 * d) * strength))
}

class Plate {
  readonly w: number
  readonly h: number
  readonly ratio: number
  readonly detail: boolean
  private readonly depth: Float32Array
  private readonly glass: Float32Array
  private readonly paint: Uint16Array
  private readonly sun: Float32Array
  private readonly sw: number
  private readonly sh: number
  private readonly k: number
  private readonly image: ImageData
  private readonly xy = new Float64Array(256)

  constructor(width: number, height: number, ratio: number, detail: boolean) {
    this.ratio = ratio
    this.detail = detail
    this.w = Math.round(width * ratio)
    this.h = Math.round(height * ratio)
    this.depth = new Float32Array(this.w * this.h)
    this.glass = new Float32Array(this.w * this.h)
    this.paint = new Uint16Array(this.w * this.h)
    this.image = new ImageData(this.w, this.h)
    this.k = detail ? 49 : 23
    this.sw = 39 * this.k
    this.sh = 26 * this.k
    this.sun = new Float32Array(this.sw * this.sh)
  }

  private polygon(f: Frame, points: P[], normal: P, value: number, glass: boolean) {
    const { c, s, g, h } = f
    const [nx, ny, nz] = normal
    const visible = glass || (nx * s - ny * c) * g + nz * h > 0.00001
    const lit = !glass && nz - SUN_X * nx - SUN_Y * ny > 0.00001
    if ((!visible && !lit) || points.length < 3) return
    const scale = f.scale * this.ratio
    const ox = f.ox * this.ratio
    const oy = f.oy * this.ratio
    const a = this.xy
    for (let j = 0; j < points.length; j++) {
      const p = points[j]
      const x = p[0], y = p[1], z = p[2]
      const i = j * 6
      if (visible) {
        const q = s * x - c * y
        a[i] = ox + scale * (x * c + y * s)
        a[i + 1] = oy + scale * (q * h - z * g)
        a[i + 2] = q * g + z * h
      }
      if (lit) {
        a[i + 3] = (x + z * SUN_X + 3) * this.k
        a[i + 4] = (y + z * SUN_Y + 3) * this.k
        a[i + 5] = z
      }
    }
    for (let j = 2; j < points.length; j++) {
      const i = j * 6
      if (visible) {
        triangle(glass ? this.glass : this.depth, glass ? null : this.paint, this.w, this.h, value,
          a[0], a[1], a[2], a[i - 6], a[i - 5], a[i - 4], a[i], a[i + 1], a[i + 2])
      }
      if (lit) {
        triangle(this.sun, null, this.sw, this.sh, 0, a[3], a[4], a[5],
          a[i - 3], a[i - 2], a[i - 1], a[i + 3], a[i + 4], a[i + 5])
      }
    }
  }

  private solid(f: Frame, item: Solid, cut: number) {
    if (!item.fixed && item.back < cut) return
    if (item.fixed || item.front >= cut) {
      for (const face of item.facets) this.polygon(f, face.points, face.normal, face.tone, item.glass)
      return
    }
    // Clip every face, then order the unique intersections around their
    // centroid to build the actual cross-section, including angled members.
    const cap: P[] = []
    for (const face of item.facets) {
      const pts: P[] = []
      let a = face.points[face.points.length - 1]
      for (const b of face.points) {
        if ((a[1] >= cut) !== (b[1] >= cut)) {
          const hit = onPlane(a, b, cut)
          pts.push(hit)
          if (!item.glass && !cap.some(p => Math.abs(hit[0] - p[0]) + Math.abs(hit[2] - p[2]) < 0.00001)) cap.push(hit)
        }
        if (b[1] >= cut) pts.push(b)
        a = b
      }
      this.polygon(f, pts, face.normal, face.tone, item.glass)
    }
    if (cap.length > 2) {
      const mid = times(cap.reduce(plus), 1 / cap.length)
      cap.sort((a, b) => Math.atan2(a[2] - mid[2], a[0] - mid[0]) - Math.atan2(b[2] - mid[2], b[0] - mid[0]))
      this.polygon(f, cap, [0, -1, 0], item.section ? CUT : item.facets[0].tone, false)
    }
  }

  private illuminate(f: Frame) {
    const { c, s, h, g } = f
    const w = this.w, height = this.h
    const depth = this.depth, paint = this.paint, sun = this.sun
    const { sw, sh, k } = this
    const rgba = this.image.data
    const scale = f.scale * this.ratio
    const ox = f.ox * this.ratio, oy = f.oy * this.ratio
    const a = Math.max(1, Math.round(scale * 0.092))
    const b = Math.max(2, Math.round(scale * 0.235))
    const bias = 1.85 / k
    const edge = 4.35 / scale
    const full = this.detail
    for (let y = 0; y < height; y++) {
      const v = (y - oy) / scale
      const groundDepth = h > 0.0005 ? (GROUND + g * v) / h : FAR
      for (let x = 0, i = y * w; x < w; x++, i++) {
        const code = paint[i]
        const d = code ? depth[i] : groundDepth
        const u = (x - ox) / scale
        const q = v * h + d * g
        const z = code ? d * h - v * g : GROUND
        const sx = (u * c + s * q + z * SUN_X + 3) * k
        const sy = (u * s - c * q + z * SUN_Y + 3) * k
        let shadow = 0
        if (sx > 3 && sy > 3 && sx < sw - 3 && sy < sh - 3) {
          const index = Math.round(sx) + Math.round(sy) * sw
          const test = z + bias
          if (!full) {
            shadow = sun[index] > test ? 1 : 0
          } else {
            shadow = ((sun[index] > test ? 4 : 0) +
              (sun[index + 1] > test ? 1 : 0) + (sun[index - 1] > test ? 1 : 0) +
              (sun[index - sw] > test ? 1 : 0) + (sun[index + sw] > test ? 1 : 0)) * 0.125
            if (!code && sx > 12 && sy > 12 && sx < sw - 12 && sy < sh - 12) {
              // Soften the shadow on the paper, retaining a contact edge.
              let blur = 0
              for (let t = -8; t <= 8; t += 4) {
                for (let j = -8; j <= 8; j += 4) {
                  if (sun[index + t * sw + j] > test) blur++
                }
              }
              shadow = shadow * 0.29 + blur * 0.0284
            }
          }
        }
        let red: number, green: number, blue: number
        if (!code) {
          const fade = clamp((h - 0.005) * 7, 0, 1)
          const shade = shadow * fade
          red = 237 - shade * 44
          green = 241 - shade * 39
          blue = 245 - shade * 32
        } else if (code === CUT) {
          red = 18
          green = 78
          blue = 251
        } else {
          let light = 1 - shadow * 0.188
          if (x > b && x < w - b && y > b && y < height - b) {
            const nearest = Math.min(depth[i - w], depth[i + 1], depth[i - 1], depth[i + w])
            if (d - nearest > edge) light *= full ? 0.74 : 0.84
            if (full) {
              const contact = hollow(depth[i - a], depth[i + a], d, 8) +
                hollow(depth[i - a * w], depth[i + a * w], d, 8) +
                hollow(depth[i - b], depth[i + b], d, 3.2) +
                hollow(depth[i - b * w], depth[i + b * w], d, 3.2)
              light *= 1 - contact * 0.052
            }
          }
          if (code > 255) {
            const val = (code - 256) * light
            red = 13 + val * 0.034
            green = 19 + val * 0.249
            blue = 60 + val * 0.785
          } else {
            const val = code * light
            const cool = Math.min(1, (259 - val) / 63, val / 65)
            red = val - 9 * cool
            green = val - 1 * cool
            blue = val + 8 * cool
          }
        }
        if (this.glass[i] > d + 0.006) {
          const paneH = this.glass[i] * h - v * g
          const reflection = (u + paneH * 0.89 + 64) % 4.4
          const bright = reflection < 0.44 || (reflection > 0.59 && reflection < 0.69)
          const alpha = bright ? 0.49 : 0.39
          const sky = bright ? 201 : 136 + paneH * 2.6
          red += (sky - red) * alpha
          green += (sky + 23 - green) * alpha
          blue += (sky + 43 - blue) * alpha
        }
        const j = i * 4
        rgba[j] = red
        rgba[j + 1] = green
        rgba[j + 2] = blue
        rgba[j + 3] = 255
      }
    }
  }

  // Linework is depth-tested at each sample. A book spine, window mullion
  // or spoke behind the cut therefore never shows through an opaque wall.
  private ink(f: Frame, stroke: Stroke, cut: number) {
    let { a, b } = stroke
    if (!stroke.fixed) {
      if (a[1] < cut && b[1] < cut) return
      if (a[1] < cut) a = onPlane(a, b, cut)
      if (b[1] < cut) b = onPlane(a, b, cut)
    }
    const { c, s, h, g } = f
    const ratio = this.ratio
    const k = f.scale * ratio
    const qa = a[0] * s - a[1] * c, qb = b[0] * s - b[1] * c
    const xa = f.ox * ratio + (a[0] * c + a[1] * s) * k
    const ya = f.oy * ratio + (qa * h - a[2] * g) * k
    const xb = f.ox * ratio + (b[0] * c + b[1] * s) * k
    const yb = f.oy * ratio + (qb * h - b[2] * g) * k
    const za = qa * g + a[2] * h, zb = qb * g + b[2] * h
    const vertical = Math.abs(xb - xa) < Math.abs(yb - ya)
    const m = vertical ? ya : xa, n = vertical ? yb : xb
    if (Math.abs(m - n) < 0.001) return
    const y0 = vertical ? xa : ya
    const slope = ((vertical ? xb : yb) - y0) / (n - m)
    const ds = (zb - za) / (n - m)
    const thickness = stroke.pen * ratio * Math.sqrt(1 + slope * slope) * clamp(f.scale / 29, 0.53, 1.13)
    const extent = 0.5 + thickness / 2
    const begin = Math.max(0, Math.ceil(Math.min(m, n)))
    const end = Math.min(vertical ? this.h : this.w, Math.ceil(Math.max(m, n)))
    const data = this.image.data
    const zBias = 0.012 + 0.91 / k
    for (let j = begin; j < end; j++) {
      const y = y0 + (j - m) * slope
      const z = za + (j - m) * ds + zBias
      const low = Math.max(0, Math.ceil(y - extent))
      const high = Math.min(vertical ? this.w : this.h, y + extent)
      for (let q = low; q < high; q++) {
        const i = vertical ? q + j * this.w : j + q * this.w
        if (z < this.depth[i]) continue
        const amount = Math.min(1, thickness, extent - Math.abs(y - q)) * stroke.opacity * (this.glass[i] > z ? 0.43 : 1)
        const o = 4 * i
        data[o] += (19 - data[o]) * amount
        data[o + 1] += (36 - data[o + 1]) * amount
        data[o + 2] += (53 - data[o + 2]) * amount
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, model: Model, f: Frame, cut: number) {
    this.depth.fill(FAR)
    this.glass.fill(FAR)
    this.sun.fill(FAR)
    this.paint.fill(0)
    for (const item of model.solids) this.solid(f, item, cut)
    this.illuminate(f)
    for (const stroke of model.strokes) this.ink(f, stroke, cut)
    if (ctx.canvas.width !== this.w || ctx.canvas.height !== this.h) {
      ctx.canvas.width = this.w
      ctx.canvas.height = this.h
    }
    ctx.putImageData(this.image, 0, 0)
  }
}

function guide(ctx: CanvasRenderingContext2D, ratio: number, f: Frame, cut: number, moving: boolean, custom: boolean) {
  const opacity = clamp(f.h * 5, 0, 1)
  if (!opacity) return
  const left = custom || (cut >= 1.9 && cut <= 11.6) ? -0.5 : 6.95
  const a = f.at(left, cut, GROUND)
  const b = f.at(AXIS, cut, GROUND)
  ctx.save()
  ctx.scale(ratio, ratio)
  ctx.globalAlpha = opacity
  if (moving) {
    ctx.beginPath()
    ctx.moveTo(...a)
    ctx.lineTo(...f.at(left, cut, 10.46))
    ctx.lineTo(...f.at(AXIS, cut, 10.46))
    ctx.lineTo(...b)
    ctx.closePath()
    ctx.fillStyle = 'rgba(20, 84, 255, .053)'
    ctx.strokeStyle = 'rgba(20, 84, 255, .47)'
    ctx.lineWidth = 1
    ctx.fill()
    ctx.stroke()
  }
  ctx.strokeStyle = '#124efb'
  ctx.lineWidth = 1.35
  ctx.beginPath()
  ctx.moveTo(...a)
  ctx.lineTo(...b)
  ctx.stroke()
  ctx.globalAlpha *= moving ? 0.78 : 0.44
  ctx.lineWidth = 1.18
  ctx.setLineDash([3.5, 4])
  ctx.beginPath()
  ctx.moveTo(...f.at(AXIS, 0, GROUND))
  ctx.lineTo(...f.at(AXIS, END, GROUND))
  ctx.stroke()
  ctx.restore()
}

export type SectionView = 'axonometric' | 'elevation'

export type SectionProps = {
  title?: ReactNode
  description?: ReactNode
  className?: string
  /** Replaces the printworks. Keep the callback stable until the geometry changes. */
  buildModel?: SectionModelBuilder
  /** Accessible description of the drawing, separate from the visible instructions. */
  modelDescription?: string
  /** Metres measured from the front of the press hall, from 0 to 13.6. */
  initialDepth?: number
  initialView?: SectionView
  /** Duration of a complete guided pass, in seconds. */
  tourDuration?: number
  onDepthChange?: (metres: number) => void
}

type Controls = {
  play: () => void
  view: () => void
  seek: (value: number) => void
  replace: (build?: SectionModelBuilder) => void
}

function smooth(t: number) {
  return t * t * (3 - 2 * t)
}

function safeCut(n: number) {
  return Number.isFinite(n) ? clamp(n, 0, END) : START
}

export function Section({
  title = 'Section',
  description,
  buildModel,
  modelDescription,
  initialDepth = START,
  initialView = 'axonometric',
  tourDuration = 19,
  onDepthChange,
  className,
}: SectionProps) {
  const host = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const grip = useRef<HTMLDivElement>(null)
  const range = useRef<HTMLInputElement>(null)
  const readout = useRef<HTMLOutputElement>(null)
  const actions = useRef<Controls | null>(null)
  const initial = useRef({ depth: safeCut(initialDepth), elevation: initialView === 'elevation' })
  const settings = useRef({ tourDuration, onDepthChange })
  const [playing, setPlaying] = useState(false)
  const [flat, setFlat] = useState(initial.current.elevation)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    settings.current = { tourDuration, onDepthChange }
  }, [tourDuration, onDepthChange])

  useEffect(() => {
    const root = host.current!
    const image = canvas.current!
    const holder = stage.current!
    const handle = grip.current!
    const slider = range.current!
    const output = readout.current!
    const ctx = image.getContext('2d', { alpha: false })
    if (!ctx) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(motion.matches)
    let cut = initial.current.depth
    let elevation = initial.current.elevation ? 1 : 0
    let target = elevation
    let turnFrom = elevation
    let turnElapsed = 0
    let turning = false
    let tourActive = false
    let tourElapsed = 0
    let tourPath: number[] = []
    let width = 0, height = 0, frameId = 0, last = 0, refineTimer = 0
    let nextVisible = !('IntersectionObserver' in window)
    let scrolling = false
    let model: Model | undefined
    let builder: SectionModelBuilder | undefined
    let preview: Plate | undefined
    let final: Plate | undefined
    let drag: { id: number; x: number; y: number; start: number; dx: number; dy: number } | undefined

    function schedule() {
      if (!frameId && nextVisible && !document.hidden && width > 1 && height > 1) {
        frameId = window.requestAnimationFrame(render)
      }
    }

    function updateDepth(n: number) {
      const prev = cut
      cut = safeCut(n)
      const text = cut.toFixed(1)
      const value = text + ' m'
      if (output.value !== value) output.value = value
      slider.value = text
      slider.setAttribute('aria-valuetext', value)
      slider.style.setProperty('--sw-fill', String(100 * cut / END) + '%')
      if (Math.round(prev * 100) !== Math.round(cut * 100)) {
        settings.current.onDepthChange?.(Math.round(cut * 100) / 100)
      }
    }

    function pause(reset: boolean) {
      tourActive = false
      setPlaying(false)
      if (reset) {
        tourElapsed = 0
        tourPath = []
      }
    }

    function play() {
      if (motion.matches) {
        const presets = [0, 2.55, START, 6.92, 8.44, 11.3]
        updateDepth(presets.find(n => n > cut + 0.01) ?? 0)
      } else if (tourActive) {
        pause(false)
      } else {
        if (!tourPath.length) tourPath = [cut, 0, START, 7.92, 11.3, cut]
        tourActive = true
        setPlaying(true)
        last = performance.now()
      }
      schedule()
    }

    function view() {
      turnFrom = elevation
      target = target ? 0 : 1
      setFlat(target === 1)
      turnElapsed = 0
      turning = !motion.matches
      if (!turning) elevation = target
      last = performance.now()
      schedule()
    }

    function seek(value: number) {
      pause(true)
      updateDepth(value)
      scrolling = true
      window.clearTimeout(refineTimer)
      refineTimer = window.setTimeout(() => {
        scrolling = false
        schedule()
      }, 135)
      schedule()
    }
    actions.current = {
      play, view, seek,
      replace(build) {
        builder = build
        model = undefined
        schedule()
      },
    }

    function render(now: number) {
      frameId = 0
      if (!nextVisible || document.hidden || !ctx || width < 2 || height < 2) return
      const dt = last ? clamp(now - last, 0, 180) : 0
      last = now
      if (turning) {
        turnElapsed += dt
        const t = clamp(turnElapsed / 740, 0, 1)
        elevation = turnFrom + (target - turnFrom) * smooth(t)
        if (t >= 1) turning = false
      }
      if (tourActive) {
        tourElapsed += dt
        const seconds = settings.current.tourDuration
        const duration = Number.isFinite(seconds) ? Math.max(3, seconds) * 1000 : 19000
        const step = Math.min(5, tourElapsed / duration * 5)
        const i = Math.min(4, Math.floor(step))
        updateDepth(tourPath[i] + (tourPath[i + 1] - tourPath[i]) * smooth(step - i))
        if (step === 5) pause(true)
      }
      const live = Boolean(tourActive || turning || drag || scrolling)
      // Reuse two buffers during interaction. A still frame gets the larger
      // one, a finer shadow map and contact shading at two physical scales.
      if (!model) model = makeModel(builder)
      const area = width * height
      let paper: Plate
      if (live) {
        preview ??= new Plate(width, height, Math.min(1.3, Math.sqrt(730000 / area)), false)
        paper = preview
      } else {
        final ??= new Plate(width, height, Math.min(2.25, Math.sqrt(3300000 / area)), true)
        paper = final
      }
      const f = framing(width, height, elevation)
      paper.draw(ctx, model, f, cut)
      guide(ctx, paper.ratio, f, cut, Boolean(drag || scrolling), Boolean(builder))
      const [x, y] = f.at(AXIS, cut, GROUND)
      const angle = Math.atan2(-f.c * f.h, f.s)
      handle.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%) rotate(' + angle + 'rad)'
      handle.style.opacity = String(clamp(f.h * 5, 0, 1))
      handle.style.visibility = f.h < 0.012 ? 'hidden' : 'visible'
      if (tourActive || turning) schedule()
    }

    function grab(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0 || drag) return
      pause(true)
      const f = framing(width, height, elevation)
      const direct = e.target instanceof Node && handle.contains(e.target) && f.h > 0.07
      const x = f.scale * f.s
      const y = -f.scale * f.c * f.h
      const d = Math.max(1, x * x + y * y)
      drag = {
        id: e.pointerId, x: e.clientX, y: e.clientY, start: cut,
        dx: direct ? x / d : END / (width * 0.68), dy: direct ? y / d : 0,
      }
      holder.setPointerCapture(e.pointerId)
      holder.dataset.dragging = 'true'
      schedule()
    }

    function move(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return
      updateDepth(drag.start + (e.clientX - drag.x) * drag.dx + (e.clientY - drag.y) * drag.dy)
      schedule()
    }

    function release(e: PointerEvent) {
      if (drag?.id !== e.pointerId) return
      drag = undefined
      delete holder.dataset.dragging
      if (holder.hasPointerCapture(e.pointerId)) holder.releasePointerCapture(e.pointerId)
      schedule()
    }

    function motionChange() {
      setReduced(motion.matches)
      if (motion.matches) {
        pause(true)
        turning = false
        elevation = target
        schedule()
      }
    }

    function resize() {
      const w = root.clientWidth, h = root.clientHeight
      if (w === width && h === height) return
      width = w
      height = h
      preview = undefined
      final = undefined
      schedule()
    }

    function visibility() {
      last = 0
      if (!nextVisible || document.hidden) {
        window.cancelAnimationFrame(frameId)
        frameId = 0
        preview = undefined
        final = undefined
      } else schedule()
    }

    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
      nextVisible = entries[0].isIntersecting
      visibility()
    })
    observer?.observe(root)
    const size = new ResizeObserver(resize)
    size.observe(root)
    holder.addEventListener('pointerdown', grab)
    holder.addEventListener('pointermove', move)
    holder.addEventListener('pointerup', release)
    holder.addEventListener('pointercancel', release)
    holder.addEventListener('lostpointercapture', release)
    motion.addEventListener('change', motionChange)
    document.addEventListener('visibilitychange', visibility)
    updateDepth(cut)
    resize()
    return () => {
      actions.current = null
      observer?.disconnect()
      size.disconnect()
      window.cancelAnimationFrame(frameId)
      window.clearTimeout(refineTimer)
      motion.removeEventListener('change', motionChange)
      document.removeEventListener('visibilitychange', visibility)
      holder.removeEventListener('pointerdown', grab)
      holder.removeEventListener('pointermove', move)
      holder.removeEventListener('pointerup', release)
      holder.removeEventListener('pointercancel', release)
      holder.removeEventListener('lostpointercapture', release)
    }
  }, [])

  useEffect(() => {
    actions.current?.replace(buildModel)
  }, [buildModel])

  const playLabel = reduced ? 'Next section' : playing ? 'Pause tour' : 'Play tour'
  const viewLabel = flat ? 'Axonometric' : 'Elevation'
  const drawingLabel = modelDescription ?? (buildModel
    ? 'Architectural cutaway. Blue faces show where the section intersects the structure.'
    : 'Cutaway drawing of a printworks. A blue stair crosses a double-height press hall between a reading gallery and a drawing studio. Three sawtooth roofs admit light from above.')
  const dragHint = buildModel ? 'Drag the blue handle to move the cut.' : 'Drag the blue handle through the printworks.'
  const instructions = description === undefined
    ? (flat ? 'Drag left or right to move the cut.' : dragHint)
    : description
  return (
    <section ref={host} className={['sw-printworks', className].filter(Boolean).join(' ')} aria-label="Interactive architectural section">
      <div className="sw-stage" ref={stage}>
        <canvas
          ref={canvas}
          aria-label={drawingLabel}
          role="img"
        />
        <div ref={grip} className="sw-grip" data-section-handle="" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
            <path d="M4 13h18M10 7l-6 6 6 6m6-12 6 6-6 6" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <header className="sw-heading">
        <h2>{title}</h2>
        {instructions && <p>{instructions}</p>}
      </header>
      <div className="sw-bar">
        <div className="sw-transport">
          <button type="button" className="sw-play" data-section-play="" aria-label={playLabel} title={playLabel} onClick={() => actions.current?.play()}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              {playing ? <path d="M6 4h4v16H6zm8 0h4v16h-4z" /> : <path d="M7 3.9a.8.8 0 0 1 1.2-.7l13 8.1a.81.81 0 0 1 0 1.4l-13 8.1a.8.8 0 0 1-1.2-.7z" />}
              {reduced && <path d="M21 4h2v16h-2z" />}
            </svg>
          </button>
          <input
            ref={range}
            className="sw-depth"
            data-section-depth=""
            aria-label="Section depth in metres"
            type="range"
            min="0"
            max={END}
            step="0.1"
            defaultValue={initial.current.depth}
            onChange={event => actions.current?.seek(event.currentTarget.valueAsNumber)}
          />
          <output ref={readout} className="sw-reading" aria-live="off">{initial.current.depth.toFixed(1)} m</output>
        </div>
        <button type="button" className="sw-view" data-section-view="" aria-label={'Show ' + viewLabel.toLowerCase() + ' view'} title={viewLabel} onClick={() => actions.current?.view()}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" aria-hidden="true">
            {flat
              ? <path d="m16 2.7 12.2 6.8v13L16 29.3 3.8 22.5v-13L16 2.7Zm-12.2 6.8L16 16.3l12.2-6.8M16 16.3v13" />
              : <path d="M2.5 25V13l9-5v5l9-5v5l9-5v17h-27ZM7 25v-7h4v7m5-7h9m-9 3.5h9" />}
          </svg>
          <span>{viewLabel}</span>
        </button>
      </div>
    </section>
  )
}
