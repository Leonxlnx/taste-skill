export interface Options {
  font: string
  paper: string
  ink: string
  colors: string[]
  proofLabel: string
  returnLabel: string
  inputs: { name: string; src: string }[]
  outputs: { name: string; color: string }[]
  first: number
  resolution: number
  registration: number
  curve: number
  returnSpan: number
  stroke: number
  duration: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
