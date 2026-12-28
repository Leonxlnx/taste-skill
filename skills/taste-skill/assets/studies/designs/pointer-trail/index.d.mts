export interface ImageItem { src: string; alt: string }
export interface Options {
  label?: string
  background?: string
  autoplay?: boolean
  items: ImageItem[]
  length?: number
  speed?: number
  size?: number
  spacing?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
