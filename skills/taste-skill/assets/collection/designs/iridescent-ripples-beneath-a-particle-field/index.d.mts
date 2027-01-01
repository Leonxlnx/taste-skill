export interface Options {
  paper: string
  colors: string[]
  horizon: number
  height: number
  reach: number
  spacing: number
  angle: number
  dust: number
  grain: number
  pointerX: number
  pointerY: number
  scale: number
  seed: number
  speed: number
  follow: boolean
  lag: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
