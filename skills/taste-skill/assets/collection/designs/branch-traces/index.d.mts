export interface Lane {
  title: string
  color: string
  /** Fraction of the available branch stagger, from 0 to 1. */
  offset: number
  /** One-based intervals to mark on the branch and chart. */
  markers: number[]
  /** Nonnegative quantities per interval. The component computes cumulative totals. */
  counts: number[]
}

export interface Options {
  label: string
  showBranches: boolean
  showPlot: boolean
  interactive: boolean
  /** Zero-based index of the initially selected lane. */
  selected: number
  /** Width share of the branch diagram when the two views sit side by side. */
  branchWidth: number
  background: string
  track: string
  outline: string
  text: string
  muted: string
  cutoff: string
  font: string
  captionFont: string
  /** Relative label scale. */
  size: number
  /** Plot and connection stroke in CSS pixels. */
  stroke: number
  /** Time for the selected connection to light up, in milliseconds. */
  duration: number
  /** Deadline interval. Set to zero to omit the deadline. */
  deadline: number
  /** Visible intervals beyond the last event. */
  tail: number
  unit: string
  unitSingular?: string
  interval: string
  /** Short milestone names beneath the incoming track. */
  intake: string[]
  lanes: Lane[]
  onSelect?: (lane: Lane, index: number) => void
  onInspect?: (lane: Lane, interval: number, count: number, cumulative: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
