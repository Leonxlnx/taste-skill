'use client'

import { memo, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import './presscheck.css'

/** Offsets in millimetres. Positive x goes right and positive y goes down. */
export interface PresscheckPrint {
  readonly number: number
  readonly x: number
  readonly y: number
  readonly aligned: boolean
  /** A complete, standalone SVG with the paper, inks and lettering. */
  readonly svg: string
}

export interface PresscheckProps {
  onPrint?: (print: PresscheckPrint) => void
}

type Point = readonly [number, number]
type Curve = readonly [Point, Point, Point, Point]
type Frame = { w: number; h: number }
type Offset = { x: number; y: number }
type Proof = { print: PresscheckPrint; frame: Frame; offset: Offset; download: string }
type View = 'plate' | 'rolling' | 'proof'

const PAPER = '#e6efeb'
const INDIGO = '#102743'
const BLUE = '#1e60c5'
const RED = '#ec3451'
const START: Offset = { x: 6, y: -4 }
const LIMIT = 15
const STEPS_PER_MM = 5
const UNITS_PER_MM = 8
const STEP = UNITS_PER_MM / STEPS_PER_MM
const DEFAULT_FRAME = { w: 1440, h: 750 }

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n))
}

function blend(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function between(a: Point, b: Point, t: number): Point {
  return [blend(a[0], b[0], t), blend(a[1], b[1], t)]
}

function at([a, b, c, d]: Curve, t: number): Point {
  const mid = between(b, c, t)
  return between(between(between(a, b, t), mid, t), between(mid, between(c, d, t), t), t)
}

function subcurve(curve: Curve, from: number, to: number): Curve {
  const [a, b, c, d] = curve
  const handle = (t: number, span: number): Point => {
    const ab = between(a, b, t)
    const bc = between(b, c, t)
    const cd = between(c, d, t)
    const p = between(ab, bc, t)
    const q = between(bc, cd, t)
    return between(p, q, t + span)
  }
  return [at(curve, from), handle(from, to - from), handle(to, from - to), at(curve, to)]
}

function round(x: number) {
  return Math.round(x * 10) / 10
}

function pt([x, y]: Point) {
  return round(x) + ' ' + round(y)
}

function line([, a, b, end]: Curve) {
  return 'C' + pt(a) + ' ' + pt(b) + ' ' + pt(end)
}

function strip(a: Curve, b: Curve, start = 0, end = 1) {
  const top = subcurve(a, start, end)
  const bottom = subcurve(b, end, start)
  return 'M' + pt(top[0]) + line(top) + 'L' + pt(bottom[0]) + line(bottom) + 'Z'
}

// A gouge leaves two pointed ends. Varying the pressure at each handle
// gives the cut its belly, even on very tight curves.
function gouge([a, b, c, d]: Curve, first: number, last: number) {
  function side(p: Point, from: Point, to: Point, pressure: number): Point {
    const x = to[0] - from[0]
    const y = to[1] - from[1]
    const scale = pressure / (Math.hypot(x, y) || 1)
    return [p[0] - y * scale, p[1] + x * scale]
  }
  return 'M' + pt(a) + 'C' + pt(side(b, a, c, first)) + ' ' + pt(side(c, b, d, last)) +
    ' ' + pt(d) + 'C' + pt(side(c, b, d, -last)) + ' ' + pt(side(b, a, c, -first)) +
    ' ' + pt(a) + 'Z'
}

function variation(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

// All four fins have their own leading edge, scalloped outer edge and
// trailing edge. The rays and the red band follow those same curves.
function carveFin(front: Curve, rim: Curve, back: Curve, count: number, stripe: number) {
  const ray = (u: number): Curve => [
    front[0], between(front[1], back[1], u), between(front[2], back[2], u), at(rim, u),
  ]
  const shape = 'M' + pt(front[0]) + line(front) + line(rim) + line(subcurve(back, 1, 0)) + 'Z'
  let blue = ''
  let paper = ''
  let red = ''
  let dark = ''
  for (let i = 0; i < count; i++) {
    const lane = (n: number) => ray((i + n) / count)
    const r = variation(i + count)
    const band = stripe + Math.sin((i + 1) * 2.8 / count) * 0.078
    blue += strip(lane(0.13), lane(0.93), 0.09 + r * 0.08, 0.949 + r * 0.031)
    dark += gouge(subcurve(lane(0.78), 0.17, 0.53 - r * 0.12), 2.8, 0.4)
    dark += gouge(subcurve(lane(0.64), 0.81 + r * 0.06, 0.98), 0.8, 2.6)
    paper += gouge(subcurve(lane(0.12), 0.068 + 0.1 * r, 0.997), 1.5, 2.6 + r * 3)
    paper += gouge(subcurve(lane(0.34), 0.19 + r * 0.14, band - 0.02), 0.6, 1.8)
    paper += gouge(subcurve(lane(0.37), band + 0.14, 0.96 - r * 0.05), 2.1, 0.36)
    paper += strip(lane(0.21), lane(0.9), band - 0.007, band + 0.106)
    red += strip(lane(0.23), lane(0.88), band, band + 0.1)
    if (i % 3 !== 2) paper += gouge(subcurve(lane(0.62), 0.39, 0.445 + r * 0.03), 3.4, 2.1)
  }
  paper += gouge(subcurve(ray(0.016), 0.05, 0.9), 3.3, 0.3)
  return { shape, blue, paper, red, dark, front }
}

const SAIL = carveFin(
  [[945, -36], [896, -414], [595, -419], [226, -302]],
  [[226, -302], [253, -187], [363, -73], [505, -54]],
  [[945, -36], [809, -106], [651, -69], [505, -54]],
  16, 0.57,
)
const WING = carveFin(
  [[915, 14], [740, 282], [426, 271], [165, 155]],
  [[165, 155], [229, 104], [300, 58], [390, 60]],
  [[915, 14], [812, 12], [566, 78], [390, 60]],
  13, 0.63,
)
const FORK_TOP = carveFin(
  [[312, 31], [158, -11], [113, -120], [-38, -139]],
  [[-38, -139], [2, -49], [68, 16], [111, 42]],
  [[312, 31], [214, 37], [155, 25], [111, 42]],
  9, 0.52,
)
const FORK_BOTTOM = carveFin(
  [[312, 31], [204, 74], [77, 217], [-53, 190]],
  [[-53, 190], [11, 132], [55, 62], [111, 42]],
  [[312, 31], [214, 37], [155, 25], [111, 42]],
  10, 0.52,
)

const BACK: Curve = [[202, 8], [408, 14], [575, -147], [930, -130]]
const BELLY: Curve = [[202, 66], [408, 68], [575, 153], [930, 124]]
const BODY = 'M202 8' + line(BACK) +
  'C1064 -126 1147 -79 1213 -31 Q1227 -19 1210 -12 L1191 -8 Q1216 3 1191 18' +
  'C1134 61 1044 109 930 124' + line(subcurve(BELLY, 1, 0)) + 'Q177 43 202 8Z'

function latitude(t: number): Curve {
  return [
    between(BACK[0], BELLY[0], t), between(BACK[1], BELLY[1], t),
    between(BACK[2], BELLY[2], t), between(BACK[3], BELLY[3], t),
  ]
}

function carveScales() {
  let dark = ''
  let light = ''
  let blue = ''
  for (let row = 0; row < 8; row++) {
    const s = 0.064 + row * 0.109
    const upper = latitude(s)
    const lower = latitude(s + 0.116)
    for (let i = 1; i < 22; i++) {
      const r = variation(row * 40 + i)
      const t = (i + (row % 2) * 0.5) / 22
      const outer: Curve = [
        at(upper, t), at(upper, t - 0.047), at(lower, t - 0.046), at(lower, t),
      ]
      const inside: Curve = [
        at(upper, t), at(upper, t - 0.032), at(lower, t - 0.04 + r * 0.011), at(lower, t),
      ]
      const crescent = strip(outer, inside)
      if (row < 4) {
        dark += crescent
        light += gouge(subcurve(inside, 0.16, 0.46 + r * 0.41), 0.4, 0.9 + r * 1.8)
      } else {
        blue += crescent
        if (r > 0.43) dark += gouge(subcurve(inside, 0.13, 0.6), 1.7, 0.5)
      }
    }
  }
  for (let i = 0; i < 6; i++) {
    light += gouge(subcurve(latitude(0.014 + i * 0.009), 0.07 + 0.12 * i, 0.94), 0.6, 1.2)
    blue += gouge(subcurve(latitude(0.94 + i * 0.008), 0.18, 0.96 - i * 0.1), 0.9, 0.4)
  }
  return { dark, light, blue }
}

const SCALES = carveScales()
const FLANK_BLUE = strip(latitude(0.064), latitude(0.522))
const FLANK_PAPER = strip(latitude(0.475), latitude(0.934))
const FLANK_RED = strip(latitude(0.479), latitude(0.536), 0.008, 0.947)

function carveHead() {
  let crown = ''
  let gills = ''
  let chin = ''
  let iris = ''
  for (let i = 0; i < 19; i++) {
    const n = variation(i + 56)
    crown += gouge([
      [838 + i * 17, -122 + Math.pow(i / 19, 3.3) * 60],
      [876 + i * 16, -121 + Math.pow(i / 19, 3) * 56],
      [927 + i * 14, -123 + Math.pow(i / 19, 2.6) * 67],
      [948 + i * 14, -118 + Math.pow(i / 19, 2.5) * 78],
    ], n * 1.3 + 0.5, 0.3)
    chin += gouge([
      [972 + i * 6, 93 - i * 2.4], [1025 + i * 4, 90 - i * 3.1],
      [1113 + i * 3, 62 - i * 2.2], [1171 + i * 1.4, 20 - i * 0.9],
    ], 0.8 + n, 0.6)
    if (i < 9) {
      gills += gouge([
        [972 + i * 5, -102 + i * 3], [889 + i * 7, -45 + i * 3],
        [906 + i * 8, 40 + i * 3], [954 + i * 8, 92 - i * 2],
      ], 0.42 + n * 1.3, 1.5)
    }
  }
  for (let i = 0; i < 36; i++) {
    const angle = i * Math.PI / 18
    const radius = 30 + variation(i) * 6
    const eye = (a: number, r: number): Point => [1083 + r * Math.cos(a), -30 + r * Math.sin(a)]
    iris += 'M' + pt(eye(angle, 43)) + 'L' + pt(eye(angle + 0.042, radius)) +
      'L' + pt(eye(angle + 0.072, 43)) + 'Z'
  }
  return { crown, gills, chin, iris }
}

const HEAD = carveHead()

function Fin({ block }: { block: ReturnType<typeof carveFin> }) {
  return (
    <g>
      <path d={block.shape} fill={INDIGO} />
      <path d={block.blue} fill={BLUE} />
      <path d={block.dark} fill={INDIGO} />
      <path d={block.paper} fill={PAPER} />
    </g>
  )
}

const Fish = memo(function Fish() {
  return (
    <g>
      <Fin block={SAIL} />
      <Fin block={FORK_TOP} />
      <Fin block={FORK_BOTTOM} />
      <path fill={INDIGO} d={BODY} />
      <path fill={BLUE} d={FLANK_BLUE} />
      <path fill={PAPER} d={FLANK_PAPER} />
      <path fill={INDIGO} d={SCALES.dark} />
      <path fill={BLUE} d={SCALES.blue} />
      <path fill={PAPER} d={SCALES.light} />
      <path fill={INDIGO} d="M937-127C889-89 864-31 881 32Q895 86 943 119L987 105L957-115Z" />
      <path fill={BLUE} d="M895-117C987-137 1120-93 1195-37Q1145-57 1086-65Q1009-74 956-30Q935-16 947 22C906 2 901-54 944-100Z" />
      <path fill={PAPER} d="M1009-98C903-56 898 54 977 96C1055 82 1147 43 1198-5C1120 29 1054 8 1027-27Q1006-54 1009-98Z" />
      <path fill={BLUE} d="M1007-83C948-48 922 44 993 73Q1022 82 1095 44Q1015 64 988 23Q964-11 1007-83Z" />
      <path fill={INDIGO} d={HEAD.chin} />
      <path fill={PAPER} d={HEAD.gills + HEAD.crown} />
      <path fill={PAPER} d="M968-117Q878-78 905 47Q865-68 968-117ZM924-99C869-44 872 37 931 95C862 44 852-55 924-99ZM994-108Q1115-90 1175-43Q1098-86 994-108Z" />
      <path fill={INDIGO} d="M1014-45C968-5 999 52 1064 47C986 69 957-16 1014-45ZM1101 17C1140 15 1173-13 1213-13L1203-5C1173-6 1141 20 1101 17Z" />
      <path fill={PAPER} d="M1142-22Q1191-33 1214-20Q1185-23 1142-12ZM1151-40Q1163-46 1169-37Q1163-29 1151-40Z" />
      <path fill={BLUE} d="M992 90Q1053 88 1148 39Q1067 94 979 106Z" />
      <ellipse cx="1083" cy="-30" rx="65" ry="62" fill={INDIGO} />
      <ellipse cx="1083" cy="-30" rx="60" ry="57" fill={PAPER} />
      <circle cx="1083" cy="-30" r="52" fill={INDIGO} />
      <circle cx="1083" cy="-30" r="46" fill={PAPER} />
      <Fin block={WING} />
      <path fill={PAPER} d="M938 15Q928 35 887 49Q910 29 915 14Q877 13 854 19Q888 3 938 15Z" />
    </g>
  )
})

const FishRed = memo(function FishRed() {
  return (
    <g fill={RED}>
      <path d={SAIL.red + FORK_TOP.red + FORK_BOTTOM.red + FLANK_RED + WING.red} />
      <circle cx="1083" cy="-30" r="45" />
    </g>
  )
})

function Eye() {
  return (
    <g fill={INDIGO}>
      <path d={HEAD.iris} />
      <ellipse cx="1086" cy="-31" rx="29" ry="30" />
      <path fill={PAPER} d="M1069-43Q1076-61 1097-51Q1079-49 1076-34Q1068-31 1069-43Z" />
      <circle cx="1103" cy="-19" r="4.5" fill={PAPER} />
    </g>
  )
}

function dryInk(count: number, seed: number) {
  let marks = ''
  for (let i = 0; i < count; i++) {
    const r = variation(seed + i * 4)
    const x = round(variation(seed + i * 4 + 1) * 211)
    const y = round(variation(seed + i * 4 + 2) * 211)
    const w = round(0.35 + r * r * 2.5)
    const h = round(0.3 + variation(seed + i * 4 + 3) * 1.2)
    marks += 'M' + x + ' ' + y + 'l' + w + ' -0.3 -0.3 ' + h + 'Z'
  }
  return marks
}

const SPECKS = dryInk(208, 19)
const FIBRES = dryInk(146, 832)

function PaperTexture({ id }: { id: string }) {
  return (
    <>
      <filter id={id + '-grain'} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".67 .55" numOctaves="3" seed="41" stitchTiles="stitch" />
        <feColorMatrix type="matrix" values="0 0 0 0 .036  0 0 0 0 .09  0 0 0 0 .15  1 1 0 0 -.95" />
      </filter>
      <pattern id={id + '-stock'} x="0" y="0" width="211" height="211" patternUnits="userSpaceOnUse">
        <rect width="211" height="211" opacity=".27" filter={'url(#' + id + '-grain)'} />
        <path fill={PAPER} opacity=".53" d={SPECKS} />
        <path fill={INDIGO} opacity=".14" d={FIBRES} />
      </pattern>
    </>
  )
}

// Use physical page coordinates for both the screen proof and the SVG file.
// The fish turns into the available space, while its outline stays intact.
const PROFILE: Point[] = [[1220, -23], [1191, 18], [1104, 76], [1050, -105]]
for (const curve of [SAIL.front, WING.front, FORK_TOP.front, FORK_BOTTOM.front, BACK, BELLY]) {
  for (let i = 0; i <= 48; i++) PROFILE.push(at(curve, i / 48))
}

function composition({ w, h }: Frame) {
  const aspect = w / h
  const upright = clamp((1.55 - aspect) / 0.82, 0, 1)
  const angle = -Math.min(60, 10 + 48 * Math.pow(Math.max(0, 2.1 - aspect) / 1.5, 1.33))
  const a = angle * Math.PI / 180
  const outline = PROFILE.map(([x, y]) => ({
    x: (x - 600) * Math.cos(a) - y * Math.sin(a),
    y: (x - 600) * Math.sin(a) + y * Math.cos(a),
  }))
  const xs = outline.map(p => p.x)
  const ys = outline.map(p => p.y)
  const left = Math.min(...xs)
  const top = Math.min(...ys)
  const right = Math.max(...xs)
  const bottom = Math.max(...ys)
  const headroom = 31 + 131 * upright
  const room = h - headroom - 37 - upright * 28
  const scale = Math.min(w * (0.9 + upright * 0.015) / (right - left), room / (bottom - top))
  const x = w / 2 - (left + right) * scale / 2
  const y = headroom + room / 2 - (top + bottom) * scale / 2
  const fish = 'translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + scale + ') translate(-600 0)'
  const margin = Math.min(57, w * 0.052)
  let title = 415 + upright * 39
  while (title > 270 && outline.some(p =>
    p.y * scale + y < 48 + title * 0.225 && p.x * scale + x < margin + title + 22
  )) title -= 5
  const sunR = Math.min(w * 0.295, h * 0.365, 279)
  const sunX = Math.min(w * 0.71, w - sunR - 38)
  const sunY = Math.max(sunR + 21 + upright * 147, h * (0.39 - 0.095 * upright))
  return {
    fish, margin, title,
    sun: 'translate(' + sunX + ' ' + sunY + ') scale(' + sunR / 250 + ')',
    sea: 'translate(' + w + ' ' + h + ') scale(' + Math.min(1.12, w / 1080) + ') translate(-539 -270)',
    wake: 'translate(0 ' + h + ') scale(' + Math.min(1.14, w / 1150) + ')',
    birds: 'translate(' + (w - 158) + ' ' + h * (0.445 + 0.16 * upright) + ') scale(.72)',
  }
}

const Sun = memo(function Sun({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <path fill={RED} d="M-1-250C137-251 250-139 250-2C252 136 136 251 0 250C-139 250-251 138-250-1C-251-140-136-251-1-250Z" />
      <path fill={PAPER} d="M-237-93Q-191-100-108-102Q-195-97-237-91ZM-103-102L-52-102L-83-100ZM111-144Q188-150 213-147L214-145ZM135-135L220-140L221-139ZM137 53Q238 45 259 46L258 50ZM-259 97C-102 103 104 73 253 80L253 85Q156 80-21 98L-259 104ZM-234 113Q24 107 249 89L247 101Q162 96 10 112L-236 118ZM-213 139Q41 110 226 119L226 128Q11 124-212 145ZM-200 159Q-27 133 215 136L213 147Q12 139-202 168ZM-192 176Q53 146 202 156L200 174Q126 160-187 188ZM-171 197Q34 174 182 183L179 199Q75 185-167 208ZM-144 218Q62 199 157 207L149 224Q56 213-142 231ZM-114 240Q71 220 119 233L108 249L-119 251Z" />
    </g>
  )
})

const Sea = memo(function Sea({ sea, wake, birds }: Pick<ReturnType<typeof composition>, 'sea' | 'wake' | 'birds'>) {
  return (
    <g>
      <g transform={sea}>
        <path fill={INDIGO} d="M-154 241C56 216 163 165 258 104C372 31 463 84 568-7Q526 45 464 62C518 52 560 34 605 11L587 115C490 146 425 131 340 157C200 199 195 232-154 241Z" />
        <path fill={BLUE} d="M-71 234C188 200 203 112 332 82C439 58 477 88 583 20L582 101C474 136 365 115 259 173C187 212 43 232-71 234Z" />
        <path fill={PAPER} d="M-18 226C182 192 219 117 353 88C221 127 162 215-18 226ZM71 217C278 177 236 77 501 79C298 87 292 160 71 217ZM110 225Q236 207 352 131Q251 212 110 225ZM257 175C378 91 443 127 567 54C474 129 363 107 257 175ZM376 134Q491 126 554 86Q516 123 376 134ZM418 72Q540 52 560 23Q534 61 418 72Z" />
        <path fill={INDIGO} d="M-75 253C119 245 207 236 337 188Q221 243-75 253ZM175 243C350 218 397 104 580 145L578 172C402 133 360 224 175 243ZM326 229Q467 163 559 183L558 193Q477 173 326 229Z" />
        <path fill={BLUE} d="M-266 244C59 204 55 221 248 99C81 228-25 225-266 244ZM-21 211Q145 166 221 106Q166 168-21 211ZM188 103Q308 25 407 55Q314 39 188 103ZM260 52Q344 17 393 39Q316 32 260 52ZM328 242Q466 184 576 201L576 216Q489 196 328 242ZM417 243Q496 220 569 229L571 238Q484 228 417 243Z" />
        <path fill={INDIGO} d="M302 28Q333 10 356 22Q331 23 302 28ZM412 46C491 23 449-4 470-14C477 2 445 43 412 46ZM427 46C486 32 477-3 503-8C496 13 473 36 427 46ZM451 44Q511 15 536 15Q492 38 451 44Z" />
        <path fill={BLUE} d="M355 16C370-3 393-3 397 5C393 17 374 9 355 16ZM429 7C448-6 430-42 449-42C457-30 445-6 429 7ZM283 28Q251 14 221 38Q268 26 283 28Z" />
      </g>
      <g transform={wake}>
        <path fill={BLUE} d="M-43-144C19-125 52-63 244-43C86-45 19-90-43-105ZM-41-89Q83-29 355-21Q69-16-41-73ZM-41-58Q27-33 86-27Q16-29-44-44ZM-32-166Q37-140 98-78Q6-151-32-157Z" />
        <path fill={INDIGO} d="M-43-129C21-126 14-52 465-28C116-32 41-68-43-112ZM-13-86Q61-38 187-34Q63-43-15-75ZM-18-35L101-15Q12-18-18-25ZM-6-199Q37-167 48-141Q20-175-6-184Z" />
        <path fill={PAPER} d="M-45-132Q51-84 93-72Q39-80-43-128ZM3-81Q85-46 235-32Q94-48 3-81Z" />
        <path fill={BLUE} d="M41-161C12-191 42-213 22-221C6-221 20-182 41-161ZM53-157C65-195 44-227 59-237C75-231 61-181 53-157ZM79-113C73-158 95-165 99-160Q105-150 79-113Z" />
      </g>
      <g transform={birds} fill={INDIGO}>
        <path d="M-8 39Q32 17 56 39Q67 7 110 2Q72 15 61 54Q40 30-8 39Z" />
        <path d="M84 92Q104 68 129 78Q140 49 164 50Q141 61 133 87Q114 76 84 92Z" />
        <path d="M13 109Q37 93 47 108Q66 90 83 92Q61 99 48 116Q33 102 13 109Z" />
      </g>
    </g>
  )
})

function shift({ x, y }: Offset) {
  return 'translate(' + round(x * STEP) + ' ' + round(y * STEP) + ')'
}

function Register({ offset }: { offset: Offset }) {
  return (
    <g fill="none" stroke={INDIGO} strokeWidth="2.1">
      <circle r="20" />
      <path d="M0-35V-12M-35 0H-12M12 0H35M0 12V35" />
      <g transform={shift(offset)} stroke={RED} strokeWidth="2.6">
        <circle r="12" />
        <path d="M-19 0H19M0-19V19" />
      </g>
    </g>
  )
}

function Artwork({ id, frame, offset, view }: {
  id: string; frame: Frame; offset: Offset; view: View
}) {
  const { w, h } = frame
  const scene = useMemo(() => composition(frame), [frame])
  const titleSize = scene.title * 0.267
  const inkClip = view === 'rolling' ? 'url(#' + id + '-pass)' : undefined
  return (
    <>
      <title>Flying fish</title>
      <defs>
        <PaperTexture id={id} />
        {inkClip && (
          <clipPath id={id + '-pass'} clipPathUnits="userSpaceOnUse">
            {/* Cancel the red plate's offset. The lower edge follows the axle
                while the extra height keeps the top inked through the exit. */}
            <rect className="pc-wipe" x={-round(offset.x * STEP)} y={-h - round(offset.y * STEP)}
              width={w} height={2 * h} />
          </clipPath>
        )}
        <g id={id + '-edition'}>
          <rect fill={PAPER} width={w} height={h} />
          <g transform={shift(offset)} clipPath={inkClip}>
            <Sun transform={scene.sun} />
          </g>
          <Sea sea={scene.sea} wake={scene.wake} birds={scene.birds} />
          <g transform={scene.fish}><Fish /></g>
          <g transform={shift(offset)} clipPath={inkClip} style={{ mixBlendMode: 'multiply' }}>
            <g transform={scene.fish}><FishRed /></g>
          </g>
          <g transform={scene.fish}><Eye /></g>
          <text x={scene.margin} y={38 + titleSize * 0.74} fill={INDIGO}
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize={titleSize} letterSpacing={-titleSize * 0.048}
            textLength={scene.title} lengthAdjust="spacingAndGlyphs">Flying fish</text>
          <rect fill={'url(#' + id + '-stock)'} width={w} height={h} />
        </g>
      </defs>
      <use href={'#' + id + '-edition'} opacity={view === 'plate' ? 0.94 : 1} />
      {view === 'plate' && (
        <g data-trim="" transform={'translate(' + (w - scene.margin - 17) + ' 73)'}>
          <Register offset={offset} />
        </g>
      )}
    </>
  )
}

function format(steps: number) {
  const sign = steps > 0 ? '+' : steps < 0 ? '−' : ''
  return sign + (Math.abs(steps) / STEPS_PER_MM).toFixed(1)
}

function serialise(page: SVGSVGElement) {
  const copy = page.cloneNode(true) as SVGSVGElement
  copy.removeAttribute('class')
  copy.removeAttribute('aria-hidden')
  // The XML serializer supplies the namespace of the SVG root.
  copy.removeAttribute('xmlns')
  copy.querySelector('[data-trim]')?.remove()
  copy.querySelector('use')?.setAttribute('opacity', '1')
  return new XMLSerializer().serializeToString(copy)
}

function Arrow({ angle }: { angle: number }) {
  return (
    <svg width="26" height="26" viewBox="-14 -14 28 28" aria-hidden="true">
      <path d="M-11 0H10M2-8L10 0L2 8" transform={'rotate(' + angle + ')'}
        stroke="currentColor" fill="none" strokeWidth="2" />
    </svg>
  )
}

function Axis({ axis, value, locked, onMove }: {
  axis: keyof Offset; value: number; locked: boolean; onMove: (axis: keyof Offset, delta: number) => void
}) {
  const horizontal = axis === 'x'
  const label = horizontal ? 'Horizontal' : 'Vertical'
  const first = horizontal ? 'left' : 'up'
  const last = horizontal ? 'right' : 'down'
  return (
    <div className={'pc-axis' + (locked ? ' pc-locked' : '')} role="group" aria-label={label + ' offset'}>
      {locked ? <span className="pc-axis-label">{label}</span> : (
        <button type="button" className="pc-key" aria-label={'Move red ink ' + first}
          aria-disabled={value <= -LIMIT} onClick={() => onMove(axis, -1)}>
          <Arrow angle={horizontal ? 180 : -90} />
        </button>
      )}
      <span className="pc-value">{format(value)}<span>mm</span></span>
      {!locked && (
        <button type="button" className="pc-key" aria-label={'Move red ink ' + last}
          aria-disabled={value >= LIMIT} onClick={() => onMove(axis, 1)}>
          <Arrow angle={horizontal ? 0 : 90} />
        </button>
      )}
      <span className="pc-index" aria-hidden="true" style={{ left: (50 + value * 50 / LIMIT) + '%' }} />
    </div>
  )
}

function Brayer() {
  return (
    <svg className="pc-brayer" width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
      <g transform="rotate(-18 16 16)" fill="currentColor">
        <path d="M5 4Q5 3 6 3H26Q27 3 27 4V12Q27 13 26 13H6Q5 13 5 12ZM2 7H4V16H28V7H30V16Q30 18 28 18H17V21H15V18H4Q2 18 2 16Z" />
        <path d="M14 20H18L19 28Q19 30 16 30Q13 30 13 28Z" />
      </g>
    </svg>
  )
}

interface Gesture {
  id: number
  origin: Point
  start: Offset
  pixels: number
}

function dragged(gesture: Gesture, x: number, y: number): Offset {
  function axis(start: number, delta: number) {
    const raw = start + delta / gesture.pixels
    // Let a fingertip settle on a mark. The four keys always give exact steps.
    const near = Math.min(2.6, 2.5 / gesture.pixels)
    if (Math.abs(delta) > gesture.pixels && Math.abs(raw) < near) return 0
    return clamp(Math.round(raw), -LIMIT, LIMIT)
  }
  return { x: axis(gesture.start.x, x - gesture.origin[0]), y: axis(gesture.start.y, y - gesture.origin[1]) }
}

export function Presscheck({ onPrint }: PresscheckProps) {
  const id = 'presscheck-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [offset, setOffset] = useState<Offset>(START)
  const [frame, setFrame] = useState<Frame>(DEFAULT_FRAME)
  const [view, setView] = useState<View>('plate')
  const [proof, setProof] = useState<Proof | null>(null)
  const [dragging, setDragging] = useState(false)
  const area = useRef<HTMLDivElement>(null)
  const sheet = useRef<SVGSVGElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const gesture = useRef<Gesture | null>(null)
  const returning = useRef(false)

  const editing = view === 'plate'
  const rolling = view === 'rolling'
  const shown = editing || !proof ? offset : proof.offset
  const size = editing || !proof ? frame : proof.frame
  const aligned = shown.x === 0 && shown.y === 0
  const number = proof?.print.number ?? 0

  useEffect(() => {
    const node = area.current
    if (!node) return
    function measure() {
      if (!node || !node.clientWidth || !node.clientHeight) return
      const ratio = node.clientWidth / node.clientHeight
      const w = Math.round(740 * Math.max(1, ratio))
      const h = Math.round(740 * Math.max(1, 1 / ratio))
      setFrame(old => old.w === w && old.h === h ? old : { w, h })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!proof) return
    return () => URL.revokeObjectURL(proof.download)
  }, [proof])

  useEffect(() => {
    if (view === 'proof') back.current?.focus({ preventScroll: true })
    if (view === 'plate' && returning.current) {
      returning.current = false
      area.current?.focus({ preventScroll: true })
    }
    if (view !== 'rolling') return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finish = () => setView(current => current === 'rolling' ? 'proof' : current)
    if (motion.matches) {
      finish()
      return
    }
    motion.addEventListener('change', finish)
    // Also finish if the host suspends animations while the tab is hidden.
    const fallback = window.setTimeout(finish, 1800)
    return () => {
      motion.removeEventListener('change', finish)
      window.clearTimeout(fallback)
    }
  }, [view])

  function nudge(axis: keyof Offset, delta: number) {
    if (!editing || gesture.current) return
    setOffset(old => ({ ...old, [axis]: clamp(old[axis] + delta, -LIMIT, LIMIT) }))
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (!editing || !event.isPrimary || event.button !== 0 || gesture.current) return
    const matrix = sheet.current?.getScreenCTM()
    if (!matrix) return
    const pixels = Math.hypot(matrix.a, matrix.b) * STEP
    if (!pixels) return
    event.currentTarget.focus({ preventScroll: true })
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = { id: event.pointerId, origin: [event.clientX, event.clientY], start: offset, pixels }
    setDragging(true)
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const current = gesture.current
    if (!current || event.pointerId !== current.id) return
    const next = dragged(current, event.clientX, event.clientY)
    setOffset(old => old.x === next.x && old.y === next.y ? old : next)
  }

  function end(event: PointerEvent<HTMLDivElement>) {
    const current = gesture.current
    if (!current || event.pointerId !== current.id) return
    if (event.type === 'pointerup') move(event)
    if (event.type === 'pointercancel') setOffset(current.start)
    gesture.current = null
    setDragging(false)
  }

  function pull() {
    if (!sheet.current || !editing || gesture.current) return
    const print: PresscheckPrint = {
      number: number + 1, aligned,
      x: offset.x / STEPS_PER_MM, y: offset.y / STEPS_PER_MM,
      svg: serialise(sheet.current),
    }
    const download = URL.createObjectURL(new Blob([print.svg], { type: 'image/svg+xml;charset=utf-8' }))
    setProof({ print, frame, offset, download })
    setView(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'proof' : 'rolling')
    onPrint?.(print)
  }

  function adjust() {
    returning.current = true
    setView('plate')
  }

  function key(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || gesture.current) return
    if (event.key === 'Escape' && view === 'proof') {
      event.preventDefault()
      adjust()
      return
    }
    if (!editing) return
    const amount = event.shiftKey ? STEPS_PER_MM : 1
    switch (event.key) {
      case 'ArrowLeft': nudge('x', -amount); break
      case 'ArrowRight': nudge('x', amount); break
      case 'ArrowUp': nudge('y', -amount); break
      case 'ArrowDown': nudge('y', amount); break
      case 'Home': setOffset({ x: 0, y: 0 }); break
      case 'Enter':
        if (event.target !== area.current || event.repeat) return
        pull()
        break
      default: return
    }
    event.preventDefault()
  }

  const heading = editing ? (aligned ? 'Ready to print' : 'Align the red ink') : 'Print ' + number
  const help = editing
    ? (aligned ? 'The marks line up.' : 'Drag the fish or use the arrows.')
    : (aligned ? 'The inks line up.' : 'The red ink is offset.')
  const announcement = rolling ? 'Pulling print ' + number : heading + '. ' +
    (aligned ? 'The marks line up.' : 'Horizontal ' + format(shown.x) + ' mm. Vertical ' + format(shown.y) + ' mm.')

  return (
    <section className="pc-presscheck" aria-label="Flying fish print studio" onKeyDown={key}>
      <div className={'pc-scene' + (editing ? ' pc-editable' : '') + (dragging ? ' pc-grabbing' : '')}
        ref={area} tabIndex={editing ? 0 : -1} role="group" aria-label={editing ? 'Red printing plate' : 'Flying fish print'}
        aria-describedby={id + '-instructions'} aria-keyshortcuts={editing ? 'ArrowLeft ArrowRight ArrowUp ArrowDown Home Enter' : undefined}
        onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
        <span className="pc-hidden" id={id + '-instructions'}>
          A blue flying fish leaps out of the waves in front of a red sun.
          {editing && ' Move the red ink with the arrow keys. Hold Shift to move one millimetre. Home aligns both marks. Enter pulls a print.'}
        </span>
        <svg ref={sheet} className="pc-page" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"
          viewBox={'0 0 ' + size.w + ' ' + size.h} width={size.w / UNITS_PER_MM + 'mm'} height={size.h / UNITS_PER_MM + 'mm'}>
          <Artwork id={id} frame={size} offset={shown} view={view} />
        </svg>
        {rolling && (
          <div className="pc-platen" aria-hidden="true" style={{
            // Match the SVG's centered, aspect-preserving fit even if the scene resizes mid-pass.
            width: `min(100%, ${100 * size.w / size.h}cqh)`,
            height: `min(100%, ${100 * size.h / size.w}cqw)`,
          }}>
            <div className="pc-carriage" onAnimationEnd={event => {
              if (event.target === event.currentTarget) setView('proof')
            }}>
              <div className="pc-cylinder"><span /></div>
            </div>
          </div>
        )}
      </div>

      <div className="pc-desk" role="group" aria-label="Press controls" aria-busy={rolling}>
        <svg className="pc-desk-stock" aria-hidden="true" width="100%" height="100%">
          <rect width="100%" height="100%" fill={'url(#' + id + '-stock)'} />
        </svg>
        <div className="pc-caption">
          <svg width="68" height="68" viewBox="-46 -46 92 92" aria-hidden="true">
            <Register offset={shown} />
          </svg>
          <div>
            <h2>{heading}</h2>
            <p>{help}</p>
          </div>
        </div>
        <div className="pc-settings">
          <Axis axis="x" value={shown.x} locked={!editing} onMove={nudge} />
          <Axis axis="y" value={shown.y} locked={!editing} onMove={nudge} />
        </div>
        <div className="pc-actions">
          {editing ? (
            <>
              {proof ? (
                <button type="button" className="pc-link" onClick={() => setView('proof')}>View print {number}</button>
              ) : (
                <button type="button" className="pc-link" onClick={() => setOffset(START)}
                  disabled={shown.x === START.x && shown.y === START.y}>Reset</button>
              )}
              <button type="button" className="pc-pull" onClick={pull}><Brayer />Pull a print</button>
            </>
          ) : rolling ? (
            <button type="button" className="pc-pull" disabled>Printing…</button>
          ) : (
            <>
              <button ref={back} type="button" className="pc-link" onClick={adjust}>Adjust ink</button>
              <a className="pc-pull" href={proof?.download} download={'flying-fish-' + number + '.svg'} aria-label="Save print as SVG">
                <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
                  <path d="M13 1V18M6 11L13 18L20 11M2 19V24H24V19" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
                Save SVG
              </a>
            </>
          )}
        </div>
      </div>
      <span className="pc-hidden" role="status" aria-live="polite" aria-atomic="true">{announcement}</span>
    </section>
  )
}
