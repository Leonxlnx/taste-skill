export interface Options {
  paper: string
  colors: string[]
  pitch: number
  elongation: number
  angle: number
  loft: number
  opening: number
  thread: number
  stitchSpacing: number
  roughness: number
  light: number
  scale: number
  grain: number
  speed: number
  seed: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
