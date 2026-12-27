'use client'

import * as React from 'react'
import './panorama.css'

export type PanoramaWork = {
  src: string
  title: string
  alt: string
  focus?: readonly [number, number]
}

export type PanoramaProps = {
  works: readonly PanoramaWork[]
  label?: string
  initialIndex?: number
  onSelect?: (work: PanoramaWork, index: number) => void
  className?: string
}

const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const wrap = (i: number, n: number) => ((i % n) + n) % n
const smooth = (t: number) => t * t * (3 - 2 * t)

function frame(w: number, h: number) {
  const narrow = clamp((1.5 - w / h) / 0.96)
  // A longer lens on a tall screen keeps the upper and lower arcs shallow.
  const radius = w * mix(0.35, 0.57, narrow)
  const half = w * mix(0.256, 0.352, narrow)
  const arc = 2 * Math.atan(half / radius)
  const pitch = arc + clamp(w * 0.0065, 4, 12) / radius
  const height = Math.min(h * 0.55, w * 1.08)
  const insetX = clamp(w * 0.025, 12, 56)
  const insetY = Math.max(64, h * 0.128)
  return { w, h, radius, half, arc, pitch, height, insetX, insetY }
}

type Frame = ReturnType<typeof frame>

// Project a continuous cylinder from the inside. Inverting the projection at
// pixel boundaries lets adjacent slices meet without transparent seams.
function project(
  ctx: CanvasRenderingContext2D,
  box: Frame,
  image: HTMLImageElement,
  focus: PanoramaWork['focus'],
  distance: number,
  unfold: number,
  speed: number,
) {
  const { w, h, half, pitch, insetX, insetY } = box
  const iw = image.naturalWidth
  const ih = image.naturalHeight
  const fit = Math.min((w - 2 * insetX) / iw, (h - 2 * insetY) / ih)
  const center = Math.abs(distance) < 0.00001
  const open = center ? unfold : 0
  const depart = center ? 0 : smooth(clamp(unfold / 0.84))
  const cx = w / 2 + Math.sign(distance) * depart * (w / 2 - half + 4)
  const cy = h / 2
  const pull = 1 - 0.052 * clamp(Math.abs(speed) / 3)
  const width = mix(box.radius * box.arc, iw * fit, open)
  const height = mix(box.height * pull, ih * fit, open)
  const arc = Math.max(0.0001, box.arc * (1 - open))
  const radius = width / arc
  const angle = distance * pitch
  const start = angle - arc / 2
  const end = angle + arc / 2
  const leftAngle = Math.max(start, Math.atan(-cx / radius))
  const rightAngle = Math.min(end, Math.atan((w - cx) / radius))
  if (leftAngle >= rightAngle) return

  const left = Math.max(0, cx + radius * Math.tan(leftAngle))
  const right = Math.min(w, cx + radius * Math.tan(rightAngle))
  const sourceWidth = Math.min(iw, ih * width / height)
  const sourceHeight = Math.min(ih, iw * height / width)
  const parallax = 0.17 * Math.sin(angle)
  const sx = (iw - sourceWidth) * clamp((focus?.[0] ?? 0.5) + parallax)
  const sy = (ih - sourceHeight) * clamp(focus?.[1] ?? 0.5)
  const halfHeight = (x: number) => {
    const tangent = (x - cx) / radius
    return height / 2 * Math.sqrt(1 + tangent * tangent)
  }
  const sourceX = (x: number) =>
    sx + sourceWidth * clamp((Math.atan((x - cx) / radius) - start) / arc)

  // Clip once to a smooth silhouette. The photograph extends just beyond the
  // curved edge, so even the fast moving view has no scalloped top or bottom.
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(left, cy - halfHeight(left))
  for (let x = left + 10; x < right; x += 10) ctx.lineTo(x, cy - halfHeight(x))
  ctx.lineTo(right, cy - halfHeight(right))
  ctx.lineTo(right, cy + halfHeight(right))
  for (let x = right - 10; x > left; x -= 10) ctx.lineTo(x, cy + halfHeight(x))
  ctx.lineTo(left, cy + halfHeight(left))
  ctx.closePath()
  ctx.clip()

  const ratio = ctx.canvas.width / w
  const stride = Math.max(1, Math.ceil(ctx.canvas.width / (speed ? 1050 : 2100)))
  const limit = Math.ceil(right * ratio)
  let from = sourceX(left)
  for (let pixel = Math.floor(left * ratio); pixel < limit; pixel += stride) {
    const next = Math.min(pixel + stride, limit)
    const x = pixel / ratio
    const x2 = next / ratio
    const to = sourceX(x2)
    const dy = halfHeight((x + x2) / 2) + (1 - open) * (x2 - x) * 0.84
    if (to > from) {
      ctx.drawImage(image, from, sy, to - from, sourceHeight, x, cy - dy, x2 - x, dy * 2)
    }
    from = to
  }

  // Exposure follows the local surface normal and the distance from focus.
  const shade = ctx.createLinearGradient(left, 0, right, 0)
  for (let i = 0; i <= 8; i++) {
    const theta = Math.atan((mix(left, right, i / 8) - cx) / radius)
    const falloff = (1 - Math.cos(theta)) * 0.44 + smooth(clamp(Math.abs(distance))) * 0.18
    shade.addColorStop(i / 8, 'rgba(0, 7, 12, ' + mix(falloff, 1, depart) + ')')
  }
  ctx.fillStyle = shade
  ctx.fillRect(left - 1, 0, right - left + 2, h)
  ctx.restore()
}

type Commands = {
  step: (by: number) => void
  toggle: () => void
}

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 56 32" width="56" height="32" fill="none" aria-hidden="true">
      <path d="M3 16H52M38 2L52 16L38 30" transform={back ? 'rotate(180 28 16)' : undefined}
        stroke="currentColor" strokeWidth="1.7" />
    </svg>
  )
}

export function Panorama({
  works, label = 'Photograph series', initialIndex = 0, onSelect, className = '',
}: PanoramaProps) {
  const root = React.useRef<HTMLElement>(null)
  const stage = React.useRef<HTMLButtonElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const commands = React.useRef<Commands | null>(null)
  const live = React.useRef({ works, onSelect })
  const selected = React.useRef(wrap(Math.round(initialIndex), works.length || 1))
  const reading = React.useRef(false)
  const [index, setIndex] = React.useState(selected.current)
  const [settled, setSettled] = React.useState(selected.current)
  const [open, setOpen] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const description = React.useId()
  const stageId = React.useId()
  const count = works.length
  const identity = JSON.stringify(works.map(work => [work.src, work.focus]))

  React.useEffect(() => {
    live.current = { works, onSelect }
  }, [works, onSelect])

  React.useEffect(() => {
    const host = root.current
    const button = stage.current
    const plane = canvas.current
    if (!host || !button || !plane || !count) return
    const ctx = plane.getContext('2d', { alpha: false })
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const images = new Map<number, HTMLImageElement>()
    const errors = new Set<number>()
    const at = (i: number) => wrap(i, count)
    let box = frame(1, 1)
    let position = at(selected.current)
    let target = position
    let active = position
    let velocity = 0
    let fold = reading.current ? 1 : 0
    let pending = false
    let raf = 0
    let last = 0
    let disposed = false
    let unavailable: boolean | undefined
    let ignoreClick = false
    let drag: {
      id: number, x: number, y: number, origin: number,
      lastX: number, time: number, speed: number, moved: boolean,
    } | null = null

    function schedule() {
      if (!disposed && !document.hidden && !raf) raf = requestAnimationFrame(tick)
    }

    function photograph(i: number) {
      const cached = images.get(i)
      if (cached) return cached
      const image = new Image()
      images.set(i, image)
      image.decoding = 'async'
      image.onload = () => { errors.delete(i); schedule() }
      image.onerror = () => { errors.add(i); schedule() }
      image.src = live.current.works[i].src
      return image
    }

    function paint() {
      if (disposed || box.w <= 1 || box.h <= 1) return
      const nearest = Math.round(position)
      const next = at(nearest)
      if (active !== next) {
        active = next
        setIndex(next)
      }
      const photo = photograph(active)
      // Keep just two neighbors in each direction, even in the native view.
      for (let distance = 1; distance <= Math.min(2, Math.floor(count / 2)); distance++) {
        photograph(at(nearest + distance))
        photograph(at(nearest - distance))
      }
      for (const [i, image] of images) {
        if (Math.min(at(i - active), at(active - i)) > 2) {
          image.onload = image.onerror = null
          images.delete(i)
          errors.delete(i)
        }
      }
      if (unavailable !== errors.has(active)) {
        unavailable = errors.has(active)
        setFailed(unavailable)
      }
      const visible = ctx && fold < 1 && photo.complete && photo.naturalWidth > 0
      plane!.hidden = !visible
      host!.dataset.render = visible ? 'curved' : 'native'
      if (!visible || !ctx) return

      ctx.fillStyle = '#05090c'
      ctx.fillRect(0, 0, box.w, box.h)
      for (let offset = -1; offset <= 1; offset++) {
        if (count === 1 && offset) continue
        const i = at(nearest + offset)
        const image = photograph(i)
        if (!image.complete || !image.naturalWidth) continue
        project(ctx, box, image, live.current.works[i].focus,
          nearest + offset - position, smooth(fold), reduce.matches ? 0 : velocity)
      }
    }

    function view(full: boolean) {
      pending = false
      reading.current = full
      setOpen(full)
      schedule()
    }

    function tick(time: number) {
      raf = 0
      const dt = last ? Math.min((time - last) / 1000, 0.064) : 1 / 60
      last = time
      const instant = reduce.matches || !ctx
      // Freeze on contact. If a direction is requested while unrolling,
      // queue it until the handoff so the source never changes mid-fold.
      if (!drag && (instant || fold === Number(reading.current))) {
        // Exact solution of a critically damped spring, independent of frame rate.
        const error = position - target
        const rate = 15
        const impulse = velocity + rate * error
        const decay = Math.exp(-rate * dt)
        position = target + (error + impulse * dt) * decay
        velocity = (velocity - rate * impulse * dt) * decay
        if (instant || reading.current ||
            (Math.abs(position - target) < 0.0008 && Math.abs(velocity) < 0.016)) {
          position = target = at(target)
          velocity = 0
          if (selected.current !== target) {
            selected.current = target
            setSettled(target)
            live.current.onSelect?.(live.current.works[target], target)
          }
          if (pending) view(!errors.has(target))
        }
      }

      const goal = reading.current ? 1 : 0
      fold = instant ? goal : clamp(fold + (goal ? 1 : -1) * dt / 0.66)
      paint()
      if ((!drag && (position !== target || velocity)) || fold !== goal) schedule()
      else last = 0
    }

    function resize() {
      const w = host!.clientWidth
      const h = host!.clientHeight
      if (disposed || !w || !h) return
      const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4_000_000 / (w * h)))
      const pixelWidth = Math.round(w * ratio)
      const pixelHeight = Math.round(h * ratio)
      if (w === box.w && h === box.h && pixelWidth === plane!.width && pixelHeight === plane!.height) return
      interrupt()
      box = frame(w, h)
      plane!.width = pixelWidth
      plane!.height = pixelHeight
      ctx?.setTransform(plane!.width / w, 0, 0, plane!.height / h, 0, 0)
      host!.style.setProperty('--pn-half', box.half + 'px')
      host!.style.setProperty('--pn-height', box.height + 'px')
      host!.style.setProperty('--pn-x', box.insetX + 'px')
      host!.style.setProperty('--pn-y', box.insetY + 'px')
      paint()
    }

    function step(by: number) {
      if (count < 2 || drag) return
      pending = false
      target += by
      schedule()
    }

    function toggle() {
      if (drag) return
      if (reading.current || pending) view(false)
      else if (position !== target || velocity) { pending = true; schedule() }
      else if (!errors.has(active)) view(true)
    }

    function key(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key === 'ArrowLeft') step(-1)
      else if (event.key === 'ArrowRight') step(1)
      else if (event.key === 'Home' || event.key === 'End') {
        const distance = at((event.key === 'Home' ? 0 : count - 1) - target)
        step(distance > count / 2 ? distance - count : distance)
      }
      else if (event.key === 'Escape' && drag) interrupt()
      else if (event.key === 'Escape' && (reading.current || pending)) view(false)
      else return
      event.preventDefault()
    }

    function hit(event: MouseEvent) {
      if (reading.current || fold > 0) return 0
      const bounds = button!.getBoundingClientRect()
      const x = (event.clientX - bounds.left) * box.w / bounds.width - box.w / 2
      const y = (event.clientY - bounds.top) * box.h / bounds.height - box.h / 2
      const angle = Math.atan(x / box.radius)
      if (Math.abs(y) > box.height / (2 * Math.cos(angle))) return null
      if (count < 2 && Math.abs(x) > box.half) return null
      return Math.round(position + angle / box.pitch) - Math.round(position)
    }

    function down(event: PointerEvent) {
      if (event.button !== 0 || !event.isPrimary) return
      ignoreClick = hit(event) === null
      if (ignoreClick || count < 2 || reading.current || fold > 0) return
      button!.setPointerCapture(event.pointerId)
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY,
        origin: position, lastX: event.clientX, time: event.timeStamp, speed: 0, moved: false }
    }

    function move(event: PointerEvent) {
      if (!drag) {
        const by = hit(event)
        const area = by === null ? 'outside' : by ? 'side' : 'center'
        if (button!.dataset.area !== area) button!.dataset.area = area
        return
      }
      if (drag.id !== event.pointerId) return
      const dx = event.clientX - drag.x
      if (!drag.moved && (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(event.clientY - drag.y))) return
      pending = false
      drag.moved = true
      button!.dataset.dragging = 'true'
      const distance = box.radius * box.pitch
      const dt = Math.max(event.timeStamp - drag.time, 6) / 1000
      const speed = (drag.lastX - event.clientX) / distance / dt
      velocity = drag.speed = mix(drag.speed, clamp(speed, -5, 5), 0.46)
      position = drag.origin - dx / distance
      drag.lastX = event.clientX
      drag.time = event.timeStamp
      schedule()
    }

    function release(time?: number) {
      if (!drag) return
      const gesture = drag
      drag = null
      if (gesture.moved) {
        ignoreClick = true
        const age = Math.max(0, (time ?? gesture.time) - gesture.time - 24)
        velocity = reduce.matches || !ctx || time === undefined ? 0 : gesture.speed * Math.exp(-age / 75)
        target = Math.round(position + velocity * 0.18)
      } else if (time === undefined || time - gesture.time > 90) {
        velocity = 0
      }
      delete button!.dataset.dragging
      if (button!.hasPointerCapture(gesture.id)) button!.releasePointerCapture(gesture.id)
      schedule()
    }

    function up(event: PointerEvent) {
      if (!drag || drag.id !== event.pointerId) return
      if (event.type === 'pointerup' && event.clientX !== drag.lastX) move(event)
      release(event.type === 'pointerup' ? event.timeStamp : undefined)
    }

    function interrupt() {
      release()
    }

    function visibility() {
      if (document.hidden) {
        interrupt()
        cancelAnimationFrame(raf)
        raf = last = 0
      } else {
        resize()
        schedule()
      }
    }

    function click(event: MouseEvent) {
      if (ignoreClick && event.detail) { ignoreClick = false; return }
      const by = event.detail ? hit(event) : 0
      if (by === null) return
      if (event.detail && !reading.current && !fold) {
        target = Math.round(position)
        velocity = 0
      }
      if (by) step(by)
      else toggle()
    }

    selected.current = active
    setIndex(active)
    setSettled(active)
    commands.current = { step, toggle }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    reduce.addEventListener('change', schedule)
    window.addEventListener('resize', resize)
    window.addEventListener('blur', interrupt)
    document.addEventListener('visibilitychange', visibility)
    host.addEventListener('keydown', key)
    button.addEventListener('blur', interrupt)
    button.addEventListener('pointerdown', down)
    button.addEventListener('pointermove', move)
    button.addEventListener('pointerup', up)
    button.addEventListener('pointercancel', up)
    button.addEventListener('lostpointercapture', up)
    button.addEventListener('click', click)
    return () => {
      disposed = true
      interrupt()
      commands.current = null
      cancelAnimationFrame(raf)
      observer.disconnect()
      reduce.removeEventListener('change', schedule)
      window.removeEventListener('resize', resize)
      window.removeEventListener('blur', interrupt)
      document.removeEventListener('visibilitychange', visibility)
      host.removeEventListener('keydown', key)
      button.removeEventListener('blur', interrupt)
      button.removeEventListener('pointerdown', down)
      button.removeEventListener('pointermove', move)
      button.removeEventListener('pointerup', up)
      button.removeEventListener('pointercancel', up)
      button.removeEventListener('lostpointercapture', up)
      button.removeEventListener('click', click)
      for (const image of images.values()) image.onload = image.onerror = null
    }
  }, [count, identity])

  if (!count) return null
  const current = works[index % count]
  return (
    <section className={'panorama ' + className} aria-label={label} ref={root}
      data-view={open ? 'full' : 'series'} data-index={index % count}>
      <button ref={stage} id={stageId} type="button" className="panorama__stage" aria-expanded={open}
        aria-label={open ? 'Return to series' : 'View ' + current.title + ' in full'}
        aria-describedby={description} aria-disabled={failed && !open}>
        {count > 1 && !open && <>
          <img className="panorama__wing panorama__wing--left" draggable={false}
            src={works[wrap(index - 1, count)].src} alt="" />
          <img className="panorama__wing panorama__wing--right" draggable={false}
            src={works[wrap(index + 1, count)].src} alt="" />
        </>}
        {!failed && <img className="panorama__photo" draggable={false}
          style={!open && current.focus ? {
            objectPosition: clamp(current.focus[0]) * 100 + '% ' + clamp(current.focus[1]) * 100 + '%',
          } : undefined}
          src={current.src} alt={current.alt} />}
        <canvas className="panorama__canvas" ref={canvas} hidden aria-hidden="true" />
        {failed && <span className="panorama__error">Photograph unavailable</span>}
      </button>
      <div className="panorama__heading">
        <h2 key={index}>{current.title}</h2>
      </div>
      <span className="panorama__description" role="status" aria-atomic="true">
        {works[settled % count].title}
      </span>
      <span className="panorama__description" id={description}>
        {failed ? 'Photograph unavailable.' : current.alt} {open
          ? 'Press Escape to return to the series.'
          : 'Drag horizontally or use the arrow keys to browse. Open the photograph to see the full frame.'}
      </span>
      <div className="panorama__controls">
        {count > 1 && <button className="panorama__previous" type="button"
          onClick={() => commands.current?.step(-1)} aria-label="Previous photograph">
          <Arrow back />
        </button>}
        <button className="panorama__toggle" type="button" aria-disabled={failed && !open}
          onClick={() => commands.current?.toggle()} aria-expanded={open} aria-controls={stageId}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path stroke="currentColor" strokeWidth="1.45" d={open
              ? 'M1 6H6V1M14 1V6H19M19 14H14V19M6 19V14H1'
              : 'M2 7V2H7M13 2H18V7M18 13V18H13M7 18H2V13'} />
          </svg>
          {open ? 'Back to series' : 'View full frame'}
        </button>
        {count > 1 && <button className="panorama__next" type="button"
          onClick={() => commands.current?.step(1)} aria-label="Next photograph">
          <Arrow />
        </button>}
      </div>
    </section>
  )
}
