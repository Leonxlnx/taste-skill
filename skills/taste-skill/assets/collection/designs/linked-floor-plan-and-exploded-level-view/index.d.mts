export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  levels: { name: string; rooms: { name: string; area: string; outline: string }[] }[]
  first: number
  unit: string
  pitch: number
  gap: number
  wall: number
  labels: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
