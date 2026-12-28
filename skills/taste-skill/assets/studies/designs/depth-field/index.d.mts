export interface ImageItem { src: string; alt: string }
export interface Options {
  label?: string
  background?: string
  autoplay?: boolean
  items: ImageItem[]
  count?: number
  zoom?: number
  speed?: number
  parallax?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
