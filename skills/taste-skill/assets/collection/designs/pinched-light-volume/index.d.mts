export interface Options {
  paper: string
  colors: string[]
  corner: string
  depth: number
  span: number
  spread: number
  vanishX: number
  vanishY: number
  contour: number
  particles: number
  guide: number
  scale: number
  strength: number
  seed: number
  grain: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
