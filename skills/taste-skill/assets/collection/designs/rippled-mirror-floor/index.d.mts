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
  surface: number
  aspect: number
  size: number
  crest: number
  waves: number
  ripple: number
  reflection: number
  caustics: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
