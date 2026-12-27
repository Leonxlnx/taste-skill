"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react"
import "./pivot.css"

export type PivotFinish = "Ember" | "Bone" | "Moss" | "Graphite"

export interface PivotSettings {
  /** Degrees above the horizontal, measured counterclockwise from the right. */
  shoulder: number
  forearm: number
  /** Height of the underside above the desktop in millimetres. */
  shelf: number
  finish: PivotFinish
  lit: boolean
}

export interface PivotResult extends PivotSettings {
  height: number
  clearance: number
  fits: boolean
}

export interface PivotProps {
  initial?: Partial<PivotSettings>
  onChange?: (result: PivotResult) => void
  className?: string
}

export const initialPivot: Readonly<PivotSettings> = {
  shoulder: 117, forearm: 18, shelf: 430, finish: "Moss", lit: true,
}

const DEG = Math.PI / 180
const PI = Math.PI
const LOWER = 251
const UPPER = 298
const HUB = 43
const SHELF_MIN = 200
const SHELF_MAX = 470
const SHOULDER_MIN = 87
const SHOULDER_MAX = 148
const FOREARM_MIN = -8
const FOREARM_MAX = 30
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))
const limit = (n: number, lo: number, hi: number, fallback: number) =>
  Number.isFinite(n) ? clamp(n, lo, hi) : fallback

// From the shadow edge of the enamel to a reflection of the softbox.
type Coat = readonly [string, string, string, string, string, string]
const finishes: Record<PivotFinish, Coat> = {
  Ember: ["#421508", "#8c1c09", "#cf2c0f", "#ee421a", "#ff7846", "#ffc9a1"],
  Bone: ["#5b5146", "#8e8173", "#c5b7a3", "#e7dcc8", "#fff4df", "#ffffff"],
  Moss: ["#071611", "#0c3327", "#155541", "#277258", "#679982", "#cfe5cc"],
  Graphite: ["#060708", "#111214", "#242629", "#393c3e", "#616362", "#bcbab2"],
}
const finishNames = Object.keys(finishes) as PivotFinish[]

type Point = { x: number; y: number }
type Size = { width: number; height: number }
type Angles = Pick<PivotSettings, "shoulder" | "forearm">

function normalize(props: Partial<PivotSettings>): PivotSettings {
  const p = { ...initialPivot, ...props }
  return {
    shoulder: limit(p.shoulder, SHOULDER_MIN, SHOULDER_MAX, initialPivot.shoulder),
    forearm: limit(p.forearm, FOREARM_MIN, FOREARM_MAX, initialPivot.forearm),
    shelf: 5 * Math.round(limit(p.shelf, SHELF_MIN, SHELF_MAX, initialPivot.shelf) / 5),
    finish: finishNames.includes(p.finish) ? p.finish : initialPivot.finish,
    lit: p.lit ?? initialPivot.lit,
  }
}

// Millimetres in the lamp's plane. Screen y increases towards the desk.
function joints({ shoulder, forearm }: Angles) {
  const foot = { x: 0, y: -HUB }
  const elbow = {
    x: LOWER * Math.cos(shoulder * DEG),
    y: -HUB - LOWER * Math.sin(shoulder * DEG),
  }
  const wrist = {
    x: elbow.x + UPPER * Math.cos(forearm * DEG),
    y: elbow.y - UPPER * Math.sin(forearm * DEG),
  }
  return { foot, elbow, wrist }
}

export function measurePivot(input: Partial<PivotSettings> = {}): PivotResult {
  const p = normalize(input)
  const { elbow, wrist } = joints(p)
  // The return stroke can put the elbow higher than the head.
  const height = Math.ceil(Math.max(19 - elbow.y, 14 - wrist.y))
  const clearance = p.shelf - height
  return { ...p, height, clearance, fits: clearance >= 0 }
}

function framing({ width: w, height: h }: Size, pose: PivotSettings) {
  const compact = w < 780 || w < h * 1.08
  const narrow = w < 510
  const margin = compact ? clamp(w * .061, 17, 40) : clamp(w * .056, 36, 124)
  const left = compact ? 10 : margin + 188
  const right = compact ? 49 : margin + 159
  const floor = compact ? h - clamp(h * .247, 138, 220) : h * .834
  const headroom = compact ? (narrow ? 219 : 260) : Math.max(84, h * .092)
  const s = Math.min((floor - headroom) / SHELF_MAX, (w - left - right) / (compact ? 540 : 660))
  const { foot, elbow, wrist } = joints(pose)
  // At phone widths follow half the arm travel, keeping the whole shade in shot.
  const follow = compact ? .52 : 0
  const anchor = (w + left - right) / 2 - (87 + 108 * follow) * s
  const ox = anchor - elbow.x * follow * s
  const project = (v: Point) => ({ x: ox + v.x * s, y: floor + v.y * s })
  const shelfY = floor - pose.shelf * s
  const shelfX = compact ? -42 : ox - 268 * s
  const railX = compact ? w - 24 : w - margin * .74 - 9
  return {
    s, ox, floor, w, h, follow, anchor, margin, compact, narrow,
    shelfY, shelfX, railX, foot, elbow, wrist, project,
  }
}
type Frame = ReturnType<typeof framing>

// For each possible shoulder angle the nearest wrist is on a circular arc.
// Minimize over the remaining degree of freedom, including the travel stops.
function solve(frame: Frame, target: Point): Angles {
  const x = (target.x - frame.anchor) / frame.s
  const y = (frame.floor - target.y) / frame.s - HUB
  function candidate(a: number) {
    const dx = x - (1 - frame.follow) * LOWER * Math.cos(a * DEG)
    const dy = y - LOWER * Math.sin(a * DEG)
    const b = clamp(Math.atan2(dy, dx) / DEG, FOREARM_MIN, FOREARM_MAX)
    const error = (angle: number) =>
      (dx - UPPER * Math.cos(angle * DEG)) ** 2 + (dy - UPPER * Math.sin(angle * DEG)) ** 2
    // Both endpoints can be nearer than the other side of the angular wrap.
    const other = b === FOREARM_MIN ? FOREARM_MAX : FOREARM_MIN
    const forearm = error(other) < error(b) ? other : b
    return { shoulder: a, forearm, error: error(forearm) }
  }
  let best = candidate(SHOULDER_MIN)
  for (let a = SHOULDER_MIN + 1; a <= SHOULDER_MAX; a++) {
    const next = candidate(a)
    if (next.error < best.error) best = next
  }
  let low = Math.max(SHOULDER_MIN, best.shoulder - 1)
  let high = Math.min(SHOULDER_MAX, best.shoulder + 1)
  for (let i = 0; i < 17; i++) {
    const step = (high - low) / 3
    const one = candidate(low + step)
    const two = candidate(high - step)
    if (one.error <= two.error) high -= step
    else low += step
    if (one.error < best.error) best = one
    if (two.error < best.error) best = two
  }
  return { shoulder: best.shoulder, forearm: best.forearm }
}

type Ctx = CanvasRenderingContext2D
type Ink = string | CanvasGradient | CanvasPattern
type Stops = readonly (readonly [number, string])[]

function shade(g: CanvasGradient, stops: Stops) {
  for (const [at, colour] of stops) g.addColorStop(at, colour)
  return g
}

function linear(c: Ctx, x0: number, y0: number, x1: number, y1: number, ...stops: Stops) {
  return shade(c.createLinearGradient(x0, y0, x1, y1), stops)
}

function oval(c: Ctx, x: number, y: number, rx: number, ry: number, ink: Ink) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, PI * 2)
  c.fillStyle = ink
  c.fill()
}

function pool(c: Ctx, x: number, y: number, rx: number, ry: number, ...stops: Stops) {
  c.save()
  c.translate(x, y)
  c.scale(rx, ry)
  oval(c, 0, 0, 1, 1, shade(c.createRadialGradient(0, 0, 0, 0, 0, 1), stops))
  c.restore()
}

function line(c: Ctx, from: Point, to: Point, width: number, ink: Ink) {
  c.lineWidth = width
  c.strokeStyle = ink
  c.beginPath()
  c.moveTo(from.x, from.y)
  c.lineTo(to.x, to.y)
  c.stroke()
}

function fill(c: Ctx, ink: Ink, x: number, y: number, w: number, h: number) {
  c.fillStyle = ink
  c.fillRect(x, y, w, h)
}

/** Repeated, seeded surface grain. Generated just once per mounted scene. */
function texture(c: Ctx) {
  const tile = c.canvas.ownerDocument.createElement("canvas")
  tile.width = tile.height = 193
  const tc = tile.getContext("2d")
  if (!tc) return null
  const pixels = tc.createImageData(193, 193)
  let seed = 85423
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (1664525 * seed + 1013904223) >>> 0
    const value = seed >>> 24
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value
    pixels.data[i + 3] = 255
  }
  tc.putImageData(pixels, 0, 0)
  return c.createPattern(tile, "repeat")
}

function room(c: Ctx, f: Frame, p: PivotResult) {
  const { w, h, ox, s, floor, wrist, shelfY, shelfX } = f
  const horizon = floor - 58 * s
  const lightX = ox + wrist.x * s
  const lightY = floor + (wrist.y + 79) * s
  // The key light enters through a tall window just outside the picture.
  fill(c, linear(c, 0, h * .4, w, h * .2,
    [0, "#eff0eb"], [.3, "#e1e4df"], [.69, "#ced3d1"], [1, "#b6c0bf"]), 0, 0, w, h)
  fill(c, linear(c, 0, 0, 0, horizon,
    [0, "#ffffff2c"], [.5, "#f7f4ed00"], [.92, "#424b4809"], [1, "#15221d14"]), 0, 0, w, horizon)
  const daylight = linear(c, w * .09, h * .76, w * .67, h * .24,
    [0, "#fffdf000"], [.2, "#fffdf000"], [.25, "#fffdf038"],
    [.31, "#fffdf038"], [.34, "#fffdf011"], [.38, "#fffdf03b"],
    [.66, "#fffdf033"], [.73, "#fffdf008"], [1, "#fffdf000"])
  fill(c, daylight, 0, 0, w, horizon)

  // Shelf contact and broad penumbra on the plaster.
  const sy = shelfY - 8 * s
  c.save()
  c.beginPath()
  c.rect(0, 0, w, horizon)
  c.clip()
  const fall = (f.compact ? 126 : 153) * s
  c.translate(shelfX + 21 * s, sy)
  c.transform(1, 0, .52, 1, 0, 0)
  fill(c, linear(c, 0, 0, 0, fall,
    [0, "#1c231e78"], [.2, "#28363151"], [.68, "#303c3829"],
    [.9, "#36433c13"], [1, "#36433c00"]), 0, 0, w + 160, fall)
  c.restore()

  if (p.lit) {
    pool(c, lightX, horizon, s * 337, s * 242,
      [0, "#ffe8a996"], [.48, "#ffde9873"], [1, "#f9cf7900"])
    const height = Math.max(12, horizon - lightY)
    if (height > 14) {
      c.save()
      c.translate(lightX, lightY)
      c.beginPath()
      c.moveTo(-92 * s, 0)
      c.lineTo(-92 * s - height * .63, height)
      c.lineTo(92 * s + height * .63, height)
      c.lineTo(92 * s, 0)
      c.closePath()
      c.clip()
      pool(c, 0, height * .75, 92 * s + height * .47, height * 1.3,
        [0, "#fff0bc61"], [.73, "#ffefba23"], [1, "#ffefba00"])
      c.restore()
    }
  }

  // Honed stone desktop with a softly reflected horizon.
  fill(c, linear(c, 0, horizon, 0, h,
    [0, "#bdb9ac"], [.025, "#d1cec0"], [.17, "#dad8cc"],
    [.63, "#e3e1d8"], [1, "#d8d7ce"]), 0, horizon, w, h - horizon)
  fill(c, linear(c, 0, horizon, w, h,
    [0, "#fff7e451"], [.6, "#fff4df0a"], [1, "#6e625317"]), 0, horizon, w, h - horizon)
  pool(c, w * .25, horizon, w * .63, h - horizon,
    [0, "#fff9e854"], [1, "#fff9e800"])
  if (p.lit) {
    const reach = -wrist.y - 78
    const breadth = (126 + reach * .58) * s
    pool(c, lightX + 18 * s, floor + 5 * s, breadth * 1.4, breadth * .33,
      [0, "#fff9dfed"], [.38, "#ffefcdd9"], [.77, "#ffdc8a47"], [1, "#ffdc8a00"])
    pool(c, lightX + 23 * s, floor + 3 * s, breadth * .88, breadth * .17,
      [0, "#fffffad9"], [.57, "#fff8de90"], [1, "#fff0c800"])
  }
}

function shelf(c: Ctx, f: Frame) {
  const { shelfX: x, shelfY: y, w, s } = f
  const width = w + 60 - x
  const lip = Math.max(13, s * 23)
  const depth = Math.max(8, Math.min(35, (f.floor - y - 122 * s) * .069))
  c.save()
  c.translate(x, y - depth)
  // End grain and a return underneath the slim ash board.
  c.beginPath()
  c.moveTo(-2, -lip)
  c.lineTo(27 * s, depth - lip)
  c.lineTo(27 * s, depth)
  c.lineTo(-2, 0)
  c.closePath()
  c.fillStyle = "#b09c7f"
  c.fill()
  c.beginPath()
  c.moveTo(-2, -.8)
  c.lineTo(27 * s, depth)
  c.lineTo(width, depth)
  c.lineTo(width, -1)
  c.closePath()
  c.fillStyle = linear(c, 0, 0, 0, depth,
    [0, "#887761"], [.18, "#7b6952"], [.95, "#5a4a37"], [1, "#4a3e31"])
  c.fill()
  fill(c, linear(c, 0, 0, width, 0,
    [0, "#f2dfbd"], [.47, "#decaab"], [1, "#cdb997"]), -2, -lip, width, lip)
  c.save()
  c.beginPath()
  c.rect(-2, -lip, width, lip)
  c.clip()
  for (let i = 0; i < 69; i++) {
    const v = -lip * (i / 68)
    c.beginPath()
    c.moveTo(-2, v)
    c.bezierCurveTo(width * .32, v + 3 * Math.sin(i * .15), width * .74,
      v + 3 * Math.sin(i * .4), width, v + .7 * Math.cos(i * .3))
    c.strokeStyle = i % 3 === 0 ? "#fff3ce29" : "#6b43241a"
    c.lineWidth = Math.max(.18, .32 + .3 * Math.sin(i * 42))
    c.stroke()
  }
  c.restore()
  fill(c, "#fff6dbb0", -2, -lip, width, 1.2)
  fill(c, "#ecd7b9", -2, -1.5, width, .8)
  fill(c, "#49362250", -2, -.7, width, .8)
  c.restore()
}

function cast(c: Ctx, f: Frame, coat: Coat) {
  // Project the lamp onto the worktop. The penumbra expands with source height.
  const shadow = (v: Point) => ({ x: v.x - v.y * .73, y: v.y * .102 })
  const a = shadow(f.foot)
  const b = shadow(f.elbow)
  const d = shadow(f.wrist)
  function sweep(start: Point, end: Point, size: number, strength: string) {
    c.save()
    c.translate(start.x, start.y)
    c.rotate(Math.atan2(end.y - start.y, end.x - start.x))
    const length = Math.hypot(end.x - start.x, end.y - start.y)
    pool(c, length * .5, 0, length * .64 + 9, size,
      [0, strength], [.41, strength], [1, "#392a1b00"])
    c.restore()
  }
  sweep(a, b, 11, "#593c262c")
  sweep(b, d, 17, "#634c2e1d")
  pool(c, d.x - 45, d.y + 5, 137, 27, [0, "#69462527"], [.5, "#6d4f301b"], [1, "#6d4f3000"])
  pool(c, 37, 2, 191, 32, [0, "#28180ec9"], [.34, "#351b1198"], [.7, "#41281b2a"], [1, "#35201500"])
  pool(c, 14, 14, 121, 21, [0, coat[2] + "67"], [.65, coat[2] + "2b"], [1, coat[2] + "00"])
  pool(c, 8, 1.5, 116, 22.5, [0, "#100d0bfa"], [.7, "#120c0be0"], [.87, "#26180daf"], [1, "#26180d00"])
}

function cable(c: Ctx, f: Frame) {
  const x = -f.ox / f.s - 26
  c.save()
  c.lineCap = "round"
  c.beginPath()
  c.moveTo(-76, -12)
  c.bezierCurveTo(-146, -11, -142, 1, -186, 6)
  c.bezierCurveTo(-250, 13, -312, -19, -376, -12)
  c.bezierCurveTo(-427, -7, -456, 25, Math.min(-500, x), 21)
  for (const [width, ink] of [[11, "#41302319"], [7.6, "#23150630"], [5.9, "#21190f66"]] as const) {
    c.strokeStyle = ink
    c.lineWidth = width
    c.stroke()
  }
  c.beginPath()
  c.moveTo(-76, -14)
  c.bezierCurveTo(-146, -13, -142, -1, -186, 4)
  c.bezierCurveTo(-250, 11, -312, -21, -376, -14)
  c.bezierCurveTo(-427, -9, -456, 23, Math.min(-500, x), 19)
  c.strokeStyle = "#242120"
  c.lineWidth = 5.2
  c.stroke()
  c.strokeStyle = "#5e5953"
  c.lineWidth = 2.4
  c.stroke()
  c.setLineDash([.44, 1.5])
  c.strokeStyle = "#17161591"
  c.lineWidth = 4.8
  c.stroke()
  c.restore()
}

function bodyPaint(c: Ctx, r: number, m: Coat) {
  return linear(c, -r, 0, r, 0,
    [0, m[1]], [.026, m[3]], [.094, m[4]], [.24, m[3]],
    [.52, m[2]], [.79, m[1]], [.945, m[0]], [1, m[2]])
}

function drum(c: Ctx, y: number, r: number, tilt: number, depth: number, side: Ink, top: Ink) {
  c.beginPath()
  c.ellipse(0, y + depth, r, r * tilt, 0, 0, PI)
  c.lineTo(-r, y)
  c.ellipse(0, y, r, r * tilt, 0, PI, 2 * PI)
  c.closePath()
  c.fillStyle = side
  c.fill()
  oval(c, 0, y, r, r * tilt, top)
}

function pedestal(c: Ctx, m: Coat, lit: boolean) {
  const top = linear(c, -74, -38, 71, -9,
    [0, m[5]], [.19, m[4]], [.57, m[3]], [.91, m[2]], [1, m[3]])
  drum(c, -4.7, 93, .185, 4.3, "#201f1d", "#191211")
  drum(c, -8, 98, .185, 3.8, bodyPaint(c, 98, m), m[0])
  drum(c, -19.2, 98.6, .18, 12.9, bodyPaint(c, 98.6, m), m[4])
  drum(c, -21.4, 97.4, .18, 2, linear(c, -92, 0, 95, 0,
    [0, m[4]], [.19, m[5]], [.53, m[3]], [.87, m[1]], [1, m[3]]), top)
  oval(c, 0, -22.1, 94.7, 16.8, top)
  pool(c, 4, -23.4, 62, 10.1,
    [0, m[0] + "ef"], [.45, m[0] + "93"], [1, m[0] + "00"])
  drum(c, -25.8, 28.7, .17, 3.4, bodyPaint(c, 29, m), m[1])
  drum(c, -28, 26.4, .17, 2.4, m[0], m[4])
  drum(c, -29, 23.8, .17, 1.9, m[3], m[4])
  // The socket takes the axle load just above the top plate.
  c.beginPath()
  c.moveTo(-20.5, -28)
  c.lineTo(-18, -44)
  c.lineTo(17.5, -44)
  c.lineTo(20, -28)
  c.quadraticCurveTo(0, -22.5, -20.5, -28)
  c.fillStyle = bodyPaint(c, 20, m)
  c.fill()

  c.save()
  c.translate(62, -18)
  pool(c, 3, 0, 18, 5, [0, m[0] + "aa"], [1, m[0] + "00"])
  drum(c, -1.6, 11.6, .27, 1.4, m[4], m[0])
  drum(c, -6.9, 9.2, .245, 5.2, linear(c, -10, 0, 9, 0,
    [0, "#342f28"], [.25, "#c8bcaa"], [.46, "#655c50"], [.79, "#2a2520"], [1, "#161512"]),
    "#e1dac9")
  oval(c, 0, -7, 8.3, 1.8, "#4e493e")
  if (lit) pool(c, 0, -7, 11, 5, [0, "#fffbb3ce"], [1, "#fffbb300"])
  oval(c, 0, -7, 3.1, 1.08, lit ? "#fffed3" : "#1d1b19")
  c.restore()
}

function beam(c: Ctx, from: Point, to: Point, r: number, m: Coat, lower: boolean) {
  c.save()
  c.translate(from.x, from.y)
  c.rotate(Math.atan2(to.y - from.y, to.x - from.x))
  const length = Math.hypot(to.x - from.x, to.y - from.y)
  // The two castings have a deep rounded back and a shallow chamfer facing us.
  const t = r * .93
  const side = linear(c, 0, -r, 0, r,
    [0, m[2]], [.025, m[4]], [.12, m[5]], [.17, m[4]], [.28, m[3]],
    [.61, m[2]], [.84, m[1]], [.92, m[0]], [.985, m[1]], [1, m[0]])
  c.beginPath()
  c.moveTo(0, -r)
  c.lineTo(length, -t)
  c.lineTo(length, t)
  c.lineTo(0, r)
  c.closePath()
  c.fillStyle = side
  c.fill()
  c.clip()
  fill(c, linear(c, 0, 0, length, 0,
    [0, m[0] + "a8"], [.115, m[1] + "00"], [.4, "#ffdeb60d"],
    [.82, m[5] + "18"], [.915, m[5] + "00"], [1, m[0] + "bd"]), 0, -r, length, 2 * r)
  line(c, { x: 0, y: r * .54 }, { x: length, y: t * .54 }, .85, m[0] + "77")
  line(c, { x: 0, y: r * .63 }, { x: length, y: t * .63 }, .76, m[4] + "70")
  for (const x of [lower ? 31 : 29, length - 26]) {
    fill(c, m[4] + "94", x + 1, -r, 1.15, 2 * r)
    fill(c, m[0] + "d6", x, -r, .96, 2 * r)
    fill(c, m[0] + "53", x - 1.8, -r, .7, 2 * r)
  }
  if (!lower) {
    // Narrow vents on the warmer, LED-side end of the extrusion.
    for (let i = 0; i < 7; i++) {
      const x = length - 41 - 3.6 * i
      line(c, { x, y: -.22 * r }, { x, y: .18 * r }, 1.55, m[4] + "96")
      line(c, { x: x + .42, y: -.28 * r }, { x: x + .42, y: .12 * r }, 1.45, m[0])
    }
  } else {
    c.save()
    c.translate(49, 1)
    c.rotate(PI)
    c.font = "bold 8px Arial, sans-serif"
    c.fillStyle = m[5] + "b7"
    c.fillText("Pivot", -16, 2.4)
    c.restore()
  }
  c.restore()
}

function bearing(c: Ctx, v: Point, r: number, m: Coat, angle: number) {
  c.save()
  c.translate(v.x, v.y)
  c.scale(r / 20, r / 20)
  // The foreshortened cylindrical housing, retaining washer and pin turn separately.
  oval(c, -3.2, 0, 19.8, 19.9, linear(c, 0, -20, 0, 20,
    [0, m[4]], [.14, m[5]], [.37, m[3]], [.72, m[1]], [.98, m[0]]))
  oval(c, .2, 0, 19.6, 19.8, linear(c, -11, -18, 9, 18,
    [0, m[5]], [.2, m[4]], [.58, m[2]], [.92, m[0]], [1, m[1]]))
  oval(c, 1.6, 0, 18.5, 18.8, linear(c, -16, -12, 14, 14,
    [0, m[4]], [.36, m[3]], [.71, m[2]], [1, m[1]]))
  oval(c, 2.4, 0, 14.4, 14.8, linear(c, -7, -15, 9, 14,
    [0, m[0]], [.53, m[1]], [.82, m[4]], [1, m[5]]))
  oval(c, 2.2, 0, 13.4, 13.8, m[0])
  oval(c, 2.7, -.1, 12.7, 13.1, linear(c, 0, -14, 0, 14,
    [0, "#3b372d"], [.14, "#d4cfc5"], [.33, "#7b7168"],
    [.59, "#251d17"], [.88, "#70675a"], [1, "#d7cdb5"]))
  c.translate(3.2, 0)
  oval(c, 0, 0, 11.9, 12.4, linear(c, -8, -11, 9, 12,
    [0, "#fffdf2"], [.21, "#bdb7aa"], [.48, "#d4cec1"], [1, "#82796b"]))
  for (let i = 0; i < 64; i++) {
    const a = i * PI / 32
    c.fillStyle = i % 2 ? "#352d2345" : "#fff3ca53"
    c.fillRect(Math.cos(a) * 11.35, Math.sin(a) * 11.7, .58, .54)
  }
  oval(c, 0, 0, 9.3, 9.65, linear(c, 0, -10, 0, 9, [0, "#837a6e"], [1, "#f5f0e2"]))
  oval(c, 0, 0, 8.5, 8.9, linear(c, -6, -8, 8, 6, [0, "#d9d3c7"], [1, "#ada799"]))
  c.rotate(-angle * DEG)
  c.lineCap = "round"
  line(c, { x: -5.3, y: .9 }, { x: 5.3, y: .9 }, 2, "#f4efdf")
  line(c, { x: -5.3, y: 0 }, { x: 5.3, y: 0 }, 1.9, "#3a3129")
  c.restore()
}

const reflectorTilt = (v: Point) => clamp((-v.y - 204) / 850, -.104, .235)

function reflector(c: Ctx, v: Point, m: Coat, lit: boolean) {
  c.save()
  c.translate(v.x, v.y)
  const tilt = reflectorTilt(v)
  const opening = Math.max(.002, tilt)
  const edge = 77
  const lens = lit ? "#fff6dc" : "#b8b1a3"
  if (lit) {
    pool(c, 0, edge + 10, 149, 74,
      [0, "#ffe492d1"], [.39, "#ffd17270"], [1, "#ffb13c00"])
  }
  // A short neck separates the self-levelling shade from the second arm.
  fill(c, linear(c, -9, 0, 9, 0, [0, "#625a51"], [.23, "#eae8d9"], [.6, "#70675d"], [1, "#241f1a"]),
    -9, 3, 18, 19)
  drum(c, 16, 17.7, .07, 15, bodyPaint(c, 18, m), m[3])
  drum(c, 19, 18.5, .069, 1.3, m[0], bodyPaint(c, 18, m))
  drum(c, 26, 22, .06, 3.9, bodyPaint(c, 22, m), m[1])
  for (let i = -16; i <= 16; i += 4) {
    fill(c, m[0] + "90", i, 21, 1.7, 3.8)
  }

  // An opal diffuser protrudes below the rolled lip. Crossing eye level hides its underside.
  drum(c, edge - 2, 94.2, Math.max(.018, Math.abs(tilt)), 7,
    linear(c, -95, 0, 95, 0,
      [0, lit ? "#fbb15b" : "#655c50"], [.2, lens], [.72, lens], [1, lit ? "#ffc268" : "#7c7163"]),
    lens)
  oval(c, 0, edge + 4, 94.3, 2.8 + opening * 94, lens)
  c.save()
  c.beginPath()
  c.moveTo(-20, 28)
  c.bezierCurveTo(-34, 29, -41, 41, -60, 49.6)
  c.bezierCurveTo(-83, 60.2, -98.3, 64.8, -98.3, 74)
  c.lineTo(-98.3, edge)
  c.bezierCurveTo(-98.3, edge - tilt * 130.4, 98.3, edge - tilt * 130.4, 98.3, edge)
  c.lineTo(98.3, 74)
  c.bezierCurveTo(98.3, 64.8, 83, 60.2, 60, 49.6)
  c.bezierCurveTo(41, 41, 34, 29, 20, 28)
  c.quadraticCurveTo(0, 28 - 38 * tilt, -20, 28)
  c.closePath()
  c.clip()
  fill(c, linear(c, -80, 31, 82, 71, [0, m[5]], [.18, m[4]], [.43, m[3]], [.76, m[2]], [1, m[1]]),
    -99, 22, 198, 76)
  // Vertical bands follow the changing radius of the spun aluminium.
  const reflection = (x: number) => {
    const stops = [
      [-1, 0], [-.925, .3], [-.79, .18], [-.67, .4], [-.53, .25],
      [-.26, .08], [.25, -.04], [.54, -.17], [.78, -.33], [.905, -.25], [1, .06],
    ]
    for (let k = 1; k < stops.length; k++) {
      if (x > stops[k][0]) continue
      const [x0, t0] = stops[k - 1]
      const [x1, t1] = stops[k]
      const t = (x - x0) / (x1 - x0)
      return t0 + (t1 - t0) * t * t * (3 - 2 * t)
    }
    return 0
  }
  for (let i = -84; i < 84; i++) {
    const a = i / 84
    const b = (i + 1.8) / 84
    const intensity = reflection(a)
    c.beginPath()
    c.moveTo(a * 17, 24)
    c.bezierCurveTo(a * 50, 42, a * 95, 59, a * 102, 95)
    c.lineTo(b * 102, 95)
    c.bezierCurveTo(b * 95, 59, b * 50, 42, b * 17, 24)
    c.closePath()
    c.fillStyle = intensity > 0 ? m[5] : m[0]
    c.globalAlpha = Math.abs(intensity) * .46
    c.fill()
  }
  c.globalAlpha = 1
  fill(c, linear(c, 0, 25, 0, 77,
    [0, m[0] + "ab"], [.15, m[2] + "00"], [.54, m[4] + "21"],
    [.72, m[3] + "00"], [1, m[0] + "63"]), -99, 23, 198, 77)
  c.restore()
  // The return of the front lip is the visible edge in both elevation directions.
  const arc = (y: number, breadth: number, ink: Ink) => {
    c.beginPath()
    c.moveTo(-98.3, y)
    c.bezierCurveTo(-98.3, y - tilt * 130.4, 98.3, y - tilt * 130.4, 98.3, y)
    c.strokeStyle = ink
    c.lineWidth = breadth
    c.stroke()
  }
  arc(edge - 3.9, 1.3, m[4] + "94")
  arc(edge - 2.3, 1.4, m[0] + "c9")
  arc(edge - .1, 3.3, bodyPaint(c, 99, m))
  arc(edge + 1.8, 1.1, lit ? "#ffb651" : m[0])
  if (opening > .01) {
    oval(c, 0, edge + 5, 90.5, opening * 89, lit ? "#fffef3" : "#d1caba")
    if (lit) pool(c, 0, edge + 6, 126, 28 + opening * 78,
      [0, "#ffffffef"], [.53, "#fffce968"], [1, "#ffd08000"])
  }
  c.restore()
}

function paint(c: Ctx, f: Frame, p: PivotResult, grain: CanvasPattern | null, dpr: number) {
  const m = finishes[p.finish]
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  room(c, f, p)
  shelf(c, f)
  c.save()
  c.translate(f.ox, f.floor)
  c.scale(f.s, f.s)
  cast(c, f, m)
  cable(c, f)
  pedestal(c, m, p.lit)
  beam(c, f.foot, f.elbow, 13.4, m, true)
  beam(c, f.elbow, f.wrist, 10.4, m, false)
  reflector(c, f.wrist, m, p.lit)
  bearing(c, f.elbow, 19, m, p.forearm)
  bearing(c, f.foot, 19.8, m, p.shoulder)
  bearing(c, f.wrist, 14, m, p.forearm)
  c.restore()
  if (grain) {
    c.save()
    c.globalAlpha = .048
    c.scale(.82, .82)
    fill(c, grain, 0, 0, f.w / .82, f.h / .82)
    c.restore()
  }
}

type Handle = "shelf" | "elbow" | "shade"
interface Grip {
  id: number
  handle: Handle
  start: Point
  anchor: Point
  initial: PivotSettings
  moved: boolean
  aim: boolean
}

function localPoint(event: PointerEvent, element: HTMLElement) {
  const box = element.getBoundingClientRect()
  return {
    x: (event.clientX - box.left) * element.clientWidth / box.width,
    y: (event.clientY - box.top) * element.clientHeight / box.height,
  }
}

function angleAt(frame: Frame, v: Point) {
  const dx = (v.x - frame.anchor) / (1 - frame.follow)
  const dy = frame.floor - HUB * frame.s - v.y
  return Math.atan2(Math.max(.01, dy), dx) / DEG
}

function nearArm(v: Point, a: Point, b: Point) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const t = clamp(((v.x - a.x) * dx + (v.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1)
  return Math.hypot(v.x - a.x - dx * t, v.y - a.y - dy * t) < 21
}

function changeKey(e: KeyboardEvent, previous: number, min: number, max: number, step: number) {
  const jump = e.shiftKey ? 5 : 1
  switch (e.key) {
    case "ArrowUp":
    case "ArrowRight": return previous + step * jump
    case "ArrowDown":
    case "ArrowLeft": return previous - step * jump
    case "PageUp": return previous + step * 5
    case "PageDown": return previous - step * 5
    case "Home": return min
    case "End": return max
    default: return null
  }
}

function ArrowIcon({ kind }: { kind: "move" | "height" | "fold" | "open" | "power" | "plus" | "minus" }) {
  const paths = {
    move: "M12 2v20M2 12h20m-7-7-3-3-3 3m6 14-3 3-3-3M5 9l-3 3 3 3m14-6 3 3-3 3",
    height: "M12 3v18M7 8l5-5 5 5M7 16l5 5 5-5",
    fold: "M4 20h12M10 19 3 9l16 3m-4 3 4-3-2-4",
    open: "M4 21h12m-6-2L5 10 20 4m-2 5 2-5-5-1",
    power: "M12 2v9M7.2 5.5a8.6 8.6 0 1 0 9.6 0",
    plus: "M4 12h16M12 4v16",
    minus: "M4 12h16",
  }
  return (
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor"
      strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[kind]} />
    </svg>
  )
}

export function Pivot({ initial = {}, onChange, className }: PivotProps) {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const grain = useRef<CanvasPattern | null>(null)
  const frameRequest = useRef<number | null>(null)
  const press = useRef<Grip | null>(null)
  const [pose, setPose] = useState(() => normalize(initial))
  const current = useRef(pose)
  const saved = useRef<Angles>({ shoulder: initialPivot.shoulder, forearm: initialPivot.forearm })
  const [size, setSize] = useState({ width: 1280, height: 800, density: 1 })
  const [touched, setTouched] = useState(false)
  const [moving, setMoving] = useState<Handle | null>(null)
  const id = useId()
  const p = measurePivot(pose)
  const f = framing(size, p)
  const elbow = f.project(f.elbow)
  const wrist = f.project(f.wrist)
  const button = f.project({ x: 62, y: -24 })
  // Keep the entire diffuser draggable even when the folded lamp is phone-sized.
  // Bias the full 44 px switch area downwards only when the two would intersect.
  const shadeBottom = wrist.y + (88 + 94 * Math.abs(reflectorTilt(f.wrist))) * f.s + 1
  const shadeHeight = Math.max(46, shadeBottom - wrist.y + 19 * f.s)
  const switchY = Math.max(button.y, shadeBottom + 23)
  const folded = p.shoulder > SHOULDER_MAX - .1 && p.forearm < FOREARM_MIN + .1

  useLayoutEffect(() => {
    const node = root.current
    if (!node) return
    function resize() {
      if (!node) return
      const { clientWidth: width, clientHeight: height } = node
      if (width <= 0 || height <= 0) return
      const density = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3200000 / (width * height)))
      setSize(old => old.width === width && old.height === height && old.density === density
        ? old : { width, height, density })
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(node)
    window.addEventListener("resize", resize)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", resize)
      if (frameRequest.current !== null) cancelAnimationFrame(frameRequest.current)
    }
  }, [])

  useLayoutEffect(() => {
    const node = canvas.current
    if (!node) return
    const width = Math.ceil(size.width * size.density)
    const height = Math.ceil(size.height * size.density)
    if (node.width !== width) node.width = width
    if (node.height !== height) node.height = height
    const c = node.getContext("2d", { alpha: false })
    if (!c) return
    grain.current ??= texture(c)
    paint(c, framing(size, pose), measurePivot(pose), grain.current, size.density)
  }, [pose, size])

  function stopMotion() {
    if (frameRequest.current !== null) cancelAnimationFrame(frameRequest.current)
    frameRequest.current = null
  }

  function apply(next: Partial<PivotSettings>, publish = true) {
    const normalized = normalize({ ...current.current, ...next })
    current.current = normalized
    setPose(normalized)
    if (publish) onChange?.(measurePivot(normalized))
  }

  function edit(next: Partial<PivotSettings>) {
    stopMotion()
    apply(next)
  }

  function moveTo(goal: Angles) {
    stopMotion()
    setTouched(true)
    const start = current.current
    const travel = Math.max(Math.abs(start.shoulder - goal.shoulder), Math.abs(start.forearm - goal.forearm))
    if (travel < 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply(goal)
      return
    }
    const duration = Math.min(540, 195 + travel * 7.5)
    const t0 = performance.now()
    function animate(now: number) {
      const t = clamp((now - t0) / duration, 0, 1)
      const k = t * t * (3 - 2 * t)
      if (t >= 1) {
        frameRequest.current = null
        apply(goal)
        return
      }
      apply({
        shoulder: start.shoulder + k * (goal.shoulder - start.shoulder),
        forearm: start.forearm + k * (goal.forearm - start.forearm),
      }, false)
      frameRequest.current = requestAnimationFrame(animate)
    }
    frameRequest.current = requestAnimationFrame(animate)
  }

  function toggleFold() {
    if (folded) {
      moveTo(saved.current)
    } else {
      saved.current = { shoulder: p.shoulder, forearm: p.forearm }
      moveTo({ shoulder: SHOULDER_MAX, forearm: FOREARM_MIN })
    }
  }

  function key(e: KeyboardEvent, handle: Handle) {
    const [field, min, max, step] = handle === "shelf"
      ? ["shelf", SHELF_MIN, SHELF_MAX, 5] as const
      : handle === "elbow" ? ["shoulder", SHOULDER_MIN, SHOULDER_MAX, 1] as const
        : ["forearm", FOREARM_MIN, FOREARM_MAX, 1] as const
    const value = changeKey(e, p[field], min, max, step)
    if (value === null) return
    e.preventDefault()
    if (handle !== "shelf") setTouched(true)
    edit({ [field]: value })
  }

  function begin(e: PointerEvent, part?: Handle) {
    if (!root.current || !e.isPrimary || e.button !== 0 || press.current) return
    stopMotion()
    const start = localPoint(e, root.current)
    let handle = part
    const arm = nearArm(start, f.project(f.foot), elbow)
    const upper = nearArm(start, elbow, wrist)
    if (!handle) {
      if (arm || upper) handle = arm ? "elbow" : "shade"
      else if (start.x > f.shelfX && start.y <= f.shelfY && start.y >= f.shelfY - 55 * f.s) {
        handle = "shelf"
      }
    }
    const aim = !handle
    handle ??= "shade"
    const anchor = handle === "shelf" ? { x: f.railX, y: f.shelfY } : handle === "elbow" ? elbow : wrist
    const snapShelf = handle === "shelf" && part && Math.abs(start.y - f.shelfY) > 24
    press.current = {
      id: e.pointerId, handle, start,
      anchor: snapShelf ? start : anchor,
      initial: current.current, moved: false, aim,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    setMoving(handle)
    if (snapShelf) apply({ shelf: (f.floor - start.y) / f.s }, false)
  }

  function drag(e: PointerEvent) {
    const grip = press.current
    if (!root.current || !grip || grip.id !== e.pointerId) return
    const here = localPoint(e, root.current)
    const dx = here.x - grip.start.x
    const dy = here.y - grip.start.y
    if (!grip.moved && Math.hypot(dx, dy) < 3) return
    grip.moved = true
    const to = { x: grip.anchor.x + dx, y: grip.anchor.y + dy }
    if (grip.handle === "shelf") {
      apply({ shelf: (f.floor - to.y) / f.s }, false)
      return
    }
    setTouched(true)
    if (grip.handle === "elbow") apply({ shoulder: angleAt(f, to) }, false)
    else apply(solve(f, grip.aim ? { x: here.x, y: here.y - 51 * f.s } : to), false)
  }

  function finish(e: PointerEvent, cancelled = false) {
    const grip = press.current
    if (!grip || grip.id !== e.pointerId) return
    press.current = null
    setMoving(null)
    if (cancelled) {
      apply(grip.initial, false)
    } else if (grip.aim && !grip.moved) {
      moveTo(solve(f, { x: grip.start.x, y: grip.start.y - 51 * f.s }))
    } else if (grip.moved || grip.initial.shelf !== current.current.shelf) {
      onChange?.(measurePivot(current.current))
    }
  }

  const theme = {
    "--pvt-margin": f.margin + "px",
    "--pvt-title": (f.compact ? clamp(f.w * .154, 49, 74)
      : clamp((f.shelfX - f.margin - 16) * .49, 57, Math.min(96, f.h * .109))) + "px",
    "--pvt-floor": f.floor + "px",
    "--pvt-rail": f.railX + "px",
    "--pvt-shelf": f.shelfY + "px",
    "--pvt-range": (f.floor - f.shelfY) + "px",
    "--pvt-height": f.h + "px",
  } as CSSProperties
  const fitText = p.clearance > 0 ? "Fits by " + p.clearance + " mm"
    : p.clearance === 0 ? "Exact fit" : -p.clearance + " mm too tall"

  return (
    <section ref={root} aria-labelledby={id + "-title"}
      className={["pvt-room", className].filter(Boolean).join(" ")} style={theme}
      data-compact={f.compact} data-narrow={f.narrow} data-moving={moving ?? "none"} data-fits={p.fits}
      onPointerMove={drag} onPointerUp={e => finish(e)} onPointerCancel={e => finish(e, true)}
      onLostPointerCapture={e => finish(e, true)}>
      <canvas className="pvt-image" aria-hidden="true" ref={canvas} onPointerDown={e => begin(e)} />
      <header className="pvt-name">
        <h2 id={id + "-title"}>Pivot</h2>
        <p>Folding desk lamp</p>
      </header>

      <div className="pvt-finishes" role="group" aria-label="Lamp finish">
        <p>Finish <strong>{p.finish}</strong></p>
        <div className="pvt-samples">
          {finishNames.map(name => {
            const m = finishes[name]
            return (
              <button key={name} type="button" aria-pressed={p.finish === name}
                aria-label={name} title={name} onClick={() => edit({ finish: name })}>
                <span style={{ background: "radial-gradient(circle at 30% 18%," + m[4] + "," +
                  m[3] + " 38%," + m[2] + " 73%," + m[1] + ")" }} />
              </button>
            )
          })}
        </div>
      </div>

      <button type="button" className="pvt-light" aria-pressed={p.lit} aria-label="Lamp power"
        title={p.lit ? "Switch light off" : "Switch light on"} onClick={() => edit({ lit: !p.lit })}>
        <ArrowIcon kind="power" /><span>Light {p.lit ? "on" : "off"}</span>
      </button>

      <div className="pvt-rail" role="slider" tabIndex={0} aria-label="Shelf height"
        aria-valuenow={p.shelf} aria-valuetext={p.shelf + " millimetres"}
        aria-valuemin={SHELF_MIN} aria-valuemax={SHELF_MAX} aria-orientation="vertical"
        style={{ top: f.floor - SHELF_MAX * f.s - 24, height: SHELF_MAX * f.s + 24 }}
        onKeyDown={e => key(e, "shelf")} onPointerDown={e => begin(e, "shelf")}>
        <span className="pvt-rule">
          <span className="pvt-knob"><ArrowIcon kind="height" /></span>
        </span>
      </div>
      <div className="pvt-measure" role="group" aria-label="Adjust shelf height">
        <p>Shelf height</p>
        <div>
          <button type="button" disabled={p.shelf <= SHELF_MIN} aria-label="Lower shelf by 5 mm"
            onClick={() => edit({ shelf: p.shelf - 5 })}><ArrowIcon kind="minus" /></button>
          <strong>{p.shelf} <small>mm</small></strong>
          <button type="button" disabled={p.shelf >= SHELF_MAX} aria-label="Raise shelf by 5 mm"
            onClick={() => edit({ shelf: p.shelf + 5 })}><ArrowIcon kind="plus" /></button>
        </div>
      </div>

      <div role="slider" tabIndex={0} className="pvt-grip pvt-elbow" aria-label="Lower arm angle"
        title="Drag the elbow or use the arrow keys" aria-valuemin={SHOULDER_MIN}
        aria-valuemax={SHOULDER_MAX} aria-valuenow={Number(p.shoulder.toFixed(1))}
        aria-valuetext={p.shoulder.toFixed(1) + " degrees"}
        style={{ left: elbow.x, top: elbow.y, width: Math.max(48, 47 * f.s) }}
        onKeyDown={e => key(e, "elbow")} onPointerDown={e => begin(e, "elbow")} />
      <div role="slider" tabIndex={0} className="pvt-grip pvt-shade" aria-label="Upper arm angle"
        title="Drag the shade or use the arrow keys" aria-valuemin={FOREARM_MIN}
        aria-valuemax={FOREARM_MAX} aria-valuenow={Number(p.forearm.toFixed(1))}
        aria-valuetext={p.forearm.toFixed(1) + " degrees"}
        style={{ left: wrist.x, top: shadeBottom - shadeHeight / 2, width: 206 * f.s, height: shadeHeight }}
        onKeyDown={e => key(e, "shade")} onPointerDown={e => begin(e, "shade")} />
      <button type="button" className="pvt-grip pvt-switch" tabIndex={-1} aria-label="Power switch on base"
        title={p.lit ? "Switch light off" : "Switch light on"}
        style={{ left: button.x, top: switchY }} onClick={() => edit({ lit: !p.lit })} />
      {!touched && !folded &&
        <div className="pvt-hint" style={{ left: wrist.x, top: wrist.y + 106 * f.s + 23 }}>
          <ArrowIcon kind="move" />Drag the shade
        </div>}

      <div className="pvt-decision">
        <div className="pvt-fit" role="status" aria-atomic="true">
          <strong>{fitText}</strong>
          <p>Lamp height {p.height} mm</p>
        </div>
        <button type="button" className="pvt-fold" onClick={toggleFold}>
          <ArrowIcon kind={folded ? "open" : "fold"} />
          {folded ? "Unfold" : "Fold down"}
        </button>
      </div>
    </section>
  )

}
