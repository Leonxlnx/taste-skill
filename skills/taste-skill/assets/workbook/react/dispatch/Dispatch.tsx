'use client'

import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react'
import './dispatch.css'

export type DispatchWorker = {
  id: string
  name: string
  /** Whole seconds between successful check-ins, from 2 to 60. */
  intervalSeconds: number
  /** Delay allowed after a scheduled check-in, from 1 to 60 whole seconds. */
  graceSeconds: number
  /** Offset of the first due time from the beginning of the demo. */
  firstDueInSeconds?: number
}

export type DispatchEvent = {
  type: 'worker-stopped' | 'heartbeat-missed' | 'incident-opened' | 'worker-restarted' | 'incident-resolved'
  workerId: string
  atMs: number
  expectedAtMs: number
  deadlineMs: number
}

export type DispatchProps = {
  workers?: readonly DispatchWorker[]
  initialWorkerId?: string
  /** The demo runs on its own pausable clock. The label shows UTC. */
  startAtMs?: number
  initiallyPaused?: boolean
  className?: string
  onWorkerChange?: (workerId: string) => void
  onGraceChange?: (workerId: string, seconds: number) => void
  onEvent?: (event: DispatchEvent) => void
}

export const dispatchWorkers = [
  { id: 'events', name: 'Event ingest', intervalSeconds: 3, graceSeconds: 1, firstDueInSeconds: 1 },
  { id: 'inventory', name: 'Inventory', intervalSeconds: 6, graceSeconds: 3, firstDueInSeconds: 4 },
  { id: 'payments', name: 'Payments', intervalSeconds: 4, graceSeconds: 2, firstDueInSeconds: 2 },
  { id: 'search', name: 'Search index', intervalSeconds: 5, graceSeconds: 2, firstDueInSeconds: 1 },
  { id: 'email', name: 'Mail queue', intervalSeconds: 3, graceSeconds: 1, firstDueInSeconds: 2 },
] as const satisfies readonly DispatchWorker[]

type Interruption = {
  due: number
  deadline: number
  restored?: number
}
type Track = {
  worker: DispatchWorker
  period: number
  allowance: number
  origin: number
  interruptions: Interruption[]
}
type Phase = 'healthy' | 'stopped' | 'waiting' | 'incident' | 'recovered'
type Beat = {
  time: number
  kind: 'Received' | 'Expected' | 'Missed' | 'Restarted'
}
type Inspection = Beat & { row: number }
type Engine = {
  tracks: Track[]
  now: number
  selected: number
  paused: boolean
  reduced: boolean
  inspect?: Inspection
  hover?: { row: number, x: number }
}
type Plot = {
  width: number
  height: number
  scale: number
  axis: number
  lane: number
  cursor: number
  pixelsPerMs: number
}

const startTime = Date.UTC(2026, 3, 10, 14, 6, 28)
const ink = '#151d35'
const blue = '#2856fa'
const failure = '#ce304d'
const late = '#a25b0b'
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n))
const seconds = (value: number, minimum: number) => Number.isFinite(value)
  ? clamp(Math.round(value), minimum, 60) : minimum
const lastGap = (track: Track) => track.interruptions.at(-1)
const activeGap = (track: Track) => {
  const gap = lastGap(track)
  return gap?.restored == null ? gap : undefined
}
const timeLabel = (t: number) => new Date(Math.floor(t)).toISOString().slice(11, 19)
const remaining = (duration: number) => (Math.max(0, Math.ceil(duration / 100)) / 10).toFixed(1) + 's'

function createTrack(worker: DispatchWorker, start: number): Track {
  const period = seconds(worker.intervalSeconds, 2) * 1000
  const offset = worker.firstDueInSeconds ?? period / 1000
  return {
    worker,
    period,
    allowance: seconds(worker.graceSeconds, 1) * 1000,
    origin: start + (Number.isFinite(offset) ? clamp(Math.round(offset * 1000), 1, period) : period),
    interruptions: [],
  }
}

function phaseAt(track: Track, now: number): Phase {
  const gap = lastGap(track)
  if (!gap) return 'healthy'
  if (gap.restored != null) return now - gap.restored < 4500 ? 'recovered' : 'healthy'
  if (now >= gap.deadline) return 'incident'
  return now >= gap.due ? 'waiting' : 'stopped'
}

function nextBeat(track: Track, now: number) {
  const origin = lastGap(track)?.restored ?? track.origin
  return origin + (Math.floor((now - origin) / track.period) + 1) * track.period
}

function asEvent(track: Track, gap: Interruption, type: DispatchEvent['type'], atMs: number): DispatchEvent {
  return { type, workerId: track.worker.id, atMs, expectedAtMs: gap.due, deadlineMs: gap.deadline }
}

// Each restart emits one immediate check-in and anchors a new regular schedule.
// The old schedule is retained to keep historical misses in their original positions.
function samples(track: Track, from: number, to: number, now: number) {
  const beats: Beat[] = []
  let origin = track.origin
  let first = -Infinity
  const run = (until: number, absentFrom: number) => {
    let time = origin + Math.ceil((Math.max(first, from) - origin) / track.period) * track.period
    for (; time < until && time <= to; time += track.period) {
      const kind = time > now ? 'Expected' : time >= absentFrom ? 'Missed' : time === first ? 'Restarted' : 'Received'
      beats.push({ time, kind })
    }
  }
  for (const gap of track.interruptions) {
    run(gap.restored ?? Infinity, gap.due)
    if (gap.restored == null) return beats
    first = origin = gap.restored
  }
  run(Infinity, Infinity)
  return beats
}

function advance(engine: Engine, delta: number, emit?: DispatchProps['onEvent']) {
  const before = engine.now
  engine.now += delta
  const events: DispatchEvent[] = []
  for (const track of engine.tracks) {
    const gap = activeGap(track)
    if (gap) {
      if (before < gap.due && engine.now >= gap.due) {
        events.push(asEvent(track, gap, 'heartbeat-missed', gap.due))
      }
      if (before < gap.deadline && engine.now >= gap.deadline) {
        events.push(asEvent(track, gap, 'incident-opened', gap.deadline))
      }
    }
    // Keep at least one full chart of history, even on a very wide display.
    while (track.interruptions.length > 1 && (track.interruptions[0].restored ?? Infinity) < engine.now - 600000) {
      track.origin = track.interruptions.shift()!.restored!
    }
  }
  if (emit) events.sort((a, b) => a.atMs - b.atMs).forEach(event => emit(event))
  return events.length > 0
}

function layout(width: number, height: number, axis: number, tracks: Track[]): Plot {
  const longest = Math.max(...tracks.map(track => track.period))
  const pixelsPerMs = Math.min(0.042, width / Math.max(13000, longest * 1.65), 0.011 + width / 38000)
  return {
    width, height, axis,
    scale: clamp(window.devicePixelRatio || 1, 1, 3),
    lane: (height - axis) / tracks.length,
    cursor: Math.round(width * (width < 380 ? 0.69 : 0.735)),
    pixelsPerMs,
  }
}

function visibleSamples(track: Track, plot: Plot, now: number) {
  const margin = 68
  return samples(
    track, now - (plot.cursor + margin) / plot.pixelsPerMs,
    now + (plot.width - plot.cursor + margin) / plot.pixelsPerMs, now,
  )
}

const xAt = (time: number, now: number, plot: Plot) => plot.cursor + (time - now) * plot.pixelsPerMs
const hitRadius = (track: Track, plot: Plot) => clamp(track.period * plot.pixelsPerMs * 0.26, 13, 30)

function nearestBeat(engine: Engine, plot: Plot, row: number, x: number): Inspection | undefined {
  const track = engine.tracks[row]
  let nearest: Beat | undefined
  let distance = hitRadius(track, plot)
  for (const beat of visibleSamples(track, plot, engine.now)) {
    const at = xAt(beat.time, engine.now, plot)
    const d = Math.abs(x - at)
    if (at >= 0 && at <= plot.width && d <= distance) {
      nearest = beat
      distance = d
    }
  }
  return nearest && { ...nearest, row }
}

type Pen = CanvasRenderingContext2D

function rounded(ctx: Pen, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}

function line(ctx: Pen, x1: number, y1: number, x2: number, y2: number) {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

function drawGrid(ctx: Pen, plot: Plot, now: number) {
  const { width, cursor, height, axis, pixelsPerMs } = plot
  const every = [5, 10, 15, 30, 60, 120, 300].find(s => s * 1000 * pixelsPerMs >= 100) ?? 600
  const step = Math.max(1, every / 5)
  const first = Math.ceil((now - cursor / pixelsPerMs) / 1000 / step) * step
  ctx.font = '500 14px Instrument, "Instrument Sans", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let second = first; ; second += step) {
    const x = xAt(second * 1000, now, plot)
    if (x > width + 1) break
    const major = second % every === 0
    ctx.fillStyle = major ? '#e5e9f2' : '#f1f3f8'
    ctx.fillRect(x - 0.5, axis, 1, height - axis)
    ctx.fillStyle = major ? '#aab4ca' : '#d5dbe8'
    ctx.fillRect(x - 0.5, axis - (major ? 10 : 5), 1, major ? 10 : 5)
    if (!major) continue
    const distance = Math.min(x - 26, width - x - 26, Math.abs(x - cursor) - 74)
    if (distance <= 0) continue
    ctx.globalAlpha = Math.min(1, distance / 15)
    ctx.fillStyle = '#627087'
    ctx.fillText(timeLabel(second * 1000), x, axis / 2 - 4)
    ctx.globalAlpha = 1
  }
}

// A pulse is one check-in. The ribbed shape identifies an event, not CPU usage.
const contour = [0.085, 0.17, 0.32, 0.39, 0.28, 0.43, 0.74, 1, 0.78, 0.53, 0.35, 0.23, 0.34, 0.23, 0.12, 0.065]

function drawPulse(
  ctx: Pen, beat: Beat, x: number, y: number, period: number, height: number,
  now: number, selected: boolean, emphasis: number, reduced: boolean,
) {
  const future = beat.kind === 'Expected'
  const age = now - beat.time
  const gap = clamp(period / 23, 2.1, 6.4)
  const half = clamp(Math.floor(period * 0.38 / gap), 3, 8)
  const weight = gap * 0.645
  const h = Math.min(height * 0.71, 82)
  const arriving = !future && age < 450 && !reduced
  const t = arriving ? age / 450 : 1
  const scale = arriving ? 1 - 0.6 * Math.exp(-5.3 * t) * Math.cos(7.5 * t) : 1
  if (beat.kind === 'Missed') {
    ctx.fillStyle = '#fff'
    ctx.strokeStyle = failure
    ctx.lineWidth = 1.75
    ctx.setLineDash([3, 4])
    line(ctx, x, y - h * 0.4, x, y + h * 0.4)
    ctx.setLineDash([])
    ctx.beginPath()
    ctx.arc(x, y, 9, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    line(ctx, x - 3, y - 3, x + 3, y + 3)
    line(ctx, x + 3, y - 3, x - 3, y + 3)
    return
  }
  ctx.fillStyle = future ? '#b9c3d6' : selected ? blue : '#5279f3'
  if (emphasis > 0) ctx.fillStyle = future ? '#7886a3' : '#1638ca'
  for (let i = -half; i <= half; i++) {
    const index = i < 0 ? Math.round((i / half + 1) * 7) : 7 + Math.round(i / half * 8)
    const strength = contour[index]
    const bar = Math.max(weight, h * strength * scale * (1 + 0.11 * emphasis))
    ctx.globalAlpha = future ? 0.36 + strength * 0.5 : 0.68 + strength * 0.32
    rounded(ctx, x + gap * i - weight / 2, y - bar / 2, weight, bar, weight / 2)
  }
  ctx.globalAlpha = 1
  if (arriving) {
    ctx.lineWidth = 1.5
    ctx.strokeStyle = 'rgba(40,86,250,' + (1 - t) * 0.45 + ')'
    ctx.beginPath()
    ctx.arc(x, y, (0.18 + Math.sqrt(t) * 0.4) * h, 0, Math.PI * 2)
    ctx.stroke()
  }
}

function drawGap(ctx: Pen, plot: Plot, gap: Interruption, now: number, top: number) {
  const { lane, width } = plot
  if (gap.restored != null && gap.restored <= gap.due) return
  const begin = xAt(gap.due, now, plot)
  const alert = xAt(gap.deadline, now, plot)
  const end = xAt(gap.restored ?? Math.max(gap.deadline, now), now, plot)
  if (end < 0 || begin > width) return
  const start = Math.max(0, begin)
  const finish = Math.min(end, width)
  const active = gap.restored == null
  const opened = (gap.restored ?? now) >= gap.deadline
  ctx.save()
  ctx.beginPath()
  ctx.rect(start, top + 1, finish - start, lane - 2)
  ctx.clip()
  ctx.fillStyle = opened ? '#fa405615' : '#ea940d12'
  ctx.fillRect(start, top, finish - start, lane)
  ctx.strokeStyle = opened ? '#dc32431c' : '#b56c0a23'
  ctx.lineWidth = 1
  const hatchStart = start - lane + (begin - start) % 8
  for (let x = hatchStart; x < finish; x += 8) line(ctx, x, top + lane, x + lane, top)
  ctx.restore()
  ctx.strokeStyle = opened ? failure : late
  ctx.lineWidth = 1.5
  if (active || opened) {
    ctx.setLineDash([4, 4])
    line(ctx, alert, top + 1, alert, top + lane - 1)
    ctx.setLineDash([])
  }
  if (active && alert > 24 && alert < width - 24 && lane > 72 && Math.abs(alert - plot.cursor) > 24) {
    ctx.fillStyle = opened ? failure : late
    rounded(ctx, alert - 21, top + 4, 42, 21, 6)
    ctx.font = '600 13px Instrument, "Instrument Sans", sans-serif'
    ctx.fillStyle = 'white'
    ctx.fillText('Alert', alert, top + 15)
  }
}

function drawCursor(ctx: Pen, plot: Plot, now: number) {
  const { cursor, height, axis } = plot
  ctx.fillStyle = '#ffffffce'
  ctx.fillRect(cursor - 1.5, axis - 7, 3, height - axis + 7)
  ctx.fillStyle = ink
  ctx.fillRect(cursor - 0.75, axis - 8, 1.5, height - axis + 8)
  const y = axis / 2 - 4
  rounded(ctx, cursor - 43, y - 15, 86, 30, 8)
  ctx.beginPath()
  ctx.moveTo(cursor - 5, y + 14)
  ctx.lineTo(cursor, y + 20)
  ctx.lineTo(cursor + 5, y + 14)
  ctx.fill()
  ctx.font = '600 15px Instrument, "Instrument Sans", sans-serif'
  ctx.fillStyle = '#fff'
  ctx.fillText(timeLabel(now), cursor, y + 1)
}

function paint(ctx: Pen, plot: Plot, engine: Engine) {
  const { now, tracks, selected } = engine
  const { width, height, axis, lane, scale } = plot
  const hover = engine.hover
  const inspection = engine.inspect ?? (hover && nearestBeat(engine, plot, hover.row, hover.x))
  const emphasis = hover && inspection && !engine.inspect && !engine.reduced
    ? clamp((hitRadius(tracks[inspection.row], plot) - Math.abs(hover.x - xAt(inspection.time, now, plot))) / 8, 0, 1)
    : 1
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.clearRect(0, 0, width, height)
  ctx.lineWidth = 1
  drawGrid(ctx, plot, now)
  tracks.forEach((track, row) => {
    const top = axis + row * lane
    const y = top + lane / 2
    const period = track.period * plot.pixelsPerMs
    for (const gap of track.interruptions) drawGap(ctx, plot, gap, now, top)
    ctx.fillStyle = '#c9d1e1'
    const spacing = clamp(period / 23, 4.5, 6.4)
    for (let x = xAt(track.origin, now, plot) % spacing; x < width; x += spacing) {
      rounded(ctx, x - 1, y - 1, 2, 2, 1)
    }
    for (const beat of visibleSamples(track, plot, now)) {
      const x = xAt(beat.time, now, plot)
      const inspecting = inspection?.row === row && inspection.time === beat.time
      drawPulse(ctx, beat, x, y, period, lane, now, row === selected, inspecting ? emphasis : 0, engine.reduced)
    }
  })
  const fade = ctx.createLinearGradient(0, 0, width, 0)
  const stop = Math.min(0.06, 28 / width)
  fade.addColorStop(0, 'transparent')
  fade.addColorStop(stop, '#fff')
  fade.addColorStop(1 - stop, '#fff')
  fade.addColorStop(1, 'transparent')
  ctx.globalCompositeOperation = 'destination-in'
  ctx.fillStyle = fade
  ctx.fillRect(0, axis, width, height - axis)
  ctx.globalCompositeOperation = 'source-over'
  drawCursor(ctx, plot, now)
  if (inspection) {
    const x = xAt(inspection.time, now, plot)
    const y = axis + inspection.row * lane + 4 * (1 - emphasis)
    const text = inspection.kind + '  ' + timeLabel(inspection.time)
    ctx.font = '600 14px Instrument, "Instrument Sans", sans-serif'
    const bubble = Math.min(width - 2, Math.ceil(ctx.measureText(text).width) + 22)
    const left = clamp(x - bubble / 2, 1, width - bubble - 1)
    ctx.globalAlpha = emphasis
    ctx.fillStyle = inspection.kind === 'Missed' ? failure : ink
    rounded(ctx, left, y - 12, bubble, 29, 8)
    ctx.fillStyle = '#fff'
    ctx.fillText(text, left + bubble / 2, y + 3, bubble - 12)
    ctx.globalAlpha = 1
  }
}

function Signal() {
  return (
    <svg aria-hidden="true" viewBox="0 0 26 24" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round">
      <path d="M3 10v4m5-9v14m5-17v20m5-15v10m5-7v4" />
    </svg>
  )
}

function Legend() {
  return (
    <div className="dsw-legend" aria-hidden="true">
      <span><Signal />Received</span><span><Signal />Expected</span>
    </div>
  )
}

function clockProgress(track: Track, now: number) {
  const gap = activeGap(track)
  return gap && now >= gap.due
    ? clamp((now - gap.due) / track.allowance, 0, 1)
    : 1 - ((gap?.due ?? nextBeat(track, now)) - now) / track.period
}

function ClockIcon({ amount, phase }: { amount: number, phase: Phase }) {
  return (
    <svg className="dsw-clock" viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
      <circle cx="15" cy="15" r="12" opacity=".17" />
      <circle cx="15" cy="15" r="12" strokeLinecap="round" strokeDasharray="100" pathLength="100"
        strokeDashoffset={100 * (1 - amount)} transform="rotate(-90 15 15)" />
      {phase === 'incident' || phase === 'waiting'
        ? <path d="M15 10v5.3m0 4.2v.1" strokeLinecap="round" />
        : phase === 'stopped'
          ? <rect x="11.5" y="11.5" width="7" height="7" rx="1.5" fill="currentColor" stroke="none" />
          : <circle cx="15" cy="15" r="4" fill="currentColor" stroke="none" />}
    </svg>
  )
}

function summary(phases: Phase[]) {
  const count = (phase: Phase) => phases.filter(item => item === phase).length
  const plural = (n: number, text: string) => n + ' ' + text + (n === 1 ? '' : 's')
  if (count('incident')) return plural(count('incident'), 'open incident')
  if (count('waiting')) return plural(count('waiting'), 'late heartbeat')
  if (count('stopped')) return plural(count('stopped'), 'stopped worker')
  return plural(phases.length, 'healthy worker')
}

function status(track: Track, now: number, phase: Phase) {
  const name = track.worker.name
  const gap = lastGap(track)
  if (gap && phase === 'incident') {
    return { title: name + ' missed a heartbeat', detail: 'Due at ' + timeLabel(gap.due) + ' · Incident opened at ' + timeLabel(gap.deadline) }
  }
  if (gap && phase === 'waiting') {
    return { title: name + ' is late', detail: 'Incident opens in ' + remaining(gap.deadline - now) }
  }
  if (gap && phase === 'stopped') {
    return { title: name + ' stopped', detail: 'Heartbeat due in ' + remaining(gap.due - now) }
  }
  if (gap?.restored != null && phase === 'recovered') {
    const closed = gap.restored >= gap.deadline
    return {
      title: name + (closed ? ' recovered' : ' restarted'),
      detail: (closed ? 'Incident resolved at ' : 'Heartbeat received at ') + timeLabel(gap.restored),
    }
  }
  return { title: name, detail: 'Next heartbeat in ' + remaining(nextBeat(track, now) - now) }
}

function snapshot(engine: Engine) {
  const { tracks, selected, now, paused, inspect } = engine
  const phases = tracks.map(track => phaseAt(track, now))
  const selectedTrack = tracks[selected]
  return {
    selected, paused, phases, inspect,
    progress: tracks.map(track => clockProgress(track, now)),
    title: summary(phases),
    detail: status(selectedTrack, now, phases[selected]),
    allowance: selectedTrack.allowance / 1000,
    stopped: !!activeGap(selectedTrack),
  }
}

export function Dispatch({
  workers = dispatchWorkers, startAtMs = startTime, initialWorkerId = 'payments', ...props
}: DispatchProps) {
  if (workers.length === 0) return null
  const origin = Number.isFinite(startAtMs) && Math.abs(startAtMs) < 8e15 ? Math.floor(startAtMs) : startTime
  return <DispatchSession key={JSON.stringify([workers, origin, initialWorkerId])}
    workers={workers} startAtMs={origin} initialWorkerId={initialWorkerId} {...props} />
}

function DispatchSession({
  workers, startAtMs, initialWorkerId, initiallyPaused = false, onWorkerChange, onGraceChange, onEvent, className,
}: DispatchProps & { workers: readonly DispatchWorker[], startAtMs: number }) {
  const session = useRef<Engine | null>(null)
  if (!session.current) session.current = {
    tracks: workers.map(worker => createTrack(worker, startAtMs)),
    now: startAtMs,
    selected: Math.max(0, workers.findIndex(worker => worker.id === initialWorkerId)),
    paused: initiallyPaused,
    reduced: false,
  }
  const engine = session.current
  const [view, setView] = useState(() => snapshot(engine))
  const canvas = useRef<HTMLCanvasElement>(null)
  const axis = useRef<HTMLDivElement>(null)
  const plot = useRef<Plot | undefined>(undefined)
  const redraw = useRef<() => void>(() => {})
  const callback = useRef(onEvent)
  const helpId = useId()
  const titleId = useId()
  useLayoutEffect(() => { callback.current = onEvent }, [onEvent])

  useLayoutEffect(() => {
    const el = canvas.current
    const ruler = axis.current
    const ctx = el?.getContext('2d')
    if (!el || !ruler || !ctx) return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = typeof IntersectionObserver === 'undefined'
    let frame = 0
    let timer = 0
    let stamp = performance.now()
    let disposed = false
    engine.reduced = media.matches
    if (engine.reduced) {
      engine.paused = true
      setView(snapshot(engine))
    }
    const draw = () => {
      if (plot.current && !disposed) paint(ctx, plot.current, engine)
    }
    const cancel = () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      frame = timer = 0
    }
    const step = () => {
      frame = timer = 0
      if (disposed || !visible || document.hidden || engine.paused) return
      const current = performance.now()
      const before = Math.floor(engine.now / 100)
      const transitioned = advance(engine, Math.max(0, current - stamp), callback.current)
      stamp = current
      if (transitioned || Math.floor(engine.now / 100) !== before) setView(snapshot(engine))
      draw()
      schedule()
    }
    function schedule() {
      if (frame || timer || disposed || !visible || document.hidden || engine.paused) return
      if (engine.reduced) timer = window.setTimeout(step, 250)
      else frame = window.requestAnimationFrame(step)
    }
    const restart = () => {
      cancel()
      stamp = performance.now()
      if (!document.hidden) draw()
      schedule()
    }
    const motionChange = () => {
      engine.reduced = media.matches
      if (engine.reduced) engine.paused = true
      setView(snapshot(engine))
      restart()
    }
    const measure = () => {
      const { width, height } = el.getBoundingClientRect()
      if (!width || !height) return
      const next = layout(width, height, ruler.getBoundingClientRect().height, engine.tracks)
      plot.current = next
      el.width = Math.round(width * next.scale)
      el.height = Math.round(height * next.scale)
      draw()
    }
    const resize = new ResizeObserver(measure)
    const observer = typeof IntersectionObserver === 'undefined' ? undefined : new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting
      restart()
    })
    redraw.current = () => {
      if (engine.paused || (!frame && !timer)) restart()
      else draw()
    }
    measure()
    resize.observe(el)
    resize.observe(ruler)
    observer?.observe(el)
    document.addEventListener('visibilitychange', restart)
    media.addEventListener('change', motionChange)
    window.addEventListener('resize', measure)
    void document.fonts?.ready.then(draw)
    restart()
    return () => {
      disposed = true
      cancel()
      resize.disconnect()
      observer?.disconnect()
      document.removeEventListener('visibilitychange', restart)
      media.removeEventListener('change', motionChange)
      window.removeEventListener('resize', measure)
      redraw.current = () => {}
    }
  }, [engine])

  function refresh() {
    setView(snapshot(engine))
    redraw.current()
  }

  function selectWorker(row: number) {
    if (row === engine.selected) return
    engine.selected = row
    engine.inspect = undefined
    onWorkerChange?.(workers[row].id)
  }

  function playPause() {
    engine.paused = !engine.paused
    engine.inspect = engine.hover = undefined
    refresh()
  }

  function toggle() {
    const track = engine.tracks[engine.selected]
    const gap = activeGap(track)
    const now = Math.floor(engine.now)
    if (!gap) {
      const due = nextBeat(track, now)
      const stop = { due, deadline: due + track.allowance }
      track.interruptions.push(stop)
      onEvent?.(asEvent(track, stop, 'worker-stopped', now))
    } else {
      gap.restored = now
      onEvent?.(asEvent(track, gap, 'worker-restarted', now))
      if (now >= gap.deadline) onEvent?.(asEvent(track, gap, 'incident-resolved', now))
    }
    engine.paused = false
    engine.inspect = engine.hover = undefined
    refresh()
  }

  function setAllowance(seconds: number) {
    const track = engine.tracks[engine.selected]
    if (activeGap(track)) return
    track.allowance = seconds * 1000
    onGraceChange?.(track.worker.id, seconds)
    refresh()
  }

  function hoverAt(event: PointerEvent<HTMLButtonElement>, row: number) {
    if (event.pointerType === 'touch' || !canvas.current) return
    const x = event.clientX - canvas.current.getBoundingClientRect().left
    engine.hover = x < 0 ? undefined : { row, x }
    if (engine.paused || engine.reduced) redraw.current()
  }

  function activate(event: MouseEvent<HTMLButtonElement>, row: number) {
    const bounds = canvas.current?.getBoundingClientRect()
    const x = bounds ? event.clientX - bounds.left : -1
    const wasSelected = row === engine.selected
    selectWorker(row)
    if (wasSelected && plot.current && event.detail > 0 && x > 0) {
      const beat = nearestBeat(engine, plot.current, row, x)
      if (beat) {
        engine.paused = true
        engine.inspect = beat
      } else engine.inspect = undefined
    } else engine.inspect = undefined
    refresh()
  }

  function keyboard(event: KeyboardEvent<HTMLButtonElement>, row: number) {
    const p = plot.current
    if (event.key === 'Escape' && engine.inspect) {
      engine.inspect = engine.hover = undefined
      refresh()
      return
    }
    if (!p || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
    event.preventDefault()
    selectWorker(row)
    const previous = event.key === 'ArrowLeft'
    const beats = visibleSamples(engine.tracks[row], p, engine.now).filter(beat => {
      const at = xAt(beat.time, engine.now, p)
      return at > 0 && at < p.width
    })
    const anchor = engine.inspect?.time ?? engine.now
    const beat = previous ? beats.reverse().find(item => item.time < anchor) : beats.find(item => item.time > anchor)
    if (beat) {
      engine.paused = true
      engine.inspect = { ...beat, row }
    }
    refresh()
  }

  const phase = view.phases[view.selected]
  const alertCount = view.phases.filter(item => item === 'incident').length
  const selectedWorker = workers[view.selected]
  const options = Array.from(new Set([1, 2, 3, 5, seconds(selectedWorker.graceSeconds, 1)])).sort((a, b) => a - b)
  const inspection = view.inspect
  return (
    <section className={['dsw', className].filter(Boolean).join(' ')} aria-labelledby={titleId}
      data-phase={phase} data-paused={view.paused} data-selected={selectedWorker.id}>
      <header className="dsw-head">
        <h2 id={titleId} data-alert={!!alertCount}>{view.title}</h2>
        <Legend />
        <button type="button" className="dsw-play" data-dispatch-play="" onClick={playPause}
          aria-label={view.paused ? 'Play timeline' : 'Pause timeline'}>
          <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            {view.paused ? <path d="M5 3.9Q5 2.3 6.5 3.1L16.3 9Q18 10 16.3 11L6.5 16.9Q5 17.7 5 16.1Z" />
              : <><rect x="4" y="3" width="4.3" height="14" rx="1.4" /><rect x="11.7" y="3" width="4.3" height="14" rx="1.4" /></>}
          </svg>
          <span>{view.paused ? 'Play' : 'Pause'}</span>
        </button>
      </header>
      <p className="dsw-sr" id={helpId}>Select a worker. Use left and right arrows to pause and inspect its heartbeats. Escape clears inspection.</p>
      <div className="dsw-chart">
        <div className="dsw-axis" ref={axis} aria-hidden="true"><Legend /></div>
        <div className="dsw-rail" aria-hidden="true" style={{ transform: 'translateY(' + view.selected * 100 + '%)' }} />
        {workers.map((worker, row) => {
          const itemPhase = view.phases[row]
          const interval = seconds(worker.intervalSeconds, 2)
          const cadence = itemPhase === 'incident' ? 'Incident open' : itemPhase === 'waiting'
            ? 'Heartbeat late' : itemPhase === 'stopped' ? 'Stopped' : 'Every ' + interval + 's'
          return (
            <button type="button" className="dsw-lane" key={worker.id}
              data-dispatch-worker={worker.id} data-state={itemPhase}
              aria-pressed={view.selected === row} aria-describedby={helpId}
              onPointerMove={event => hoverAt(event, row)}
              onPointerLeave={() => { engine.hover = undefined; redraw.current() }}
              onClick={event => activate(event, row)}
              onKeyDown={event => keyboard(event, row)}>
              <span className="dsw-label">
                <ClockIcon amount={view.progress[row]} phase={itemPhase} />
                <span><strong>{worker.name}</strong><span>{cadence}</span></span>
              </span>
            </button>
          )
        })}
        <canvas aria-hidden="true" className="dsw-plot" ref={canvas} />
      </div>
      <footer className="dsw-controller">
        <div className="dsw-readout">
          <div className="dsw-icon" aria-hidden="true">
            {phase === 'incident' || phase === 'waiting'
              ? <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round">
                <circle cx="12" cy="12" r="9" /><path d="M12 7.5v5M12 16v.2" />
              </svg>
              : <Signal />}
          </div>
          <div>
            <strong key={selectedWorker.id + phase}>{view.detail.title}</strong>
            <span>{view.detail.detail}</span>
          </div>
        </div>
        <label className="dsw-allowance">
          <span>Grace period</span>
          <span className="dsw-select">
            <select aria-label="Grace period" disabled={view.stopped} value={view.allowance}
              onChange={event => setAllowance(Number(event.currentTarget.value))}>
              {options.map(value => <option value={value} key={value}>{value}s</option>)}
            </select>
            <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true">
              <path d="m3 5 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </label>
        <button type="button" className="dsw-toggle" data-dispatch-toggle="" onClick={toggle}
          aria-label={(view.stopped ? 'Restart worker ' : 'Stop worker ') + selectedWorker.name}>
          <svg viewBox="0 0 18 18" width="18" height="18" fill="none" aria-hidden="true">
            {view.stopped
              ? <path d="M3 7a6.2 6.2 0 1 1 .8 5m-.9-9V7h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              : <rect x="3.8" y="3.8" width="10.4" height="10.4" rx="2.3" fill="currentColor" />}
          </svg>
          {view.stopped ? 'Restart worker' : 'Stop worker'}
        </button>
      </footer>
      <div className="dsw-sr" role="status" aria-atomic="true">
        {inspection ? workers[inspection.row].name + ', ' + inspection.kind + ' at ' + timeLabel(inspection.time)
          : view.title + '. ' + view.detail.title + '. ' + (phase === 'incident' || phase === 'recovered' ? view.detail.detail : '')}
      </div>
    </section>
  )
}
