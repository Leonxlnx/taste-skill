export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  path: { x: number; y: number }[]
  steps: number
  anchorX: number
  anchorY: number
  zoom: number
  band: number
  runner: number
  mirror: boolean
  speed: number
  scale: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
