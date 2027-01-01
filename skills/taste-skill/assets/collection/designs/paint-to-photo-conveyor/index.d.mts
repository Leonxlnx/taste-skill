export interface Options {
  paper: string
  colors: string[]
  items: { name: string; src: string; width: number; x: number; y: number }[]
  textureImage: string
  lead: number
  track: number
  offset: number
  direction: string
  speed: number
  seed: number
  roughness: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
