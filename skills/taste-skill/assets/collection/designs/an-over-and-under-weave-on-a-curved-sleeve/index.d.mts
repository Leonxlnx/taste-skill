export interface Options {
  paper: string
  colors: string[]
  angle: number
  radius: number
  widen: number
  curve: number
  height: number
  carriers: number
  lay: number
  strand: number
  focusX: number
  softness: number
  grain: number
  scale: number
  seed: number
  speed: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
