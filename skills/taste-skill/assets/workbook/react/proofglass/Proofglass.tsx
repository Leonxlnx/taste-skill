'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, RefObject } from 'react'
import './proofglass.css'

const prints = [
  {
    title: 'Magie noire', year: 1887, file: './musee-grevin.jpg',
    catalogue: 'Musée Grévin, Black Magic', accession: '1987.1065',
    credit: 'Gift of Mrs. Henry Trenkamp Jr.',
    description: 'A magician in red points towards a floating skull below large red letters.',
    width: 1280, height: 1808,
  },
  {
    title: 'Palais de glace', year: 1893, file: './ice-skating-rink.jpg',
    catalogue: 'Ice Skating Rink', accession: '1978.1054',
    credit: 'The Harold T. Clark Educational Extension Fund',
    description: 'A skater in a red hat turns to look back. A scarf curls up into the blue letters above her.',
    width: 1280, height: 1825,
  },
] as const

type Sheet = 0 | 1
type Point = { x: number; y: number }
type Stop = {
  label: string
  preview: number
  locations: [Point, Point]
  notes: [string, string]
  together: string
}

// Fractional coordinates on the uncropped sheets, measured from the top left.
const locations = (x: number, y: number, u: number, v: number): [Point, Point] => [
  { x: x / prints[0].width, y: y / prints[0].height },
  { x: u / prints[1].width, y: v / prints[1].height },
]
const stops: Stop[] = [
  {
    label: 'Eyes', preview: 7.1, locations: locations(738, 667, 343, 422),
    notes: [
      'A dark curve lifts each brow. Look just below the magician’s eyes, where the shadows break into fine strokes.',
      'A few dark strokes give the eyes a sharp edge. Look at the tiny dots that soften the skater’s cheek.',
    ],
    together: 'Both faces use dark curves around the eyes. Compare the fine strokes on the magician with the dots on the skater.',
  },
  {
    label: 'Letters', preview: 5.3, locations: locations(260, 155, 122, 172),
    notes: [
      'The M in “Musée” is nearly the colour of the paper. Follow the small bends in the dark shape around it.',
      'The blue P in “Palais” has a thick, curved stem. Look for pale specks inside that broad stroke.',
    ],
    together: 'The M appears light on dark. The P reverses that contrast. Follow the uneven edges of both letters.',
  },
  {
    label: 'Folds', preview: 6.4, locations: locations(510, 750, 520, 1190),
    notes: [
      'Pale strokes cut across the red sleeve. See how each one narrows to a point as it reaches the elbow.',
      'A long blue line bends through the dark skirt. A change in the width of the line suggests a fold.',
    ],
    together: 'Short pale strokes on the sleeve and long blue lines in the skirt make flat areas of colour look like folds.',
  },
  {
    label: 'Stamp', preview: 14, locations: locations(364, 1591, 1154, 1550),
    notes: [
      'Just above “Professeur” is a faint six-sided stamp. Turn up the zoom to trace the tiny lines inside it.',
      'Near the lower right corner, a six-sided stamp sits on a pale patch. Look for the letters around its edge.',
    ],
    together: 'Find the six sides of each stamp. The outline is faint on the 1887 print and much darker on the 1893 one.',
  },
]

type View = { sheet: Sheet; stop: number; free: Point | null; zoom: number; actual: boolean; pair: boolean }
const initialView: View = { sheet: 0, stop: 0, free: null, zoom: 3, actual: false, pair: false }
const other = (sheet: Sheet): Sheet => sheet === 0 ? 1 : 0
const bound = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const scanPixel = (fraction: number, size: number) => bound(Math.round(fraction * size), 0, size - 1)
const aim = (view: View, sheet: Sheet) => view.free ?? stops[view.stop]!.locations[sheet]
const subject = (view: View) => view.free ? 'Free detail' : stops[view.stop]!.label

function sample(view: View, sheet: Sheet) {
  const { title, year, file } = prints[sheet]
  const { x, y } = aim(view, sheet)
  return { title, year, file, x, y }
}

export type ProofglassFinding = {
  detail: string
  zoom: number | '1:1'
  source: ReturnType<typeof sample>
  comparison: ReturnType<typeof sample> | null
}
export type ProofglassProps = { onSave?: (finding: ProofglassFinding) => void }

function finding(view: View): ProofglassFinding {
  return {
    detail: subject(view), zoom: view.actual ? '1:1' : view.zoom,
    source: sample(view, view.sheet), comparison: view.pair ? sample(view, other(view.sheet)) : null,
  }
}

function viewKey(view: View) {
  const { x, y } = aim(view, view.sheet)
  return [view.sheet, view.pair, subject(view), view.actual ? 'native' : view.zoom, x.toFixed(5), y.toFixed(5)].join('/')
}

const paths = {
  book: 'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.4',
  add: 'M5 12h14M12 5v14', minus: 'M5 12h14',
  move: 'M12 2v20M2 12h20M9 5l3-3 3 3M5 9l-3 3 3 3M19 9l3 3-3 3M9 19l3 3 3-3',
  compare: 'M16 12a6.8 6.8 0 1 1-13.6 0A6.8 6.8 0 1 1 16 12Zm5.6 0A6.8 6.8 0 1 1 8 12a6.8 6.8 0 1 1 13.6 0Z',
  arrow: 'M3 12h18m-7-7 7 7-7 7', back: 'M21 12H3m7-7-7 7 7 7',
  swap: 'M3 8h17l-4-4M21 16H4l4 4', open: 'M5 19 19 5M6 5h13v13',
  close: 'M5 5l14 14m0-14L5 19', check: 'm4 12 5 5L20 6',
} as const

function Icon({ name, size = 21 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}

function Detail({ sheet, point, scale }: { sheet: Sheet; point: Point; scale: number }) {
  const { width, height, file } = prints[sheet]
  const x = (scanPixel(point.x, width) + 0.5) / width
  const y = (scanPixel(point.y, height) + 0.5) / height
  return (
    <span className="pg-detail" aria-hidden="true">
      <img src={file} alt="" draggable={false} style={{
        width: scale * 100 + '%',
        transform: 'translate(' + (-100 * x) + '%, ' + (-100 * y) + '%)',
      }} />
    </span>
  )
}

// Invert the projected paper plane. A screen-space bounding box alone misses
// small targets such as the stamps when the paper has a perspective tilt.
function paperCoordinates(paper: HTMLElement, origin: HTMLElement) {
  const centre = origin.getBoundingClientRect()
  const transform = getComputedStyle(paper).transform
  const m = new DOMMatrixReadOnly(transform === 'none' ? undefined : transform)
  const width = paper.clientWidth
  const height = paper.clientHeight
  return (event: PointerEvent): Point => {
    const sx = event.clientX - centre.left
    const sy = event.clientY - centre.top
    const a = m.m11 - sx * m.m14, b = m.m21 - sx * m.m24
    const c = m.m12 - sy * m.m14, d = m.m22 - sy * m.m24
    const u = sx * m.m44 - m.m41, v = sy * m.m44 - m.m42
    const det = a * d - b * c
    return { x: 0.5 + (u * d - b * v) / det / width, y: 0.5 + (a * v - u * c) / det / height }
  }
}

type DrawFrame = Point & { scale: number }
type SurfaceProps = {
  view: View
  sheet: Sheet
  row: RefObject<HTMLCanvasElement | null>
  count?: RefObject<HTMLSpanElement | null>
  instructions: string
  onRatio?: (value: number) => void
  onMove: (point: Point) => void
  onKey: (event: KeyboardEvent<HTMLButtonElement>) => void
  onOpen: () => void
}

function Surface({ view, sheet, row, count, instructions, onRatio, onMove, onKey, onOpen }: SurfaceProps) {
  const print = prints[sheet]
  const point = aim(view, sheet)
  const { pair, zoom, actual, free } = view
  const image = useRef<HTMLImageElement>(null)
  const origin = useRef<HTMLSpanElement>(null)
  const glass = useRef<HTMLSpanElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const previous = useRef<DrawFrame | null>(null)
  const drag = useRef<{ id: number; map: ReturnType<typeof paperCoordinates>; offset: Point; tap: boolean } | null>(null)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0, paper: 0 })
  const [failed, setFailed] = useState(false)

  useLayoutEffect(() => {
    const photo = image.current!
    const surface = canvas.current!
    const measure = () => {
      if (!photo.naturalWidth) return
      const width = surface.clientWidth
      const height = surface.clientHeight
      const paper = pair ? width : photo.clientWidth
      if (width && height && paper) {
        onRatio?.(photo.naturalWidth / paper)
        setDimensions(old => old.width === width && old.height === height && old.paper === paper
          ? old : { width, height, paper })
      }
    }
    const observer = new ResizeObserver(measure)
    observer.observe(surface)
    observer.observe(photo)
    photo.addEventListener('load', measure)
    measure()
    return () => {
      observer.disconnect()
      photo.removeEventListener('load', measure)
    }
  }, [pair, onRatio])

  useLayoutEffect(() => {
    const photo = image.current!
    const surface = canvas.current!
    const strip = row.current
    const context = surface.getContext('2d')
    const line = strip?.getContext('2d', { willReadFrequently: true })
    const { width, height, paper } = dimensions
    if (!strip || !line || !context || !width || !photo.naturalWidth) return
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    const pixelsWide = Math.round(width * pixelRatio)
    const pixelsHigh = Math.round(height * pixelRatio)
    if (surface.width !== pixelsWide) surface.width = pixelsWide
    if (surface.height !== pixelsHigh) surface.height = pixelsHigh
    const iw = photo.naturalWidth, ih = photo.naturalHeight
    const target = { ...point, scale: actual ? 1 : zoom * paper / iw }
    const from = previous.current
    const paint = (frame: DrawFrame) => {
      previous.current = frame
      const w = width / frame.scale, h = height / frame.scale
      const cx = scanPixel(frame.x, iw), cy = scanPixel(frame.y, ih)
      // Centre the pixel itself. At 1:1 keep its edges on the pixel grid.
      const native = actual && frame.scale === 1
      const left = native ? cx - Math.floor(w / 2) : cx + 0.5 - w / 2
      const top = native ? cy - Math.floor(h / 2) : cy + 0.5 - h / 2
      if (glass.current) {
        // Keep the rim in reach at the edges while the scan pans all the way to the corners.
        const px = paper * ih / iw
        const mx = Math.max(0, width / 2 - paper * 0.115)
        const my = Math.max(0, height / 2 - px * 0.012)
        const x = bound(frame.x * paper, mx, paper - mx)
        const y = bound(frame.y * px, my, px - my)
        glass.current.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)'
      }
      // drawImage clips the source and destination together at the paper edge.
      // Clear the previous frame first so the uncovered area shows the mount.
      context.clearRect(0, 0, pixelsWide, pixelsHigh)
      context.imageSmoothingEnabled = !actual
      context.drawImage(photo, left, top, w, h, 0, 0, pixelsWide, pixelsHigh)
      if (!pair && !actual) {
        // Ease the magnification towards the centre of the optic. Each band is
        // clipped to the real scan, with the undistorted outer diameter as reference.
        for (let i = 1; i <= 6; i++) {
          const inset = w * 0.008 * (1 - (1 - i / 6) ** 2)
          context.save()
          context.beginPath()
          context.arc(pixelsWide / 2, pixelsHigh / 2, pixelsWide * (0.5 - i * 0.013), 0, Math.PI * 2)
          context.clip()
          context.drawImage(photo, left + inset, top + inset, w - inset * 2, h - inset * 2, 0, 0, pixelsWide, pixelsHigh)
          context.restore()
        }
      }
      // Exactly one row of original pixels. CSS expands the row vertically.
      const n = Math.max(1, Math.round(w))
      const start = cx - Math.floor(n / 2)
      const first = Math.max(0, start)
      const samples = Math.min(iw, start + n) - first
      if (strip.width !== n) strip.width = n
      else line.clearRect(0, 0, n, 1)
      line.drawImage(photo, first, cy, samples, 1, first - start, 0, samples, 1)
      if (count?.current) count.current.textContent = pair ? n + ' px wide' : samples + ' pixels'
    }
    if (!from || free || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      paint(target)
      return
    }
    const distance = Math.hypot(target.x - from.x, target.y - from.y)
    const duration = distance < 0.002 ? 190 : 330 + distance * 190
    const start = performance.now()
    let raf = 0
    const step = (now: number) => {
      const t = bound((now - start) / duration, 0, 1)
      const k = t * t * (3 - 2 * t)
      const lift = Math.sin(k * Math.PI) * Math.min(distance * 0.36, 0.23)
      paint(t === 1 ? target : {
        x: from.x + k * (target.x - from.x), y: from.y + k * (target.y - from.y),
        scale: (from.scale + k * (target.scale - from.scale)) * (1 - lift),
      })
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [point, free, dimensions, zoom, actual, row, count, pair])

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || !origin.current) return
    const map = paperCoordinates(event.currentTarget, origin.current)
    const hit = map(event)
    const onGlass = !!glass.current?.contains(event.target as Node)
    const start = previous.current ?? point
    const offset = onGlass ? { x: start.x - hit.x, y: start.y - hit.y } : { x: 0, y: 0 }
    const tap = !onGlass && event.pointerType === 'touch'
    drag.current = { map, offset, tap, id: event.pointerId }
    event.currentTarget.setPointerCapture(event.pointerId)
    if (!onGlass && !tap) onMove(hit)
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>, end = false) {
    const held = drag.current
    if (!held || held.id !== event.pointerId || (held.tap && !end)) return
    if (end) drag.current = null
    if (end && !held.tap) return
    const hit = held.map(event)
    onMove({ x: hit.x + held.offset.x, y: hit.y + held.offset.y })
  }

  const photo = <img ref={image} className="pg-photo" src={print.file} alt={print.description}
    width={print.width} height={print.height} draggable={false} onError={() => setFailed(true)} />
  const error = failed && <span className="pg-error">The scan of {print.title} could not load.</span>

  if (pair) {
    return (
      <button type="button" className="pg-crop" onClick={onOpen} aria-label={'Inspect ' + print.title}>
        {photo}
        <span className="pg-crop-image"><canvas ref={canvas} />{error}</span>
        <span className="pg-crop-label">{print.title}, {print.year}<Icon name="open" size={17} /></span>
      </button>
    )
  }
  return (
    <button className={actual ? 'pg-paper pg-flat' : 'pg-paper'} type="button" aria-label={'Move the lens over ' + print.title}
      aria-describedby={instructions} onPointerDown={startDrag} onPointerMove={event => moveDrag(event)}
      onPointerUp={event => moveDrag(event, true)} onLostPointerCapture={() => { drag.current = null }}
      onPointerCancel={() => { drag.current = null }} onKeyDown={onKey}
      onClick={event => { if (event.detail === 0) onOpen() }}>
      {photo}
      <span className="pg-origin" ref={origin} />
      <span className="pg-glass" ref={glass} hidden={failed}>
        <span className="pg-optic"><canvas ref={canvas} /></span>
        <span className="pg-ticks" />
      </span>
      {error}
    </button>
  )
}

export function Proofglass({ onSave }: ProofglassProps = {}) {
  const [view, setView] = useState<View>(initialView)
  const [saved, setSaved] = useState<View[]>([])
  const [panel, setPanel] = useState<'info' | 'saved' | null>(null)
  const [ratio, setRatio] = useState(3)
  const [keyboardMove, setKeyboardMove] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const firstLine = useRef<HTMLCanvasElement>(null)
  const nextLine = useRef<HTMLCanvasElement>(null)
  const lineCount = useRef<HTMLSpanElement>(null)
  const instructions = useId()
  const dialogTitle = useId()
  const { sheet, stop, pair, free, zoom, actual } = view
  const print = prints[sheet]
  const second = other(sheet)
  const next = prints[second]
  const mark = stops[stop]!
  const active = saved.some(entry => viewKey(entry) === viewKey(view))
  const power = actual ? ratio : zoom
  const note = free
    ? pair ? 'These views show the same place on each sheet. Choose a subject above to compare matching details.'
      : 'The strip follows the row between the two marks on the rim. A dark margin shows where the paper ends.'
    : pair ? mark.together : mark.notes[sheet]

  useEffect(() => {
    if (panel && !dialog.current?.open) dialog.current?.showModal()
  }, [panel])

  function adjust(direction: number) {
    const whole = direction > 0 ? Math.floor(power) : Math.ceil(power)
    setView(current => ({ ...current, actual: false, zoom: bound(whole + direction, 2, 8) }))
  }

  function move(point: Point, fromKey = false) {
    setKeyboardMove(fromKey)
    const x = scanPixel(point.x, print.width) / print.width
    const y = scanPixel(point.y, print.height) / print.height
    setView(current => ({ ...current, free: { x, y } }))
  }

  function moveByKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const { x, y } = aim(view, sheet)
    const step = event.shiftKey ? 1 : 32
    switch (event.key) {
      case 'ArrowLeft': move({ x: x - step / print.width, y }, true); break
      case 'ArrowRight': move({ x: x + step / print.width, y }, true); break
      case 'ArrowUp': move({ x, y: y - step / print.height }, true); break
      case 'ArrowDown': move({ x, y: y + step / print.height }, true); break
      case 'Home': setView({ ...view, free: null }); break
      case '+': case '=': adjust(1); break
      case '-': adjust(-1); break
      default: return
    }
    event.preventDefault()
  }

  function remove(entry: View) {
    setSaved(all => all.filter(item => viewKey(item) !== viewKey(entry)))
  }

  function keep() {
    if (active) return remove(view)
    setSaved(all => [view, ...all])
    onSave?.(finding(view))
  }

  const surfaceProps = { view, instructions, onMove: move, onKey: moveByKey }
  return (
    <section className="pg-root" aria-label="Proofglass print viewer">
      <div className="pg-room">
        <header className="pg-head">
          <div className="pg-identity">
            <svg viewBox="0 0 36 36" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden="true">
              <circle cx="18" cy="18" r="16" /><ellipse cx="18" cy="18" rx="8.5" ry="16" transform="rotate(39 18 18)" />
              <path d="M5.6 7.9c3.9-4.8 12.5-2 18.1 3.2s8.2 12.3 6.7 17" />
            </svg>
            Proofglass
          </div>
          <button type="button" className="pg-icon" aria-label="About the prints" aria-haspopup="dialog"
            onClick={() => setPanel('info')}><Icon name="info" size={22} /></button>
          <button type="button" className="pg-library" aria-haspopup="dialog" onClick={() => setPanel('saved')}>
            <Icon name="book" size={19} /> Saved <span>{saved.length}</span>
          </button>
        </header>

        <div className="pg-stage">
          <span id={instructions} className="pg-sr">
            {print.description} Drag the lens or tap the print. Use the arrow keys to move.
            Hold Shift for one scan pixel. Plus and minus change the zoom. Press Enter to return to {mark.label}.
          </span>
          <span className="pg-sr" role="status">
            {keyboardMove && free && !pair && <>Point on the scan, {scanPixel(free.x, print.width)} pixels from
              the left and {scanPixel(free.y, print.height)} from the top.</>}
          </span>
          <div className={pair ? 'pg-mount pg-pair' : 'pg-mount'}>
            <Surface {...surfaceProps} key={sheet + ':' + pair} sheet={sheet} row={firstLine}
              count={lineCount} onRatio={setRatio} onOpen={() => setView({ ...view, pair: false, free: pair ? free : null })} />
            {pair && <Surface {...surfaceProps} key={second + ':' + pair} sheet={second} row={nextLine}
              onOpen={() => setView({ ...view, sheet: second, pair: false })} />}
          </div>
          <div className="pg-tools">
            <span className="pg-hint"><Icon name={pair ? 'open' : 'move'} size={18} />
              {pair ? 'Open a detail' : 'Drag the lens'}
            </span>
            <div className="pg-zoom" role="group" aria-label="Magnification">
              <button type="button" className="pg-icon" disabled={power <= 2} aria-label="Zoom out"
                onClick={() => adjust(-1)}><Icon name="minus" size={19} /></button>
              <output aria-label="Zoom">{Math.round(power * 10) / 10}×</output>
              <button type="button" className="pg-icon" disabled={power >= 8} aria-label="Zoom in"
                onClick={() => adjust(1)}><Icon name="add" size={19} /></button>
              <button type="button" className="pg-native" aria-pressed={actual} title="Show the scan at its original pixel size"
                aria-label="Full size" onClick={() => setView({ ...view, actual: !actual })}>1:1</button>
            </div>
          </div>
        </div>

        <div className="pg-study">
          <div className="pg-title" aria-live="polite">
            <h2 className={!pair && sheet === 1 ? 'pg-long' : undefined}>{pair ? 'Two prints' : print.title}</h2>
            <p>Jules Chéret, {pair ? '1887 and 1893' : print.year}<span aria-hidden="true"> · </span>
              {pair ? 'Lithographs' : 'Colour lithograph'}</p>
          </div>
          <div className="pg-guides">
            <div className="pg-marks" role="group" aria-label="Guided details">
              {stops.map((entry, index) => (
                <button key={entry.label} type="button" aria-pressed={!free && index === stop}
                  onClick={() => setView({ ...view, stop: index, free: null })}>
                  <Detail sheet={sheet} point={entry.locations[sheet]} scale={entry.preview} />
                  {entry.label}
                </button>
              ))}
            </div>
            <p className="pg-note" aria-live="polite">{note}</p>
          </div>
          <figure className="pg-reading">
            <figcaption>{pair ? 'Colour across both details' : 'Colour across the lens'}<span ref={lineCount} /></figcaption>
            <div className="pg-lines">
              <canvas ref={firstLine} height={1} aria-label={'One row of colour from ' + print.title} role="img" />
              {pair && <canvas ref={nextLine} height={1} aria-label={'One row of colour from ' + next.title} role="img" />}
            </div>
          </figure>
          <div className="pg-actions">
            <button type="button" className="pg-primary" onClick={() => setView({ ...view, pair: !pair })}>
              <Icon name={pair ? 'back' : 'compare'} size={23} /> {pair ? 'Back to lens' : 'Compare prints'}
            </button>
            <button type="button" className="pg-save" aria-pressed={active} onClick={keep}>
              <Icon name={active ? 'check' : 'book'} size={20} /> {active ? 'Saved' : pair ? 'Save pair' : 'Save detail'}
            </button>
          </div>
          <button type="button" className="pg-switch" aria-label={pair ? 'Swap the prints' : 'Switch to ' + next.title}
            onClick={() => setView({ ...view, sheet: second })}>
            <img src={next.file} alt="" width={next.width} height={next.height} draggable={false} />
            <span>{pair ? 'Swap the prints' : 'Other print'}<strong>{next.title}, {next.year}</strong></span>
            <Icon name={pair ? 'swap' : 'arrow'} size={23} />
          </button>
        </div>
      </div>

      <dialog className="pg-dialog" ref={dialog} aria-labelledby={dialogTitle} onClose={() => setPanel(null)}>
        <div className="pg-dialog-head">
          <h3 id={dialogTitle}>{panel === 'info' ? 'About the prints' : 'Saved details'}</h3>
          <button type="button" className="pg-icon" aria-label="Close" onClick={() => dialog.current?.close()}>
            <Icon name="close" />
          </button>
        </div>
        {panel === 'info' ? (
          <div className="pg-notes">
            <p>Jules Chéret made these posters using lithography. A greasy drawing on a flat surface takes up ink.
              A press transfers the ink to paper. For a colour print, the printer lines up each new layer with the last.</p>
            <p>Drag the glass to explore. The colour strip shows one row of the scan between the marks on the rim.
              Choose 1:1 to see the scan at its original pixel size.</p>
            {prints.map(work => (
              <div className="pg-credit" key={work.file}>
                <img src={work.file} alt="" /><span><b>{work.catalogue}, {work.year}</b>
                  {work.credit}<br />{work.accession}</span>
              </div>
            ))}
            <p className="pg-source">Images from the Cleveland Museum of Art via Wikimedia Commons.
              Both are in the public domain under CC0 1.0.</p>
          </div>
        ) : (
          <div className="pg-notes">
            <p>{saved.length ? 'Open a view to see it again. Your details stay here until you leave the viewer.'
              : 'Move the lens or choose a detail, then select Save detail. You can also save a pair of views.'}</p>
            {saved.map(entry => (
              <div className="pg-saved-row" key={viewKey(entry)}>
                <button type="button" className="pg-recall" onClick={() => { setView(entry); dialog.current?.close() }}>
                  <Detail sheet={entry.sheet} point={aim(entry, entry.sheet)} scale={entry.zoom * (entry.pair ? 1 : 1.7)} />
                  <span><b>{subject(entry)} · {entry.actual ? '1:1' : entry.zoom + '×'}</b>
                    {entry.pair ? 'Both prints' : prints[entry.sheet].title}</span>
                </button>
                <button type="button" className="pg-icon" aria-label={'Remove ' + subject(entry)}
                  onClick={() => remove(entry)}><Icon name="close" size={18} /></button>
              </div>
            ))}
          </div>
        )}
      </dialog>
    </section>
  )
}
