export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  image: string
  name: string
  caption: string
  detail: string
  centerX: number
  centerY: number
  scale: number
  spacing: number
  band: number
  offset: number
  lean: number
  captionX: number
  captionY: number
  parallax: number
  outline: string
  maskWidth: number
  maskHeight: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
