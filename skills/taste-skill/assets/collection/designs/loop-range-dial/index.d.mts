export interface Options {
  label: string
  startLabel: string
  endLabel: string
  duration: number
  loopStart: number
  loopEnd: number
  minLength: number
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  stroke: number
  luminance: number
  smoothing: number
  height: number
  divisions: number
  gap: number
  speed: number
  grain: number
  seed: number
  points: { x: number; y: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
