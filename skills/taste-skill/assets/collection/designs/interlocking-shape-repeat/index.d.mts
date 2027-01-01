export interface Options {
  paper: string
  colors: string[]
  size: number
  rows: number
  offset: number
  turn: number
  underprint: number
  gutter: number
  mode: string
  alignY: number
  scale: number
  strength: number
  grain: number
  speed: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
