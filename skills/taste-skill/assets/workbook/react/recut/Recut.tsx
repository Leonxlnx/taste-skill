'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import './recut.css'

type Point = { x: number; y: number }
type Crop = Point & { width: number; height: number }
type Photo = {
  id: 'piano' | 'band' | 'strings'
  src: string
  description: string
  width: number
  height: number
  focus: Point
  ink: string
  credit: string
  work: string
  url: string
  license: string
  licenseUrl: string
  publisher?: { name: string; url: string }
}

const photos: Photo[] = [
  {
    id: 'piano', src: './piano-silhouette.jpg', width: 900, height: 600,
    description: 'Pianist in silhouette', focus: { x: 0.665, y: 0.225 }, ink: '#dcff45',
    credit: 'Stian Schløsser Møller (© stiansmollerfoto.no)',
    work: 'Hopkins Sentrum Scene 2022 210342',
    url: 'https://commons.wikimedia.org/wiki/File:Hopkins_Sentrum_Scene_2022_210342.jpg',
    license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  {
    id: 'band', src: './hess-is-more.jpg', width: 667, height: 1000,
    description: 'Band under red and blue lights', focus: { x: 0.67, y: 0.62 }, ink: '#ffb8de',
    credit: 'Per Lange', work: 'Hess Is More, Live at Sound Of Copenhagen, 2014',
    url: 'https://commons.wikimedia.org/wiki/File:Hess_Is_More,_Live_at_Sound_Of_Copenhagen,_2014.jpg',
    license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  {
    id: 'strings', src: './open-air-ensemble.jpg', width: 1500, height: 1000,
    description: 'Open-air string ensemble', focus: { x: 0.345, y: 0.55 }, ink: '#88ffeb',
    credit: '© Ayuntamiento de Madrid',
    publisher: {
      name: 'Diario de Madrid',
      url: 'https://diario.madrid.es/blog/notas-de-prensa/el-islandes-olafur-arnalds-hipnotiza-a-usera-con-su-propuesta-sonora/',
    },
    work: 'El islandés Ólafur Arnalds hipnotiza a Usera con su propuesta sonora 01',
    url: 'https://commons.wikimedia.org/wiki/File:El_island%C3%A9s_%C3%93lafur_Arnalds_hipnotiza_a_Usera_con_su_propuesta_sonora_01.jpg',
    license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  },
]

const formats = [
  { id: 'poster', label: 'Poster', width: 1200, height: 1500 },
  { id: 'ticket', label: 'Ticket', width: 1800, height: 750 },
  { id: 'led', label: 'Venue LED', width: 2400, height: 600 },
] as const
type Format = typeof formats[number]
type View = Format['id'] | 'source'
type Edit = 'title' | 'focus' | null
type Panel = 'credits' | 'saved' | 'library' | null
type Size = { width: number; height: number }

export type RecutResult = {
  title: string
  photo: Photo['id']
  src: string
  focus: Point
  cuts: (Format & { crop: Crop })[]
  attribution: string
}

export type RecutProps = { onSave?: (result: RecutResult) => void }

const storageKey = 'recut.last-set.v1'
const originalTitle = 'Phase Shift'
const showDetails = { date: '19 Sep', venue: 'River Hall', time: '20:00' }
const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n))
const cleanTitle = (s: string) => s.trim().replace(/\s+/gu, ' ')
const describeEdits = 'The photos were cropped and shaded. The lettering and graphics are new. All show details are fictional.'

function attribution(photo: Photo) {
  const publisher = photo.publisher ? ', ' + photo.publisher.name + '\n' + photo.publisher.url : ''
  return [
    photo.credit + publisher, photo.work, photo.url, photo.license + ' · ' + photo.licenseUrl,
    '', describeEdits, 'These adaptations are shared under ' + photo.license + '.',
  ].join('\n')
}

// Fractional coordinates are the same in the negative and in every print.
// For example, a chosen point 60% from the left stays 60% from the left.
function cropFor(photo: Photo, format: Size, focus: Point): Crop {
  const ratio = (format.width / format.height) / (photo.width / photo.height)
  const width = Math.min(1, ratio)
  const height = Math.min(1, 1 / ratio)
  return { x: (1 - width) * focus.x, y: (1 - height) * focus.y, width, height }
}

function makeSet(title: string, photo: Photo, focus: Point): RecutResult {
  return {
    title, photo: photo.id, src: photo.src, focus: { ...focus },
    cuts: formats.map(f => ({ ...f, crop: cropFor(photo, f, focus) })),
    attribution: attribution(photo),
  }
}

function loadSaved(): RecutResult | null {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) || 'null')
    const photo = photos.find(p => p.id === data?.photo)
    if (!photo || typeof data.title !== 'string' || !cleanTitle(data.title) || data.title.length > 32) return null
    const { x, y } = data.focus
    if (![x, y].every(n => Number.isFinite(n) && n >= 0 && n <= 1)) return null
    return makeSet(cleanTitle(data.title), photo, { x, y })
  } catch {
    return null
  }
}

// The four weights describe the poster, ticket, LED and uncropped photo.
// An interrupted move starts from its current combination of frames.
type Weights = [number, number, number, number]
const destinations: Record<View, Weights> = {
  poster: [1, 0, 0, 0], ticket: [0, 1, 0, 0], led: [0, 0, 1, 0], source: [0, 0, 0, 1],
}

function useFrame(view: View) {
  const [weights, setWeights] = useState<Weights>(destinations[view])
  const current = useRef(weights)
  useLayoutEffect(() => {
    const from = current.current
    const to = destinations[view]
    if (from === to) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const start = performance.now()
    let request = 0
    const update = (w: Weights) => {
      current.current = w
      setWeights(w)
    }
    const finish = () => {
      cancelAnimationFrame(request)
      update(to)
    }
    const step = (now: number) => {
      const t = clamp((now - start) / 660)
      if (t >= 1) return finish()
      const eased = 1 - (1 - t) ** 4 * (1 + 4 * t)
      update(from.map((v, i) => mix(v, to[i], eased)) as Weights)
      request = requestAnimationFrame(step)
    }
    if (preference.matches) finish()
    else request = requestAnimationFrame(step)
    preference.addEventListener('change', finish)
    return () => {
      cancelAnimationFrame(request)
      preference.removeEventListener('change', finish)
    }
  }, [view])
  return weights
}

function frameFor(area: Size, photo: Photo, weights: Weights) {
  let width = 0
  let height = 0
  let photoWidth = 0
  ;[...formats, photo].forEach((item, index) => {
    const scale = Math.min(area.width / item.width, area.height / item.height)
    width += item.width * scale * weights[index]
    height += item.height * scale * weights[index]
    photoWidth += Math.max(item.width, item.height * photo.width / photo.height) * scale * weights[index]
  })
  return { width, height, photoWidth, photoHeight: photoWidth * photo.height / photo.width }
}
type Frame = ReturnType<typeof frameFor>

function useArea() {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<Size>({ width: 1, height: 1 })
  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = element
      if (width && height) setSize(s => s.width === width && s.height === height ? s : { width, height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return { ref, size }
}

// Width estimates keep short words from stretching and guide the line break.
function typeWidth(s: string) {
  return Array.from(s).reduce((total, c) => {
    if (/[ilIj.,'! ]/.test(c)) return total + 0.248
    if (/[MWwm@]/.test(c)) return total + 0.825
    if (/[frt]/.test(c)) return total + 0.319
    return total + (/[A-Z]/.test(c) ? 0.66 : 0.53)
  }, 0)
}

function lines(title: string): [string, string] {
  const words = title.split(' ')
  let best: [string, string] = [title, '']
  let distance = Infinity
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ')
    const b = words.slice(i).join(' ')
    const error = Math.abs(typeWidth(a) - 1.28 * typeWidth(b))
    if (error < distance) {
      distance = error
      best = [a, b]
    }
  }
  return best
}

// Normalized slots allow the same pieces of type to travel between layouts.
type Slot = [number, number, number, number]
function between(a: Slot, b: Slot, across: number, down = across): Slot {
  return [mix(a[0], b[0], across), mix(a[1], b[1], down), mix(a[2], b[2], across), mix(a[3], b[3], down)]
}

function design(focus: Point, title: string, weights: Weights) {
  const [a, b] = lines(title)
  const top = focus.y > 0.5
  const left = focus.x >= 0.5
  const start = top ? 0.041 : 0.53
  const tx = left ? 0.152 : 0.526
  const stub = left ? 0 : 0.88
  const edge = clamp(Math.max(1 - focus.x, focus.x) - 0.091, 0.404, 0.66)
  const lx = left ? 0.026 : 0.974 - edge
  const glyph = Math.min(0.096, edge * 0.17)
  const words = edge - glyph - 0.016
  const split = b ? clamp(typeWidth(a) / (typeWidth(a) + typeWidth(b)), 0.24, 0.76) : 1
  const first = (words - (b ? 0.015 : 0)) * split
  const ticket = weights[1] / (weights[0] + weights[1] || 1)
  const led = weights[2] / (weights[0] + weights[1] + weights[2] || 1)
  // Open the horizontal space before lifting the second line into it.
  const travel = (p: Slot, t: Slot, l: Slot) => between(
    between(p, t, ticket), l, smooth(led / 0.62), smooth((led - 0.38) / 0.62),
  )
  const firstBox = travel(
    [0.038, start + (b ? 0 : 0.186), 0.906, 0.173],
    [tx, b ? 0.158 : 0.392, 0.318, 0.249],
    [lx, 0.31, first, 0.38],
  )
  const secondBox = travel(
    [0.038, start + 0.185, 0.644, 0.173],
    [tx, 0.431, 0.215, 0.249],
    [lx + first + 0.015, 0.31, words - first - 0.015, 0.38],
  )
  const orbitBox = travel(
    [0.726, start + (b ? 0.185 : 0), 0.227, 0.174],
    [tx + 0.231, b ? 0.441 : 0.126, 0.09, 0.217],
    [lx + edge - glyph, 0.5 - glyph * 2, glyph, glyph * 4],
  )
  const footer = start + 0.397
  const date = between([0.053, footer, 0.17, 0.024], [stub + 0.014, 0.35, 0.092, 0.064], ticket)
  const time = between([0.83, footer, 0.119, 0.024], [stub + 0.014, 0.573, 0.092, 0.064], ticket)
  const venue = between([0.317, footer, 0.366, 0.024], [tx + 0.004, 0.78, 0.248, 0.049], ticket)
  return { a, b, firstBox, secondBox, orbitBox, date, time, venue, ticket, led, top, left, stub }
}

function TypeLine({ text, slot, height, color, small = false, align = 0 }: {
  text: string; slot: Slot; height: number; color: string; small?: boolean; align?: number
}) {
  if (!text) return null
  const [x, y, w, h] = slot
  const descender = !small && /[gjpqyç]/u.test(text)
  const extent = descender ? 0.91 : 0.711
  const units = Math.max(0.2, typeWidth(text))
  const size = Math.min(h * height / extent, w * 1000 / units / (small ? 0.87 : 0.65))
  const length = Math.min(w * 1000, size * units * (small ? 1.17 : 1.56))
  const baseline = (y + h / 2) * height + size * (descender ? 0.25 : 0.35)
  return (
    <text x={x * 1000 + (w * 1000 - length) * align} y={baseline}
      textLength={length} lengthAdjust="spacingAndGlyphs" fontSize={size}
      fontWeight={small ? 600 : 800} fill={color} stroke={small ? 'none' : color}
      strokeWidth={size * 0.029} strokeLinejoin="round" letterSpacing={size * (small ? -0.024 : -0.058)}>
      {text}
    </text>
  )
}

function Resonance({ slot, height, turn, color }: { slot: Slot; height: number; turn: number; color: string }) {
  const [x, y, w, h] = slot
  const width = 1000 * w
  const depth = height * h
  const position = 'translate(' + (1000 * x + width / 2) + ' ' + (height * y + depth / 2) + ')'
  return (
    <g transform={position + ' scale(' + width / 200 + ' ' + depth / 200 + ') rotate(' + turn + ')'}
      fill="none" stroke={color} strokeWidth={4.2}>
      {Array.from({ length: 14 }, (_, i) => (
        <ellipse key={i} cx="0" cy="-34" rx="33" ry="62" transform={'rotate(' + i * 360 / 14 + ')'} />
      ))}
    </g>
  )
}

type ArtProps = {
  frame: Frame
  format: Format
  weights: Weights
  photo: Photo
  title: string
  focus: Point
}

function Artwork({ frame, format, weights, photo, title, focus }: ArtProps) {
  const id = 'recut-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const h = frame.height / frame.width * 1000
  const sw = frame.photoWidth / frame.width * 1000
  const sh = frame.photoHeight / frame.width * 1000
  const d = design(focus, title, weights)
  const horizontal = d.ticket * (1 - d.led) + d.led
  const endX = mix(0.5, d.left ? 0 : 1, horizontal)
  const endY = mix(d.top ? 0 : 1, 0.5, horizontal)
  const printed = smooth(1 - weights[3] * 1.6)
  const paper = smooth(weights[1])
  const seam = d.left ? 120 : 880
  const r = 9 * paper
  const tone = Math.round(246 - 232 * paper)
  const edgeColor = 'rgb(' + [tone, tone, tone].join(',') + ')'
  const ticketPath = [
    'M 0 0 H', seam - r, 'Q', seam, r * 2, seam + r, '0 H 1000 V', h, 'H', seam + r,
    'Q', seam, h - 2 * r, seam - r, h, 'H 0 Z',
  ].join(' ')
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={frame.width} height={frame.height}
      viewBox={'0 0 1000 ' + h} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={id + '-trim'}><path d={ticketPath} /></clipPath>
        <linearGradient id={id + '-shade'} x1={1 - endX} y1={1 - endY} x2={endX} y2={endY}>
          <stop offset="0" stopColor="#030406" stopOpacity="0" />
          <stop offset={0.31 + horizontal * 0.075} stopColor="#030406" stopOpacity="0.03" />
          <stop offset="0.62" stopColor="#030406" stopOpacity="0.64" />
          <stop offset="1" stopColor="#030406" stopOpacity="0.89" />
        </linearGradient>
      </defs>
      <g clipPath={'url(#' + id + '-trim)'}>
        <image href={photo.src} preserveAspectRatio="none" width={sw} height={sh}
          x={(1000 - sw) * focus.x} y={(h - sh) * focus.y} />
        <g opacity={printed} fontFamily="Arial, Helvetica, sans-serif">
          <rect width="1000" height={h} fill={'url(#' + id + '-shade)'} />
          {paper > 0 && (
            <g opacity={paper}>
              <rect x={1000 * d.stub} y="0" width="120" height={h} fill={photo.ink} />
              <line x1={seam} y1="0" x2={seam} y2={h} stroke="#08090a" strokeWidth="4" strokeDasharray="5 6" />
              <line x1={d.stub * 1000 + 15} x2={d.stub * 1000 + 105} y1={h * 0.495} y2={h * 0.495} stroke="#08090a" strokeWidth="1.5" />
            </g>
          )}
          <TypeLine text={d.a} slot={d.firstBox} height={h} color={photo.ink} />
          <TypeLine text={d.b} slot={d.secondBox} height={h} color={photo.ink} />
          <Resonance slot={d.orbitBox} height={h} turn={-12 + 46 * paper + 115 * d.led} color={photo.ink} />
          <g opacity={1 - smooth(d.led * 1.85)}>
            <TypeLine text={showDetails.date} slot={d.date} height={h} color={edgeColor} small align={d.ticket / 2} />
            <TypeLine text={showDetails.venue} slot={d.venue} height={h} color="#f6f6f6" small align={(1 - d.ticket) / 2} />
            <TypeLine text={showDetails.time} slot={d.time} height={h} color={edgeColor} small align={1 - d.ticket / 2} />
          </g>
        </g>
        {weights[3] > 0 && (
          <g opacity={smooth((weights[3] - 0.6) / 0.4)}>
            {formats.map(f => {
              const box = cropFor(photo, f, focus)
              const selected = f.id === format.id
              const rect = { x: box.x * 1000, y: box.y * h, width: box.width * 1000, height: box.height * h }
              return (
                <g key={f.id} fill="none" strokeDasharray={selected ? undefined : '5 5'}>
                  <rect {...rect} stroke="#08090a" strokeOpacity="0.48" strokeWidth={selected ? 4 : 2}
                    vectorEffect="non-scaling-stroke" />
                  <rect {...rect} stroke={selected ? photo.ink : '#fff'} strokeOpacity={selected ? 1 : 0.77}
                    strokeWidth={selected ? 2 : 1} vectorEffect="non-scaling-stroke" />
                </g>
              )
            })}
          </g>
        )}
      </g>
    </svg>
  )
}

// PNGs already contain compressed image data. Store them in one uncompressed
// ZIP so the browser only needs to grant a single download.
function makeArchive(files: { name: string; data: ArrayBuffer }[]) {
  const table = new Uint32Array(256)
  for (let i = 0; i < table.length; i++) {
    let c = i
    for (let j = 0; j < 8; j++) c = (c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0)
    table[i] = c
  }
  const contents: ArrayBuffer[] = []
  const directory: ArrayBuffer[] = []
  const today = new Date()
  const date = ((today.getFullYear() - 1980) << 9) | ((today.getMonth() + 1) << 5) | today.getDate()
  const time = (today.getHours() << 11) | (today.getMinutes() << 5) | (today.getSeconds() >> 1)
  let offset = 0
  let directorySize = 0
  for (const file of files) {
    const bytes = new Uint8Array(file.data)
    let crc = 0xffffffff
    for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ table[(crc ^ bytes[i]) & 255]
    const name = new TextEncoder().encode(file.name)
    const headerBuffer = new ArrayBuffer(30 + name.length)
    const header = new DataView(headerBuffer)
    header.setUint32(0, 0x04034b50, true)
    header.setUint16(4, 20, true)
    header.setUint16(10, time, true)
    header.setUint16(12, date, true)
    header.setUint32(14, crc ^ 0xffffffff, true)
    header.setUint32(18, bytes.length, true)
    header.setUint32(22, bytes.length, true)
    header.setUint16(26, name.length, true)
    new Uint8Array(header.buffer, 30).set(name)
    const entryBuffer = new ArrayBuffer(46 + name.length)
    const entry = new DataView(entryBuffer)
    entry.setUint32(0, 0x02014b50, true)
    entry.setUint16(4, 20, true)
    new Uint8Array(entry.buffer, 6, 26).set(new Uint8Array(header.buffer, 4, 26))
    entry.setUint32(42, offset, true)
    new Uint8Array(entry.buffer, 46).set(name)
    contents.push(headerBuffer, file.data)
    directory.push(entryBuffer)
    offset += header.byteLength + bytes.length
    directorySize += entry.byteLength
  }
  const endBuffer = new ArrayBuffer(22)
  const end = new DataView(endBuffer)
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(8, files.length, true)
  end.setUint16(10, files.length, true)
  end.setUint32(12, directorySize, true)
  end.setUint32(16, offset, true)
  return new Blob([...contents, ...directory, endBuffer], { type: 'application/zip' })
}

async function draw(src: string, width: number, height: number) {
  const picture = new Image()
  picture.src = src
  await picture.decode()
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('No canvas')
  context.drawImage(picture, 0, 0, width, height)
  return canvas
}

async function saveFiles(gallery: HTMLElement, photo: Photo, result: RecutResult) {
  const art = Array.from(gallery.querySelectorAll('svg'), svg => svg.cloneNode(true) as SVGSVGElement)
  const original = await draw(photo.src, photo.width, photo.height)
  const localImage = original.toDataURL('image/png')
  const files: { name: string; data: ArrayBuffer }[] = []
  for (let i = 0; i < formats.length; i++) {
    const f = formats[i]
    const svg = art[i]
    svg.removeAttribute('xmlns')
    svg.querySelector('image')?.setAttribute('href', localImage)
    const svgData = new XMLSerializer().serializeToString(svg)
    const url = URL.createObjectURL(new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' }))
    try {
      const canvas = await draw(url, f.width, f.height)
      const png = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(b => b ? resolve(b) : reject(new Error('PNG export failed')), 'image/png')
      })
      files.push({ name: f.id + '.png', data: await png.arrayBuffer() })
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  const credit = new Blob([result.title + '\n\n' + result.attribution + '\n'])
  files.push({ name: 'Credits.txt', data: await credit.arrayBuffer() })
  const file = URL.createObjectURL(makeArchive(files))
  const link = document.createElement('a')
  const slug = result.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  link.href = file
  link.download = (slug || 'concert') + '-recut.zip'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(file), 30000)
}

const paths = {
  poster: 'M6 3.5h12v17H6z',
  ticket: 'M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4z M8 6v2m0 3v2m0 3v2',
  led: 'M1.5 8h21v8h-21z',
  title: 'M4 20l5-1L21 7l-4-4L5 15z M14.5 5.5l4 4',
  focus: 'M3 9V4h5M16 4h5v5M3 15v5h5m8 0h5v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-9v.3',
  download: 'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
  save: 'M6 3.5h12V21l-6-4-6 4z',
  history: 'M4 5v5h5M4.6 9a8 8 0 1 1 .3 7M12 8v5l3 2',
  close: 'M5 5l14 14m0-14L5 19',
  done: 'M4 12l5 5L20 6',
}
function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" focusable="false" width="21" height="21" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}

function Credits() {
  return (
    <div className="rc-credits">
      {photos.map(p => (
        <div className="rc-credit" key={p.id}>
          <img alt={p.description} src={p.src} />
          <div>
            <strong>{p.credit}</strong>
            {p.publisher && <>, <a href={p.publisher.url} target="_blank" rel="noreferrer">{p.publisher.name}</a></>}
            <div><a href={p.url} target="_blank" rel="noreferrer">{p.work}</a></div>
            <a href={p.licenseUrl} target="_blank" rel="noreferrer">{p.license}</a>
          </div>
        </div>
      ))}
      <p>{describeEdits} Each design keeps the license of its photo.</p>
    </div>
  )
}

function SavedSet({ result, persistent, restore }: {
  result: RecutResult; persistent: boolean; restore: (() => void) | null
}) {
  const gallery = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'ready' | 'busy' | 'error'>('ready')
  const photo = photos.find(p => p.id === result.photo) || photos[0]
  async function download() {
    if (!gallery.current || state === 'busy') return
    setState('busy')
    try {
      await saveFiles(gallery.current, photo, result)
      setState('ready')
    } catch {
      setState('error')
    }
  }
  return (
    <>
      <p className="rc-saved-note">
        {persistent ? 'Your latest set is saved on this device.' : 'This set will stay here until you refresh.'}
      </p>
      <div className="rc-gallery" role="group" aria-label={result.title + ' previews'} ref={gallery}>
        {formats.map(f => (
          <figure key={f.id}>
            <Artwork format={f} frame={frameFor(f, photo, destinations[f.id])}
              weights={destinations[f.id]} photo={photo} title={result.title} focus={result.focus} />
            <figcaption>{f.label} <span>{f.width} × {f.height}</span></figcaption>
          </figure>
        ))}
      </div>
      <div className="rc-download">
        {restore && <button type="button" className="rc-text-button" onClick={restore}>Edit saved set</button>}
        <span>3 PNGs and photo credit</span>
        <button type="button" className="rc-primary" disabled={state === 'busy'} onClick={download}>
          <Icon name="download" />{state === 'busy' ? 'Preparing…' : 'Download ZIP'}
        </button>
      </div>
      {state === 'error' && <p role="alert">Couldn’t export the photos. Check that they loaded and try again.</p>}
    </>
  )
}

function Loupe({ photo, frame, focus }: { photo: Photo; frame: Frame; focus: Point }) {
  const diameter = Math.min(122, frame.width * 0.35)
  const zoom = clamp(photo.width * 1.18 / frame.width, 1.85, 4)
  const left = clamp(focus.x * frame.width, diameter / 2 + 4, frame.width - diameter / 2 - 4)
  const top = focus.y * frame.height + (focus.y < 0.44 ? 1 : -1) * (diameter / 2 + 56)
  const width = frame.photoWidth * zoom
  const height = frame.photoHeight * zoom
  return (
    <span className="rc-loupe" aria-hidden="true" style={{ left, top, width: diameter, height: diameter }}>
      <img alt="" src={photo.src} draggable={false} style={{
        width, height, left: diameter / 2 - focus.x * width, top: diameter / 2 - focus.y * height,
      }} />
      <i />
    </span>
  )
}

export function Recut({ onSave }: RecutProps) {
  const [photo, setPhoto] = useState(photos[0])
  const [format, setFormat] = useState<Format>(formats[0])
  const [points, setPoints] = useState<Record<Photo['id'], Point>>({
    piano: photos[0].focus, band: photos[1].focus, strings: photos[2].focus,
  })
  const [title, setTitle] = useState(originalTitle)
  const [edit, setEdit] = useState<Edit>(null)
  const [draftTitle, setDraftTitle] = useState(title)
  const [draftFocus, setDraftFocus] = useState(photo.focus)
  const [dragging, setDragging] = useState(false)
  const [saved, setSaved] = useState<RecutResult | null>(null)
  const [persistent, setPersistent] = useState(true)
  const [panel, setPanel] = useState<Panel>(null)
  const modal = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const negative = useRef<HTMLImageElement>(null)
  const picker = useRef<HTMLButtonElement>(null)
  const titleButton = useRef<HTMLButtonElement>(null)
  const focusButton = useRef<HTMLButtonElement>(null)
  const returnTo = useRef<Edit>(null)
  const hint = useId()
  const dialogTitle = useId()
  const area = useArea()
  const view = edit === 'focus' ? 'source' : format.id
  const weights = useFrame(view)
  const frame = frameFor(area.size, photo, weights)
  const focus = edit === 'focus' ? draftFocus : points[photo.id]
  const shownTitle = edit === 'title' ? cleanTitle(draftTitle) || title : title
  const valid = edit !== 'title' || !!cleanTitle(draftTitle)
  const position = { left: focus.x * 100 + '%', top: focus.y * 100 + '%' }
  const coordinates = Math.round(focus.x * 100) + '% across, ' + Math.round(focus.y * 100) + '% down'
  const details = format.id === 'led' ? '' : Object.values(showDetails).join(', ') + '. '
  const previewLabel = format.label + ' preview of ' + shownTitle + '. ' + details + photo.description + '. Choose focus.'
  const picking = edit === 'focus'

  useEffect(() => { setSaved(loadSaved()) }, [])
  useLayoutEffect(() => {
    if (edit === 'title') {
      field.current?.focus({ preventScroll: true })
      field.current?.select()
    } else if (edit === 'focus') {
      picker.current?.focus({ preventScroll: true })
    } else if (returnTo.current) {
      const target = returnTo.current === 'focus' ? focusButton : titleButton
      target.current?.focus({ preventScroll: true })
      returnTo.current = null
    }
  }, [edit])
  useLayoutEffect(() => {
    const dialog = modal.current
    if (!dialog) return
    if (panel && !dialog.open) dialog.showModal()
    if (!panel && dialog.open) dialog.close()
  }, [panel])

  function finishEditing(accept: boolean, returnFocus = true) {
    if (accept && !valid) return
    setDragging(false)
    if (accept && edit === 'title') setTitle(shownTitle)
    if (accept && edit === 'focus') setPoints(previous => ({ ...previous, [photo.id]: draftFocus }))
    if (returnFocus) returnTo.current = edit
    setEdit(null)
  }

  function save() {
    if (!valid) return
    const result = makeSet(shownTitle, photo, focus)
    if (edit) finishEditing(true, false)
    setSaved(result)
    try {
      localStorage.setItem(storageKey, JSON.stringify({ title: shownTitle, photo: photo.id, focus }))
      setPersistent(true)
    } catch {
      setPersistent(false)
    }
    setPanel('saved')
    onSave?.(result)
  }

  function restore() {
    if (!saved) return
    setTitle(saved.title)
    setPhoto(photos.find(item => item.id === saved.photo) || photos[0])
    setPoints(previous => ({ ...previous, [saved.photo]: saved.focus }))
    setEdit(null)
    setPanel(null)
  }

  function pointAt(x: number, y: number): Point {
    const bounds = negative.current?.getBoundingClientRect()
    if (!bounds || !bounds.width || !bounds.height) return focus
    return { x: clamp((x - bounds.left) / bounds.width), y: clamp((y - bounds.top) / bounds.height) }
  }
  function beginFocus(at: Point) {
    setDraftFocus(at)
    setEdit('focus')
  }
  function drag(event: PointerEvent<HTMLButtonElement>) {
    if (!picking || !event.isPrimary) return
    if (event.type === 'pointerdown') {
      if (event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      setDragging(true)
      event.currentTarget.focus({ preventScroll: true })
    }
    if (event.type === 'pointerup') setDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      setDraftFocus(pointAt(event.clientX, event.clientY))
    }
  }
  function movePoint(event: KeyboardEvent<HTMLButtonElement>) {
    const step = event.shiftKey ? 0.05 : 0.01
    const offsets: Record<string, Point> = {
      ArrowLeft: { x: -step, y: 0 }, ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step }, ArrowDown: { x: 0, y: step },
    }
    const by = offsets[event.key]
    if (!by && event.key !== 'Home') return
    event.preventDefault()
    beginFocus(by ? { x: clamp(focus.x + by.x), y: clamp(focus.y + by.y) } : photo.focus)
  }

  return (
    <section className="live-recut" aria-label="Recut concert photo editor"
      style={{ '--rc-ink': photo.ink } as CSSProperties}
      data-view={view} data-moving={weights !== destinations[view] ? 'true' : 'false'}
      onKeyDown={e => {
        if (e.key === 'Escape' && edit && !panel) {
          e.preventDefault()
          finishEditing(false)
        }
      }}>
      <div className="rc-ambient" aria-hidden="true">
        <img key={photo.id} src={photo.src} alt="" draggable={false}
          style={{ objectPosition: position.left + ' ' + position.top }} />
      </div>
      <div className="rc-screen">
        <header className="rc-head">
          <div className="rc-brand">
            <svg width="40" height="36" viewBox="0 0 42 36" aria-hidden="true" fill="currentColor">
              <path d="M1 4h21l-4 7H8v14H1zM41 32H20l4-7h10V11h7zM26 2h8L16 34H8z" />
            </svg>
            Recut
          </div>
          <div className="rc-tools">
            <button type="button" className="rc-text-button rc-info" aria-label="Photo credits"
              title="Photo credits" onClick={() => setPanel('credits')}>
              <Icon name="info" /><span>Photo credits</span>
            </button>
            {saved && !edit && (
              <button type="button" className="rc-text-button rc-square" title="Open saved set"
                aria-label="Open saved set" onClick={() => setPanel('library')}><Icon name="history" /></button>
            )}
            <button type="button" className="rc-primary" disabled={!valid} onClick={save}>
              <Icon name="save" />Save set
            </button>
          </div>
        </header>

        <div className="rc-area" ref={area.ref}>
          <div className="rc-frame" style={{ width: frame.width, height: frame.height }}>
            <img className="rc-negative" key={photo.id} ref={negative} src={photo.src} alt="" draggable={false}
              style={{ width: frame.photoWidth, height: frame.photoHeight,
                left: (frame.width - frame.photoWidth) * focus.x,
                top: (frame.height - frame.photoHeight) * focus.y }} />
            <div className="rc-paper" key={'art-' + photo.id}>
              <Artwork frame={frame} format={format} weights={weights} photo={photo} title={shownTitle} focus={focus} />
            </div>
            <span className="rc-trim" aria-hidden="true"><i /><i /><i /><i /></span>
            <button ref={picker} type="button" className="rc-pick" disabled={edit === 'title'}
              aria-label={picking ? 'Focus point, ' + coordinates : previewLabel}
              aria-describedby={picking ? hint : undefined}
              aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home"
              onKeyDown={movePoint}
              onPointerDown={drag} onPointerMove={drag} onPointerUp={drag}
              onLostPointerCapture={() => setDragging(false)} onPointerCancel={() => setDragging(false)}
              onClick={e => {
                if (!picking) beginFocus(e.detail === 0 ? focus : pointAt(e.clientX, e.clientY))
                else if (e.detail === 0) finishEditing(true)
              }}>
              <span className="rc-target" style={position} aria-hidden="true"><i /></span>
              {picking && dragging && <Loupe photo={photo} frame={frame} focus={focus} />}
            </button>
          </div>
        </div>

        <footer className="rc-foot">
          {!edit ? (
            <div className="rc-controls">
              <div className="rc-photos" role="group" aria-label="Choose a photo">
                {photos.map(p => (
                  <button type="button" key={p.id} aria-label={p.description} title={p.description}
                    aria-pressed={p.id === photo.id} onClick={() => setPhoto(p)}>
                    <img alt="" src={p.src} draggable={false}
                      style={{ objectPosition: p.focus.x * 100 + '% ' + p.focus.y * 100 + '%' }} />
                  </button>
                ))}
              </div>
              <div className="rc-formats" role="group" aria-label="Preview format">
                {formats.map(f => (
                  <button type="button" key={f.id} onClick={() => setFormat(f)}
                    title={f.width + ' × ' + f.height} aria-pressed={format.id === f.id}>
                    <Icon name={f.id} />{f.label}
                  </button>
                ))}
              </div>
              <div className="rc-adjust">
                <button className="rc-text-button" type="button" ref={titleButton} aria-label="Edit title"
                  onClick={() => { setDraftTitle(title); setEdit('title') }}>
                  <Icon name="title" /><span><span className="rc-long">Edit </span>title</span>
                </button>
                <button className="rc-text-button" type="button" ref={focusButton} aria-label="Set focus"
                  onClick={() => beginFocus(focus)}>
                  <Icon name="focus" /><span><span className="rc-long">Set </span>focus</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rc-editor">
              <button className="rc-text-button" type="button" onClick={() => finishEditing(false)}>Cancel</button>
              {edit === 'title' ? (
                <label className="rc-field">
                  <span>Show title</span>
                  <input type="text" ref={field} aria-label="Show title" value={draftTitle}
                    autoComplete="off" maxLength={32} placeholder="Enter a show title" aria-invalid={!valid}
                    onChange={event => setDraftTitle(event.currentTarget.value)}
                    onKeyDown={event => {
                      if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                        event.preventDefault()
                        finishEditing(true)
                      }
                    }} />
                  <span>{draftTitle.length}/32</span>
                </label>
              ) : (
                <div className="rc-hint" id={hint}>
                  <span>Pick a detail to keep in every crop.</span>
                  <small>Tap, drag or use the arrow keys. <button type="button"
                    onClick={() => { setDraftFocus(photo.focus); picker.current?.focus({ preventScroll: true }) }}>Reset</button>
                  </small>
                  <span className="rc-hidden" aria-live="polite">{coordinates}</span>
                </div>
              )}
              <button className="rc-primary" type="button" disabled={!valid} onClick={() => finishEditing(true)}>
                <Icon name="done" />Done
              </button>
            </div>
          )}
        </footer>
      </div>

      <dialog ref={modal} className="rc-dialog" aria-labelledby={dialogTitle}
        onCancel={e => { e.preventDefault(); setPanel(null) }}
        onClick={e => { if (e.target === e.currentTarget) setPanel(null) }}>
        <div className="rc-dialog-body">
          <div className="rc-dialog-head">
            <h2 id={dialogTitle}>{panel === 'credits' ? 'Photo credits' : panel === 'saved' ? 'Set saved' : 'Saved set'}</h2>
            <button className="rc-text-button rc-square" type="button" aria-label="Close"
              onClick={() => setPanel(null)}><Icon name="close" /></button>
          </div>
          {panel === 'credits' ? <Credits /> : panel && saved ? (
            <SavedSet result={saved} persistent={persistent} restore={panel === 'library' ? restore : null} />
          ) : null}
        </div>
      </dialog>
    </section>
  )
}
