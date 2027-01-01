export interface Metric {
  /** Formatted figure. Keep punctuation and any leading zeros. */
  value: string
  suffix?: string
  label: string
  /** A secondary explanation. Leave blank for a static item. */
  detail?: string
}

export interface Options {
  label: string
  items: Metric[]
  background: string
  text: string
  accent: string
  curve: string
  font: string
  captionFont: string
  weight: number
  captionWeight: number
  /** Horizontal compression of the figures, from .5 to 1.25. */
  widthScale: number
  typeScale: number
  labelScale: number
  /** Maximum number of figures in a row. Narrow hosts use fewer. */
  columns: number
  /** Inline padding as a fraction of panel width. */
  inset: number
  /** Horizontal position at which the principal curve enters from below. */
  entry: number
  /** Multiplier for the exponent fitted to the last figure. */
  bend: number
  stroke: number
  /** Number of faint repeats after the leading line. */
  echoes: number
  /** Vertical separation of the right endpoints as a fraction of panel height. */
  spread: number
  /** Milliseconds for an accent to cross a selected figure. */
  duration: number
  interactive: boolean
  onSelect?: (metric: Metric | null, index: number | null) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
