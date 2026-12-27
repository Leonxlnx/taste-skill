"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import type { CSSProperties, KeyboardEvent } from "react"
import "./forecast.css"

type Lane = 0 | 1 | 2
type Three<T> = readonly [T, T, T]
export type ForecastOdds = Three<number>
type Odds = ForecastOdds
type Weights = Three<Odds>
const lanes = [0, 1, 2] as const
const times = ["dawn", "noon", "dusk"] as const
export type ForecastTime = (typeof times)[number]

export interface ForecastStep {
  readonly words: Three<string>
  /** One row per topic. Each row gives percentages in word order. */
  readonly odds: readonly [ForecastOdds, ForecastOdds, ...ForecastOdds[]]
  /** Optional follow-up steps in word order. Omit to end the sentence. */
  readonly next?: Three<ForecastStep>
}

export interface ForecastModel extends ForecastStep {
  readonly topics: readonly [string, string, ...string[]]
  readonly before?: string
  readonly after?: string
  readonly topicLabel?: string
  readonly disclosure?: string
}

export interface ForecastProps {
  initialTime?: ForecastTime
  model?: ForecastModel
  className?: string
  style?: CSSProperties
  onChange?: (sentence: string, finished: boolean) => void
}

// Each row is a hand-written example for dawn, noon, then dusk.
const colours = ["pink", "blue", "violet"] as const
const links = ["over", "behind", "above"] as const
const endings: Three<Three<string>> = [
  ["the sea", "the hills", "town"],
  ["us", "the trees", "clouds"],
  ["Paris", "Rome", "Kyoto"],
]
const first: Weights = [[56, 29, 15], [12, 72, 16], [25, 13, 62]]
const second: Three<Weights> = [
  [[34, 19, 47], [19, 45, 36], [53, 26, 21]],
  [[23, 55, 22], [39, 18, 43], [16, 51, 33]],
  [[51, 21, 28], [26, 43, 31], [29, 48, 23]],
]
// Distributions for each preposition, indexed by colour and time.
const last: Three<Three<Weights>> = [
  [
    [[22, 61, 17], [47, 28, 25], [28, 23, 49]],
    [[58, 24, 18], [63, 13, 24], [37, 45, 18]],
    [[19, 46, 35], [37, 19, 44], [46, 36, 18]],
  ],
  [
    [[28, 46, 26], [18, 27, 55], [47, 26, 27]],
    [[13, 26, 61], [22, 14, 64], [34, 24, 42]],
    [[32, 52, 16], [47, 34, 19], [54, 28, 18]],
  ],
  [
    [[18, 26, 56], [51, 28, 21], [45, 17, 38]],
    [[26, 52, 22], [31, 44, 25], [21, 36, 43]],
    [[34, 49, 17], [28, 23, 49], [55, 14, 31]],
  ],
]

function byLane<T>(build: (lane: Lane) => T): Three<T> {
  return [build(0), build(1), build(2)]
}

const sky: ForecastModel = {
  before: "At",
  topics: times,
  after: "the sky turns",
  topicLabel: "time",
  words: colours,
  odds: first,
  next: byLane(colour => ({
    words: links,
    odds: second[colour],
    next: byLane(link => ({
      words: endings[link],
      odds: last[link][colour],
    })),
  })),
}

function checkModel(model: ForecastModel) {
  const text = (value: unknown) => typeof value === "string" && value.trim().length > 0
  if (!Array.isArray(model?.topics) || model.topics.length < 2 || !Array.from(model.topics).every(text)) {
    throw new TypeError("Forecast needs at least two nonempty topic names.")
  }
  const active = new Set<ForecastStep>()
  function visit(step: ForecastStep, path: string) {
    if (active.has(step)) throw new TypeError("Forecast cannot loop at " + path + ".")
    if (!Array.isArray(step?.words) || step.words.length !== 3 || !lanes.every(i => text(step.words[i]))) {
      throw new TypeError(path + ".words must contain three nonempty choices.")
    }
    if (!Array.isArray(step.odds) || step.odds.length !== model.topics.length) {
      throw new RangeError(path + ".odds needs one row per topic.")
    }
    for (const [i, row] of step.odds.entries()) {
      if (!Array.isArray(row) || row.length !== 3 || !lanes.every(j => Number.isFinite(row[j]) && row[j] >= 0)
        || Math.abs(row[0] + row[1] + row[2] - 100) > 1e-8) {
        throw new RangeError(path + ".odds[" + i + "] needs three finite, nonnegative percentages totaling 100.")
      }
    }
    if (step.next === undefined) return
    if (!Array.isArray(step.next) || step.next.length !== 3) {
      throw new RangeError(path + ".next needs one step per word.")
    }
    active.add(step)
    for (const i of lanes) visit(step.next[i], path + ".next[" + i + "]")
    active.delete(step)
  }
  visit(model, "Forecast model")
  return model
}

interface Scene {
  time: number
  route: Lane[]
}

function readScene(model: ForecastModel, time: number, route: Lane[]) {
  let step: ForecastStep = model
  let selected: Lane | undefined
  const pieces: string[] = []
  for (const lane of route) {
    pieces.push(step.words[lane])
    if (!step.next) {
      selected = lane
      break
    }
    step = step.next[lane]
  }
  const finished = selected !== undefined
  const prompt = [model.before, model.topics[time], model.after, ...pieces].filter(Boolean)
  const sentence = prompt.join(" ") + (finished ? "." : "")
  return { sentence, pieces, selected, finished, words: step.words, odds: step.odds[time] }
}

// The fabric is sampled in horizontal sections. A change at the inlet reaches
// the ends a fraction of a second later. Every section still carries 100%.
const sections = 8
const duration = 840
interface Section {
  odds: Odds
  bend: number
  twist: number
}
const still = (odds: Odds): Section[] =>
  Array.from({ length: sections + 1 }, () => ({ odds, bend: 0, twist: 0 }))

function useStream(odds: Odds, time: number) {
  const [frame, render] = useState(() => still(odds))
  const live = useRef(frame)
  const previous = useRef(odds)

  useEffect(() => {
    if (previous.current === odds) return
    previous.current = odds
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const from = live.current
    const started = performance.now()
    let task = 0
    function stop() {
      cancelAnimationFrame(task)
      motion.removeEventListener("change", check)
      document.removeEventListener("visibilitychange", check)
    }
    function settle() {
      stop()
      live.current = still(odds)
      render(live.current)
    }
    function check() {
      if (motion.matches || document.hidden) settle()
    }
    function advance(now: number) {
      const progress = Math.min(1, Math.max(0, (now - started) / duration))
      if (progress === 1) return settle()
      live.current = from.map((row, i) => {
        const t = i / sections
        const step = Math.max(0, Math.min(1, (progress - t * 0.28) / 0.72))
        const ease = step * step * (3 - 2 * step)
        const carry = 1 - ease
        const pulse = Math.sin(Math.PI * step)
        const phase = Math.PI * (progress * 2 - t * 1.6 + time * 0.63)
        return {
          odds: [
            row.odds[0] * carry + odds[0] * ease,
            row.odds[1] * carry + odds[1] * ease,
            row.odds[2] * carry + odds[2] * ease,
          ] as Odds,
          bend: row.bend * carry + 0.043 * pulse * Math.sin(phase),
          twist: row.twist * carry + 0.065 * pulse * Math.cos(phase),
        }
      })
      render(live.current)
      task = requestAnimationFrame(advance)
    }
    if (motion.matches || document.hidden) {
      settle()
      return
    }
    motion.addEventListener("change", check)
    document.addEventListener("visibilitychange", check)
    task = requestAnimationFrame(advance)
    return stop
  }, [odds, time])

  return frame
}

// Each pair describes the ends of one cross-section in a 1200 × 400 plane.
// We loft a family of curves between them, including the two silhouettes.
type Point = [number, number]
const profile = Array.from({ length: sections + 1 }, (_, i) => {
  const t = i / sections
  const arc = Math.sin(Math.PI * t)
  return {
    t, flow: t * t * (3 - 2 * t), swell: arc * arc,
    roll: Math.sin(Math.PI * 2 * t), swing: Math.cos(Math.PI * t),
  }
})

function cut(frame: Section[], lane: Lane) {
  return profile.map(({ t, flow, swell, roll, swing }, i) => {
    const { odds, bend, twist } = frame[i]
    const mass = odds[lane] / 100
    const offset = (lane === 0 ? 0 : lane === 1 ? odds[0] : 100 - odds[2]) / 100
    const inlet = 0.5 + 0.197 * (offset + mass / 2 - 0.5)
    const exit = (lane + 0.5) / 3
    const cx = inlet + (exit - inlet) * flow
      + swell * (0.088 * swing + 0.019 * (lane - 1) + bend)
    // Scale all three outlets together when a single word takes nearly 100%.
    const outlet = Math.min(0.402, 30.4 / Math.max(...odds))
    const presence = Math.min(1, mass / 0.12)
    const span = (0.197 + (outlet - 0.197) * flow) * mass + swell * (0.035 + mass * 0.035) * presence
    const tilt = (-(0.036 + mass * 0.14) * roll + twist * swell) * presence
    return { cx: cx * 1200, cy: t * 400, span: span * 1200, rise: tilt * 400 }
  })
}

// Cubic Hermite interpolation keeps tangents smooth through the moving fold.
function strand(rows: ReturnType<typeof cut>, across: number): Point[] {
  const points: Point[] = rows.map(r => [r.cx + across * r.span, r.cy + across * r.rise])
  const bezier: Point[] = [points[0]]
  for (let i = 0; i < sections; i++) {
    const [x0, y0] = points[i]
    const [x1, y1] = points[i + 1]
    const prev = points[i - 1] ?? [x1, 2 * y0 - y1]
    const next = points[i + 2] ?? [x0, 2 * y1 - y0]
    bezier.push(
      [x0 + (x1 - prev[0]) / 6, y0 + (y1 - prev[1]) / 6],
      [x1 - (next[0] - x0) / 6, y1 - (next[1] - y0) / 6],
      points[i + 1],
    )
  }
  return bezier
}

function loom(frame: Section[], lane: Lane) {
  const rows = cut(frame, lane)
  const left = strand(rows, -0.5)
  const right = strand(rows, 0.5)
  const end = left.length - 1
  function line(u: number, reverse = false) {
    let data = reverse ? "L" : "M"
    for (let i = 0; i <= end; i++) {
      const index = reverse ? end - i : i
      const a = left[index]
      const b = right[index]
      const x = Math.round((a[0] + (b[0] - a[0]) * u) * 10) / 10
      const y = Math.round((a[1] + (b[1] - a[1]) * u) * 10) / 10
      data += (i === 0 ? "" : i === 1 ? "C" : " ") + x + " " + y
    }
    return data
  }
  const sheet = line(0) + line(1, true) + "Z"
  let threads = ""
  let pleats = ""
  for (let i = 1; i < 48; i++) {
    if (i % 4 === 0) pleats += line(i / 48)
    else threads += line(i / 48)
  }
  return { sheet, threads, pleats }
}

const dyes: Three<readonly string[]> = [
  ["#ff96c1", "#fb3f97", "#bc0761", "#f93087", "#ff8fc4", "#fc287f", "#e80967"],
  ["#a9dfff", "#50b5ff", "#0c6bff", "#1645eb", "#45b7ff", "#0c80ff", "#2460fa"],
  ["#c2aaff", "#9674ff", "#7135fa", "#481cc9", "#a57bff", "#7955ff", "#5a29dc"],
]

function Silk({ frame, choose }: { frame: Section[], choose: (lane: Lane) => void }) {
  const uid = useId().replace(/:/g, "")
  return (
    <svg className="fc-silk" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        {lanes.map(lane => (
          <linearGradient key={lane} id={uid + lane} x1={lane === 0 ? "0%" : "36%"} y1="0%" x2={lane === 0 ? "23%" : "57%"} y2="100%">
            {dyes[lane].map((colour, i) => (
              <stop key={i} offset={[0, 0.14, 0.32, 0.49, 0.7, 0.86, 1][i]} stopColor={colour} />
            ))}
          </linearGradient>
        ))}
      </defs>
      {([2, 1, 0] as const).map(lane => {
        const { sheet, threads, pleats } = loom(frame, lane)
        return (
          <g className="fc-stream" key={lane} data-lane={lane} onClick={() => choose(lane)}
            visibility={frame.every(row => row.odds[lane] === 0) ? "hidden" : undefined}>
            <path fill={"url(#" + uid + lane + ")"} d={sheet} />
            <path fill="none" stroke="#fff" strokeWidth="1.08" strokeOpacity=".31" d={threads} />
            <path fill="none" stroke="#fff" strokeWidth="1.15" strokeOpacity=".57" d={pleats} />
          </g>
        )
      })}
    </svg>
  )
}

function SwitchGlyph() {
  return (
    <svg className="fc-switch-glyph" viewBox="0 0 28 28" fill="none" stroke="currentColor"
      strokeWidth="2.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9h21l-5-5M25 19H4l5 5" />
    </svg>
  )
}

function percent(value: number) {
  if (value > 0 && value < 0.01) return "<0.01%"
  if (value > 99.99 && value < 100) return ">99.99%"
  return Number(value.toFixed(2)) + "%"
}

export function Forecast({ initialTime, model = sky, onChange, className = "", style }: ForecastProps) {
  const lesson = useMemo(() => checkModel(model), [model])
  const { topics, before, after, topicLabel = "topic", disclosure = "These numbers are examples." } = lesson
  const start = initialTime === undefined ? 0 : Math.max(0, topics.indexOf(initialTime))
  const [scene, setScene] = useState<Scene>(() => ({ time: start, route: [] }))
  const time = scene.time < topics.length ? scene.time : start
  const { sentence, pieces, selected, finished, words, odds } = readScene(lesson, time, scene.route)
  const route = scene.route.slice(0, pieces.length)
  const frame = useStream(odds, time)
  const terminal = frame[sections].odds
  const left = Math.round(terminal[0])
  const boundary = Math.max(left, Math.round(100 - terminal[2]))
  const pct = terminal === odds ? odds : [left, boundary - left, 100 - boundary]
  const changeTime = useRef<HTMLButtonElement>(null)
  const nextTime = (time + 1) % topics.length

  function replace(next: Scene) {
    setScene(next)
    const result = readScene(lesson, next.time, next.route)
    onChange?.(result.sentence, result.finished)
  }
  function cycle(step = 1) {
    replace({ time: (time + step + topics.length) % topics.length, route })
  }
  function move(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault()
      cycle(event.key === "ArrowLeft" ? -1 : 1)
    }
  }
  function choose(lane: Lane) {
    if (selected === lane) return
    replace({ time, route: [...(finished ? route.slice(0, -1) : route), lane] })
  }
  function undo() {
    if (route.length === 1) changeTime.current?.focus({ preventScroll: true })
    replace({ time, route: route.slice(0, -1) })
  }
  function reset() {
    changeTime.current?.focus({ preventScroll: true })
    replace({ time: start, route: [] })
  }

  return (
    <section className={("fc-forecast " + className).trim()} style={style}
      aria-label="Next-word probabilities" data-time={topics[time]} data-step={route.length}>
      <div className="fc-layout">
        <div className="fc-prompt">
          <span className="fc-phrase">{before && before + " "}
            <button type="button" className="fc-time" ref={changeTime}
              aria-label={topics[time] + ". Change the " + topicLabel + " to " + topics[nextTime]}
              onClick={() => cycle()} onKeyDown={move}>
              <span className="fc-time-text" key={time}>{topics[time]}</span>
              <SwitchGlyph />
            </button>
          </span>
          {after && <>{" "}<span className="fc-phrase">{after}</span></>}
          {pieces.map((piece, i) => (
            <span className="fc-piece" key={i + piece} data-lane={i === 0 ? route[0] : undefined}>
              {" "}{piece}{finished && i === pieces.length - 1 ? "." : ""}
            </span>
          ))}
          {!finished && <span className="fc-cursor" aria-hidden="true" />}
        </div>
        <div className="fc-graphic">
          <Silk frame={frame} choose={choose} />
          <div className="fc-options" role="group" aria-label={finished ? "Change the ending" : "Choose the next words"}>
            {lanes.map(lane => (
              <button type="button" key={lane} className="fc-option" data-lane={lane}
                aria-label={words[lane] + ", " + odds[lane] + " percent"}
                aria-pressed={finished ? selected === lane : undefined}
                onClick={() => choose(lane)}>
                <span className="fc-word" key={words[lane]}>{words[lane]}</span>
                <span className="fc-amount">{percent(pct[lane])}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="fc-caption">
          {route.length > 0 ? (
            <div className="fc-edit">
              <button type="button" className="fc-undo" onClick={undo}>
                <svg viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8"
                  strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M8 3 3 8l5 5M3 8h10a6 6 0 0 1 0 12h-2" />
                </svg>
                Undo
              </button>
              <button type="button" className="fc-reset" onClick={reset}>Start again</button>
            </div>
          ) : <span className="fc-instruction">Change the {topicLabel} or pick a word.</span>}
          {disclosure && <span className="fc-disclosure">{disclosure}</span>}
        </div>
        <div role="status" aria-atomic="true" className="fc-status">
          {sentence}{!finished && ". Choose from " + words.map((w, i) => w + ", " + odds[i] + " percent").join(". ")}
        </div>
      </div>
    </section>
  )
}
