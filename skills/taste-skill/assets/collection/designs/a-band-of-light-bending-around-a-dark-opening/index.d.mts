export interface Options {
  paper: string
  colors: string[]
  count: number
  centerX: number
  plane: number
  opening: number
  reach: number
  aspect: number
  bend: number
  reflection: number
  flare: number
  grain: number
  seed: number
  scale: number
  speed: number
  image: string
  imageScale: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
