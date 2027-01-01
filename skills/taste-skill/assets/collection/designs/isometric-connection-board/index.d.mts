export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  hub: { name: string; src: string }
  items: { name: string; src: string; x: number; y: number; elbow: number; reverse: boolean; bend: number }[]
  colors: string[]
  first: number
  hubColor: string
  hubSize: number
  altitude: number
  slope: number
  scale: number
  stroke: number
  markScale: number
  grid: boolean
  speed: number
  caption: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
