export interface Options {
  font: string
  captionFont: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  colors: string[]
  seed: number
  scale: number
  angle: number
  centerX: number
  centerY: number
  streetWeight: number
  radius: number
  fringe: number
  pitch: number
  speed: number
  grain: number
  labels: boolean
  items: { name: string; x: number; y: number }[]
  geoJSON: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
