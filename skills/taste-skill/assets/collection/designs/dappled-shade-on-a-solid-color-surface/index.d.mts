export interface Options {
  paper: string
  colors: string[]
  branches: number
  leaves: number
  reach: number
  penumbra: number
  angle: number
  wind: number
  guardX: number
  guardY: number
  guardWidth: number
  guardHeight: number
  seed: number
  scale: number
  strength: number
  grain: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
