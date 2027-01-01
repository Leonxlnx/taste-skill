export interface Options {
  /** Match the outer sheet to the preceding section. */
  flushEdge?: boolean
  maskImage: string
  image: string
  mask: string
  word: string
  font: string
  weight: number
  threshold: number
  focusX: number
  focusY: number
  centerX: number
  centerY: number
  aperture: number
  ratio: number
  petals: number
  ripple: number
  step: number
  colors: string[]
  paper: string
  light: number
  polish: number
  grain: number
  seed: number
  progress: number
  duration: number
  transparent: boolean
  interactive: boolean
  showControl: boolean
  openLabel: string
  closeLabel: string
  captionFont: string
  alt: string
  paperLayers: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
