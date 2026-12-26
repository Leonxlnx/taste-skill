export type Outcome = 'ok' | 'failed' | 'cancelled'
export type Rate = 0.25 | 0.5 | 1 | 2 | 4
export interface Task {
  readonly id: string
  readonly name?: string
  /** Absolute or relative milliseconds on a single clock. */
  readonly start: number
  readonly end: number
  readonly status: Outcome
  readonly dependency?: string | readonly string[] | null
}
export interface TraceRow extends Task {
  readonly name: string
  readonly dependency: readonly string[]
  readonly ancestors: readonly string[]
  readonly index: number
  readonly radius: number
  readonly width: number
}
export interface Trace {
  readonly origin: number
  readonly duration: number
  readonly rows: readonly TraceRow[]
  readonly events: readonly number[]
  readonly step: number
  readonly ticks: number
  readonly limit: number
  readonly unit: number
  readonly unitName: string
}
export interface ChronicleState {
  readonly trace: Trace
  /** Relative milliseconds from trace.origin. */
  readonly time: number
  readonly budget: number
  readonly selected: string | null
  readonly rate: Rate
  /** Playback stays requested while the dial is offscreen. */
  readonly playing: boolean
}
export interface ChronicleOptions {
  items: readonly Task[]
  time?: number
  budget?: number
  selected?: string | null
  rate?: Rate
  label?: string
  /** Six-digit hex including #. */
  colors?: Partial<Record<Outcome | 'budget', string>>
  /** Called once during mounting and on subsequent changes. */
  onChange?: (state: ChronicleState) => void
}
export interface Chronicle {
  readonly canvas: HTMLCanvasElement
  readonly state: ChronicleState
  play(): void
  pause(): void
  seek(ms: number): void
  step(direction: -1 | 1): void
  select(id: string | null, jumpToEnd?: boolean): void
  setRate(rate: Rate): void
  setBudget(ms: number): void
  setItems(items: readonly Task[]): void
  destroy(): void
}
export function compileTrace(items: readonly Task[]): Trace
export function statusAt(row: Task, time: number): 'waiting' | 'running' | Outcome
export function createChronicle(host: HTMLElement | null, options: ChronicleOptions): Chronicle | null
