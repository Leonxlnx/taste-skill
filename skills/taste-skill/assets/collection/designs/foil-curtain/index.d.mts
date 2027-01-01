export interface Options {
  image: string
  backdrop: string
  fit: string
  zoom: number
  focusX: number
  focusY: number
  paper: string
  colors: string[]
  opening: number
  split: number
  gather: number
  drape: number
  width: number
  density: number
  twist: number
  curl: number
  length: number
  spectrum: number
  breeze: number
  grain: number
  speed: number
  scale: number
  strength: number
  seed: number
  interactive: boolean
  label: string
  alt: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
