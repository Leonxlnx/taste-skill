export interface Options {
  label: string
  paper: string
  ink: string
  wash: string
  colors: string[]
  first: number
  perspective: number
  stroke: number
  cable: number
  slack: number
  roughness: number
  scale: number
  shading: number
  grain: number
  seed: number
  speed: number
  sites: { name: string; roof: string; width: number; height: number; bays: number; levels: number; turn: number; src: string }[]
  links: { from: string; to: string; tone: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
