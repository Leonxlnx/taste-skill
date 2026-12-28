export interface ImageItem { src: string; alt: string }
export interface Options {
  label?: string
  background?: string
  autoplay?: boolean
  items: ImageItem[]
  count?: number
  /** Radius of the empty core as a fraction of the full radius. */
  inner?: number
  ratio?: number
  speed?: number
  pitch?: number
  fringe?: number
  zoom?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
