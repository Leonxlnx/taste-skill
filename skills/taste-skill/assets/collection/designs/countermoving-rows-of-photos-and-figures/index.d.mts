export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  upper: { src: string; label: string; value: string; color: number; ratio: number }[]
  lower: { src: string; label: string; value: string; color: number; ratio: number }[]
  speed: number
  phase: number
  gutter: number
  weight: number
  radius: number
  reverse: boolean
  playing: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
