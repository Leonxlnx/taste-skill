export interface Options {
  font: string
  captionFont: string
  items: { name: string; src: string; x: number; y: number; width: number; aspect: number }[]
  paper: string
  ink: string
  colors: string[]
  duration: number
  gap: number
  fade: number
  anchor: number
  captions: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
