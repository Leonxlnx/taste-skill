export interface Options {
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  items: { name: string; src: string }[]
  paper: string
  colors: string[]
  scale: number
  seed: number
  depth: number
  arc: number
  swirl: number
  speed: number
  glow: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
