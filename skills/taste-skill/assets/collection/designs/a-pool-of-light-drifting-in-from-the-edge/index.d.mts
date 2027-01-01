export interface Options {
  paper: string
  colors: string[]
  pointerX: number
  pointerY: number
  angle: number
  reach: number
  stretch: number
  lobe: number
  clearX: number
  clearY: number
  clearWidth: number
  clearHeight: number
  grain: number
  scale: number
  seed: number
  speed: number
  follow: boolean
  lag: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
