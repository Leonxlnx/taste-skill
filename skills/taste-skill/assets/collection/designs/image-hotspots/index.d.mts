export interface Options {
  image: string
  label: string
  notes: { name: string; detail: string; x: number; y: number; zoom: number }[]
  first: number
  font: string
  captionFont: string
  paper: string
  ink: string
  accent: string
  dotColor: string
  lensColor: string
  scale: number
  shadow: number
  markerSize: number
  lineWidth: number
  lensScale: number
  lensCorner: number
  labelSize: number
  duration: number
  flip: boolean
  showLine: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
