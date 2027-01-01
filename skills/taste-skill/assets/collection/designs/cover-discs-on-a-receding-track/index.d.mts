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
  scale: number
  depth: number
  pitch: number
  diagonal: number
  gap: number
  hole: number
  speed: number
  finish: number
  labels: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
