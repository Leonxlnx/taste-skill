export interface Options {
  paper: string
  colors: string[]
  opening: number
  clearWidth: number
  horizon: number
  peaks: number
  roughness: number
  trees: number
  bridge: boolean
  span: number
  piers: number
  grain: number
  seed: number
  scale: number
  strength: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
