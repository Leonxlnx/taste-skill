export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  members: { name: string; src: string; x: number; y: number; zoom: number; label: number }[]
  size: number
  spread: number
  weight: number
  focus: number
  seed: number
  angle: number
  bend: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
