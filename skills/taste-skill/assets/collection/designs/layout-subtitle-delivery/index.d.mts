import type { Lane, Options as Traces } from '../branch-traces/index.mjs'
import type { Options as Projection } from '../historical-series-splitting-into-forecasts/index.mjs'

export type ChartView = 'progress' | 'forecast'
export interface Scenario {
  /** May include {window} to display the number of intervals actually sampled. */
  name: string
  /** Multiplier applied to the recent average number of approvals per interval. */
  factor: number
}

export interface Options {
  locale: string
  label: string
  project: string
  heading: string
  description: string
  /** Total number to approve in each language. */
  target: number
  divider: string
  showShare: boolean
  view: ChartView
  viewLabel: string
  progressLabel: string
  forecastLabel: string
  /** Templates accept track, target, days, due, approved and remaining in braces. */
  progressTitle: string
  progressBody: string
  /** Includes finish, the first day the cumulative total reaches the target. */
  completeBody: string
  /** Forecasts also accept pace, finish, projected, shortfall and scenario. */
  forecastTitle: string
  readyBody: string
  shortBody: string
  /** Use complete nonnegative integer increments with an identical time unit. */
  tracks: Pick<Traces, 'label' | 'selected' | 'background' | 'track' | 'outline' |
    'text' | 'muted' | 'cutoff' | 'font' | 'captionFont' | 'size' | 'stroke' |
    'duration' | 'deadline' | 'tail' | 'unit' | 'unitSingular' | 'interval' |
    'intake' | 'lanes'>
  forecast: Pick<Projection, 'timeUnit' | 'note' | 'compare' | 'thickness' |
    'opacity' | 'showGrid'> & {
    /** Number of recent intervals used to calculate the baseline pace. */
    window: number
    /** One-based index of the selected scenario. */
    active: number
    /** Up to three comparable rates. */
    scenarios: Scenario[]
    /** Amount of the track color mixed into the historical fill, from 0 to 1. */
    shade: number
  }
  onSelect?: Traces['onSelect']
  onInspect?: Traces['onInspect']
  onView?: (view: ChartView) => void
  onScenario?: (lane: Lane, scenario: Scenario, pace: number, projected: number) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
