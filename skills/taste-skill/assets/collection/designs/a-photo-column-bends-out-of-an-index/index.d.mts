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
  items: { name: string; src: string; year: string }[]
  pitch: number
  ratio: number
  bend: number
  rise: number
  speed: number
  flyout: number
  labels: boolean
  fixedIndex: boolean
  labelWeight: number
  labelSize: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
