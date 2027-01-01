export interface Options {
  items: { name: string; src: string; x: number; y: number; width: number; height: number; tail: number; rise: number; pattern: boolean }[]
  paper: string
  ink: string
  colors: string[]
  spacing: number
  first: number
  stroke: number
  seed: number
  grain: number
  slant: number
  tail: number
  mark: number
  scale: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
