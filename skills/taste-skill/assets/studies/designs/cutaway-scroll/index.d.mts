export interface Frame {
  src: string
  alt: string
  title: string
  kicker?: string
  detail?: string
  /** Text side on a wide screen. Narrow screens put the caption below the image. */
  side?: 'left' | 'right'
  /** CSS object-position in the frame. */
  position?: string
  zoom?: number
}
export interface Options {
  name: string
  frames: Frame[]
  ink?: string
  paper?: string
  font?: string
  captionFont?: string
  /** Scrolling distance between stops in multiples of the viewport height. */
  distance?: number
  /** Fraction of a stop used for the transition, in the range 0.18 to 1. */
  transition?: number
  travel?: number
  /** An optional scrollable ancestor for a chapter inside a longer page. */
  scrollHost?: HTMLElement
  onProgress?: (progress: number) => void
  onChange?: (index: number, frame: Frame) => void
}
export function mount(root: HTMLElement, options: Options): () => void
