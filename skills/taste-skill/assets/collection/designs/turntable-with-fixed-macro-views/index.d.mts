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
  items: { name: string; src: string }[]
  details: { name: string; src: string; frame: number; x: number; y: number; width: number }[]
  size: number
  side: number
  depth: number
  auto: boolean
  speed: number
  showLabels: boolean
  radius: number
  controls: boolean
  solo: boolean
  cutout: boolean
  neighbors: number
  fillStage: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
