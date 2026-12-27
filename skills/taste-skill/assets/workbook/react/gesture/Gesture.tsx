'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import './gesture.css'

type Point = { x: number; y: number }
type Size = { width: number; height: number }
type Knot = Point & { before: Point; after: Point; pressure: number; inPressure?: number; outPressure?: number }
type Stroke = Knot[]
type Drawing = { frame: (Size & { radius: number }) | null; strokes: Stroke[]; ink: number; width: number }
type Selection = { stroke: number; knot: number }
type Handle = 'before' | 'after' | 'point'
type Sample = Point & { radius: number; angle: number }
type RawPoint = Point & { force: number }

const inks = [
  { name: 'Raspberry', colors: [0x490822, 0xb40036, 0xf60048, 0xff5476, 0xffe6ca] },
  { name: 'Iris', colors: [0x200c40, 0x4807b5, 0x7540fa, 0xb288ff, 0xffebfe] },
  { name: 'Jade', colors: [0x032526, 0x00664d, 0x05a879, 0x56deb2, 0xedffb7] },
  { name: 'Graphite', colors: [0x09090d, 0x1b1823, 0x363442, 0x646570, 0xffffff] },
]

const initial: Drawing = { frame: null, strokes: [], ink: 0, width: 100 }
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const lerp = (a: Point, b: Point, t: number): Point => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) })
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const add = (p: Point, dx: number, dy: number): Point => ({ x: p.x + dx, y: p.y + dy })
const smooth = (t: number) => t * t * (3 - 2 * t)
const TAU = Math.PI * 2
const turn = (d: number) => d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d

// Each row is an anchor, its two control points and the pressure at the anchor.
const flourish: Stroke = [
  [10, 366, 10, 366, 151, 555, 0.14],
  [375, 103, 648, 45, 153, 154, 0.93],
  [393, 415, 40, 667, 638, 240, 1.04],
  [784, 46, 666, -8, 971, 132, 1.32],
  [485, 499, 588, 583, 346, 386, 0.63],
  [1084, 116, 935, 65, 1310, 193, 0.68],
  [805, 458, 939, 638, 709, 329, 1.31],
  [1320, 355, 1152, 116, 1320, 355, 0.16],
].map(([x, y, bx, by, ax, ay, pressure]) => ({ x, y, before: { x: bx, y: by }, after: { x: ax, y: ay }, pressure }))

function transform(stroke: Stroke, fn: (p: Point) => Point): Stroke {
  return stroke.map(k => ({ ...k, ...fn(k), before: fn(k.before), after: fn(k.after) }))
}

function pressureAt(a: Knot, b: Knot, t: number) {
  const u = 1 - t
  return u ** 3 * a.pressure + 3 * u * u * t * (a.outPressure ?? a.pressure)
    + 3 * u * t * t * (b.inPressure ?? b.pressure) + t ** 3 * b.pressure
}

function curve(a: Knot, b: Knot, t: number) {
  const u = 1 - t
  const x = u * u * u * a.x + 3 * t * u * u * a.after.x + 3 * u * t * t * b.before.x + t * t * t * b.x
  const y = u * u * u * a.y + 3 * t * u * u * a.after.y + 3 * u * t * t * b.before.y + t * t * t * b.y
  return { x, y }
}

function sample(stroke: Stroke, radius: number, step: number) {
  const points: Sample[] = []
  for (let i = 1; i < stroke.length; i++) {
    const a = stroke[i - 1], b = stroke[i]
    const length = distance(a, a.after) + distance(a.after, b.before) + distance(b.before, b)
    const count = clamp(Math.ceil(length / step), 4, 1200)
    for (let j = i === 1 ? 0 : 1; j <= count; j++) {
      const t = j / count, u = 1 - t
      const dx = u * u * (a.after.x - a.x) + 2 * u * t * (b.before.x - a.after.x) + t * t * (b.x - b.before.x)
      const dy = u * u * (a.after.y - a.y) + 2 * u * t * (b.before.y - a.after.y) + t * t * (b.y - b.before.y)
      const angle = dx || dy ? Math.atan2(dy, dx) : Math.atan2(b.y - a.y, b.x - a.x)
      points.push({ ...curve(a, b, t), angle, radius: radius * pressureAt(a, b, t) })
    }
  }
  return points
}

function project(drawing: Drawing, size: Size) {
  const { width, height } = size
  if (drawing.frame) {
    const frame = drawing.frame
    const scale = Math.min(width / frame.width, height / frame.height)
    const strokes = drawing.strokes.map(s => transform(s, p => ({
      x: (p.x - frame.width / 2) * scale + width / 2,
      y: (p.y - frame.height / 2) * scale + height / 2,
    })))
    return { strokes, radius: frame.radius * scale * drawing.width / 100 }
  }
  // A diagonal composition on square screens, turning upright on phones.
  const aspect = width / height
  const tilt = clamp(43 - 36 * Math.log(aspect), 0, 90)
  const angle = -tilt * Math.PI / 180 * smooth(clamp((1.68 - aspect) / 0.38))
  const c = Math.cos(angle), s = Math.sin(angle)
  const rotated = transform(flourish, p => ({ x: c * p.x - s * p.y, y: c * p.y + s * p.x }))
  const samples = sample(rotated, 47, 8)
  const left = Math.min(...samples.map(p => p.x - p.radius))
  const top = Math.min(...samples.map(p => p.y - p.radius))
  const right = Math.max(...samples.map(p => p.x + p.radius))
  const bottom = Math.max(...samples.map(p => p.y + p.radius))
  const scale = Math.min(width * 0.91 / (right - left), height * 0.91 / (bottom - top))
  const stroke = transform(rotated, p => ({
    x: (p.x - (right + left) / 2) * scale + width / 2,
    y: (p.y - (bottom + top) / 2) * scale + height / 2,
  }))
  return { strokes: [stroke], radius: 47 * scale * drawing.width / 100 }
}

// Surface lighting is indexed by tangent angle and signed distance across the pen.
// The two soft lights follow the rounded section and the finer ribs independently.
const angles = 256, across = 768
let texture: Uint8ClampedArray | undefined
let textureInk = -1

function inkTexture(ink: number) {
  if (texture && textureInk === ink) return texture
  const data = new Uint8ClampedArray(angles * across * 4)
  const colors = inks[ink].colors
  for (let col = 0; col < across; col++) {
    const phi = Math.asin(col / (across - 1) * 2 - 1)
    const groove = (Math.cos(phi * 25) + 1) / 2
    const normal = phi + 0.34 * Math.sin(phi * 25)
    const side = Math.sin(normal), front = Math.cos(normal)
    const rim = Math.max(0, Math.abs(side) - 0.65)
    const edge = Math.pow(Math.max(0, -side * 0.9 + front * 0.43), 72)
    for (let row = 0; row < angles; row++) {
      const a = row / angles * TAU
      const sn = Math.sin(a), cs = Math.cos(a)
      const diffuse = side * (sn * 0.46 - cs * 0.6) + front * 0.66
      const reflection = side * (sn * 0.24 - cs * 0.35) + front * 0.9
      const light = clamp(0.39 + 0.56 * diffuse - 0.1 * groove + rim * 0.5) * 2.999
      const shine = clamp(Math.pow(Math.max(0, reflection), 34) * 0.83 + edge * 0.47)
      const start = Math.floor(light)
      const index = (row * across + col) * 4
      data[index + 3] = 255
      for (let channel = 0; channel < 3; channel++) {
        const shift = (2 - channel) * 8
        const tint = mix((colors[start] >> shift) & 255, (colors[start + 1] >> shift) & 255, light - start)
        data[index + channel] = mix(tint, (colors[4] >> shift) & 255, shine)
      }
    }
  }
  texture = data
  textureInk = ink
  return data
}

type Vertex = Point & { u: number; a: number }
type Buffers = { output: ImageData; progress: Float32Array; depth: Float32Array; shadow: Uint8Array }
const canvasBuffers = new WeakMap<HTMLCanvasElement, Buffers>()

// A scanline renderer keeps the brush deterministic on machines without WebGL.
// The distance travelled distinguishes a tight bend from a later overpass.
function paint(canvas: HTMLCanvasElement, size: Size, paths: Stroke[], radius: number, ink: number, quick: boolean, reveal = 1) {
  const ctx = canvas.getContext('2d')
  if (!ctx || !size.width || !size.height) return
  const zoom = Math.min(window.devicePixelRatio || 1, 2.25, Math.sqrt((quick ? 420000 : 3100000) / (size.width * size.height)))
  const width = Math.round(size.width * zoom), height = Math.round(size.height * zoom)
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  let buffers = canvasBuffers.get(canvas)
  if (!buffers || buffers.output.width !== width || buffers.output.height !== height) {
    buffers = {
      output: ctx.createImageData(width, height),
      progress: new Float32Array(width * height),
      depth: new Float32Array(width * height),
      shadow: new Uint8Array(width * height),
    }
    canvasBuffers.set(canvas, buffers)
  } else {
    buffers.output.data.fill(0)
    buffers.progress.fill(0)
    buffers.shadow.fill(0)
  }
  const { output, progress, depth, shadow } = buffers
  const pixels = output.data
  const light = inkTexture(ink)
  const colors = new Uint32Array(light.buffer)
  const rgba = new Uint32Array(pixels.buffer)
  let travel = 1
  let brush = 1
  let fall = 0

  function triangle(v0: Vertex, v1: Vertex, v2: Vertex) {
    let a = v0, b = v1, c = v2
    if (b.y < a.y) { const t = a; a = b; b = t }
    if (c.y < a.y) { const t = a; a = c; c = t }
    if (c.y < b.y) { const t = b; b = c; c = t }
    const bx = b.x - a.x, by = b.y - a.y, cx = c.x - a.x, cy = c.y - a.y
    const det = bx * cy - cx * by
    if (Math.abs(det) < 0.00001) return
    const ux = ((b.u - a.u) * cy - (c.u - a.u) * by) / det
    const uy = ((c.u - a.u) * bx - (b.u - a.u) * cx) / det
    const ax = ((b.a - a.a) * cy - (c.a - a.a) * by) / det
    const ay = ((c.a - a.a) * bx - (b.a - a.a) * cx) / det
    const endY = Math.min(height, Math.ceil(c.y))
    for (let y = Math.max(0, Math.ceil(a.y)); y < endY; y++) {
      const first = a.x + (y - a.y) * cx / cy
      const last = y < b.y ? a.x + (y - a.y) * bx / by : b.x + (y - b.y) * (c.x - b.x) / (c.y - b.y)
      const start = Math.max(0, Math.ceil(Math.min(first, last)))
      const end = Math.min(width, Math.ceil(Math.max(first, last)))
      let u = a.u + (start - a.x) * ux + (y - a.y) * uy
      let angle = a.a + (start - a.x) * ax + (y - a.y) * ay
      for (let x = start, idx = y * width + start; x < end; x++, idx++, u += ux, angle += ax) {
        const d = Math.abs(u)
        const prev = progress[idx]
        const nearby = prev && travel - prev < brush * 2.9
        const coverage = (1 - d) * brush + 0.5
        if (coverage <= 0) {
          if (!nearby) {
            const f = clamp(1 - (d - 1 - Math.sign(u) * fall) * 2.2)
            shadow[idx] = Math.max(shadow[idx], f * f * (prev ? 172 : 52))
          }
          continue
        }
        if (nearby && depth[idx] <= d) continue
        const offset = (Math.round(angle) & (angles - 1)) * across + Math.round(clamp((u + 1) * 0.5) * (across - 1))
        if (coverage >= 1) {
          rgba[idx] = colors[offset]
        } else {
          const p = idx * 4, tex = offset * 4
          const keep = (1 - coverage) * (pixels[p + 3] / 255)
          const opacity = coverage + keep
          pixels[p] = (light[tex] * coverage + pixels[p] * keep) / opacity
          pixels[p + 1] = (light[tex + 1] * coverage + pixels[p + 1] * keep) / opacity
          pixels[p + 2] = (light[tex + 2] * coverage + pixels[p + 2] * keep) / opacity
          pixels[p + 3] = 255 * opacity
        }
        progress[idx] = travel
        depth[idx] = d
        shadow[idx] = 0
      }
    }
  }

  function edge(p: Sample, a: number, u: number): Vertex {
    return {
      x: (p.x - Math.sin(a) * p.radius * u) * zoom,
      y: (p.y + Math.cos(a) * p.radius * u) * zoom,
      u, a: a / TAU * angles,
    }
  }

  function cap(p: Sample, start: boolean) {
    const base = p.angle + (start ? 0 : Math.PI)
    brush = Math.max(1, p.radius * zoom)
    for (let i = 0; i < 32; i++) {
      const angle = base + Math.PI * i / 32
      fall = 0.09 * Math.cos(angle)
      triangle(edge(p, angle, 0), edge(p, angle, 1.6), edge(p, angle + Math.PI / 32, 1.6))
    }
  }

  for (const stroke of paths) {
    const points = sample(stroke, radius, quick ? 6 : 2.8)
    if (points.length < 2) continue
    const count = Math.max(1, Math.ceil(points.length * reveal))
    travel += radius * zoom * 8
    cap(points[0], true)
    for (let i = 1; i < count; i++) {
      const p = points[i - 1], q = points[i]
      travel += distance(p, q) * zoom
      const a = p.angle, b = a + turn(q.angle - a)
      brush = Math.max(1, (p.radius + q.radius) * zoom / 2)
      fall = 0.09 * Math.cos(a)
      const l = edge(p, a, -1.6), r = edge(p, a, 1.6)
      const l2 = edge(q, b, -1.6), r2 = edge(q, b, 1.6)
      triangle(l, r, r2)
      triangle(l, l2, r2)
    }
    cap(points[count - 1], false)
  }
  for (let i = 0; i < shadow.length; i++) {
    if (!shadow[i]) continue
    const p = i * 4
    if (!progress[i]) {
      pixels[p] = 54
      pixels[p + 1] = 9
      pixels[p + 2] = 32
      pixels[p + 3] = shadow[i]
    } else {
      const f = shadow[i] / 255
      pixels[p] *= 1 - f * 0.85
      pixels[p + 1] *= 1 - f
      pixels[p + 2] *= 1 - f * 0.82
    }
  }
  ctx.putImageData(output, 0, 0)
}

function projectOnLine(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x, dy = b.y - a.y
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))
  return { t, d: distance(p, lerp(a, b, t)) }
}

// Keep points at meaningful bends, then fit a cubic through each pair.
function fit(raw: RawPoint[], tolerance: number): Stroke {
  const last = raw.length - 1
  if (last < 1) return []
  const keep = new Set([0, last])
  const ranges = [[0, last]]
  while (ranges.length) {
    const [start, end] = ranges.pop()!
    let best = tolerance, index = -1
    for (let j = start + 1; j < end; j++) {
      const { d } = projectOnLine(raw[j], raw[start], raw[end])
      if (d > best) { best = d; index = j }
    }
    if (index >= 0) {
      keep.add(index)
      ranges.push([start, index], [index, end])
    }
  }
  const points = [...keep].sort((a, b) => a - b).map(i => raw[i])
  if (points.length === 2) {
    points.splice(1, 0, { ...lerp(raw[0], raw[last], 0.5), force: raw[Math.floor(last / 2)].force })
  }
  return points.map((p, index) => {
    const prev = points[index - 1] || p, next = points[index + 1] || p
    const left = distance(p, prev), right = distance(p, next)
    const x = (p.x - prev.x) / (left || 1) + (next.x - p.x) / (right || 1)
    const y = (p.y - prev.y) / (left || 1) + (next.y - p.y) / (right || 1)
    const scale = 0.34 / Math.max(0.9, Math.hypot(x, y))
    const pressure = (0.32 + p.force * 0.83) * (!index || index === points.length - 1 ? 0.42 : 1)
    return {
      x: p.x, y: p.y, pressure,
      before: add(p, -x * left * scale, -y * left * scale),
      after: add(p, x * right * scale, y * right * scale),
    }
  })
}

function insert(stroke: Stroke, index: number, t: number) {
  const a = stroke[index], b = stroke[index + 1]
  const first = lerp(a, a.after, t), middle = lerp(a.after, b.before, t), last = lerp(b.before, b, t)
  const before = lerp(first, middle, t), after = lerp(middle, last, t)
  const pa = a.outPressure ?? a.pressure, pb = b.inPressure ?? b.pressure
  const left = mix(a.pressure, pa, t), mid = mix(pa, pb, t), right = mix(pb, b.pressure, t)
  const knot = {
    ...lerp(before, after, t), before, after, pressure: pressureAt(a, b, t),
    inPressure: mix(left, mid, t), outPressure: mix(mid, right, t),
  }
  return [
    ...stroke.slice(0, index), { ...a, after: first, outPressure: left }, knot,
    { ...b, before: last, inPressure: right }, ...stroke.slice(index + 2),
  ]
}

function findCurve(paths: Stroke[], p: Point, radius: number) {
  let best: { stroke: number; segment: number; t: number; d: number; inside: boolean } | null = null
  for (let s = 0; s < paths.length; s++) {
    const stroke = paths[s]
    for (let i = 1; i < stroke.length; i++) {
      const a = stroke[i - 1], b = stroke[i]
      let prev: Point = a
      let nearest = Infinity, at = 0
      const n = Math.max(12, Math.ceil((distance(a, a.after) + distance(a.after, b.before) + distance(b.before, b)) / 6))
      for (let j = 1; j <= n; j++) {
        const q = curve(a, b, j / n)
        const hit = projectOnLine(p, prev, q)
        if (hit.d < nearest) { nearest = hit.d; at = (j - 1 + hit.t) / n }
        prev = q
      }
      const usable = radius * pressureAt(a, b, at)
      if (nearest > usable + 7) continue
      const inside = nearest <= usable
      // At a crossing the upper pass owns the click, even when the lower
      // centerline happens to be closer to the pointer.
      if (!best || (inside && (!best.inside || s !== best.stroke || i - 1 > best.segment + 1))
          || (inside === best.inside && nearest < best.d)) {
        best = { stroke: s, segment: i - 1, t: at, d: nearest, inside }
      }
    }
  }
  return best
}

function handles(stroke: Stroke, index: number, size: Size) {
  const knot = stroke[index]
  return (['before', 'after'] as const).flatMap(side => {
    if ((side === 'before' && index === 0) || (side === 'after' && index === stroke.length - 1)) return []
    const point = knot[side]
    const dx = point.x - knot.x, dy = point.y - knot.y
    // Keep long handles reachable when the real control lies beyond the page.
    const x = dx > 0 ? size.width - knot.x - 12 : knot.x - 12
    const y = dy > 0 ? size.height - knot.y - 12 : knot.y - 12
    const scale = clamp(Math.min(x / (Math.abs(dx) || 1), y / (Math.abs(dy) || 1)), 0.05, 1)
    return [{ ...lerp(knot, point, scale), side, scale }]
  })
}

function move(strokes: Stroke[], sel: Selection, side: Handle, dx: number, dy: number, size: Size, split = false) {
  const stroke = strokes[sel.stroke]
  const knot = stroke[sel.knot]
  let updated: Knot
  if (side === 'point') {
    dx = clamp(dx, 6 - knot.x, size.width - 6 - knot.x)
    dy = clamp(dy, 6 - knot.y, size.height - 6 - knot.y)
    updated = { ...knot, ...add(knot, dx, dy), before: add(knot.before, dx, dy), after: add(knot.after, dx, dy) }
  } else {
    const next = add(knot[side], dx, dy), other = side === 'after' ? 'before' : 'after'
    const length = distance(knot, next)
    const opposite = split || length < 1 ? knot[other] : lerp(knot, next, -distance(knot, knot[other]) / length)
    updated = { ...knot, [side]: next, [other]: opposite }
  }
  return strokes.map((line, i) => i === sel.stroke ? line.map((k, j) => j === sel.knot ? updated : k) : line)
}

const num = (n: number) => +n.toFixed(2)
const pair = (p: Point) => num(p.x) + ' ' + num(p.y)
const pathData = (stroke: Stroke) => 'M' + pair(stroke[0]) + stroke.slice(1).map((k, i) =>
  'C' + pair(stroke[i].after) + ' ' + pair(k.before) + ' ' + pair(k)).join('')

// The download is entirely vector. Each strip reuses a gradient from the
// material palette, with the original editable centerlines retained in defs.
function saveSvg(paths: Stroke[], radius: number, ink: number, size: Size) {
  const light = inkTexture(ink)
  const defs: string[] = [], art: string[] = []
  const used = new Set<number>()
  let id = 0
  function gradient(p: Sample) {
    const row = (Math.round(p.angle / TAU * angles / 4) * 4) & (angles - 1)
    if (!used.has(row)) {
      used.add(row)
      const stops = Array.from({ length: 121 }, (_, i) => {
        const k = (row * across + Math.round((across - 1) * i / 120)) * 4
        const rgb = light[k] * 65536 + light[k + 1] * 256 + light[k + 2]
        return '<stop offset="' + (i / 120).toFixed(4) + '" stop-color="#' + rgb.toString(16).padStart(6, '0') + '"/>'
      })
      defs.push('<linearGradient id="t' + row + '">' + stops.join('') + '</linearGradient>')
    }
    const dx = -p.radius * Math.sin(p.angle), dy = p.radius * Math.cos(p.angle)
    id++
    defs.push('<linearGradient id="g' + id + '" xlink:href="#t' + row + '" gradientUnits="userSpaceOnUse" x1="' + num(p.x - dx) +
      '" y1="' + num(p.y - dy) + '" x2="' + num(p.x + dx) + '" y2="' + num(p.y + dy) + '"/>')
    return 'url(#g' + id + ')'
  }
  function side(p: Sample, u: number, overlap: number) {
    const x = Math.cos(p.angle), y = Math.sin(p.angle)
    return pair(add(p, -y * p.radius * u + x * overlap, x * p.radius * u + y * overlap))
  }
  paths.forEach((stroke, index) => {
    defs.push('<path id="centerline-' + (index + 1) + '" d="' + pathData(stroke) + '"/>')
    const points = sample(stroke, radius, Math.max(radius / 6, 2.5))
    art.push('<g id="ribbon-' + (index + 1) + '">')
    for (const p of [points[0], points[points.length - 1]]) {
      art.push('<circle cx="' + num(p.x) + '" cy="' + num(p.y) + '" r="' + num(p.radius) + '" fill="' + gradient(p) + '"/>')
    }
    for (let j = 1; j < points.length; j++) {
      const a = points[j - 1], b = points[j]
      const mid = { ...lerp(a, b, 0.5), angle: a.angle + turn(b.angle - a.angle) / 2, radius: (a.radius + b.radius) / 2 }
      art.push('<path fill="' + gradient(mid) + '" d="M' + side(a, -1, -0.55) + 'L' + side(a, 1, -0.55) +
        'L' + side(b, 1, 0.55) + 'L' + side(b, -1, 0.55) + 'Z"/>')
    }
    art.push('</g>')
  })
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' +
    size.width + '" height="' + size.height + '" viewBox="0 0 ' +
    size.width + ' ' + size.height + '"><defs>' + defs.join('') + '</defs>' + art.join('') + '</svg>'
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'ribbon.svg'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

type Drag = {
  id: number
  start: Point
  base: Drawing
  raw: RawPoint[]
  target: Selection | null
  side: Handle
  scale: number
  result: Drawing | null
  time: number
}

// Equal arc-length samples let the input trace settle onto its fitted path.
function resample(path: Point[], count: number) {
  const lengths = [0]
  for (let i = 1; i < path.length; i++) lengths.push(lengths[i - 1] + distance(path[i - 1], path[i]))
  const result: string[] = []
  let end = 1
  for (let i = 0; i <= count; i++) {
    const target = lengths[path.length - 1] * i / count
    while (end < path.length - 1 && lengths[end] < target) end++
    const t = (target - lengths[end - 1]) / (lengths[end] - lengths[end - 1] || 1)
    result.push(pair(lerp(path[end - 1], path[end], t)))
  }
  return 'M' + result.join('L')
}

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function readPoint(event: PointerEvent<HTMLDivElement>): RawPoint {
  const bounds = event.currentTarget.getBoundingClientRect()
  return {
    x: clamp(event.clientX - bounds.left, 0, bounds.width),
    y: clamp(event.clientY - bounds.top, 0, bounds.height),
    force: event.pointerType === 'pen' && event.pressure ? event.pressure : 0.63,
  }
}

export function Gesture() {
  const stage = useRef<HTMLDivElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)
  const ghost = useRef<HTMLCanvasElement>(null)
  const drag = useRef<Drag | null>(null)
  const replay = useRef(false)
  const [size, setSize] = useState<Size>({ width: 1, height: 1 })
  const [history, setHistory] = useState<{ past: Drawing[]; current: Drawing; future: Drawing[] }>({
    past: [], current: initial, future: [],
  })
  const [draft, setDraft] = useState<Drawing | null>(null)
  const [selected, setSelected] = useState<Selection | null>(null)
  const [editing, setEditing] = useState(false)
  const [trace, setTrace] = useState<{ id: number; from: string; to: string } | null>(null)
  const [liveLine, setLiveLine] = useState('')
  const doc = draft || history.current
  const { strokes, radius } = useMemo(() => project(doc, size), [doc, size])
  const active = selected && strokes[selected.stroke]?.[selected.knot]
  const controlPoints = active && selected ? handles(strokes[selected.stroke], selected.knot, size) : []

  useLayoutEffect(() => {
    const node = stage.current!
    const resize = () => {
      const { clientWidth: width, clientHeight: height } = node
      if (width && height) setSize(s => s.width === width && s.height === height ? s : { width, height })
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const canvas = surface.current!
    if (size.width < 2) return
    const animate = replay.current && !reducedMotion()
    replay.current = false
    let frame = 0
    if (animate) {
      const start = performance.now()
      const advance = (now: number) => {
        const t = clamp((now - start) / 860)
        paint(canvas, size, strokes, radius, doc.ink, t < 1, 1 - (1 - t) ** 2)
        if (t < 1) frame = requestAnimationFrame(advance)
      }
      advance(start)
    } else if (draft) {
      frame = requestAnimationFrame(() => paint(canvas, size, strokes, radius, doc.ink, true))
    } else {
      paint(canvas, size, strokes, radius, doc.ink, false)
    }
    return () => cancelAnimationFrame(frame)
  }, [strokes, radius, size, doc.ink, draft])

  useEffect(() => {
    if (!trace) return
    const timer = window.setTimeout(() => setTrace(null), 1600)
    return () => clearTimeout(timer)
  }, [trace])

  function commit(next: Drawing) {
    setDraft(null)
    setHistory(h => ({ past: [...h.past.slice(-39), h.current], current: next, future: [] }))
  }

  function undo(redo = false) {
    if (drag.current) return
    setDraft(null)
    setTrace(null)
    setSelected(null)
    setHistory(h => {
      if (redo) {
        if (!h.future.length) return h
        return { past: [...h.past, h.current], current: h.future[0], future: h.future.slice(1) }
      }
      if (!h.past.length) return h
      return { past: h.past.slice(0, -1), current: h.past[h.past.length - 1], future: [h.current, ...h.future] }
    })
  }

  function mode(edit: boolean) {
    setTrace(null)
    setLiveLine('')
    setSelected(null)
    setEditing(edit)
  }

  function reset() {
    drag.current = null
    mode(false)
    replay.current = true
    if (!doc.frame && doc.width === initial.width && doc.ink === initial.ink) {
      setDraft(null)
      setHistory(h => ({ ...h, current: { ...initial } }))
    } else commit({ ...initial })
  }

  function fadeSample() {
    if (reducedMotion() || !surface.current || !ghost.current) return
    const back = ghost.current, src = surface.current
    back.width = src.width
    back.height = src.height
    back.getContext('2d')?.drawImage(src, 0, 0)
    back.animate([
      { opacity: 0.86, transform: 'scale(1)' },
      { opacity: 0, transform: 'scale(.94)' },
    ], { duration: 300, easing: 'cubic-bezier(.16,.76,.25,1)' })
  }

  function toScreen(): Drawing {
    return { ...doc, frame: { ...size, radius: radius * 100 / doc.width }, strokes }
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary || drag.current) return
    const p = readPoint(event)
    const base = toScreen()
    setTrace(null)
    const next: Drag = {
      id: event.pointerId, start: p, base, raw: [p], target: null, side: 'point', scale: 1, result: null, time: event.timeStamp,
    }
    if (editing) {
      let closest = event.pointerType === 'touch' ? 22 : 13
      strokes.forEach((s, stroke) => s.forEach((k, knot) => {
        const d = distance(p, k)
        if (d < closest) {
          closest = d
          next.target = { stroke, knot }
        }
      }))
      for (const handle of controlPoints) {
        if (distance(p, handle) < closest) {
          closest = distance(p, handle)
          next.target = selected
          next.side = handle.side
          next.scale = handle.scale
        }
      }
      if (!next.target) {
        const hit = findCurve(strokes, p, radius)
        if (!hit) { setSelected(null); return }
        next.target = { stroke: hit.stroke, knot: hit.segment + (hit.t < 0.02 ? 0 : 1) }
        if (hit.t >= 0.02 && hit.t <= 0.98) {
          base.strokes = strokes.map((line, i) => i === hit.stroke ? insert(line, hit.segment, hit.t) : line)
          next.result = base
          setDraft(base)
        }
      }
      setSelected(next.target)
    } else if (!doc.frame) {
      base.strokes = []
      base.frame = { ...size, radius: clamp(radius * 65 / doc.width, 11, 34) }
    }
    drag.current = next
    event.currentTarget.focus({ preventScroll: true })
    event.currentTarget.setPointerCapture(event.pointerId)
    event.preventDefault()
  }

  function update(event: PointerEvent<HTMLDivElement>) {
    const action = drag.current
    if (!action || action.id !== event.pointerId) return
    const p = readPoint(event)
    const { start, base, target, side, scale, raw } = action
    if (target) {
      const paths = move(base.strokes, target, side, (p.x - start.x) / scale, (p.y - start.y) / scale, size, event.altKey)
      action.result = { ...base, strokes: paths }
    } else {
      const last = raw[raw.length - 1], dist = distance(p, last)
      if (dist < (raw.length === 1 ? 4 : 1.5)) return
      if (raw.length === 1 && base.strokes.length === 0) fadeSample()
      if (event.pointerType !== 'pen') {
        const speed = dist / Math.max(4, event.timeStamp - action.time)
        p.force = mix(last.force, 0.97 - clamp(speed / 1.65) * 0.7, 0.24)
      }
      action.time = event.timeStamp
      raw.push(p)
      setLiveLine('M' + raw.map(pair).join('L'))
      const line = fit(raw, clamp(base.frame!.radius * 0.17, 2.2, 5))
      action.result = { ...base, strokes: [...base.strokes, line] }
    }
    setDraft(action.result)
  }

  function end(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const action = drag.current
    if (!action || action.id !== event.pointerId) return
    if (!cancelled && !action.target) update(event)
    drag.current = null
    setLiveLine('')
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (cancelled || !action.result) {
      setDraft(null)
      if (cancelled) setSelected(null)
      return
    }
    commit(action.result)
    if (!action.target && !reducedMotion()) {
      const line = action.result.strokes[action.result.strokes.length - 1]
      const count = clamp(action.raw.length * 2, 24, 320)
      setTrace({
        id: performance.now(), from: resample(action.raw, count),
        to: resample(sample(line, 1, 3), count),
      })
    }
  }

  function remove() {
    if (!selected || !active) return
    const next = toScreen()
    next.strokes = strokes.map((line, i) => i === selected.stroke ? line.filter((_, n) => n !== selected.knot) : line)
      .filter(s => s.length >= 2)
    commit(next)
    setSelected(null)
    if (!next.strokes.length) mode(false)
  }

  function key(event: KeyboardEvent<HTMLElement>) {
    if (event.target instanceof HTMLInputElement) return
    const k = event.key.toLowerCase()
    if ((event.metaKey || event.ctrlKey) && k === 'z') {
      event.preventDefault()
      undo(event.shiftKey)
      return
    }
    if (event.metaKey || event.ctrlKey) return
    if (k === 'escape') {
      drag.current = null
      setDraft(null)
      setLiveLine('')
      setSelected(null)
      return
    }
    if (drag.current) return
    if (k === 'd') mode(false)
    if (k === 'e' && strokes.length) mode(true)
    if (!selected || !active || !editing) return
    if (k === 'delete' || k === 'backspace') {
      event.preventDefault()
      remove()
    }
    if (k.startsWith('arrow')) {
      event.preventDefault()
      const step = event.shiftKey ? 10 : 1
      const dx = k === 'arrowright' ? step : k === 'arrowleft' ? -step : 0
      const dy = k === 'arrowdown' ? step : k === 'arrowup' ? -step : 0
      commit({ ...toScreen(), strokes: move(strokes, selected, 'point', dx, dy, size) })
    }
  }

  function finishWidth() {
    if (draft && !drag.current && draft.width !== history.current.width) commit(draft)
    else if (!drag.current) setDraft(null)
  }

  const hint = editing
    ? active ? 'Drag a handle to bend.' : 'Drag a point or tap the ribbon to add one.'
    : !strokes.length ? 'Draw anywhere to begin.' : doc.frame ? 'Draw another stroke or edit the points.' : 'Draw a new stroke or edit these loops.'

  return (
    <section className="gesture" aria-label="Ribbon pen" onKeyDown={key}>
      <header className="gesture-head">
        <h2>Ribbon pen</h2>
        <div className="gesture-actions">
          <button type="button" className="gesture-undo" aria-label="Undo" title="Undo" disabled={!history.past.length} onClick={() => undo()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 3.5 10 9 15M4 10h10.5a5 5 0 1 1 0 10H11" /></svg>
          </button>
          <button type="button" className="gesture-reset" onClick={reset}>Reset</button>
          <button type="button" className="gesture-save" disabled={!strokes.length} onClick={() => saveSvg(strokes, radius, doc.ink, size)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" /></svg>
            Save SVG
          </button>
        </div>
        <p aria-live="polite">
          {hint}
          {editing && active && <button className="gesture-remove" type="button" onClick={remove}>Remove point</button>}
        </p>
      </header>

      <div className={'gesture-stage' + (editing ? ' is-editing' : '')} ref={stage} role="group"
        aria-label={editing ? 'Edit the curve' : 'Draw a ribbon'} tabIndex={0}
        onPointerDown={begin} onPointerMove={update} onPointerUp={event => end(event)}
        onPointerCancel={event => end(event, true)} onLostPointerCapture={event => end(event, true)}>
        <canvas aria-hidden="true" ref={ghost} className="gesture-ghost" />
        <canvas aria-hidden="true" ref={surface} />
        {liveLine && (
          <svg className="gesture-nodes is-live" aria-hidden="true">
            <path d={liveLine} className="gesture-thread" />
          </svg>
        )}
        {(editing || trace) && (
          <svg key={editing ? 'edit' : trace?.id} className={'gesture-nodes' + (editing ? '' : ' is-trace')}
            width={size.width} height={size.height} aria-hidden={!editing}>
            {strokes.map((line, s) => (!editing && s !== strokes.length - 1) ? null : (
              <g key={s}>
                {trace && !editing ? (
                  <path className="gesture-thread" d={trace.to}>
                    <animate attributeName="d" from={trace.from} to={trace.to} dur=".42s"
                      calcMode="spline" keyTimes="0;1" keySplines=".18 .8 .28 1" fill="freeze" />
                  </path>
                ) : <path className="gesture-thread" pathLength={1} d={pathData(line)} />}
                {line.map((knot, i) => {
                  const picked = selected?.knot === i && selected.stroke === s
                  return (
                    <circle key={i} className={'gesture-node' + (picked ? ' is-picked' : '')}
                      cx={knot.x} cy={knot.y} r={editing ? (picked ? 9 : 6.5) : 4.5}
                      style={{ animationDelay: Math.min(350, i * 27) + 'ms' }}
                      role={editing ? 'button' : undefined} tabIndex={editing ? 0 : -1}
                      aria-label={'Point ' + (i + 1) + ', stroke ' + (s + 1)}
                      onFocus={() => setSelected({ stroke: s, knot: i })} />
                  )
                })}
              </g>
            ))}
            {active && controlPoints.map(h => (
              <g key={h.side} className="gesture-handle">
                <line x1={active.x} y1={active.y} x2={h.x} y2={h.y} />
                <rect x={h.x - 6} y={h.y - 6} width={12} height={12} rx={2} />
              </g>
            ))}
          </svg>
        )}
      </div>

      <div className="gesture-foot">
        <div className="gesture-tools" role="group" aria-label="Ribbon tools">
          <div className="gesture-mode" data-edit={editing}>
            <button type="button" aria-pressed={!editing} onClick={() => mode(false)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16 12.5-12.5a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4M4 16l4 4" /></svg>
              Draw
            </button>
            <button type="button" aria-pressed={editing} disabled={!strokes.length} onClick={() => mode(true)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17C4 10 10 5 17 5M2 17h4v4H2zM17 3h4v4h-4z" /><circle cx="7.5" cy="8.5" r="2" /></svg>
              Edit
            </button>
          </div>
          <div className="gesture-inks" role="group" aria-label="Ink color">
            {inks.map((ink, i) => (
              <button type="button" key={ink.name} aria-label={ink.name} title={ink.name}
                aria-pressed={doc.ink === i} onClick={() => { if (i !== doc.ink) commit({ ...doc, ink: i }) }}>
                <span style={{ backgroundColor: '#' + ink.colors[2].toString(16).padStart(6, '0') }} />
              </button>
            ))}
          </div>
          <label className="gesture-width">
            <span>Width</span>
            <span className="gesture-gauge">
              <svg viewBox="0 0 120 18" preserveAspectRatio="none" aria-hidden="true">
                <path d="M3 8 111 2a7 7 0 1 1 0 14L3 10a1 1 0 0 1 0-2Z" />
              </svg>
              <input aria-label="Ribbon width" type="range" min="30" max="135" value={doc.width} aria-valuetext={doc.width + '%'}
                onChange={event => setDraft({ ...doc, width: Number(event.target.value) })}
                onPointerUp={finishWidth} onKeyUp={finishWidth} onBlur={finishWidth} onPointerCancel={finishWidth} />
            </span>
          </label>
        </div>
      </div>
    </section>
  )
}
