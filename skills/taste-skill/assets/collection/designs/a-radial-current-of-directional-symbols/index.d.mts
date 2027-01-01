export interface Options {
  paper: string
  colors: string[]
  centerX: number
  centerY: number
  bands: number
  angle: number
  sweep: number
  peak: number
  turn: number
  shape: string
  symbol: string
  font: string
  density: number
  seed: number
  scale: number
  strength: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
