export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  stroke: number
  roundness: number
  gap: number
  entryTint: boolean
  speed: number
  flows: { name: string; from: number; backTo: number; steps: { note: string; items: { src: string }[] }[] }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
