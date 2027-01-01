export interface Options {
  font: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; dark: string; bright: string; mix: number }[]
  step: number
  angle: number
  height: number
  space: number
  gridOpacity: number
  gap: number
  hover: boolean
  photographic: boolean
  labelWeight: number
  normalWeight: number
  fitSeries: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
