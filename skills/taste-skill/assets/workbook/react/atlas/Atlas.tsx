'use client'

import {
  memo, useEffect, useId, useLayoutEffect, useMemo, useRef, useState,
  type CSSProperties, type PointerEvent as ReactPointerEvent,
} from 'react'
import './atlas.css'

export type AtlasPlate =
  | 'moon' | 'rings' | 'eclipse' | 'crescent' | 'jupiter'
  | 'comet' | 'venus' | 'mars' | 'stars'

export interface AtlasNote {
  id: string
  title: string
  paragraphs: readonly string[]
  plate?: AtlasPlate
}

export interface AtlasStrings {
  label: string
  search: string
  clear: string
  try: string
  previous: string
  next: string
  ranking: string
  prints: string
  back: string
  reset: string
  noMatches: string
  empty: string
  explanation: string
  score: string
  open: (title: string) => string
  count: (found: number, total: number) => string
  position: (rank: number, total: number) => string
  words: (length: number) => string
  frequency: (hits: number, documents: number, total: number) => string
}

export interface AtlasProps {
  notes?: readonly AtlasNote[]
  initialQuery?: string
  suggestions?: readonly string[]
  strings?: Partial<AtlasStrings>
  onQueryChange?: (query: string) => void
  onSelectionChange?: (note: AtlasNote | null) => void
  className?: string
}

export const observingNotes: readonly AtlasNote[] = [
  {
    id: 'lunar-dawn', title: 'Lunar dawn', plate: 'moon',
    paragraphs: [
      'On the Moon, a long shadow gives away a ridge too low to see at noon.',
      'I follow the ragged edge of daylight across the Moon. A peak out in the dark catches the first light while the plain below is still in night.',
      'An hour later, the shadow is shorter. Sunrise on the Moon has moved a little farther west.',
    ],
  },
  {
    id: 'ring-plane', title: 'Ring plane', plate: 'rings',
    paragraphs: [
      'A moon skims the rings of Saturn. Its shadow is sharper than the moon itself.',
      'The dot slips onto a pale belt of cloud. It takes a few seconds to pick it up again.',
      'Viewed nearly edge on, the rings draw a fine line through the planet.',
    ],
  },
  {
    id: 'totality', title: 'Totality', plate: 'eclipse',
    paragraphs: [
      'The Moon covers the Sun. Threads of silver light reach past the black rim.',
      'In the sudden twilight the corona looks like the fibres of a feather. A planet has appeared in a patch of sky that was blue a moment ago.',
      'The shadow races on. The first point of sunlight escapes through a valley at the edge of the Moon.',
    ],
  },
  {
    id: 'earthshine', title: 'Earthshine', plate: 'crescent',
    paragraphs: [
      'The dark face of the Moon is just visible beside the bright crescent.',
      'That faint light has made a detour. Sunlight bounced off the Earth, lit the lunar surface and came back to the window.',
      'I hide the bright sliver behind the window frame. The rest of the disc is easier to hold in view.',
    ],
  },
  {
    id: 'four-in-line', title: 'Four in line', plate: 'jupiter',
    paragraphs: [
      'Four points of light flank Jupiter. Each moon follows a different orbit.',
      'I mark the positions in pencil. By midnight the innermost dot is lost in the glare, but a round black shadow has appeared on the planet.',
      'Tomorrow the points will line up again in a different order.',
    ],
  },
  {
    id: 'two-tails', title: 'Two tails', plate: 'comet',
    paragraphs: [
      'The dust tail bends along the orbit. A fainter, straighter tail points away from the Sun.',
      'Dust scatters sunlight. The second tail shines with light from ionised gas swept along by the solar wind.',
      'A soft fan and a fine needle, both starting at the same fuzzy point.',
    ],
  },
  {
    id: 'evening-star', title: 'Evening star', plate: 'venus',
    paragraphs: [
      'As Venus rounds the near side of its orbit, the bright disc grows into a slender crescent.',
      'In the eyepiece the tips almost touch the fine crosshair. The planet looks larger each week, even as the sunlit fraction shrinks.',
      'To the naked eye it is still a single point of white light.',
    ],
  },
  {
    id: 'polar-cap', title: 'Polar cap', plate: 'mars',
    paragraphs: [
      'A pin of white light sits at one pole of Mars. For a moment the air is steady.',
      'The dark marking below it has moved since the last sketch. I turn the page and draw the outline again.',
      'Over a Martian year the tilt of the planet as it moves along its orbit brings the cap in and out of sunlight.',
    ],
  },
  {
    id: 'double-star', title: 'Double star', plate: 'stars',
    paragraphs: [
      'A single point of light splits into two as the telescope comes into focus.',
      'One looks white, the other much fainter. I turn off the drive and watch the pair drift across the field together.',
      'It would take years of careful measurements to trace the curve of a slow orbit.',
    ],
  },
]

const english: AtlasStrings = {
  label: 'Observing notes', search: 'Search', clear: 'Clear search', try: 'Try',
  previous: 'Previous', next: 'Next', ranking: 'How they rank', prints: 'Show prints',
  back: 'All results', reset: 'Clear search', noMatches: 'No matching notes',
  empty: 'No notes yet', score: 'BM25',
  explanation: 'Rare words count more. Repeats add less each time. Shorter notes get a boost.',
  open: title => 'Read ' + title,
  count: (found, total) => found + ' of ' + total + (total === 1 ? ' note' : ' notes'),
  position: (rank, total) => rank + ' of ' + total,
  words: n => n + (n === 1 ? ' word' : ' words'),
  frequency: (hits, docs, total) =>
    hits + (hits === 1 ? ' hit' : ' hits') + ' here · in ' + docs + ' of ' + total + ' notes',
}
const sampleQueries = ['Moon', 'Shadow', 'Orbit', 'Light']
const noQueries: readonly string[] = []

// Keep offsets in the original spelling. Normalisation is only for the lookup key.
function tokens(text: string) {
  return Array.from(text.matchAll(/[\p{L}\p{M}\p{N}]+/gu), m => ({
    key: m[0].normalize('NFKC').toLowerCase(), value: m[0], offset: m.index!,
  }))
}

function indexNotes(notes: readonly AtlasNote[]) {
  const df = new Map<string, number>()
  let total = 0
  const records = notes.map(note => {
    const words = tokens([note.title, ...note.paragraphs].join(' '))
    const freq = new Map<string, number>()
    for (const { key } of words) freq.set(key, (freq.get(key) ?? 0) + 1)
    for (const key of freq.keys()) df.set(key, (df.get(key) ?? 0) + 1)
    total += words.length
    return { note, freq, length: words.length }
  })
  return { records, df, average: total / records.length || 1 }
}

type Index = ReturnType<typeof indexNotes>
export interface AtlasHit {
  note: AtlasNote
  length: number
  score: number
  terms: { word: string; documents: number; hits: number; score: number }[]
}

function retrieve(index: Index, query: string): AtlasHit[] {
  const { records, df, average } = index
  const k1 = 1.2
  const b = 0.75
  const queryTerms = Array.from(new Set(tokens(query).map(t => t.key)), word => {
    const documents = df.get(word) ?? 0
    const idf = Math.log(1 + (records.length - documents + 0.5) / (documents + 0.5))
    return { word, documents, idf }
  })
  const hits: AtlasHit[] = []
  for (const { note, length, freq } of records) {
    const norm = k1 * (1 - b + b * length / average)
    const terms = queryTerms.map(({ word, documents, idf }) => {
      const count = freq.get(word) ?? 0
      return { word, documents, hits: count, score: idf * count * (k1 + 1) / (count + norm) }
    })
    const score = terms.reduce((sum, term) => sum + term.score, 0)
    if (score > 0 || !queryTerms.length) hits.push({ note, length, score, terms })
  }
  // Stable sort preserves corpus order for ties, including the empty search.
  return hits.sort((a, b) => b.score - a.score)
}

export function rankAtlas(notes: readonly AtlasNote[], query: string): AtlasHit[] {
  return retrieve(indexNotes(notes), query)
}

function passage(text: string, matches: Set<string>) {
  if (!matches.size) return text
  const output = []
  let from = 0
  for (const { key, value, offset } of tokens(text)) {
    if (!matches.has(key)) continue
    output.push(text.slice(from, offset), <mark key={offset}>{value}</mark>)
    from = offset + value.length
  }
  return [...output, text.slice(from)]
}

function between(value: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, value))
}

// Fixed seeds keep the engravings identical on the server and client.
function sequence(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function engraving() {
  const random = sequence(9062)
  let craters = ''
  let lips = ''
  let streaks = ''
  for (let i = 0; i < 460; i++) {
    const angle = random() * Math.PI * 2
    const dist = Math.sqrt(random()) * 163
    const x = Math.round(Math.cos(angle) * dist)
    const y = Math.round(Math.sin(angle) * dist)
    const r = Math.round(1 + random() ** 5 * 9 * (1 - dist / 290))
    craters += 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 1 ' + r * 2 + ' 0a' + r + ' ' + r + ' 0 1 1 -' + r * 2 + ' 0'
    lips += 'M' + (x - r) + ' ' + y + 'q' + r + ' ' + r * 1.5 + ' ' + r * 2 + ' 0'
  }
  for (let i = 0; i < 95; i++) {
    const angle = random() * Math.PI * 2
    const x = Math.round(Math.cos(angle) * random() * 210)
    const y = Math.round(Math.sin(angle) * random() * 260)
    streaks += 'M-44 84l' + x + ' ' + y
  }
  return { craters, lips, streaks }
}
const lunar = engraving()

function recordLines() {
  const random = sequence(704)
  let belts = ''
  let stars = ''
  let rays = ''
  let tail = ''
  for (let i = 0; i < 125; i++) {
    const y = Math.round(random() * 320 - 160)
    belts += 'M-160 ' + y + 'q160 ' + (Math.round(random() * 8) + 10) + ' 320 0'
    const x = Math.round(random() * 640)
    const v = Math.round(random() * 400)
    stars += 'M' + x + ' ' + v + 'h' + (i % 7 === 0 ? 2 : 0.8)
  }
  for (let i = 0; i < 840; i++) {
    const a = random() * Math.PI * 2
    const r = 126 + (1 + Math.cos(a * 2) * 0.42) * random() ** 3 * 137
    const x = (scale: number) => Math.round(scale * Math.cos(a))
    const y = (scale: number) => Math.round(scale * Math.sin(a))
    rays += 'M' + x(112) + ' ' + y(112) + 'Q' + x(151) + ' ' + y(151) + ' ' + x(r) + ' ' + y(r * .86)
  }
  for (let i = 0; i < 220; i++) {
    const lift = Math.round(random() ** 2 * 135)
    tail += 'M188 278Q382 ' + (205 - lift) + ' 680 ' + Math.round(125 - lift * 1.7 + random() * 55)
  }
  return { belts, stars, rays, tail }
}
const lines = recordLines()

function LunarSurface() {
  return <>
    <path d="M-156-52Q-141-128-86-139L-68-123-45-127-10-113 6-84-5-70-1-42-34-31-59-41-70-29-85-39-101-32-127-44-142-35ZM-156 0L-124-18-115-28-81-21-66-34-36-17-44 3-59 8-64 22-81 17-92 35-136 43Z" fill="#373937" opacity=".58"/>
    <path d="M35-108L54-112 77-92 72-75 87-58 81-43 62-38 49-46 26-40 9-61 25-71ZM91-48L123-55 125-38 110-26 116-6 97 5 87 28 64 12 51 9 44-12 73-25ZM-36-6L-16-16-4-10-5 25-31 34-48 21Z" fill="#3c3d3a" opacity=".48"/>
    <path d={lunar.craters} fill="#222322" opacity=".32"/>
    <path d={lunar.lips} fill="none" stroke="#fdfcf2" strokeWidth="1.45" opacity=".6"/>
    <path d={lunar.streaks} fill="none" stroke="#fffff6" strokeWidth=".95" opacity=".32"/>
    <circle cx="-44" cy="84" r="8" fill="#424340" stroke="#eeeeea" strokeWidth="4"/>
  </>
}

const Print = memo(function Print({ plate }: { plate: AtlasPlate }) {
  const id = 'at' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ref = (key: string) => 'url(#' + id + key + ')'
  const planet = plate === 'rings' || plate === 'jupiter'
  const rocky = plate === 'moon' || plate === 'crescent' || plate === 'mars'
  const rings = <>
    <ellipse rx="293" ry="66" stroke="#d4d2c8" strokeWidth="8"/>
    <ellipse rx="265" ry="61" stroke="#c3c2b9" strokeWidth="18"/>
    <ellipse rx="234" ry="54" stroke="#e8e7dc" strokeWidth="9"/>
    <ellipse rx="217" ry="51" stroke="#aaa99f" strokeWidth="5"/>
    <ellipse rx="260" ry="60" stroke="#1b1c19" strokeWidth="2"/>
    <ellipse rx="309" ry="72" stroke="#dcdbd1" strokeWidth="1.5"/>
    <ellipse rx="201" ry="49" stroke="#aaa99f" strokeWidth="1.5"/>
  </>
  return <svg className="rv-atlas-print" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs>
      <radialGradient id={id + 'stone'} cx=".28" cy=".29" r=".75">
        <stop stopColor="#f4f4ed"/><stop offset=".48" stopColor="#d1d1cb"/>
        <stop offset=".74" stopColor="#999a94"/><stop offset=".93" stopColor="#3d3e3a"/>
        <stop offset="1" stopColor="#181a18"/>
      </radialGradient>
      <radialGradient id={id + 'air'} cx=".42" cy=".24" r=".74">
        <stop stopColor="#fffff3"/><stop offset=".57" stopColor="#dadad1"/>
        <stop offset=".89" stopColor="#5d5e5a"/><stop offset="1" stopColor="#191a18"/>
      </radialGradient>
      <radialGradient id={id + 'flare'}>
        <stop stopColor="#fff"/><stop offset=".415" stopColor="#ffffee"/>
        <stop offset=".49" stopColor="#efeee0" stopOpacity=".6"/>
        <stop offset=".66" stopColor="#b6b5b1" stopOpacity=".22"/>
        <stop offset="1" stopColor="#9b9b95" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id={id + 'glint'}>
        <stop stopColor="white"/><stop offset=".12" stopColor="#ffffee" stopOpacity=".8"/>
        <stop offset=".42" stopColor="#ffffee" stopOpacity=".22"/>
        <stop offset="1" stopColor="#ffffee" stopOpacity="0"/>
      </radialGradient>
      <pattern id={id + 'line'} patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(-11)">
        <path d="M0 1H4" stroke="#171816" strokeWidth="1.3"/>
      </pattern>
      <clipPath id={id + 'orb'}><circle r="164"/></clipPath>
      <clipPath id={id + 'planet'}><circle r="126"/></clipPath>
      <clipPath id={id + 'front'}><path d="M-350 0H350V88H-350Z"/></clipPath>
    </defs>
    <rect width="640" height="400" fill="#171817"/>
    <path d={lines.stars} fill="none" stroke="#ecebe4" strokeLinecap="round" strokeWidth="1.6" opacity=".6"/>
    <g fill="none" stroke="#e9e9de" opacity=".28" strokeWidth="1">
      <circle cx="320" cy="200" r="235" strokeDasharray="2 7"/>
      <path d="M36 200H604M320 10V390" strokeDasharray="8 8"/>
      <path d="M55 185V215M585 185V215M305 22H335M305 378H335"/>
    </g>
    {rocky && <g transform={plate === 'mars' ? 'translate(320 200) rotate(37) scale(.8)' : 'translate(320 200)'}>
      <circle r="164" fill={ref('stone')}/>
      <g clipPath={ref('orb')}>
        {plate === 'mars'
          ? <>
            <path d="M-180-33Q-86-22-21 17L-8-12 42 17 102-11 110 24 141 35 108 57 42 31Q-22 119-141 78Z" fill="#464742" opacity=".7"/>
            <path d={lunar.craters} fill="#333330" opacity=".19"/>
            <ellipse cy="-161" rx="85" ry="25" fill="#fffff9"/>
          </>
          : <LunarSurface/>}
        <path d="M-164-164H164V164H-164Z" fill={ref('line')} opacity=".58"/>
        {plate === 'crescent' && <circle cx="37" cy="-23" r="162" fill="#151714" opacity=".89"/>}
      </g>
      <circle r="164" fill="none" stroke="#fafaf0" strokeWidth="1.2" opacity=".45"/>
    </g>}
    {planet && <g transform={plate === 'rings' ? 'translate(320 200) rotate(-23)' : 'translate(320 200) rotate(-9)'}>
      {plate === 'rings' && <g fill="none">{rings}</g>}
      <circle r="126" fill={ref('air')}/>
      <g clipPath={ref('planet')}>
        <g fill="none" stroke="#292a27">
          <path d={lines.belts} strokeWidth="1.2" opacity=".36"/>
          <path d="M-155-53Q0-25 155-53M-155 19Q0 41 155 19" strokeWidth={plate === 'jupiter' ? 22 : 11} opacity=".53"/>
          <path d="M-155-88Q0-67 155-88M-155 66Q0 87 155 66" strokeWidth="14" opacity=".24"/>
        </g>
        {plate === 'jupiter' && <ellipse cx="50" cy="30" rx="26" ry="13" fill="#50514c" stroke="#cecec6" strokeWidth="4"/>}
        <path d="M-126-126H126V126H-126Z" fill={ref('line')} opacity=".45"/>
        {plate === 'rings' && <path d="M-160 14Q0 57 160 14" stroke="#20201f" strokeWidth="11" fill="none" opacity=".64"/>}
      </g>
      {plate === 'rings' ? <>
        <g fill="none" clipPath={ref('front')}>{rings}</g>
        <circle cx="-197" cy="-98" r="10" fill={ref('stone')}/>
        <circle cx="-59" cy="-13" r="7" fill="#282927"/>
      </> : [-251, -169, 184, 259].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? 11 : 3} r={i % 2 ? 7 : 5} fill="#f3f3ea"/>)}
    </g>}
    {plate === 'eclipse' && <g transform="translate(320 200) rotate(-18)">
      <circle r="248" fill={ref('flare')}/>
      <path d={lines.rays} fill="none" stroke="#fffff7" strokeWidth="1" opacity=".42"/>
      <circle r="113" fill="#0d0e0e" stroke="#fffef2" strokeWidth="4"/>
      <circle cx="-83" cy="-77" r="57" fill={ref('glint')}/>
      <circle cx="-83" cy="-77" r="8" fill="white"/>
    </g>}
    {plate === 'venus' && <g transform="translate(320 200) rotate(-30)">
      <circle r="164" fill={ref('air')}/>
      <circle cx="-48" r="177" fill="#181918"/>
      <circle r="164" fill={ref('line')} opacity=".41"/>
    </g>}
    {plate === 'comet' && <>
      <path d={lines.tail} fill="none" stroke="#fffef1" strokeWidth="1.5" opacity=".2"/>
      <path d="M188 278L670 282M188 278L656 289" fill="none" stroke="#d5d4cb" strokeWidth="3" opacity=".62"/>
      <circle cx="188" cy="278" r="99" fill={ref('glint')}/>
      <circle cx="188" cy="278" r="11" fill="#fffef8"/>
    </>}
    {plate === 'stars' && [[272, 217, 180], [403, 156, 100]].map(([x, y, r]) =>
      <g key={x} transform={'translate(' + x + ' ' + y + ') rotate(18)'}>
        <circle r={r} fill={ref('glint')}/>
        <path d={'M0 -' + r + 'V' + r + 'M-' + r + ' 0H' + r} stroke="#fffef4" strokeWidth="1.6"/>
        <circle r={r / 11} fill="white"/>
      </g>)}
  </svg>
})

type IconName = 'search' | 'back' | 'forward' | 'open' | 'close' | 'rank' | 'print'
function Icon({ name }: { name: IconName }) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'search' && <><circle cx="10" cy="10" r="7.5"/><path d="M15.5 15.5 22 22"/></>}
    {name === 'close' && <path d="M5 5 19 19M19 5 5 19"/>}
    {name === 'back' && <path d="M21 12H3M11 4 3 12 11 20"/>}
    {name === 'forward' && <path d="M3 12H21M13 4 21 12 13 20"/>}
    {name === 'open' && <path d="M5 19 19 5M6 5H19V18"/>}
    {name === 'rank' && <path d="M3 5H21M3 12H16M3 19H11"/>}
    {name === 'print' && <><rect x="3" y="3" width="18" height="18"/><circle cx="12" cy="12" r="5"/></>}
  </svg>
}

function arrange(width: number, height: number) {
  const columns = width >= 1000 ? 3 : width >= 678 ? 2 : 1
  const small = columns === 1
  const head = Math.round(small ? between(height * .205, 137, 185) : between(height * .188, 128, 200))
  const foot = Math.round(small ? between(height * .129, 88, 125) : between(height * .13, 88, 140))
  const room = height - head - foot
  const w = Math.floor(Math.min(width * (small ? .822 : columns === 2 ? .411 : .286), room * .755, 485))
  const h = Math.floor(Math.min(room * (small ? .895 : .869), w * 1.01 + (small ? 160 : 138)))
  const gap = Math.round(Math.max(18, w * .056))
  const inset = Math.round(w * .034)
  const title = Math.round(between(w * .091, 24, 43))
  const titleLine = Math.round(title * 1.18)
  const font = between(w * .045, 15, 21)
  const line = Math.ceil(font * 1.34)
  const heel = Math.round(between(w * .154, 50, 70))
  const gapAfter = Math.max(8, Math.round(w * .024))
  const base = h - heel - 9
  const rows = base - 4 * line - gap - titleLine - gapAfter - inset < w * .48 ? 3 : 4
  const art = base - rows * line - gap - titleLine - gapAfter - inset
  const strip = Math.round(between(w * .174, 53, 78))
  const rise = art - strip
  const openTop = inset + strip + gap + titleLine + gapAfter
  const scale = Math.min((width - 28) / w, room * .975 / h, small ? 1.14 : 1.19)
  return {
    columns, head, foot, w, h, gap, inset, title, titleLine, font, line, heel,
    art, strip, rise, openTop, rows, scale,
  }
}
type Geometry = ReturnType<typeof arrange>
type Vars = CSSProperties & Record<`--rv-atlas-${string}`, number | string>
const px = (value: number) => value + 'px'

interface SheetProps {
  hit: AtlasHit
  rank: number
  offset: number
  total: number
  resultCount: number
  best: number
  visible: boolean
  selected: number
  details: boolean
  geometry: Geometry
  strings: AtlasStrings
  open: (rank: number) => void
  close: () => void
}

function Sheet({ hit, rank, offset, total, resultCount, best, visible, selected, details, geometry: g, strings, open, close }: SheetProps) {
  const { note, score, terms } = hit
  const matched = useMemo(() => new Set(terms.map(term => term.word)), [terms])
  const text = useMemo(() => note.paragraphs.map(p => passage(p, matched)), [note, matched])
  const match = note.paragraphs.findIndex(p => tokens(p).some(term => matched.has(term.key)))
  const snippet = Math.max(0, match)
  const viewport = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const crop = useRef<HTMLDivElement>(null)
  const active = selected === rank && rank >= 0
  const reading = selected >= 0
  const accessible = reading ? active : visible
  const scored = !active && details && visible
  const peek = g.columns === 1 && Math.abs(offset) === 1 && rank >= 0
  const subject = reading && rank >= 0 ? between(rank - selected, -2.35, 2.35) : between(offset, -2.7, 2.7)
  const angle = active ? 0 : subject * (reading ? 8 : g.columns === 2 ? 7 : 5.35) + (subject === 0 ? -.95 : .18)
  const x = active ? 0 : subject * g.w * (reading ? .943 : g.columns === 1 ? 1.055 : 1.006)
  const y = active ? 0 : g.h * (rank < 0 ? .42 : reading ? .086 : Math.abs(subject) * .057 - .024)
  const zoom = active ? g.scale : reading ? .86 : visible ? 1 : .935
  const opacity = active ? 1 : reading ? rank >= 0 && Math.abs(subject) === 1 ? .24 : 0 : visible ? 1 : peek ? .61 : 0
  const style: Vars = {
    '--rv-atlas-x': px(x), '--rv-atlas-y': px(y), '--rv-atlas-rotation': angle + 'deg',
    '--rv-atlas-zoom': zoom, opacity, zIndex: active ? 20 : 10 - Math.round(Math.abs(subject) * 2),
  }

  function syncScroll(box: HTMLDivElement, body: HTMLDivElement, frame: HTMLDivElement) {
    body.style.setProperty('--rv-atlas-scroll', px(box.scrollTop))
    const height = body.offsetHeight
    const room = box.clientHeight
    const overflow = Math.max(0, height - room)
    const thumb = Math.max(18, room * room / (height || 1))
    frame.style.setProperty('--rv-atlas-thumb-height', px(overflow > 0 ? thumb : 0))
    frame.style.setProperty('--rv-atlas-thumb-top', px((room - thumb) * box.scrollTop / (overflow || 1)))
  }

  // The reader and excerpt share one typeset passage. Clip to complete lines,
  // then compensate for the reader's scroll position when the paper closes.
  useLayoutEffect(() => {
    const box = viewport.current
    const body = copy.current
    const frame = crop.current
    if (!box || !body || !frame || rank < 0) return
    let disposed = false
    const frameMatch = () => {
      if (disposed) return
      const mark = body.querySelector('mark')
      const para = mark?.closest('p') ?? body.querySelector('p')
      if (!para) return
      const linesInParagraph = Math.round(para.offsetHeight / g.line)
      const line = mark ? Math.max(0, Math.floor(mark.offsetTop / g.line)) : 0
      const start = between(line - 1, 0, Math.max(0, linesInParagraph - g.rows))
      const excerptTop = para.offsetTop + start * g.line
      const shown = Math.min(g.rows, linesInParagraph)
      const maxScroll = Math.max(0, body.offsetHeight - box.clientHeight)
      const anchor = para.offsetTop + line * g.line
      box.scrollTop = between(anchor - Math.round(box.clientHeight * .26), 0, maxScroll)
      frame.style.setProperty('--rv-atlas-snippet-height', px(shown * g.line))
      body.style.setProperty('--rv-atlas-cut', px(g.rise - excerptTop))
      syncScroll(box, body, frame)
    }
    frameMatch()
    void document.fonts?.ready.then(frameMatch)
    return () => { disposed = true }
  }, [text, rank, g])

  return <article className="rv-atlas-sheet" style={style} data-rank={rank + 1}
    aria-label={accessible ? strings.position(rank + 1, resultCount) : undefined}
    data-open={active} data-details={scored} aria-hidden={!accessible}>
    <div className="rv-atlas-stock">
      <div className="rv-atlas-plate">
        <div className="rv-atlas-exposure"><Print plate={note.plate ?? 'stars'}/></div>
        {scored && <div className="rv-atlas-breakdown">
          <div className="rv-atlas-terms" tabIndex={terms.length > 1 ? 0 : undefined}>
            {terms.map(term => <div className="rv-atlas-factor" key={term.word}>
              <div><strong>{term.word}</strong><span>+{term.score.toFixed(3)}</span></div>
              <div className="rv-atlas-meter" aria-hidden="true"><i style={{ width: (best ? term.score / best * 100 : 0) + '%' }}/></div>
              <span>{strings.frequency(term.hits, term.documents, total)}</span>
            </div>)}
          </div>
          <div className="rv-atlas-length">{strings.words(hit.length)}</div>
        </div>}
        {active && <button type="button" className="rv-atlas-dismiss" aria-label={strings.back} onClick={close}>
          <Icon name="close"/>
        </button>}
      </div>
      <h3 className="rv-atlas-title" title={note.title}>{passage(note.title, matched)}</h3>
      <div ref={crop} className="rv-atlas-crop">
        <div ref={viewport} className="rv-atlas-viewport" tabIndex={active ? 0 : -1}
          role={active ? 'region' : undefined} aria-label={active ? note.title : undefined}
          onScroll={event => {
            if (active && copy.current && crop.current) syncScroll(event.currentTarget, copy.current, crop.current)
          }}>
          <div className="rv-atlas-copy" ref={copy}>
            {text.map((p, index) => <p key={index} aria-hidden={!active && index !== snippet}>{p}</p>)}
          </div>
        </div>
      </div>
      <div className="rv-atlas-imprint">
        {terms.length > 0 && <>
          <span>{strings.score}</span>
          <strong>{score.toFixed(3)}</strong>
          <span className="rv-atlas-ruler" aria-hidden="true">
            <i style={{ width: (best ? score / best * 100 : 0) + '%' }}/>
          </span>
        </>}
        {active
          ? <button type="button" className="rv-atlas-return" onClick={close}><Icon name="back"/>{strings.back}</button>
          : <Icon name="open"/>}
      </div>
      {!active && <button type="button" className="rv-atlas-read" tabIndex={accessible ? 0 : -1}
        aria-label={strings.open(note.title)} onClick={() => open(rank)}/>}
    </div>
  </article>
}

export function Atlas({
  notes = observingNotes, initialQuery, suggestions, strings, className = '',
  onQueryChange, onSelectionChange,
}: AtlasProps) {
  const root = useRef<HTMLElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const drag = useRef<{ x: number; y: number; id: number; moving: boolean } | null>(null)
  const dragged = useRef(false)
  const restoreFocus = useRef<number | null>(null)
  const [dimensions, setDimensions] = useState({ width: 1440, height: 900 })
  const [query, setQuery] = useState(initialQuery ?? (notes === observingNotes ? 'Moon' : ''))
  const [first, setFirst] = useState(0)
  const [openId, setOpenId] = useState<string | null>(null)
  const [ranking, setRanking] = useState(false)
  const labels = useMemo(() => ({ ...english, ...strings }), [strings])
  const choices = suggestions ?? (notes === observingNotes ? sampleQueries : noQueries)
  const index = useMemo(() => indexNotes(notes), [notes])
  const ranked = useMemo(() => retrieve(index, query), [index, query])
  const g = useMemo(() => arrange(dimensions.width, dimensions.height), [dimensions])
  const count = ranked.length
  const selected = openId === null ? -1 : ranked.findIndex(hit => hit.note.id === openId)
  const reading = selected >= 0
  const visibleCount = Math.min(g.columns, count)
  const limit = count - visibleCount
  const start = Math.min(limit, first)
  const best = ranked[0]?.score ?? 0
  const details = ranking && best > 0 && !reading
  const previous = reading ? selected > 0 : start > 0
  const next = reading ? selected < count - 1 : start < limit
  const searched = query.trim().toLowerCase()

  useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    const measure = () => {
      const width = element.clientWidth
      const height = element.clientHeight
      if (width && height) setDimensions(old =>
        old.width === width && old.height === height ? old : { width, height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (openId !== null && !reading) {
      setOpenId(null)
      onSelectionChange?.(null)
    }
  }, [openId, reading, onSelectionChange])

  useLayoutEffect(() => {
    const rank = restoreFocus.current
    if (rank === null) return
    const target = reading ? '.rv-atlas-dismiss' : '[data-rank="' + (rank + 1) + '"] .rv-atlas-read'
    root.current?.querySelector<HTMLButtonElement>(target)?.focus({ preventScroll: true })
    restoreFocus.current = null
  }, [reading, selected, start])

  function change(value: string) {
    setQuery(value)
    setFirst(0)
    setOpenId(null)
    setRanking(false)
    onQueryChange?.(value)
    if (reading) onSelectionChange?.(null)
  }
  function clear() {
    change('')
    search.current?.focus({ preventScroll: true })
  }
  function open(rank: number, focus = true) {
    const hit = ranked[rank]
    if (!hit) return
    if (focus) restoreFocus.current = rank
    setOpenId(hit.note.id)
    setFirst(between(start, Math.max(0, rank - visibleCount + 1), rank))
    onSelectionChange?.(hit.note)
  }
  function close() {
    restoreFocus.current = selected
    setFirst(between(start, Math.max(0, selected - visibleCount + 1), selected))
    setOpenId(null)
    onSelectionChange?.(null)
  }
  function move(direction: number) {
    if (direction > 0 ? !next : !previous) return
    if (reading) {
      open(selected + direction, !root.current?.querySelector('.rv-atlas-paging:focus-within'))
    } else {
      const focused = root.current?.querySelector('.rv-atlas-read:focus')
      if (focused) restoreFocus.current = start + direction + (direction > 0 ? visibleCount - 1 : 0)
      setFirst(start + direction)
    }
  }
  function down(event: ReactPointerEvent<HTMLDivElement>) {
    dragged.current = false
    if (!event.isPrimary || event.button !== 0 || reading || !limit) return
    if ((event.target as Element).closest('.rv-atlas-terms')) return
    drag.current = { x: event.clientX, y: event.clientY, id: event.pointerId, moving: false }
  }
  function glide(event: ReactPointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d || d.id !== event.pointerId) return
    const dx = event.clientX - d.x
    if (!d.moving) {
      if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(event.clientY - d.y)) return
      event.currentTarget.setPointerCapture(d.id)
      event.currentTarget.dataset.dragging = 'true'
      d.moving = dragged.current = true
    }
    const resistance = dx > 0 ? previous : next
    event.currentTarget.style.setProperty('--rv-atlas-drag', px(between(dx, -g.w, g.w) * (resistance ? .76 : .16)))
  }
  function end(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.type === 'lostpointercapture' && event.target !== event.currentTarget) return
    const d = drag.current
    if (!d || d.id !== event.pointerId) return
    drag.current = null
    delete event.currentTarget.dataset.dragging
    event.currentTarget.style.removeProperty('--rv-atlas-drag')
    const dx = event.clientX - d.x
    if (d.moving && event.type === 'pointerup' && Math.abs(dx) >= Math.min(60, g.w * .17)) move(dx > 0 ? -1 : 1)
  }

  const style: Vars = {
    '--rv-atlas-header': px(g.head), '--rv-atlas-footer': px(g.foot),
    '--rv-atlas-w': px(g.w), '--rv-atlas-h': px(g.h), '--rv-atlas-inset': px(g.inset),
    '--rv-atlas-art': px(g.art), '--rv-atlas-strip': px(g.strip), '--rv-atlas-rise': px(g.rise),
    '--rv-atlas-title': px(g.title), '--rv-atlas-title-line': px(g.titleLine), '--rv-atlas-gap': px(g.gap),
    '--rv-atlas-body': px(g.font), '--rv-atlas-line': px(g.line), '--rv-atlas-top': px(g.openTop),
    '--rv-atlas-heel': px(g.heel), '--rv-atlas-snippet-height': px(g.rows * g.line),
  }
  const fallback = useMemo(() => new Map(index.records.map(({ note, length }) =>
    [note.id, { note, length, score: 0, terms: [] } as AtlasHit])), [index])
  const byId = useMemo(() => new Map(ranked.map((hit, rank) => [hit.note.id, rank])), [ranked])
  // Retain a small collection for reordering. Large collections only mount the
  // visible spread and its neighbours, including an independently selected note.
  const mounted = notes.length <= 12
    ? [...ranked.map(hit => hit.note), ...notes.filter(note => !byId.has(note.id))]
    : ranked.slice(Math.max(0, (reading ? selected : start) - 1),
      (reading ? selected : start) + g.columns + 1).map(hit => hit.note)

  return <section className={'rv-atlas ' + className} style={style} ref={root} aria-label={labels.label}
    data-reading={reading} onKeyDown={event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return
      if (event.key === 'Escape' && (reading || details)) {
        event.preventDefault()
        if (reading) close()
        else setRanking(false)
      }
      if (event.target === search.current || event.shiftKey) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        const direction = event.key === 'ArrowLeft' ? -1 : 1
        const focused = (event.target as Element).closest('.rv-atlas-read')
        if (focused && !reading) {
          const current = Number(focused.closest('[data-rank]')?.getAttribute('data-rank'))
          const target = current + direction
          if (target > start && target <= start + visibleCount) {
            root.current?.querySelector<HTMLButtonElement>('[data-rank="' + target + '"] .rv-atlas-read')
              ?.focus({ preventScroll: true })
            return
          }
        }
        move(direction)
      }
    }}>
    <div className="rv-atlas-toolbar">
      <div className="rv-atlas-search" role="search">
        <Icon name="search"/>
        <input ref={search} value={query} type="text" inputMode="search" enterKeyHint="search"
          autoComplete="off" spellCheck={false} aria-label={labels.search} placeholder={labels.search}
          onChange={event => change(event.currentTarget.value)}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
              event.preventDefault()
              if (count) open(0)
            }
          }}/>
        {query && <button type="button" onClick={clear} aria-label={labels.clear} className="rv-atlas-clear"><Icon name="close"/></button>}
      </div>
      {details ? <p className="rv-atlas-explain">{labels.explanation}</p> : choices.length > 0 &&
        <div className="rv-atlas-queries">
          <span>{labels.try}</span>
          {choices.map(word => <button type="button" key={word} aria-pressed={searched === word.trim().toLowerCase()}
            onClick={() => change(word)}>{word}</button>)}
        </div>}
    </div>
    <div className="rv-atlas-stage" onPointerDown={down} onPointerMove={glide}
      onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
      onClickCapture={event => {
        if (dragged.current && event.detail > 0) {
          event.preventDefault()
          event.stopPropagation()
        }
      }}>
      {mounted.map(note => {
        const rank = byId.get(note.id) ?? -1
        const visible = rank >= start && rank < start + visibleCount
        return <Sheet key={note.id} hit={ranked[rank] ?? fallback.get(note.id)!}
          rank={rank} offset={rank - start - (visibleCount - 1) / 2} visible={visible}
          total={notes.length} resultCount={count} best={best} selected={selected} details={details}
          geometry={g} strings={labels} open={open} close={close}/>
      })}
      {!count && <div className="rv-atlas-empty">
        <h3>{notes.length ? labels.noMatches : labels.empty}</h3>
        {query && <button type="button" onClick={clear}>{labels.reset}<Icon name="back"/></button>}
      </div>}
    </div>
    <div className="rv-atlas-controls">
      <div className="rv-atlas-count" role="status" aria-live="polite" aria-atomic="true">
        {reading ? labels.position(selected + 1, count) : labels.count(count, notes.length)}
        {reading && <span className="rv-atlas-sr">{ranked[selected].note.title}</span>}
      </div>
      {reading
        ? <button type="button" className="rv-atlas-method" onClick={close}><Icon name="back"/>{labels.back}</button>
        : best > 0 && <button type="button" className="rv-atlas-method" aria-pressed={details} onClick={() => setRanking(!ranking)}>
          <Icon name={details ? 'print' : 'rank'}/>{details ? labels.prints : labels.ranking}
        </button>}
      <div className="rv-atlas-paging">
        <button type="button" aria-label={labels.previous} aria-disabled={!previous} onClick={() => move(-1)}><Icon name="back"/></button>
        <button type="button" aria-label={labels.next} aria-disabled={!next} onClick={() => move(1)}><Icon name="forward"/></button>
      </div>
    </div>
  </section>
}
