export interface Options {
  paper: string
  colors: string[]
  image: string
  strands: number
  modules: number
  pitch: number
  bend: number
  link: number
  depth: number
  focus: number
  guard: number
  seed: number
  scale: number
  strength: number
  speed: number
  grain: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
