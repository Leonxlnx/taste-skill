export interface IntervalPoint {
  label: string
  value: number
}

export interface IntervalLabels {
  start?: string
  end?: string
  marker?: string
  low?: string
  high?: string
  expand?: string
  back?: string
}

export interface IntervalOptions<Point extends IntervalPoint = IntervalPoint> {
  /** At least two labeled observations with finite, nonnegative values. */
  points: readonly Point[]
  /** Inclusive, zero-based bounds defaulting to the full series. */
  start?: number
  end?: number
  /** Selected index, defaulting to the midpoint rounded down. */
  marker?: number
  ticks?: readonly number[]
  /** Ascending positive integer steps for horizontal labels. */
  strides?: readonly number[]
  format?: (value: number) => string
  /** Short numeric labels. Defaults to format. */
  scale?: (value: number) => string
  tick?: (point: Point, step: number) => string
  labels?: IntervalLabels
}

/** Cleanup disconnects the resize observer and removes the chart. */
export declare function mount<Point extends IntervalPoint = IntervalPoint>(
  root: HTMLElement,
  options: IntervalOptions<Point>,
): () => void
