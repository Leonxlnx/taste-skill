export interface Options {
  image: string
  zoom: number
  focusX: number
  focusY: number
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  seed: number
  grain: number
  scale: number
  strength: number
  speed: number
  label: string
  paper: string
  colors: string[]
  slats: number
  opening: number
  bow: number
  refraction: number
  shine: number
  tint: number
  sway: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
