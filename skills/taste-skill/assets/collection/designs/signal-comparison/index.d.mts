export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  leftLabel: string
  rightLabel: string
  unit: string
  timeUnit: string
  samples: { time: number; left: number; right: number }[]
  first: number
  ceiling: number
  history: number
  reach: number
  height: number
  stroke: number
  outerStroke: number
  opacity: number
  guide: boolean
  guideInk: string
  spacing: number
  stop: number
  duration: number
  label: string
  playLabel: string
  pauseLabel: string
  differenceLabel: string
  missing: string
  precision: number
  empty: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
