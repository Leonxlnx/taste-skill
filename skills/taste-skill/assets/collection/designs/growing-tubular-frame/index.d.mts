export interface Options {
  paper: string
  colors: string[]
  lines: { points: { x: number; y: number }[] }[]
  diameter: number
  elbow: number
  seamWidth: number
  collars: boolean
  reflection: number
  draw: number
  grain: number
  scale: number
  seed: number
  strength: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
