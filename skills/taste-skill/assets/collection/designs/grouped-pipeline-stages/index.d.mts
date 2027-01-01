export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  groups: { name: string; mode: string; symbols: { src: string }[] }[]
  tint: number
  gap: number
  stroke: number
  handles: boolean
  guide: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
