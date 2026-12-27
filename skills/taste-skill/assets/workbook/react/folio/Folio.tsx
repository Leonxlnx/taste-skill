'use client'

import {
  useEffect, useId, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode,
} from 'react'
import './folio.css'

export type FolioEase = 'smooth' | 'linear' | 'in' | 'out'
export type FolioKey = {
  frame: number
  x: number
  y: number
  scale: number
  angle: number
  ease: FolioEase
}
export type FolioPalette = { name: string; paper: string; ink: string; spot: string }
export type FolioLayer = {
  id: string
  label: string
  icon?: 'picture' | 'type' | 'seal' | 'circle'
  keys: readonly FolioKey[]
  draw: (colors: FolioPalette, id: string) => ReactNode
}
export type FolioMaterial = {
  name: string
  width: number
  height: number
  palettes: readonly [FolioPalette, ...FolioPalette[]]
  layers: readonly [FolioLayer, ...FolioLayer[]]
  coverFrame?: number
  initialLayer?: string
}
export type FolioSelection = { layer: string; frame: number; keyframe: boolean }
export type FolioScore = { palette: number; tracks: readonly (readonly FolioKey[])[] }
export type FolioProps = {
  material?: FolioMaterial
  onSelect?: (selection: FolioSelection) => void
  onChange?: (score: FolioScore) => void
  allowExport?: boolean
  className?: string
}

const FPS = 30
const END = 180
const NS = 'http://www.w3.org/2000/svg'
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const round = (x: number) => Math.round(x * 10) / 10
const clock = (frame: number) => (frame / FPS).toFixed(2)
const percent = (frame: number) => (100 * frame / END) + '%'
const frameIndex = (frame: number) => frame === END ? 0 : frame
const splines: Record<FolioEase, [number, number, number, number]> = {
  smooth: [0.42, 0, 0.58, 1],
  linear: [0, 0, 1, 1],
  in: [0.55, 0, 1, 0.45],
  out: [0, 0.55, 0.45, 1],
}
const easingNames: Record<FolioEase, string> = {
  smooth: 'Ease both', linear: 'Linear', in: 'Ease in', out: 'Ease out',
}
const eases = Object.keys(splines) as FolioEase[]

function easing(t: number, ease: FolioEase) {
  if (t <= 0 || t >= 1 || ease === 'linear') return t
  const [x1, y1, x2, y2] = splines[ease]
  function cubic(p: number, a: number, b: number) {
    const q = 1 - p
    return 3 * q * q * p * a + 3 * q * p * p * b + p * p * p
  }
  let low = 0, high = 1
  for (let i = 0; i < 16; i++) {
    const mid = (low + high) / 2
    if (cubic(mid, x1, x2) < t) low = mid
    else high = mid
  }
  return cubic((low + high) / 2, y1, y2)
}

function sample(keys: readonly FolioKey[], frame: number): FolioKey {
  const time = frameIndex(frame)
  let i = keys.length - 1
  while (i > 0 && keys[i].frame > time) i--
  const a = keys[i]
  if (time === a.frame || keys.length === 1) return { ...a, frame: time }
  const b = keys[i + 1] ?? { ...keys[0], frame: END }
  const t = easing((time - a.frame) / (b.frame - a.frame), a.ease)
  const mix = (v: number, next: number) => v + (next - v) * t
  return {
    frame: time, x: mix(a.x, b.x), y: mix(a.y, b.y),
    scale: mix(a.scale, b.scale), angle: mix(a.angle, b.angle), ease: a.ease,
  }
}

function setKey(keys: readonly FolioKey[], key: FolioKey) {
  const next = keys.filter(k => k.frame !== key.frame)
  next.push(key)
  return next.sort((a, b) => a.frame - b.frame)
}

function startScore(material: FolioMaterial): FolioScore {
  const tracks = material.layers.map(layer => {
    const keys = [...layer.keys].sort((a, b) => a.frame - b.frame)
    if (keys[0]?.frame !== 0 || keys.some((k, i) =>
      !Number.isInteger(k.frame) || k.frame >= END || k.frame === keys[i - 1]?.frame ||
      ![k.x, k.y, k.scale, k.angle].every(Number.isFinite) || k.scale <= 0 || !splines[k.ease]
    )) throw new Error('Invalid motion keys for ' + layer.label)
    return keys
  })
  return { palette: 0, tracks }
}

// Coordinates in the original plate are expressed in an 815 by 1084 drawing.
const nearBird = 'M112 863 C114 800 131 713 159 629 C177 580 178 539 205 504 C232 462 270 422 298 403 Q309 395 314 381 Q322 344 359 299 Q363 263 381 238 Q393 238 407 248 C428 259 445 257 466 261 L516 265 C535 262 548 254 556 255 Q568 274 563 308 Q571 366 550 415 Q540 440 530 486 L501 558 L468 599 L451 661 L427 699 Q406 734 378 753 L343 771 Q315 788 296 828 C286 884 272 954 223 955 Q166 952 177 861 L181 849 Q146 876 127 879 Q119 876 117 838 Z'
const farBird = 'M440 258 Q442 221 460 197 Q466 178 468 132 L480 84 L494 45 Q494 12 510 10 Q520 6 540 22 L582 30 L627 29 Q658 13 674 21 Q687 28 685 65 Q690 102 688 157 Q688 186 713 214 Q751 270 753 358 L747 414 L725 454 L516 464 Z'
const lettering = 'M251 25 C99 25 28 124 28 306 L28 333 C28 514 99 613 251 613 C401 613 475 514 475 333 L475 306 C475 124 401 25 251 25 Z M251 126 C334 126 359 195 359 309 L359 330 C359 444 334 512 251 512 C169 512 144 444 144 330 L144 309 C144 195 169 126 251 126 Z M451 37 H567 L607 375 L644 37 H750 L786 375 L828 37 H942 L849 601 H737 L695 286 L655 601 H541 Z M941 37 H1059 V493 H1144 V601 H941 Z M1411 208 H1304 C1304 152 1292 125 1263 125 C1238 125 1225 142 1225 175 C1225 223 1269 248 1317 282 C1372 320 1418 359 1418 452 C1418 552 1363 613 1261 613 C1169 613 1117 563 1117 426 H1225 C1225 489 1234 513 1265 513 C1290 513 1305 497 1305 463 C1305 414 1270 394 1211 352 C1154 311 1114 269 1114 185 C1114 82 1171 25 1263 25 C1361 25 1411 79 1411 208 Z'

function Owl({ id, path, src, far = false }: { id: string; path: string; src: string; far?: boolean }) {
  return (
    <g transform={far ? 'translate(-589 -108)' : 'translate(-461 -347)'}>
      <defs><clipPath id={id}><path d={path} /></clipPath></defs>
      <image href={src} width="815" height="1084" preserveAspectRatio="none" clipPath={'url(#' + id + ')'} />
    </g>
  )
}

function key(frame: number, x: number, y: number, scale: number, angle: number, ease: FolioEase = 'smooth'): FolioKey {
  return { frame, x, y, scale, angle, ease }
}

const rosette = Array.from({ length: 60 }, (_, i) => {
  const t = i * Math.PI / 30
  const r = i % 2 ? 89 : 100
  return Math.round(r * Math.cos(t)) + ',' + Math.round(r * Math.sin(t))
}).join(' ')

/** The supplied plate is shared by the two independently clipped figures. */
export function owlStudy(src = './plate-6.jpg'): FolioMaterial {
  return {
    name: 'Night studies', width: 1440, height: 864, coverFrame: 30, initialLayer: 'portrait',
    palettes: [
      { name: 'Ultramarine', paper: '#302ad6', ink: '#f0f768', spot: '#c4c6ff' },
      { name: 'Rose', paper: '#ffb9d7', ink: '#58123a', spot: '#faff88' },
      { name: 'Fern', paper: '#123d33', ink: '#c4f6da', spot: '#ff765f' },
      { name: 'Midnight', paper: '#191623', ink: '#f6f2e7', spot: '#c6a9ff' },
    ],
    layers: [
      {
        id: 'window', label: 'Porthole', icon: 'circle',
        keys: [key(0, 251, 319, 104, -4), key(46, 250, 319, 100, 0), key(99, 245, 318, 119, 8), key(135, 267, 309, 106, -8)],
        draw: ({ spot }, id) => (
          <g>
            <defs><clipPath id={id + 'lens'}><ellipse rx="146" ry="215" /></clipPath></defs>
            <g clipPath={'url(#' + id + 'lens)'}>
              <ellipse rx="146" ry="215" fill={spot} />
              <g transform="translate(-2 -15) scale(1.27)"><Owl id={id + 'owl'} src={src} path={farBird} far /></g>
            </g>
          </g>
        ),
      },
      {
        id: 'lettering', label: 'Lettering', icon: 'type',
        keys: [key(0, 720, 425, 99, -0.75), key(42, 720, 432, 100, 0), key(96, 720, 440, 104, 1.2), key(145, 717, 426, 97, -1.4)],
        draw: ({ ink }) => (
          <g transform="translate(-720 -432)" fill={ink}>
            <path fillRule="nonzero" d={lettering} />
            <g fontFamily="Georgia, 'Times New Roman', serif">
              <text x="896" y="717" fontSize="73" letterSpacing="-2">The Birds</text>
              <text x="896" y="790" fontSize="73" letterSpacing="-2">of Asia</text>
            </g>
          </g>
        ),
      },
      {
        id: 'portrait', label: 'Portrait', icon: 'picture',
        keys: [key(0, 672, 522, 178, -4), key(53, 721, 548, 168, 1.5), key(101, 745, 460, 209, 6), key(143, 635, 513, 186, -8)],
        draw: ({ paper }, id) => (
          <g>
            <path transform="translate(-455 -342)" d={nearBird} fill={paper} stroke={paper} strokeWidth="5" />
            <Owl id={id + 'owl'} src={src} path={nearBird} />
          </g>
        ),
      },
      {
        id: 'seal', label: 'Eye seal', icon: 'seal',
        keys: [key(0, 1305, 720, 95, 10), key(37, 1306, 735, 108, -12), key(84, 1299, 714, 89, -35), key(121, 1272, 726, 116, 22), key(153, 1307, 717, 99, 0)],
        draw: ({ paper, spot }) => (
          <g>
            <polygon points={rosette} fill={spot} />
            <path d="M-70 0Q0 -85 70 0Q0 85 -70 0ZM-61 -15L-70 -27M-40 -32L-47 -45M-14 -42L-16 -57M14 -42L16 -57M40 -32L47 -45M61 -15L70 -27" fill="none" stroke={paper} strokeWidth="5" />
            <circle r="34" fill={paper} />
            <path d="M-2 -26Q-1 -5 19 -3Q0 -2 -2 23Q-4 -1 -23 -3Q-4 -5 -2 -26Z" fill={spot} />
          </g>
        ),
      },
    ],
  }
}

const defaultMaterial = owlStudy()

const paths = {
  undo: 'M8 5L3 10L8 15M4 10H14A6 6 0 0 1 20 16V19',
  redo: 'M16 5L21 10L16 15M20 10H10A6 6 0 0 0 4 16V19',
  download: 'M12 3V15M7 10L12 15L17 10M4 15V20H20V15',
  down: 'M7 10L12 15L17 10',
  circle: 'M3 12A9 9 0 1 1 21 12A9 9 0 1 1 3 12ZM9 12A3 3 0 1 1 15 12A3 3 0 1 1 9 12Z',
  type: 'M4 8V5H20V8M12 5V20M8 20H16',
  picture: 'M4 4H20V20H4ZM4 16L9 11L13 15L15 13L20 18M14 9A1 1 0 1 1 16 9A1 1 0 1 1 14 9Z',
  seal: 'M12 2L15 6L20 5L19 10L22 13L18 16L18 20L13 19L10 22L8 18L3 18L5 13L2 10L6 8L6 4L10 5Z',
  loop: 'M5 10V9A3 3 0 0 1 8 6H20L17 3M20 6L17 9M19 14V15A3 3 0 0 1 16 18H4L7 15M4 18L7 21',
  prev: 'M6 5V19M18 5L9 12L18 19Z',
  next: 'M18 5V19M6 5L15 12L6 19Z',
  add: 'M8 5L11 2L21 12L11 22L1 12L5 8M7 12H15M11 8V16',
  remove: 'M11 2L21 12L11 22L1 12ZM7 12H15',
  lock: 'M6 10H18V20H6ZM8 10V7A4 4 0 1 1 16 7V10',
  expand: 'M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14',
  close: 'M5 5L19 19M19 5L5 19',
}

function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg className="fo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}

function Curve({ ease }: { ease: FolioEase }) {
  const [a, b, c, d] = splines[ease]
  return (
    <svg className="fo-curve" viewBox="-2 -2 32 22" fill="none" aria-hidden="true">
      <path d={'M0 18C' + [a * 28, 18 - 18 * b, c * 28, 18 - 18 * d, 28, 0].join(' ')} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

// Flatten the image that actually appears in the editor. A fresh request
// could return a different plate. Read only decoded pixels with a clean origin.
async function inlinePlate(plate: SVGImageElement, href: string) {
  const url = new URL(href, document.baseURI)
  if (url.origin !== location.origin || !/^https?:$/.test(url.protocol) ||
    !/\.(?:jpe?g|png|webp)$/i.test(url.pathname)) throw new Error('Local raster plate required')
  if ('decode' in plate && typeof plate.decode === 'function') await plate.decode()
  if (plate.getAttribute('href') !== href) throw new Error('Plate changed')
  const width = plate.width.baseVal.value
  const height = plate.height.baseVal.value
  if (!(width > 0 && height > 0)) throw new Error('Plate needs dimensions')
  const ratio = Math.min(1, 3072 / Math.max(width, height))
  const sheet = document.createElement('canvas')
  sheet.width = Math.max(1, Math.round(width * ratio))
  sheet.height = Math.max(1, Math.round(height * ratio))
  const g = sheet.getContext('2d')
  if (!g) throw new Error('No canvas available')
  g.imageSmoothingQuality = 'high'
  g.drawImage(plate, 0, 0, sheet.width, sheet.height)
  return sheet.toDataURL('image/png')
}

async function animatedSVG(svg: SVGSVGElement, score: FolioScore, material: FolioMaterial) {
  const copy = svg.cloneNode(true) as SVGSVGElement
  copy.setAttributeNS('http://www.w3.org/2000/xmlns/', 'xmlns', NS)
  copy.setAttribute('width', String(material.width))
  copy.setAttribute('height', String(material.height))
  copy.querySelectorAll('[data-layer]').forEach((group, i) => {
    const keys = score.tracks[i]
    const poses = [...keys, { ...keys[0], frame: END }]
    const transforms = [
      ['translate', poses.map(k => k.x + ' ' + k.y)],
      ['rotate', poses.map(k => String(k.angle))],
      ['scale', poses.map(k => String(k.scale / 100))],
    ] as const
    for (const [type, values] of transforms) {
      const target = group.querySelector('[data-pose="' + type + '"]')!
      target.setAttribute('transform', type + '(' + values[0] + ')')
      if (keys.length === 1) continue
      const motion = document.createElementNS(NS, 'animateTransform')
      motion.setAttribute('attributeName', 'transform')
      motion.setAttribute('type', type)
      motion.setAttribute('dur', END / FPS + 's')
      motion.setAttribute('repeatCount', 'indefinite')
      motion.setAttribute('calcMode', 'spline')
      motion.setAttribute('values', values.join(';'))
      motion.setAttribute('keyTimes', poses.map(p => p.frame / END).join(';'))
      motion.setAttribute('keySplines', keys.map(k => splines[k.ease].join(' ')).join(';'))
      target.appendChild(motion)
    }
  })
  copy.querySelectorAll('*').forEach(node => {
    for (const attr of node.getAttributeNames()) {
      if (/^(class$|data-|aria-|role$|tabindex$)/i.test(attr)) node.removeAttribute(attr)
    }
  })
  copy.removeAttribute('class')
  const images = new Map<string, Promise<string>>()
  const plates = Array.from(svg.querySelectorAll('image'))
  for (const [index, img] of Array.from(copy.querySelectorAll('image')).entries()) {
    const href = img.getAttribute('href') ?? ''
    const data = images.get(href) ?? inlinePlate(plates[index], href)
    images.set(href, data)
    img.setAttribute('href', await data)
  }
  const serialized = new XMLSerializer().serializeToString(copy)
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' }))
  link.download = (material.name.replace(/[^\w-]+/g, '-').toLowerCase() || 'folio') + '.svg'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}

type DragStart = (event: PointerEvent<Element>, move: (dx: number, dy: number, first: boolean) => void) => void
type FieldProps = {
  label: string
  value: number
  min: number
  max: number
  unit?: string
  edit: (value: number, first: boolean) => void
  pause: () => void
  begin: DragStart
}

function Field({ label, value, min, max, unit, edit, pause, begin }: FieldProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const typing = useRef(false)
  function apply(v: number, first: boolean) {
    edit(round(clamp(v, min, max)), first)
  }
  return (
    <div className="fo-field">
      <span className="fo-handle" title={'Drag to change ' + label} onPointerDown={e => {
        pause()
        begin(e, (dx, _, first) => apply(value + dx / 2, first))
      }}>{label}</span>
      <input type="number" step="1" min={min} max={max} aria-label={label} value={draft ?? round(value)}
        onFocus={e => { pause(); e.currentTarget.select() }}
        onChange={e => {
          setDraft(e.currentTarget.value)
          const v = e.currentTarget.valueAsNumber
          if (!Number.isFinite(v)) return
          apply(v, !typing.current)
          typing.current = true
        }}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') e.currentTarget.blur() }}
        onBlur={() => { typing.current = false; setDraft(null) }}
      />
      {unit && <span className="fo-unit">{unit}</span>}
    </div>
  )
}

type UndoState = { past: FolioScore[]; now: FolioScore; future: FolioScore[] }
type Drag = { x: number; y: number; id: number; first: boolean; move: Parameters<DragStart>[1] }

export function Folio({ material = defaultMaterial, allowExport = false, onSelect, onChange, className }: FolioProps) {
  const { width, height, layers, palettes } = material
  const uid = 'folio-' + useId().replace(/[^a-zA-Z0-9_-]/g, '') + '-'
  const svg = useRef<SVGSVGElement>(null)
  const drag = useRef<Drag | null>(null)
  const [history, setHistory] = useState<UndoState>(() => ({ past: [], now: startScore(material), future: [] }))
  const score = history.now
  const [active, setActive] = useState(() => Math.max(0, layers.findIndex(l => l.id === material.initialLayer)))
  const [time, setTime] = useState(() => clamp(Math.round(material.coverFrame ?? 0), 0, END))
  const [playing, setPlaying] = useState(false)
  const [loop, setLoop] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(false)
  const palette = palettes[score.palette]
  const activeLayer = layers[active]
  const keys = score.tracks[active]
  const frame = frameIndex(time)
  const isKey = keys.some(k => k.frame === frame)
  const pose = sample(keys, time)
  const art = useMemo(() => layers.map((layer, i) => layer.draw(palette, uid + i + '-')), [layers, palette, uid])
  const callbacks = useRef({ onChange, onSelect })
  useEffect(() => { callbacks.current = { onChange, onSelect } })
  useEffect(() => { callbacks.current.onChange?.(score) }, [score])
  useEffect(() => {
    if (!playing) callbacks.current.onSelect?.({ layer: activeLayer.id, frame, keyframe: isKey })
  }, [activeLayer.id, frame, isKey, playing])

  const latestTime = useRef(time)
  useEffect(() => { latestTime.current = time }, [time])
  useEffect(() => {
    if (!playing) return
    const start = performance.now()
    const from = latestTime.current === END ? 0 : latestTime.current
    let request = 0
    function tick(now: number) {
      const next = from + Math.floor(Math.max(0, now - start) * FPS * speed / 1000)
      if (!loop && next >= END) {
        setTime(END)
        setPlaying(false)
        return
      }
      setTime(next % END)
      request = requestAnimationFrame(tick)
    }
    request = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(request)
  }, [playing, loop, speed])

  function pause() { setPlaying(false) }
  function select(index: number, nextTime = time) {
    pause()
    setActive(index)
    setTime(clamp(Math.round(nextTime), 0, END))
  }
  function change(score: FolioScore, first = true) {
    setHistory(h => ({
      past: first ? [...h.past.slice(-59), h.now] : h.past,
      now: score, future: [],
    }))
  }
  function replace(index: number, track: readonly FolioKey[], first = true) {
    change({ ...score, tracks: score.tracks.map((old, i) => i === index ? track : old) }, first)
  }
  function adjust(changes: Partial<FolioKey>, first = true, index = active) {
    pause()
    const track = score.tracks[index]
    const next = { ...sample(track, time), ...changes }
    next.x = clamp(next.x, -width, 2 * width)
    next.y = clamp(next.y, -height, 2 * height)
    replace(index, setKey(track, next), first)
  }
  function toggleKey() {
    if (frame === 0) return
    pause()
    if (isKey) replace(active, keys.filter(k => k.frame !== frame))
    else adjust({})
  }
  function jump(direction: number) {
    const next = direction > 0
      ? keys.find(k => k.frame > time)?.frame ?? 0
      : [...keys].reverse().find(k => k.frame < time)?.frame ?? keys[keys.length - 1].frame
    select(active, next)
  }
  function undo(redo = false) {
    pause()
    setHistory(h => {
      if (redo) {
        if (!h.future.length) return h
        return { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1) }
      }
      if (!h.past.length) return h
      return { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], future: [h.now, ...h.future] }
    })
  }
  const begin: DragStart = (e, move) => {
    if (!e.isPrimary || e.button !== 0) return
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, first: true, move }
  }
  function moveDrag(e: PointerEvent) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (d.first && Math.hypot(dx, dy) < 3) return
    d.move(dx, dy, d.first)
    d.first = false
  }
  function endDrag(e: PointerEvent) {
    if (drag.current?.id === e.pointerId) drag.current = null
  }
  function retime(index: number, i: number, desired: number, first = true) {
    if (i === 0) return
    const track = score.tracks[index]
    const at = clamp(Math.round(desired), track[i - 1].frame + 1, (track[i + 1]?.frame ?? END) - 1)
    const next = track.map((k, n) => n === i ? { ...k, frame: at } : k)
    select(index, at)
    replace(index, next, first)
  }
  function keydown(e: KeyboardEvent<HTMLElement>) {
    const el = e.target as Element
    if (el.closest('input, select, textarea')) return
    const horizontal = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    const step = e.shiftKey ? 10 : 1
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') undo(e.shiftKey)
    else if (e.ctrlKey || e.metaKey || e.altKey) return
    else if (e.key === 'Escape' && preview) setPreview(false)
    else if (e.key === '[') jump(-1)
    else if (e.key === ']') jump(1)
    else if (e.key.toLowerCase() === 'k') toggleKey()
    else if (e.key === ' ' && !el.closest('button')) setPlaying(v => !v)
    else if (horizontal) select(active, time + horizontal * step)
    else if (e.key === 'Home') select(active, 0)
    else if (e.key === 'End') select(active, END)
    else return
    e.preventDefault()
  }
  async function save() {
    if (!svg.current || exporting) return
    setError('')
    setExporting(true)
    try { await animatedSVG(svg.current, score, material) }
    catch { setError('Use local JPEG, PNG or WebP images. Let each one finish loading before you export.') }
    finally { setExporting(false) }
  }
  const fieldProps = { pause, begin }
  const keyLabel = frame === 0 ? 'Loop anchor' : isKey ? 'Remove keyframe' : 'Add keyframe'
  return (
    <section className={['fo-studio', className].filter(Boolean).join(' ')}
      aria-label="Folio motion poster editor"
      style={{ '--fo-ratio': width / height } as CSSProperties}
      onPointerMove={moveDrag} onPointerCancel={endDrag} onPointerUp={endDrag}
      onLostPointerCapture={endDrag} onKeyDown={keydown}>
      <div className={'fo-inner' + (preview ? ' fo-preview' : '')}>
        <header className="fo-top">
          <div className="fo-brand">
            <svg viewBox="0 0 32 32" width="31" height="31" fill="currentColor" aria-hidden="true">
              <path d="M3 3H31L23 10H3ZM3 12H23L15 19H3ZM3 21H15L3 31Z" />
            </svg>
            Folio
          </div>
          <span className="fo-filename">{material.name}</span>
          <div className="fo-tools">
            <button type="button" className="fo-icon-button fo-history" title="Undo" aria-label="Undo"
              onClick={() => undo()} disabled={!history.past.length}><Icon name="undo" /></button>
            <button type="button" className="fo-icon-button fo-history" title="Redo" aria-label="Redo"
              onClick={() => undo(true)} disabled={!history.future.length}><Icon name="redo" /></button>
            <button type="button" className="fo-icon-button" aria-label={preview ? 'Close preview' : 'Preview poster'}
              title={preview ? 'Close preview' : 'Preview poster'} aria-pressed={preview} onClick={() => setPreview(!preview)}>
              <Icon name={preview ? 'close' : 'expand'} />
            </button>
            {allowExport && (
              <button type="button" className="fo-export" aria-label="Export animated SVG" onClick={save} disabled={exporting}>
                <Icon name="download" />
                {exporting ? 'Saving…' : <span><span className="fo-export-full">Export </span>SVG</span>}
              </button>
            )}
          </div>
          {error && <div role="alert" className="fo-alert">{error}
            <button type="button" aria-label="Dismiss error" className="fo-icon-button" onClick={() => setError('')}><Icon name="close" /></button>
          </div>}
        </header>

        <div className="fo-body">
          <div className="fo-stage">
            <svg className="fo-board" ref={svg} viewBox={'0 0 ' + width + ' ' + height}
              role="group" aria-label={material.name + ' poster'}>
              <title>{material.name}</title>
              <rect width={width} height={height} fill={palette.paper} />
              {layers.map((layer, i) => {
                const p = i === active ? pose : sample(score.tracks[i], time)
                return (
                  <g data-layer={layer.id} key={layer.id} className="fo-art" tabIndex={preview ? -1 : 0}
                    role="button" aria-label={'Move ' + layer.label} aria-pressed={i === active}
                    onPointerDown={e => {
                      if (preview || !e.isPrimary || e.button !== 0) return
                      const unit = svg.current?.getScreenCTM()?.a
                      if (!unit) return
                      select(i)
                      begin(e, (dx, dy, first) => adjust({ x: round(p.x + dx / unit), y: round(p.y + dy / unit) }, first, i))
                    }}
                    onKeyDown={e => {
                      if (preview) return
                      const step = e.shiftKey ? 10 : 1
                      const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0
                      const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0
                      if (!dx && !dy && e.key !== 'Enter' && e.key !== ' ') return
                      e.preventDefault()
                      e.stopPropagation()
                      select(i)
                      if (dx || dy) adjust({ x: p.x + dx, y: p.y + dy }, true, i)
                    }}>
                    <g data-pose="translate" transform={'translate(' + p.x + ' ' + p.y + ')'}>
                      <g data-pose="rotate" transform={'rotate(' + p.angle + ')'}>
                        <g data-pose="scale" transform={'scale(' + p.scale / 100 + ')'}>{art[i]}</g>
                      </g>
                    </g>
                  </g>
                )
              })}
            </svg>
          </div>

          <aside className="fo-panel" aria-label="Layer properties">
            <div className="fo-picker">
              <Icon name={activeLayer.icon ?? 'picture'} />
              <span>{activeLayer.label}</span>
              <Icon name="down" />
              <select aria-label="Selected layer" value={active} onChange={e => select(Number(e.target.value))}>
                {layers.map((layer, i) => <option key={layer.id} value={i}>{layer.label}</option>)}
              </select>
            </div>
            <div className="fo-fields">
              <Field {...fieldProps} label="X" min={-width} max={2 * width} value={pose.x} edit={(x, first) => adjust({ x }, first)} />
              <Field {...fieldProps} label="Y" min={-height} max={2 * height} value={pose.y} edit={(y, first) => adjust({ y }, first)} />
              <Field {...fieldProps} label="Scale" min={5} max={600} unit="%" value={pose.scale} edit={(scale, first) => adjust({ scale }, first)} />
              <Field {...fieldProps} label="Turn" min={-1080} max={1080} unit="°" value={pose.angle} edit={(angle, first) => adjust({ angle }, first)} />
            </div>
            <div className="fo-easing">
              <div className="fo-caption">Easing <span>{easingNames[pose.ease]}</span></div>
              <div className="fo-shapes" role="group" aria-label="Easing to next keyframe">
                {eases.map(ease => <button key={ease} type="button" aria-pressed={pose.ease === ease}
                  aria-label={easingNames[ease]} title={easingNames[ease]} onClick={() => adjust({ ease })}>
                  <Curve ease={ease} />
                </button>)}
              </div>
            </div>
            <button type="button" className="fo-key-action" aria-label={keyLabel} aria-keyshortcuts="K"
              disabled={frame === 0} onClick={toggleKey}
              title={frame === 0 ? 'Frame zero also closes the loop' : keyLabel + ' (K)'}>
              <Icon name={frame === 0 ? 'lock' : isKey ? 'remove' : 'add'} />
              {keyLabel}
              <kbd>K</kbd>
            </button>
            <div className="fo-palette">
              <div className="fo-caption">Palette <span>{palette.name}</span></div>
              <div className="fo-swatches" role="group" aria-label="Poster palette">
                {palettes.map((color, i) => <button key={color.name} type="button" title={color.name}
                  aria-label={color.name} aria-pressed={score.palette === i}
                  onClick={() => { if (i !== score.palette) change({ ...score, palette: i }) }}>
                  <svg viewBox="0 0 48 30" preserveAspectRatio="none" aria-hidden="true">
                    <rect width="48" height="30" fill={color.paper} />
                    <path d="M0 30L30 0H48V30Z" fill={color.ink} />
                    <path d="M24 30L48 6V30Z" fill={color.spot} />
                  </svg>
                </button>)}
              </div>
            </div>
          </aside>
        </div>

        <footer className="fo-footer">
          <div className="fo-transport">
            <div className="fo-play-group">
              <button className="fo-icon-button" type="button" title="Previous keyframe ([)" aria-label="Previous keyframe" onClick={() => jump(-1)}>
                <Icon name="prev" />
              </button>
              <button className="fo-play" type="button" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(v => !v)}>
                <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18" aria-hidden="true">
                  <path d={playing ? 'M4 3H8V17H4ZM12 3H16V17H12Z' : 'M5 2L18 10L5 18Z'} />
                </svg>
              </button>
              <button className="fo-icon-button" type="button" title="Next keyframe (])" aria-label="Next keyframe" onClick={() => jump(1)}>
                <Icon name="next" />
              </button>
            </div>
            <div className="fo-clock" aria-label="Time in seconds">{clock(time)} <span>/ {clock(END)} s</span></div>
            <span className="fo-hint">Drag the artwork to set a keyframe</span>
            <div className="fo-speed">
              <span>{speed}×</span>
              <Icon name="down" />
              <select aria-label="Playback speed" value={speed} onChange={e => setSpeed(Number(e.target.value))}>
                {[0.25, 0.5, 1, 1.5, 2].map(v => <option value={v} key={v}>{v}×</option>)}
              </select>
            </div>
            <button type="button" className="fo-icon-button fo-loop" title="Loop playback" aria-label="Loop playback" aria-pressed={loop} onClick={() => setLoop(!loop)}>
              <Icon name="loop" />
            </button>
          </div>

          <div className="fo-timeline" role="group" aria-label="Timeline">
            <div className="fo-ruler">
              <div className="fo-count">{layers.length} {layers.length === 1 ? 'layer' : 'layers'}</div>
              <div className="fo-scale">
                {Array.from({ length: END / FPS + 1 }, (_, i) =>
                  <span key={i} style={{ left: percent(i * FPS) }}>{i}s</span>
                )}
                <input type="range" min={0} step={1} max={END} value={time} aria-label="Playhead"
                  aria-valuetext={clock(time) + ' seconds'} onPointerDown={pause} onChange={e => select(active, Number(e.target.value))} />
              </div>
            </div>
            <div className="fo-tracks">
              {layers.map((_, j) => {
                const index = layers.length - 1 - j
                const row = layers[index]
                return (
                  <div className={'fo-row' + (index === active ? ' fo-chosen' : '')} key={row.id}>
                    <button className="fo-row-name" type="button" title={row.label} aria-pressed={index === active} onClick={() => select(index)}>
                      <Icon name={row.icon ?? 'picture'} /><span>{row.label}</span>
                    </button>
                    <div className="fo-lane" onPointerDown={e => {
                      if (!e.isPrimary || e.button !== 0) return
                      const box = e.currentTarget.getBoundingClientRect()
                      const start = (e.clientX - box.left) * END / box.width
                      select(index, start)
                      begin(e, dx => select(index, start + dx * END / box.width))
                    }}>
                      <div className="fo-strip" />
                      {score.tracks[index].map((k, i) => {
                        const focus = index === active && k.frame === frame
                        const label = row.label + ' at ' + clock(k.frame) + ' seconds'
                        return (
                          <button key={i} type="button" className="fo-key" style={{ left: percent(k.frame) }}
                            title={i === 0 ? 'Loop anchor' : 'Drag to retime'} aria-label={label} aria-pressed={focus}
                            onClick={e => { if (e.detail === 0) select(index, k.frame) }}
                            onPointerDown={e => {
                              e.stopPropagation()
                              if (!e.isPrimary || e.button !== 0) return
                              select(index, k.frame)
                              const w = e.currentTarget.parentElement!.getBoundingClientRect().width
                              if (i) begin(e, (dx, _, first) => retime(index, i, k.frame + dx * END / w, first))
                            }}
                            onKeyDown={e => {
                              if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                                e.stopPropagation()
                                e.preventDefault()
                                if (i) retime(index, i, k.frame + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 10 : 1))
                              }
                              if (i && (e.key === 'Delete' || e.key === 'Backspace')) {
                                e.preventDefault()
                                select(index, k.frame)
                                replace(index, score.tracks[index].filter((_, n) => n !== i))
                              }
                            }}><span /></button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="fo-needle"><i style={{ left: percent(time) }} /></div>
          </div>
        </footer>
      </div>
    </section>
  )
}
