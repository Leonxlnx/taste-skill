export interface Options {
  paper: string
  ink: string
  colors: string[]
  nodes: { name: string; x: number; y: number; shape: string; fill: string; size: number; src: string }[]
  arrows: { from: number; to: number; route: string }[]
  weight: number
  loop: number
  wobble: number
  seed: number
  grain: number
  scale: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
