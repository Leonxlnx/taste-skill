export interface Point {
  /** A monotonic numeric position. Points may run in either direction. */
  age: number
  title: string
  body: string
  src: string
  alt: string
}
export interface Options {
  title: string
  caption: string
  label: string
  description: string
  points: Point[]
  unit: string
  scaleNote: string
  today: string
  previous: string
  next: string
  indexLabel: string
  decimals?: number
  locale?: string
  /** Initial point index. */
  start?: number
  /** Physical width of one numeric unit in CSS pixels. */
  pixels?: number
  /** Preferred distance between labeled major ticks in units. */
  tick?: number
  duration?: number
  paper?: string
  ink?: string
  accent?: string
  typeface?: string
  legend?: string
  onChange?: (index: number, entry: Point) => void
  onPosition?: (age: number) => void
}
export function mount(root: HTMLElement, options: Options): () => void
