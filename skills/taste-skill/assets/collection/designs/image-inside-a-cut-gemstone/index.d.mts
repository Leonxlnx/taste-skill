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
  sides: number
  angle: number
  slope: number
  aspect: number
  refractiveIndex: number
  depth: number
  size: number
  spin: number
  gloss: number
  split: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
