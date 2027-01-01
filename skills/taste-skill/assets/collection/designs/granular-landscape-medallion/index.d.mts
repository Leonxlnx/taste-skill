export interface Options {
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
  paper: string
  colors: string[]
  angle: number
  fold: number
  curl: number
  wrinkles: number
  relief: number
  sand: number
  label: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
