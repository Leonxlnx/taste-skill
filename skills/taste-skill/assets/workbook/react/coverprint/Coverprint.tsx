'use client'

import {
  useId, useLayoutEffect, useRef, useState,
  type CSSProperties, type KeyboardEvent, type PointerEvent,
} from 'react'
import './coverprint.css'

export type CoverFormat = 'bleed' | 'portrait' | 'square'
export type CoverPoint = { x: number; y: number }
export type CoverPhoto = {
  id: string
  src: string
  width: number
  height: number
  name: string
  alt: string
  date: string
  photographer: string
  title: string
  source: string
  license: string
  licenseUrl: string
  /** Add contrast where bright foam or sky sits under the type. */
  bright?: boolean
  focus?: CoverPoint
  zoom?: number
}
export type CoverSelection = {
  photoId: string
  format: CoverFormat
  focus: CoverPoint
  zoom: number
}
export type CoverChange = CoverSelection & {
  photo: CoverPhoto
  /** Fractional coordinates in the original file, measured from its top left. */
  sourceRect: { x: number; y: number; width: number; height: number }
}
export type CoverprintProps = {
  photos: readonly [CoverPhoto, CoverPhoto, CoverPhoto, CoverPhoto]
  issue?: string
  place?: string
  location?: string
  initial?: Partial<CoverSelection>
  onChange?: (cover: CoverChange) => void
  className?: string
}

type Mode = 'cover' | 'sheet' | 'edit'
type Rect = { x: number; y: number; w: number; h: number }
type Pose = { mask: Rect; image: Rect }
type Gesture = {
  pointer: number
  origin: CoverPoint
  at: CoverPoint
  image: Rect
  moved: boolean
}

const formats = [
  { id: 'bleed', label: 'Full bleed' },
  { id: 'portrait', label: '4:5' },
  { id: 'square', label: '1:1' },
] as const
const center = { x: 0.5, y: 0.5 }
const ease = 'cubic-bezier(.68,.02,.16,1)'
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
const finite = (n: number | undefined, fallback: number) =>
  typeof n === 'number' && Number.isFinite(n) ? n : fallback
const unit = (value: number | undefined, fallback = 0.5) => clamp(finite(value, fallback), 0, 1)
const number = (index: number) => String(index + 1).padStart(2, '0')

function selection(photo: CoverPhoto, value?: Partial<CoverSelection>): CoverSelection {
  const format = formats.find(f => f.id === value?.format)?.id ?? 'bleed'
  return {
    photoId: photo.id,
    format,
    focus: {
      x: unit(value?.focus?.x, unit(photo.focus?.x)),
      y: unit(value?.focus?.y, unit(photo.focus?.y)),
    },
    zoom: clamp(finite(value?.zoom, finite(photo.zoom, 1.25)), 1, 2.5),
  }
}

// The preview and the retained print share one aspect, even on a tall phone.
function paper(width: number, height: number, format: CoverFormat, editing: boolean): Rect {
  const ratio = format === 'bleed' ? width / height : format === 'portrait' ? 4 / 5 : 1
  const gap = Math.min(42, width * .045)
  const inset = editing || format !== 'bleed' ? gap : 0
  const top = editing ? (width < 660 ? 119 : 88) : inset
  const bottom = editing ? (width < 660 ? 148 : 99) : format === 'bleed' ? 0 : 94
  const w = Math.min(width - 2 * inset, (height - top - bottom) * ratio)
  const h = w / ratio
  return { x: (width - w) / 2, y: top + (height - top - bottom - h) / 2, w, h }
}

function expose(photo: CoverPhoto, mask: Rect, focus: CoverPoint, zoom: number): Pose {
  const scale = Math.max(mask.w / photo.width, mask.h / photo.height) * zoom
  const w = photo.width * scale
  const h = photo.height * scale
  const x = mask.x - clamp(focus.x * w - mask.w / 2, 0, w - mask.w)
  const y = mask.y - clamp(focus.y * h - mask.h / 2, 0, h - mask.h)
  return { mask, image: { x, y, w, h } }
}

function sourceRect({ mask, image }: Pose) {
  return {
    x: (mask.x - image.x) / image.w,
    y: (mask.y - image.y) / image.h,
    width: mask.w / image.w,
    height: mask.h / image.h,
  }
}

function closeGate({ mask, image }: Pose): Pose {
  return {
    mask: { ...mask, y: mask.y + mask.h * .57, h: 0 },
    image: { ...image, y: image.y + mask.h * .09 },
  }
}

function clipping(r: Rect, width: number, height: number) {
  return `inset(${r.y}px ${width - r.x - r.w}px ${height - r.y - r.h}px ${r.x}px)`
}

function projection(r: Rect, width: number) {
  return `translate3d(${r.x}px, ${r.y}px, 0) scale(${r.w / width})`
}

function areaStyle(a: Rect): CSSProperties {
  return { top: a.y, left: a.x, width: a.w, height: a.h }
}

// The two animated properties use the same timeline. The photograph always
// scales uniformly, even when its visible window changes aspect dramatically.
function movePlate(
  plate: HTMLDivElement, previous: Pose | undefined, next: Pose,
  width: number, height: number, duration: number, delay: number,
) {
  const img = plate.querySelector('img')!
  const oldMask = plate.getAnimations?.() ?? []
  const oldImage = img.getAnimations?.() ?? []
  const from = previous && duration ? {
    clipPath: oldMask.length ? getComputedStyle(plate).clipPath : clipping(previous.mask, width, height),
    transform: oldImage.length ? getComputedStyle(img).transform : projection(previous.image, width),
  } : null
  for (const animation of [...oldMask, ...oldImage]) animation.cancel()
  const clipPath = clipping(next.mask, width, height)
  const transform = projection(next.image, width)
  plate.style.clipPath = clipPath
  img.style.transform = transform
  if (!from || !plate.animate) return

  const timing: KeyframeAnimationOptions = { duration, delay, easing: ease, fill: 'backwards' }
  plate.animate([{ clipPath: from.clipPath }, { clipPath }], timing)
  img.animate([{ transform: from.transform }, { transform }], timing)
}

function Masthead() {
  return (
    <svg className="cp-masthead" viewBox="0 0 808 219" preserveAspectRatio="none"
      role="img" aria-label="Maré" fill="currentColor" fillRule="evenodd">
      <path d="M1 43H76L121 150 164 43H232V49C211 50 209 54 209 70V182Q209 201 231 201V207H132V201Q158 201 158 182V77L104 209H98L37 70V161C37 190 44 199 68 201V207H1V201Q27 198 27 161V74C27 55 21 50 1 49Z"/>
      <path d="M218 207V201C232 199 240 190 249 172L311 40H319L390 182Q399 201 416 201V207H313V201C341 200 341 195 333 178L325 161H265L261 170Q248 199 279 201V207ZM269 152H321L295 96Z"/>
      <path d="M405 43H506C554 43 584 54 584 84Q584 122 519 125V126C561 129 571 141 578 168C586 199 591 201 607 190L611 195C603 205 591 211 570 211C535 211 530 189 524 158C519 134 512 130 493 130H483V181Q483 201 509 201V207H405V201Q429 201 429 182V68Q429 49 405 49ZM483 51V122H495C519 122 530 112 530 85Q530 51 500 51Z"/>
      <path d="M608 43H790L794 98H787C773 59 753 51 716 51H686V118H701C727 118 735 108 740 85H747V162H740Q733 126 701 126H686V182C686 196 690 199 710 199H721C756 199 781 185 797 143H804L795 207H608V201Q632 201 632 182V68Q632 49 608 49ZM678 33L719 4Q728 -2 735 3C746 14 727 21 716 24L683 35Z"/>
    </svg>
  )
}

function Wave() {
  return <svg className="cp-wave" viewBox="0 0 44 28" aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth="2.6">
    <path d="M2 14C11 14 13 3 22 3S34 14 42 14M2 20C11 20 13 9 22 9S34 20 42 20M2 26C11 26 13 15 22 15S34 26 42 26"/>
  </svg>
}

type IconName = 'sheet' | 'crop' | 'close' | 'check' | 'reset' | 'move' | 'next'
const lines: Record<IconName, string> = {
  sheet: 'M2.5 3.5h8v7h-8zM13.5 3.5h8v7h-8zM2.5 13.5h8v7h-8zM13.5 13.5h8v7h-8z',
  crop: 'M6 2v16h16M2 6h16v16',
  close: 'M5 5l14 14M5 19L19 5',
  check: 'M3.5 12.5l5 5 12-12',
  reset: 'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  move: 'M2 12h20M12 2v20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',
  next: 'M4 12h16M13 5l7 7-7 7',
}
function Icon({ name }: { name: IconName }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.75" aria-hidden="true"><path d={lines[name]} /></svg>
}

function CoverType({ photo, issue, place, location, onCredit }: {
  photo: CoverPhoto
  issue: string
  place: string
  location: string
  onCredit?: () => void
}) {
  const credit = <><span>Photograph by</span><strong>{photo.photographer}</strong></>
  return <div className="cp-ink" data-bright={photo.bright}>
    <div className="cp-imprint">
      <div><Wave /><span>Ocean photography</span></div>
      <span>{issue}</span>
    </div>
    <Masthead />
    <div className="cp-caption">
      <div className="cp-destination"><em>{place}</em><span>{location}</span></div>
      {onCredit
        ? <button type="button" className="cp-attribution" onClick={onCredit}
            aria-label={`Photo credits, ${photo.photographer}`}>{credit}</button>
        : <div className="cp-attribution">{credit}</div>}
    </div>
  </div>
}

export function Coverprint({
  photos, issue = 'Issue Nº 06', place = 'Nazaré', location = 'Praia do Norte, Portugal',
  initial, onChange, className,
}: CoverprintProps) {
  const [kept, setKept] = useState<CoverSelection>(() =>
    selection(photos.find(p => p.id === initial?.photoId) ?? photos[0], initial))
  const [draft, setDraft] = useState(kept)
  const [mode, setMode] = useState<Mode>('cover')
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [announcement, setAnnouncement] = useState('')
  const [dragging, setDragging] = useState(false)
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set())
  const stage = useRef<HTMLDivElement>(null)
  const plates = useRef(new Map<string, HTMLDivElement>())
  const contacts = useRef(new Map<string, HTMLButtonElement>())
  const poses = useRef(new Map<string, Pose>())
  const prev = useRef<{ mode: Mode; format: CoverFormat; width: number; height: number } | null>(null)
  const gesture = useRef<Gesture | null>(null)
  const committed = useRef(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const editFrame = useRef<HTMLDivElement>(null)
  const art = useRef<HTMLDivElement>(null)
  const openButton = useRef<HTMLButtonElement>(null)
  const cropButton = useRef<HTMLButtonElement>(null)
  const returnTo = useRef<'cover' | 'sheet'>('cover')
  const focusIntent = useRef<'sheet' | 'edit' | 'cover' | 'crop' | null>(null)
  const creditId = useId()
  const guideId = useId()
  const editing = mode === 'edit'
  const inSheet = mode === 'sheet'
  const current = mode === 'cover' ? kept : draft
  const photo = photos.find(p => p.id === current.photoId) ?? photos[0]
  const { width, height } = size
  const ready = width > 0 && height > 0
  const frame = paper(width || 1, height || 600, current.format, editing)
  const composition = expose(photo, frame, current.focus, current.zoom)
  const crop = sourceRect(composition)

  useLayoutEffect(() => {
    const node = stage.current!
    function measure() {
      const w = node.clientWidth
      const h = node.clientHeight
      setSize(old => old.width === w && old.height === h ? old : { width: w, height: h })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (!ready) return
    const old = prev.current
    // Panning and zooming only change the photo under the fixed print window.
    // They never need to measure the four contacts or trigger a layout read.
    if (mode === 'edit' && old?.mode === 'edit' && old.format === current.format &&
        old.width === width && old.height === height) {
      for (const motion of art.current!.getAnimations?.() ?? []) motion.cancel()
      movePlate(plates.current.get(photo.id)!, undefined, composition, width, height, 0, 0)
      poses.current.set(photo.id, composition)
      return
    }
    const mayMove = old && old.width === width && old.height === height &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const changedView = mayMove && old.mode !== mode
    const changedPaper = mayMove && old.format !== current.format
    const stageRect = stage.current!.getBoundingClientRect()
    const sheet = art.current!
    const activeMotion = sheet.getAnimations?.() ?? []
    const last = poses.current.get(photo.id)?.mask
    // Keep the title inside the same moving paper edge. Reading the current
    // interpolated values also handles consecutive format changes mid-flight.
    const wasOpen = old && old.mode !== 'sheet'
    if (!inSheet && last && sheet.animate && wasOpen && (changedView || changedPaper)) {
      const style = getComputedStyle(sheet)
      const start = activeMotion.length
        ? { left: style.left, top: style.top, width: style.width, height: style.height }
        : { left: last.x + 'px', top: last.y + 'px', width: last.w + 'px', height: last.h + 'px' }
      for (const animation of activeMotion) animation.cancel()
      sheet.animate([start, {
        left: frame.x + 'px', top: frame.y + 'px', width: frame.w + 'px', height: frame.h + 'px',
      }], { duration: changedView ? 780 : 490, easing: ease })
    } else {
      for (const animation of activeMotion) animation.cancel()
      if (inSheet && old?.mode === 'edit' && last && changedView && sheet.animate) {
        const hold = { left: last.x + 'px', top: last.y + 'px', width: last.w + 'px', height: last.h + 'px' }
        sheet.animate([hold, hold], { duration: 170 })
      }
    }
    const measured = photos.map((p, index) => {
      const slot = contacts.current.get(p.id)!.querySelector('.cp-window')!.getBoundingClientRect()
      const mask = {
        x: (slot.left - stageRect.left) * width / stageRect.width,
        y: (slot.top - stageRect.top) * height / stageRect.height,
        w: slot.width * width / stageRect.width, h: slot.height * height / stageRect.height,
      }
      const print = expose(p, mask, p.focus ?? center, 1)
      const active = p === photo
      const pose = inSheet ? print : active ? composition : closeGate(print)
      const distance = Math.abs(index - photos.indexOf(photo))
      const duration = changedView ? (active ? 780 : 480) : changedPaper && active ? 490 : 0
      const delay = changedView && !active ? (inSheet ? 156 + distance * 49 : distance * 21) : 0
      return { p, pose, duration, delay }
    })
    for (const { p, pose, duration, delay } of measured) {
      const plate = plates.current.get(p.id)!
      movePlate(plate, poses.current.get(p.id), pose, width, height, duration, delay)
      poses.current.set(p.id, pose)
    }
    prev.current = { mode, format: current.format, width, height }
  }, [ready, width, height, mode, current, photo, photos, inSheet]) // geometry derives from these values

  useLayoutEffect(() => {
    const next = focusIntent.current
    if (!next) return
    const node = next === 'sheet' ? contacts.current.get(draft.photoId) :
      next === 'edit' ? editFrame.current :
        next === 'crop' ? cropButton.current : openButton.current
    node?.focus({ preventScroll: true })
    focusIntent.current = null
  }, [mode, draft.photoId])

  function showSheet() {
    setDraft(kept)
    focusIntent.current = 'sheet'
    setMode('sheet')
  }

  function edit(chosen: CoverPhoto) {
    committed.current = false
    returnTo.current = inSheet ? 'sheet' : 'cover'
    setDraft(chosen.id === kept.photoId ? kept : selection(chosen, { format: kept.format }))
    focusIntent.current = 'edit'
    setMode('edit')
  }

  function back() {
    gesture.current = null
    setDragging(false)
    if (editing && returnTo.current === 'sheet') {
      focusIntent.current = 'sheet'
      setMode('sheet')
    } else {
      focusIntent.current = editing ? 'crop' : 'cover'
      setMode('cover')
    }
  }

  // Commit on native click. Swapping controls on touch release can send
  // the following click through to the crop button in the new view.
  function commit() {
    if (!editing || committed.current || failed.has(photo.src)) return
    committed.current = true
    gesture.current = null
    setDragging(false)
    setKept(draft)
    setAnnouncement(`Cover saved. ${photo.name}, ${formats.find(f => f.id === draft.format)?.label}.`)
    focusIntent.current = returnTo.current === 'sheet' ? 'cover' : 'crop'
    setMode('cover')
    onChange?.({ ...draft, focus: { ...draft.focus }, photo, sourceRect: crop })
  }

  function beginDrag(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || !editing) return
    const node = e.currentTarget
    node.setPointerCapture(e.pointerId)
    const frameBox = node.getBoundingClientRect()
    const origin = { x: e.clientX, y: e.clientY }
    const at = { x: crop.x + crop.width / 2, y: crop.y + crop.height / 2 }
    gesture.current = {
      pointer: e.pointerId, origin, at, moved: false,
      image: { x: frameBox.x, y: frameBox.y, w: frameBox.width / crop.width, h: frameBox.height / crop.height },
    }
    setDragging(true)
  }

  function position(x: number, y: number) {
    const focus = {
      x: clamp(x, crop.width / 2, 1 - crop.width / 2),
      y: clamp(y, crop.height / 2, 1 - crop.height / 2),
    }
    setDraft(value => ({ ...value, focus }))
  }

  function drag(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current
    if (!g || g.pointer !== e.pointerId) return
    const dx = e.clientX - g.origin.x
    const dy = e.clientY - g.origin.y
    if (!g.moved && Math.hypot(dx, dy) < 4) return
    g.moved = true
    position(g.at.x - dx / g.image.w, g.at.y - dy / g.image.h)
  }

  function endDrag(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current
    if (!g || g.pointer !== e.pointerId) return
    if (!g.moved && e.type === 'pointerup') {
      position(crop.x + (e.clientX - g.image.x) / g.image.w,
        crop.y + (e.clientY - g.image.y) / g.image.h)
    }
    gesture.current = null
    setDragging(false)
  }

  function nudge(e: KeyboardEvent<HTMLDivElement>) {
    const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
    const dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
    if (!dx && !dy) return
    e.preventDefault()
    const step = e.shiftKey ? .08 : .015
    position(crop.x + crop.width * (.5 - dx * step), crop.y + crop.height * (.5 - dy * step))
  }

  function browse(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const jump = width < 660 ? 2 : 1
    const offset: Record<string, number> = {
      ArrowRight: 1, ArrowLeft: -1, ArrowUp: -jump, ArrowDown: jump,
      Home: -index, End: photos.length - 1 - index,
    }
    const delta = offset[e.key]
    if (typeof delta !== 'number') return
    e.preventDefault()
    const p = photos[(index + delta + photos.length) % photos.length]!
    contacts.current.get(p.id)?.focus()
  }

  return <section className={`cp-root${className ? ' ' + className : ''}`}
    aria-label={`Maré, ${issue}, ${place}`}>
    <div className="cp-stage" ref={stage} data-mode={mode} data-format={current.format}
      data-ready={ready} onKeyDown={e => {
        if (e.key === 'Escape' && mode !== 'cover' && !dialog.current?.open) {
          e.preventDefault()
          back()
        }
      }}>
      {photos.map(p => <div key={p.id} className="cp-plate" aria-hidden="true"
        ref={node => { if (node) plates.current.set(p.id, node); else plates.current.delete(p.id) }}
        style={{ zIndex: p === photo ? 2 : 1 }}>
        <img src={p.src} alt="" width={p.width} height={p.height} draggable={false}
          fetchPriority={p === photo ? 'high' : 'auto'}
          onError={() => setFailed(old => new Set(old).add(p.src))} />
      </div>)}

      <div className="cp-paper" ref={art} style={areaStyle(frame)} aria-hidden={inSheet} inert={inSheet}>
        <CoverType place={place} issue={issue} location={location} photo={photo}
          {...(mode === 'cover' ? { onCredit: () => dialog.current?.showModal() } : {})} />
        {failed.has(photo.src)
          ? <div className="cp-fault" role="status">Photograph unavailable</div>
          : <span className="cp-sr" role="img" aria-label={photo.alt} />}
        {editing && <div className="cp-drag" ref={editFrame} tabIndex={0} role="group"
          data-moving={dragging} aria-label="Photograph position" aria-describedby={guideId}
          onPointerDown={beginDrag} onPointerMove={drag} onPointerUp={endDrag}
          onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={nudge}>
          <div className="cp-thirds" />
          <span className="cp-target" />
          <span className="cp-sr" id={guideId}>Tap to center, drag, or move the photograph with the arrow keys.
            Hold Shift for larger steps. Focus is {Math.round(100 * (crop.x + crop.width / 2))}% from the left
            and {Math.round(100 * (crop.y + crop.height / 2))}% from the top.</span>
        </div>}
      </div>

      {mode === 'cover' && <div className="cp-actions">
        <button type="button" ref={openButton} onClick={showSheet}>
          <Icon name="sheet" />Contact sheet
        </button>
        <button type="button" ref={cropButton} onClick={() => edit(photo)}
          title="Adjust crop" aria-label="Adjust crop"><Icon name="crop" /></button>
      </div>}

      <div className="cp-sheet" inert={!inSheet} aria-hidden={!inSheet}>
        <div className="cp-sheet-head">
          <h2>Contact sheet</h2>
          <button type="button" className="cp-back" onClick={back}>
            <span>Back to cover</span><Icon name="close" />
          </button>
        </div>
        <div className="cp-roll">
          {photos.map((p, index) => {
            const selected = kept.photoId === p.id
            return <button type="button" className="cp-print" key={p.id}
              ref={node => { if (node) contacts.current.set(p.id, node); else contacts.current.delete(p.id) }}
              aria-label={`Frame ${number(index)}, ${p.name}, ${p.alt}`}
              aria-current={selected || undefined} aria-disabled={failed.has(p.src)}
              onKeyDown={e => browse(e, index)}
              onClick={() => { if (!failed.has(p.src)) edit(p) }}>
              <span className="cp-window">
                {failed.has(p.src) && <span className="cp-fault">Unavailable</span>}
                {selected && <span className="cp-mark">
                  <svg viewBox="0 0 101 56" fill="none" aria-hidden="true">
                    <path d="M75 5C42 5 5 16 4 33C2 53 60 50 85 34C110 16 83 1 32 12" />
                  </svg>Cover
                </span>}
              </span>
              <span className="cp-label">
                <span>{number(index)}</span><em>{p.name}</em><Icon name="next" />
              </span>
            </button>
          })}
        </div>
        <div className="cp-sheet-foot">
          <span>Choose a photograph</span>
          <span>{place} <i>/</i> {issue}</span>
        </div>
      </div>

      {editing && <div className="cp-tools">
        <div className="cp-tool-head">
          <h2>Print crop</h2>
          <div className="cp-formats" role="group" aria-label="Print format">
            {formats.map(f => <button key={f.id} type="button" aria-pressed={draft.format === f.id}
              onClick={() => setDraft(value => ({ ...value, format: f.id }))}>
              <span data-shape={f.id} />{f.label}
            </button>)}
          </div>
          <button type="button" onClick={back}>Cancel<Icon name="close" /></button>
        </div>
        <div className="cp-tool-foot">
          <div className="cp-prompt"><Icon name="move" />Drag to position</div>
          <div className="cp-scale">
            <label>Zoom
              <input type="range" min="100" max="250" step="1" value={Math.round(draft.zoom * 100)}
                aria-valuetext={`${Math.round(draft.zoom * 100)} percent`}
                onChange={e => setDraft({ ...draft, zoom: Number(e.target.value) / 100 })} />
              <span>{Math.round(draft.zoom * 100)}%</span>
            </label>
            <button type="button" aria-label="Reset crop" title="Reset crop"
              onClick={() => setDraft(selection(photo, { format: kept.format }))}><Icon name="reset" /></button>
          </div>
          <button type="button" className="cp-commit" onClick={commit} disabled={failed.has(photo.src)}>
            Use cover<Icon name="check" />
          </button>
        </div>
      </div>}
      <div className="cp-sr" role="status" aria-atomic="true">{announcement}</div>
    </div>

    <dialog className="cp-credits" ref={dialog} aria-labelledby={creditId}>
      <div className="cp-credit-head">
        <h2 id={creditId}>Photo credits</h2>
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close credits">
          <Icon name="close" />
        </button>
      </div>
      <p>Photographs appear cropped with type and shading over the image.</p>
      <ol>
        {photos.map(p => <li key={p.id}>
          <span>{p.photographer} · {p.date}</span>
          <a href={p.source} target="_blank" rel="noreferrer">{p.title}</a>
          {' · '}<a href={p.licenseUrl} target="_blank" rel="noreferrer">{p.license}</a>
        </li>)}
      </ol>
    </dialog>
  </section>
}

export default Coverprint
