export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  speed: number
  stroke: number
  scale: number
  glow: number
  grain: number
  seed: number
  center: string
  centerImage: string
  emblemScale: number
  stages: { scene: string; rotation: number }[]
  spokes: number
  rays: number
  rail: number
  inset: number
  focusX: number
  focusY: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
