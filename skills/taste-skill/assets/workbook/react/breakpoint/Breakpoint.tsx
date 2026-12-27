'use client'

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import './breakpoint.css'

export interface ArchivePrint {
  title: string
  src: string
  alt?: string
}

export interface BreakpointProps {
  artist: string
  collection: string
  prints: readonly ArchivePrint[]
  initialWidth?: number
  className?: string
}

const PHONE = 390
const DESKTOP = 1120
const MIN = 320
const CARD = 166
const toViewport = (value: number) => Math.round(Math.max(MIN, Math.min(DESKTOP, value)))
const trackRule = (columns: number | 'auto-fit') =>
  'repeat(' + columns + ', minmax(' + CARD + 'px, 1fr))'

type Step = 'idle' | 'testing' | 'repairing' | 'settling'
type Bounds = { x: number; y: number; width: number }
type Reading = { columns: number; spill: number; clipped: number }

const icons = {
  phone: <><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18.5h2"/></>,
  desktop: <><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4M8 21h8"/></>,
  guides: <><path d="M6 2v20M18 2v20M2 6h20M2 18h20"/><path d="M12 9v6M9 12h6"/></>,
  reset: <><path d="M4 10a8.3 8.3 0 1 1 1 7M4 4v6h6"/></>,
  expand: <path d="M5 19 19 5M6.5 5H19v12.5"/>,
  arrow: <path d="M3 12h17M13 5l7 7-7 7"/>,
  close: <path d="m5 5 14 14M5 19 19 5"/>,
  code: <path d="m7 6-5 6 5 6m10-12 5 6-5 6M14 3l-4 18"/>,
}

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  )
}

// This is the archive's woodcut, separate from the workbench controls.
function ArchiveMark() {
  return (
    <svg aria-hidden="true" className="bp-mark" width="36" height="32" viewBox="0 0 36 32" fill="currentColor">
      <path d="M0 26 6 2l4.8 1.2L5 27.1zm7.6 1.8L13.5 4l4.9 1.2-6 23.8zM15 30l6-24 5 1.3L20 31zM23.6 31 30 5l5 1.3-6.2 24.9z"/>
    </svg>
  )
}

function AgentMark({ done }: { done: boolean }) {
  return (
    <svg className="bp-agent-mark" aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none">
      {done ? <path d="m5 17 7 7L27 8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/> :
        Array.from({ length: 10 }, (_, i) =>
          <path key={i} transform={'rotate(' + i * 36 + ' 16 16)'} d="M14 2h4l-.65 9h-2.7Z" fill="currentColor"/>
        )}
    </svg>
  )
}

function useLowMotion() {
  const [reduced, setReduced] = useState(false)
  useLayoutEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  return reduced
}

function PrintViewer({ prints, index, select, dismiss }: {
  prints: readonly ArchivePrint[]
  index: number
  select: (next: number) => void
  dismiss: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const move = (by: number) => select((index + prints.length + by) % prints.length)
  useLayoutEffect(() => {
    const current = dialog.current!
    current.showModal()
    return () => current.close()
  }, [])
  const print = prints[index]
  return (
    <dialog
      className="bp-viewer"
      ref={dialog}
      aria-label="Print viewer"
      onCancel={event => { event.preventDefault(); dismiss() }}
      onClick={event => { if (event.target === event.currentTarget) dismiss() }}
      onKeyDown={event => {
        if (event.key === 'ArrowRight') move(1)
        if (event.key === 'ArrowLeft') move(-1)
      }}
    >
      <div className="bp-viewer-inner">
        <button type="button" className="bp-viewer-close" aria-label="Close print" onClick={dismiss}>
          <Icon name="close" />
        </button>
        <img key={print.src} src={print.src} alt={print.alt ?? print.title} />
        <div className="bp-viewer-nav">
          <button type="button" aria-label="Previous print" onClick={() => move(-1)}><Icon name="arrow" /></button>
          <span aria-live="polite">{print.title}</span>
          <button type="button" aria-label="Next print" onClick={() => move(1)}><Icon name="arrow" /></button>
        </div>
      </div>
    </dialog>
  )
}

export function Breakpoint({ artist, collection, prints, initialWidth, className }: BreakpointProps) {
  const [space, setSpace] = useState({ usable: DESKTOP, outer: 1280 })
  const [override, setOverride] = useState<number>()
  const [patched, setPatched] = useState(false)
  const [step, setStep] = useState<Step>('idle')
  const [guides, setGuides] = useState(false)
  const [inspect, setInspect] = useState(false)
  const [held, setHeld] = useState(0)
  const [viewer, setViewer] = useState<number | null>(null)
  const [reading, setReading] = useState<Reading>({ columns: prints.length, spill: 0, clipped: 0 })
  const [announcement, setAnnouncement] = useState('')
  const reduced = useLowMotion()
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const press = useRef<HTMLDivElement>(null)
  const gallery = useRef<HTMLDivElement>(null)
  const prev = useRef<{ boxes: Bounds[]; columns: number; patched: boolean } | null>(null)
  const drag = useRef<{ x: number; width: number; side: number; scale: number; id: number } | null>(null)
  const frame = useRef(0)
  const timer = useRef(0)
  const diffId = useId()
  const widthLabelId = useId()
  const count = prints.length
  const home = toViewport(initialWidth ?? (space.outer >= 980 ? DESKTOP : space.outer))
  const width = override ?? home
  const scale = Math.min(1, space.usable / Math.max(width, Math.min(space.outer, PHONE)))
  const height = Math.round(Math.min(575, Math.max(462, 375 + width * .178, 422 / scale)))
  const failed = reading.spill > 0
  const busy = step !== 'idle'
  const mobile = width < 600
  const oldRule = trackRule(count)
  const newRule = trackRule('auto-fit')
  const rule = patched ? newRule : oldRule

  useLayoutEffect(() => {
    const sync = () => {
      const usable = stage.current!.clientWidth
      const outer = root.current!.clientWidth
      if (usable > 0) setSpace(old => old.usable === usable && old.outer === outer ? old : { usable, outer })
    }
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(root.current!)
    observer.observe(stage.current!)
    return () => observer.disconnect()
  }, [])

  // Measure untransformed grid geometry. An animated poster must never count as overflow.
  useLayoutEffect(() => {
    const grid = gallery.current!
    const nodes = Array.from(grid.children) as HTMLElement[]
    const boxes = nodes.map(node => ({ x: node.offsetLeft, y: node.offsetTop, width: node.offsetWidth }))
    const columns = boxes.filter(box => box.y === boxes[0].y).length
    // Fractional margins and gaps can round offsetLeft and offsetWidth in opposite directions.
    const computed = getComputedStyle(grid)
    const gap = parseFloat(computed.columnGap)
    const room = parseFloat(computed.width)
    const tracks = computed.gridTemplateColumns.split(' ').map(value => parseFloat(value)).filter(Number.isFinite)
    let edge = 0
    let clipped = 0
    tracks.forEach((value, i) => {
      if (!value) return
      edge += value + (i ? gap : 0)
      if (edge > room + .5) clipped++
    })
    const spill = Math.max(0, Math.round(edge - room))
    const before = prev.current
    if (before && (before.columns !== columns || before.patched !== patched)) {
      if (before.patched !== patched) scroll.current!.scrollTop = 0
      if (!reduced && typeof grid.animate === 'function') {
        // Preserve the currently interpolated positions if a second breakpoint crosses mid-flight.
        const starts = nodes.map((node, i) => {
          const prior = before.boxes[i]
          if (!prior) return null
          const matrix = getComputedStyle(node).transform
          const current = matrix === 'none' ? new DOMMatrix() : new DOMMatrix(matrix)
          const x = prior.x + current.m41 - boxes[i].x
          const y = prior.y + current.m42 - boxes[i].y
          const ratio = prior.width * current.a / boxes[i].width
          return { x, y, ratio }
        })
        nodes.forEach((node, i) => {
          node.getAnimations().forEach(animation => animation.cancel())
          const start = starts[i]
          if (!start) return
          const { x, y, ratio } = start
          const jump = Math.abs(y) > 2
          node.animate([
            { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + ratio + ')', opacity: jump ? .72 : 1 },
            { transform: 'translate(' + x * .26 + 'px,' + (y * .26 - (jump ? 15 : 0)) +
              'px) rotate(' + (jump ? -2.4 : 0) + 'deg) scale(' + (1 + (ratio - 1) * .26) + ')', offset: .47, opacity: 1 },
            { transform: 'none', opacity: 1 },
          ], { duration: jump ? 530 : 360, delay: Math.min(i, 6) * 32, easing: 'cubic-bezier(.22,.78,.26,1)', fill: 'backwards' })
        })
      }
    }
    prev.current = { boxes, columns, patched }
    setReading(old => old.columns === columns && old.spill === spill && old.clipped === clipped
      ? old : { columns, spill, clipped })
  }, [width, prints, patched, reduced, height])

  // Follow the arriving row into the sheet. Subsequent scrolling belongs to the reader.
  useEffect(() => {
    if (reduced || step !== 'settling' || reading.columns >= count) return
    const sheet = scroll.current!
    const id = window.setTimeout(() => {
      const top = press.current!.offsetTop
      sheet.scrollTo({ top: Math.max(0, top + (reading.columns === 1 ? 76 : -30)), behavior: 'smooth' })
    }, 215)
    const stop = () => window.clearTimeout(id)
    sheet.addEventListener('pointerdown', stop)
    sheet.addEventListener('wheel', stop)
    return () => {
      stop()
      sheet.removeEventListener('pointerdown', stop)
      sheet.removeEventListener('wheel', stop)
    }
  }, [step, reduced, count, reading.columns])

  useEffect(() => () => {
    cancelAnimationFrame(frame.current)
    window.clearTimeout(timer.current)
  }, [])

  function cancel() {
    cancelAnimationFrame(frame.current)
    window.clearTimeout(timer.current)
    setStep('idle')
  }

  function goTo(next: number) {
    cancel()
    scroll.current!.scrollTop = 0
    const target = toViewport(next)
    if (reduced || width === target) {
      setOverride(target)
      return
    }
    const start = performance.now()
    const duration = 350 + Math.abs(target - width) * .67
    setStep('testing')
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration))
      const weight = t * t * (3 - 2 * t)
      setOverride(toViewport(width + (target - width) * weight))
      if (t < 1) frame.current = requestAnimationFrame(tick)
      else setStep('idle')
    }
    frame.current = requestAnimationFrame(tick)
  }

  function fix() {
    cancel()
    if (reduced) {
      setPatched(true)
      return
    }
    setStep('repairing')
    timer.current = window.setTimeout(() => {
      setPatched(true)
      setStep('settling')
      timer.current = window.setTimeout(() => setStep('idle'), 710)
    }, 470)
  }

  function startDrag(event: ReactPointerEvent<HTMLDivElement>, side: number) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return
    cancel()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, width, side, scale, id: event.pointerId }
    setHeld(side)
  }

  function onDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const active = drag.current
    if (!active || active.id !== event.pointerId) return
    const delta = (event.clientX - active.x) * active.side
    setOverride(toViewport(active.width + delta * 2 / active.scale))
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    setHeld(0)
  }

  function reset() {
    cancel()
    setPatched(false)
    setOverride(undefined)
    setGuides(false)
    setInspect(false)
    scroll.current!.scrollTop = 0
  }

  const title = step === 'testing' ? 'Checking the poster grid…'
    : step === 'repairing' ? 'Replacing the fixed columns…'
    : step === 'settling' ? 'Checking the new layout…'
    : failed ? 'The grid is ' + reading.spill + ' px too wide.'
    : patched ? 'All ' + count + ' posters fit.'
    : 'The grid fits at ' + width + ' px.'
  const detail = failed
    ? 'A fixed row cuts off ' + reading.clipped + (reading.clipped === 1 ? ' poster.' : ' posters.')
    : patched
      ? 'Auto-fit makes ' + reading.columns + (reading.columns === 1 ? ' column' : ' columns') + ' at ' + width + ' px.'
      : 'Drag either edge or let the agent check a phone screen.'

  useEffect(() => {
    if (busy || held) return
    const id = window.setTimeout(() => setAnnouncement(title + ' ' + detail), 240)
    return () => window.clearTimeout(id)
  }, [busy, held, title, detail])

  const style = {
    '--bp-scale': scale,
    '--bp-width': width + 'px',
    '--bp-height': height + 'px',
    '--bp-progress': (width - MIN) / (DESKTOP - MIN),
    '--bp-lean': held,
  } as CSSProperties

  return (
    <section
      ref={root}
      className={'bp-workshop' + (className ? ' ' + className : '')}
      aria-label="Responsive poster archive"
      data-step={step}
      data-held={held !== 0}
      data-overflow={failed}
      data-patched={patched}
      data-guides={guides}
      style={style}
    >
      <div className="bp-bench">
        <div className="bp-tools">
          <span className="bp-value" id={widthLabelId}><strong>{width}</strong> px</span>
          <div className="bp-ruler">
            <button type="button" aria-label="Phone width, 390 pixels" title="Phone · 390 px" onClick={() => goTo(PHONE)}>
              <Icon name="phone" />
            </button>
            <div className="bp-dial">
              <div aria-hidden="true" className="bp-ticks">
                {Array.from({ length: 81 }, (_, i) => <i key={i} />)}
                <span className="bp-needle" />
              </div>
              <input
                type="range" min={MIN} max={DESKTOP} step={1} value={width}
                aria-label="Preview width" aria-valuetext={width + ' pixels'} aria-describedby={widthLabelId}
                onChange={event => { cancel(); setOverride(event.target.valueAsNumber) }}
              />
            </div>
            <button type="button" aria-label="Desktop width, 1120 pixels" title="Desktop · 1120 px" onClick={() => goTo(DESKTOP)}>
              <Icon name="desktop" />
            </button>
          </div>
          <button type="button" className="bp-guides" aria-label="Show grid guides" aria-pressed={guides}
            title="Grid guides" onClick={() => setGuides(!guides)}><Icon name="guides" /><span>Guides</span>
          </button>
          <button type="button" className="bp-reset" aria-label="Reset demo" title="Reset demo" onClick={reset}>
            <Icon name="reset" />
          </button>
        </div>

        <div ref={stage} className="bp-stage">
          <div className="bp-sheet">
            <div className="bp-page">
              <div className="bp-scroll" ref={scroll}
                role="region" aria-label={collection}
                tabIndex={patched && reading.columns < count ? 0 : undefined}>
                <header className="bp-mast">
                  <div className="bp-signature"><ArchiveMark />{collection}</div>
                  <span>{count} posters</span>
                </header>
                <h2 className="bp-artist">{artist}</h2>
                <div className="bp-press" ref={press}>
                  <div className="bp-crop">
                    <div ref={gallery} className="bp-gallery" style={{ gridTemplateColumns: rule }}>
                      {prints.map((print, index) => (
                        <div className="bp-print" key={print.src}>
                          <button
                            type="button" onClick={() => setViewer(index)}
                            tabIndex={failed && index >= count - reading.clipped ? -1 : 0}
                            aria-label={'Enlarge ' + print.title}
                          >
                            <span className="bp-art">
                              <img src={print.src} alt={print.alt ?? print.title} draggable={false} />
                            </span>
                            <span className="bp-caption">{print.title}<Icon name="expand" /></span>
                          </button>
                        </div>
                      ))}
                    </div>
                    {step === 'repairing' && <div className="bp-scan" aria-hidden="true" />}
                  </div>
                  {failed && !patched && (
                    <div className="bp-bleed" aria-hidden="true">
                      <div className="bp-gallery" style={{ gridTemplateColumns: oldRule }}>
                        {prints.map(print => <span className="bp-art" key={print.src}><img src={print.src} alt="" draggable={false} /></span>)}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            {[-1, 1].map(side => (
              <div
                key={side}
                className={'bp-grip ' + (side < 0 ? 'bp-left' : 'bp-right')}
                aria-hidden="true" title="Drag to resize"
                onPointerDown={event => startDrag(event, side)}
                onPointerMove={onDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onLostPointerCapture={endDrag}
              >
                <span><i /><i /><i /></span>
              </div>
            ))}
          </div>
        </div>

        <div className="bp-console">
          <AgentMark done={patched && !busy && !failed} />
          <div className="bp-feedback">
            <strong>{title}</strong>
            <p>{detail}</p>
          </div>
          <span className="bp-sr-only" role="status">{announcement}</span>
          <div className="bp-actions">
            <button type="button" className="bp-css" aria-controls={diffId} aria-expanded={inspect}
              onClick={() => setInspect(!inspect)}><Icon name="code" />CSS</button>
            {patched && <button type="button" className="bp-undo" onClick={() => { cancel(); setPatched(false) }}>Undo</button>}
            <button type="button" className="bp-run" aria-disabled={busy} onClick={() => {
              if (busy) return
              if (failed) fix()
              else goTo(mobile ? DESKTOP : PHONE)
            }}>
              {busy ? 'Checking…' : failed ? 'Fix with agent' : mobile ? 'Test desktop' : 'Test mobile'}
              <Icon name="arrow" />
            </button>
          </div>
        </div>
        <div id={diffId} className="bp-diff" hidden={!inspect}>
          <div><strong>Original</strong><code>grid-template-columns: {oldRule};</code></div>
          <div><strong>{patched ? 'Applied' : 'Suggested'}</strong><code>grid-template-columns: {newRule};</code></div>
        </div>
      </div>
      {viewer !== null && prints[viewer] &&
        <PrintViewer prints={prints} index={viewer} select={setViewer} dismiss={() => setViewer(null)} />}
    </section>
  )
}
