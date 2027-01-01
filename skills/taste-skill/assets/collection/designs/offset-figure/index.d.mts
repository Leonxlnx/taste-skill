export interface Options {
  value: number
  prefix: string
  suffix: string
  digits: number
  locale: string
  label: string
  /** Offset the label by a fraction of the number's font size. */
  labelOffset: number
  labelScale: number
  stepSize: number
  image: string
  alt: string
  imageScale: number
  pixels: number
  paper: string
  grid: string
  gridSize: number
  ink: string
  flag: string
  flagText: string
  captionFont?: string
  font: string
  weight: number
  scale: number
  /** Seconds. Use 0 for an immediate reading. */
  duration: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
