export interface ImageItem { src: string; alt: string }
export interface Options {
  label?: string
  background?: string
  autoplay?: boolean
  items: ImageItem[]
  /** Number of prints around a turn. */
  visible?: number
  gap?: number
  ratio?: number
  tilt?: number
  pitch?: number
  start?: number
  /** Prints per second, signed. */
  speed?: number
  zoom?: number
  fringe?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
