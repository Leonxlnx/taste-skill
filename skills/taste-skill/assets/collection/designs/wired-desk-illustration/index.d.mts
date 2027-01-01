export interface Options {
  colors: string[]
  ink: string
  paper: string
  lead: number
  wash: number
  first: number
  stroke: number
  scale: number
  seed: number
  grain: number
  pulse: number
  speed: number
  items: { name: string; src: string; x: number; y: number; size: number; angle: number }[]
  wires: { from: number; to: number; plug: number; port: number; path: { x: number; y: number }[] }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
