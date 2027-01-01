export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  colors: string[]
  label: string
  items: { name: string; src: string }[]
  lanes: number
  rows: number
  step: number
  aisle: number
  distance: number
  lift: number
  angle: number
  contact: number
  falloff: number
  light: number
  speed: number
  grain: number
  seed: number
  inventory: number
  featured: number
  nearScale: number
  cutout: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
