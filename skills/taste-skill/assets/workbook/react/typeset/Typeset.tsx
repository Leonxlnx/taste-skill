'use client'

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import './typeset.css'

const INK = '#271cce'
const PAPER = '#efff91'
const EDGE = '#bab6ff'
const STEP_COUNT = 8
const START = 0.5 / STEP_COUNT
const FONT_SIZE = 256
const TAU = Math.PI * 2
const PRESETS = [
  { name: 'Wave', values: [890, 820, 665, 445, 270, 225, 430, 730] },
  { name: 'Pulse', values: [900, 900, 870, 240, 200, 200, 230, 860] },
  { name: 'Rise', values: [200, 300, 400, 500, 600, 700, 800, 900] },
  { name: 'Level', values: [680, 680, 680, 680, 680, 680, 680, 680] },
]
const OFFSETS = { Stagger: 1 / 8, Unison: 0, Reverse: -1 / 8, Alternate: 1 / 2 }
const PHASES = Object.keys(OFFSETS) as (keyof typeof OFFSETS)[]
const DURATIONS = [2, 4, 6, 8] as const

export interface TypesetProps {
  initialText?: string
  /** Eight cyclic samples in the Mona Sans weight range of 200–900. */
  initialWeights?: readonly number[]
  initialPhase?: keyof typeof OFFSETS
  initialDuration?: (typeof DURATIONS)[number]
  className?: string
}

const wrap = (t: number) => t - Math.floor(t)
const clampWeight = (n: number) => Math.round(Math.max(200, Math.min(900, n)))
const sampleTime = (i: number) => (i + 0.5) / STEP_COUNT
const curveY = (weight: number) => 44 + (900 - weight) * (44 / 700)
const cleanText = (s: string) => Array.from(s.trim()).slice(0, 16).join('')

// Periodic, slope-limited cubic interpolation. Edits cannot overshoot either
// neighbouring weight, including on the last segment across the loop boundary.
function makeCurve(values: readonly number[]) {
  const count = values.length
  const slopes = values.map((value, i) => {
    const before = value - values[(i + count - 1) % count]
    const after = values[(i + 1) % count] - value
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  })
  return (time: number) => {
    const u = wrap(time - START) * count
    const i = Math.floor(u) % count
    const j = (i + 1) % count
    const f = u - Math.floor(u)
    const k = 1 - f
    return k * k * ((1 + 2 * f) * values[i] + f * slopes[i])
      + f * f * ((1 + 2 * k) * values[j] - k * slopes[j])
  }
}

type Measure = { left: number, width: number, top: number, bottom: number }
type MetricCache = Map<string, Measure>
type Curve = ReturnType<typeof makeCurve>

function measure(ctx: CanvasRenderingContext2D, cache: MetricCache, ch: string, w: number) {
  const weight = clampWeight(w)
  const key = ch + ':' + weight
  ctx.font = weight + ' ' + FONT_SIZE + 'px InkPress, Arial, sans-serif'
  const known = cache.get(key)
  if (known) return known
  const m = ctx.measureText(ch)
  const metrics = {
    left: m.actualBoundingBoxLeft,
    width: Math.max(m.actualBoundingBoxLeft + m.actualBoundingBoxRight, m.width * 0.16, 1),
    top: m.actualBoundingBoxAscent,
    bottom: m.actualBoundingBoxDescent,
  }
  cache.set(key, metrics)
  return metrics
}

type Scene = { word: string, time: number, curve: Curve, offset: number, unfold: number }

// The front and each preceding exposure have their own physical font weight.
// Opposite edges sample the wave separately so the optical tilt flows across
// the whole row. Fixed ink boxes keep neighbouring letters from jumping.
function paint(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cache: MetricCache,
  scene: Scene,
) {
  const { word, time, curve, offset, unfold } = scene
  ctx.fillStyle = INK
  ctx.fillRect(0, 0, width, height)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.lineJoin = 'round'
  const letters = Array.from(word).map((ch, index) => {
    const ref = measure(ctx, cache, ch, 700)
    return { ch, index, ref, width: /\s/.test(ch) ? FONT_SIZE * 0.22 : ref.width }
  })
  const top = Math.max(...letters.map(g => g.ref.top), FONT_SIZE * 0.22)
  const bottom = Math.max(0, ...letters.map(g => g.ref.bottom))
  const body = top + bottom
  const tracking = body * 0.053
  const total = letters.reduce((sum, g) => sum + g.width + tracking, -tracking)
  const ratio = (total / body) / (width / height) * 0.69
  const lines = Math.min(letters.length, 4, Math.max(1, Math.round(Math.sqrt(ratio) - 0.06)))
  const rowHeight = height / lines
  const edgeStep = Math.min(0.055, Math.abs(offset) * 0.44) * Math.sign(offset)
  const layers = Math.max(5, Math.min(12, Math.round(rowHeight / 40)))

  for (let row = 0; row < lines; row++) {
    const start = Math.round(row * letters.length / lines)
    const end = Math.round((row + 1) * letters.length / lines)
    const glyphs = letters.slice(start, end)
    while (glyphs.length && !glyphs[0].ch.trim()) glyphs.shift()
    while (glyphs.length && !glyphs[glyphs.length - 1].ch.trim()) glyphs.pop()
    if (!glyphs.length) continue
    const rowWidth = glyphs.reduce((sum, g) => sum + g.width + tracking, -tracking)
    const sizeY = Math.min(rowHeight * 0.69 / body, width * 1.7 / rowWidth)
    const sizeX = Math.min(width * 0.974 / rowWidth, sizeY * 1.95)
    const originX = (width - rowWidth * sizeX) / 2
    const centerY = (row + 0.5) * rowHeight
    const amplitude = Math.min(rowHeight * 0.128, body * sizeY * 0.24)
    const thickness = Math.max(1, Math.min(2.4, rowHeight * 0.0036))
    for (let layer = layers; layer >= 0; layer--) {
      const depth = layer / layers * unfold
      let pen = originX
      for (const { ch, index, ref, width: box } of glyphs) {
        const cell = box * sizeX
        const left = pen
        pen += cell + tracking * sizeX
        if (!ch.trim()) continue
        const beat = time + index * offset
        const w = curve(beat - 0.185 * depth)
        const actual = measure(ctx, cache, ch, layer ? Math.round(w / 5) * 5 : w)
        const scaleX = cell / actual.width * (1 - 0.065 * depth)
        const scaleY = sizeY * (1 - 0.045 * depth)
        const drift = Math.sin(TAU * (beat - 0.11 * depth))
        const across = Math.min(cell * 0.084, width * 0.021)
        const x = left + cell * 0.0325 * depth + across * depth * drift
        const swing = amplitude * (2 * depth - 1)
        const y0 = swing * Math.cos(TAU * (beat - START - edgeStep))
        const y1 = swing * Math.cos(TAU * (beat - START + edgeStep))
        const slant = Math.max(-0.49, Math.min(0.49, (y1 - y0) / cell))
        const mid = centerY + (y0 + y1) / 2
        const rise = ref.top - actual.top
        const fall = actual.bottom - ref.bottom
        const base = (top - bottom - rise - fall) * 0.5
        ctx.save()
        ctx.translate(x + actual.width * scaleX / 2, mid)
        ctx.transform(scaleX, slant * scaleX, 0, scaleY, 0, 0)
        const drawX = actual.left - actual.width / 2
        ctx.fillStyle = layer ? INK : PAPER
        ctx.fillText(ch, drawX, base)
        if (layer) {
          ctx.lineWidth = thickness / Math.sqrt(scaleX * scaleY)
          ctx.strokeStyle = EDGE
          ctx.strokeText(ch, drawX, base)
        }
        ctx.restore()
      }
    }
  }
}

type IconName = 'play' | 'pause' | 'edit' | 'save' | 'down' | 'reset' | 'check' | 'close'
const paths: Record<IconName, string> = {
  play: 'M6 3.8 20 12 6 20.2Z',
  pause: 'M5 4H10V20H5ZM14 4H19V20H14Z',
  edit: 'M4 16.4 16.4 4a2.55 2.55 0 0 1 3.6 3.6L7.6 20 3 21l1-4.6ZM14 6.4 17.6 10',
  save: 'M12 3v12M6.5 10 12 15.5 17.5 10M4 15v5h16v-5',
  down: 'M5 9 12 16 19 9',
  reset: 'M4 4v6h6M4 10a8.4 8.4 0 1 1 1.4 7.6',
  check: 'm4 12 5 5L20 6',
  close: 'M5 5 19 19M19 5 5 19',
}

function Icon({ name }: { name: IconName }) {
  const solid = name === 'play' || name === 'pause'
  return <svg className="ts-icon" viewBox="0 0 24 24" fill={solid ? 'currentColor' : 'none'} aria-hidden="true">
    <path d={paths[name]} stroke="currentColor" strokeWidth={solid ? 1 : 1.9} strokeLinejoin="round" strokeLinecap="round" />
  </svg>
}

function Wordmark() {
  return <div className="ts-wordmark">
    <svg viewBox="0 0 62 44" aria-hidden="true">
      {[0, 1, 2, 3, 4].map(i => {
        const x = 16 + i * 7
        return <ellipse key={i} cx={x} cy="22" rx="11.5" ry="17.5"
          fill={INK} stroke="currentColor" strokeWidth={i === 4 ? 6.5 : 2.6}
          transform={'rotate(23 ' + x + ' 22)'} />
      })}
    </svg>
    Overtone
  </div>
}

const symbols: Record<string, string> = {
  Wave: 'M1 12C6 12 5 3 10 3S14 17 20 17 24 8 29 8',
  Pulse: 'M1 16H7V4H21V16H29',
  Rise: 'M1 16 15 4V16L29 4',
  Level: 'M1 10H29',
  Custom: 'M1 12 7 6 13 14 19 3 23 10 29 7',
  Stagger: 'M4 3v7M11 6v7M18 9v7M25 12v6',
  Unison: 'M4 5v10M11 5v10M18 5v10M25 5v10',
  Reverse: 'M4 12v6M11 9v7M18 6v7M25 3v7',
  Alternate: 'M4 3v7M11 10v7M18 3v7M25 10v7',
}

function SymbolIcon({ name }: { name: string }) {
  if (!symbols[name]) return null
  return <svg className="ts-symbol" viewBox="0 0 30 20" fill="none" aria-hidden="true">
    <path d={symbols[name]} stroke="currentColor" strokeWidth={PHASES.some(p => p === name) ? 3.6 : 2.3}
      strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}

type MenuProps = {
  label: string
  value: string
  items: string[]
  choose: (index: number) => void
}

function Menu({ label, value, items, choose }: MenuProps) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const id = useId()
  function focus(index: number) {
    const item = list.current?.children[(index + items.length) % items.length]
    if (item instanceof HTMLElement) item.focus({ preventScroll: true })
  }
  function close() {
    setOpen(false)
    toggle.current?.focus({ preventScroll: true })
  }
  useLayoutEffect(() => {
    if (!open) return
    const selected = list.current?.querySelector<HTMLElement>('[aria-checked=true]')
    ;(selected || list.current?.querySelector('button'))?.focus({ preventScroll: true })
    function dismiss(event: Event) {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss, true)
    return () => document.removeEventListener('pointerdown', dismiss, true)
  }, [open])
  return <div ref={root} className="ts-menu" onBlur={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
  }}>
    <button ref={toggle} type="button" className="ts-choice" aria-label={label + ', ' + value}
      aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined}
      onClick={() => setOpen(o => !o)} onKeyDown={e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault()
          setOpen(true)
        }
      }}>
      <SymbolIcon name={value} />{value}<Icon name="down" />
    </button>
    {open && <div ref={list} id={id} role="menu" className="ts-popup" aria-label={label}>
      {items.map((item, index) => <button type="button" key={item} role="menuitemradio"
        aria-checked={value === item} tabIndex={-1}
        onClick={() => { choose(index); close() }}
        onKeyDown={e => {
          if (e.key === 'ArrowDown') focus(index + 1)
          else if (e.key === 'ArrowUp') focus(index - 1)
          else if (e.key === 'Home') focus(0)
          else if (e.key === 'End') focus(items.length - 1)
          else if (e.key === 'Escape') close()
          else return
          e.preventDefault()
        }}>
        <SymbolIcon name={item} />{item}{value === item && <Icon name="check" />}
      </button>)}
    </div>}
  </div>
}

type Drag =
  | { kind: 'letter', id: number, index: number, y: number, weight: number, scale: number }
  | { kind: 'scrub', id: number, x: number, width: number }
  | { kind: 'stage', id: number, x: number, y: number, width: number, height: number, time: number, weights: number[], shift?: number }

export function Typeset({
  initialText = 'ECHO',
  initialWeights,
  initialPhase = 'Stagger',
  initialDuration = 4,
  className = '',
}: TypesetProps) {
  const defaults = () => PRESETS[0].values.map((fallback, i) => {
    const weight = initialWeights?.[i]
    return weight !== undefined && Number.isFinite(weight) ? clampWeight(weight) : fallback
  })
  const [word, setWord] = useState(() => cleanText(initialText) || 'ECHO')
  const [draft, setDraft] = useState<string | null>(null)
  const [weightDraft, setWeightDraft] = useState<{ index: number, digits: string } | null>(null)
  const [weights, setWeights] = useState(defaults)
  const [phase, setPhase] = useState(initialPhase)
  const [duration, setDuration] = useState(initialDuration)
  const [time, setTime] = useState(START)
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(false)
  const [unfold, setUnfold] = useState(1)
  const [dims, setDims] = useState({ width: 0, height: 0, ratio: 1 })
  const [error, setError] = useState('')
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const score = useRef<HTMLDivElement>(null)
  const editor = useRef<HTMLInputElement>(null)
  const editButton = useRef<HTMLButtonElement>(null)
  const drag = useRef<Drag | null>(null)
  const cache = useRef<MetricCache>(new Map())
  const interacted = useRef(false)
  const introduced = useRef(false)
  const showWord = cleanText(draft ?? word) || word
  const first = Array.from(showWord)[0]
  const curve = useMemo(() => makeCurve(weights), [weights])
  const path = useMemo(() => Array.from({ length: 193 }, (_, i) =>
    (i ? 'L' : 'M') + (i * 100 / 192).toFixed(3) + ',' + curveY(curve(i / 192)).toFixed(3)
  ).join(''), [curve])
  const value = Math.round(curve(time))
  const nearest = Math.floor(wrap(time) * STEP_COUNT) % STEP_COUNT
  const shape = PRESETS.find(p => p.values.every((v, i) => v === weights[i]))?.name || 'Custom'

  useEffect(() => {
    const target = stage.current!
    let active = true
    let nearby = !('IntersectionObserver' in window)
    function visibility() { setVisible(nearby && !document.hidden) }
    const observer = nearby ? null : new IntersectionObserver(entries => {
      nearby = entries[0].isIntersecting
      visibility()
    })
    function resize() {
      const bounds = target.getBoundingClientRect()
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      setDims({ width: Math.round(bounds.width), height: Math.round(bounds.height), ratio })
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(target)
    observer?.observe(target)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('resize', resize)
    visibility()
    resize()
    const finish = () => {
      if (!active) return
      cache.current.clear()
      setReady(true)
    }
    document.fonts.load('700 256px InkPress').then(finish, finish)
    return () => {
      active = false
      observer?.disconnect()
      resizeObserver.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('resize', resize)
    }
  }, [])

  useLayoutEffect(() => {
    if (!visible || !ready || introduced.current || interacted.current) return
    introduced.current = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const start = performance.now()
    let last = start - 34
    function reveal(now: number) {
      if (interacted.current) { setUnfold(1); return }
      const t = Math.min(1, (now - start) / 920)
      if (t === 1 || now - last >= 32) {
        setUnfold(1 - 0.74 * Math.pow(1 - t, 3))
        last = now
      }
      if (t < 1) frame = requestAnimationFrame(reveal)
    }
    reveal(start)
    return () => { cancelAnimationFrame(frame); setUnfold(1) }
  }, [visible, ready])

  useEffect(() => {
    if (!playing || !visible || !ready) return
    let frame = 0
    let last = performance.now()
    function tick(now: number) {
      const elapsed = now - last
      if (elapsed >= 1000 / 30 - 1) {
        setTime(t => wrap(t + elapsed / (duration * 1000)))
        last = now
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, visible, ready, duration])

  useLayoutEffect(() => {
    const { width, height, ratio } = dims
    if (!ready || !visible || !width || !height || !canvas.current) return
    const ctx = canvas.current.getContext('2d', { alpha: false })
    if (!ctx) return
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    paint(ctx, width, height, cache.current, { word: showWord, time, curve, offset: OFFSETS[phase], unfold })
  }, [dims, ready, visible, showWord, time, curve, phase, unfold])

  useEffect(() => { cache.current.clear() }, [showWord])

  function pause() {
    interacted.current = true
    setPlaying(false)
  }
  function toggle() {
    interacted.current = true
    setPlaying(p => !p)
  }
  function editWeight(index: number, weight: number) {
    setWeights(values => values.map((w, i) => i === index ? clampWeight(weight) : w))
  }
  function startEdit() {
    pause()
    setDraft(word)
    requestAnimationFrame(() => { editor.current?.focus(); editor.current?.select() })
  }
  function finishEdit(save: boolean) {
    if (save && draft && cleanText(draft)) setWord(cleanText(draft))
    setDraft(null)
    requestAnimationFrame(() => editButton.current?.focus({ preventScroll: true }))
  }
  function reset() {
    pause()
    setWeights(defaults())
    setTime(START)
    setPhase(initialPhase)
    setDuration(initialDuration)
  }

  function save() {
    pause()
    setError('')
    const { width, height } = dims
    if (!width || !height) return
    const image = document.createElement('canvas')
    const zoom = 3600 / Math.max(width, height)
    image.width = Math.round(width * zoom)
    image.height = Math.round(height * zoom)
    const ctx = image.getContext('2d')
    if (!ctx) { setError('Export unavailable'); return }
    ctx.scale(zoom, zoom)
    paint(ctx, width, height, cache.current, { word: showWord, time, curve, offset: OFFSETS[phase], unfold })
    image.toBlob(blob => {
      if (!blob) { setError('Export unavailable'); return }
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = 'overtone-' + (showWord.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'type') + '.png'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(link.href), 2000)
    }, 'image/png')
  }

  function begin(e: PointerEvent<HTMLElement>, action: Drag) {
    if (!e.isPrimary || e.button !== 0 || drag.current) return
    pause()
    drag.current = action
    e.currentTarget.setPointerCapture(e.pointerId)
    if (action.kind === 'letter') setTime(sampleTime(action.index))
    if (action.kind === 'scrub') move(e)
  }
  function move(e: PointerEvent<HTMLElement>) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    if (d.kind === 'letter') {
      editWeight(d.index, d.weight + (d.y - e.clientY) * d.scale)
    } else if (d.kind === 'scrub') {
      setTime(Math.min(0.99999, Math.max(0, (e.clientX - d.x) / d.width)))
    } else {
      setTime(wrap(d.time + (e.clientX - d.x) / d.width))
      const shift = Math.round((d.y - e.clientY) * 1050 / d.height)
      if (shift !== (d.shift ?? 0)) {
        d.shift = shift
        setWeights(d.weights.map(w => clampWeight(w + shift)))
      }
    }
  }
  function end(e: PointerEvent<HTMLElement>) {
    if (drag.current?.id === e.pointerId) drag.current = null
  }
  const pointerEvents = { onPointerMove: move, onLostPointerCapture: end, onPointerCancel: end, onPointerUp: end }

  function seekKey(e: KeyboardEvent<HTMLElement>) {
    const step = e.shiftKey ? 0.1 : 0.01
    if (e.key === ' ') { e.preventDefault(); if (!e.repeat) toggle(); return }
    if (e.key === 'Enter') { e.preventDefault(); startEdit(); return }
    if (e.key === 'ArrowRight') setTime(t => wrap(t + step))
    else if (e.key === 'ArrowLeft') setTime(t => wrap(t - step))
    else if (e.key === 'Home') setTime(0)
    else if (e.key === 'End') setTime(0.99999)
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const shift = (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 100 : 10)
      setWeights(values => values.map(w => clampWeight(w + shift)))
    } else return
    pause()
    e.preventDefault()
  }
  function weightKey(e: KeyboardEvent<HTMLElement>, i: number) {
    const w = weights[i]
    const delta = e.shiftKey ? 100 : 10
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') editWeight(i, w + delta)
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') editWeight(i, w - delta)
    else if (e.key === 'Home') editWeight(i, 200)
    else if (e.key === 'End') editWeight(i, 900)
    else if (e.key === ' ') { e.preventDefault(); if (!e.repeat) toggle(); return }
    else if (e.key !== 'Enter') return
    pause()
    setTime(sampleTime(i))
    e.preventDefault()
  }

  return <section className={'typeset ' + className} aria-label="Overtone variable type studio">
    <header className="ts-header">
      <div className="ts-identity"><Wordmark /><span className="ts-face">Mona Sans</span></div>
      {draft !== null ? <form className="ts-editor" onSubmit={e => { e.preventDefault(); finishEdit(true) }}>
        <input ref={editor} aria-label="Specimen text" spellCheck={false} autoComplete="off"
          value={draft} onChange={e => setDraft(Array.from(e.target.value).slice(0, 16).join(''))}
          onKeyDown={e => { if (e.key === 'Escape') finishEdit(false) }} />
        <button type="submit" aria-label="Apply text" disabled={!draft.trim()}><Icon name="check" /></button>
        <button type="button" aria-label="Cancel edit" onClick={() => finishEdit(false)}><Icon name="close" /></button>
      </form> : <div className="ts-actions">
        <button type="button" className="ts-edit" aria-label="Edit text" ref={editButton} onClick={startEdit}>
          <Icon name="edit" /><span>Edit text</span>
        </button>
        <button type="button" className="ts-save" aria-label="Save PNG" onClick={save} disabled={!ready}>
          <span>Save PNG</span><Icon name="save" />
        </button>
        {error && <span role="alert">{error}</span>}
      </div>}
    </header>

    <div ref={stage} className="ts-stage" tabIndex={0} role="slider" aria-label={showWord + ' animation position'}
      aria-valuenow={Math.round(time * 100)} aria-valuemin={0} aria-valuemax={100}
      aria-valuetext={(time * duration).toFixed(2) + ' seconds, first letter weight ' + value}
      aria-description="Drag sideways to scrub time and vertically to shift every weight. Use the arrow keys, Space to play, or Enter to edit text."
      title="Drag sideways for time, up or down for weight. Double-click to edit."
      onDoubleClick={startEdit} onKeyDown={seekKey}
      onPointerDown={e => begin(e, { kind: 'stage', id: e.pointerId, x: e.clientX, y: e.clientY,
        width: dims.width || 1, height: dims.height || 1, time, weights })}
      {...pointerEvents}>
      <canvas ref={canvas} aria-hidden="true" width={Math.round(dims.width * dims.ratio)}
        height={Math.round(dims.height * dims.ratio)} />
    </div>

    <div className="ts-console">
      <div className="ts-transport">
        <button type="button" className="ts-play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
          <Icon name={playing ? 'pause' : 'play'} />
        </button>
        <Menu label="Loop duration" value={duration + ' sec'} items={DURATIONS.map(v => v + ' sec')}
          choose={i => setDuration(DURATIONS[i])} />
        <Menu label="Weight curve" value={shape} items={PRESETS.map(p => p.name)}
          choose={i => setWeights([...PRESETS[i].values])} />
        <Menu label="Letter phase" value={phase} items={PHASES} choose={i => setPhase(PHASES[i])} />
        <label className="ts-weight">Weight
          <input aria-label="Weight of nearest point" title="Edit the closest weight point" inputMode="numeric"
            maxLength={3} value={weightDraft?.digits ?? value}
            onFocus={e => {
              pause()
              setTime(sampleTime(nearest))
              setWeightDraft({ index: nearest, digits: String(weights[nearest]) })
              e.currentTarget.select()
            }}
            onChange={e => setWeightDraft({
              index: weightDraft?.index ?? nearest,
              digits: e.target.value.replace(/\D/g, ''),
            })}
            onBlur={e => {
              if (e.currentTarget.value && weightDraft) editWeight(weightDraft.index, Number(e.currentTarget.value))
              setWeightDraft(null)
            }}
            onKeyDown={e => {
              if (e.key === 'Escape') { e.currentTarget.value = ''; e.currentTarget.blur() }
              if (e.key === 'Enter') e.currentTarget.blur()
              if (weightDraft && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
                e.preventDefault()
                const delta = (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 100 : 10)
                const next = clampWeight(Number(weightDraft.digits || value) + delta)
                setWeightDraft({ ...weightDraft, digits: String(next) })
              }
            }} />
        </label>
        <button type="button" className="ts-reset" title="Reset motion" aria-label="Reset motion" onClick={reset}>
          <Icon name="reset" />
        </button>
      </div>

      <div className="ts-score" ref={score} role="group" aria-label="Weight curve, drag a letter vertically to change a point">
        <div className="ts-seek" aria-hidden="true" {...pointerEvents} onPointerDown={e => {
          const box = e.currentTarget.getBoundingClientRect()
          begin(e, { kind: 'scrub', id: e.pointerId, x: box.left, width: box.width })
        }} />
        <svg className="ts-curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={path} vectorEffect="non-scaling-stroke" fill="none" stroke="currentColor" strokeWidth="1.7" />
        </svg>
        {weights.map((w, i) => <div key={i} className="ts-point" role="slider" tabIndex={0}
          aria-label={'Weight point ' + (i + 1)} aria-orientation="vertical"
          aria-valuemin={200} aria-valuemax={900} aria-valuenow={w}
          title={'Weight ' + w + ' · Drag up or down'}
          data-current={i === nearest}
          style={{ left: sampleTime(i) * 100 + '%', top: curveY(w) + '%', fontWeight: w }}
          onKeyDown={e => weightKey(e, i)} {...pointerEvents} onPointerDown={e => {
            const h = score.current?.clientHeight || 120
            begin(e, { kind: 'letter', id: e.pointerId, index: i, y: e.clientY, weight: w, scale: 700 / (h * 0.44) })
          }}>
          <span aria-hidden="true">{first}</span>
        </div>)}
        <div aria-hidden="true" className="ts-cursor" style={{ left: time * 100 + '%', top: curveY(value) + '%' }} />
      </div>
    </div>
  </section>
}
