'use client'

import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import './montage.css'

export type MontageImage = {
  id: string
  src: string
  width: number
  height: number
  alt: string
  caption: string
  photographer: string
  source: string
  license: { name: string; url: string }
  /** Crop anchor as fractions of the original width and height. */
  focus?: readonly [number, number]
}

export type MontageProject = {
  id: string
  title: string
  images: readonly MontageImage[]
}

export type MontageSelection = {
  project: MontageProject
  image: MontageImage
  index: number
  view: 'series' | 'viewer'
}

export type MontageProps = {
  projects: readonly MontageProject[]
  /** A single image ID or two IDs in top-to-bottom order for each fold. */
  folds?: readonly (string | readonly [string, string])[]
  /** Position along the sheet, in folds. The centre of the first fold is 0.5. */
  startAt?: number
  title?: string
  className?: string
  onSelectionChange?: (selection: MontageSelection | null) => void
  /** Optional action beside the caption, e.g. a link into a host collection. */
  action?: ReactNode
}

type Frame = {
  project: MontageProject
  image: MontageImage
  index: number
  col: number
  row: number
}
type Contact = 'spread' | 'index'
type View = { mode: Contact } | { mode: 'series' | 'viewer'; id: string }
type Accent = { project: string; frame?: string }
type Size = { width: number; height: number; top: number; bottom: number; pad: number }
type Box = { x: number; y: number; w: number; h: number }

// Each upright edge has its own vanishing scale. "paper" is the photo's
// physical window before foreshortening, independent of the screen width.
type Pose = {
  left: number; right: number
  lt: number; rt: number
  lb: number; rb: number
  paper: number
  shade: number
  alpha: number
  layer: number
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const mix = (x: number, y: number, t: number) => x + (y - x) * t
const aspect = (photo: MontageImage) => photo.width / photo.height
const centre = (p: Pose) => (p.left + p.right) * 0.5
const flat = ({ x, y, w, h }: Box, shade = 0): Pose => ({
  left: x, right: x + w, lt: y, rt: y, lb: y + h, rb: y + h,
  paper: w / h, shade, alpha: 1, layer: 1,
})

function bindBook(projects: MontageProps['projects'], folds: MontageProps['folds']) {
  const series = projects.filter(project => project.images.length)
  const byId = new Map<string, Frame>()
  const groups = series.map(project => project.images.map((image, index) => {
    const frame = { image, index, project, row: 0, col: 0 }
    byId.set(image.id, frame)
    return frame
  }))
  const remaining = new Set(byId.keys())
  const columns: Frame[][] = []
  function add(ids: readonly string[]) {
    const column: Frame[] = []
    for (const id of ids) {
      const frame = byId.get(id)
      if (!frame || !remaining.delete(id)) continue
      frame.col = columns.length
      frame.row = column.length
      column.push(frame)
    }
    if (column.length) columns.push(column)
  }
  for (const fold of folds ?? []) add(typeof fold === 'string' ? [fold] : fold)
  // Leave the selection order alone. Only weave the unplaced photographs.
  const spare = groups.flat().filter(f => remaining.has(f.image.id))
    .sort((a, b) => a.index - b.index)
  for (let i = 0; i < spare.length; i++) {
    const image = spare[i].image
    const next = spare[i + 1]?.image
    if (next && aspect(image) > 1 && aspect(next) > 1) add([image.id, spare[++i].image.id])
    else add([image.id])
  }
  return { series, byId, groups, columns, frames: columns.flat() }
}

type Book = ReturnType<typeof bindBook>

function travel(size: Size, count: number) {
  const h = size.height - size.top - size.bottom
  const stride = Math.min(size.width * 0.736, Math.max(h * 0.60, size.width * 0.19))
  const min = Math.min(count / 2, Math.max(0.5, size.width / (2 * stride) - 0.04))
  return { stride, min, max: count - min }
}

function spread(book: Book, size: Size, pan: number, hover: Accent | null) {
  const { top, bottom, height, width } = size
  const h = height - top - bottom
  const { stride } = travel(size, book.columns.length)
  const lead = hover?.frame ? book.byId.get(hover.frame) : null
  const sides = Array.from({ length: book.columns.length + 1 }, (_, i) => {
    const d = i - pan
    const near = i % 2 === 0
    const open = lead ? Math.tanh((i - lead.col - 0.5) * 2.8) * 0.075 : 0
    const sway = Math.sin(i * 1.59 + pan * 0.38) * 0.024
    const x = width / 2 + stride * (d + (near ? -0.049 : 0.049) + open)
    const hot = lead && (i === lead.col || i === lead.col + 1)
    const inset = (near ? 0.036 : 0.157) - (hot ? (near ? 0.01 : 0.045) : 0)
    return { x, t: top + h * (inset + sway), b: top + h * (1 - inset + sway) }
  })
  return book.columns.flatMap((column, i) => {
    const a = sides[i], b = sides[i + 1]
    const pair = column.length === 2
    const side = column.findIndex(f => f.project.id === hover?.project)
    const ratio = pair ? aspect(column[1].image) / (aspect(column[0].image) + aspect(column[1].image)) : 1
    const split = clamp(ratio, 0.44, 0.56) + (side < 0 ? 0 : side ? -0.065 : 0.065)
    return column.map((f, row): Pose => {
      const from = row ? split : 0
      const to = pair && !row ? split : 1
      const same = hover?.project === f.project.id
      const shade = hover ? (same ? 0 : 0.53) : i % 2 ? 0.23 : 0.052
      const sheet = pair ? 0.78 : clamp(aspect(f.image), 0.69, 0.93)
      return {
        left: a.x - 0.38, right: b.x + 0.38,
        lt: mix(a.t, a.b, from) - (row ? 0.4 : 0),
        rt: mix(b.t, b.b, from) - (row ? 0.4 : 0),
        lb: mix(a.t, a.b, to) + (to === 1 ? 0 : 0.4),
        rb: mix(b.t, b.b, to) + (to === 1 ? 0 : 0.4),
        paper: sheet / (to - from), shade, alpha: 1, layer: same ? 2 : 1,
      }
    })
  })
}

function contactRows(book: Book, narrow: boolean) {
  const rows: Frame[][] = []
  for (const group of book.groups) {
    const cols = Math.max(1, Math.ceil(group.length / Math.ceil(group.length / (narrow ? 2 : 6))))
    for (let i = 0; i < group.length; i += cols) rows.push(group.slice(i, i + cols))
  }
  return rows
}

function contactSheet(book: Book, s: Size, hover: Accent | null) {
  const narrow = s.width < 620
  const gap = narrow ? 5 : 8
  const rows = contactRows(book, narrow)
  const h = Math.max(1, (s.height - s.top - s.bottom + gap) / rows.length - gap)
  const map = new Map<Frame, Pose>()
  rows.forEach((row, i) => {
    const weights = row.map(f => Math.pow(aspect(f.image), narrow ? 0.38 : 0.72))
    const perUnit = (s.width - s.pad * 2 - gap * (row.length - 1)) / weights.reduce((sum, n) => sum + n)
    let x = s.pad
    row.forEach((f, j) => {
      const w = perUnit * weights[j]
      const shade = hover && hover.project !== f.project.id ? 0.55 : 0
      map.set(f, flat({ x, y: s.top + i * (h + gap), w, h }, shade))
      x += w + gap
    })
  })
  return book.frames.map(f => map.get(f)!)
}

function fit({ x, y, w, h }: Box, ratio: number) {
  const width = Math.min(w, h * ratio)
  const height = width / ratio
  return flat({ x: x + (w - width) / 2, y: y + (h - height) / 2, w: width, h: height })
}

function closeFold(p: Pose, about: number): Pose {
  const hinge = centre(p) < about ? p.right : p.left
  const x = mix(hinge, about, 0.13)
  return { ...p, left: x - 0.5, right: x + 0.5, shade: 0.81, alpha: 0, layer: 0 }
}

// The open photograph is the spine. Put a portrait on the narrow leaf,
// balancing it with a pair of landscapes across the other side.
function bindSeries(s: Size, group: Frame[], active: Frame, viewer: boolean) {
  const map = new Map<Frame, Pose>()
  const area = { x: s.pad, y: s.top, w: s.width - s.pad * 2, h: s.height - s.top - s.bottom }
  const others = group.filter(f => f !== active)
  const ratio = aspect(active.image)
  if (viewer || !others.length) {
    const master = fit(area, ratio)
    map.set(active, { ...master, layer: 5 })
    for (const f of others) {
      const first = (f.index - active.index + group.length) % group.length <= group.length / 2
      const p = fit(area, aspect(f.image))
      const dx = (first ? s.width : -s.width) * 1.03
      map.set(f, { ...p, left: p.left + dx, right: p.right + dx, layer: 1 })
    }
  } else if (area.w / area.h < 1.31) {
    const gap = clamp(s.width * 0.018, 6, 12)
    const filmH = Math.min(area.h * 0.30, area.w * 0.43)
    const mainH = area.h - filmH - gap * 2
    const master = flat({ ...area, h: mainH })
    map.set(active, { ...master, layer: 5 })
    const w = (area.w - gap * (others.length - 1)) / others.length
    others.forEach((f, i) => {
      const x = area.x + i * (w + gap)
      const y = area.y + mainH + 2 * gap
      const lean = filmH * 0.095
      const p = flat({ x, y, w, h: filmH }, i % 2 ? 0.045 : 0.18)
      map.set(f, i % 2
        ? { ...p, lt: p.lt + lean, lb: p.lb - lean }
        : { ...p, rt: p.rt + lean, rb: p.rb - lean })
    })
  } else {
    const side = others.length === 1 ? 0 : Math.floor(others.length / 2)
    const sorted = others.sort((a, b) => aspect(a.image) - aspect(b.image))
    const left = sorted.slice(0, side)
    const right = sorted.slice(side).sort((a, b) => a.index - b.index)
    const masterWidth = clamp(ratio * area.h, area.w * 0.37, area.w * (side ? 0.63 : 0.76))
    const free = area.w - masterWidth
    const firstW = side ? free * (left.length === right.length ? 0.5 : 0.43) : 0
    const x = area.x + firstW
    const hero = flat({ ...area, x, w: masterWidth })
    map.set(active, { ...hero, layer: 5 })
    function wing(leaf: Frame[], start: number, width: number, first: boolean) {
      const fold = area.h * 0.105
      leaf.forEach((f, i) => {
        const row = i / leaf.length, next = (i + 1) / leaf.length
        const a = first ? fold : 0
        const b = first ? 0 : fold
        const line = (inset: number, part: number) => area.y + inset + part * (area.h - inset * 2)
        map.set(f, {
          left: start - 0.38, right: start + width + 0.38,
          lt: line(a, row) - 0.32, rt: line(b, row) - 0.32,
          lb: line(a, next) + 0.32, rb: line(b, next) + 0.32,
          paper: clamp(width / area.h + 0.2, 0.65, 1.12) * leaf.length,
          shade: first ? 0.32 : 0.2, alpha: 1, layer: 2,
        })
      })
    }
    wing(left, area.x, firstW, true)
    wing(right, x + masterWidth, free - firstW, false)
  }
  return map
}

type Gesture = 'layout' | 'open' | 'return' | 'promote' | 'hover' | 'slide' | 'wheel'
type NodeSet = { button: HTMLButtonElement; img: HTMLImageElement; ink: HTMLElement; w: number; h: number }
const speed: Record<Gesture, number> = {
  layout: 640, open: 740, return: 680, promote: 505, hover: 260, slide: 420, wheel: 135,
}

function between(a: Pose, b: Pose, t: number, bend: number): Pose {
  // A small differential lift on opposite corners makes each leaf turn
  // around its fold. Neither vertical edge ever changes orientation.
  const bow = Math.sin(t * Math.PI) * bend
  const spread = Math.max(0.05, 0.5 * (mix(a.right - a.left, b.right - b.left, t) - Math.abs(bow)))
  const x = mix(centre(a), centre(b), t) + bow * 0.42
  return {
    left: x - spread, right: x + spread,
    lt: mix(a.lt, b.lt, t) + bow * 0.85, lb: mix(a.lb, b.lb, t) + bow * 0.85,
    rt: mix(a.rt, b.rt, t) - bow * 0.34, rb: mix(a.rb, b.rb, t) - bow * 0.34,
    paper: mix(a.paper, b.paper, t), shade: mix(a.shade, b.shade, t) + Math.abs(bow) * 0.003,
    alpha: b.alpha < a.alpha ? mix(a.alpha, b.alpha, t ** 4) : mix(a.alpha, b.alpha, 1 - (1 - t) ** 4),
    layer: b.layer || 0,
  }
}

function paint(node: NodeSet, p: Pose, ratio: number) {
  const { button, img, ink, w, h } = node
  if (p.alpha <= 0.001) {
    button.style.visibility = 'hidden'
    return
  }
  // Project a rectangle onto four live corners. A single homography
  // avoids a triangle seam, a second texture, or a canvas readback.
  const height = p.lb - p.lt
  const k = height / (p.rb - p.rt)
  const xx = (p.right * k - p.left) / w
  const xy = (p.rt * k - p.lt) / w
  const xw = (k - 1) / w
  button.style.visibility = 'visible'
  button.style.transform = 'matrix3d(' + [xx, xy, 0, xw, 0, height / h, 0, 0, 0, 0, 1, 0, p.left, p.lt, 0, 1].join(',') + ')'
  button.style.opacity = String(p.alpha)
  button.style.zIndex = String(p.layer)
  const crop = p.paper / ratio
  img.style.transform = 'scale(' + Math.max(1, 1 / crop) + ',' + Math.max(1, crop) + ')'
  ink.style.opacity = String(p.shade)
}

// The camera belongs to a single instance. It remembers the *painted*
// coordinates and pan even between animation frames, so interrupting a
// movement never needs to finish it or read geometry back from the DOM.
class Surface {
  book!: Book
  view: View = { mode: 'spread' }
  origin: Contact = 'spread'
  size!: Size
  live: Pose[] = []
  nodes: NodeSet[] = []
  slider: HTMLInputElement | null = null
  pan = 0
  goal = 0
  accent: Accent | null = null
  reduced = false
  token = 0
  private root: HTMLElement | null = null

  stop() {
    if (this.token) cancelAnimationFrame(this.token)
    this.token = 0
    this.goal = this.pan
  }

  measure() {
    const root = this.root
    if (!root || !root.clientWidth || !root.clientHeight) return false
    const width = root.clientWidth
    const height = root.clientHeight
    const head = root.querySelector<HTMLElement>('.mt-head')!
    const foot = root.querySelector<HTMLElement>('.mt-foot')!
    const pad = Math.round(parseFloat(getComputedStyle(head).paddingLeft))
    this.size = { width, height, top: head.offsetHeight, bottom: foot.offsetHeight, pad }
    const { min, max } = this.bounds()
    this.pan = clamp(this.pan, min, max)
    this.goal = this.pan
    if (this.slider) {
      this.slider.min = String(min)
      this.slider.max = String(max)
      this.slider.disabled = min === max
    }
    return true
  }

  bounds() {
    return travel(this.size, this.book.columns.length)
  }

  sync(root: HTMLElement, book: Book, view: View, origin: Contact, startAt?: number) {
    const prev = this.view
    const initial = !this.book || book.frames.length !== this.live.length ||
      book.frames.some((f, i) => f.image.id !== this.book.frames[i]?.image.id)
    this.root = root
    this.book = book
    this.view = view
    this.origin = origin
    this.slider = root.querySelector<HTMLInputElement>('.mt-travel')
    this.nodes = Array.from(root.querySelectorAll<HTMLButtonElement>('.mt-frame'), button => ({
      button, img: button.firstElementChild as HTMLImageElement, ink: button.lastElementChild as HTMLElement,
      w: parseFloat(button.style.width), h: parseFloat(button.style.height),
    }))
    if (initial) this.pan = startAt ?? book.columns.length / 2
    if (!this.measure()) return
    if (initial || this.reduced) {
      this.stop()
      this.draw(this.positions())
      return
    }
    // A promoted photograph can use more source pixels. Reproject it in
    // this same layout pass so even a rapid second click is continuous.
    this.draw(this.live)
    const wasOpen = 'id' in prev
    const open = 'id' in view
    this.to(open && !wasOpen ? 'open' : !open && wasOpen ? 'return' : open ? 'promote' : 'layout')
  }

  resize() {
    if (!this.measure()) return
    this.stop()
    this.draw(this.positions())
  }

  positions(pan = this.pan, view = this.view) {
    const base = 'id' in view ? this.origin : view.mode
    const poses = base === 'spread' ? spread(this.book, this.size, pan, this.accent)
      : contactSheet(this.book, this.size, this.accent)
    if (!('id' in view)) return poses
    const f = this.book.byId.get(view.id)
    if (!f) return poses
    const group = this.book.groups.find(g => g[0].project === f.project)!
    const binding = bindSeries(this.size, group, f, view.mode === 'viewer')
    return this.book.frames.map((frame, i) => binding.get(frame) ?? closeFold(poses[i], this.size.width / 2))
  }

  draw(poses: Pose[]) {
    this.live = poses
    poses.forEach((pose, i) => {
      const node = this.nodes[i]
      if (node) paint(node, pose, aspect(this.book.frames[i].image))
    })
    if (this.slider) {
      const { min, max } = this.bounds()
      this.slider.value = String(this.pan)
      this.slider.setAttribute('aria-valuetext', 'Fold ' + Math.ceil(this.pan) + ' of ' + this.book.columns.length)
      this.slider.parentElement?.querySelector('.mt-prev')?.setAttribute('aria-disabled', String(this.pan <= min + 0.001))
      this.slider.parentElement?.querySelector('.mt-next')?.setAttribute('aria-disabled', String(this.pan >= max - 0.001))
    }
  }

  to(kind: Gesture, pan = this.pan) {
    this.stop()
    const { min, max } = this.bounds()
    const goal = this.goal = clamp(pan, min, max)
    const end = this.positions(goal)
    if (this.reduced || !this.live.length) {
      this.pan = goal
      this.draw(end)
      return
    }
    const start = this.live
    const from = this.pan
    const begin = performance.now()
    const duration = speed[kind]
    const adjust = kind === 'hover' || kind === 'wheel' || kind === 'slide'
    const plan = end.map((b, i) => {
      const a = start[i]
      const f = this.book.frames[i]
      const side = f.col % 2 ? -1 : 1
      const late = b.layer === 5 || a.layer === 5
      const edge = clamp(Math.abs(centre(b) - centre(a)) / this.size.width, 0, 1)
      const phase = late ? 0 : 0.04 + 0.12 * edge + f.row * 0.044
      const delay = adjust ? 0 : kind === 'open' && !b.alpha ? 0 : phase
      const length = kind === 'open' && !b.alpha ? 0.62 : 1 - delay
      const bend = adjust ? 0 : side * Math.min(this.size.height * (late ? 0.019 : 0.047), 42)
      return { delay, length, bend }
    })
    const step = (now: number) => {
      const elapsed = clamp((now - begin) / duration, 0, 1)
      if (elapsed === 1) {
        this.pan = goal
        this.draw(end)
        this.token = 0
        return
      }
      const ease = 1 - (1 - elapsed) ** 3
      this.pan = mix(from, goal, ease)
      this.draw(end.map((b, i) => {
        const { delay, length, bend } = plan[i]
        const t = clamp((elapsed - delay) / length, 0, 1)
        const u = adjust ? ease : 1 - (1 - t) ** 4 * (1 + 4 * t)
        return between(start[i], b, u, bend)
      }))
      this.token = requestAnimationFrame(step)
    }
    this.token = requestAnimationFrame(step)
  }

  scrub(pan: number) {
    this.stop()
    const { min, max } = this.bounds()
    this.pan = this.goal = clamp(pan, min, max)
    this.draw(this.positions())
  }

  preview(index: number, amount: number) {
    if (this.reduced || !('id' in this.view)) return
    this.stop()
    const f = this.book.byId.get(this.view.id)!
    const dest = f.project.images[index]
    const start = this.positions()
    const end = this.positions(this.pan, { mode: this.view.mode, id: dest.id })
    this.draw(end.map((b, i) => between(start[i], b, amount, 0)))
  }

  dispose() {
    this.stop()
    this.root = null
    this.nodes = []
    this.slider = null
    this.live = []
  }
}

type Target = { type: 'frame' | 'project'; id: string }
type Drag = {
  id: number
  x: number
  y: number
  lastX: number
  lastTime: number
  speed: number
  pan: number
  moved: boolean
}

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg aria-hidden="true" width="27" height="22" viewBox="0 0 27 22" fill="none">
      <path d="M1 11h24m-9-9 9 9-9 9" transform={back ? 'rotate(180 13.5 11)' : undefined}
        stroke="currentColor" strokeWidth="1.85" />
    </svg>
  )
}

function BookIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" width="25" height="22" viewBox="0 0 25 22" fill="currentColor">
      {open
        ? <path d="M0 0 7.5 3.5v15L0 22zm8.8 3.5L16.3 0v22l-7.5-3.5zM17.5 0 25 3.5v15L17.5 22z"/>
        : <path d="M0 0h10.5v9H0zm14.5 0H25v9H14.5zM0 13h10.5v9H0zm14.5 0H25v9H14.5z"/>}
    </svg>
  )
}

function frameTarget(f: Frame): Target {
  return { type: 'frame', id: f.image.id }
}

function nearby(f: Frame, delta: number) {
  return (f.index + delta + f.project.images.length) % f.project.images.length
}

export function Montage({
  projects, folds, startAt, title = 'Montage', className = '', onSelectionChange, action,
}: MontageProps) {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const help = useId()
  const book = useMemo(() => bindBook(projects, folds), [projects, folds])
  const [surface] = useState(() => new Surface())
  const [view, setView] = useState<View>({ mode: 'spread' })
  const [accent, setAccent] = useState<Accent | null>(null)
  const middle = clamp(Math.floor(startAt ?? book.columns.length / 2), 0, book.columns.length - 1)
  const [tabStop, setTabStop] = useState<string | undefined>(book.columns[middle]?.[0].image.id)
  const currentStop = book.byId.has(tabStop ?? '') ? tabStop : book.columns[middle]?.[0].image.id
  const selected = 'id' in view ? book.byId.get(view.id) : undefined
  const origin = useRef<{ mode: Contact; pan: number; target: Target; accent: Accent | null } | null>(null)
  const pending = useRef<Target | null>(null)
  const restoring = useRef(false)
  const drag = useRef<Drag | null>(null)
  const skipClick = useRef(false)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const projectButtons = useRef(new Map<string, HTMLButtonElement>())
  const empty = !book.frames.length

  function focus(target: Target) {
    const index = book.frames.findIndex(f => f.image.id === target.id)
    const button = target.type === 'project'
      ? projectButtons.current.get(target.id)
      : surface.nodes[index]?.button
    restoring.current = true
    button?.focus({ preventScroll: true })
    restoring.current = false
  }

  useLayoutEffect(() => {
    if (empty || !root.current) return
    if ('id' in view && !book.byId.has(view.id)) {
      setView({ mode: 'spread' })
      onSelectionChange?.(null)
      return
    }
    surface.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    surface.sync(root.current, book, view, origin.current?.mode ?? 'spread', startAt)
    if (pending.current) {
      focus(pending.current)
      pending.current = null
    }
  }, [surface, book, view, startAt, empty])

  useLayoutEffect(() => {
    if (empty || !root.current || !stage.current) return
    const canvas = stage.current
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      surface.reduced = media.matches
      surface.resize()
    }
    const observer = new ResizeObserver(() => {
      const node = root.current
      if (node && (node.clientWidth !== surface.size?.width || node.clientHeight !== surface.size?.height)) {
        drag.current = null
        delete canvas.dataset.dragging
        surface.resize()
      }
    })
    observer.observe(root.current)
    const wheel = (event: WheelEvent) => {
      if (surface.view.mode !== 'spread' || drag.current || event.ctrlKey) return
      const dx = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX
      if (!dx || (!event.shiftKey && Math.abs(dx) <= Math.abs(event.deltaY))) return
      const { stride, min, max } = surface.bounds()
      const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? stride : 1
      const next = clamp(surface.goal + dx * unit / stride, min, max)
      if (next === surface.goal) return
      event.preventDefault()
      surface.accent = null
      setAccent(null)
      surface.to('wheel', next)
    }
    canvas.addEventListener('wheel', wheel, { passive: false })
    media.addEventListener('change', update)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', update)
      canvas.removeEventListener('wheel', wheel)
      drag.current = null
      surface.dispose()
    }
  }, [surface, empty])

  function highlight(next: Accent | null) {
    if (selected || restoring.current || drag.current) return
    if (surface.accent?.project === next?.project && surface.accent?.frame === next?.frame) return
    surface.accent = next
    setAccent(next)
    surface.to('hover', surface.goal)
  }

  function show(f: Frame, mode: 'series' | 'viewer', moveFocus = true) {
    surface.accent = null
    setAccent(null)
    pending.current = moveFocus ? frameTarget(f) : null
    setView({ mode, id: f.image.id })
    onSelectionChange?.({ project: f.project, image: f.image, index: f.index, view: mode })
  }

  function activate(f: Frame, target = frameTarget(f)) {
    if (!('id' in view)) {
      origin.current = { mode: view.mode, pan: surface.pan, target, accent: surface.accent }
      if (target.type === 'frame') setTabStop(target.id)
      show(f, 'series')
    } else {
      show(f, view.mode === 'series' && selected === f ? 'viewer' : 'series')
    }
  }

  function back() {
    if (view.mode === 'viewer' && selected) {
      show(selected, 'series')
      return
    }
    if (!selected) {
      setView({ mode: 'spread' })
      return
    }
    const prior = origin.current
    if (prior) {
      pending.current = prior.target
      surface.pan = prior.pan
      surface.accent = prior.accent
      setAccent(prior.accent)
    }
    setView({ mode: prior?.mode ?? 'spread' })
    onSelectionChange?.(null)
  }

  function changeContact() {
    surface.accent = null
    setAccent(null)
    setView({ mode: view.mode === 'spread' ? 'index' : 'spread' })
  }

  function turn(index: number, moveFocus = true) {
    if (!selected || !('id' in view)) return
    const f = book.byId.get(selected.project.images[index].id)
    if (f) show(f, view.mode, moveFocus)
  }

  function locate(f: Frame) {
    setTabStop(f.image.id)
    const next = { project: f.project.id, frame: f.image.id }
    surface.accent = next
    setAccent(next)
    const { stride } = surface.bounds()
    const offscreen = Math.abs(f.col + 0.5 - surface.pan) * stride + stride * 0.59 > surface.size.width / 2
    if (offscreen && view.mode === 'spread') surface.to('slide', f.col + 0.5)
    else surface.to('hover')
  }

  function keys(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return
    if (event.key === 'Escape' && view.mode !== 'spread') {
      event.preventDefault()
      back()
      return
    }
    const el = event.target as HTMLElement
    if (el.closest('input,a') || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
    const button = el.closest<HTMLElement>('.mt-frame')
    const dx = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
    const dy = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0
    if (selected) {
      event.preventDefault()
      const index = dx || dy ? nearby(selected, dx || dy) : event.key === 'Home' ? 0 : selected.project.images.length - 1
      turn(index, !!button)
      return
    }
    const at = book.byId.get(button?.dataset.mtFrame ?? '')
    if (!at) return
    event.preventDefault()
    let dest: Frame | undefined
    if (view.mode === 'spread') {
      const column = book.columns[clamp(at.col + dx, 0, book.columns.length - 1)]
      dest = column[clamp(at.row + dy, 0, column.length - 1)]
      if (!dx && !dy) dest = book.frames[event.key === 'Home' ? 0 : book.frames.length - 1]
    } else {
      const rows = contactRows(book, surface.size.width < 620)
      const row = rows.findIndex(group => group.includes(at))
      const line = rows[clamp(row + dy, 0, rows.length - 1)]
      dest = line[clamp(rows[row].indexOf(at) + dx, 0, line.length - 1)]
      if (!dx && !dy) dest = line[event.key === 'Home' ? 0 : line.length - 1]
    }
    if (dest) {
      locate(dest)
      focus(frameTarget(dest))
    }
  }

  function down(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    skipClick.current = false
    if (view.mode === 'index') return
    const target = event.target as HTMLElement
    target.setPointerCapture(event.pointerId)
    drag.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX,
      lastTime: performance.now(), speed: 0, pan: surface.pan, moved: false,
    }
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d) {
      if (event.pointerType === 'touch' || selected) return
      if (pointer.current?.x === event.clientX && pointer.current.y === event.clientY) return
      pointer.current = { x: event.clientX, y: event.clientY }
      const hit = (event.target as HTMLElement).closest<HTMLElement>('.mt-frame')
      const f = book.byId.get(hit?.dataset.mtFrame ?? '')
      highlight(f ? { project: f.project.id, frame: f.image.id } : null)
      return
    }
    if (d.id !== event.pointerId) return
    const dx = event.clientX - d.x
    const dy = event.clientY - d.y
    if (!d.moved) {
      if (Math.abs(dx) < 7 || Math.abs(dy) > Math.abs(dx)) return
      skipClick.current = d.moved = true
      event.currentTarget.dataset.dragging = 'true'
      surface.accent = null
      setAccent(null)
      d.pan = surface.pan
    }
    const now = performance.now()
    const dt = now - d.lastTime
    d.speed = mix(d.speed, (event.clientX - d.lastX) / Math.max(dt, 8), dt > 64 ? 1 : 0.55)
    d.lastTime = now
    d.lastX = event.clientX
    if (selected) {
      surface.preview(nearby(selected, dx < 0 ? 1 : -1), clamp(Math.abs(dx) / Math.min(surface.size.width * 0.86, 540), 0, 0.94))
    } else {
      surface.scrub(d.pan - dx / surface.bounds().stride)
    }
  }

  function release(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const d = drag.current
    if (!d || d.id !== event.pointerId) return
    drag.current = null
    delete event.currentTarget.dataset.dragging
    if (!d.moved) return
    const dx = event.clientX - d.x
    const speed = performance.now() - d.lastTime > 85 ? 0 : d.speed
    if (selected) {
      if (!cancelled && (Math.abs(dx) > 42 || Math.abs(speed) > 0.55)) turn(nearby(selected, dx < 0 ? 1 : -1))
      else surface.to('promote')
    } else if (!cancelled && !surface.reduced) {
      const coast = clamp(speed * 155 / surface.bounds().stride, -1.6, 1.6)
      surface.to('slide', surface.pan - coast)
    }
  }

  function panBy(delta: number) {
    surface.accent = null
    setAccent(null)
    surface.to('slide', surface.goal + delta)
  }

  if (empty) return null
  return (
    <section className={'mt-book ' + className} data-mode={view.mode} ref={root} aria-label={title} onKeyDown={keys}>
      <span className="mt-sr" id={help}>
        {selected ? 'Use the arrow keys to browse. Escape goes back.'
          : 'Use the arrow keys to move between photographs. Enter opens a series.'}
      </span>
      <header className="mt-head">
        <h2 className="mt-title" key={selected?.project.id ?? 'collection'}>{selected?.project.title ?? title}</h2>
        {selected ? (
          <button type="button" className="mt-mode" data-mt-back="" onClick={back}>
            <Arrow back />{view.mode === 'viewer' ? 'Series' : 'All series'}
          </button>
        ) : (
          <button type="button" className="mt-mode" data-mt-layout="" onClick={changeContact}>
            <BookIcon open={view.mode === 'index'} />{view.mode === 'index' ? 'Spread' : 'Index'}
          </button>
        )}
      </header>
      <div className="mt-stage" ref={stage}
        onPointerDown={down} onPointerMove={move}
        onPointerUp={event => release(event)}
        onPointerCancel={event => release(event, true)}
        onLostPointerCapture={event => release(event, true)}
        onPointerLeave={() => {
          pointer.current = null
          highlight(null)
        }}
        onClickCapture={event => {
          if (skipClick.current && event.detail !== 0) {
            event.preventDefault()
            event.stopPropagation()
          }
        }}>
        {book.frames.map(f => {
          const image = f.image
          const active = selected === f
          const hidden = !!selected && (selected.project !== f.project || (view.mode === 'viewer' && !active))
          const width = Math.min(image.width, active ? 1680 : 780)
          const [x, y] = image.focus ?? [0.5, 0.5]
          const operation = !selected ? 'Open ' + f.project.title
            : !active ? 'Show photograph' : view.mode === 'series' ? 'View full photograph' : 'Return to series'
          return (
            <button type="button" className="mt-frame" key={image.id} data-mt-frame={image.id}
              data-leaf={f.col % 2 ? 'right' : 'left'} data-main={active || undefined}
              aria-label={operation + ', ' + image.caption} aria-describedby={help}
              aria-hidden={hidden || undefined} aria-current={active || undefined}
              tabIndex={hidden || (!selected && image.id !== currentStop) ? -1 : 0}
              style={{ width, height: width / aspect(image) }}
              onClick={() => activate(f)}
              onFocus={event => {
                if (!selected && !restoring.current && event.currentTarget.matches(':focus-visible')) locate(f)
              }}
              onBlur={() => { if (!selected && !restoring.current) highlight(null) }}>
              <img src={image.src} alt={image.alt} width={image.width} height={image.height}
                draggable={false} decoding="async" style={{ transformOrigin: (x * 100) + '% ' + (y * 100) + '%' }} />
              <span className="mt-ink" aria-hidden="true" />
            </button>
          )
        })}
      </div>
      <footer className="mt-foot">
        {selected ? (
          <>
            <div className="mt-caption" aria-live="polite" aria-atomic="true">
              <strong>{selected.image.caption}</strong>
              <span>
                <a href={selected.image.source} target="_blank" rel="noopener noreferrer">{selected.image.photographer}</a>
                <a href={selected.image.license.url} target="_blank" rel="noopener noreferrer">{selected.image.license.name}</a>
              </span>
            </div>
            <div className="mt-actions">
              {action}
              <button type="button" className="mt-zoom" data-mt-zoom=""
                aria-label={view.mode === 'viewer' ? 'Show series' : 'View full photograph'}
                onClick={() => activate(selected)}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" width="23" height="23">
                  <path stroke="currentColor" strokeWidth="2"
                    d={view.mode === 'viewer' ? 'M9 2v7H2m20 0h-7V2M2 15h7v7m6 0v-7h7'
                      : 'M9 2H2v7m20 0V2h-7M2 15v7h7m6 0h7v-7'} />
                </svg>
              </button>
              <div className="mt-pages">
                <button type="button" className="mt-prev" aria-label="Previous photograph"
                  disabled={selected.project.images.length < 2}
                  onClick={() => turn(nearby(selected, -1), false)}><Arrow back /></button>
                <span>{selected.index + 1} / {selected.project.images.length}</span>
                <button type="button" className="mt-next" aria-label="Next photograph"
                  disabled={selected.project.images.length < 2}
                  onClick={() => turn(nearby(selected, 1), false)}><Arrow /></button>
              </div>
            </div>
          </>
        ) : (
          <>
            <nav className="mt-projects" aria-label="Photographic series">
              {book.series.map(project => (
                <button key={project.id} type="button" data-mt-project={project.id}
                  ref={node => {
                    if (node) projectButtons.current.set(project.id, node)
                    else projectButtons.current.delete(project.id)
                  }}
                  data-marked={accent?.project === project.id || undefined}
                  onPointerEnter={event => { if (event.pointerType !== 'touch') highlight({ project: project.id }) }}
                  onPointerLeave={() => highlight(null)}
                  onFocus={event => {
                    if (event.currentTarget.matches(':focus-visible')) highlight({ project: project.id })
                  }}
                  onBlur={() => highlight(null)}
                  onClick={() => {
                    const first = book.byId.get(project.images[0].id)!
                    const chosen = view.mode === 'index' ? first
                      : book.frames.filter(f => f.project === project).reduce((a, b) =>
                        Math.abs(b.col + 0.5 - surface.pan) < Math.abs(a.col + 0.5 - surface.pan) ? b : a)
                    activate(chosen, { type: 'project', id: project.id })
                  }}>
                  {project.title}
                </button>
              ))}
            </nav>
            {view.mode === 'spread' ? (
              <div className="mt-rail">
                <button type="button" className="mt-prev" aria-label="Pan left" onClick={() => panBy(-1)}><Arrow back /></button>
                <input type="range" className="mt-travel" aria-label="Pan the spread" step="any"
                  onChange={event => surface.scrub(event.currentTarget.valueAsNumber)} />
                <button type="button" className="mt-next" aria-label="Pan right" onClick={() => panBy(1)}><Arrow /></button>
              </div>
            ) : <span className="mt-count">{book.frames.length} photographs</span>}
          </>
        )}
      </footer>
    </section>
  )
}
