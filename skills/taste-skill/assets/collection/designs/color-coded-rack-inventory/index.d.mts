export interface Options {
  font: string
  captionFont: string
  paper: string
  colors: string[]
  ink: string
  enclosure: string
  states: { code: string; label: string }[]
  racks: { name: string; slots: string }[]
  first: number
  gap: number
  margin: number
  grid: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
