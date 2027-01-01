export interface Options {
  font: string
  captionFont: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; bias: number }[]
  image: string
  project: string
  credit: string
  panWidth: number
  panHeight: number
  gap: number
  strip: number
  rules: boolean
  alignedPanels: boolean
  expanded: boolean
  activeWidth: number
  centres: string
  onePanorama: boolean
  magnification: number
  motionBand: boolean
  bandTop: number
  bandBottom: number
  slope: number
  feather: number
  stationary: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
