export interface Options {
  src: string
  alt: string
  items: { name: string; note: string; x: number; y: number; width: number; height: number }[]
  selected: number
  label: string
  errorLabel: string
  font: string
  captionFont: string
  paper: string
  colors: string[]
  tilt: number
  zoom: number
  stroke: number
  roundness: number
  lift: number
  shade: number
  duration: number
  connectors: boolean
  intro: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
