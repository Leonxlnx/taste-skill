export interface Options {
  items: { name: string; value: string; detail: string; size: number; src: string }[]
  first: number
  completed: number
  step: string
  of: string
  complete: string
  label: string
  previous: string
  next: string
  empty: string
  font: string
  captionFont: string
  paper: string
  ink: string
  accent: string
  colors: string[]
  light: string
  shade: string
  link: string
  wire: string
  finish: string
  upcoming: string
  gloss: number
  grain: number
  seed: number
  tilt: number
  tension: number
  load: number
  spring: number
  pitch: number
  width: number
  roundness: number
  beadSize: number
  names: boolean
  values: boolean
  checks: boolean
  marks: boolean
  arrows: boolean
  drag: boolean
  showCaption: boolean
  transparent: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
