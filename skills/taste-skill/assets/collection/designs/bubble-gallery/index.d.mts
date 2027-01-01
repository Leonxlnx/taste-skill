export interface Options {
  mode: string
  image: string
  label: string
  focusX: number
  focusY: number
  items: { name: string; src: string; x: number; y: number }[]
  marks: { src: string; angle: number }[]
  paper: string
  ink: string
  transparent: boolean
  original: boolean
  count: number
  prints: number
  gap: number
  largest: number
  markSize: number
  centerX: number
  centerY: number
  bleed: number
  zoom: number
  interactive: boolean
  duration: number
  action: string
  close: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
