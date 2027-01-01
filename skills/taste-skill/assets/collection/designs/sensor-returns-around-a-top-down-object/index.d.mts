export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  image: string
  objectSize: number
  shiftX: number
  shiftY: number
  rotation: number
  source: string
  returns: string
  range: number
  sensors: { name: string; start: number; end: number; radius: number; intensity: number }[]
  speed: number
  trail: number
  density: number
  dot: number
  seed: number
  showScale: boolean
  unit: string
  caption: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
