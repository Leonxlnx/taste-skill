export interface ImageItem { src: string; alt: string }
export interface Options {
  label?: string
  background?: string
  autoplay?: boolean
  items: ImageItem[]
  outer?: number
  inner?: number
  gap?: number
  /** Revolutions per second. */
  speed?: number
  relativeSpeed?: number
  zoom?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
