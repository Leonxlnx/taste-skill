export interface Options {
  total: number
  count: number
  known: boolean
  product: string
  label: string
  remaining: string
  view: string
  locale: string
  firstImage: string
  secondImage: string
  firstTilt: number
  secondTilt: number
  imageSize: number
  shadow: number
  font: string
  captionFont: string
  weight: number
  paper: string
  ink: string
  accent: string
  track: string
  duration: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
