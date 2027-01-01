export interface Options {
  font: string
  paper: string
  ink: string
  colors: string[]
  stages: { name: string; src: string; offset: number; band: number }[]
  band: number
  lift: number
  shadow: number
  badge: number
  highlight: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
