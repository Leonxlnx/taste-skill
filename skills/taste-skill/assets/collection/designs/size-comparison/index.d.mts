export interface Options {
  items: { name: string; size: number; appearance: string; src: string; alt: string; tint: string; artSize: number; focusX: number; focusY: number }[]
  label: string
  unit: string
  reference: string
  same: string
  missing: string
  empty: string
  first: number
  font: string
  captionFont: string
  paper: string
  ink: string
  accent: string
  lightColor: string
  exposure: number
  light: number
  shine: number
  grain: number
  gaps: number
  duration: number
  precision: number
  follow: boolean
  guides: boolean
  layout: string
  spanWeight: number
  origin: number
  extent: number
  level: number
  stagger: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
