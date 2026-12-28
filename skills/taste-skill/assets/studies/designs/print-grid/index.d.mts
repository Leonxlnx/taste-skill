export interface ImageItem { src: string; alt: string }
export interface Options {
  label?: string
  background?: string
  autoplay?: boolean
  items: ImageItem[]
  ratio?: number
  zoom?: number
  gap?: number
  /** How far a new row advances through the image collection. */
  stride?: number
  interval?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
