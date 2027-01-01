export interface Options {
  paper: string
  colors: string[]
  arcs: number
  count: number
  curvature: number
  spacing: number
  focusX: number
  focusY: number
  spread: number
  openSide: string
  size: number
  fade: number
  angle: number
  phase: number
  seed: number
  grain: number
  speed: number
  scale: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
