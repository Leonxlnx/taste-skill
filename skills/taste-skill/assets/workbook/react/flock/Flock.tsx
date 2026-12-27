'use client'

import { memo, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import './flock.css'

/** One saved observation. All times are seconds from the start of the unedited MP3. */
export interface FlockObservation {
  recording: string
  call: number
  start: number
  end: number
  peakTime: number
  peakHz: number
  label: string
}

export interface FlockProps {
  /** A URL for the same Yellowstone recording. The cue sheet belongs to this file. */
  src?: string
  /** Provide the local recording as a fresh buffer for every request. */
  readAudio: (name: string, signal: AbortSignal) => Promise<ArrayBuffer>
  onSave?: (observation: FlockObservation) => void | Promise<void>
}

const duration = 24.01156
const defaultCall = 8

// The first five columns are measurements. Height and attitude compose a flight
// path and the editable descriptions are example notes, not NPS identifications.
function cue(start: number, end: number, peakTime: number, peakHz: number,
             level: number, height: number, phase: number, label: string) {
  return { start, end, peakTime, peakHz, level, height, phase, label }
}

const calls = [
  cue(0.72, 2.37, 1.68, 922, -33, 54, 1.9, 'Opening calls'),
  cue(2.44, 3.19, 2.81, 813, -28, 72, 4.7, 'Quick rattle'),
  cue(3.20, 4.45, 3.75, 922, -30, 37, 2.5, 'High trill'),
  cue(4.52, 5.86, 4.87, 828, -28, 54, 5.6, 'Two pulses'),
  cue(5.98, 7.38, 6.35, 844, -27, 73, 1.5, 'Long rattle'),
  cue(7.44, 8.91, 7.97, 891, -25, 39, 3.7, 'Building calls'),
  cue(8.95, 10.23, 9.98, 766, -20, 70, 0.6, 'Layered calls'),
  cue(10.25, 11.28, 10.52, 891, -19, 21, 4.2, 'High rattle'),
  cue(11.38, 13.11, 11.81, 766, -18, 46, 1.1, 'Loudest passage'),
  cue(13.13, 14.76, 14.24, 750, -27, 72, 3.8, 'Lower trill'),
  cue(15.10, 15.78, 15.41, 688, -36, 24, 2.1, 'Short call'),
  cue(15.79, 17.16, 15.95, 813, -37, 51, 0.1, 'Fainter pair'),
  cue(18.16, 19.85, 19.30, 719, -38, 37, 4.8, 'Distant calls'),
  cue(20.10, 20.95, 20.48, 766, -40, 62, 1.6, 'Soft rattle'),
  cue(21.22, 22.23, 21.73, 781, -43, 26, 3.4, 'Last phrase'),
]

const pct = (seconds: number) => seconds / duration * 100 + '%'
const interval = (c: typeof calls[number]) => c.start.toFixed(2) + '–' + c.end.toFixed(2) + ' s'
const bound = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x))

// Each wing has an independently hinged hand. Project the span of both bones
// through the bank angle. Primaries trail the arm on the recovery stroke.
function pose(index: number, seconds: number) {
  const phase = calls[index].phase
  const wave = seconds * 2.32 - calls[index].peakTime * 0.37
  const beat = phase + 1.7 * seconds + 0.44 * (Math.sin(wave) - Math.sin(wave - 2.32 * seconds))
  const bank = 0.57 + 0.19 * Math.cos(phase + wave * 0.4)
  const elevation = Math.sin(beat) * 0.91 + 0.09
  const tip = Math.sin(beat - 0.56) * 1.08 + 0.14
  const bodyY = -2.6 * Math.sin(beat - 1.25) + Math.cos(wave) * 2
  const pitch = -4 - 3.2 * Math.cos(wave * 0.37) - 2.4 * Math.sin(beat)
  const wing = (side: number) => {
    const inner = elevation + side * bank
    const outer = tip + side * bank
    const shear = -side * 0.51 * Math.cos(inner)
    const stretch = Math.sin(inner)
    const wrist = 7 - shear * 59
    const wristY = -4 - stretch * 59
    return [
      `matrix(1 0 ${shear} ${stretch} 7 -4)`,
      `matrix(1 0 ${-side * 0.63 * Math.cos(outer)} ${Math.sin(outer)} ${wrist} ${wristY})`,
    ]
  }
  return [`translate(0 ${bodyY}) rotate(${pitch})`, ...wing(1), ...wing(-1)]
}

function useFlight(still: boolean) {
  const flock = useRef<HTMLDivElement>(null)
  const elapsed = useRef(0)
  useEffect(() => {
    const field = flock.current
    if (!field) return
    if (still) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const birds = Array.from(field.querySelectorAll('[data-crane]'), element =>
      Array.from(element.querySelectorAll('[data-joint]')))
    let frame = 0
    let time = elapsed.current
    let last = 0
    let visible = true
    function display() {
      birds.forEach((joints, i) => {
        const transforms = pose(i, time)
        joints.forEach((node, j) => node.setAttribute('transform', transforms[j]))
      })
    }
    function tick(now: number) {
      if (now - last >= 1000 / 30) {
        time += last ? Math.min(0.08, (now - last) / 1000) : 0
        last = now
        display()
      }
      frame = requestAnimationFrame(tick)
    }
    function refresh() {
      cancelAnimationFrame(frame)
      last = 0
      if (motion.matches) {
        time = 0
        display()
      } else if (visible && !document.hidden) {
        frame = requestAnimationFrame(tick)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      refresh()
    })
    observer.observe(field)
    motion.addEventListener('change', refresh)
    document.addEventListener('visibilitychange', refresh)
    refresh()
    return () => {
      elapsed.current = time
      observer.disconnect()
      motion.removeEventListener('change', refresh)
      document.removeEventListener('visibilitychange', refresh)
      cancelAnimationFrame(frame)
    }
  }, [still])
  return flock
}

// Print the separate flight feathers from root to tip. Long dark vanes have
// a narrow pale shaft and a split at the trailing edge.
function Primaries() {
  const feathers = [[-79, -15], [-77, -27], [-72, -40], [-66, -53],
    [-58, -63], [-48, -71], [-37, -78], [-25, -81], [-13, -79], [-2, -74], [7, -64]]
  return <>
    <path fill="#192e32" d="M1 3 Q15-18-3-54 C-33-76-65-43-70-14 L-51 9Z" />
    {feathers.map(([x, y], i) => {
      const root = -45 + i * 4.45
      const length = Math.hypot(x - root, y)
      return <g key={i} transform={`translate(${root} 1) rotate(${Math.atan2(x - root, -y) * 180 / Math.PI}) scale(1 ${length / 80})`}>
        <path d="M-5 5 Q-11-18-6-49 L-4-46 Q-6-72 0-80 Q8-71 7-44 Q10-14 3 3Z"
          fill={i % 3 === 1 ? '#203137' : '#152a30'} stroke="#122328" strokeWidth="1.1" />
        <path d="M0-2 Q4-43 0-74 L2-40 3-17Z" fill="#849390" opacity=".69" />
      </g>
    })}
    <path fill="#7c8a83" d="M2 5 Q10-9 2-37 Q0-36-2-29 Q-8-38-11-29 Q-17-35-20-26 Q-29-30-30-21 Q-37-22-39-15 Q-55-18-53-4 L-46 6Z" />
    <path fill="#b5b4a1" d="M1 4 Q7-5-1-26 L-3-16 Q-9-24-11-15 Q-16-22-18-11 Q-25-16-31-8 L-43-4 L-41 5Z" />
    <path fill="#eee2c3" d="M1 5 Q6-3 0-22 L-2-10 Q-10-10-12-5 L-23 3Z" />
  </>
}

function CraneParts({ id }: { id: string }) {
  return <svg className="fl-definitions" aria-hidden="true" width="0" height="0">
    <defs>
      <g id={id + 'arm'}>
        <path fill="#1d3236" d="M-1 0 C-4-23 4-36 0-59 L-51-60 Q-81-49-91-30 Q-90-22-84-25 Q-88-13-77-17 Q-79-9-70-9 Q-71-4-61-4 L-34 2Z" />
        {Array.from({ length: 10 }, (_, n) =>
          <path key={n} transform={`translate(${-n * 1.44} ${-n * 5.25})`}
            d="M-13 0 Q-44 1-63-4 Q-65-6-59-8 Q-31-11-10-8Z"
            stroke="#2d4445" strokeWidth=".8" fill={n % 2 ? '#435657' : '#34494d'} />)}
        <path fill="#788985" d="M4 3 C9-21 0-33 3-59 L-45-59 Q-66-52-54-47 Q-69-41-55-38 Q-67-31-52-29 Q-62-23-50-21 Q-58-15-47-13 Q-58-8-45-5 L-33 1Z" />
        <path fill="#a8ac9d" d="M6 4 Q9-29 3-60 L-18-60 Q-45-50-33-45 Q-50-40-35-37 Q-47-32-37-28 Q-49-22-33-17 Q-45-10-34-5Z" />
        <path fill="#dfd7ba" d="M8 3 Q11-26 1-60 L-3-60 Q-5-41-22-35 L-12-34 Q-29-22-21-19 L-13-18 Q-30-11-25-8Z" />
        <path fill="#fff0d0" d="M9 0 C14-17 1-50 2-60 L-1-58 Q3-24 0-21 L-11-15 L1-17 L-5-9Z" />
      </g>
      <g id={id + 'hand'}><Primaries /></g>
      <g id={id + 'body'}>
        <path d="M-21 6 L-68 5 -118 2 -137-1 -119 4 -144 6 -119 7 -66 9 -34 11 M-31 13 L-76 16 -124 13 -142 14 -124 16 -139 20 -120 18 -77 20 -30 16"
          fill="#203233" />
        <path fill="none" stroke="#847969" strokeWidth="1.5" d="M-43 7 L-69 7 -116 4 M-44 14 L-73 18 -119 15" />
        <path fill="#263e40" d="M-21-11 Q-43-9-67-16 L-60-8 -72-9 -63-4 -74-3 -61 2 -68 4 -43 7 -19 11Z" />
        <path fill="#526464" d="M-53-9 Q-24-23 17-11 Q46-6 68-4 Q89-5 98-10 L105-2 Q82 4 54 5 Q40 6 25 12 Q-20 27-48 5Z" />
        <path fill="#929d94" d="M-51-9 Q-24-20-1-14 Q40-3 62-4 Q88-5 98-10 L102-4 Q71 4 43 2 Q24 3 18 10 Q-7 13-27 6 L-51-1 -44-3Z" />
        <path fill="#d2c3a7" d="M-54-9 C-19-20 0-18 25-8 Q53-3 72-5 L54-3 19-4 9 2 -11-7 -26-5 -19-10 -37-7 -31-11Z" />
        <path fill="#f3e7cb" d="M10-14 Q43-4 65-6 Q85-7 100-13 Q87-6 73-4 Q52-1 28-5Z" />
        <path fill="#273c3e" d="M94-8 Q98-16 108-17 Q116-16 119-10 L115-5 Q109-1 101-3 L91-1Z" />
        <path fill="#f4e3bf" d="M85-4 Q97-8 100-13 Q106-11 110-12 L114-7 Q103-5 85-4" />
        <path fill="#c53422" d="M99-13 Q104-21 114-17 L119-12 112-10 Q107-14 99-13Z" />
        <path fill="#192c30" d="M116-13 L148-7 116-6Z" />
        <path fill="#d1ad71" d="M116-12 L147-7 117-10Z" />
        <circle cx="111" cy="-11" r="2.4" fill="#f0c45d" />
        <circle cx="111.5" cy="-11" r="1.4" fill="#0c1e1f" />
      </g>
    </defs>
  </svg>
}

const Crane = memo(function Crane({ id, index }: { id: string; index: number }) {
  const initial = pose(index, 0)
  return <svg viewBox="-150 -150 300 300" data-crane="" aria-hidden="true">
    <g data-joint="" transform={initial[0]}>
      <use data-joint="" href={'#' + id + 'arm'} transform={initial[1]} />
      <use data-joint="" href={'#' + id + 'hand'} transform={initial[2]} />
      <use href={'#' + id + 'body'} />
      <use data-joint="" href={'#' + id + 'arm'} transform={initial[3]} />
      <use data-joint="" href={'#' + id + 'hand'} transform={initial[4]} />
    </g>
  </svg>
})

// A short-time Fourier transform of the actual recording. Only the analysis
// copy is resampled. Keep the original sample rate for every audition.
async function analysisCopy(original: AudioBuffer) {
  try {
    const render = new OfflineAudioContext(1, Math.ceil(original.duration * 8000), 8000)
    const source = render.createBufferSource()
    source.buffer = original
    source.connect(render.destination)
    source.start()
    return await render.startRendering()
  } catch {
    return original
  }
}

function printSpectrum(canvas: HTMLCanvasElement, buffer: AudioBuffer, signal: AbortSignal) {
  const size = buffer.sampleRate === 8000 ? 512 : 2048
  const samples = buffer.getChannelData(0)
  const width = 1200
  const low = Math.round(300 * size / buffer.sampleRate)
  const high = Math.round(2600 * size / buffer.sampleRate)
  canvas.width = width
  canvas.height = high - low
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const pixels = ctx.createImageData(width, high - low)
  const re = new Float32Array(size)
  const im = new Float32Array(size)
  const hann = new Float32Array(size)
  const order = new Uint16Array(size)
  const cos = new Float32Array(size / 2)
  const sin = new Float32Array(size / 2)
  for (let k = 0; k < size; k++) {
    const angle = k * 2 * Math.PI / size
    hann[k] = (1 - Math.cos(k * 2 * Math.PI / (size - 1))) / size
    if (k < size / 2) {
      cos[k] = Math.cos(angle)
      sin[k] = -Math.sin(angle)
    }
    order[k] = (order[k >> 1] >> 1) | ((k & 1) * size / 2)
  }
  function column(x: number) {
    const first = Math.round(buffer.sampleRate * duration * x / width) - size / 2
    im.fill(0)
    for (let n = 0; n < size; n++) re[order[n]] = (samples[first + n] || 0) * hann[n]
    for (let half = 1; half < size; half *= 2) {
      const stride = size / (half * 2)
      for (let base = 0; base < size; base += half * 2) {
        for (let n = 0; n < half; n++) {
          const a = base + n
          const b = a + half
          const w = n * stride
          const r = re[b] * cos[w] - im[b] * sin[w]
          const i = re[b] * sin[w] + im[b] * cos[w]
          re[b] = re[a] - r
          im[b] = im[a] - i
          re[a] += r
          im[a] += i
        }
      }
    }
    for (let k = low; k < high; k++) {
      const offset = ((high - 1 - k) * width + x) * 4
      const db = 10 * Math.log10(re[k] ** 2 + im[k] ** 2 + 1e-12)
      const ink = bound((db + 74) / 46, 0, 1)
      pixels.data[offset] = 17 + 231 * ink ** 1.52
      pixels.data[offset + 1] = 45 + 195 * ink
      pixels.data[offset + 2] = 41 + 163 * ink
      pixels.data[offset + 3] = 255
    }
  }
  let x = 0
  function draw() {
    if (signal.aborted || !ctx) return
    const start = performance.now()
    do { column(x++) } while (x < width && performance.now() - start < 5)
    if (x < width) requestAnimationFrame(draw)
    else ctx.putImageData(pixels, 0, 0)
  }
  draw()
}

function indexAt(seconds: number) {
  const i = calls.findIndex((call, n) =>
    n === calls.length - 1 || seconds < (call.end + calls[n + 1].start) / 2)
  return Math.max(0, i)
}

type ListenMode = 'recording' | 'clip'
type Status = { mode: ListenMode; state: 'loading' | 'playing' | 'paused'; offset: number }

function useRecording(src: string, readAudio: FlockProps['readAudio'], select: (index: number) => void) {
  const spectrum = useRef<HTMLCanvasElement>(null)
  const cursor = useRef<HTMLSpanElement>(null)
  const audio = useRef<AudioContext | null>(null)
  const buffer = useRef<Promise<AudioBuffer> | null>(null)
  const request = useRef<AbortController | null>(null)
  const voice = useRef<{ node: AudioBufferSourceNode; gain: GainNode; epoch: number } | null>(null)
  const ticket = useRef(0)
  const frame = useRef(0)
  const repeat = useRef(false)
  const [loop, setLoop] = useState(false)
  const [status, setStatus] = useState<Status | null>(null)
  const [error, setError] = useState('')

  function load() {
    if (!buffer.current) {
      setError('')
      const abort = new AbortController()
      request.current = abort
      const origin = Promise.resolve().then(() => readAudio(src, abort.signal))
        .then(bytes => new OfflineAudioContext(1, 1, 44100).decodeAudioData(bytes))
      buffer.current = origin
      origin.then(async decoded => {
        if (abort.signal.aborted) return
        const analysis = await analysisCopy(decoded)
        if (abort.signal.aborted || !spectrum.current) return
        printSpectrum(spectrum.current, analysis, abort.signal)
      }, () => {
        if (abort.signal.aborted) return
        buffer.current = null
        setError('Recording unavailable. Check the audio file.')
      })
    }
    return buffer.current
  }

  function cancel() {
    ++ticket.current
    cancelAnimationFrame(frame.current)
    const active = voice.current
    voice.current = null
    if (!active) return
    active.node.onended = null
    const now = active.gain.context.currentTime
    active.gain.gain.cancelScheduledValues(now)
    active.gain.gain.setTargetAtTime(0, now, 0.002)
    active.node.stop(now + 0.011)
  }

  function stop() {
    cancel()
    setStatus(null)
  }

  useEffect(() => {
    void load()
    return () => {
      request.current?.abort()
      buffer.current = null
      cancel()
      void audio.current?.close()
      audio.current = null
    }
  }, [src, readAudio])

  async function play(mode: ListenMode, index: number, resume?: number) {
    cancel()
    const token = ticket.current
    const clip = calls[index]
    const start = mode === 'recording' ? 0 : clip.start
    const end = mode === 'recording' ? duration : clip.end
    const from = resume !== undefined && resume < end - 0.015 ? resume : start
    setStatus({ mode, state: 'loading', offset: from })
    setError('')
    try {
      // Resume during the gesture, even if the request has not resolved yet.
      const ctx = audio.current ?? (audio.current = new AudioContext())
      const [, decoded] = await Promise.all([ctx.resume(), load()])
      if (token !== ticket.current) return
      function sound(offset: number) {
        const node = ctx.createBufferSource()
        const gain = ctx.createGain()
        const now = ctx.currentTime
        const length = (mode === 'recording' ? decoded.duration : Math.min(end, decoded.duration)) - offset
        node.buffer = decoded
        node.connect(gain).connect(ctx.destination)
        gain.gain.setValueAtTime(0, now)
        gain.gain.linearRampToValueAtTime(1, now + 0.005)
        gain.gain.setValueAtTime(1, now + length - 0.01)
        gain.gain.linearRampToValueAtTime(0, now + length)
        const epoch = now - offset
        voice.current = { node, gain, epoch }
        let current = -1
        function update() {
          const seconds = bound(ctx.currentTime - epoch, offset, end)
          if (cursor.current) cursor.current.style.left = pct(seconds)
          if (mode === 'recording') {
            const next = indexAt(seconds)
            if (next !== current) select(next)
            current = next
          }
          frame.current = requestAnimationFrame(update)
        }
        node.onended = () => {
          node.disconnect()
          gain.disconnect()
          if (ticket.current !== token) return
          cancelAnimationFrame(frame.current)
          voice.current = null
          if (mode === 'clip' && repeat.current) sound(start)
          else setStatus(null)
        }
        node.start(now, offset, length)
        update()
        setStatus({ mode, state: 'playing', offset })
      }
      sound(from)
    } catch {
      if (token !== ticket.current) return
      stop()
      setError('Cannot play the recording. Check the audio file and try again.')
    }
  }

  function toggle(mode: ListenMode, index: number) {
    if (status?.mode !== mode) return void play(mode, index)
    if (status.state === 'loading') return stop()
    if (status.state === 'paused') return void play(mode, index, status.offset)
    const active = voice.current
    if (active) {
      const offset = active.gain.context.currentTime - active.epoch
      cancel()
      setStatus({ mode, state: 'paused', offset })
    }
  }

  function toggleLoop() {
    repeat.current = !repeat.current
    setLoop(repeat.current)
  }

  return { spectrum, cursor, status, error, play, toggle, stop, loop, toggleLoop, load }
}

const icons = {
  play: 'M6.5 3.8 20 12 6.5 20.2Z',
  pause: 'M5.5 4H10V20H5.5ZM14 4H18.5V20H14Z',
  stop: 'M5 5H19V19H5Z',
  previous: 'M15.5 5 8.5 12 15.5 19',
  next: 'M8.5 5 15.5 12 8.5 19',
  repeat: 'M4 11V9Q4 6 7 6H19M15.5 2.5 19 6 15.5 9.5M20 13V15Q20 18 17 18H5M8.5 14.5 5 18 8.5 21.5',
  edit: 'M4 20 5.2 14.8 16.3 3.7Q17.5 2.5 18.7 3.7L20.3 5.3Q21.5 6.5 20.3 7.7L9.2 18.8 4 20ZM14.3 5.7 18.3 9.7',
  bookmark: 'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17 6 21Z',
  check: 'M4 12 9 17 20 6',
}

function Icon({ name }: { name: keyof typeof icons }) {
  const solid = name === 'pause' || name === 'play' || name === 'stop'
  return <svg viewBox="0 0 24 24" fill={solid ? 'currentColor' : 'none'} aria-hidden="true"
    width="22" height="22" stroke={solid ? 'none' : 'currentColor'} strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>
}

function transport(mode: ListenMode, status: Status | null) {
  if (status?.mode !== mode) return { icon: 'play', text: 'Play' } as const
  if (status.state === 'loading') return { icon: 'stop', text: 'Cancel' } as const
  if (status.state === 'paused') return { icon: 'play', text: 'Resume' } as const
  return { icon: 'pause', text: 'Pause' } as const
}

/** Selection follows the recording. A clip interrupts any other playback. */
function Field({ src, readAudio, onSave }: FlockProps & { src: string }) {
  const id = 'fl' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [selected, select] = useState(defaultCall)
  const [labels, setLabels] = useState(() => calls.map(c => c.label))
  const [saved, setSaved] = useState<Record<number, string>>({})
  const [saving, setSaving] = useState<number | null>(null)
  const [saveError, setSaveError] = useState('')
  const [still, setStill] = useState(false)
  const field = useFlight(still)
  const viewport = useRef<HTMLDivElement>(null)
  const recording = useRecording(src, readAudio, select)
  const active = calls[selected]
  const at = pct(active.peakTime)
  const short = transport('clip', recording.status)
  const full = transport('recording', recording.status)
  const currentLabel = labels[selected].trim()
  const kept = saved[selected] === currentLabel
  const playingAll = recording.status?.mode === 'recording' && recording.status.state !== 'paused'

  // Keep the landscape at an illustrated scale on phones. Only the sky pans,
  // and a user's manual pan remains in place until the selection changes.
  useLayoutEffect(() => {
    const view = viewport.current
    if (!view) return
    const center = () => {
      const left = view.scrollWidth * active.peakTime / duration - view.clientWidth / 2
      view.scrollLeft = Math.max(0, left)
    }
    const resize = new ResizeObserver(center)
    resize.observe(view)
    center()
    return () => resize.disconnect()
  }, [active])

  function choose(index: number, listen: boolean) {
    select(index)
    if (listen) void recording.play('clip', index)
    else recording.stop()
  }

  function navigate(event: KeyboardEvent, focusBird: boolean) {
    const step: Record<string, number> = {
      ArrowLeft: selected - 1, ArrowDown: selected - 1,
      ArrowRight: selected + 1, ArrowUp: selected + 1,
      Home: 0, End: calls.length - 1,
    }
    if (event.key === 'Escape') {
      recording.stop()
      return
    }
    if (!(event.key in step)) return
    event.preventDefault()
    const index = bound(step[event.key], 0, calls.length - 1)
    choose(index, false)
    if (focusBird) {
      field.current?.querySelectorAll<HTMLButtonElement>('.fl-bird')[index]?.focus({ preventScroll: true })
    }
  }

  function edit(value: string) {
    setLabels(previous => previous.map((label, i) => i === selected ? value : label))
    setSaveError('')
  }

  async function save() {
    if (!currentLabel || kept || saving !== null) return
    setSaving(selected)
    setSaveError('')
    try {
      await onSave?.({
        recording: src, call: selected + 1, label: currentLabel,
        start: active.start, end: active.end, peakTime: active.peakTime, peakHz: active.peakHz,
      })
      setSaved(previous => ({ ...previous, [selected]: currentLabel }))
    } catch {
      setSaveError(`Could not save call ${selected + 1}. Your edit is still here.`)
    } finally {
      setSaving(null)
    }
  }

  return <section className="flock-study" aria-labelledby={id + 'title'}>
    <div className="fl-scene">
      <header className="fl-header">
        <h1 id={id + 'title'}>Sandhill cranes</h1>
        <p>Yellowstone National Park <span>·</span> May 17, 2007</p>
        <button type="button" className="fl-all" onClick={() => recording.toggle('recording', selected)}
          aria-label={full.text + ' full recording, 24 seconds'}>
          <span><Icon name={full.icon} /></span>
          <span>{full.text}{full.text === 'Play' ? ' all' : ''} <span>24 s</span></span>
        </button>
      </header>
      <div className="fl-viewport" ref={viewport} tabIndex={-1}>
        <div className="fl-sky" ref={field}>
          <Landscape id={id} />
          <CraneParts id={id} />
          <div role="group" className="fl-flight" aria-label="Call clips. Use arrow keys to select, then Enter to listen."
            onKeyDown={e => navigate(e, true)}>
            <span className="fl-sun" data-high={active.height < 30} data-title={selected === 2 || selected === 5}
              data-player={selected === calls.length - 1}
              style={{ left: at, top: active.height + '%' }} />
            {calls.map((call, i) => {
              const chosen = i === selected
              const scale = 104 + (call.level + 43) * 3.05
              const edge = Math.min(call.peakTime, duration - call.peakTime) * 198 / duration
              // In the panning view, ease neighbouring birds away from the
              // selection. The chosen bird remains fixed at its peak time.
              const distance = Math.abs(call.peakTime - active.peakTime) * 100 / duration
              const space = Math.min(10.8 - distance, edge / 2 - scale / 28.8)
              const shift = Math.abs(call.height - active.height) < 34
                ? Math.sign(i - selected) * Math.max(0, space) : 0
              return <button type="button" key={call.start} className="fl-bird"
                data-high={call.height < 30} data-title={(i === 2 || i === 5) && chosen}
                data-player={i === calls.length - 1 && chosen}
                style={{
                  left: pct(call.peakTime), top: call.height + '%',
                  marginLeft: `calc(var(--disperse, 0) * ${shift}%)`,
                  width: chosen ? `min(21.65cqw, 48cqh, ${edge}cqw)` : `min(${scale / 14.4}cqw, ${scale / 6.4}cqh)`,
                }}
                tabIndex={chosen ? 0 : -1}
                aria-pressed={chosen}
                aria-label={`Play call ${i + 1}, ${labels[i] || 'untitled'}, ${interval(call)}`}
                onClick={() => choose(i, true)}>
                <Crane id={id} index={i} />
                <span className="fl-hover" aria-hidden="true">{call.start.toFixed(2)} s</span>
              </button>
            })}
          </div>
        </div>
      </div>
    </div>

    <div className="fl-listen">
      <div className="fl-instructions">
        <span><span className="fl-pan">Swipe the sky. </span>Choose a crane to hear a clip.</span>
        <button type="button" className="fl-still" aria-pressed={still}
          onClick={() => setStill(s => !s)}>{still ? 'Resume flight' : 'Pause flight'}</button>
      </div>
      <div className="fl-range">
        <canvas aria-hidden="true" ref={recording.spectrum} />
        <span className="fl-selection" style={{ left: pct(active.start), width: pct(active.end - active.start) }} />
        {calls.map((c, i) => saved[i] && <span key={i} className="fl-saved-mark" style={{ left: pct(c.peakTime) }} />)}
        <span className="fl-cursor" hidden={!recording.status} ref={recording.cursor} />
        <input type="range" min="0" max={duration} step="0.01" value={active.peakTime}
          aria-label="Choose a call by recording time"
          aria-valuetext={`Call ${selected + 1} of ${calls.length}, ${interval(active)}, peak near ${active.peakHz} hertz`}
          onChange={event => choose(indexAt(event.currentTarget.valueAsNumber), false)}
          onKeyDown={e => navigate(e, false)} />
      </div>
      <div className="fl-ticks" aria-hidden="true">
        {[0, 4, 8, 12, 16, 20, 24].map(t => <span key={t} style={{ left: pct(t) }}>{'0:' + String(t).padStart(2, '0')}</span>)}
      </div>

      <form className="fl-controls" onSubmit={event => { event.preventDefault(); void save() }}>
        <div className="fl-transport">
          <button type="button" className="fl-jump" aria-label="Previous call"
            disabled={selected === 0} onClick={() => choose(selected - 1, true)}><Icon name="previous" /></button>
          <button type="button" className="fl-play" aria-label={short.text + ' selected clip'}
            onClick={() => recording.toggle('clip', selected)}><Icon name={short.icon} /></button>
          <button type="button" className="fl-jump" aria-label="Next call"
            disabled={selected === calls.length - 1} onClick={() => choose(selected + 1, true)}><Icon name="next" /></button>
          <button type="button" className="fl-loop" aria-label="Repeat selected clip"
            title="Repeat selected clip" aria-pressed={recording.loop} onClick={recording.toggleLoop}>
            <Icon name="repeat" />
          </button>
        </div>
        <div className="fl-note">
          <label>
            <input type="text" aria-label="Call label" maxLength={42} required
              value={labels[selected]} placeholder="Name this call"
              onChange={event => edit(event.currentTarget.value)}
              onFocus={event => {
                if (playingAll) recording.stop()
                event.currentTarget.select()
              }}
              onKeyDown={event => {
                if (event.key === 'Escape') {
                  edit(saved[selected] ?? active.label)
                  event.currentTarget.blur()
                }
              }} />
            <Icon name="edit" />
          </label>
          <div className="fl-details">
            <span>Call {selected + 1} of {calls.length}</span>
            <span>{interval(active)}</span>
            <span>Peak near {active.peakHz} Hz</span>
          </div>
        </div>
        <button className="fl-save" type="submit"
          disabled={!currentLabel || kept || saving !== null}>
          <Icon name={kept ? 'check' : 'bookmark'} />
          {kept ? 'Saved' : saving === selected ? 'Saving…' : saved[selected] ? 'Save changes' : 'Save call'}
        </button>
      </form>
      {recording.error && <div role="alert" className="fl-error">{recording.error}
        <button type="button" onClick={() => void recording.load()}>Retry</button>
      </div>}
      {saveError && <p role="alert" className="fl-error">{saveError}</p>}
      <div className="fl-credits">
        <span>Audio by Shan Burson / NPS</span>
        <span>Example labels<span aria-live="polite">{Object.keys(saved).length > 0 &&
          ` · ${Object.keys(saved).length} saved this session`}</span></span>
      </div>
    </div>
  </section>
}

export function Flock({ src = './sandhillcrane.mp3', readAudio, onSave }: FlockProps) {
  return <Field key={src} src={src} readAudio={readAudio} onSave={onSave} />
}

export default Flock

// The terrain is an illustration, not a reconstruction of a recording site.
// Keep its irregularities deterministic across hydration and screen sizes.
function randomSource(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function treeLine(seed: number, step: number, scale: number, ground: (x: number) => number) {
  const rand = randomSource(seed)
  const path = []
  for (let x = -20; x < 1460; x += step * (0.55 + rand())) {
    const y = Math.round(ground(x))
    const h = Math.round((0.3 + rand() ** 2) * scale * (0.9 + 0.3 * Math.sin(x / 43)))
    const width = h * (0.12 + rand() * 0.09)
    const lean = Math.round(h * 0.08 * (rand() - 0.5))
    const point = (side: number, t: number) =>
      `${Math.round(x + width * side * t + lean * (1 - t))} ${Math.round(y - h * (1 - t))}`
    path.push('M' + point(0, 0))
    for (const sign of [-1, 1]) {
      for (let i = 1; i < 7; i++) {
        const t = (sign < 0 ? i : 7 - i) / 7
        const a = point(sign * (0.75 + rand() * 0.55), t + 0.1)
        const b = point(sign * 0.44, t - 0.015)
        path.push('L' + (sign < 0 ? a + ' ' + b : b + ' ' + a))
      }
      if (sign < 0) path.push('L' + point(-0.2, 1.15) + ' ' + point(0.13, 1.15))
    }
    path.push('Z')
  }
  return path.join('')
}

function waterCuts() {
  const rand = randomSource(116)
  return Array.from({ length: 135 }, () => {
    const x = Math.round(rand() * 1440)
    const y = Math.round(534 + rand() * 77)
    const w = Math.round(2 + rand() ** 3 * 82)
    return `M${x} ${y}l${w} -1 -${w} 2Z`
  }).join('')
}

function sedge() {
  const rand = randomSource(47)
  const lines = []
  for (let i = 0; i < 460; i++) {
    const x = Math.round(rand() * 1440)
    const fullness = Math.abs(x / 720 - 1) ** 2
    const y = Math.round(624 - fullness * 44 + 12 * Math.sin(x * 0.024))
    const h = Math.round((9 + 102 * fullness) * (0.14 + rand()))
    const dx = Math.round(h * (rand() - 0.4) * 0.86)
    lines.push(`M${x} ${y + 6}q0 -${h / 2} ${dx} -${h}Q${x + 3} ${y - h / 3} ${x + 2} ${y + 6}Z`)
    if (i % 7 === 0) {
      lines.push(`M${x + dx} ${y - h + 8}q-5 -14 ${dx / 2} -24Q${x + dx + 5} ${y - h} ${x + dx} ${y - h + 8}Z`)
    }
  }
  return lines.join('')
}

const Landscape = memo(function Landscape({ id }: { id: string }) {
  const url = (suffix: string) => 'url(#' + id + suffix + ')'
  return <svg className="fl-land" aria-hidden="true" viewBox="0 0 1440 640" preserveAspectRatio="none">
    <defs>
      <linearGradient id={id + 'air'} x2="0" y2="1">
        <stop stopColor="#92b6b0" />
        <stop offset=".37" stopColor="#d2d7b6" />
        <stop offset=".64" stopColor="#f9dda4" />
        <stop offset="1" stopColor="#e9a162" />
      </linearGradient>
      <linearGradient id={id + 'ridge'} x2="0" y2="1">
        <stop stopColor="#788e83" />
        <stop offset="1" stopColor="#dbbd88" />
      </linearGradient>
      <linearGradient id={id + 'pool'}>
        <stop stopColor="#759889" />
        <stop offset=".27" stopColor="#b5bf9e" />
        <stop offset=".52" stopColor="#f7cf82" />
        <stop offset=".77" stopColor="#a8b597" />
        <stop offset="1" stopColor="#67887e" />
      </linearGradient>
      <filter id={id + 'grain'} x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".69" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <pattern id={id + 'paper'} width="170" height="170" patternUnits="userSpaceOnUse">
        <path d="M0 0H170V170H0Z" filter={url('grain')} />
      </pattern>
    </defs>
    <path d="M0 0H1440V640H0Z" fill={url('air')} />
    <g fill="#ffefc2">
      <path opacity=".34" d="M0 191 L182 193 97 195 Q168 198 263 196 L227 200 483 200 348 204 569 208 Q127 205 0 222Z M0 242L350 223 124 241 212 241 0 252Z" />
      <path opacity=".35" d="M1440 97 L1270 102 1394 102 980 120 1325 118 1094 132 1277 126 1166 136 1440 125Z M1440 132L1379 136 1440 138Z M1255 144L932 164 1126 146Z" />
      <path opacity=".47" d="M1440 244 Q1256 250 1210 263 L1084 278 1195 274 1054 293 1309 275 1259 282 1440 272Z M961 303L1332 282 1285 290Z" />
      <path opacity=".6" d="M0 296 L110 315 168 318 153 319 Q362 354 456 350 L368 355 606 370 184 350 280 362 0 337Z M20 365L566 391 273 382Z" />
      <path opacity=".56" d="M1440 346L1238 365 1306 362 1196 375 1053 382 778 404 878 401 754 411 1260 392 1440 375Z" />
    </g>
    <path fill={url('ridge')} d="M0 370L54 385 70 382 111 401 163 406 249 436 303 431 382 454 407 450 449 460 495 450 544 458 584 436 595 439 619 427 644 426 680 413 697 416 743 395 764 402 805 392 823 400 835 398 870 417 931 425 989 402 1001 405 1026 394 1042 398 1110 359 1145 361 1181 340 1199 346 1233 335 1283 350 1339 323 1364 328 1392 310 1411 319 1440 310V550H0Z" />
    <path fill="#f3d9a3" opacity=".8" d="M584 436L681 413 692 420 669 416 633 438 640 427Z M680 428L746 395 743 401 715 414 725 413Z M724 423L759 400 765 403 788 399 754 413 761 406Z M774 428L805 392 840 414 807 404 818 418 803 411Z M1007 431L1110 359 1099 377 1118 364 1101 395 1105 377 1082 396 1087 383Z M1089 413L1181 340 1165 366 1185 352 1154 389 1161 372 1124 389 1149 368Z M1173 373L1233 335 1222 353 1244 347 1223 362 1211 360 1220 350Z M1283 350L1343 320 1326 343 1330 331 1314 352Z M1334 355L1392 310 1384 325 1391 326 1348 360 1372 337Z" />
    <path fill="#677f74" d="M0 390L37 403 63 412 128 424 156 439 171 436 190 445 241 455 279 449 324 459 350 457 462 482 515 482 571 497 680 491 745 478 785 480 851 458 880 462 954 434 1032 437 1114 398 1149 403 1191 392 1271 377 1312 378 1440 326V542H0Z" />
    <path fill="#a4a887" d="M0 432L78 449 223 468 402 472 553 490 648 471 695 473 724 469 859 493 951 478 1154 462 1440 440V534H0Z" />
    <path fill="#cbc098" d="M0 448L114 470 94 462 306 479 653 503 460 502 776 518 0 509ZM1440 416L1010 475 1104 458 942 482 1120 477 883 505 1440 458Z" />
    <g fill="#516f65">
      <path d="M0 453L150 468 320 480 490 500 720 516 905 502 1157 472 1440 452V543H0Z" />
      <path d={treeLine(8, 3.8, 13, x => 520 - Math.abs(720 - x) * 0.094 + 7 * Math.sin(x / 71))} />
    </g>
    <path fill="#234941" d="M0 454L118 471 220 489 371 514 520 538 0 550ZM1440 456L1196 500 1078 517 996 529 879 535 1440 549Z" />
    <path fill="#234941" d={treeLine(113, 7.3, 35, x => 583 - Math.abs(750 - x) * 0.17 + 6 * Math.sin(x / 45))} />
    <path fill={url('pool')} d="M0 532H1440V640H0Z" />
    <path fill="#efddae" opacity=".7" d={waterCuts()} />
    <path fill="#406459" d="M0 521L485 530 389 534 588 538 545 540 82 542 263 549 0 544ZM1440 514L899 530 1011 535 781 538 1198 543 980 549 1440 546Z" />
    <path fill="#21463e" d="M0 529Q148 539 237 540L457 552 317 554 514 565 289 566 425 574 0 562ZM1440 526L1211 533 1299 537 1179 541 1142 552 913 557 1052 559 881 566 1128 563 1038 571 1440 563Z" />
    <path fill="#6a8266" d="M0 554L80 548 375 570 337 576 569 585 614 591 0 604ZM1440 548L1190 564 1123 581 766 596 1072 593 840 601 1440 601Z" />
    <path fill="#163832" d="M0 540L48 545 192 567 166 573 416 590 323 597 596 600 458 604 723 618 0 640ZM1440 540L1288 558 1320 561 1079 590 1140 587 980 608 769 614 1440 640Z" />
    <g fill="#112d29">
      <path d={sedge()} />
      <path d="M0 566Q81 584 132 580T349 600Q502 622 652 617T929 610Q1061 615 1243 580L1440 562V645H0Z" />
    </g>
    <path fill={url('paper')} opacity=".34" d="M0 0H1440V637H0Z" style={{ mixBlendMode: 'soft-light' }} />
  </svg>
})
