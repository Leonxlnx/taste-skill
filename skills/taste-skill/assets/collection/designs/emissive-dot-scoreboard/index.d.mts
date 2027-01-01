export interface Options {
  font: string
  captionFont: string
  paper: string
  colors: string[]
  frames: { value: string; label: string; note: string; icon: string }[]
  columns: number
  letterWeight: number
  light: number
  dot: number
  margin: number
  interval: number
  persistence: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
